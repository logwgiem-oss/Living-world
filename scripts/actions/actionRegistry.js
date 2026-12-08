import {ItemTypes} from "@minecraft/server";
import {Logger} from "../core/logger.js";
import {executeMinecraftCommand} from "./commandExecutor.js";
const A = {\n  minecraft_command:p=>p.runCommand("time query daytime"),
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
function failed(result) {
  return result && typeof result.successCount === "number" && result.successCount === 0;
}
export function execute(action,player,options={}) {
  try {
    let result,message;
    if(action==="minecraft_command")return executeMinecraftCommand(player,options.command);
    if(action==="give_item"){
      const id=String(options.itemId||"").toLowerCase();
      const count=Math.max(1,Math.min(64,Math.floor(Number(options.count)||1)));
      if(!/^[a-z0-9_]+:[a-z0-9_]+$/.test(id) || !ItemTypes.get(id)) {
        return {ok:false,message:"I could not find that as an item in this Minecraft world. Try the item's actual name."};
      }
      result=player.runCommand("give @s "+id+" "+count);
      message="I gave you "+count+" "+id.split(":")[1].replace(/_/g," ")+".";
    } else if(action==="locate_structure"){
      const id=String(options.structure||"").toLowerCase();
      if(!/^[a-z0-9_]+$/.test(id))return{ok:false,message:"I couldn't identify that structure."};
      result=player.runCommand("locate structure "+id);
      message=result?.statusMessage||("I searched for the nearest "+(options.structureName||id)+". Check the coordinates in chat.");
    } else if(action==="harmless_prank"){
      const pranks=[
        ()=>player.runCommand("summon chicken ~ ~ ~"),
        ()=>player.runCommand("title @s title §dTHE WORLD IS WATCHING"),
        ()=>player.runCommand("playsound random.orb @s ~ ~ ~ 1 0.7"),
        ()=>player.runCommand("particle minecraft:totem_particle ~ ~1 ~")
      ];
      result=pranks[Math.floor(Math.random()*pranks.length)]();
      message="A little surprise. I do enjoy keeping you guessing.";
    } else {
      if(!A[action])return{ok:false,message:"I have not learned how to do that yet."};
      result=A[action](player,player.dimension);
      message="The world has changed.";
    }
    if(result&&typeof result.then==="function") {
      return {ok:false,message:"Minecraft has not confirmed that action yet. Check the Content Log if it did not happen."};
    }
    if(failed(result))return{ok:false,message:result.statusMessage||"Minecraft rejected that action. Check permissions and the Content Log."};
    return{ok:true,message};
  } catch(error) {
    Logger.error("Action failed: "+action,error);
    return{ok:false,message:"Minecraft would not allow that action here: "+String(error?.message||error)};
  }
}
export const actionNames=()=>Object.keys(A);
