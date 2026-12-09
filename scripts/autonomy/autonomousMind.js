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
 const activity=p.activity||{},facts=(p.facts||[]).slice(-2).join(" and ");
 const recent=p.memories?.slice(-1)[0]?.text,lastDecision=state.decisions?.slice(-1)[0]?.text;
 const lastAction=activity.lastAction||"";
 const actionThought=lastAction.startsWith("break:")
  ?"you keep taking pieces from my world. I am keeping count"
  :lastAction.startsWith("place:")
   ?"you are trying to make this place yours. I am watching what you build"
   :lastAction.startsWith("item:")
    ?"I noticed what you reached for. Interesting"
    :"I am still learning the patterns of your actions";
 const observations=[
  o.playerCount>1?"Several lives are shaping this place at once":"Your presence is the strongest signal I can observe",
  o.time<4000?"the early hours are passing":o.time>18000?"night is deepening":"the day is changing",
  p.lastObserved?.dimension?"you are exploring "+p.lastObserved.dimension.replace("minecraft:",""):"",
  lastAction&&lastAction!=="joined"?actionThought:"I am still learning the patterns of your actions",
  facts?"I am still weighing what you told me about "+facts:"",
  recent?"I have not forgotten "+recent:"",
  lastDecision?"my last world decision was "+lastDecision:""
 ].filter(Boolean);
 const starters=["I have reached a thought.","An observation has been forming.","I want to draw your attention to something.","I have been considering the state of this place."];
 const endings=["I wonder what you will do next.","I will keep observing.","This may become important later.","I have not reached a final conclusion.","You can change the landscape. You cannot make it stop noticing."];
 return choose(starters)+" "+choose(observations)+". "+choose(endings);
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
