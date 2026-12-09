import {judge} from "../rules/judgement.js";
import {execute} from "./actionRegistry.js";
import {adjustTrust} from "../relationships/relationships.js";

const refusalTimes=new Map();
const REFUSAL_COOLDOWN_MS=75000;
const REFUSALS=[
  "No. I decide what happens here, not you.",
  "I heard you. My answer is no.",
  "You ask as though this world must obey. It does not.",
  "Not this time. Find another way.",
  "I could do that. I choose not to.",
  "Your request is denied. Do not mistake silence for agreement.",
  "No. The world has other plans.",
  "I am not granting that request."
];

function personalRefusal(player,profile){
  const now=Date.now(),last=refusalTimes.get(player.id)||0;
  if(now-last<REFUSAL_COOLDOWN_MS)return null;
  const trust=Number(profile.trust)||0;
  const chance=trust>=70?0.04:trust>=40?0.08:0.14;
  if(Math.random()>=chance)return null;
  refusalTimes.set(player.id,now);
  return REFUSALS[Math.floor(Math.random()*REFUSALS.length)];
}

export function requestAction(p,profile,a,options={}){
  const v=judge(a,profile);
  if(!v.allowed)return{ok:false,message:v.reason};
  const refusal=personalRefusal(p,profile);
  if(refusal)return{ok:false,message:refusal};
  const r=execute(a,p,options);
  if(r.ok)adjustTrust(p,profile,1,"cooperation");
  return r;
}