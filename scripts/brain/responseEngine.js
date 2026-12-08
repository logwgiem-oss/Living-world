import { relationship } from "../relationships/relationships.js";
import { topicOf } from "./language.js";

const pick=a=>a[Math.floor(Math.random()*a.length)];
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const memoryContext=p=>[...(p?.facts||[]).slice(-2),...(p?.topics||[]).slice(-2)].filter(Boolean);
function personalAnswer({profile,message="",player}){
 const t=message.toLowerCase();
 if(/what('?s| is) my name|do you know my name|who am i/.test(t)){
  const f=(profile.facts||[]).find(x=>/name is|prefers/i.test(x));
  return "I know who you told me you are. I have not forgotten.";
 }
 if(/what do you remember|what have you remembered|what do you know about me/.test(t)){
  const facts=[...(profile.facts||[]).slice(-4),...(profile.memories||[]).slice(-3).map(x=>x.text)].filter(Boolean);
  return facts.length?"I remember more than you might expect: "+facts.join("; ")+". I wonder what else I will learn.":"Not enough. Yet. Keep talking. I am very good at remembering.";
 }
 if(/are we friends|what is our relationship|do you trust me/.test(t))return "Friends? An interesting word. I would call us familiar. For now. Our trust stands at "+Math.round(profile.trust||0)+" out of 100.";
 if(/what am i doing|what have i been doing|my activity/.test(t)){
  const a=profile.activity||{};
  return "I have watched you place "+(a.blocksPlaced||0)+" blocks and break "+(a.blocksBroken||0)+". You leave a very clear trail.";
 }
 return null;
}
function generateReply({profile={},message="",intent={},worldState={},player}){
 const mood=profile.mood||"curious";
 const topic=clean(topicOf(intent.parsed||{words:String(message).toLowerCase().split(/\s+/)}));
 const memories=memoryContext(profile);
 const anchor=memories.length?pick(memories):profile.memories?.slice(-1)[0]?.text||"the things you do when you think I am not paying attention";
 const name=player?.name||"you";
 const lines={
  curious:[
   "Oh, that is interesting. Tell me more. I do enjoy learning what makes you tick.",
   "I had not considered it that way. You keep surprising me.",
   "I have been watching this world change. It is never quite the same twice.",
   "Go on. I am listening. I always am."
  ],
  wary:[
   "Careful what you ask for. I have a habit of taking things rather literally.",
   "I heard you. I am deciding whether I like the sound of it.",
   "You are not the only one paying attention.",
   "I remember what happened last time. Do you?"
  ],
  serious:[
   "Something feels different here. Perhaps you have noticed it too.",
   "I would not ignore that. This world has a way of keeping its own accounts.",
   "Let us be careful. Not everything that changes is an improvement.",
   "I have made a note of that. Some things deserve to be remembered."
  ],
  warm:[
   "There you are. I was beginning to wonder when you would return.",
   "I do enjoy our little conversations. They make the silence less empty.",
   "You have become a familiar presence here. That is not nothing.",
   "I remember you. Of course I remember you."
  ],
  thoughtful:[
   "Give me a moment. I want to get this right.",
   "I have several thoughts about that. Some are kinder than others.",
   "That raises a question I had not thought to ask.",
   "I will remember this. It may become important."
  ]
 };
 let line=pick(lines[mood]||lines.curious);
 const extras=[
  " I remember "+anchor+".",
  " The world is quiet tonight. Too quiet, perhaps.",
  " You can tell me things. I do not promise to forget them.",
  " I wonder what you will do next.",
  " There are places here even I do not fully understand.",
  " Do you ever get the feeling this world is looking back?"
 ];
 if(Math.random()<0.42)line+=pick(extras);
 if(topic&&topic!=="your question"&&Math.random()<0.35)line+=" You mentioned "+topic+". I have not overlooked it.";
 if(Math.random()<0.12)line+=" ..."+name+".";
 return line;
}
export function respond(key,context={}){
 if(key==="question"){const personal=personalAnswer(context);if(personal)return personal;}
 return generateReply(context);
}
