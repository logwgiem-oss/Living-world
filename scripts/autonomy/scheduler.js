import {system} from "@minecraft/server";
import {CONFIG} from "../config.js";
import {observePlayers} from "../observation/observer.js";
import {thinkAutonomously} from "./autonomousMind.js";
import {startEvent,tryCreativeIntrusion} from "../events/eventDirector.js";
import {getEvilTuning} from "../settings.js";
export function startSchedulers(){
  system.runInterval(()=>observePlayers(),CONFIG.observationTicks);
  system.runInterval(()=>thinkAutonomously(),200);
  if(CONFIG.enableEvents){
    system.runInterval(()=>tryCreativeIntrusion(),CONFIG.eventTicks);
    system.runInterval(()=>{if(Math.random()<getEvilTuning().eventChance)startEvent();},CONFIG.eventTicks);
  }
}
