import {system} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {observePlayers} from "../observation/observer.js";
import {thinkAutonomously} from "./autonomousMind.js";
import {startEvent} from "../events/eventDirector.js";
export function startSchedulers(){
  system.runInterval(()=>observePlayers(),CONFIG.observationTicks);
  system.runInterval(()=>thinkAutonomously(),1200);
  if(CONFIG.enableEvents)system.runInterval(()=>{if(Math.random()<.35)startEvent();},CONFIG.eventTicks);
}
