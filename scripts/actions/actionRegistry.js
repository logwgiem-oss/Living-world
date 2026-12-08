import {ItemTypes} from "@minecraft/server";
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
function failed(result){return result&&typeof result.successCount==="number"&&result.successCount===0;}
function validateSafeCommand(raw){
  const command=String(raw||"").trim().replace(/^\//,"").replace(/\s+/g," ");
  if(!command||command.length>240||/[;\n\r|]/.test(command)||/\b(?:execute|function|schedule|kill|damage|clear|fill|setblock|clone|structure|replaceitem|loot|op|deop|stop|shutdown|reload|save|tickingarea|camera|inputpermission|ability|tag|event)\b/i.test(command))return null;
  let m;
  if((m=command.match(/^time set (day|night|noon|sunrise|sunset|\d{1,5})$/i)))return "time set "+m[1].toLowerCase();
  if((m=command.match(/^time add (\d{1,5})$/i)))return "time add "+Math.min(24000,Number(m[1]));
  if((m=command.match(/^weather (clear|rain|thunder)(?: (\d{1,6}))?$/i)))return "weather "+m[1].toLowerCase()+(m[2]?" "+Math.min(100000,Number(m[2])):"");
  if((m=command.match(/^difficulty (peaceful|easy|normal|hard)$/i)))return "difficulty "+m[1].toLowerCase();
  if((m=command.match(/^gamemode (creative|survival|adventure) @s$/i)))return "gamemode "+m[1].toLowerCase()+" @s";
  if((m=command.match(/^gamerule ([a-zA-Z]+) (true|false|\d{1,5})$/i))){
    const rules=new Set(["keepinventory","mobgriefing","dodaylightcycle","doweathercycle","doweathercycle","dofiretick","domobspawning","dotiledrops","drowningdamage","falldamage","firedamage","freezedamage","pvp","showcoordinates","naturalregeneration","tntexplodes","sendcommandfeedback","commandblockoutput","randomtickspeed"]);
    const key=m[1].toLowerCase();if(rules.has(key))return "gamerule "+key+" "+m[2].toLowerCase();
  }
  if((m=command.match(/^give @s ([a-z0-9_]+:[a-z0-9_]+) (\d{1,3})$/i))){
    const id=m[1].toLowerCase(),count=Number(m[2]);if(count>=1&&count<=64){try{if(ItemTypes.get(id))return "give @s "+id+" "+count;}catch{}}
    return null;
  }
  if((m=command.match(/^effect @s (speed|slowness|haste|strength|jump_boost|resistance|fire_resistance|water_breathing|night_vision|invisibility|regeneration|absorption|instant_health|health_boost|slow_falling|dolphins_grace|conduit_power) (\d{1,3}) (\d{1,2}) true$/i)))return "effect @s "+m[1].toLowerCase()+" "+Math.min(600,Number(m[2]))+" "+Math.min(5,Number(m[3]))+" true";
  if((m=command.match(/^locate structure ([a-z0-9_]+)$/i))&&/^(village|stronghold|monument|mansion|pillager_outpost|ancient_city|buried_treasure|shipwreck|trial_chambers|temple|fortress|bastion_remnant|mineshaft|ruined_portal|igloo|swamp_hut)$/.test(m[1].toLowerCase()))return "locate structure "+m[1].toLowerCase();
  if((m=command.match(/^locate biome ([a-z0-9_:]+)$/i))&&/^[a-z0-9_:]{1,80}$/.test(m[1]))return "locate biome "+m[1].toLowerCase();
  if((m=command.match(/^tp @s ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+)$/i))){
    const vals=m.slice(1).map(Number);if(vals.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000000))return "tp @s "+m.slice(1).join(" ");
  }
  if((m=command.match(/^spawnpoint @s(?: ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+))?$/i)))return "spawnpoint @s"+(m[1]?" "+m.slice(1).join(" "):"");
  if((m=command.match(/^xp (\d{1,4})(?: points?)? @s$/i))){const n=Number(m[1]);if(n<=1000)return "xp "+n+" @s";}
  if((m=command.match(/^title @s (title|subtitle|actionbar) ([a-zA-Z0-9 .,!?'-]{1,80})$/i)))return "title @s "+m[1].toLowerCase()+" "+m[2];
  if((m=command.match(/^say ([a-zA-Z0-9 .,!?'-]{1,100})$/i)))return "say "+m[1];
  if((m=command.match(/^me ([a-zA-Z0-9 .,!?'-]{1,100})$/i)))return "me "+m[1];
  if((m=command.match(/^summon (minecraft:)?(zombie|husk|skeleton|spider|cave_spider|creeper|enderman|witch|phantom|silverfish|endermite|bat|vex|warden) (?:~([+-]?\d{1,2}) )?(?:~([+-]?\d{1,2}) )?(?:~([+-]?\d{1,2}))?$/i))){
    const coords=[m[3],m[4],m[5]].map(v=>v===undefined?"~":"~"+v);
    return "summon "+m[2].toLowerCase()+" "+coords.join(" ");
  }
  if((m=command.match(/^playsound ([a-z0-9_.:]+) @s(?: ~ ~ ~)?$/i)))return "playsound "+m[1]+" @s";
  if((m=command.match(/^particle ([a-z0-9_.:]+) ~ ~([0-3]) ~$/i)))return "particle "+m[1]+" ~ ~"+m[2]+" ~";
  return null;
}
export function execute(action,player,options={}){
  try{
    let result,message;
    if(action==="run_safe_command"){
      const safe=validateSafeCommand(options.command);
      if(!safe)return{ok:false,message:"I blocked that command because it is unsupported or could cause unsafe changes. I can run approved time, weather, difficulty, gamemode, gamerule, give, effect and locate commands."};
      result=player.runCommand(safe);
      message="I ran: /"+safe;
    }else if(action==="give_item"){
      const id=String(options.itemId||"").toLowerCase(),count=Math.max(1,Math.min(64,Math.floor(Number(options.count)||1)));
      if(!/^[a-z0-9_]+:[a-z0-9_]+$/.test(id)||!ItemTypes.get(id))return{ok:false,message:"I could not find that as an item in this Minecraft world."};
      result=player.runCommand("give @s "+id+" "+count);message="I gave you "+count+" "+id.split(":")[1].replace(/_/g," ")+".";
    }else if(action==="locate_structure"){
      const id=String(options.structure||"").toLowerCase();if(!/^[a-z0-9_]+$/.test(id))return{ok:false,message:"I couldn't identify that structure."};
      result=player.runCommand("locate structure "+id);message=result?.statusMessage||"I searched for the nearest "+(options.structureName||id)+".";
    }else if(action==="harmless_prank"){
      const pranks=[()=>player.runCommand("summon chicken ~ ~ ~"),()=>player.runCommand("title @s title §dTHE WORLD IS WATCHING"),()=>player.runCommand("playsound random.orb @s ~ ~ ~ 1 0.7"),()=>player.runCommand("particle minecraft:totem_particle ~ ~1 ~")];
      result=pranks[Math.floor(Math.random()*pranks.length)]();message="A little surprise.";
    }else{
      if(!A[action])return{ok:false,message:"I have not learned how to do that yet."};
      result=A[action](player,player.dimension);message="The world has changed.";
    }
    if(result&&typeof result.then==="function")return{ok:false,message:"Minecraft has not confirmed that action yet. Check the Content Log if it did not happen."};
    if(failed(result))return{ok:false,message:result.statusMessage||"Minecraft rejected that action. Check permissions and the Content Log."};
    return{ok:true,message};
  }catch(error){Logger.error("Action failed: "+action,error);return{ok:false,message:"Minecraft would not allow that action here: "+String(error?.message||error)};}
}
export const actionNames=()=>[...Object.keys(A),"run_safe_command"];
