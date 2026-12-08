import {Logger} from "../core/logger.js";
const A = {
  give_food:p=>p.runCommand("give @s bread 3"),
  give_torches:p=>p.runCommand("give @s torch 16"),
  give_building_blocks:p=>p.runCommand("give @s oak_planks 64"),
  heal_self:p=>p.runCommand("effect @s instant_health 1 1 true"),
  speed_boost:p=>p.runCommand("effect @s speed 30 1 true"),
  jump_boost:p=>p.runCommand("effect @s jump_boost 30 1 true"),
  set_day:(_p,d)=>d.runCommand("time set day"),
  set_night:(_p,d)=>d.runCommand("time set night"),
  weather_clear:(_p,d)=>d.runCommand("weather clear"),
  weather_rain:(_p,d)=>d.runCommand("weather rain"),
  weather_thunder:(_p,d)=>d.runCommand("weather thunder"),
  world_fog:p=>p.runCommand("fog @s push suk:lore_fog_day sum:lore_fog_day"),
  mode_creative:p=>p.runCommand("gamemode creative @s"),
  mode_survival:p=>p.runCommand("gamemode survival @s"),
  mode_adventure:p=>p.runCommand("gamemode adventure @s"),
  difficulty_peaceful:(_p,d)=>d.runCommand("difficulty peaceful"),
  difficulty_easy:(_p,d)=>d.runCommand("difficulty easy"),
  difficulty_normal:(_p,d)=>d.runCommand("difficulty normal"),
  difficulty_hard:(_p,d)=>d.runCommand("difficulty hard"),
  keep_inventory_on:(_p,d)=>d.runCommand("gamerule keepinventory true"),
  keep_inventory_off:(_p,d)=>d.runCommand("gamerule keepinventory false")
};
const M = {
  give_food:"Here. Take some food.",give_torches:"Sixteen torches. Light the way.",
  give_building_blocks:"Here are building blocks for your project.",heal_self:"You are recovering.",
  speed_boost:"A little burst of speed.",jump_boost:"Try that jump.",
  set_day:"The day returns.",set_night:"Night settles over the world.",
  weather_clear:"The skies clear.",weather_rain:"Rain begins to fall.",
  weather_thunder:"A storm rolls across the world.",world_fog:"The mist returns.",
  mode_creative:"Your game mode is now Creative.",mode_survival:"Your game mode is now Survival.",
  mode_adventure:"Your game mode is now Adventure.",difficulty_peaceful:"Difficulty set to Peaceful.",
  difficulty_easy:"Difficulty set to Easy.",difficulty_normal:"Difficulty set to Normal.",
  difficulty_hard:"Difficulty set to Hard.",keep_inventory_on:"Keep Inventory is enabled.",
  keep_inventory_off:"Keep Inventory is disabled."
};
export function execute(action,player) {
  if (!A[action]) return {ok:false,message:"That action is not in my approved action list yet."};
  try { A[action](player,player.dimension); return {ok:true,message:M[action] || "Done."}; }
  catch(error) { Logger.error("Action failed: "+action,error); return {ok:false,message:"I could not complete that action. Check the Content Log."}; }
}
export const actionNames=()=>Object.keys(A);
