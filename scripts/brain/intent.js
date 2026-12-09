import {ItemTypes} from "@minecraft/server";
import {parseLanguage} from "./language.js";

const FIXED = [
  ["give_food", /\b(?:feed me|i(?:'m| am) hungry|give me food|bring me food)\b/],
  ["heal_self", /\b(?:heal me|restore my health|i need healing)\b/],
  ["set_day", /\b(?:make it|set it to|change it to) day(?:time)?\b|\bbring (?:the )?sun up\b/],
  ["set_night", /\b(?:make it|set it to|change it to) night\b|\bmake it midnight\b|^night$/],
  ["set_noon", /\b(?:make it|set it to) noon\b/],
  ["set_sunset", /\b(?:make it|set it to) sunset\b/],
  ["weather_clear", /\b(?:clear (?:the )?weather|stop (?:the )?rain|make it sunny)\b/],
  ["weather_rain", /\b(?:make it rain|start raining|bring (?:the )?rain)\b|^rain$/],
  ["weather_thunder", /\b(?:make (?:a )?storm|start (?:a )?thunderstorm|make it thunder|bring the thunder)\b|^thunder(?:storm)?$/],
  ["night_vision", /\b(?:give me night vision|let me see in the dark|make me see in darkness)\b/],
  ["water_breathing", /\b(?:give me water breathing|let me breathe underwater)\b/],
  ["slow_falling", /\b(?:give me slow falling|make me fall slowly|help me glide down)\b/],
  ["fire_resistance", /\b(?:give me fire resistance|protect me from fire|make me lava proof)\b/],
  ["give_lanterns", /\b(?:give me lanterns|bring me lanterns)\b/],
  ["give_arrows", /\b(?:give me arrows|bring me arrows)\b/],
  ["give_cooked_food", /\b(?:give me cooked food|bring me cooked beef|give me steak)\b/],
  ["set_morning", /\b(?:make it sunrise|set it to sunrise|bring on sunrise)\b/],
  ["set_midnight", /\b(?:make it midnight|set it to midnight|bring on midnight)\b/],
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
  const patterns=[/\b(?:(?:could|can|would) you )?(?:please )?(?:give|bring|get|spawn|drop|fetch) me (?:a stack of |some |a |an |one )?(?:about )?(\d{1,4}\s+)?([a-z][a-z0-9 _:-]{0,50}?)(?: please)?$/,/\b(?:i need|i want|i would like|i'd like|can i have|could i have|i could use|im after|i'm after) (?:a stack of |some |a |an )?(\d{1,4}\s+)?([a-z][a-z0-9 _:-]{0,50}?)(?: please)?$/];
  let m=null;for(const p of patterns){m=text.match(p);if(m)break;}if(!m)return null;
  const itemId=resolveItem(m[2].trim().replace(/\s+/g," "));if(!itemId)return null;
  return{type:"action",action:"give_item",itemId,count:/\ba stack of\b/.test(text)?64:Math.max(1,Math.min(64,Number((m[1]||"1").trim())||1))};
}
function detectStructure(text){
  if(!/\b(find|locate|where is|take me to|show me)\b/.test(text))return null;
  for(const [phrase,id] of STRUCTURES)if(text.includes(phrase))return{type:"action",action:"locate_structure",structure:id,structureName:phrase};
  return null;
}

function detectParaphrase(text){
 const rules=[
  ["set_night", /\\b(?:make it nighttime|make it night time|i want nighttime|can we have night|bring in darkness|let it get dark|turn it to night|night please)\\b/],
  ["set_day", /\\b(?:make it morning|bring on the morning|can we have daylight|i want it daytime|turn it to daytime|let there be daylight|daytime please)\\b/],
  ["weather_clear", /\\b(?:i want clear skies|can the rain stop|im tired of this rain|i'm tired of this rain|give me sunshine|no more rain|make the storm go away)\\b/],
  ["weather_rain", /\\b(?:could do with some rain|we need a bit of rain|make the weather miserable|let the heavens open|rain would be nice)\\b/],
  ["weather_thunder", /\\b(?:make it stormy|bring on a thunderstorm|i want a lightning storm|make the weather wild)\\b/],
  ["heal_self", /\\b(?:im dying|i'm dying|im about to die|i'm about to die|give me my health back|fix me up|i need a top up)\\b/],
  ["give_food", /\\b(?:im starving|i'm starving|i could eat|im out of food|i'm out of food|my hunger is low|i need something to eat)\\b/],
  ["mode_creative", /\\b(?:let me have creative|i need creative|can i build freely|take the limits off building|put me in build mode)\\b/],
  ["mode_survival", /\\b(?:put me back in survival|i want survival back|make it challenging again|enough creative)\\b/],
  ["keep_inventory_on", /\\b(?:dont drop my stuff|don't drop my stuff|i want my items after death|stop me losing my items)\\b/],
  ["keep_inventory_off", /\\b(?:let me lose my stuff on death|turn keep inventory off|i want normal inventory rules)\\b/],
  ["set_night",/\b(?:its getting dark|it's getting dark|the sun is going down|sunset time|make things darker|bring on the night|skip to night|night has fallen|i want it to be dark)\b/],
  ["set_day",/\b(?:im sick of the dark|i'm sick of the dark|bring back daylight|skip to morning|make it brighter outside|let the sun out|i want daylight)\b/],
  ["weather_clear",/\b(?:im fed up with rain|i'm fed up with rain|the rain is annoying|give us blue skies|i want it dry|make the clouds go away)\b/],
  ["weather_rain",/\b(?:the crops need water|we need a shower|bring some showers|let it pour|i want rainy weather)\b/],
  ["weather_thunder",/\b(?:make the sky rumble|bring the thunder|give us a proper storm|i want lightning)\b/],
  ["heal_self",/\b(?:sort my health out|patch me up|help me recover|im nearly dead|i'm nearly dead|im hurt|i'm hurt|top my health up)\b/],
  ["give_food",/\b(?:sort me out with food|i need a snack|im running on empty|i'm running on empty|fill my hunger|got anything to eat)\b/],
  ["mode_creative",/\b(?:let me build without limits|i want unlimited building|give me flying mode|i need to fly|switch me to building mode)\b/],
  ["mode_survival",/\b(?:put the challenge back|back to normal mode|lets play properly|let's play properly|turn the challenge back on)\b/],
  ["keep_inventory_on",/\b(?:dont make me lose my inventory|don't make me lose my inventory|save my stuff on death|keep my belongings safe)\b/]
 ];
 for(const [action,pattern] of rules)if(pattern.test(text))return{type:"action",action};
 return null;
}

function detectSingle(text){
  const command=text.match(/^(?:please )?(?:run|execute) (?:the )?(?:minecraft )?command\s*:?\s*(.+)$/i);
  if(command)return{type:"action",action:"run_safe_command",command:command[1].trim()};
  const paraphrase=detectParaphrase(text);if(paraphrase)return paraphrase;
  const item=detectItem(text);if(item)return item;
  const structure=detectStructure(text);if(structure)return structure;
  for(const [action,pattern] of FIXED)if(pattern.test(text))return{type:"action",action};
  if(/\b(troll|prank|surprise me|mess with me|trick me)\b/.test(text))return{type:"action",action:"harmless_prank"};
  return null;
}
export function detectIntent(message){
  const parsed=parseLanguage(message),text=parsed.text;
  const parts=text.split(/\s+(?:and then|then|and|also|plus)\s+|,\s*/).filter(Boolean);
  const actions=[];
  for(const part of parts){
    const found=detectSingle(part);
    if(found&&!actions.some(x=>x.action===found.action&&x.itemId===found.itemId&&x.structure===found.structure&&x.command===found.command))actions.push(found);
  }
  if(actions.length>1)return{type:"action_plan",actions,parsed};
  if(actions.length===1)return{...actions[0],parsed};
  for(const type of ["greeting","thanks","goodbye","help"])if(parsed[type])return{type,parsed};
  if(parsed.isQuestion)return{type:"question",parsed};
  if(parsed.addressed)return{type:"address",parsed};
  return{type:"conversation",parsed};
}
