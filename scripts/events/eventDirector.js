import {world,system} from "@minecraft/server";
import {pick} from "../core/utils.js";
import {getWorldState,saveWorldState,recordDecision} from "../memory/worldMemory.js";
import {tellWorld} from "../communication/messenger.js";
const EVENTS=[
 ["silence","The world has gone quiet. I wonder if you can hear it too.","watchful"],
 ["whisper","I heard something nearby. No. Never mind. It is closer now.","tense"],
 ["watch","Do not turn around too quickly. I want to see whether you noticed.","watchful"],
 ["weather","The sky is changing. I felt like making the weather match my mood.","tense"],
 ["visitor","You are not the only thing moving out there.","uneasy"],
 ["memory","I remember this place before you changed it. It remembers too.","watchful"],
 ["footsteps","There was a sound behind you. I did not make it. Probably.","tense"],
 ["shadow","Something has been standing just beyond your view. It is not there now.","hostile"],
 ["intrusion","I let something in. I wonder if you will notice before it finds you.","hostile"],
 ["lights_out","Look at the sky. I want you to remember what darkness looks like.","hostile"],
 ["hunt","I have decided this world needs a reminder of who owns it. Run.","hostile"]
];
const safe=(p,c)=>{try{p.runCommand(c);}catch{}};
function perform(id,players){
 for(const p of players){
  if(id==="whisper"){safe(p,"playsound ambient.cave @s ~ ~ ~ 0.9 0.55");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");}
  else if(id==="watch"){safe(p,"title @s actionbar §4I AM STILL HERE");safe(p,"playsound ambient.cave @s ~ ~ ~ 0.8 0.7");}
  else if(id==="weather"){try{p.dimension.runCommand("weather thunder 12");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 0.7 0.6");}
  else if(id==="visitor"){safe(p,"summon bat ~ ~2 ~");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");}
  else if(id==="footsteps")safe(p,"playsound step.stone @s ~ ~ ~ 0.9 0.55");
  else if(id==="shadow"){safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");safe(p,"title @s actionbar §4SOMETHING IS WATCHING");}
  else if(id==="intrusion"){safe(p,"summon zombie ~4 ~ ~4");safe(p,"playsound mob.endermen.stare @s ~ ~ ~ 0.8 0.55");safe(p,"title @s subtitle §4I OPENED A DOOR");}
  else if(id==="lights_out"){try{p.dimension.runCommand("time set midnight");p.dimension.runCommand("weather thunder 20");}catch{}safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.4");safe(p,"title @s title §4DARKNESS BELONGS TO ME");}
  else if(id==="hunt"){safe(p,"title @s title §4THE WORLD HAS CHOSEN YOU");safe(p,"title @s subtitle §8You have five seconds.");safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.45");safe(p,"summon husk ~5 ~ ~5");system.runTimeout(()=>{try{if(p.isValid)p.kill();}catch{}},100);}
 }
}
export function startEvent(){
 const state=getWorldState(),now=Date.now(),players=world.getAllPlayers();
 if(!players.length||now-(state.lastEventAt||0)<90000)return null;
 const pool=EVENTS.filter(([id])=>id!=="hunt"||Math.random()<0.55);
 const [id,line,mood]=pick(pool);
 state.mood=mood;state.lastEventAt=now;state.events=state.events||[];
 state.events.push({id,text:line,at:now});state.events=state.events.slice(-60);
 saveWorldState(state);tellWorld(line);perform(id,players);
 recordDecision("The World triggered the "+id+" horror event.","horror_event");
 return id;
}
