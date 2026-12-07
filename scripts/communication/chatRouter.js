import {world,system} from "@minecraft/server";
import {handleConversation} from "../brain/conversationEngine.js";
import {routeCommand} from "../commands/commandRouter.js";
import {Logger} from "../core/logger.js";

function findPlayer(ev,raw){
  const direct=ev.initiator??ev.sourceEntity;
  if(direct?.typeId==="minecraft:player")return world.getAllPlayers().find(p=>p.id===direct.id);
  const split=raw.indexOf("|");
  if(split<1)return undefined;
  const name=raw.slice(0,split).trim().toLowerCase();
  return world.getAllPlayers().find(p=>p.name.toLowerCase()===name);
}
function deliver(p,message,isCommand=false){
  if(!p){Logger.warn("Education script event needs an online player name. Use NAME|message.");return;}
  const m=String(message??"").trim();
  if(!m)return;
  try{
    if(isCommand){
      const cmd=m.startsWith("!world")?m:"!world "+m;
      routeCommand(p,cmd);
    }else handleConversation(p,m);
  }catch(err){
    Logger.error("Education message handler failed",err);
    try{p.sendMessage("§5[THE WORLD] §fI could not process that message. Check the Content Log.");}catch{}
  }
}
export function registerChat(){
  try{
    system.afterEvents.scriptEventReceive.subscribe(ev=>{
      if(ev.id!=="livingworld:chat"&&ev.id!=="livingworld:command")return;
      const raw=String(ev.message??"");
      const split=raw.indexOf("|");
      const direct=ev.initiator??ev.sourceEntity;
      const player=findPlayer(ev,raw);
      const payload=direct?.typeId==="minecraft:player"?raw:(split>=0?raw.slice(split+1):"");
      deliver(player,payload,ev.id==="livingworld:command");
    });
    Logger.info("Education-compatible chat bridge registered (scriptEventReceive).");
    Logger.info("Use /scriptevent livingworld:chat YOUR_USERNAME|hello");
    return true;
  }catch(err){
    Logger.error("Could not register Education script-event chat bridge",err);
    return false;
  }
}