import {world} from "@minecraft/server";

const DEFAULTS={evilLevel:"nightmare",enableCreativeIntrusions:true,returnCreative:true};
export function getLivingWorldSettings(){
  try{
    const values=typeof world.getPackSettings==="function"?world.getPackSettings():{};
    const evilLevel=["calm","unsettling","nightmare","pure_evil"].includes(values["livingworld:evil_level"])?values["livingworld:evil_level"]:DEFAULTS.evilLevel;
    const enableCreativeIntrusions=typeof values["livingworld:enable_creative_intrusions"]==="boolean"?values["livingworld:enable_creative_intrusions"]:DEFAULTS.enableCreativeIntrusions;
    const returnCreative=typeof values["livingworld:return_creative"]==="boolean"?values["livingworld:return_creative"]:DEFAULTS.returnCreative;
    return {evilLevel,enableCreativeIntrusions,returnCreative};
  }catch{
    return {...DEFAULTS};
  }
}
export function getEvilTuning(){
  const level=getLivingWorldSettings().evilLevel;
  return ({
    calm:{eventChance:0.12,intrusionChance:0.08,minTier:0,huntChance:0},
    unsettling:{eventChance:0.22,intrusionChance:0.25,minTier:1,huntChance:0},
    nightmare:{eventChance:0.36,intrusionChance:0.65,minTier:2,huntChance:0.25},
    pure_evil:{eventChance:0.48,intrusionChance:0.85,minTier:3,huntChance:0.55}
  })[level];
}
