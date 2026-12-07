import {world,system} from "@minecraft/server";
import {handleConversation} from "../brain/conversationEngine.js";
import {routeCommand} from "../commands/commandRouter.js";
import {Logger} from "../core/logger.js";

function handle(p,m){
  if(!p||!m)return;
  const message=String(m).trim();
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
    Logger.info("Script-event fallback registered.");
    return true;
  }catch(err){
    Logger.warn("Script-event fallback unavailable: "+String(err));
    return false;
  }
}

export function registerChat(){
  let listening=false;

  // Prefer the after-event: it runs after the message is sent and permits
  // normal world-changing script operations inside the callback.
  try{
    const signal=world.afterEvents?.chatSend;
    if(signal&&typeof signal.subscribe==="function"){
      signal.subscribe(ev=>handle(ev.sender,ev.message));
      Logger.info("Ordinary chat listener registered (world.afterEvents.chatSend).");
      listening=true;
    }
  }catch(err){
    Logger.warn("After-chat listener unavailable: "+String(err));
  }

  // Some experimental runtimes expose only the before-event. Defer all
  // gameplay work to the next tick because before-event callbacks are read-only.
  if(!listening){
    try{
      const signal=world.beforeEvents?.chatSend;
      if(signal&&typeof signal.subscribe==="function"){
        signal.subscribe(ev=>{
          const sender=ev.sender;
          const message=ev.message;
          system.run(()=>handle(sender,message));
        });
        Logger.info("Ordinary chat listener registered (world.beforeEvents.chatSend).");
        listening=true;
      }
    }catch(err){
      Logger.warn("Before-chat listener unavailable: "+String(err));
    }
  }

  if(!listening){
    Logger.warn("This runtime does not expose chatSend. Enable Beta APIs if available; otherwise ordinary chat input is unsupported by this runtime.");
  }

  registerScriptEventBridge();
  return listening;
}
