import {
  world,
  system,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus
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
    try {
      tellPlayer(player, "I couldn't process that message. Check the Content Log.");
    } catch {}
  }
}

function registerWorldCommand() {
  system.beforeEvents.startup.subscribe((init) => {
    try {
      // Eight optional words let players send a short natural-language request.
      // Minecraft custom command parameters are token-based, so join them back
      // into one sentence before passing it to the conversation engine.
      const optionalParameters = Array.from({ length: 8 }, (_, index) => ({
        name: "word" + (index + 1),
        type: CustomCommandParamType.String
      }));

      init.customCommandRegistry.registerCommand(
        {
          name: "livingworld:world",
          description: "Talk to Living World",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          optionalParameters
        },
        (origin, ...words) => {
          const player = origin.sourceEntity;
          const message = words.filter((word) => typeof word === "string" && word.length > 0).join(" ").trim();

          if (!player || typeof player.sendMessage !== "function") {
            return {
              status: CustomCommandStatus.Failure,
              message: "This command can only be used by a player."
            };
          }

          if (!message) {
            return {
              status: CustomCommandStatus.Success,
              message: "Try /world hello, /world what are you doing, or /world make it day."
            };
          }

          // Custom command callbacks run in a read-only context.
          system.run(() => handle(player, message));

          return {
            status: CustomCommandStatus.Success,
            message: "Message sent to Living World."
          };
        }
      );
      Logger.info("Registered /world (livingworld:world) conversation command.");
    } catch (error) {
      Logger.error("Could not register /world custom command", error);
    }
  });
}

export function registerChat() {
  registerWorldCommand();

  const afterSignal = world.afterEvents?.chatSend;
  const beforeSignal = world.beforeEvents?.chatSend;

  Logger.info(
    "Chat API probe: afterEvents.chatSend=" + !!afterSignal +
    ", beforeEvents.chatSend=" + !!beforeSignal
  );

  if (afterSignal && typeof afterSignal.subscribe === "function") {
    try {
      afterSignal.subscribe((event) => {
        handle(event.sender, event.message);
      });
      Logger.info("Natural chat listener registered on world.afterEvents.chatSend.");
      return true;
    } catch (error) {
      Logger.warn("After-chat listener registration failed: " + String(error));
    }
  }

  if (beforeSignal && typeof beforeSignal.subscribe === "function") {
    try {
      beforeSignal.subscribe((event) => {
        const player = event.sender;
        const message = event.message;
        system.run(() => handle(player, message));
      });
      Logger.info("Natural chat listener registered on world.beforeEvents.chatSend.");
      return true;
    } catch (error) {
      Logger.warn("Before-chat listener registration failed: " + String(error));
    }
  }

  Logger.warn("Normal chat listener is unavailable; the registered /world command is the conversation route.");
  return false;
}
