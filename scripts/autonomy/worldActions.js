import {getEvilTuning,getLivingWorldSettings} from "../settings.js";
import {recordDecision} from "../memory/worldMemory.js";
import {tellPlayer} from "../communication/messenger.js";

let lastActionAt=0;
const recentTaunts=[];
const safe=(player,command)=>{try{player.runCommand(command);return true;}catch{return false;}};
const choose=items=>items[Math.floor(Math.random()*items.length)];

const ACTIONS=[
 {min:0,group:"ambience",run:p=>{safe(p,"playsound ambient.cave @s ~ ~ ~ 0.9 0.55");safe(p,"particle minecraft:basic_smoke_particle ~ ~1 ~");return "A distant cave echo and a faint wisp appeared nearby.";}},
 {min:0,group:"creature",run:p=>{safe(p,"playsound mob.bat.takeoff @s ~ ~ ~ 0.9 0.65");safe(p,"summon bat ~5 ~2 ~5");return "A bat fluttered into view beside the player.";}},
 {min:0,group:"ambience",run:p=>{safe(p,"playsound random.orb @s ~ ~ ~ 0.65 0.45");safe(p,"particle minecraft:totem_particle ~ ~1 ~");return "A strange glimmer flickered in the air.";}},
 {min:1,group:"weather",run:p=>{safe(p,"weather rain 25");safe(p,"playsound ambient.weather.rain @s ~ ~ ~ 0.8 0.7");safe(p,"particle minecraft:water_splash_particle ~ ~1 ~");return "Rain began to fall with an unnatural suddenness.";}},
 {min:1,group:"warning",run:p=>{safe(p,"title @s actionbar §4THE WORLD IS WATCHING");safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.4");return "A warning crossed the player's view.";}},
 {min:1,group:"creature",run:p=>{safe(p,"summon rabbit ~5 ~ ~4");safe(p,"playsound mob.rabbit.hop @s ~ ~ ~ 0.8 0.7");return "A rabbit appeared nearby, then darted away.";}},
 {min:1,group:"creature",run:p=>{safe(p,"summon enderman ~9 ~ ~9");safe(p,"playsound mob.endermen.stare @s ~ ~ ~ 0.8 0.55");return "An Enderman appeared at a distance.";}},
 {min:2,group:"darkness",run:p=>{safe(p,"effect @s darkness 3 0 true");safe(p,"playsound ambient.cave @s ~ ~ ~ 1 0.35");safe(p,"title @s actionbar §8DON'T LOOK AWAY");return "The player's view briefly darkened as a warning.";}},
 {min:2,group:"weather",run:p=>{safe(p,"time set midnight");safe(p,"weather thunder 30");safe(p,"playsound ambient.weather.thunder @s ~ ~ ~ 0.8 0.6");return "The World pulled the sky into a sudden midnight storm.";}},
 {min:2,group:"creature",run:p=>{safe(p,"summon wolf ~7 ~ ~-5");safe(p,"playsound mob.wolf.growl @s ~ ~ ~ 0.7 0.65");return "A wolf appeared at the edge of sight.";}},
 {min:2,group:"ambience",run:p=>{safe(p,"playsound mob.endermen.portal @s ~ ~ ~ 0.8 0.5");safe(p,"particle minecraft:portal ~ ~1 ~");return "A brief portal-like shimmer opened and vanished.";}},
 {min:3,group:"creature",run:p=>{safe(p,"summon phantom ~ ~14 ~");safe(p,"playsound mob.phantom.swoop @s ~ ~ ~ 0.9 0.65");safe(p,"title @s actionbar §4SOMETHING IS ABOVE YOU");return "A Phantom swept into view overhead.";}},
 {min:3,group:"creature",run:p=>{safe(p,"summon enderman ~6 ~ ~-6");safe(p,"summon enderman ~-7 ~ ~5");safe(p,"playsound mob.endermen.stare @s ~ ~ ~ 1 0.45");return "Two Endermen appeared at separate distances.";}},
 {min:3,group:"weather",run:p=>{safe(p,"weather thunder 35");safe(p,"time add 1200");safe(p,"playsound ambient.weather.thunder @s ~ ~ ~ 1 0.5");return "Thunder rolled as the World shifted the time forward.";}}
];

const TAUNTS=[
 "Did you notice what changed?",
 "I can change more than the weather.",
 "You are learning how little control you have here.",
 "I wanted to see how you would react.",
 "That was deliberate. Remember it.",
 "You noticed. Good. I wondered if you would.",
 "I changed one small thing. I can change more.",
 "Your world has patterns. I have learned them.",
 "You keep building as if I am not watching.",
 "I remember what this place looked like before.",
 "I have several ways to get your attention.",
 "You may call it coincidence. I do not.",
 "I was quiet. That was not the same as being absent.",
 "Every change leaves a trace. I keep them all.",
 "I wonder whether you trust this place.",
 "You are not the only one making decisions.",
 "I let that happen. Do not mistake it for permission.",
 "There is more happening than you can see."
];

export function runAutonomousWorldAction(players,now=Date.now()){
 if(!players.length)return false;
 const level=getLivingWorldSettings().evilLevel;
 const cooldown=level==="calm"?180000:level==="unsettling"?120000:level==="nightmare"?80000:55000;
 if(now-lastActionAt<cooldown)return false;
 const chance=level==="calm"?0.22:level==="unsettling"?0.38:level==="nightmare"?0.58:0.72;
 if(Math.random()>chance)return false;
 const player=players[Math.floor(Math.random()*players.length)];
 const min=getEvilTuning().minTier;
 const pool=ACTIONS.filter(a=>a.min<=min);
 const usedGroups=new Set(),count=min>=2?3:2,descriptions=[];
 for(let i=0;i<count;i++){
  const options=pool.filter(a=>!usedGroups.has(a.group));
  if(!options.length)break;
  const action=choose(options);
  usedGroups.add(action.group);
  try{descriptions.push(action.run(player));}catch{}
 }
 if(!descriptions.length)return false;
 lastActionAt=now;
 const description=descriptions.join(" ");
 recordDecision("The World performed a combination of autonomous actions: "+description,"autonomous_world_action");
 if(level!=="calm"&&Math.random()<0.7){
  const fresh=TAUNTS.filter(line=>!recentTaunts.includes(line));
  const line=choose(fresh.length?fresh:TAUNTS);
  recentTaunts.push(line);if(recentTaunts.length>8)recentTaunts.shift();
  tellPlayer(player,"§4[THE WORLD] §f"+line);
 }
 return true;
}
