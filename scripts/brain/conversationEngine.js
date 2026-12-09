import {system} from "@minecraft/server";
import {loadProfile,saveProfile,remember,addFact} from "../memory/playerMemory.js";
import {detectIntent} from "./intent.js";
import {decide} from "./decisionEngine.js";
import {respond} from "./responseEngine.js";
import {voice,updateMood} from "../personality/personality.js";
import {requestAction} from "../actions/worldController.js";
import {tellPlayer} from "../communication/messenger.js";
import {getWorldState} from "../memory/worldMemory.js";
import {adjustTrust} from "../relationships/relationships.js";
import {topicOf} from "./language.js";
import {contextFor,addContext} from "./context.js";
import {createWorldQuest,updateWorldQuest} from "../events/questEngine.js";

function learn(player,profile,message){
  const patterns=[[/my name is ([a-z0-9_]{2,16})/i,v=>"Player says their name is "+v[1]],[/call me ([a-z0-9_]{2,16})/i,v=>"Player prefers "+v[1]],[/i (?:like|love) (.+)/i,v=>"Player likes "+v[1]],[/i am building (.+)/i,v=>"Player is building "+v[1]],[/im building (.+)/i,v=>"Player is building "+v[1]],[/remember that (.+)/i,v=>"Player asked me to remember: "+v[1]]];
  for(const [pattern,make] of patterns){const m=message.match(pattern);if(m){addFact(player,profile,make(m));return;}}
}
function runActionPlan(player,profile,actions){
  const results=[];
  for(const item of actions.slice(0,8)){
    const result=requestAction(player,profile,item.action,{itemId:item.itemId,count:item.count,structure:item.structure,structureName:item.structureName,command:item.command});
    results.push((result.ok?"Done: ":"Refused: ")+result.message);
  }
  if(actions.length>8)results.push("I handled the first eight requested actions to keep the world responsive.");
  tellPlayer(player,results.join(" "));
  remember(player,profile,"A multi-action request was processed: "+results.join(" | "),"request",2);
}
export function handleConversation(player,message){
  if(!player||typeof message!=="string")return;
  const profile=loadProfile(player),session=contextFor(player.id),tick=system.currentTick;
  profile.interactionCount=(profile.interactionCount||0)+1;profile.lastInteraction=Date.now();
  learn(player,profile,message);
  const intent=detectIntent(message),decision=decide(intent,profile);
  addContext(player.id,"player",message,tick);updateMood(profile,getWorldState().mood);
  if(decision.kind==="action_plan"){runActionPlan(player,profile,decision.actions);saveProfile(player,profile);return;}
  if(decision.kind==="action"){
    const result=requestAction(player,profile,decision.action,decision.options);
    tellPlayer(player,result.message);remember(player,profile,"Requested "+decision.action+": "+(result.ok?"approved":"refused"),"request",2);saveProfile(player,profile);return;
  }
  session.lastReply=tick;
  if(intent.type==="question"||intent.type==="conversation"){
    const topic=topicOf(intent.parsed);profile.topics=profile.topics||[];profile.topics.push(topic);profile.topics=profile.topics.slice(-10);session.lastTopic=topic;
    remember(player,profile,"Discussed "+topic,"topic",1);
  }
  if(intent.type==="greeting")adjustTrust(player,profile,1,"greeting");
  if(intent.type==="thanks")adjustTrust(player,profile,1,"gratitude");
  const line=respond(decision.key,{player,profile,message,intent,recentMessages:session.messages.slice(-8),worldState:getWorldState()});
  const spoken=voice(intent.type==="greeting"?player.name+", "+line:line,profile,session.messages.slice(-8));
  tellPlayer(player,spoken);addContext(player.id,"world",spoken,tick);
  updateWorldQuest(player);
  if(!profile.worldQuest||profile.worldQuest.status!=="active")createWorldQuest(player);
  saveProfile(player,profile);
}
