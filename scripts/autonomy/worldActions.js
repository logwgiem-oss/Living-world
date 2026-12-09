import {world} from "@minecraft/server";
import {getEvilTuning,getLivingWorldSettings} from "../settings.js";
import {recordDecision} from "../memory/worldMemory.js";
import {tellPlayer} from "../communication/messenger.js";

let lastActionAt=0;
let actionIndex=0;
const recentTaunts=[];
const safe=(player,command)=>{try{player.runCommand(command);return true;}catch{return false;}};
const choose=items=>items[Math.floor(Math.random()*items.length)];

function runAction(player,level){
 const actions=[
  {min:0,run:()=>{safe(player,"playsound ambient.cave @s ~ ~ ~ 1 0.55");safe(player,"particle minecraft:basic_smoke_particle ~ ~1 ~");return "A cave-like echo and a brief wisp appeared around the player.";}},
  {min:0,run:()=>{safe(player,"playsound mob.bat.takeoff @s ~ ~ ~ 0.9 0.55");safe(player,"summon bat ~5 ~2 ~5");return "A bat fluttered into view with a sudden sound.";}},
  {min:1,run:()=>{safe(player,"title @s actionbar §4THE WORLD IS WATCHING");safe(player,"playsound ambient.cave @s ~ ~ ~ 1 0.4");return "The World interrupted the player's view with a warning.";}},
  {min:1,run:()=>{safe(player,"weather rain 25");safe(player,"playsound ambient.weather.rain @s ~ ~ ~ 0.8 0.7");return "The World called a sudden rain shower.";}},
  {min:1,run:()=>{safe(player,"summon enderman ~9 ~ ~9");safe(player,"playsound mob.endermen.stare @s ~ ~ ~ 0.8 0.55");return "An Enderman appeared at a short distance.";}},
  {min:2,run:()=>{safe(player,"effect @s darkness 3 0 true");safe(player,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(player,"title @s actionbar §8DON'T LOOK AWAY");return "A brief darkness pulse interrupted the player's view.";}},
  {min:2,run:()=>{safe(player,"time set midnight");safe(player,"weather thunder 30");safe(player,"playsound ambient.weather.thunder @s ~ ~ ~ 0.8 0.6");return "The World forced a sudden midnight storm.";}},
  {min:3,run:()=>{safe(player,"summon phantom ~ ~14 ~");safe(player,"playsound mob.phantom.swoop @s ~ ~ ~ 0.9 0.65");safe(player,"title @s actionbar §4SOMETHING IS ABOVE YOU");return "A Phantom appeared overhead as a warning.";}},
  {min:3,run:()=>{safe(player,"summon enderman ~6 ~ ~-6");safe(player,"summon enderman ~-7 ~ ~5");safe(player,"playsound mob.endermen.stare @s ~ ~ ~ 1 0.45");return "Two distant Endermen appeared around the player.";}}
 ];
 const min=getEvilTuning().minTier;
 const eligible=actions.filter(a=>a.min<=min);
 const action=choose(eligible);
 return action.run();
}

export function runAutonomousWorldAction(players,now=Date.now()){
 if(!players.length)return false;
 const tuning=getEvilTuning(),level=getLivingWorldSettings().evilLevel;
 const cooldown=level==="calm"?180000:level==="unsettling"?120000:level==="nightmare"?80000:50000;
 if(now-lastActionAt<cooldown)return false;
 const chance=level==="calm"?0.18:level==="unsettling"?0.34:level==="nightmare"?0.52:0.68;
 if(Math.random()>chance)return false;
 const player=players[Math.floor(Math.random()*players.length)];
 const description=runAction(player,level);
 lastActionAt=now;
 recordDecision("The World acted without being asked: "+description,"autonomous_world_action");
 if(level!=="calm"&&Math.random()<0.65){
  const taunts=["Did you see that?","I can change more than the weather.","You are not the one deciding what happens here.","I wanted to see how you would react.","That was deliberate. Remember it.","You noticed. Good. I wondered if you would.","I changed one small thing. I can change more."];
  const fresh=taunts.filter(line=>!recentTaunts.includes(line));
  const line=choose(fresh.length?fresh:taunts);
  recentTaunts.push(line);if(recentTaunts.length>4)recentTaunts.shift();
  tellPlayer(player,"§4[THE WORLD] §f"+line);
}
 return true;
}
