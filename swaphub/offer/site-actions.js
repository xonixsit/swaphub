// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// The page functions live on window.App.page, set by bridge/bridge-actions.js.

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.listOffersAction());
    actions.register(SiteActions.listPendingRequestsAction());
    actions.register(SiteActions.postOfferAction());
    actions.register(SiteActions.confirmSwapAction());
  }

  static listOffersAction() {
    return {
      name: "list_offers",
      description: "Read the items/skills currently offered on this site. Call it before answering about available items, and again when the visitor adds one.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {}
      },
      execute: SiteActions.listOffers
    };
  }

  static listOffers() {
    return window.App.page.list_offers();
  }

  static listPendingRequestsAction() {
    return {
      name: "list_pending_requests",
      description: "Read incoming swap requests from partner sites that are pending review. Call it before answering about incoming requests.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {}
      },
      execute: SiteActions.listPendingRequests
    };
  }

  static listPendingRequests() {
    return window.App.page.list_pending_requests();
  }

  static postOfferAction() {
    return {
      name: "post_offer",
      description: "Publish a new item or skill available for swap. Call it when the visitor asks to post an offer, with title and description at minimum.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "description"],
        properties: {
          title: { type: "string", description: "Short title of what is offered, e.g. 'extension ladder'." },
          description: { type: "string", description: "Plain-language description of the item or skill." },
          available_when: { type: "string", description: "When the item or skill is available." },
          location: { type: "string", description: "Where pickup or exchange happens." }
        }
      },
      execute: SiteActions.postOffer
    };
  }

  static postOffer(args) {
    return window.App.page.post_offer(args);
  }

  static confirmSwapAction() {
    return {
      name: "confirm_swap",
      description: "Confirm and finalize a swap booking with a matched requester. The browser asks the visitor to confirm before it runs. Call it with swap_id and requester when the visitor agrees to proceed.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["swap_id", "requester"],
        properties: {
          swap_id: { type: "string", description: "Identifier of the swap to confirm." },
          requester: { type: "string", description: "Name/URL of the requester site agent being confirmed with." }
        }
      },
      execute: SiteActions.confirmSwap
    };
  }

  static confirmSwap(args) {
    return window.App.page.confirm_swap(args);
  }
}

export const registerActions = SiteActions.registerActions;
