import { world, system } from "@minecraft/server";
import { handleConversation } from "../brain/conversationEngine.js";
import { routeCommand } from "../commands/commandRouter.js";
import { Logger } from "../core/logger.js";

function handle(player, rawMessage) {
  if (!player || typeof rawMessage !== "string") return;
  const message = rawMessage.trim();
  if (!message) return;

  try {
    // The optional admin command remains available, but ordinary chat is natural.
    if (message.startsWith("!world")) {
      routeCommand(player, message);
      return;
    }
    handleConversation(player, message);
  } catch (error) {
    Logger.error("Chat handler failed", error);
    try {
      player.sendMessage("§5[THE WORLD] §fI couldn't process that message. Check the Content Log.");
    } catch {}
  }
}

export function registerChat() {
  let listening = false;
  const beforeSignal = world.beforeEvents?.chatSend;
  const afterSignal = world.afterEvents?.chatSend;

  Logger.info(
    "Chat API probe: beforeEvents.chatSend=" + !!beforeSignal +
    ", afterEvents.chatSend=" + !!afterSignal
  );

  // Match the working beforeEvents + system.run pattern used by the add-on.
  if (beforeSignal && typeof beforeSignal.subscribe === "function") {
    try {
      beforeSignal.subscribe((event) => {
        const player = event.sender;
        const message = event.message;
        system.run(() => handle(player, message));
      });
      Logger.info("Natural chat listener registered on world.beforeEvents.chatSend.");
      listening = true;
    } catch (error) {
      Logger.warn("Before-chat listener registration failed: " + String(error));
    }
  }

  // Compatibility fallback for runtimes exposing the after-event instead.
  if (!listening && afterSignal && typeof afterSignal.subscribe === "function") {
    try {
      afterSignal.subscribe((event) => {
        const player = event.sender;
        const message = event.message;
        system.run(() => handle(player, message));
      });
      Logger.info("Natural chat listener registered on world.afterEvents.chatSend.");
      listening = true;
    } catch (error) {
      Logger.warn("After-chat listener registration failed: " + String(error));
    }
  }

  if (!listening) {
    Logger.error("No chatSend event could be registered. Check the Content Log for API availability.");
  }
  return listening;
}
