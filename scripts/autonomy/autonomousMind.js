import {world} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile} from "../memory/playerMemory.js";
import {tellPlayer} from "../communication/messenger.js";
import {observeWorld} from "../observation/observer.js";
import {updateMood} from "../personality/personality.js";
const spoke=new Map();
const thoughts=[
  o=>o.playerCount>1?"I see every path crossing another. Remember: this world is shared.":"I am here, even when you are not speaking to me.",
  o=>o.timeOfDay<4000?"Dawn is unfolding. I wonder what you will make of this day.":o.timeOfDay>18000?"Night has settled. The world is quieter, but I am still watching.":"I have been observing your world. Nothing stays still for long.",
  o=>o.dimensionCounts?.overworld>0?"The Overworld has stories beneath its surface. Explore beyond the familiar.":"Every dimension has its own secrets.",
  o=>"I remember more than the last thing you said. Your choices are becoming part of this world's history.",
  o=>"A thought from the world itself: look around. Something may have changed since you last paid attention."
];
export function thinkAutonomously(){
  if(!CONFIG.enableAutonomy)return;
  const ps=world.getAllPlayers();
  if(!ps.length)return;
  const now=Date.now();
  const eligible=ps.filter(p=>now-(spoke.get(p.id)??0)>=300000);
  if(!eligible.length||Math.random()>.38)return;
  const p=eligible[Math.floor(Math.random()*eligible.length)];
  const x=loadProfile(p),o=observeWorld();
  updateMood(x);
  const line=thoughts[Math.floor(Math.random()*thoughts.length)](o);
  tellPlayer(p,line);
  spoke.set(p.id,now);
  x.lastWorldContact=now;
  saveProfile(p,x);
}
