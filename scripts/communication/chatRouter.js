import {world,system} from "@minecraft/server";
import {handleConversation} from "../brain/conversationEngine.js";
import {routeCommand} from "../commands/commandRouter.js";
import {Logger} from "../core/logger.js";

function handle(p,m){
  if(!p||typeof m!=="string")return;
  const message=m.trim();
  if(!message)return;
  try{
    if(message.startsWith("!world")){
      routeCommand(p,message);
      return;
    }
    handleConversation(p,message);
  }catch(err){
    Logger.error("Chat handler failed",err);
    try{p.sendMessage("§5[THE WORLD] §fI couldn't process that message. Check the Content Log.");}catch{}
  }
}

function registerScriptEventBridge(){
  try{
    system.afterEvents.scriptEventReceive.subscribe(ev=>{
      if(ev.id!=="livingworld:chat"&&ev.id!=="livingworld:command")return;
      const raw=String(ev.message??"");
      const split=raw.indexOf("|");
      const direct=ev.initiator??ev.sourceEntity;
      let player=direct?.typeId==="minecraft:player"
        ? world.getAllPlayers().find(p=>p.id===direct.id)
        : undefined;
      let message=raw;
      if(!player&&split>0){
        const name=raw.slice(0,split).trim().toLowerCase();
        player=world.getAllPlayers().find(p=>p.name.toLowerCase()===name);
        message=raw.slice(split+1);
      }
      if(!player)return;
      if(ev.id==="livingworld:command"){
        const cmd=String(message).trim();
        routeCommand(player,cmd.startsWith("!world")?cmd:"!world "+cmd);
      }else handle(player,message);
    });
    Logger.info("Script-event diagnostic fallback registered.");
  }catch(err){
    Logger.warn("Script-event fallback unavailable: "+String(err));
  }
}

export function registerChat(){
  let listening=false;

  // Chat-send is a pre-release API. The manifest requests 1.14.0-beta
  // so Education can expose the chat event where that beta surface exists.
  try{
    const after=world.afterEvents?.chatSend;
    if(after&&typeof after.subscribe==="function"){
      after.subscribe(ev=>handle(ev.sender,ev.message));
      Logger.info("NORMAL CHAT LISTENER ACTIVE (world.afterEvents.chatSend).");
      listening=true;
    }
  }catch(err){
    Logger.warn("After-chat listener registration failed: "+String(err));
  }

  if(!listening){
    try{
      const before=world.beforeEvents?.chatSend;
      if(before&&typeof before.subscribe==="function"){
        before.subscribe(ev=>{
          const sender=ev.sender;
          const message=ev.message;
          // Before-events are read-only; run conversation logic on the next tick.
          system.run(()=>handle(sender,message));
        });
        Logger.info("NORMAL CHAT LISTENER ACTIVE (world.beforeEvents.chatSend).");
        listening=true;
      }
    }catch(err){
      Logger.warn("Before-chat listener registration failed: "+String(err));
    }
  }

  if(!listening){
    Logger.error("NORMAL CHAT LISTENER NOT AVAILABLE: this Education runtime did not expose chatSend.");
  }
  registerScriptEventBridge();
  return listening;
}
