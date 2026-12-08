import {world} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile,remember} from "../memory/playerMemory.js";
import {tellPlayer} from "../communication/messenger.js";
import {Logger} from "../core/logger.js";

const greeted = new Set();
function greet(player) {
  if (!player || greeted.has(player.id)) return;
  greeted.add(player.id);
  const profile = loadProfile(player);
  const first = !profile.welcomed;
  profile.welcomed = true;
  saveProfile(player, profile);
  if (first) {
    remember(player, profile, "Entered the Living World for the first time.", "milestone", 4);
    tellPlayer(player, "A new presence has entered my world. I will learn who you are.");
    if (CONFIG.enableFogOnFirstJoin) {
      try { player.runCommand(CONFIG.fogCommand); }
      catch (error) { Logger.warn("Fog failed: " + error); }
    }
  } else {
    tellPlayer(player, profile.trust >= 75 ? "Welcome back, trusted friend." : "You have returned to my world.");
  }
  Logger.info(player.name + " greeted.");
}

export function registerLifecycle() {
  world.afterEvents.playerSpawn.subscribe(event => {
    if (event.initialSpawn) greet(event.player);
  });
  world.afterEvents.playerLeave.subscribe(event => {
    greeted.delete(event.playerId);
    Logger.info(event.playerName + " left.");
  });
  // In Script API v2, worldLoad can occur after the first playerSpawn event.
  // Greet players already present so the first-join message is not missed.
  for (const player of world.getAllPlayers()) greet(player);
  Logger.info("Player lifecycle listeners enabled.");
}
