import {Logger} from "../core/logger.js";

// Executes a deliberately broad, validated subset of Bedrock commands as the requesting player.
// This keeps Minecraft's own permission checks in place and blocks command chaining/selectors.
const SAFE_SUMMONS=new Set(["minecraft:zombie","minecraft:spider","minecraft:skeleton","minecraft:creeper","minecraft:witch","minecraft:slime","minecraft:cave_spider","minecraft:enderman","minecraft:phantom","minecraft:chicken","minecraft:cow","minecraft:pig","minecraft:sheep","minecraft:wolf","minecraft:cat","minecraft:villager","minecraft:iron_golem"]);
const SAFE_EFFECTS=new Set(["speed","slowness","haste","mining_fatigue","strength","instant_health","jump_boost","nausea","regeneration","resistance","fire_resistance","water_breathing","invisibility","night_vision","weakness","poison","absorption","slow_falling","conduit_power","dolphins_grace","bad_omen","health_boost"]);
const SAFE_GAMERULES=new Set(["dodaylightcycle","doweathercycle","domobspawning","keepinventory","mobgriefing","naturalregeneration","pvp","showcoordinates","falldamage","firespread","tntexplodes","commandblocksenabled","sendcommandfeedback","doentitydrops","dotiledrops","randomtickspeed","playerssleepingpercentage"]);
const SAFE_BLOCKS=new Set(["minecraft:torch","minecraft:lantern","minecraft:oak_planks","minecraft:stone","minecraft:cobblestone","minecraft:glass","minecraft:glowstone","minecraft:sea_lantern","minecraft:air"]);
const WORD=/^[a-z0-9_:.-]+$/i;
function validate(raw){
  let c=String(raw||"").trim().replace(/^\//,"");
  if(!c||c.length>180||/[;\n\r]|&&|\|\|/.test(c))return null;
  const p=c.split(/\s+/),cmd=p[0].toLowerCase();
  const number=(v,min,max)=>v!==undefined&&/^-?\d+(?:\.\d+)?$/.test(v)&&Number(v)>=min&&Number(v)<=max;
  if(cmd==="time"&&p.length===3&&p[1]==="set"&&/^(day|night|noon|midnight|sunrise|sunset|\d+)$/.test(p[2]))return c;
  if(cmd==="time"&&p.length===3&&p[1]==="add"&&number(p[2],-24000,24000))return c;
  if(cmd==="weather"&&p.length>=2&&p.length<=3&&/^(clear|rain|thunder)$/.test(p[1])&&(p.length===2||number(p[2],1,1000000)))return c;
  if(cmd==="difficulty"&&p.length===2&&/^(peaceful|easy|normal|hard)$/.test(p[1]))return c;
  if(cmd==="gamemode"&&p.length===2&&/^(survival|creative|adventure|s|c|a)$/.test(p[1]))return c+" @s";
  if(cmd==="gamemode"&&p.length===3&&/^(survival|creative|adventure|s|c|a)$/.test(p[1])&&p[2]==="@s")return c;
  if(cmd==="gamerule"&&p.length===3&&SAFE_GAMERULES.has(p[1].toLowerCase())&&/^(true|false|\d{1,6})$/i.test(p[2]))return c;
  if(cmd==="effect"&&p.length>=3&&p.length<=6&&p[1]==="@s"&&SAFE_EFFECTS.has(p[2])&&(p.length<4||number(p[3],1,3600))&&(p.length<5||number(p[4],0,4))&&(p.length<6||/^(true|false)$/i.test(p[5])))return c;
  if(cmd==="give"&&p.length>=3&&p.length<=4&&p[1]==="@s"&&WORD.test(p[2])&&(p.length===3||number(p[3],1,64)))return c;
  if(cmd==="clear"&&p.length>=2&&p.length<=4&&p[1]==="@s"&&(p.length<3||WORD.test(p[2]))&&(p.length<4||number(p[3],1,64)))return c;
  if((cmd==="xp"||cmd==="experience")&&p.length===4&&p[1]==="add"&&p[2]==="@s"&&number(p[3],1,1000))return c+" points";
  if(cmd==="xp"||cmd==="experience")if(p.length===5&&p[1]==="add"&&p[2]==="@s"&&number(p[3],1,1000)&&/^(points|levels)$/.test(p[4]))return c;
  if(cmd==="locate"&&p.length===3&&p[1]==="structure"&&WORD.test(p[2]))return c;
  if(cmd==="summon"&&p.length>=2&&p.length<=5){const entity=p[1].includes(":")?p[1]:"minecraft:"+p[1];if(SAFE_SUMMONS.has(entity)&&(p.length===2||p.slice(2).every(v=>v==="~"||number(v,-64,320))))return "summon "+entity+(p.length>2?" "+p.slice(2).join(" "):"");}
  if(cmd==="tp"&&p.length===5&&p[1]==="@s"&&p.slice(2).every(v=>v==="~"||number(v,-30000000,30000000)))return c;
  if(cmd==="setblock"&&p.length===5&&p.slice(1,4).every(v=>v==="~"||number(v,-30000000,30000000))&&SAFE_BLOCKS.has(p[4]))return c;
  if(cmd==="title"&&p.length>=3&&p[1]==="@s"&&/^(title|subtitle|actionbar|clear|reset)$/.test(p[2])&&p.slice(3).join(" ").length<=80&&!/[\\\\;<>]/.test(p.slice(3).join(" ")))return c;
  if(cmd==="playsound"&&p.length>=3&&p.length<=4&&WORD.test(p[1])&&p[2]==="@s")return c;
  if(cmd==="particle"&&p.length===5&&WORD.test(p[1])&&p.slice(2).every(v=>v==="~"||number(v,-30000000,30000000)))return c;
  return null;
}
export function executeMinecraftCommand(player,raw){
  const command=validate(raw);
  if(!command)return{ok:false,message:"I won't run that command as written. I support validated time, weather, difficulty, game mode, gamerules, effects, items, XP, structure locating, selected summons, safe teleporting, a small set of block placements, titles, sounds and particles. Use @s for yourself."};
  try{
    const result=player.runCommand(command);
    if(result&&typeof result.then==="function")return{ok:false,message:"Minecraft has not confirmed the command yet; I won't claim it worked."};
    if(result&&typeof result.successCount==="number"&&result.successCount===0)return{ok:false,message:result.statusMessage||"Minecraft rejected the command."};
    return{ok:true,message:result?.statusMessage||"Minecraft accepted: "+command};
  }catch(error){
    Logger.warn("Validated command rejected: "+command+"; "+String(error));
    return{ok:false,message:"Minecraft rejected that command: "+String(error?.message||error)};
  }
}
