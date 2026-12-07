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
  const beforeAvailable=!!world.beforeEvents?.chatSend
    &&typeof world.beforeEvents.chatSend.subscribe==="function";
  const afterAvailable=!!world.afterEvents?.chatSend
    &&typeof world.afterEvents.chatSend.subscribe==="function";
  Logger.info("Chat API probe: beforeEvents.chatSend="+beforeAvailable
    +", afterEvents.chatSend="+afterAvailable);

  if(beforeAvailable){
    try{
      world.beforeEvents.chatSend.subscribe(ev=>{
        const sender=ev.sender;
        const message=ev.message;
        Logger.info("CHAT EVENT FIRED (beforeEvents.chatSend): "+message);
        system.run(()=>{
          try{
            sender.sendMessage("§8[Living World diagnostic] §7I received your chat message.");
            handle(sender,message);
          }catch(err){
            Logger.error("Scheduled chat processing failed",err);
            try{sender.sendMessage("§c[Living World diagnostic] Chat processing failed. Check Content Log.");}catch{}
          }
        });
      });
      Logger.info("NORMAL CHAT LISTENER SUBSCRIBED (world.beforeEvents.chatSend).");
      listening=true;
    }catch(err){
      Logger.warn("Before-chat listener registration failed: "+String(err));
    }
  }

  if(!listening&&afterAvailable){
    try{
      world.afterEvents.chatSend.subscribe(ev=>{
        Logger.info("CHAT EVENT FIRED (afterEvents.chatSend): "+ev.message);
        handle(ev.sender,ev.message);
      });
      Logger.info("NORMAL CHAT LISTENER SUBSCRIBED (world.afterEvents.chatSend).");
      listening=true;
    }catch(err){
      Logger.warn("After-chat listener registration failed: "+String(err));
    }
  }

  if(!listening){
    Logger.error("NORMAL CHAT LISTENER NOT AVAILABLE: neither chatSend listener could be registered.");
  }
  registerScriptEventBridge();
  return listening;
}
