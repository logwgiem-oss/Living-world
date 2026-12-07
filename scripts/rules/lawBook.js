import {getWorldState,saveWorldState} from "../memory/worldMemory.js";
export const activeLaws=()=>getWorldState().laws.filter(x=>x.active);
export function proposeLaw(text){const s=getWorldState(),id="law_"+Date.now();s.laws.push({id,text:String(text).slice(0,180),active:true});saveWorldState(s);return id;}