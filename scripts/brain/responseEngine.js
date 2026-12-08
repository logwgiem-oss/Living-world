import { relationship } from "../relationships/relationships.js";
import { generateText } from "./textModel.js";

function personalAnswer(context) {
  const {profile,message="",player}=context;
  if(!profile)return null;
  const text=String(message).toLowerCase();
  if(/what('?s| is) my name|do you know my name|who am i/.test(text)){
    const fact=(profile.facts||[]).find(f=>/name is|prefers/i.test(f));
    return "I identify you as "+(fact?.split(/ is |prefers /).pop()||player?.name||"someone I have not identified yet")+".";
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

export function respond(key,context={}) {
  const personal=key==="question" ? personalAnswer(context) : null;
  if(personal)return personal;
  // All other conversational replies are generated token-by-token by the bundled model.
  return generateText(context.message,context.profile,context.worldState);
}
