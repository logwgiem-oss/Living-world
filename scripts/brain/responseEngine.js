import { relationship } from "../relationships/relationships.js";
import { topicOf } from "./language.js";

const WORDS = {
  curious:["unusual","interesting","unexpected","unfinished","promising","strange"],
  wary:["uncertain","unsettling","unclear","suspicious","unfinished"],
  warm:["welcome","familiar","worthwhile","good","promising"],
  serious:["important","uncertain","unsettled","difficult"],
  verbs:["notice","remember","wonder about","question","consider","keep in mind"],
  openings:["I have been thinking about","Something in this world makes me consider","Your words bring me back to","I keep returning to","From what I have observed, I suspect"],
  endings:["That may matter later.","I will keep watching how it develops.","I have not decided what it means yet.","There is more to this than I first thought.","I may change my mind as I learn more."]
};

const choose = a => a[Math.floor(Math.random()*a.length)];
const clean = s => String(s||"").replace(/\s+/g," ").trim();
const cap = s => s ? s[0].toUpperCase()+s.slice(1) : s;

function memoryContext(profile) {
  const facts=(profile?.facts||[]).slice(-3).map(x=>String(x).replace(/^(Player says their name is |Player prefers |Player likes |Player is building |Player asked me to remember: )/i,""));
  const topics=(profile?.topics||[]).slice(-2);
  return [...facts,...topics].filter(Boolean);
}

function personalAnswer(context) {
  const {profile,message="",player}=context;
  if(!profile)return null;
  const text=String(message).toLowerCase();
  if(/what('?s| is) my name|do you know my name|who am i/.test(text)){
    const fact=(profile.facts||[]).find(f=>/name is|prefers/i.test(f));
    return "I identify you as "+(fact?.split(/ is |prefers /).pop()||player?.name||"someone I have not identified yet")+".";
  }
  if(/what do you remember|what have you remembered|what do you know about me/.test(text)){
    const items=[...(profile.facts||[]).slice(-4),...(profile.memories||[]).slice(-3).map(m=>m.text)].filter(Boolean);
    return items.length ? "My records connect you with "+items.join("; ")+". Those details influence what I expect from you." : "My record of you is still sparse. What matters to you will give me something real to remember.";
  }
  if(/what am i doing|what have i been doing|my activity/.test(text)){
    const a=profile.activity||{};
    return "My observations count "+(a.blocksPlaced||0)+" placed blocks, "+(a.blocksBroken||0)+" broken blocks and "+(a.itemsUsed||0)+" item uses. The latest trace I recorded was "+(a.lastAction||"your arrival")+".";
  }
  if(/are we friends|what is our relationship|do you trust me/.test(text)){
    return "I currently classify our relationship as "+relationship(profile)+", with trust at "+Math.round(profile.trust||0)+" out of 100. That judgement can change as we interact.";
  }
  return null;
}

function generateReply(context) {
  const {profile={},message="",intent={},worldState={},player}=context;
  const text=String(message).trim();
  const mood=profile.mood||"curious";
  const topic=clean(topicOf(intent.parsed||{words:text.toLowerCase().split(/\s+/)}));
  const facts=memoryContext(profile);
  const last=profile.memories?.slice(-1)[0]?.text;
  const time=worldState.timeOfDay ?? worldState.time;
  const weather=worldState.weather;
  const opener=choose(WORDS.openings);
  const adjective=choose(WORDS[mood]||WORDS.curious);
  const anchor=facts.length ? "what I remember about "+facts.join(" and ") : last ? "the last event I recorded: "+last : "the activity unfolding around "+(player?.name||"you");
  const topicLine=topic && topic!=="your question" ? "Your message brings "+topic+" into focus." : "";
  const observation=typeof time==="number" ? (time<6000?"The day is still young.":time>18000?"Night has settled over the world.":"There is still time left in this day.") : "";
  const weatherLine=weather ? "The current weather is "+weather+"." : "";
  const choices=[
    opener+" "+anchor+", and I am trying to understand what it means. "+topicLine,
    "I would describe this moment as "+adjective+". "+topicLine+" "+choose(WORDS.endings),
    "I can connect your words with "+anchor+". "+observation+" "+choose(WORDS.endings),
    "I do not have a complete answer yet. I can only reason from "+anchor+". "+topicLine,
    "Part of me wants to "+choose(WORDS.verbs)+" this further. "+weatherLine+" "+choose(WORDS.endings)
  ];
  let result=clean(choices[Math.floor(Math.random()*choices.length)]);
  if(!result) result="I am still forming an opinion about what you have said.";
  return cap(result);
}

export function respond(key,context={}) {
  const personal=key==="question" ? personalAnswer(context) : null;
  if(personal)return personal;
  return generateReply(context);
}
