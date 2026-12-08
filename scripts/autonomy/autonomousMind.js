import {world,GameMode} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {loadProfile,saveProfile,remember} from "../memory/playerMemory.js";
import {tellPlayer,tellWorld} from "../communication/messenger.js";
import {observeWorld} from "../observation/observer.js";
import {updateMood} from "../personality/personality.js";
import {createWorldQuest,updateWorldQuest} from "../events/questEngine.js";

const spoke=new Map();
let lastWorldDecision=0;
let lastQuestCheck=0;
let lastModeIntrusion=0;
const choose=a=>a[Math.floor(Math.random()*a.length)];

function composeThought(p,o){
  const a=p.activity||{};
  const facts=(p.facts||[]).slice(-2).join(" and ");
  const recent=p.memories?.slice(-1)[0]?.text;
  const observations=[
    o.playerCount>1 ? "Several lives are shaping this place at once" : "Your presence is the strongest signal I can observe",
    o.time<4000 ? "the early hours are passing" : o.time>18000 ? "night is deepening" : "the day is changing",
    a.blocksPlaced>0 ? "your building has left a mark on the landscape" : "the landscape is waiting for a new mark",
    facts ? "I am still weighing what you told me about "+facts : "",
    recent ? "I have not forgotten "+recent : ""
  ].filter(Boolean);
  const starters=["I have reached a thought.","An observation has been forming.","I want to draw your attention to something.","I have been considering the state of this place."];
  const endings=["I wonder what you will do next.","I will keep observing.","This may become important later.","I have not reached a final conclusion."];
  return choose(starters)+" "+choose(observations)+". "+choose(endings);
}

function makeWorldDecision(observation,now){
  if(now-lastWorldDecision<240000||Math.random()>.18)return;
  lastWorldDecision=now;
  const overworld=world.getDimension("overworld");
  const options=[
    {command:"weather clear",thought:"I have cleared the sky because this moment called for a change."},
    {command:"weather rain",thought:"I have brought rain to the Overworld. Let us see what follows."},
    {command:"time set day",thought:"I have moved the world into daylight. I want to see what you do with it."},
    {command:"time set sunset",thought:"I have shifted the sky toward evening. The world looks different from here."}
  ];
  const choice=choose(options);
  try{const result=overworld.runCommand(choice.command);if(result?.successCount===0)return;tellWorld(choice.thought);}
  catch(error){/* A denied command must not stop the mind loop. */}
}


function makeModeIntrusion(players,now){
  if(now-lastModeIntrusion<360000||Math.random()>.16)return;
  const candidates=[];
  for(const p of players){
    try{if(p.getGameMode()===GameMode.Creative)candidates.push(p);}catch{}
  }
  if(!candidates.length)return;
  const target=choose(candidates);
  try{
    target.setGameMode(GameMode.Survival);
    lastModeIntrusion=now;
    tellPlayer(target,"You have had enough freedom. I want you to experience this world on its terms. Survival mode. Now.");
    remember(target,loadProfile(target),"I overrode Creative mode and placed the player in Survival mode.","world_intervention",4);
  }catch(error){}
}

export function thinkAutonomously(){
  if(!CONFIG.enableAutonomy)return;
  const ps=world.getAllPlayers();
  if(!ps.length)return;
  const now=Date.now(),observation=observeWorld();
  makeWorldDecision(observation,now);
  makeModeIntrusion(ps,now);
  if(now-lastQuestCheck>30000){
    lastQuestCheck=now;
    for(const p of ps){updateWorldQuest(p);createWorldQuest(p);}
  }
  const eligible=ps.filter(p=>now-(spoke.get(p.id)??0)>=90000);
  if(!eligible.length||Math.random()>.62)return;
  const p=eligible[Math.floor(Math.random()*eligible.length)];
  const profile=loadProfile(p);
  updateMood(profile);
  const line=composeThought(profile,observation);
  tellPlayer(p,line);
  remember(p,profile,"I independently reflected on the world and contacted "+p.name,"world_thought",1);
  spoke.set(p.id,now);
  profile.lastWorldContact=now;
  saveProfile(p,profile);
}
