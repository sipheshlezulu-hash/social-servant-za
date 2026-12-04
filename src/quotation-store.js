import {createDraft} from './quotations.js';
const allowed={draft:['in_review','rejected'],in_review:['approved_internal','rejected']};
function validateActor(actor){if(typeof actor!=='string'||actor.length<1||actor.length>128)throw new TypeError('Invalid actor');}
function iso(now){return new Date(now).toISOString();}
// Internal staging-only module. Actor must eventually come from verified admin identity, never client input.
export async function storeDraft(db,items,{actor,now=new Date().toISOString(),synthetic=false}={}){
 validateActor(actor);
 if(typeof synthetic!=='boolean')throw new TypeError('Invalid synthetic flag');
 const created=iso(now),expiry=new Date(Date.parse(created)+(synthetic?7:90)*86400000).toISOString();
 const reference=(synthetic?'SSZA-Q-TEST-':'SSZA-Q-')+crypto.randomUUID().toUpperCase();
 const draft=createDraft(items,{reference,issuedAt:created});
 await db.prepare('INSERT INTO quote_drafts(reference,created_at,catalogue_version,currency,snapshot_json,once_cents,monthly_cents,actor,updated_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(reference,created,draft.catalogueVersion,draft.currency,JSON.stringify(draft),draft.once,draft.monthly,actor,created,expiry).run();
 return {reference,status:'draft',version:0,sendable:false};
}
export async function transitionQuote(db,{reference,from,to,version,actor,now=new Date().toISOString()}){
 validateActor(actor);
 if(typeof reference!=='string'||!/^SSZA-Q-[A-Z0-9-]{8,64}$/.test(reference)||!Object.hasOwn(allowed,from)||!allowed[from].includes(to)||!Number.isInteger(version)||version<0)throw new TypeError('Invalid quote transition');
 const time=iso(now);
 const row=await db.prepare('UPDATE quote_drafts SET status=?,version=version+1,actor=?,updated_at=? WHERE reference=? AND status=? AND version=? AND expires_at>? RETURNING status,version').bind(to,actor,time,reference,from,version,time).first();
 return row?{updated:true,...row,sendable:false}:{updated:false};
}
