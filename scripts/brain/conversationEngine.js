import {system} from "@minecraft/server";
import {loadProfile,saveProfile,remember,addFact} from "../memory/playerMemory.js";
import {detectIntent} from "./intent.js";
import {decide} from "./decisionEngine.js";
import {reason} from "./reasoningCore.js";
import {voice,updateMood} from "../personality/personality.js";
import {requestAction} from "../actions/worldController.js";
import {tellPlayer} from "../communication/messenger.js";
import {getWorldState,recordEvent} from "../memory/worldMemory.js";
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
 for(const item of actions){const result=requestAction(player,profile,item.action,{itemId:item.itemId,count:item.count,structure:item.structure,structureName:item.structureName,command:item.command});results.push((result.ok?"Done: ":"Refused: ")+result.message);if(!result.ok)break;}
 tellPlayer(player,results.join(" "));remember(player,profile,"A multi-action request was processed: "+results.join(" | "),"request",2);recordEvent(player.name+" requested a sequence of world actions.","player_request");
}
export function handleConversation(player,message){
 if(!player||typeof message!=="string")return;
 const profile=loadProfile(player),session=contextFor(player.id),tick=system.currentTick;
 profile.interactionCount=(profile.interactionCount||0)+1;profile.lastInteraction=Date.now();learn(player,profile,message);
 const intent=detectIntent(message),decision=decide(intent,profile);addContext(player.id,"player",message,tick);updateMood(profile,getWorldState().mood);
 if(decision.kind==="action_plan"){runActionPlan(player,profile,decision.actions);saveProfile(player,profile);return;}
 if(decision.kind==="action"){
  const result=requestAction(player,profile,decision.action,decision.options);tellPlayer(player,result.message);
  remember(player,profile,"Requested "+decision.action+": "+(result.ok?"approved":"refused"),"request",2);
  recordEvent(player.name+" requested "+decision.action+"; "+(result.ok?"the world allowed it":"the world refused it")+".","player_request");saveProfile(player,profile);return;
 }
 session.lastReply=tick;const topic=topicOf(intent.parsed);
 if(intent.type==="question"||intent.type==="conversation"){profile.topics=profile.topics||[];if(topic&&profile.topics[profile.topics.length-1]!==topic)profile.topics.push(topic);profile.topics=profile.topics.slice(-12);session.lastTopic=topic;}
 if(intent.type==="greeting")adjustTrust(player,profile,1,"greeting");
 if(intent.type==="thanks")adjustTrust(player,profile,1,"gratitude");
 const thought=reason({player,profile,message,intent,recentMessages:session.messages.slice(-8),worldState:getWorldState()});
 const spoken=voice(thought.text,profile);tellPlayer(player,spoken);addContext(player.id,"world",spoken,tick);
 remember(player,profile,"Conversation topic: "+topic,"conversation",1);updateWorldQuest(player);
 if(!profile.worldQuest||profile.worldQuest.status!=="active")createWorldQuest(player);
 saveProfile(player,profile);
}
