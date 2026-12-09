import {activeLaws} from "./lawBook.js";
const TRUST={give_item:0,locate_structure:0,harmless_prank:0,give_food:0,give_torches:0,give_building_blocks:0,heal_self:0,speed_boost:0,jump_boost:0,night_vision:0,water_breathing:0,slow_falling:0,fire_resistance:0,give_lanterns:0,give_arrows:0,give_cooked_food:0,set_morning:0,set_midnight:0,set_day:0,set_night:0,set_noon:0,set_sunset:0,weather_clear:0,weather_rain:0,weather_thunder:20,world_fog:0,mode_creative:0,mode_survival:0,mode_adventure:0,difficulty_peaceful:0,difficulty_easy:0,difficulty_normal:0,difficulty_hard:20,keep_inventory_on:0,keep_inventory_off:0,run_safe_command:0};
export function judge(action,profile){
  if(!(action in TRUST))return{allowed:false,reason:"I have not learned how to do that yet."};
  if(profile.trust<TRUST[action])return{allowed:false,reason:"Not yet. Our relationship has to earn that change."};
  if(action==="weather_thunder"&&activeLaws().some(l=>/storm/i.test(l.text)))return{allowed:false,reason:"A law of this world currently prevents storms."};
  return{allowed:true,reason:"Permitted."};
}
