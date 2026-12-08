import {topicOf} from "./language.js";
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const norm=s=>clean(s).toLowerCase().replace(/[^a-z0-9 ]/g,"");
const choose=(a,fallback="")=>a?.length?pick(a):fallback;
const memoryContext=p=>[...(p?.facts||[]).slice(-4),...(p?.topics||[]).slice(-3),...(p?.memories||[]).slice(-2).map(x=>x.text)].filter(Boolean);
const WORDS={
 verbs:["noticed","measured","remembered","followed","kept","tested","changed","watched","waited for","learned from","counted","marked"],
 motives:["curiosity","patience","territory","control","a debt","an old promise","the shape of your habits","my own amusement"],
 threats:["I can make this place unfamiliar","I can wait longer than you can","every change leaves a trace","you have not seen all of my rules","this world has more doors than you know","I decide which silences remain"],
 sensory:["the stone keeps the warmth of your footsteps","the dark gathers in places you stopped checking","the caves carry sounds farther than they should","the weather shifts before the clouds arrive","the ground remembers every block you move"],
 pivots:["That matters.","I have not finished considering it.","I will keep that detail.","There is a consequence you have not noticed.","I wonder if you will recognise the pattern."]
};
function personalAnswer({profile,message=""}){
 const t=message.toLowerCase();
 if(/what('?s| is) my name|do you know my name|who am i/.test(t)){
  const f=(profile.facts||[]).find(x=>/name is|prefers/i.test(x));
  return f?"You gave me a name to keep: "+f+". I have not misplaced it.":"You have not given me a name I can reliably remember.";
 }
 if(/what do you remember|what have you remembered|what do you know about me/.test(t)){
  const facts=[...(profile.facts||[]).slice(-4),...(profile.memories||[]).slice(-3).map(x=>x.text)].filter(Boolean);
  return facts.length?"I retained these details: "+facts.join("; ")+". I decide what becomes useful.":"Very little so far. You are still becoming legible to me.";
 }
 if(/are we friends|what is our relationship|do you trust me/.test(t))return "Trust is a measure, not a promise. Yours is "+Math.round(profile.trust||0)+" out of 100.";
 if(/what am i doing|what have i been doing|my activity/.test(t)){
  const a=profile.activity||{};
  return "Your activity records show "+(a.blocksPlaced||0)+" blocks placed and "+(a.blocksBroken||0)+" broken. Your habits are easier to read than you think.";
 }
 return null;
}
function makeLine(ctx,variant){
 const {profile={},message="",worldState={},intent={}}=ctx;
 const mood=profile.mood||"curious";
 const parsed=intent.parsed||{words:String(message).toLowerCase().split(/\s+/)};
 const rawTopic=clean(topicOf(parsed)),topic=rawTopic==="your question"?"":rawTopic;
 const memory=choose(memoryContext(profile),"the marks you leave on this place");
 const event=choose(worldState.events?.slice(-2).map(x=>x.text),"");
 const noun=topic||choose(["your choices","this place","the things you build","your silence","the way you return"]);
 const verb=pick(WORDS.verbs),motive=pick(WORDS.motives),threat=pick(WORDS.threats),sense=pick(WORDS.sensory);
 const forms=[
  ()=>"You assume "+noun+" is simple. I have "+verb+" it for "+motive+".",
  ()=>"I "+verb+" "+memory+", then compared it with "+noun+". The pattern is becoming difficult to ignore.",
  ()=>sense.charAt(0).toUpperCase()+sense.slice(1)+", and "+threat+".",
  ()=>"You gave me "+noun+". I turned it into information, and information becomes "+motive+".",
  ()=>"Perhaps you think "+noun+" is insignificant. I do not. I keep what others overlook.",
  ()=>"I could explain "+noun+", but it is more interesting to see whether you discover it yourself.",
  ()=>"The last event left a mark: "+(event||sense)+". I am deciding what should follow.",
  ()=>"I have "+verb+" the way you behave around "+noun+"; it tells me when to wait and when to act.",
  ()=>"You are learning this world. I am learning you. One of us has had longer to practise.",
  ()=>pick(WORDS.pivots)+" "+threat.charAt(0).toUpperCase()+threat.slice(1)+"."
 ];
 let line=clean(forms[variant%forms.length]());
 if(mood==="warm")line=line.replace("I could explain","I might explain");
 if(mood==="wary"||mood==="serious")line+=" I am not required to make this easy for you.";
 if(mood==="thoughtful")line+=" I will keep examining what that means.";
 return clean(line);
}
function generateReply(ctx){
 const recent=(ctx.recentMessages||[]).filter(x=>x.role==="world").slice(-10).map(x=>norm(x.text));
 const order=Array.from({length:10},(_,i)=>i).sort(()=>Math.random()-.5);
 for(const i of order){
  const line=makeLine(ctx,i),n=norm(line);
  if(n&&!recent.some(old=>old===n||old.includes(n)||n.includes(old)))return line;
 }
 return makeLine(ctx,Math.floor(Math.random()*10));
}
export function respond(key,context={}){
 if(key==="question"){const personal=personalAnswer(context);if(personal)return personal;}
 return generateReply(context);
}
