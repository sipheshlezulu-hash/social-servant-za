// Internal synthetic review only; approval never permits execution.
import {propose} from './business-assistants.js';
const ref=/^SSZA-A-TEST-[A-Z0-9-]{8,64}$/;
const transitions={proposed:['in_review','rejected'],in_review:['approved_internal','rejected']};
const roles=new Set(['sales','quotation','finance','operations']);
function actorValid(actor){if(typeof actor!=='string'||!/^DEMO-[A-Z0-9-]{1,40}$/.test(actor))throw new TypeError('Synthetic actor required');}
export async function enqueueProposal(db,{role,input,actor,now=new Date().toISOString()}){
 actorValid(actor);
 const snapshot=propose(role,input),created=new Date(now).toISOString(),expiry=new Date(Date.parse(created)+7*86400000).toISOString(),reference='SSZA-A-TEST-'+crypto.randomUUID().toUpperCase();
 await db.prepare('INSERT INTO assistant_proposals(reference,role,snapshot_json,actor,created_at,updated_at,expires_at) VALUES(?,?,?,?,?,?,?)').bind(reference,role,JSON.stringify(snapshot),actor,created,created,expiry).run();
 return {reference,status:'proposed',version:0,executionAllowed:false,synthetic:true};
}
export async function reviewProposal(db,{reference,from,to,version,actor,now=new Date().toISOString()}){
 actorValid(actor);
 if(typeof reference!=='string'||!ref.test(reference)||!Object.hasOwn(transitions,from)||!transitions[from].includes(to)||!Number.isSafeInteger(version)||version<0)throw new TypeError('Invalid transition');
 const time=new Date(now).toISOString();
 const row=await db.prepare('UPDATE assistant_proposals SET status=?,version=version+1,actor=?,updated_at=? WHERE reference=? AND status=? AND version=? AND expires_at>? RETURNING status,version,execution_allowed').bind(to,actor,time,reference,from,version,time).first();
 return row?{updated:true,status:row.status,version:row.version,executionAllowed:false}:{updated:false};
}
export async function listProposals(db,{role=null,status='proposed',limit=25,now=new Date().toISOString()}={}){
 if(role!==null&&!roles.has(role)||!['proposed','in_review','approved_internal','rejected'].includes(status)||!Number.isSafeInteger(limit)||limit<1||limit>100)throw new TypeError('Invalid query');
 const result=await db.prepare('SELECT reference,role,status,version,created_at,execution_allowed FROM assistant_proposals WHERE expires_at>? AND status=?'+(role?' AND role=?':'')+' ORDER BY created_at DESC,reference DESC LIMIT ?').bind(new Date(now).toISOString(),status,...(role?[role]:[]),limit).all();
 return result.results;
}
