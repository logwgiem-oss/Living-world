import { world, system } from "@minecraft/server";
import { handleConversation } from "../brain/conversationEngine.js";
import { routeCommand } from "../commands/commandRouter.js";
import { Logger } from "../core/logger.js";

function handle(player, rawMessage) {
  if (!player || typeof rawMessage !== "string") return;
  const message = rawMessage.trim();
  if (!message) return;

  try {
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
  const afterSignal = world.afterEvents?.chatSend;
  const beforeSignal = world.beforeEvents?.chatSend;

  Logger.info(
    "Chat API probe: afterEvents.chatSend=" + !!afterSignal +
    ", beforeEvents.chatSend=" + !!beforeSignal
  );

  // Prefer the after-event: it runs after chat is sent and allows normal gameplay APIs.
  if (afterSignal && typeof afterSignal.subscribe === "function") {
    try {
      afterSignal.subscribe((event) => {
        Logger.info("Natural chat received from " + event.sender.name + ": " + event.message);
        handle(event.sender, event.message);
      });
      Logger.info("Natural chat listener registered on world.afterEvents.chatSend.");
      return true;
    } catch (error) {
      Logger.warn("After-chat listener registration failed: " + String(error));
    }
  }

  // Fallback for builds exposing only the before-event.
  if (beforeSignal && typeof beforeSignal.subscribe === "function") {
    try {
      beforeSignal.subscribe((event) => {
        const player = event.sender;
        const message = event.message;
        Logger.info("Natural chat received from " + player.name + ": " + message);
        system.run(() => handle(player, message));
      });
      Logger.info("Natural chat listener registered on world.beforeEvents.chatSend.");
      return true;
    } catch (error) {
      Logger.warn("Before-chat listener registration failed: " + String(error));
    }
  }

  Logger.error("No chatSend event is exposed. Confirm Beta APIs is enabled and the pack uses the beta server module.");
  return false;
}
