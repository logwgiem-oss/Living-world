import {Logger} from "./core/logger.js";
import {registerLifecycle} from "./world/playerLifecycle.js";
import {registerDeathAnnouncements} from "./deathAnnouncements.js";
import {registerChat} from "./communication/chatRouter.js";
import {registerActivityTracking} from "./observation/activityTracker.js";
import {startSchedulers} from "./autonomy/scheduler.js";
Logger.info("Starting scripted intelligence");
registerLifecycle();registerDeathAnnouncements();registerChat();registerActivityTracking();startSchedulers();
Logger.info("Living World is awake");