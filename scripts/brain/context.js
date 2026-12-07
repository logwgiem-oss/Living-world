const sessions=new Map();
export function contextFor(id){if(!sessions.has(id))sessions.set(id,{messages:[],lastReply:-99999,pending:null,lastTopic:null});return sessions.get(id);}
export function addContext(id,role,text,tick){const c=contextFor(id);c.messages.push({role,text:String(text).slice(0,180),tick});c.messages=c.messages.slice(-12);}