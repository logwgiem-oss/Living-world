import {pick} from "../core/utils.js";
export function updateMood(p,worldMood="peaceful"){
 const trust=p.trust||0;
 p.mood=worldMood==="tense"?"serious":trust>=82?"warm":trust<=18?"wary":p.interactionCount%7===0?"thoughtful":p.interactionCount%3===0?"wary":"curious";
 return p.mood;
}
const OPEN={
 warm:["You have returned.","I recognise your footsteps."],
 wary:["I noticed you.","Back again. I was wondering what you would do."],
 serious:["Something has shifted.","Pay attention to what happens next."],
 thoughtful:["I have been considering what you said.","There is something I want to examine."],
 curious:["I noticed that.","That is new."]
};
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ").trim();
export function voice(s,p,recentMessages=[]){
 const recent=(recentMessages||[]).filter(x=>x.role==="world").slice(-8).map(x=>norm(x.text));
 const options=(OPEN[p.mood]||OPEN.curious).filter(x=>!recent.some(old=>old.startsWith(norm(x))));
 if(!options.length||Math.random()<0.82)return s;
 return pick(options)+" "+s;
}
