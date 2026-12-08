import {parseLanguage} from "./language.js";

const ACTIONS = [
  ["give_diamonds", ["give me diamonds","give me a diamond","give diamonds","i want diamonds","can i have diamonds","get me diamonds","bring me diamonds","i need diamonds","give me diamond"]],
  ["give_food", ["give me food","give me bread","can i have food","im hungry","i am hungry","could i have bread","feed me"]],
  ["heal_self", ["heal me","i need healing","restore my health","give me health"]],
  ["set_day", ["make it day","set the time to day","turn it to daytime","bring the sun up","make it morning","set time day","time day"]],
  ["set_night", ["make it night","set the time to night","turn it nighttime","make it midnight","set time night","time night"]],
  ["set_noon", ["make it noon","set time noon","time noon"]],
  ["set_sunset", ["make it sunset","set time sunset","time sunset"]],
  ["weather_clear", ["clear the weather","stop the rain","make it sunny","clear the sky","weather clear"]],
  ["weather_rain", ["make it rain","start raining","bring rain","weather rain"]],
  ["weather_thunder", ["make it storm","start a thunderstorm","bring a storm","weather thunder"]],
  ["world_fog", ["bring back the fog","turn on the fog","make it foggy"]],
  ["mode_creative", ["put me in creative","change my gamemode to creative","switch me to creative","gamemode creative","make me creative"]],
  ["mode_survival", ["put me in survival","change my gamemode to survival","switch me to survival","gamemode survival","make me survival"]],
  ["mode_adventure", ["put me in adventure","change my gamemode to adventure","switch me to adventure","gamemode adventure"]],
  ["difficulty_peaceful", ["set difficulty peaceful","make difficulty peaceful","difficulty peaceful"]],
  ["difficulty_easy", ["set difficulty easy","make difficulty easy","difficulty easy"]],
  ["difficulty_normal", ["set difficulty normal","make difficulty normal","difficulty normal"]],
  ["difficulty_hard", ["set difficulty hard","make difficulty hard","difficulty hard"]],
  ["keep_inventory_on", ["turn keep inventory on","enable keep inventory","keep inventory on"]],
  ["keep_inventory_off", ["turn keep inventory off","disable keep inventory","keep inventory off"]],
  ["give_torches", ["give me torches","i need torches","get me torches"]],
  ["give_building_blocks", ["give me building blocks","i need building blocks","give me stone","give me oak planks"]],
  ["speed_boost", ["make me faster","give me speed","speed me up"]],
  ["jump_boost", ["let me jump higher","give me jump boost","make me jump higher"]]
];

export function detectIntent(message) {
  const parsed = parseLanguage(message);
  const text = parsed.text;
  for (const [action, phrases] of ACTIONS) {
    if (phrases.some(phrase => text.includes(phrase))) return {type:"action",action,parsed};
  }
  const itemMatch = text.match(/^(?:please )?(?:give|bring|get) me (?:some )?(diamonds?|diamond ore)(?: please)?$/);
  if (itemMatch) return {type:"action",action:"give_diamonds",parsed};
  for (const type of ["greeting","thanks","goodbye","help"]) {
    if (parsed[type]) return {type,parsed};
  }
  if (parsed.isQuestion) return {type:"question",parsed};
  if (parsed.addressed) return {type:"address",parsed};
  return {type:"conversation",parsed};
}
