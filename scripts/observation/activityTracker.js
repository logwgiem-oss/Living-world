import {world} from "@minecraft/server";import {recordActivity} from "../memory/playerMemory.js";import {Logger} from "../core/logger.js";
function asPlayer(entity){if(!entity)return undefined;return world.getAllPlayers().find(p=>p.id===entity.id);}
export function registerActivityTracking(){try{world.afterEvents.playerBreakBlock.subscribe(e=>recordActivity(e.player,"break",e.brokenBlockPermutation?.type?.id??"block"));}catch(e){Logger.warn("Block-break tracking unavailable: "+e);}
try{world.afterEvents.playerPlaceBlock.subscribe(e=>recordActivity(e.player,"place",e.block?.typeId??"block"));}catch(e){Logger.warn("Block-place tracking unavailable: "+e);}
try{world.afterEvents.itemUse.subscribe(e=>{const p=asPlayer(e.source);if(p)recordActivity(p,"item",e.itemStack?.typeId??"item");});}catch(e){Logger.warn("Item-use tracking unavailable: "+e);}
try{world.afterEvents.entityHitEntity.subscribe(e=>{const p=asPlayer(e.damagingEntity);if(p)recordActivity(p,"hit",e.hitEntity?.typeId??"entity");});}catch(e){Logger.warn("Entity-hit tracking unavailable: "+e);}
Logger.info("Player activity tracking enabled.");}