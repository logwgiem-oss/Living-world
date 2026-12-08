import {judge} from "../rules/judgement.js";import {execute} from "./actionRegistry.js";import {adjustTrust} from "../relationships/relationships.js";
export function requestAction(p,profile,a,options={}){const v=judge(a,profile);if(!v.allowed)return{ok:false,message:v.reason};const r=execute(a,p,options);if(r.ok)adjustTrust(p,profile,1,"cooperation");return r;}
