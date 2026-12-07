export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const clean=(s,n=240)=>String(s??"").replace(/§[0-9a-fk-or]/gi,"").trim().slice(0,n);
export const normalize=s=>clean(s,500).toLowerCase().replace(/[’]/g,"").replace(/[^a-z0-9\s!?]/g," ").replace(/\s+/g," ").trim();
export const any=(s,a)=>a.some(x=>s.includes(x));
export const parseJSON=(s,f=null)=>{try{return JSON.parse(s);}catch{return f;}};
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);