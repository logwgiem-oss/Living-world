import {world} from "@minecraft/server";
import {tellWorld} from "./communication/messenger.js";

const worldJudgments=new Map();
export function markWorldJudgment(player,reason="The World passed judgment."){
  try{worldJudgments.set(player.id,{at:Date.now(),reason});}catch{}
}
const CAUSES={
  anvil:"a falling anvil", block:"the world itself", contact:"a dangerous surface",
  drowning:"drowning", entity_attack:"a creature", entity_explosion:"an explosion",
  fall:"a fall", falling_block:"a falling block", fire:"fire", fire_tick:"fire",
  fireworks:"fireworks", fly_into_wall:"a collision", freeze:"freezing",
  lava:"lava", lightning:"lightning", magic:"magic", magma:"a magma block",
  none:"an unknown cause", override:"an unknown force", piston:"a moving block",
  projectile:"a projectile", stalactite:"a falling stalactite", stalagmite:"a stalagmite",
  starvation:"starvation", suffocation:"suffocation", suicide:"an unknown cause",
  temperature:"extreme temperature", thorns:"thorns", void:"the void",
  wither:"the wither effect"
};
export function registerDeathAnnouncements(){
  world.afterEvents.entityDie.subscribe(event=>{
    const player=event.deadEntity;
    if(!player||player.typeId!=="minecraft:player")return;
    const judgment=worldJudgments.get(player.id);
    worldJudgments.delete(player.id);
    if(judgment&&Date.now()-judgment.at<10000){
      tellWorld("§4[THE WORLD] §f"+player.name+" has been judged. "+judgment.reason);
      return;
    }
    const cause=String(event.damageSource?.cause||"none").toLowerCase();
    const description=CAUSES[cause]||cause.split("_").join(" ");
    const attacker=event.damageSource?.damagingEntity;
    const detail=attacker&&attacker.id!==player.id?" by "+(attacker.name||"another entity"):"";
    tellWorld("§8[THE WORLD] §7"+player.name+" fell to "+description+detail+". I saw everything.");
  });
}
