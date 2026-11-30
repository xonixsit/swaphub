// SwapHub browser runtime — offer site.
// Same runtime as request site; runs provider_agent locally and accepts
// cross-site calls from the request site (via iframe postMessage).

const runtime = (() => {
  let config = null;
  let messages = [];
  let step = 0;
  let onPartnerMessage = null;

  function systemPrompt(network) {
    const agent = network.tools.find((t) => t.name === config.manifest.front_man);
    if (!agent) return "";
    const toolsDesc = (agent.tools || [])
      .map((t) => {
        if (t.startsWith("website_")) {
          const action = (window.__swap_actions || {})[t.slice(8)];
          const eff = action ? ` [effect: ${action.effect}]` : "";
          return `- ${t} — local site action${eff}`;
        }
        return `- ${t} — partner agent network`;
      })
      .join("\n");
    return `You are ${agent.function.description}\n\nInstructions:\n${agent.instructions}\n\nAvailable tools:\n${toolsDesc}\n\nRules:\n- Only call tools listed above.\n- For irreversible actions, wait for user confirmation before executing.\n- Ground all answers in tool results, never invent data.\n- Respond concisely.`;
  }

  async function callLLM(messages) {
    const base =
      config.provider === "otari"
        ? "https://api.otari.ai/api/v1"
        : config.provider === "openrouter"
        ? "https://openrouter.ai/api/v1"
        : config.customBase || "https://api.openai.com/v1";

    const toolDefs = (config.network.tools.find((t) => t.name === config.manifest.front_man)
      .tools || []).map((t) => {
      if (t.startsWith("website_")) {
        const action = (window.__swap_actions || {})[t.slice(8)];
        const appPage = window.App && window.App.page;
        const fn = appPage && appPage[t.slice(8)];
        let parameters = { type: "object", properties: {}, required: [] };
        if (fn && fn.__schema) parameters = fn.__schema;
        return {
          type: "function",
          function: {
            name: t,
            description: `Local action: ${t} (${action ? action.effect : "unknown"})`,
            parameters
          }
        };
      }
      return {
        type: "function",
        function: {
          name: t,
          description: `Partner agent: ${t}`,
          parameters: { type: "object", properties: { request: { type: "string", description: "Request to send to partner agent" } }, required: ["request"] }
        }
      };
    });

    const body = {
      model: config.model,
      messages,
      tools: toolDefs.length ? toolDefs : undefined,
      tool_choice: toolDefs.length ? "auto" : "none",
      temperature: 0.3,
      max_tokens: 800
    };

    const headers = { "Content-Type": "application/json" };
    if (config.key) headers["Authorization"] = `Bearer ${config.key}`;

    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`LLM error ${res.status}: ${txt}`);
    }
    return res.json();
  }

  async function executeTool(toolCall) {
    const { name, args } = toolCall.function
      ? { name: toolCall.function.name, args: toolCall.function.arguments }
      : { name: toolCall.name, args: toolCall.arguments || {} };

    const parsedArgs = typeof args === "string" ? JSON.parse(args) : args;

    if (name.startsWith("website_")) {
      const actionName = name.slice(8);
      const actionMeta = (window.__swap_actions || {})[actionName];
      if (actionMeta && actionMeta.effect === "irreversible") {
        const ok = window.confirm(`Confirm irreversible action: ${actionName}?`);
        if (!ok) return { cancelled: true, reason: "user declined" };
      }
      const appPage = window.App && window.App.page;
      if (!appPage || typeof appPage[actionName] !== "function") {
        return { error: `Action ${actionName} not implemented on this site` };
      }
      return appPage[actionName](parsedArgs);
    }

    return { partner: name, request: parsedArgs.request || parsedArgs.message || "" };
  }

  async function send(userText) {
    if (!config) throw new Error("Runtime not initialized. Call init() first.");
    step = 0;
    messages.push({ role: "user", content: userText });

    while (step < (config.network.max_steps || 10)) {
      step++;
      const resp = await callLLM(messages);
      const choice = resp.choices[0];
      const msg = choice.message || {};
      messages.push(msg);

      if (!msg.tool_calls || msg.tool_calls.length === 0) {
        return { type: "text", content: msg.content || "(no response)" };
      }

      const toolResults = [];
      let partnerCall = null;

      for (const tc of msg.tool_calls) {
        const result = await executeTool(tc);
        if (result.partner) {
          partnerCall = { network: result.partner, request: result.request, toolCallId: tc.id };
          break;
        }
        if (result.cancelled) {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify({ cancelled: true, reason: result.reason }) });
        } else if (result.error) {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify({ error: result.error }) });
        } else {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify(result) });
        }
      }

      if (partnerCall) {
        return {
          type: "partner",
          network: partnerCall.network,
          request: partnerCall.request
        };
      }

      messages.push(...toolResults);
    }

    return { type: "text", content: "I reached the step limit without a final answer." };
  }

  function init(cfg, onPartner) {
    config = cfg;
    onPartnerMessage = onPartner;
    messages = [{ role: "system", content: systemPrompt(config.network) }];
    step = 0;

    // Listen for partner calls arriving via iframe postMessage
    window.addEventListener("message", async (ev) => {
      if (!ev.data || ev.data.type !== "swap:partner-call") return;
      const { network, request, id } = ev.data;
      try {
        const result = await send(`Partner request: ${request}`);
        const reply = result.type === "text" ? result.content : JSON.stringify(result);
        ev.source.postMessage({ type: "swap:partner-reply", id, reply }, ev.origin);
      } catch (e) {
        ev.source.postMessage({ type: "swap:partner-error", id, error: e.message }, ev.origin);
      }
    });
  }

  return { init, send };
})();

window.SwapHubRuntime = runtime;
