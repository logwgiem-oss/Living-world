import {world} from "@minecraft/server";import {Logger} from "./logger.js";import {parseJSON} from "./utils.js";
export function readData(k,f){const v=world.getDynamicProperty(k);return typeof v==="string"?(parseJSON(v,f)??f):f;}
export function writeData(k,v){try{world.setDynamicProperty(k,JSON.stringify(v));return true;}catch(e){Logger.error("Save failed: "+k,e);return false;}}