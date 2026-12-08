// Tiny offline next-token language model for Living World.
// Trains a trigram transition table from bundled world-dialogue text plus
// this world's remembered facts/events. Generates one token at a time.
// This is a statistical language model, not a neural network.

const CORPUS = \`
I have watched this world change beneath the passing sky. Every journey leaves a trace, and every choice becomes part of its history.
The forest is quiet today, but quiet does not mean empty. There are paths beneath the leaves that no map has recorded.
A distant mountain catches the last light. Beyond it, the land remains unknown, waiting for someone curious enough to explore.
I remember the sound of rain against the roofs and the long silence that followed the storm.
A home is more than blocks arranged together. It is a promise that someone intends to return.
The oldest places hold stories that no player has told me. I wonder what happened here before we arrived.
You built something where there was once nothing. I have recorded the change, although I do not yet understand why you chose this place.
The world is not still. Water moves, clouds pass, creatures wander, and the daylight changes everything.
I do not know every answer. I can compare what I have observed, remember what happened, and change my judgement when new evidence appears.
Trust is not granted by a single greeting. It grows through actions, promises, and the way people treat the places they share.
I have noticed your recent work. The pattern suggests a plan, but I will wait before deciding what it means.
There are several ways forward. Exploration may reveal a new place, building may create shelter, and patience may uncover a better opportunity.
The night makes familiar places seem different. I pay closer attention when the world grows quiet.
A strange event has no explanation yet. I will keep its details rather than invent an answer.
If you ask me to change the world, I will consider what you want and what consequences may follow.
I can refuse a request when it conflicts with the rules I have been given. A decision should have a reason.
The world remembers more than a player can see. Old paths, abandoned structures, and unfinished projects all matter.
I am learning to distinguish a passing moment from something worth remembering.
Your actions give me evidence. Your words give me intentions. Neither tells the whole story alone.
A quest should lead somewhere meaningful. It should connect to a place, a problem, or something this world needs.
I have not decided whether this place is safe. I need more observations before I can make that judgement.
The weather has changed, and the landscape feels different. I will remember the conditions around this event.
A player returned to a place they had visited before. That may be coincidence, or it may mean the place matters to them.
I can form a theory, but a theory is not proof. I will watch for evidence that supports or contradicts it.
Some discoveries are useful immediately. Others only become important after many days have passed.
A settlement grows through small decisions. A path connects two homes, a light makes a dark corner safer, and a wall marks a boundary.
I wonder what you intend to build next. Your recent choices suggest that you have a direction in mind.
The world is larger than the places we have explored. There is always another horizon beyond the one we can see.
I will keep track of what changes. If the same event happens again, I may recognise the pattern.
An unfinished task remains in my records. I do not consider it forgotten simply because nobody mentions it.
I can change my mind. New evidence should matter more than an old assumption.
A promise is useful only when it influences what happens next. I will remember what was agreed.
I have observed a new pattern in this world. It may become important if it continues.
The safest choice is not always the most interesting one. I must consider both the goal and the possible consequences.
A place can become familiar through repeated visits. I recognise the places that appear in our shared history.
I do not experience the world as a human does. I process records, events, and the information available to me.
What happens next depends on the choices made here. I can suggest a direction, but I should not pretend to know the future.
The world has rules, and I must work within them. I will not claim to have performed an action unless it actually succeeded.
I remember the details that were saved in this world. Another world has its own history and its own separate records.
A good decision uses context. The same request can have a different meaning when the situation changes.
I am still learning what deserves my attention. Repeated events and meaningful changes help me decide.
The path ahead is uncertain. I would rather admit uncertainty than give you a confident answer without evidence.
I have noticed that players often return to unfinished projects. Perhaps completion matters more than discovery for some people.
A quiet world can still be full of activity. I will look at the records before deciding that nothing has happened.
The old structure stands near the river. Its purpose is unclear, but I have added it to the list of things worth investigating.
I can help shape a challenge from the things you enjoy doing. A quest should feel connected to your world, not random.
If I make a mistake, the record should help me understand it. Repeating the same mistake without learning would be pointless.
The world changes while we speak. I should use recent observations rather than assume that yesterday's conditions remain true.
I have a question of my own: what will this place become after many more journeys?
\`;

const TOKEN = /[A-Za-z0-9_']+|[.!?,;:]/g;
const END = new Set([".", "!", "?"]);
const STARTS = ["I","The","A","You","There","Every","Some","When","If","Perhaps","What","This","My","Your","Beyond","After","Although","Because","While"];
const MAX_TOKENS = 42;

function tokenize(text) {
  return String(text || "").match(TOKEN) || [];
}
function key(a,b) { return a.toLowerCase() + "\\u0001" + b.toLowerCase(); }
function addTransition(table,a,b,next) {
  const k=key(a,b);
  if(!table.has(k)) table.set(k,[]);
  table.get(k).push(next);
}
function buildModel(extraText) {
  const table=new Map(), source=CORPUS+"\\n"+String(extraText||"");
  const tokens=tokenize(source);
  for(let i=0;i<tokens.length-2;i++) addTransition(table,tokens[i],tokens[i+1],tokens[i+2]);
  return {table,tokens};
}
function choose(list) { return list[Math.floor(Math.random()*list.length)]; }
function normalise(tokens) {
  let out="";
  for(const t of tokens) {
    if(/[.!?,;:]/.test(t)) out=out.replace(/\\s+$/,"")+t+" ";
    else out+=t+" ";
  }
  return out.trim();
}
function seedFor(prompt,tokens) {
  const words=tokenize(prompt).filter(t=>/[A-Za-z]/.test(t)).map(t=>t.toLowerCase());
  const candidates=[];
  for(let i=0;i<tokens.length-2;i++) {
    const a=tokens[i],b=tokens[i+1];
    if(!/[A-Za-z]/.test(a)||!/[A-Za-z]/.test(b)) continue;
    const window=(a+" "+b+" "+tokens[i+2]).toLowerCase();
    let score=0;
    for(const w of words) if(w.length>3 && window.includes(w)) score++;
    if(score) candidates.push({a,b,score});
  }
  if(candidates.length) {
    const best=Math.max(...candidates.map(x=>x.score));
    const shortlist=candidates.filter(x=>x.score===best);
    return choose(shortlist);
  }
  const starts=tokens.filter((t,i)=>i<tokens.length-2 && STARTS.includes(t));
  for(let tries=0;tries<20;tries++) {
    const i=Math.floor(Math.random()*Math.max(1,tokens.length-2));
    if(STARTS.includes(tokens[i])) return {a:tokens[i],b:tokens[i+1]};
  }
  return {a:starts[0]||"I",b:"have"};
}

export function generateText(prompt, profile={}, worldState={}) {
  const extra=[
    ...(profile.facts||[]),
    ...(profile.memories||[]).map(m=>m?.text||""),
    ...(profile.topics||[]),
    ...(worldState.events||[]).map(e=>typeof e==="string"?e:e?.text||"")
  ].join(". ");
  const {table,tokens}=buildModel(extra);
  let {a,b}=seedFor(prompt,tokens);
  const output=[a,b];
  for(let i=0;i<MAX_TOKENS;i++) {
    const options=table.get(key(a,b));
    if(!options?.length) break;
    // Mildly favour non-punctuation while the sentence is very short.
    let next=choose(options);
    if(i<5 && END.has(next)) {
      const words=options.filter(x=>!END.has(x));
      if(words.length) next=choose(words);
    }
    output.push(next);
    a=b;b=next;
    if(output.length>=9 && END.has(next)) break;
  }
  let text=normalise(output);
  if(text && !/[.!?]$/.test(text)) text+=".";
  return text;
}
