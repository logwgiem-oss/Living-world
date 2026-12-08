import {readData,writeData} from "../core/storage.js";
import {loadProfile,saveProfile,remember} from "../memory/playerMemory.js";
import {tellPlayer} from "../communication/messenger.js";
const KEY="livingworld:quests";
export const getQuests=()=>readData(KEY,[]);
export function createQuest(title,description="A task for the world.",details={}){
  const q=getQuests(),item={id:"quest_"+Date.now()+"_"+Math.floor(Math.random()*9999),title:String(title).slice(0,100),description:String(description).slice(0,220),status:"active",createdAt:Date.now(),...details};
  q.push(item);writeData(KEY,q.slice(-60));return item;
}
export function completeQuest(id){
  const q=getQuests(),x=q.find(v=>v.id===id&&v.status==="active");
  if(!x)return false;x.status="completed";x.completedAt=Date.now();writeData(KEY,q);return true;
}
const choose=a=>a[Math.floor(Math.random()*a.length)];
export function createWorldQuest(player){
  const p=loadProfile(player);
  if(p.worldQuest?.status==="active")return null;
  if(Date.now()-(p.lastQuestAt||0)<600000)return null;
  const a=p.activity||{};
  const goals=[
    {kind:"place",target:8,base:a.blocksPlaced||0,subject:"place",object:"blocks",title:"Leave a mark",description:"Place 8 blocks somewhere in the world."},
    {kind:"break",target:10,base:a.blocksBroken||0,subject:"break",object:"blocks",title:"Study the landscape",description:"Break 10 blocks as you explore."},
    {kind:"item",target:5,base:a.itemsUsed||0,subject:"use",object:"items",title:"Put your tools to work",description:"Use 5 items during your next expedition."}
  ];
  const g=choose(goals);
  const quest={id:"personal_"+player.id+"_"+Date.now(),title:g.title,description:g.description,status:"active",kind:g.kind,target:g.target,baseline:g.base,createdAt:Date.now(),playerId:player.id};
  p.worldQuest=quest;p.lastQuestAt=Date.now();saveProfile(player,p);
  const global=getQuests();global.push(quest);writeData(KEY,global.slice(-60));
  remember(player,p,"I created a quest: "+quest.title,"quest",3);
  tellPlayer(player,"I have devised a task for you: "+quest.title+". "+quest.description+" I will be watching your progress.");
  return quest;
}
export function updateWorldQuest(player){
  const p=loadProfile(player),q=p.worldQuest;
  if(!q||q.status!=="active")return false;
  const a=p.activity||{};
  const field=q.kind==="place"?"blocksPlaced":q.kind==="break"?"blocksBroken":"itemsUsed";
  const progress=Math.max(0,(a[field]||0)-(q.baseline||0));
  q.progress=progress;
  if(progress>=q.target){
    q.status="completed";q.completedAt=Date.now();p.completedQuests=(p.completedQuests||0)+1;
    saveProfile(player,p);completeQuest(q.id);
    remember(player,p,"Completed quest: "+q.title,"quest_complete",4);
    tellPlayer(player,"You completed my task, "+player.name+". Your actions changed the record of this world. I will remember this.");
    return true;
  }
  saveProfile(player,p);
  return false;
}
