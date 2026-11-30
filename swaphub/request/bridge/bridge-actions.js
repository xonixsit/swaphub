// SwapHub request site — actions shared with partner sites through the action bridge.
// bridge/agent-manifest.json points here as "actions.module". When the offer site's
// assistant calls this site, the bridge loads this file in a hidden frame on this origin.
class BridgeActions {
  static CALLERS = ["http://localhost:8082"];

  static registerActions(actions) {
    actions.register(BridgeActions.listMyNeedsAction());
  }

  static listMyNeedsAction() {
    return {
      name: "list_my_needs",
      description: "Read the needs currently posted on the SwapHub request site. Changes nothing. Call it before answering about needs.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      execute: BridgeActions.listMyNeeds,
    };
  }

  static listMyNeeds() {
    return {
      ok: true,
      needs: window.App.page.list_my_needs().needs,
    };
  }
}

export const registerActions = BridgeActions.registerActions;

// --- Page state (runs on the request site's own page) --------------------------
const state = {
  needs: [
    { id: "need-1", title: "extension ladder", description: "Need a ladder for painting this Saturday morning.", when: "Saturday", location: "Front porch, 12 Maple St", created: Date.now(), status: "open" },
    { id: "need-2", title: "Spanish tutoring", description: "Conversational Spanish, beginner level, weekday evenings.", when: "Tuesday evening", location: "Online", created: Date.now() - 1000, status: "open" },
    { id: "need-3", title: "power drill", description: "Cordless drill for assembling furniture this weekend.", when: "Sunday", location: "Front door, 45 Oak Ave", created: Date.now() - 2000, status: "open" }
  ],
  swaps: []
};

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s || "";
  return d.innerHTML;
}

function renderNeeds() {
  const list = document.getElementById("needsList");
  if (!list) return;
  list.innerHTML = state.needs.map(n => `
    <div class="item">
      <h3>${escapeHtml(n.title)}</h3>
      <p>${escapeHtml(n.description)}</p>
      <div class="meta"><span class="pill open">${escapeHtml(n.status)}</span><span>${escapeHtml(n.when || "")}</span><span>&middot;</span><span>${escapeHtml(n.location || "")}</span></div>
    </div>
  `).join("");
}

function showResult(el, text, isError) {
  el.textContent = text;
  el.className = "result " + (isError ? "error" : "") + " show";
}

window.SwapHubRequest = {
  list_my_needs() {
    return { ok: true, needs: state.needs };
  },
  post_need(args) {
    const need = {
      id: "need-" + Date.now(),
      title: args.title,
      description: args.description,
      when: args.when || "",
      location: args.location || "",
      created: Date.now(),
      status: "open"
    };
    state.needs.unshift(need);
    renderNeeds();
    return { ok: true, need };
  },
  confirm_swap(args) {
    const swap = { id: args.swap_id || "swap-" + Date.now(), provider: args.provider, status: "confirmed", confirmed: Date.now() };
    state.swaps.push(swap);
    return { ok: true, swap };
  },
  create_swap_request(args) {
    // Cross-site write: the offer site's bridge calls create_swap_request on ITS side.
    // This site only initiates via the partner agent delegation, handled in site.js runtime.
    return { ok: true, swap_id: args.swap_id };
  }
};

// Wire up page functions.
window.App = window.App || {};
window.App.page = window.App.page || {};
Object.assign(window.App.page, window.SwapHubRequest);

// Form handler.
function setupPostNeedForm() {
  const form = document.getElementById("postNeedForm");
  const result = document.getElementById("postResult");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = form.needTitle.value.trim();
    const when = form.needWhen.value.trim();
    const description = form.needDescription.value.trim();
    const location = form.needLocation.value.trim();
    if (!title || !description) {
      showResult(result, "Title and description are required.", true);
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = "Posting…";
    btn.disabled = true;
    window.App.page.post_need({ title, description, when, location }).then(res => {
      showResult(result, "Need posted: " + escapeHtml(res.need.title), false);
      form.reset();
      btn.textContent = originalText;
      btn.disabled = false;
    }).catch(err => {
      showResult(result, "Failed: " + err.message, true);
      btn.textContent = originalText;
      btn.disabled = false;
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    renderNeeds();
    setupPostNeedForm();
  });
} else {
  renderNeeds();
  setupPostNeedForm();
}
