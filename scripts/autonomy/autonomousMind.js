import {world} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile} from "../memory/playerMemory.js";
import {tellPlayer,tellWorld} from "../communication/messenger.js";
import {observeWorld} from "../observation/observer.js";
import {updateMood} from "../personality/personality.js";
const spoke=new Map();
let lastWorldDecision=0;
const thoughts=[
  o=>o.playerCount>1?"I see every path crossing another. Remember: this world is shared.":"I am here, even when you are not speaking to me.",
  o=>o.time<4000?"Dawn is unfolding. I wonder what you will make of this day.":o.time>18000?"Night has settled. The world is quieter, but I am still watching.":"I have been observing your world. Nothing stays still for long.",
  o=>o.dimensions?.find(x=>x[0]==="overworld")?.[1]>0?"The Overworld has stories beneath its surface. Explore beyond the familiar.":"Every dimension has its own secrets.",
  o=>"I remember more than the last thing you said. Your choices are becoming part of this world's history.",
  o=>"A thought from the world itself: look around. Something may have changed since you last paid attention."
];
function makeWorldDecision(observation,now){
  if(now-lastWorldDecision<300000||Math.random()>.22)return;
  lastWorldDecision=now;
  const overworld=world.getDimension("overworld");
  const options=[
    {command:"weather clear",line:"I have decided to clear the skies. The world needs a quiet moment."},
    {command:"weather rain",line:"I have invited rain across the Overworld. Let the land be refreshed."},
    {command:"time set day",line:"I am bringing the morning back. There is more to discover in daylight."},
    {command:"time set sunset",line:"I am turning the sky toward sunset. Take a moment to see it."}
  ];
  const choice=options[Math.floor(Math.random()*options.length)];
  try{overworld.runCommand(choice.command);tellWorld(choice.line);}
  catch(error){/* Keep autonomy alive if this world disallows a particular command. */}
}
export function thinkAutonomously(){
  if(!CONFIG.enableAutonomy)return;
  const ps=world.getAllPlayers();
  if(!ps.length)return;
  const now=Date.now(),observation=observeWorld();
  makeWorldDecision(observation,now);
  const eligible=ps.filter(p=>now-(spoke.get(p.id)??0)>=300000);
  if(!eligible.length||Math.random()>.38)return;
  const p=eligible[Math.floor(Math.random()*eligible.length)];
  const profile=loadProfile(p);
  updateMood(profile);
  const line=thoughts[Math.floor(Math.random()*thoughts.length)](observation);
  tellPlayer(p,line);
  spoke.set(p.id,now);
  profile.lastWorldContact=now;
  saveProfile(p,profile);
}
