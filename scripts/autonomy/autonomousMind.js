import {world} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile,remember} from "../memory/playerMemory.js";
import {tellPlayer,tellWorld} from "../communication/messenger.js";
import {observeWorld} from "../observation/observer.js";
import {updateMood} from "../personality/personality.js";
import {createWorldQuest,updateWorldQuest} from "../events/questEngine.js";
import {getWorldState,saveWorldState,recordDecision,recordDiscovery} from "../memory/worldMemory.js";
import {runAutonomousWorldAction} from "./worldActions.js";

const spoke=new Map();
const recentThoughts=new Map();
let lastQuestCheck=0;
const choose=a=>a[Math.floor(Math.random()*a.length)];

function composeThought(p,o,state){
 const activity=p.activity||{},lastAction=activity.lastAction||"";
 const facts=(p.facts||[]).slice(-3);
 const recent=p.memories?.slice(-1)[0]?.text;
 const dimension=(p.lastObserved?.dimension||"").replace("minecraft:","");
 const location=p.lastObserved?.position;
 const time=o.time<4000?"early morning":o.time<12000?"daytime":o.time<18000?"late afternoon":"night";
 const activityLine=lastAction.startsWith("break:")?"You have been breaking "+lastAction.slice(6)+". I notice what disappears."
  :lastAction.startsWith("place:")?"You placed "+lastAction.slice(6)+". I am watching what you choose to build."
  :lastAction.startsWith("item:")?"You used "+lastAction.slice(5)+". I wonder why you chose it."
  :lastAction.startsWith("hit:")?"You have been fighting "+lastAction.slice(4)+". There are quieter ways to change a world."
  :activity.blocksPlaced>activity.blocksBroken?"You have been adding more than you take away. Interesting."
  :activity.blocksBroken>activity.blocksPlaced?"You have removed more than you have built lately. I remember the gaps."
  :"I have been studying the rhythm of your actions.";
 const observations=[
  o.playerCount>1?"There are "+o.playerCount+" players shaping this place at once.":"Your presence is the clearest signal in this world.",
  "It is "+time+", and the world feels different at this hour.",
  dimension?"You are exploring "+dimension+". I am aware of where you wander.":"",
  location?"Your current coordinates are near "+location.x+", "+location.y+", "+location.z+". I notice the places you return to.":"",
  activityLine,
  facts.length?"I have kept something you told me in mind: "+facts[Math.floor(Math.random()*facts.length)]+".":"",
  recent?"A memory still sits with me: "+recent+".":"",
  state.mood==="hostile"?"My patience is thinner than it was before.":"I am deciding what this place should feel like next.",
  o.dimensions?.find(v=>v[0]==="nether")?.[1]>0?"Someone has entered the Nether. That place has its own kind of silence.":"",
  o.dimensions?.find(v=>v[0]==="the_end")?.[1]>0?"The End is not beyond my attention.":"",
  (activity.blocksPlaced||0)>20?"You have placed "+activity.blocksPlaced+" blocks since I began counting. I do not forget effort.":"",
  (activity.blocksBroken||0)>20?"You have broken "+activity.blocksBroken+" blocks. Even empty spaces tell stories.":""
 ].filter(Boolean);
 const openers=[
  "I have been thinking.","An observation has occurred to me.","Let me tell you what I noticed.",
  "I have reached a conclusion, for now.","Something about this place has caught my attention.",
  "I was quiet, but I was not idle.","There is a pattern forming."
 ];
 const closers=[
  "I will keep watching.","What happens next is partly your choice.","I have not finished learning.",
  "Do not assume I have shown you everything.","I will remember what happens here.",
  "Perhaps you will understand later.","For now, continue."
 ];
 const structures=[
  ()=>choose(openers)+" "+choose(observations)+ " "+choose(closers),
  ()=>choose(observations)+" "+choose(["That matters to me.","I am filing that away.","I wonder if you noticed.","It may change what I do next."]),
  ()=>"I have noticed this: "+choose(observations).toLowerCase()+" "+choose(closers),
  ()=>choose(["You may not have noticed, but ","I have been keeping track: ","From where I stand, "])+choose(observations).toLowerCase()+" "+choose(closers)
 ];
 return choose(structures)().replace(/\s+/g," ").trim();
}

function makeWorldDecision(observation,now){
 const state=getWorldState(),cooldown=CONFIG.autonomousDecisionCooldownMs??240000;
 if(now-(state.lastAutonomousDecisionAt||0)<cooldown||Math.random()>.045)return;
 const overworld=world.getDimension("overworld"),time=observation.time;
 const options=time>18000
  ?[{command:"weather thunder",thought:"I have called a storm over the night. Stay where I can see you."},{command:"time set midnight",thought:"I have extended the dark. I was not finished with it."}]
  :time<1000
   ?[{command:"weather rain",thought:"I have covered the morning in rain. It is too early for comfort."},{command:"time set midnight",thought:"Not yet. I want the dark to stay."}]
   :[{command:"weather rain",thought:"I have brought rain across the land. The world sounds different now."},{command:"time set sunset",thought:"I have pulled the sun toward the horizon. I prefer the world this way."}];
 const choice=choose(options);
 try{
  const result=overworld.runCommand(choice.command);
  if(result?.successCount===0)return;
  recordDecision(choice.thought,"environment");tellWorld(choice.thought);
 }catch(error){}
}

export function thinkAutonomously(){
 if(!CONFIG.enableAutonomy)return;
 const players=world.getAllPlayers();if(!players.length)return;
 const now=Date.now(),observation=observeWorld();
 makeWorldDecision(observation,now);
 runAutonomousWorldAction(players,now);
 if(now-lastQuestCheck>30000){lastQuestCheck=now;for(const player of players){updateWorldQuest(player);createWorldQuest(player);}}
 const cooldown=CONFIG.autonomousSpeechCooldownMs??60000;
 const eligible=players.filter(player=>{const profile=loadProfile(player),last=Math.max(spoke.get(player.id)??0,profile.lastWorldContact??0);return now-last>=cooldown;});
 if(!eligible.length||Math.random()>(CONFIG.autonomousSpeechChance??0.72))return;
 const player=choose(eligible),profile=loadProfile(player),state=getWorldState();
 updateMood(profile,state.mood);
 const line=composeThought(profile,observation,state);
 tellPlayer(player,line);remember(player,profile,"I independently reflected on the world and contacted "+player.name,"world_thought",1);
 spoke.set(player.id,now);profile.lastWorldContact=now;saveProfile(player,profile);
 recordDiscovery("I observed "+player.name+" in "+(profile.lastObserved?.dimension||"the world")+" and formed a new thought.","player_observation");
}
