import {ItemTypes} from "@minecraft/server";
import {parseLanguage} from "./language.js";

const FIXED = [
  ["give_food", /\b(?:feed me|i(?:'m| am) hungry|give me food|bring me food)\b/],
  ["heal_self", /\b(?:heal me|restore my health|i need healing)\b/],
  ["set_day", /\b(?:make it|set it to|change it to) day(?:time)?\b|\bbring (?:the )?sun up\b/],
  ["set_night", /\b(?:make it|set it to|change it to) night\b|\bmake it midnight\b/],
  ["set_noon", /\b(?:make it|set it to) noon\b/],
  ["set_sunset", /\b(?:make it|set it to) sunset\b/],
  ["weather_clear", /\b(?:clear (?:the )?weather|stop (?:the )?rain|make it sunny)\b/],
  ["weather_rain", /\b(?:make it rain|start raining|bring (?:the )?rain)\b/],
  ["weather_thunder", /\b(?:make (?:a )?storm|start (?:a )?thunderstorm)\b/],
  ["mode_creative", /\b(?:put|switch|change) me (?:in|to) creative\b|\bmake me creative\b/],
  ["mode_survival", /\b(?:put|switch|change) me (?:in|to) survival\b|\bmake me survival\b/],
  ["mode_adventure", /\b(?:put|switch|change) me (?:in|to) adventure\b/],
  ["difficulty_peaceful", /\b(?:set|change) (?:the )?difficulty to peaceful\b/],
  ["difficulty_easy", /\b(?:set|change) (?:the )?difficulty to easy\b/],
  ["difficulty_normal", /\b(?:set|change) (?:the )?difficulty to normal\b/],
  ["difficulty_hard", /\b(?:set|change) (?:the )?difficulty to hard\b/],
  ["keep_inventory_on", /\b(?:turn|switch) on keep inventory\b|\bkeep inventory on\b/],
  ["keep_inventory_off", /\b(?:turn|switch) off keep inventory\b|\bkeep inventory off\b/]
];
const ITEM_ALIASES={diamonds:"diamond",diamond:"diamond","diamond ore":"diamond_ore",emeralds:"emerald",gold:"gold_ingot",iron:"iron_ingot",netherite:"netherite_ingot",wood:"oak_planks",planks:"oak_planks",arrows:"arrow",xp:"experience_bottle"};
const STRUCTURES=[["ancient city","ancient_city"],["woodland mansion","mansion"],["pillager outpost","pillager_outpost"],["ocean monument","monument"],["buried treasure","buried_treasure"],["shipwreck","shipwreck"],["stronghold","stronghold"],["village","village"],["trial chambers","trial_chambers"],["trial chamber","trial_chambers"],["desert temple","temple"],["jungle temple","temple"],["nether fortress","fortress"],["bastion","bastion_remnant"],["mineshaft","mineshaft"],["ruined portal","ruined_portal"],["igloo","igloo"],["witch hut","swamp_hut"]];

function resolveItem(name){
  const cleaned=name.trim().toLowerCase().replace(/\s+/g," ");
  const alias=ITEM_ALIASES[cleaned]||cleaned;
  const id=alias.includes(":")?alias:"minecraft:"+alias.replace(/[ -]+/g,"_");
  try{return ItemTypes.get(id)?.id||null;}catch{return null;}
}
function detectItem(text){
  const patterns=[/\b(?:(?:could|can|would) you )?(?:please )?(?:give|bring|get|spawn) me (?:a stack of |some |a |an |one )?(?:about )?(\d{1,4}\s+)?([a-z][a-z0-9 _:-]{0,50}?)(?: please)?$/,/\b(?:i need|i want|i would like|i'd like|can i have) (?:a stack of |some |a |an )?(\d{1,4}\s+)?([a-z][a-z0-9 _:-]{0,50}?)(?: please)?$/];
  let m=null;for(const p of patterns){m=text.match(p);if(m)break;}if(!m)return null;
  const itemId=resolveItem(m[2].trim().replace(/\s+/g," "));if(!itemId)return null;
  return{type:"action",action:"give_item",itemId,count:/\ba stack of\b/.test(text)?64:Math.max(1,Math.min(64,Number((m[1]||"1").trim())||1))};
}
function detectStructure(text){
  if(!/\b(find|locate|where is|take me to|show me)\b/.test(text))return null;
  for(const [phrase,id] of STRUCTURES)if(text.includes(phrase))return{type:"action",action:"locate_structure",structure:id,structureName:phrase};
  return null;
}
function detectSingle(text){
  const item=detectItem(text);if(item)return item;
  const structure=detectStructure(text);if(structure)return structure;
  for(const [action,pattern] of FIXED)if(pattern.test(text))return{type:"action",action};
  if(/\b(troll|prank|surprise me|mess with me|trick me)\b/.test(text))return{type:"action",action:"harmless_prank"};
  return null;
}
export function detectIntent(message){
  const raw=String(message||"").trim();
  const explicit=raw.match(/^(?:please\\s+)?(?:run|execute|use)\\s+(?:the\\s+)?(?:minecraft\\s+)?command\\s*:?\\s*(.+)$/i)||raw.match(/^\\/(.+)$/);
  if(explicit)return{type:"action",action:"minecraft_command",command:explicit[1].trim(),parsed:parseLanguage(raw)};
  const parsed=parseLanguage(message),text=parsed.text;
  const parts=text.split(/\s+(?:and then|then|and)\s+/).filter(Boolean);
  const actions=[];
  for(const part of parts){
    const found=detectSingle(part);
    if(found&&!actions.some(x=>x.action===found.action&&x.itemId===found.itemId&&x.structure===found.structure))actions.push(found);
  }
  if(actions.length>1)return{type:"action_plan",actions,parsed};
  if(actions.length===1)return{...actions[0],parsed};
  for(const type of ["greeting","thanks","goodbye","help"])if(parsed[type])return{type,parsed};
  if(parsed.isQuestion)return{type:"question",parsed};
  if(parsed.addressed)return{type:"address",parsed};
  return{type:"conversation",parsed};
}
