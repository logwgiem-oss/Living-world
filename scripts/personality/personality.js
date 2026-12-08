export function updateMood(p,worldMood="peaceful"){
 const trust=p.trust||0;
 p.mood=worldMood==="hostile"||worldMood==="tense"?"serious":trust>=82?"warm":trust<=18?"wary":p.interactionCount%7===0?"thoughtful":p.interactionCount%3===0?"wary":"curious";
 return p.mood;
}
export function voice(s){return s;}
