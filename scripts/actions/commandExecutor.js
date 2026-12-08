import {Logger} from "../core/logger.js";

// General Bedrock command pass-through. Minecraft itself parses the full command grammar,
// including execute chains, selectors, coordinates, block states, scores and command arguments.
function splitCommands(raw){
  const source=String(raw||"").trim();
  if(!source||source.length>4000)return null;
  // Multiple commands are explicitly separated by a newline or the words " then ".
// Do not interpret shell-style separators; Bedrock commands are not a shell.
  const parts=source.split(/\\r?\\n|\\s+then\\s+/i).map(s=>s.trim()).filter(Boolean);
  if(!parts.length||parts.length>12)return null;
  const commands=parts.map(s=>s.replace(/^\\//,"").trim());
  if(commands.some(c=>!c||c.length>1000||/[\\r\\n]/.test(c)))return null;
  // Keep the previously agreed no-kill rule, including direct execute chains.
  if(commands.some(c=>/^kill(?:\\s|$)/i.test(c)||/\\brun\\s+kill(?:\\s|$)/i.test(c)))return null;
  return commands;
}
export function executeMinecraftCommand(player,raw){
  const commands=splitCommands(raw);
  if(!commands)return{ok:false,message:"I couldn't safely parse that command request. Send one command, or separate up to 12 commands with 'then' or new lines. I will not run kill commands."};
  const results=[];
  for(const command of commands){
    try{
      const result=player.runCommand(command);
      if(result&&typeof result.then==="function"){
        return{ok:false,message:"This runtime returned an asynchronous result unexpectedly. I stopped rather than claim the command succeeded."};
      }
      if(result&&typeof result.successCount==="number"&&result.successCount===0){
        results.push("Minecraft reported no successful targets for: "+command);
        return{ok:false,message:results.join(" ")};
      }
      results.push(result?.statusMessage||"Accepted: "+command);
    }catch(error){
      Logger.warn("Minecraft command rejected: "+command+"; "+String(error));
      results.push("Minecraft rejected '"+command+"': "+String(error?.message||error));
      return{ok:false,message:results.join(" ")};
    }
  }
  return{ok:true,message:results.join(" ")};
}
