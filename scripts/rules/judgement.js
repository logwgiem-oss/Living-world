import {CONFIG} from "../config.js";
import {activeLaws} from "./lawBook.js";
const TRUST={
  give_food:25,give_torches:25,give_building_blocks:25,heal_self:30,speed_boost:35,jump_boost:35,
  set_day:40,set_night:40,weather_clear:35,weather_rain:35,weather_thunder:60,world_fog:0,
  mode_creative:75,mode_survival:30,mode_adventure:50,difficulty_peaceful:80,difficulty_easy:60,
  difficulty_normal:60,difficulty_hard:85,keep_inventory_on:75,keep_inventory_off:75
};
export function judge(action,profile) {
  if (!(action in TRUST)) return {allowed:false,reason:"I do not know how to do that yet."};
  if (profile.trust < TRUST[action]) return {allowed:false,reason:"I do not trust you enough to grant that request yet."};
  if (action==="weather_thunder" && activeLaws().some(l=>/storm/i.test(l.text))) return {allowed:false,reason:"A world law currently prevents storms."};
  return {allowed:true,reason:"Permitted."};
}
