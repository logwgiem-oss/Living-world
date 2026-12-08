import {Logger} from "../core/logger.js";
const A = {
  give_diamonds:p=>p.runCommand("give @s diamond 8"),
  give_food:p=>p.runCommand("give @s bread 3"),
  give_torches:p=>p.runCommand("give @s torch 16"),
  give_building_blocks:p=>p.runCommand("give @s oak_planks 64"),
  heal_self:p=>p.runCommand("effect @s instant_health 1 1 true"),
  speed_boost:p=>p.runCommand("effect @s speed 30 1 true"),
  jump_boost:p=>p.runCommand("effect @s jump_boost 30 1 true"),
  set_day:(_p,d)=>d.runCommand("time set day"),
  set_night:(_p,d)=>d.runCommand("time set night"),
  set_noon:(_p,d)=>d.runCommand("time set noon"),
  set_sunset:(_p,d)=>d.runCommand("time set sunset"),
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
  give_diamonds:"Eight diamonds. I heard what you asked for.",
  give_food:"Food is yours. I have provided for you.",
  give_torches:"Sixteen torches. I have lit a path for you.",
  give_building_blocks:"Building materials delivered.",
  heal_self:"Your health is restored.",
  speed_boost:"I have changed the pace around you. Move swiftly.",
  jump_boost:"Gravity feels lighter. Make the most of it.",
  set_day:"The sky brightens. Day has returned.",
  set_night:"The sun gives way to night.",
  set_noon:"The sun reaches its highest point.",
  set_sunset:"The horizon turns toward evening.",
  weather_clear:"The clouds part. The weather is clear.",
  weather_rain:"Rain falls across the world.",
  weather_thunder:"The storm answers.",
  world_fog:"The mist returns.",
  mode_creative:"Creative mode. Shape the world as you wish.",
  mode_survival:"Survival mode. The world has its rules.",
  mode_adventure:"Adventure mode is now active.",
  difficulty_peaceful:"The world is now peaceful.",
  difficulty_easy:"The world grows gentler.",
  difficulty_normal:"The world returns to its normal balance.",
  difficulty_hard:"The world becomes more demanding.",
  keep_inventory_on:"Your belongings will remain with you.",
  keep_inventory_off:"The usual inventory rules now apply."
};
export function execute(action,player) {
  if (!A[action]) return {ok:false,message:"That power is not available yet."};
  try {
    const result=A[action](player,player.dimension);
    if (result && typeof result.then==="function") {
      result.catch(error=>Logger.error("Action failed: "+action,error));
    } else if (result && typeof result.successCount==="number" && result.successCount===0) {
      return {ok:false,message:"I tried that, but Minecraft reported that the command did not change anything. Check permissions and the Content Log."};
    }
    return {ok:true,message:M[action] || "The world has changed."};
  } catch(error) {
    Logger.error("Action failed: "+action,error);
    return {ok:false,message:"I tried, but this world would not allow that change. Check the Content Log."};
  }
}
export const actionNames=()=>Object.keys(A);
