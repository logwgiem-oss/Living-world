import {world,system} from "@minecraft/server";
import {handleConversation} from "../brain/conversationEngine.js";
import {routeCommand} from "../commands/commandRouter.js";
import {Logger} from "../core/logger.js";

function handle(p,m){
  if(!p||!m)return;
  if(m.startsWith("!world")){
    try{routeCommand(p,m);}
    catch(err){Logger.error("Command handler failed",err);p.sendMessage("§5[THE WORLD] §fI could not process that command. Check the Content Log.");}
    return;
  }
  try{handleConversation(p,m);}
  catch(err){Logger.error("Conversation handler failed",err);try{p.sendMessage("§5[THE WORLD] §fI heard you, but something went wrong while I was thinking. Check the Content Log.");}catch{}}
}

export function registerChat(){
  try{
    const before=world.beforeEvents?.chatSend;
    if(before?.subscribe){
      before.subscribe(e=>{
        const p=e.sender,m=e.message.trim();
        if(!m)return;
        if(m.startsWith("!world"))e.cancel=true;
        system.run(()=>handle(p,m));
      });
      Logger.info("Chat listener registered (beforeEvents).");
      return true;
    }
  }catch(err){Logger.warn("Before-chat listener unavailable: "+err);}
  try{
    const after=world.afterEvents?.chatSend;
    if(after?.subscribe){
      after.subscribe(e=>handle(e.sender,e.message.trim()));
      Logger.warn("Chat listener registered through afterEvents; !world commands may remain visible in chat.");
      return true;
    }
  }catch(err){Logger.warn("After-chat listener unavailable: "+err);}
  Logger.error("CHAT IS NOT AVAILABLE. Enable the Beta APIs experiment for this world, then reload the behavior pack.");
  return false;
}