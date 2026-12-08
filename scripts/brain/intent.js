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
  ["mode_adventure", /\b(?:put|switch|change) me (?:in|to) adventure\b/]
];

const ITEM_ALIASES = {
  diamonds:"diamond", diamond:"diamond", "diamond ore":"diamond_ore",
  "emeralds":"emerald", "gold":"gold_ingot", "iron":"iron_ingot",
  "netherite":"netherite_ingot", "wood":"oak_planks", "planks":"oak_planks",
  "arrows":"arrow", " xp":"experience_bottle"
};
const STRUCTURES = [
  ["ancient city","ancient_city"],["woodland mansion","mansion"],["pillager outpost","pillager_outpost"],
  ["ocean monument","monument"],["buried treasure","buried_treasure"],["shipwreck","shipwreck"],
  ["stronghold","stronghold"],["village","village"],["trial chambers","trial_chambers"],
  ["trial chamber","trial_chambers"],["desert temple","temple"],["jungle temple","temple"],
  ["nether fortress","fortress"],["bastion","bastion_remnant"],["mineshaft","mineshaft"],
  ["ruined portal","ruined_portal"],["igloo","igloo"],["witch hut","swamp_hut"]
];

function detectItem(text) {
  const m=text.match(/\b(?:(?:could|can|would) you )?(?:please )?(?:give|bring|get|find|spawn|make) me (?:a stack of |some |a |an |one )?(?:about )?(\d{1,4}\s+)?([a-z][a-z0-9 _-]{1,40}?)(?: please)?$/)
    || text.match(/\b(?:i need|i want|i would like|i'd like|can i have) (?:some |a |an )?(\d{1,4}\s+)?([a-z][a-z0-9 _-]{1,40}?)(?: please)?$/);
  if(!m)return null;
  let name=m[2].trim().replace(/\s+/g," ");
  if(["food","help","healing","health","something"].includes(name))return null;
  name=ITEM_ALIASES[name]||name;
  const id=name.includes(":")?name:"minecraft:"+name.toLowerCase().replace(/[ -]+/g,"_");
  if(!/^[a-z0-9_]+:[a-z0-9_]+$/.test(id))return null;
  return {type:"action",action:"give_item",itemId:id,count:Math.max(1,Math.min(64,Number((m[1]||"1").trim())||1))};
}

function detectStructure(text) {
  if(!/\b(find|locate|where is|take me to|show me)\b/.test(text))return null;
  for(const [phrase,id] of STRUCTURES) if(text.includes(phrase))return {type:"action",action:"locate_structure",structure:id,structureName:phrase};
  const m=text.match(/\b(?:find|locate) (?:the )?([a-z ]{3,30})\b/);
  if(m)return {type:"action",action:"locate_structure",structure:m[1].trim().replace(/\s+/g,"_"),structureName:m[1].trim()};
  return null;
}

export function detectIntent(message) {
  const parsed=parseLanguage(message),text=parsed.text;
  const item=detectItem(text); if(item)return {...item,parsed};
  const structure=detectStructure(text); if(structure)return {...structure,parsed};
  for(const [action,pattern] of FIXED) if(pattern.test(text))return {type:"action",action,parsed};
  if(/\b(troll|prank|surprise me|mess with me|trick me)\b/.test(text))return {type:"action",action:"harmless_prank",parsed};
  for(const type of ["greeting","thanks","goodbye","help"])if(parsed[type])return {type,parsed};
  if(parsed.isQuestion)return {type:"question",parsed};
  if(parsed.addressed)return {type:"address",parsed};
  return {type:"conversation",parsed};
}
