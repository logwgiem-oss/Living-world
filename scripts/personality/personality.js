import {pick} from "../core/utils.js";
export function updateMood(p,worldMood="peaceful"){
 const trust=p.trust||0;
 p.mood=worldMood==="tense"?"serious":trust>=82?"warm":trust<=18?"wary":p.interactionCount%7===0?"thoughtful":p.interactionCount%3===0?"wary":"curious";
 return p.mood;
}
const OPEN={
 warm:["There you are.","I was wondering when you would return."],
 wary:["I heard you.","You are back. How interesting."],
 serious:["Something has changed.","Listen carefully."],
 thoughtful:["I have been considering something.","Let me think."],
 curious:["Oh?","Go on.","I am listening."]
};
export function voice(s,p){
 const prefix=pick(OPEN[p.mood]||OPEN.curious);
 return Math.random()<0.28?prefix+" "+s:s;
}