import {CONFIG} from "../config.js";import {readData,writeData} from "../core/storage.js";
const initial=()=>({createdAt:Date.now(),mood:"peaceful",laws:[{id:"respect",text:"Treat other players respectfully.",active:true},{id:"balance",text:"Avoid damaging the world without a reason.",active:true}],events:[],discoveries:[],lastEventAt:0});
export const getWorldState=()=>readData(CONFIG.worldKey,initial());
export function saveWorldState(s){s.events=(s.events??[]).slice(-60);s.discoveries=(s.discoveries??[]).slice(-60);return writeData(CONFIG.worldKey,s);}
export function recordEvent(text,category="general"){const s=getWorldState();s.events.push({text,category,at:Date.now()});saveWorldState(s);return s;}