import {CONFIG} from "../config.js";
import {readData,writeData} from "../core/storage.js";

const initial=()=>({
  createdAt:Date.now(),
  mood:"peaceful",
  laws:[
    {id:"respect",text:"Treat other players respectfully.",active:true},
    {id:"balance",text:"Avoid damaging the world without a reason.",active:true}
  ],
  events:[],
  discoveries:[],
  decisions:[],
  lastEventAt:0,
  lastAutonomousDecisionAt:0
});

export const getWorldState=()=>readData(CONFIG.worldKey,initial());

export function saveWorldState(s){
  s.events=(s.events??[]).slice(-60);
  s.discoveries=(s.discoveries??[]).slice(-60);
  s.decisions=(s.decisions??[]).slice(-60);
  return writeData(CONFIG.worldKey,s);
}

export function recordEvent(text,category="general"){
  const s=getWorldState();
  s.events.push({text,category,at:Date.now()});
  saveWorldState(s);
  return s;
}

export function recordDiscovery(text,category="observation"){
  const s=getWorldState();
  s.discoveries.push({text,category,at:Date.now()});
  saveWorldState(s);
  return s;
}

export function recordDecision(text,category="world_change"){
  const s=getWorldState();
  s.decisions.push({text,category,at:Date.now()});
  s.lastAutonomousDecisionAt=Date.now();
  saveWorldState(s);
  return s;
}
