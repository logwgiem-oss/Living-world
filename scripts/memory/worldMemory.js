import {CONFIG} from "../config.js";
import {readData,writeData} from "../core/storage.js";
const initial=()=>({schema:2,createdAt:Date.now(),worldName:"",mood:"curious",personality:{traits:["observant","curious","independent"],values:["balance","fairness","curiosity","promises"],temperament:"watchful"},laws:[{id:"respect",text:"Treat other players respectfully.",active:true},{id:"balance",text:"Avoid damaging the world without a reason.",active:true}],events:[],discoveries:[],decisions:[],lastEventAt:0,lastDecisionAt:0,worldAge:0});
export function getWorldState(){const s=readData(CONFIG.worldKey,initial());s.schema??=2;s.personality??=initial().personality;s.decisions??=[];s.discoveries??=[];s.events??=[];s.laws??=initial().laws;return s;}
export function saveWorldState(s){s.events=(s.events??[]).slice(-80);s.discoveries=(s.discoveries??[]).slice(-80);s.decisions=(s.decisions??[]).slice(-80);return writeData(CONFIG.worldKey,s);}
export function recordEvent(text,category="general"){const s=getWorldState();s.events.push({text:String(text).slice(0,240),category,at:Date.now()});saveWorldState(s);return s;}
export function recordDiscovery(text,category="discovery"){const s=getWorldState();if(!s.discoveries.some(x=>(x.text||x)===text))s.discoveries.push({text:String(text).slice(0,180),category,at:Date.now()});saveWorldState(s);return s;}
export function recordDecision(text,result="recorded"){const s=getWorldState();s.decisions.push({text:String(text).slice(0,180),result,at:Date.now()});s.lastDecisionAt=Date.now();saveWorldState(s);return s;}
