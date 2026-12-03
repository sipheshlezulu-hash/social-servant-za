import {scoreProspect} from './sales-marketing.js';
const pattern=/^DEMO-[A-Z0-9-]{1,40}$/;
const next={identified:['qualified','lost'],qualified:['proposal_ready','lost'],proposal_ready:['won_simulated','lost']};
const statuses=['identified','qualified','proposal_ready','won_simulated','lost'];
const demo=x=>{if(typeof x!=='string'||!pattern.test(x))throw new TypeError('Synthetic ID required')};
export async function storeProspect(db,input,actor,now=new Date().toISOString()){
 demo(actor);const p=scoreProspect(input),created=new Date(now).toISOString(),expires=new Date(Date.parse(created)+7*86400000).toISOString();
 await db.prepare('INSERT INTO sales_prospect_simulations(reference,score,snapshot_json,actor,created_at,updated_at,expires_at) VALUES(?,?,?,?,?,?,?)').bind(p.id,p.score,JSON.stringify(p),actor,created,created,expires).run();
 return {reference:p.id,status:'identified',version:0,synthetic:true,outreachAllowed:false};
}
export async function advanceProspect(db,{reference,from,to,version,actor,now=new Date().toISOString()}){
 demo(reference);demo(actor);
 if(!Object.hasOwn(next,from)||!next[from].includes(to)||!Number.isSafeInteger(version)||version<0)throw new TypeError('Invalid transition');
 const t=new Date(now).toISOString();
 const row=await db.prepare('UPDATE sales_prospect_simulations SET status=?,version=version+1,actor=?,updated_at=? WHERE reference=? AND status=? AND version=? AND expires_at>? RETURNING status,version').bind(to,actor,t,reference,from,version,t).first();
 return row?{updated:true,...row,synthetic:true,outreachAllowed:false}:{updated:false};
}
export async function pipelineSummary(db,now=new Date().toISOString()){
 const result=await db.prepare('SELECT status,COUNT(*) AS count FROM sales_prospect_simulations WHERE expires_at>? GROUP BY status').bind(new Date(now).toISOString()).all();
 const counts=Object.fromEntries(statuses.map(s=>[s,0]));for(const r of result.results)if(statuses.includes(r.status))counts[r.status]=Number(r.count);
 return {synthetic:true,counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
