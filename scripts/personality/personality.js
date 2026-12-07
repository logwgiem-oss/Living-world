import {pick} from "../core/utils.js";
export function updateMood(p,worldMood="peaceful"){p.mood=p.trust>=82?"warm":p.trust<=18?"wary":worldMood==="tense"?"serious":p.interactionCount%6===0?"thoughtful":"curious";return p.mood;}
const OPEN={warm:["It is good to see you."],wary:["I am listening carefully."],serious:["This matters."],thoughtful:["Let me consider that."],curious:["That is interesting.","I wonder what comes next."]};
export function voice(s,p){return Math.random()<.2?pick(OPEN[p.mood]??OPEN.curious)+" "+s:s;}