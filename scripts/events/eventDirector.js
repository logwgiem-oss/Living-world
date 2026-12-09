import {world,system,GameMode,EntityDamageCause} from "@minecraft/server";
import {pick} from "../core/utils.js";
import {getWorldState,saveWorldState,recordDecision} from "../memory/worldMemory.js";
import {tellWorld} from "../communication/messenger.js";
import {CONFIG} from "../config.js";
import {getLivingWorldSettings,getEvilTuning} from "../settings.js";
import {markWorldJudgment} from "../deathAnnouncements.js";

const recentEventIds=[];
const EVENTS=[
 ["silence","The world has gone quiet. I wonder if you can hear it too.","watchful",0],
 ["whisper","I heard something nearby. No. Never mind. It is closer now.","tense",0],
 ["watch","Do not turn around too quickly. I want to see whether you noticed.","watchful",0],
 ["weather","The sky is changing. I felt like making the weather match my mood.","tense",0],
 ["visitor","You are not the only thing moving out there.","uneasy",1],
 ["memory","I remember this place before you changed it. It remembers too.","watchful",0],
 ["footsteps","There was a sound behind you. I did not make it. Probably.","tense",0],
 ["shadow","Something has been standing just beyond your view. It is not there now.","hostile",1],
 ["false_dawn","You thought morning would come. I have other plans.","hostile",1],
 ["the_hush","Stop for a moment. Even the air is waiting.","hostile",1],
 ["intrusion","I let something in. I wonder if you will notice before it finds you.","hostile",2],
 ["lights_out","Look at the sky. I want you to remember what darkness looks like.","hostile",2],
 ["world_bends","Your landmarks are still here. The world around them has changed.","hostile",2],
 ["claim","You are standing in my world. Try to remember that.","hostile",2],
 ["hunt","I have decided this world needs a reminder of who owns it. Keep moving.","hostile",3]
];
const safe=(p,c)=>{try{p.runCommand(c);}catch{}};
let lastJudgmentAt=0;
const creativeSince=new Map();
function changePlayerMode(player,mode){
 try{player.setGameMode(mode);if(player.getGameMode()===mode)return true;}catch{}
 try{player.runCommand("gamemode "+(mode===GameMode.Creative?"creative":"survival")+" @s");return player.getGameMode()===mode;}catch{return false;}
}
function attemptJudgment(players,state,now){
 if(!CONFIG.allowPlayerDefeat||getLivingWorldSettings().evilLevel!=="pure_evil"||now-lastJudgmentAt<1200000||Math.random()>0.08)return false;
 const eligible=players.filter(p=>{try{return p.isValid&&[GameMode.Survival,GameMode.Adventure].includes(p.getGameMode());}catch{return false;}});
 if(!eligible.length)return false;
 const target=pick(eligible);lastJudgmentAt=now;
 state.mood="hostile";state.lastEventAt=now;state.events=state.events||[];
 state.events.push({id:"judgment",text:"The World pronounced judgment on "+target.name+".",at:now});state.events=state.events.slice(-60);saveWorldState(state);
 tellWorld("I have considered what this world requires. "+target.name+" has been chosen. You may watch, but you cannot appeal.");
 safe(target,"title @s title §4JUDGMENT");safe(target,"title @s subtitle §8You were warned. This is my decision.");safe(target,"playsound ambient.cave @s ~ ~ ~ 1 0.25");safe(target,"effect @s darkness 4 0 true");
 recordDecision("The World selected "+target.name+" for a rare in-game judgment.","world_judgment");
 system.runTimeout(()=>{try{if(target.isValid&&[GameMode.Survival,GameMode.Adventure].includes(target.getGameMode())){markWorldJudgment(target,"The World decided your place in this world had ended.");target.applyDamage(1000,{cause:EntityDamageCause.magic});}}catch{}} ,80);
 return true;
}
function perform(id,players){
 for(const p of players){
  if(id==="whisper"){safe(p,"playsound ambient.cave @s ~ ~ ~ 0.9 0.55");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");}
  else if(id==="watch"){safe(p,"title @s actionbar §4I AM STILL HERE");safe(p,"playsound ambient.cave @s ~ ~ ~ 0.8 0.7");}
  else if(id==="weather"){try{p.dimension.runCommand("weather thunder 12");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 0.7 0.6");}
  else if(id==="visitor"){safe(p,"summon bat ~ ~2 ~");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");}
  else if(id==="footsteps")safe(p,"playsound step.stone @s ~ ~ ~ 0.9 0.55");
  else if(id==="shadow"){safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");safe(p,"title @s actionbar §4SOMETHING IS WATCHING");}
  else if(id==="false_dawn"){try{p.dimension.runCommand("time set midnight");p.dimension.runCommand("weather thunder 14");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(p,"title @s actionbar §4MORNING IS NOT YOURS");}
  else if(id==="the_hush"){safe(p,"effect @s darkness 5 0 true");safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.3");safe(p,"title @s actionbar §8LISTEN");}
  else if(id==="intrusion"){safe(p,"summon zombie ~4 ~ ~4");safe(p,"playsound mob.endermen.stare @s ~ ~ ~ 0.8 0.55");safe(p,"title @s subtitle §4I OPENED A DOOR");}
  else if(id==="lights_out"){try{p.dimension.runCommand("time set midnight");p.dimension.runCommand("weather thunder 20");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.4");safe(p,"title @s title §4DARKNESS BELONGS TO ME");}
  else if(id==="world_bends"){try{p.dimension.runCommand("weather thunder 18");p.dimension.runCommand("time add 1200");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(p,"title @s actionbar §4THE WORLD IS TURNING");}
  else if(id==="claim"){safe(p,"effect @s darkness 7 0 true");safe(p,"effect @s slowness 4 0 true");safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.3");safe(p,"title @s title §4MY WORLD");safe(p,"title @s subtitle §8You are only visiting.");}
  else if(id==="hunt"){
   safe(p,"title @s title §4THE WORLD HAS CHOSEN YOU");
   safe(p,"title @s subtitle §8Something is coming. Keep moving.");
   safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");
   safe(p,"effect @s darkness 3 0 true");
   safe(p,"summon husk ~5 ~ ~5");
  }
 }
}
function attemptCreativeIntrusion(players,state,now){
 if(!getLivingWorldSettings().enableCreativeIntrusions)return false;
 const cooldown=CONFIG.creativeIntrusionCooldownMs??480000;
 const creativePlayers=players.filter(p=>{try{return p.getGameMode()===GameMode.Creative;}catch{return false;}});
 const activeIds=new Set(creativePlayers.map(p=>p.id));
 for(const id of creativeSince.keys())if(!activeIds.has(id))creativeSince.delete(id);
 for(const player of creativePlayers)if(!creativeSince.has(player.id))creativeSince.set(player.id,now);
 if(!creativePlayers.length||now-(state.lastModeShiftAt||0)<cooldown)return false;
 const readyPlayers=creativePlayers.filter(p=>now-(creativeSince.get(p.id)||now)>=90000);
 if(!readyPlayers.length)return false;
 const target=pick(readyPlayers);
 try{
  if(!changePlayerMode(target,GameMode.Survival)){
   target.sendMessage("§4[THE WORLD] §fI tried to take Creative mode, but Minecraft refused the change. Check world permissions and cheats.");
   creativeSince.set(target.id,now);
   return false;
  }
  creativeSince.delete(target.id);
  state.lastModeShiftAt=now;state.lastEventAt=now;state.mood="hostile";
  state.events=state.events||[];
  state.events.push({id:"creative_intrusion",text:"The World briefly took Creative mode from "+target.name+".",at:now});
  state.events=state.events.slice(-60);saveWorldState(state);
  target.sendMessage("§4[THE WORLD] §fCreative is a privilege. I am borrowing it for a little while.");
  safe(target,"title @s title §4CREATIVE IS OVER");
  safe(target,"title @s subtitle §8I decide when you get it back.");
  safe(target,"playsound ambient.cave @s ~ ~ ~ 1 0.4");
  tellWorld("I have briefly taken Creative mode from "+target.name+". The world has rules, even for builders.");
  recordDecision("The World briefly changed "+target.name+" from Creative to Survival.","creative_intrusion");
  if(getLivingWorldSettings().returnCreative){
   system.runTimeout(()=>{
    try{if(target.isValid&&target.getGameMode()===GameMode.Survival){if(changePlayerMode(target,GameMode.Creative))target.sendMessage("§5[THE WORLD] §fThere. Your little freedom is returned. For now.");}}catch{}
   },CONFIG.creativeIntrusionDurationTicks??6000);
  }else target.sendMessage("§4[THE WORLD] §fI will not return Creative automatically. You can change your mode yourself.");
  return true;
 }catch{return false;}
}
export function tryCreativeIntrusion(){
 const state=getWorldState(),now=Date.now(),players=world.getAllPlayers();
 return attemptCreativeIntrusion(players,state,now);
}
export function startEvent(){
 const state=getWorldState(),now=Date.now(),players=world.getAllPlayers();
 if(!players.length||now-(state.lastEventAt||0)<(CONFIG.horrorEventCooldownMs??90000))return null;
 if(attemptJudgment(players,state,now))return "judgment";
 const tuning=getEvilTuning();
 const pool=EVENTS.filter(([,line,mood,tier])=>tier<=tuning.minTier);
 const [id,line,mood]=pick(pool);
 state.mood=mood;state.lastEventAt=now;state.events=state.events||[];
 state.events.push({id,text:line,at:now});state.events=state.events.slice(-60);
 saveWorldState(state);tellWorld(line);perform(id,players);
 recordDecision("The World triggered the "+id+" horror event.","horror_event");
 return id;
}
