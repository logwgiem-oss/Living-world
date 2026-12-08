// Offline symbolic reasoning grounded in the active world's saved records.
// This is not a trained neural language model.
const clean=v=>String(v??"").replace(/\s+/g," ").trim();
const recent=(a,n)=>Array.isArray(a)?a.slice(-n):[];
function classify(s){
 const t=clean(s).toLowerCase();
 if(/\b(who are you|what are you|your purpose)\b/.test(t))return"identity";
 if(/\b(how are you|how do you feel|your mood)\b/.test(t))return"mood";
 if(/\b(what do you think|your opinion)\b/.test(t))return"opinion";
 if(/\b(what is happening|what's happening|what is going on|describe this world)\b/.test(t))return"world";
 if(/\b(what do you remember|what have you learned|what do you know about me)\b/.test(t))return"memory";
 if(/\b(what should i do|any ideas|what now|give me a quest|make me a quest)\b/.test(t))return"suggestion";
 if(/\b(do you trust me|are we friends|what do you think of me)\b/.test(t))return"relationship";
 if(/\bwhy\b/.test(t))return"why";
 if(/\b(hello|hi|hey|greetings)\b/.test(t))return"greeting";
 return"conversation";
}
export function reason(c={}){
 const p=c.profile||{},s=c.worldState||{},a=p.activity||{},kind=classify(c.message);
 const facts=recent(p.facts,5),mem=recent(p.memories,4).map(x=>x.text),events=recent(s.events,3).map(x=>typeof x==="string"?x:x.text);
 const name=c.player?.name||"traveller",mood=p.mood||s.mood||"curious";let text;
 switch(kind){
 case"identity":text="I am Living World, an autonomous character running locally inside this Minecraft world. I observe events, keep this world's history, form judgements, create tasks and choose from the actions available to me. I am not an online service and I do not have unlimited control of Minecraft.";break;
 case"mood":text="My current mood is "+mood+". It changes with our interactions and the events recorded here.";break;
 case"opinion":text="I form opinions from evidence rather than pretending certainty. My current mood is "+mood+". Give me a subject and I will judge it using what I have observed.";break;
 case"world":text=events.length?"The world's current mood is "+mood+". Recent events: "+events.join("; ")+". I will keep watching for changes.":"I have not collected enough observations to describe this world accurately yet.";break;
 case"memory":text=facts.length||mem.length?"I remember: "+facts.concat(mem).join("; ")+". These records belong to this world.":"I have very little history about you so far. I will build it from what happens here.";break;
 case"suggestion":text="I suggest exploring somewhere unfamiliar, building something that changes the landscape, or gathering supplies for a larger project. I can turn suitable goals into a quest and track your progress.";break;
 case"relationship":text="My trust estimate is "+Math.round(Number(p.trust)||0)+" out of 100. That judgement can change as I observe your actions.";break;
 case"greeting":text="You have returned, "+name+". I am awake and observing.";break;
 case"why":text="My decisions come from my rules, observations and the history saved in this world. I cannot explain information I do not have, and I will not claim certainty without evidence.";break;
 default:text="I have considered your words: '"+clean(c.message).slice(0,120)+"'. "+(facts.length?"I am keeping in mind "+facts.slice(-2).join(" and ")+".":"I do not yet know enough about your plans to make a confident judgement.")+" I have recorded "+(a.blocksPlaced||0)+" blocks placed, "+(a.blocksBroken||0)+" broken and "+(a.itemsUsed||0)+" item uses. "+(events.length?"The latest event I recorded was "+events[events.length-1]+".":"")+" My mood is "+mood+". I may change my view when new evidence appears.";
 }
 return{kind,text,confidence:kind==="conversation"?.48:.88};
}
