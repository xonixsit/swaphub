// SwapHub offer site — actions shared with partner sites through the action bridge.
// bridge/agent-manifest.json points here as "actions.module". When the request site's
// assistant calls this site, the bridge loads this file in a hidden frame on this origin.
class BridgeActions {
  static CALLERS = ["http://127.0.0.1:8080"];

  static registerActions(actions) {
    actions.register(BridgeActions.listOffersAction());
    actions.register(BridgeActions.listPendingRequestsAction());
    actions.register(BridgeActions.createSwapRequestAction());
  }

  static listOffersAction() {
    return {
      name: "list_offers",
      description: "Read the items/skills currently offered on the SwapHub offer site. Changes nothing. Call it before answering about available items.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      execute: BridgeActions.listOffers,
    };
  }

  static listOffers() {
    return {
      ok: true,
      offers: window.App.page.list_offers().offers,
    };
  }

  static listPendingRequestsAction() {
    return {
      name: "list_pending_requests",
      description: "Read incoming swap requests from partner sites that are pending review. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      execute: BridgeActions.listPendingRequests,
    };
  }

  static listPendingRequests() {
    return {
      ok: true,
      requests: window.App.page.list_pending_requests().requests,
    };
  }

  static createSwapRequestAction() {
    return {
      name: "create_swap_request",
      description: "Create a pending swap request on this site from a matched need. The requester site's assistant calls this after finding a matching offer. The visitor on this site reviews and confirms or declines.",
      effect: "write",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["swap_id", "need_title", "need_description", "requester"],
        properties: {
          swap_id: { type: "string", description: "Identifier of the swap request." },
          need_title: { type: "string", description: "Title of the need being swapped for." },
          need_description: { type: "string", description: "Description of the need." },
          requester: { type: "string", description: "Name/URL of the requester site." }
        }
      },
      execute: BridgeActions.createSwapRequest,
    };
  }

  static createSwapRequest(args) {
    return window.App.page.create_swap_request(args);
  }
}

export const registerActions = BridgeActions.registerActions;

// --- Page state (runs on the offer site's own page) ---------------------------
const state = {
  offers: [
    { id: "offer-1", title: "extension ladder", description: "24 ft fiberglass extension ladder, good condition.", available_when: "Weekends", location: "Front porch, 12 Maple St", created: Date.now(), status: "open" },
    { id: "offer-2", title: "Spanish tutoring", description: "Conversational Spanish, beginner to intermediate, online or in person.", available_when: "Weekday evenings", location: "Online / 12 Maple St", created: Date.now() - 1000, status: "open" },
    { id: "offer-3", title: "power drill", description: "18V cordless drill with bits, barely used.", available_when: "Weekend mornings", location: "Front door, 45 Oak Ave", created: Date.now() - 2000, status: "open" }
  ],
  pendingRequests: []
};

function renderPendingRequests() {
  const list = document.getElementById("pendingRequestsList");
  if (!list) return;
  const reqs = state.pendingRequests;
  if (reqs.length === 0) {
    list.innerHTML = `<p class="muted">No pending swap requests yet. When a requester's agent finds a matching offer, a request appears here for your review.</p>`;
    return;
  }
  list.innerHTML = reqs.map(r => `
    <div class="item" data-swap="${r.swap_id}">
      <h3>${escapeHtml(r.need_title)}</h3>
      <p>${escapeHtml(r.need_description)}</p>
      <div class="meta"><span class="pill pending">pending</span><span>from ${escapeHtml(r.requester)}</span></div>
      <div class="req-actions">
        <button class="btn secondary small" onclick="SwapHubOffer.handleConfirm('${r.swap_id}')">Confirm</button>
        <button class="btn ghost small" onclick="SwapHubOffer.handleDecline('${r.swap_id}')">Decline</button>
      </div>
    </div>
  `).join("");
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s || "";
  return d.innerHTML;
}

window.SwapHubOffer = {
  handleConfirm(swapId) {
    const idx = state.pendingRequests.findIndex(r => r.swap_id === swapId);
    if (idx < 0) return;
    const r = state.pendingRequests[idx];
    r.status = "confirmed";
    r.confirmedAt = Date.now();
    renderPendingRequests();
    window.App.page.confirm_swap({ swap_id: swapId, requester: r.requester });
  },
  handleDecline(swapId) {
    state.pendingRequests = state.pendingRequests.filter(r => r.swap_id !== swapId);
    renderPendingRequests();
  },
  list_offers() {
    return { ok: true, offers: state.offers };
  },
  list_pending_requests() {
    return { ok: true, requests: state.pendingRequests };
  },
  create_swap_request(args) {
    const req = {
      swap_id: args.swap_id,
      need_title: args.need_title,
      need_description: args.need_description,
      requester: args.requester,
      status: "pending",
      created: Date.now()
    };
    state.pendingRequests.unshift(req);
    renderPendingRequests();
    return { ok: true, request: req };
  },
  post_offer(args) {
    const offer = {
      id: "offer-" + Date.now(),
      title: args.title,
      description: args.description,
      available_when: args.available_when || "",
      location: args.location || "",
      created: Date.now(),
      status: "open"
    };
    state.offers.unshift(offer);
    return { ok: true, offer };
  },
  confirm_swap(args) {
    const swap = { id: args.swap_id || "swap-" + Date.now(), requester: args.requester, status: "confirmed", confirmed: Date.now() };
    state.pendingRequests = state.pendingRequests.map(r => r.swap_id === args.swap_id ? { ...r, status: "confirmed", confirmedAt: Date.now() } : r);
    return { ok: true, swap };
  }
};

// Wire up page functions for both page-local actions and bridge calls.
window.App = window.App || {};
window.App.page = window.App.page || {};
Object.assign(window.App.page, window.SwapHubOffer);

// Initial render.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => renderPendingRequests());
} else {
  renderPendingRequests();
}
