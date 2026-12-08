import {
  world, system, CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus
} from "@minecraft/server";
import { handleConversation } from "../brain/conversationEngine.js";
import { routeCommand } from "../commands/commandRouter.js";
import { Logger } from "../core/logger.js";
import { tellPlayer } from "./messenger.js";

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
    try { tellPlayer(player, "I couldn't process that. Check the Content Log."); } catch {}
  }
}

function registerWorldCommand() {
  system.beforeEvents.startup.subscribe((init) => {
    try {
      const optionalParameters = Array.from({ length: 8 }, (_, i) => ({
        name: "part" + (i + 1),
        type: CustomCommandParamType.String
      }));
      init.customCommandRegistry.registerCommand({
        name: "livingworld:world",
        description: "Talk to Living World using a message",
        permissionLevel: CommandPermissionLevel.Any,
        cheatsRequired: false,
        optionalParameters
      }, (origin, ...parts) => {
        const player = origin.initiator ?? origin.sourceEntity;
        if (!player || typeof player.sendMessage !== "function") {
          return { status: CustomCommandStatus.Failure, message: "Use this command as a player." };
        }
        const message = parts.filter(v => typeof v === "string" && v.length).join(" ").trim();
        if (!message) {
          return { status: CustomCommandStatus.Success, message: "Try /livingworld:world hello or /scriptevent livingworld:chat hello." };
        }
        system.run(() => handle(player, message));
        return { status: CustomCommandStatus.Success, message: "Living World received your message." };
      });
      Logger.info("Registered /livingworld:world conversation command.");
    } catch (error) {
      Logger.error("Could not register /livingworld:world custom command: " + String(error?.reason ?? error));
    }
  });
}

export function registerChat() {
  registerWorldCommand();

  // Stable fallback: script events work even when chatSend is unavailable.
  try {
    world.afterEvents.scriptEventReceive.subscribe(event => {
      if (event.id !== "livingworld:chat") return;
      const player = event.sourceEntity;
      if (player && typeof player.sendMessage === "function") {
        system.run(() => handle(player, event.message ?? ""));
      }
    });
    Logger.info("Registered /scriptevent livingworld:chat fallback.");
  } catch (error) {
    Logger.warn("Script-event chat fallback unavailable: " + String(error));
  }

  const afterSignal = world.afterEvents?.chatSend;
  const beforeSignal = world.beforeEvents?.chatSend;
  Logger.info("Chat API probe: after=" + !!afterSignal + ", before=" + !!beforeSignal);
  if (afterSignal && typeof afterSignal.subscribe === "function") {
    try {
      afterSignal.subscribe(event => handle(event.sender, event.message));
      Logger.info("Normal chat listener registered (afterEvents).");
      return true;
    } catch (error) { Logger.warn("After-chat registration failed: " + String(error)); }
  }
  if (beforeSignal && typeof beforeSignal.subscribe === "function") {
    try {
      beforeSignal.subscribe(event => {
        const player = event.sender, message = event.message;
        system.run(() => handle(player, message));
      });
      Logger.info("Normal chat listener registered (beforeEvents).");
      return true;
    } catch (error) { Logger.warn("Before-chat registration failed: " + String(error)); }
  }
  Logger.warn("Normal chat event unavailable; use /livingworld:world or /scriptevent livingworld:chat.");
  return false;
}
