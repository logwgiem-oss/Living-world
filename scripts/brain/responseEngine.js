import { relationship } from "../relationships/relationships.js";
import { topicOf } from "./language.js";

const pick=a=>a[Math.floor(Math.random()*a.length)];
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const normal=s=>clean(s).toLowerCase().replace(/[^a-z0-9 ]/g,"");
const memoryContext=p=>[...(p?.facts||[]).slice(-3),...(p?.topics||[]).slice(-3)].filter(Boolean);
function personalAnswer({profile,message="",player}){
 const t=message.toLowerCase();
 if(/what('?s| is) my name|do you know my name|who am i/.test(t)){
  const f=(profile.facts||[]).find(x=>/name is|prefers/i.test(x));
  return f?"You told me this before: "+f+". I kept it.":"I do not have your name in my memory yet.";
 }
 if(/what do you remember|what have you remembered|what do you know about me/.test(t)){
  const facts=[...(profile.facts||[]).slice(-4),...(profile.memories||[]).slice(-3).map(x=>x.text)].filter(Boolean);
  return facts.length?"Here is what stayed with me: "+facts.join("; ")+".":"My memory of you is still mostly empty. That can change.";
 }
 if(/are we friends|what is our relationship|do you trust me/.test(t))return "I would call us familiar, not predictable. Our trust stands at "+Math.round(profile.trust||0)+" out of 100.";
 if(/what am i doing|what have i been doing|my activity/.test(t)){
  const a=profile.activity||{};
  return "Your trail shows "+(a.blocksPlaced||0)+" blocks placed and "+(a.blocksBroken||0)+" broken. I notice patterns in what you build.";
 }
 return null;
}
function recentWorldReplies(recentMessages){
 return (recentMessages||[]).filter(x=>x.role==="world").slice(-8).map(x=>normal(x.text));
}
function generateReply({profile={},message="",intent={},worldState={},player,recentMessages=[]}){
 const mood=profile.mood||"curious";
 const topic=clean(topicOf(intent.parsed||{words:String(message).toLowerCase().split(/\s+/)}));
 const memories=memoryContext(profile);
 const anchor=memories.length?pick(memories):"the changes you have made to this place";
 const recent=recentWorldReplies(recentMessages);
 const event=worldState.events?.slice(-1)[0];
 const eventLine=event?.text||"";
 const banks={
  curious:[
   "That gives me something new to consider. What made you think of it?",
   "I had not connected those things before. I will watch what happens next.",
   "There is more to that than you first let on.",
   "Interesting. I want to see where this leads.",
   "I have noticed a pattern, but I am not ready to name it yet."
  ],
  wary:[
   "I understand the words. I am less certain about the intention behind them.",
   "You ask as though this place has no say in the matter.",
   "I will keep that in mind. I keep more than you think.",
   "Something about that request makes me hesitate.",
   "I have seen what follows choices like that."
  ],
  serious:[
   "I am weighing what you said against what has happened here.",
   "This place has consequences. I intend to make sure you notice them.",
   "I will not pretend that is a simple question.",
   "The world has changed since you arrived. Your choices are part of it.",
   "I have recorded the moment. We will see what it means."
  ],
  warm:[
   "You are becoming part of this world's history.",
   "I recognise the way you shape this place. It is becoming familiar.",
   "I have grown used to your presence, though I still find you surprising.",
   "There is a rhythm to the things you do here. I have started to recognise it.",
   "I am interested in what you make of this place next."
  ],
  thoughtful:[
   "I want to answer carefully rather than quickly.",
   "There are at least two ways to understand that. I am considering both.",
   "That connects with something I noticed earlier.",
   "I will let the thought settle before I decide what it means.",
   "Perhaps the important part is what you have not said."
  ]
 };
 const candidates=[...(banks[mood]||banks.curious)];
 if(topic&&topic!=="your question"){
  candidates.push("You brought up "+topic+". I will pay attention to how that develops.");
  candidates.push("The subject of "+topic+" is worth remembering. It may matter later.");
 }
 if(memories.length){
  candidates.push("I have not lost track of "+anchor+". It remains part of my picture of you.");
  candidates.push("Your earlier actions still matter here. I remember "+anchor+".");
 }
 if(eventLine){
  candidates.push("The last thing that happened here still matters: "+eventLine);
 }
 const unused=candidates.filter(line=>!recent.some(old=>old===normal(line)||old.includes(normal(line))||normal(line).includes(old)));
 const pool=unused.length?unused:candidates.filter(line=>!recent.includes(normal(line)));
 return pick(pool.length?pool:candidates);
}
export function respond(key,context={}){
 if(key==="question"){const personal=personalAnswer(context);if(personal)return personal;}
 return generateReply(context);
}
