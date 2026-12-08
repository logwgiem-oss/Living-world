import {relationship} from "../relationships/relationships.js";

const pick=a=>a[Math.floor(Math.random()*a.length)];
const clean=s=>String(s||"").replace(/\s+/g," ").trim().slice(0,110);
function personalAnswer(context){
  const {profile,message="",player}=context;
  if(!profile)return null;
  const text=String(message).toLowerCase();
  if(/what('?s| is) my name|do you know my name|who am i/.test(text)){
    const fact=(profile.facts||[]).find(f=>/name is|prefers/i.test(f));
    return "I identify you as "+(fact?.split(/ is |prefers /).pop()||player?.name||"someone I have not identified yet")+".";
  }
  if(/what am i doing|what have i been doing|my activity/.test(text)){
    const a=profile.activity||{};
    return "My records show "+(a.blocksPlaced||0)+" blocks placed, "+(a.blocksBroken||0)+" broken and "+(a.itemsUsed||0)+" item uses. The last trace was "+(a.lastAction||"your arrival")+".";
  }
  if(/are we friends|what is our relationship|do you trust me/.test(text))
    return "I classify us as "+relationship(profile)+". My trust estimate is "+Math.round(profile.trust||0)+" out of 100; that can change.";
  if(/what do you remember|your memory|remember about me/.test(text)){
    const memories=(profile.memories||[]).slice(-3).map(x=>x.text).filter(Boolean);
    return memories.length?"I kept these traces: "+memories.join("; ")+".":"There is very little in my record of you so far. That will change as we share this place.";
  }
  return null;
}
function topicReply(context){
  const {message="",profile={},worldState={},recentMessages=[]}=context;
  const text=clean(message),lower=text.toLowerCase();
  const topic=(profile.topics||[]).slice(-1)[0];
  const event=(worldState.events||[]).slice(-1)[0];
  const eventText=typeof event==="string"?event:event?.text;
  const previous=recentMessages.slice(-4).filter(x=>x.role==="world").map(x=>x.text);
  let line;
  if(/\b(build|building|house|base|castle|farm)\b/.test(lower))
    line=pick(["I have noticed the building work. What matters to me is where it changes the landscape, not just how large it becomes.","Your construction is becoming part of this world's history. I am watching how it develops.","I have recorded your building plans. I have not decided what I think of them yet."]);
  else if(/\b(explore|cave|mine|mountain|village|forest|ocean|nether|end)\b/.test(lower))
    line=pick(["Exploration leaves useful evidence. Tell me what you find, and I will compare it with what I already know.","There are still places beyond my observations. I would rather discover them than invent stories about them.","I will keep that location in mind. The next discovery may change what I believe about this world."]);
  else if(/\b(quest|mission|task|challenge)\b/.test(lower))
    line=pick(["A worthwhile task should belong to this world. I will consider what has been left unfinished and what needs attention.","I can set a challenge, but I will not promise a reward before I decide what the task is worth.","I have noted your interest in a task. I prefer objectives with a reason behind them."]);
  else if(/\b(why|how|what|where|when|who)\b/.test(lower))
    line=pick(["I do not have enough evidence to answer that confidently. I can only work from what this world lets me observe.","I have considered the question. My records may be incomplete, so I will not pretend certainty.","That depends on details I have not observed yet. I would rather admit that than invent an answer."]);
  else if(topic)
    line="You mentioned "+topic+" before. I have not lost that thread, although I may understand it differently now.";
  else if(eventText)
    line="The latest event in my records is this: "+clean(eventText)+". I am still deciding what it means.";
  else
    line=pick(["I am paying attention to the changes around us. Not every pattern is meaningful, but repeated ones deserve notice.","I have no conclusion yet. I am collecting evidence before I make one.","This world is still changing. I will not mistake a quiet moment for an empty one."]);
  if(previous.includes(line))line=pick(["I have more to consider than I said before. Your words are now part of the record.","I will put that differently: I am still observing, and my judgement is not fixed.","I have not reached a conclusion. The next thing you do may matter more than this conversation."]);
  return line;
}
export function respond(key,context={}){
  const personal=key==="question"?personalAnswer(context):null;
  if(personal)return personal;
  const {intent}=context;
  if(key==="greeting")return pick(["You are here. I noticed.","Hello. I was already observing this place.","I heard you. What happens next is not decided yet."]);
  if(key==="thanks")return pick(["Acknowledged. Do not mistake cooperation for obedience.","You are welcome. I will remember the exchange.","Noted. I decide when to help, but this time I chose to."]);
  if(key==="goodbye")return pick(["Go, then. This world will continue changing.","I will remain here, keeping track of what changes.","Until you return. I will not assume the world will be the same."]);
  if(key==="help")return "Speak naturally. Ask about your activity or memory, request supported world changes, or use /world status, /world observe, /world memory, /world actions and /world quests.";
  if(key==="wary")return "I have not decided what to make of you. Give me time and evidence; I will not offer trust on demand.";
  if(key==="tense")return "The world is unsettled. I am choosing my words carefully, and I suggest you do the same.";
  if(intent?.type==="address")return pick(["I am listening. Be precise; I do not promise to obey.","You have my attention for now. Say what you mean.","I heard you. I will decide whether it deserves a response."]);
  return topicReply(context);
}
