import { boot } from "./runtime/index.js";

class AssistantMount {
  static GREETING = "I can help you post needs, find swap matches, and confirm swaps across the SwapHub network.";

  static DIALOGS = {
    "confirm_swap": {
      title: "Confirm this swap?",
      sentence: "We will finalize this swap booking. This cannot be undone.",
      confirm: "Confirm swap",
      decline: "Cancel",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href.replace(/\/$/, "");
    try {
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.greet();
      status.textContent = "Assistant connected to this page.";
      status.style.color = "#0a7";
      return booted.engine;
    } catch (error) {
      console.error("Assistant startup failed", error);
      status.textContent = "Assistant failed to load: " + error.message + ". Check console.";
      status.style.color = "#dc2626";
      return null;
    }
  }

  static greet() {
    const first = document.querySelector("#agent-app .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }
}

if (typeof window !== "undefined") {
  AssistantMount.start().catch((error) => {
    const status = document.querySelector("#assistant-status");
    if (status) {
      status.textContent = "Assistant failed to load: " + error.message;
      status.style.color = "#dc2626";
    }
    console.error("Assistant startup failed", error);
  });
}
