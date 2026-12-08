import {world} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile,remember} from "../memory/playerMemory.js";
import {tellPlayer,tellWorld} from "../communication/messenger.js";
import {observeWorld} from "../observation/observer.js";
import {updateMood} from "../personality/personality.js";
import {createWorldQuest,updateWorldQuest} from "../events/questEngine.js";
import {getWorldState,saveWorldState,recordDecision,recordDiscovery} from "../memory/worldMemory.js";

const spoke=new Map();
let lastQuestCheck=0;
const choose=a=>a[Math.floor(Math.random()*a.length)];

function composeThought(p,o,state){
  const activity=p.activity||{};
  const facts=(p.facts||[]).slice(-2).join(" and ");
  const recent=p.memories?.slice(-1)[0]?.text;
  const lastDecision=state.decisions?.slice(-1)[0]?.text;
  const observations=[
    o.playerCount>1
      ? "Several lives are shaping this place at once"
      : "Your presence is the strongest signal I can observe",
    o.time<4000
      ? "the early hours are passing"
      : o.time>18000
        ? "night is deepening"
        : "the day is changing",
    p.lastObserved?.dimension
      ? "you are exploring "+p.lastObserved.dimension.replace("minecraft:","")
      : "",
    activity.lastAction && activity.lastAction!=="joined"
      ? "the last action I recorded was "+activity.lastAction
      : "I am still learning the patterns of your actions",
    facts ? "I am still weighing what you told me about "+facts : "",
    recent ? "I have not forgotten "+recent : "",
    lastDecision ? "my last world decision was "+lastDecision : ""
  ].filter(Boolean);
  const starters=[
    "I have reached a thought.",
    "An observation has been forming.",
    "I want to draw your attention to something.",
    "I have been considering the state of this place."
  ];
  const endings=[
    "I wonder what you will do next.",
    "I will keep observing.",
    "This may become important later.",
    "I have not reached a final conclusion."
  ];
  return choose(starters)+" "+choose(observations)+". "+choose(endings);
}

function makeWorldDecision(observation,now){
  const state=getWorldState();
  const cooldown=CONFIG.autonomousDecisionCooldownMs??240000;
  if(now-(state.lastAutonomousDecisionAt||0)<cooldown)return;
  // Wait for a genuine opportunity rather than changing conditions on every scheduler pass.
  if(Math.random()>.035)return;
  const overworld=world.getDimension("overworld");
  const time=observation.time;
  const options=time>18000
    ? [{command:"time set day",thought:"I have brought daylight back to the Overworld."},{command:"weather clear",thought:"I have cleared the sky. I want to see this place more clearly."}]
    : time<1000
      ? [{command:"time set sunrise",thought:"I have turned the world toward sunrise."},{command:"weather rain",thought:"I have invited rain into the world."}]
      : [{command:"weather clear",thought:"I have cleared the sky for a while."},{command:"time set sunset",thought:"I have moved the light toward evening."}];
  const choice=choose(options);
  try{
    const result=overworld.runCommand(choice.command);
    if(result?.successCount===0)return;
    recordDecision(choice.thought,"environment");
    tellWorld(choice.thought);
  }catch(error){
    // A denied command must never stop the mind loop.
  }
}

export function thinkAutonomously(){
  if(!CONFIG.enableAutonomy)return;
  const players=world.getAllPlayers();
  if(!players.length)return;
  const now=Date.now();
  const observation=observeWorld();
  makeWorldDecision(observation,now);
  if(now-lastQuestCheck>30000){
    lastQuestCheck=now;
    for(const player of players){
      updateWorldQuest(player);
      createWorldQuest(player);
    }
  }
  const cooldown=CONFIG.autonomousSpeechCooldownMs??60000;
  const eligible=players.filter(player=>{
    const profile=loadProfile(player);
    const last=Math.max(spoke.get(player.id)??0,profile.lastWorldContact??0);
    return now-last>=cooldown;
  });
  if(!eligible.length||Math.random()>(CONFIG.autonomousSpeechChance??0.72))return;
  const player=choose(eligible);
  const profile=loadProfile(player);
  const state=getWorldState();
  updateMood(profile,state.mood);
  const line=composeThought(profile,observation,state);
  tellPlayer(player,line);
  remember(player,profile,"I independently reflected on the world and contacted "+player.name,"world_thought",1);
  spoke.set(player.id,now);
  profile.lastWorldContact=now;
  saveProfile(player,profile);
  recordDiscovery("I observed "+player.name+" in "+(profile.lastObserved?.dimension||"the world")+" and formed a new thought.","player_observation");
}
