import {world} from "@minecraft/server";
import {Logger} from "./core/logger.js";
import {registerLifecycle} from "./world/playerLifecycle.js";
import {registerWorldCommand, registerChatListeners} from "./communication/chatRouter.js";
import {registerActivityTracking} from "./observation/activityTracker.js";
import {startSchedulers} from "./autonomy/scheduler.js";

Logger.info("Living World script loaded; waiting for worldLoad.");
registerWorldCommand();

let initialized = false;
world.afterEvents.worldLoad.subscribe(() => {
  if (initialized) return;
  initialized = true;
  try {
    Logger.info("World loaded. Starting Living World systems.");
    registerLifecycle();
    registerChatListeners();
    registerActivityTracking();
    startSchedulers();
    world.sendMessage("§5[THE WORLD] §fI am awake. I can see this world now.");
    Logger.info("Living World is awake.");
  } catch (error) {
    Logger.error("World initialisation failed.", error);
    try { world.sendMessage("§c[Living World] Startup failed. Check the Content Log."); } catch {}
  }
});
