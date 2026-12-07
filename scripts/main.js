import {world} from "@minecraft/server";
import {Logger} from "./core/logger.js";
import {registerLifecycle} from "./world/playerLifecycle.js";
import {registerChat} from "./communication/chatRouter.js";
import {startSchedulers} from "./autonomy/scheduler.js";
Logger.info("Starting scripted intelligence");
registerLifecycle();registerChat();startSchedulers();
Logger.info("Living World is awake");