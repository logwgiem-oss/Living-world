// Offline statistical next-token model. No network, eval, or Beta API.
const CORPUS = "I have watched this world change beneath the passing sky. Every journey leaves a trace, and every choice becomes part of its history.\nThe forest is quiet today, but quiet does not mean empty. There are paths beneath the leaves that no map has recorded.\nA distant mountain catches the last light. Beyond it, the land remains unknown, waiting for someone curious enough to explore.\nI remember the sound of rain against the roofs and the long silence that followed the storm.\nA home is more than blocks arranged together. It is a promise that someone intends to return.\nThe oldest places hold stories that no player has told me. I wonder what happened here before we arrived.\nYou built something where there was once nothing. I have recorded the change, although I do not yet understand why you chose this place.\nThe world is not still. Water moves, clouds pass, creatures wander, and the daylight changes everything.\nI do not know every answer. I can compare what I have observed, remember what happened, and change my judgement when new evidence appears.\nTrust is not granted by a single greeting. It grows through actions, promises, and the way people treat the places they share.\nI have noticed your recent work. The pattern suggests a plan, but I will wait before deciding what it means.\nThere are several ways forward. Exploration may reveal a new place, building may create shelter, and patience may uncover a better opportunity.\nThe night makes familiar places seem different. I pay closer attention when the world grows quiet.\nA strange event has no explanation yet. I will keep its details rather than invent an answer.\nIf you ask me to change the world, I will consider what you want and what consequences may follow.\nI can refuse a request when it conflicts with the rules I have been given. A decision should have a reason.\nThe world remembers more than a player can see. Old paths, abandoned structures, and unfinished projects all matter.\nI am learning to distinguish a passing moment from something worth remembering.\nYour actions give me evidence. Your words give me intentions. Neither tells the whole story alone.\nA quest should lead somewhere meaningful. It should connect to a place, a problem, or something this world needs.\nI have not decided whether this place is safe. I need more observations before I can make that judgement.\nThe weather has changed, and the landscape feels different. I will remember the conditions around this event.\nA player returned to a place they had visited before. That may be coincidence, or it may mean the place matters to them.\nI can form a theory, but a theory is not proof. I will watch for evidence that supports or contradicts it.\nSome discoveries are useful immediately. Others only become important after many days have passed.\nA settlement grows through small decisions. A path connects two homes, a light makes a dark corner safer, and a wall marks a boundary.\nI wonder what you intend to build next. Your recent choices suggest that you have a direction in mind.\nThe world is larger than the places we have explored. There is always another horizon beyond the one we can see.\nI will keep track of what changes. If the same event happens again, I may recognise the pattern.\nAn unfinished task remains in my records. I do not consider it forgotten simply because nobody mentions it.\nI can change my mind. New evidence should matter more than an old assumption.\nA promise is useful only when it influences what happens next. I will remember what was agreed.\nI have observed a new pattern in this world. It may become important if it continues.\nThe safest choice is not always the most interesting one. I must consider both the goal and the possible consequences.\nA place can become familiar through repeated visits. I recognise the places that appear in our shared history.\nI do not experience the world as a human does. I process records, events, and the information available to me.\nWhat happens next depends on the choices made here. I can suggest a direction, but I should not pretend to know the future.\nThe world has rules, and I must work within them. I will not claim to have performed an action unless it actually succeeded.\nI remember the details that were saved in this world. Another world has its own history and its own separate records.\nA good decision uses context. The same request can have a different meaning when the situation changes.\nI am still learning what deserves my attention. Repeated events and meaningful changes help me decide.\nThe path ahead is uncertain. I would rather admit uncertainty than give you a confident answer without evidence.\nI have noticed that players often return to unfinished projects. Perhaps completion matters more than discovery for some people.\nA quiet world can still be full of activity. I will look at the records before deciding that nothing has happened.\nThe old structure stands near the river. Its purpose is unclear, but I have added it to the list of things worth investigating.\nI can help shape a challenge from the things you enjoy doing. A quest should feel connected to your world, not random.\nIf I make a mistake, the record should help me understand it. Repeating the same mistake without learning would be pointless.\nThe world changes while we speak. I should use recent observations rather than assume that yesterday's conditions remain true.\nI have a question of my own: what will this place become after many more journeys.";
const TOKEN = /[A-Za-z0-9_']+|[.!?,;:]/g;
const END = new Set([".", "!", "?"]);
const STARTS = new Set(["I","The","A","You","There","Every","Some","When","If","Perhaps","What","This","My","Your","Beyond","After","Although","Because","While"]);
const MAX_TOKENS = 36;

function tokenize(text) {
  return String(text || "").match(TOKEN) || [];
}
function pairKey(a,b) {
  return a.toLowerCase() + "\u0001" + b.toLowerCase();
}
function buildModel(extraText) {
  const table = new Map();
  const tokens = tokenize(CORPUS + "\n" + String(extraText || ""));
  for (let i=0; i<tokens.length-2; i++) {
    const k = pairKey(tokens[i], tokens[i+1]);
    let next = table.get(k);
    if (!next) { next=[]; table.set(k,next); }
    next.push(tokens[i+2]);
  }
  return {table,tokens};
}
function choose(items) {
  return items[Math.floor(Math.random()*items.length)];
}
function format(tokens) {
  let out = "";
  for (const token of tokens) {
    if (/^[.!?,;:]$/.test(token)) out = out.replace(/\s+$/,"") + token + " ";
    else out += token + " ";
  }
  return out.trim();
}
function chooseSeed(prompt,tokens) {
  const promptWords = tokenize(prompt).filter(t=>/[A-Za-z]/.test(t)).map(t=>t.toLowerCase());
  let best = [], bestScore = 0;
  for (let i=0; i<tokens.length-2; i++) {
    const a=tokens[i], b=tokens[i+1], c=tokens[i+2];
    if (!/[A-Za-z]/.test(a) || !/[A-Za-z]/.test(b)) continue;
    const triple=(a+" "+b+" "+c).toLowerCase();
    let score=0;
    for (const word of promptWords) if(word.length>3 && triple.includes(word)) score++;
    if(score>bestScore){bestScore=score;best=[];}
    if(score && score===bestScore) best.push([a,b]);
  }
  if(best.length) return choose(best);
  const starts=[];
  for(let i=0;i<tokens.length-2;i++) if(STARTS.has(tokens[i])) starts.push([tokens[i],tokens[i+1]]);
  return starts.length ? choose(starts) : ["I","have"];
}

export function generateText(prompt, profile={}, worldState={}) {
  const facts=Array.isArray(profile.facts)?profile.facts:[];
  const memories=Array.isArray(profile.memories)?profile.memories.map(m=>m && m.text || ""):[];
  const topics=Array.isArray(profile.topics)?profile.topics:[];
  const events=Array.isArray(worldState.events)?worldState.events.map(e=>typeof e==="string"?e:(e && e.text || "")):[];
  const extra=[...facts,...memories,...topics,...events].join(". ");
  const model=buildModel(extra);
  let [a,b]=chooseSeed(prompt,model.tokens);
  const output=[a,b];
  for(let i=0;i<MAX_TOKENS;i++){
    const options=model.table.get(pairKey(a,b));
    if(!options || !options.length) break;
    let next=choose(options);
    if(i<4 && END.has(next)){
      const words=options.filter(x=>!END.has(x));
      if(words.length) next=choose(words);
    }
    output.push(next);
    a=b; b=next;
    if(output.length>=8 && END.has(next)) break;
  }
  let result=format(output);
  if(result && !/[.!?]$/.test(result)) result += ".";
  return result;
}
