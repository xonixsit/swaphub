// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// The page functions live on window.App.page, set by bridge/bridge-actions.js.

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.postNeedAction());
    actions.register(SiteActions.listMyNeedsAction());
    actions.register(SiteActions.confirmSwapAction());
  }

  static postNeedAction() {
    return {
      name: "post_need",
      description: "Publish a new need/request on this site so provider agents can match it. Call it when the visitor asks to post a need, with title and description at minimum.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "description"],
        properties: {
          title: { type: "string", description: "Short title of the need, e.g. 'ladder for Saturday'." },
          description: { type: "string", description: "Plain-language description of what is needed and when." },
          when: { type: "string", description: "When the item or help is needed (date or relative time)." },
          location: { type: "string", description: "Where pickup or exchange should happen." }
        }
      },
      execute: SiteActions.postNeed
    };
  }

  static postNeed(args) {
    return window.App.page.post_need(args);
  }

  static listMyNeedsAction() {
    return {
      name: "list_my_needs",
      description: "Read the needs currently posted on this site. Call it before answering about needs, and again when the visitor adds one.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {}
      },
      execute: SiteActions.listMyNeeds
    };
  }

  static listMyNeeds() {
    return window.App.page.list_my_needs();
  }

  static confirmSwapAction() {
    return {
      name: "confirm_swap",
      description: "Confirm and finalize a swap booking with a matched provider. The browser asks the visitor to confirm before it runs. Call it with swap_id and provider when the visitor agrees to proceed.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["swap_id", "provider"],
        properties: {
          swap_id: { type: "string", description: "Identifier of the swap to confirm." },
          provider: { type: "string", description: "Name/URL of the provider site agent being confirmed with." }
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
