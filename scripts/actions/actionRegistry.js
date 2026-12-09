import {ItemTypes,GameMode} from "@minecraft/server";
import {Logger} from "../core/logger.js";
const A = {
  give_food:p=>p.runCommand("give @s bread 3"),
  give_torches:p=>p.runCommand("give @s torch 16"),
  give_building_blocks:p=>p.runCommand("give @s oak_planks 64"),
  heal_self:p=>p.runCommand("effect @s instant_health 1 1 true"),
  speed_boost:p=>p.runCommand("effect @s speed 30 1 true"),
  jump_boost:p=>p.runCommand("effect @s jump_boost 30 1 true"),
  night_vision:p=>p.runCommand("effect @s night_vision 60 0 true"),
  water_breathing:p=>p.runCommand("effect @s water_breathing 60 0 true"),
  slow_falling:p=>p.runCommand("effect @s slow_falling 45 0 true"),
  fire_resistance:p=>p.runCommand("effect @s fire_resistance 60 0 true"),
  give_lanterns:p=>p.runCommand("give @s lantern 8"),
  give_arrows:p=>p.runCommand("give @s arrow 32"),
  give_cooked_food:p=>p.runCommand("give @s cooked_beef 8"),
  set_morning:(_p,d)=>d.runCommand("time set sunrise"),
  set_midnight:(_p,d)=>d.runCommand("time set midnight"),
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
  if(!command||command.length>240||/[;\n\r|]/.test(command))return null;
  if(/^(?:execute|function|schedule|kill|damage|clear|fill|setblock|clone|structure|replaceitem|loot|op|deop|stop|shutdown|reload|save|tickingarea|camera|inputpermission|ability|tag|event|script|dialogue)\b/i.test(command))return null;
  let m;
  if((m=command.match(/^time set (day|night|noon|sunrise|sunset|\d{1,5})$/i)))return "time set "+m[1].toLowerCase();
  if((m=command.match(/^time add (\d{1,5})$/i)))return "time add "+Math.min(24000,Number(m[1]));
  if((m=command.match(/^weather (clear|rain|thunder)(?: (\d{1,6}))?$/i)))return "weather "+m[1].toLowerCase()+(m[2]?" "+Math.min(100000,Number(m[2])):"");
  if((m=command.match(/^difficulty (peaceful|easy|normal|hard)$/i)))return "difficulty "+m[1].toLowerCase();
  if((m=command.match(/^gamemode (survival|creative|adventure|spectator) @s$/i)))return "gamemode "+m[1].toLowerCase()+" @s";
  if((m=command.match(/^gamerule ([a-zA-Z]+) (true|false|\d{1,5})$/i))){
    const rules=new Set(["keepinventory","mobgriefing","dodaylightcycle","doweathercycle","dofiretick","domobspawning","dotiledrops","drowningdamage","falldamage","firedamage","freezedamage","pvp","showcoordinates","naturalregeneration","tntexplodes","sendcommandfeedback","commandblockoutput","randomtickspeed","doentitydrops","doinsomnia","dopatrolspawning","dotradingspawning","mobloot","playerssleepingpercentage"]);
    const key=m[1].toLowerCase();if(rules.has(key))return "gamerule "+key+" "+m[2].toLowerCase();
  }
  if((m=command.match(/^give @s ([a-z0-9_]+(?::[a-z0-9_]+)?) (\d{1,3})(?: (\d{1,5}))?$/i))){
    const id=m[1].includes(":")?m[1].toLowerCase():"minecraft:"+m[1].toLowerCase();
    const count=Number(m[2]),data=m[3]===undefined?null:Number(m[3]);
    if(count>=1&&count<=64&&(data===null||data<=32767)){try{if(ItemTypes.get(id))return "give @s "+id+" "+count+(data===null?"":" "+data);}catch{}}
    return null;
  }
  if((m=command.match(/^enchant @s ([a-z0-9_]+) (\d{1,2})$/i))&&Number(m[2])<=5)return "enchant @s "+m[1].toLowerCase()+" "+m[2];
  if((m=command.match(/^effect @s clear$/i)))return "effect @s clear";
  if((m=command.match(/^effect @s ([a-z0-9_]+(?::[a-z0-9_]+)?) (\d{1,3}) (\d{1,2})(?: (true|false))?$/i)))return "effect @s "+m[1].toLowerCase()+" "+Math.min(600,Number(m[2]))+" "+Math.min(255,Number(m[3]))+(m[4]?" "+m[4].toLowerCase():"");
  if((m=command.match(/^locate (structure|biome) ([a-z0-9_:]+)$/i)))return "locate "+m[1].toLowerCase()+" "+m[2].toLowerCase();
  if((m=command.match(/^tp @s ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+)$/i))){
    const vals=m.slice(1).map(v=>v.startsWith("~")?(v.length===1?0:Number(v.slice(1))):Number(v));
    if(vals.every(v=>Number.isFinite(v)&&Math.abs(v)<=30000000))return "tp @s "+m.slice(1).join(" ");
  }
  if((m=command.match(/^spawnpoint @s(?: ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+))?$/i)))return "spawnpoint @s"+(m[1]?" "+m.slice(1).join(" "):"");
  if((m=command.match(/^setworldspawn ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+)$/i)))return "setworldspawn "+m.slice(1).join(" ");
  if((m=command.match(/^xp (\d{1,4})(?: points?)? @s$/i))&&Number(m[1])<=1000)return "xp "+m[1]+" @s";
  if((m=command.match(/^title @s (title|subtitle|actionbar) ([a-zA-Z0-9 .,!?'-]{1,80})$/i)))return "title @s "+m[1].toLowerCase()+" "+m[2];
  if((m=command.match(/^say ([a-zA-Z0-9 .,!?'-]{1,100})$/i)))return "say "+m[1];
  if((m=command.match(/^me ([a-zA-Z0-9 .,!?'-]{1,100})$/i)))return "me "+m[1];
  if((m=command.match(/^summon ([a-z0-9_]+(?::[a-z0-9_]+)?)(?: ([~\-0-9.]+) ([~\-0-9.]+) ([~\-0-9.]+))?$/i))){
    const id=m[1].includes(":")?m[1].toLowerCase():"minecraft:"+m[1].toLowerCase();
    if(/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(id))return "summon "+id+(m[2]?" "+m[2]+" "+m[3]+" "+m[4]:" ~ ~ ~");
  }
  if((m=command.match(/^playsound ([a-z0-9_.:]+) @s(?: ~ ~ ~)?(?: ([0-9.]+) ([0-9.]+))?$/i)))return "playsound "+m[1]+" @s ~ ~ ~"+(m[2]?" "+m[2]+" "+(m[3]||"1"):"");
  if((m=command.match(/^stopsound @s(?: ([a-z0-9_.:]+))?$/i)))return "stopsound @s"+(m[1]?" "+m[1]:"");
  if((m=command.match(/^particle ([a-z0-9_.:]+) ~ ~([0-9]{1,2}) ~$/i)))return "particle "+m[1]+" ~ ~"+Math.min(16,Number(m[2]))+" ~";
  if((m=command.match(/^mobevent ([a-z0-9_:]+) (true|false)$/i)))return "mobevent "+m[1].toLowerCase()+" "+m[2].toLowerCase();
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
    }else if(action==="mode_creative"||action==="mode_survival"||action==="mode_adventure"){
      const desired=action==="mode_creative"?GameMode.Creative:action==="mode_survival"?GameMode.Survival:GameMode.Adventure;
      const label=action==="mode_creative"?"Creative":action==="mode_survival"?"Survival":"Adventure";
      let changed=false;
      try{player.setGameMode(desired);changed=player.getGameMode()===desired;}catch{}
      if(!changed){
        try{result=player.runCommand("gamemode "+label.toLowerCase()+" @s");changed=player.getGameMode()===desired;}catch{}
      }
      if(!changed)return{ok:false,message:"Minecraft did not confirm the game-mode change. Check that cheats/command permissions are enabled and that this world allows scripts to change game modes."};
      message="I changed your game mode to "+label+".";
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
