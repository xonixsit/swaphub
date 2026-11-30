// SwapHub browser runtime — request site.
// Runs requester_agent in the visitor's browser on the visitor's key.
// Supports website_* tool execution and cross-site partner calls with consent.

const runtime = (() => {
  let config = null;
  let messages = [];
  let step = 0;
  let pendingPartner = null; // {toolCallId, network, request} when paused for consent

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
    return `You are ${agent.function.description}\n\nInstructions:\n${agent.instructions}\n\nAvailable tools:\n${toolsDesc}\n\nRules:\n- Only call tools listed above.\n- When you need to search partner offers or call a partner agent, call the partner network tool directly. Do not ask the user for permission via text - the runtime shows a consent card automatically before any partner call.\n- For irreversible actions, wait for user confirmation before executing.\n- Ground all answers in tool results, never invent data.\n- Respond concisely.`;
  }

  async function callLLM(messages) {
    const base =
      config.provider === "otari"
        ? "https://api.otari.ai/api/v1"
        : config.provider === "openrouter"
        ? "https://openrouter.ai/api/v1"
        : config.customBase || "https://api.openai.com/v1";

    const agent = config.network.tools.find((t) => t.name === config.manifest.front_man);
    const toolDefs = (agent.tools || []).map((t) => {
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

    // Partner network URL — signal site.js to handle consent + iframe
    return { partner: name, request: parsedArgs.request || parsedArgs.message || "" };
  }

  async function runLoop() {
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

      for (const tc of msg.tool_calls) {
        const result = await executeTool(tc);
        if (result.partner) {
          pendingPartner = {
            toolCallId: tc.id,
            network: result.partner,
            request: result.request
          };
          return {
            type: "partner",
            network: result.partner,
            request: result.request,
            toolCallId: tc.id
          };
        }
        if (result.cancelled) {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify({ cancelled: true, reason: result.reason }) });
        } else if (result.error) {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify({ error: result.error }) });
        } else {
          toolResults.push({ tool_call_id: tc.id, role: "tool", name: tc.function.name, content: JSON.stringify(result) });
        }
      }

      messages.push(...toolResults);
    }

    return { type: "text", content: "I reached the step limit without a final answer." };
  }

  async function send(userText) {
    if (!config) throw new Error("Runtime not initialized. Call init() first.");
    if (pendingPartner) throw new Error("Waiting for partner result. Call resumeWithPartner() first.");
    step = 0;
    messages.push({ role: "user", content: userText });
    return runLoop();
  }

  async function resumeWithPartner(result) {
    if (!pendingPartner) throw new Error("No pending partner call.");
    const { toolCallId } = pendingPartner;
    pendingPartner = null;
    messages.push({ tool_call_id: toolCallId, role: "tool", name: "partner_call", content: JSON.stringify(result) });
    return runLoop();
  }

  function init(cfg) {
    config = cfg;
    messages = [{ role: "system", content: systemPrompt(config.network) }];
    step = 0;
    pendingPartner = null;
  }

  return { init, send, resumeWithPartner };
})();

window.SwapHubRuntime = runtime;
