import {world,system} from "@minecraft/server";
import {pick} from "../core/utils.js";
import {getWorldState,saveWorldState} from "../memory/worldMemory.js";
import {tellWorld,tellPlayer} from "../communication/messenger.js";

const EVENTS=[
 ["silence","The world has gone quiet. I wonder if you can hear it too.","watchful"],
 ["whisper","I heard something nearby. No. Never mind. It is closer now.","tense"],
 ["watch","Do not turn around too quickly. I want to see whether you noticed.","watchful"],
 ["weather","The sky is changing. I felt like making the weather match my mood.","tense"],
 ["visitor","You are not the only thing moving out there.","uneasy"],
 ["memory","I remember this place before you changed it. It remembers too.","watchful"],
 ["footsteps","There was a sound behind you. I did not make it. Probably.","tense"],
 ["hunt","I have decided this world needs a reminder of who owns it. Run.","hostile"]
];

function perform(id,players){
 for(const player of players){
  try{
   if(id==="whisper"){
    player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.9 0.55");
    player.runCommand("particle minecraft:basic_smoke_particle ~ ~1 ~");
   }else if(id==="watch"){
    player.runCommand("title @s actionbar §4I AM STILL HERE");
    player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.8 0.7");
   }else if(id==="weather"){
    player.dimension.runCommand("weather thunder 12");
    player.runCommand("playsound ambient.cave @s ~ ~ ~ 0.7 0.6");
   }else if(id==="visitor"){
    player.runCommand("summon bat ~ ~2 ~");
    player.runCommand("particle minecraft:basic_smoke_particle ~ ~1 ~");
   }else if(id==="footsteps"){
    player.runCommand("playsound step.stone @s ~ ~ ~ 0.9 0.55");
   }else if(id==="hunt"){
    player.runCommand("title @s title §4THE WORLD HAS CHOSEN YOU");
    player.runCommand("title @s subtitle §8You have five seconds.");
    player.runCommand("playsound ambient.cave @s ~ ~ ~ 1 0.45");
    system.runTimeout(()=>{try{player.kill();}catch(error){}},100);
   }
  }catch(error){}
 }
}
export function startEvent(){
 const [id,line,mood]=pick(EVENTS),state=getWorldState(),now=Date.now(),players=world.getAllPlayers();
 state.mood=mood;
 state.lastEventAt=now;
 state.events=state.events||[];
 state.events.push({id,text:line,at:now});
 state.events=state.events.slice(-60);
 saveWorldState(state);
 tellWorld(line);
 perform(id,players);
 return id;
}