import {getWorldState} from "../memory/worldMemory.js";
export function decide(i,p){
  if(i.type==="action_plan")return{kind:"action_plan",actions:i.actions};
  if(i.type==="action")return{kind:"action",action:i.action,options:{itemId:i.itemId,count:i.count,structure:i.structure,structureName:i.structureName,command:i.command}};
  if(["greeting","thanks","goodbye","help","question","address"].includes(i.type))return{kind:"reply",key:i.type};
  if(p.trust<15)return{kind:"reply",key:"wary"};
  if(getWorldState().mood==="tense")return{kind:"reply",key:"tense"};
  return{kind:"reply",key:"conversation"};
}
