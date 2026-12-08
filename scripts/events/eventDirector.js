import {world} from "@minecraft/server";
import {pick} from "../core/utils.js";
import {getWorldState,saveWorldState} from "../memory/worldMemory.js";
import {tellWorld,tellPlayer} from "../communication/messenger.js";

const EVENTS=[
 ["silence","Something has gone quiet. Even the world seems to be holding its breath.","watchful"],
 ["whisper","I heard something nearby. No. Never mind. It was probably nothing.","tense"],
 ["watch","Do not turn around too quickly. I want to see whether you noticed.","watchful"],
 ["weather","The sky is changing. I felt like making the weather match my mood.","tense"],
 ["visitor","You are not the only thing moving out there.","uneasy"],
 ["memory","I remember this place before you changed it. It remembers too.","watchful"],
 ["name","I know you are there. I can always tell when you return.","uneasy"],
 ["footsteps","There was a sound behind you. I did not make it. Probably.","tense"]
];

function perform(id,player){
 try{
  if(id==="whisper"){
   player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.85 0.55");
   player.runCommand("particle minecraft:basic_smoke_particle ~ ~1 ~");
  }else if(id==="watch"){
   player.runCommand("title @s actionbar §4I AM STILL HERE");
   player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.7 0.7");
  }else if(id==="weather"){
   player.dimension.runCommand("weather thunder 12");
   player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.65 0.6");
  }else if(id==="visitor"){
   player.runCommand("summon bat ~ ~2 ~");
   player.runCommand("particle minecraft:basic_smoke_particle ~ ~1 ~");
  }else if(id==="name"){
   player.runCommand("title @s actionbar §8I KNOW YOU ARE THERE");
   player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.9 0.45");
  }else if(id==="footsteps"){
   player.runCommand("playsound step.stone @s ~ ~ ~ 0.9 0.55");
   player.runCommand("playsound step.stone @s ~ ~ ~ 0.7 0.45");
  }
 }catch(error){}
}

export function startEvent(){
 const [id,line,mood]=pick(EVENTS),state=getWorldState(),now=Date.now();
 state.mood=mood;
 state.lastEventAt=now;
 state.events=state.events||[];
 state.events.push({id,text:line,at:now});
 state.events=state.events.slice(-60);
 saveWorldState(state);
 tellWorld(line);
 for(const player of world.getAllPlayers())perform(id,player);
 return id;
}