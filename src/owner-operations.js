import {storeProspect,advanceProspect} from './sales-pipeline.js';
import {createProject,transitionDelivery} from './project-delivery.js';
import {enqueueProposal,reviewProposal} from './assistant-proposal-store.js';
import {recordSimulation} from './financial-ledger.js';
import {WORKSPACE_SCRIPT} from './owner-workspace.js';
const hdr={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const json=(x,status=200)=>Response.json(x,{status,headers:hdr});
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const quote=/^SSZA-Q-TEST-[A-Z0-9-]{8,64}$/,invoice=/^SSZA-I-TEST-[A-Z0-9-]{8,64}$/;
async function bounded(req){
 if(req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw TypeError('Invalid MIME');
 const reader=req.body?.getReader();if(!reader)throw TypeError('Missing body');const parts=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2048){await reader.cancel();throw TypeError('Too large')}parts.push(value)}
 try{return JSON.parse(await new Blob(parts).text())}catch{throw TypeError('Invalid JSON')}
}
export function createOwnerOperations(authenticate){
 return async(req,env)=>{
 const u=new URL(req.url),script=u.pathname==='/api/admin/workspace.js';
 if(!script&&u.pathname!=='/api/admin/owner-operations')return json({error:'Not found'},404);
 if(env.PORTAL_MODE!=='synthetic_staging'||env.PORTAL_ENABLED!=='true'||env.ADMIN_ENABLED!=='true'||env.ENQUIRIES_ENABLED!=='false'||env.QUOTATION_WORKFLOW_ENABLED!=='true'||env.OWNER_WORKSPACE_ENABLED!=='true')return json({error:'Not found'},404);
 if(!env.ADMIN_ORIGIN||u.origin!==env.ADMIN_ORIGIN||typeof authenticate!=='function')return json({error:'Forbidden'},403);
 if(!['GET','POST'].includes(req.method)||(script&&req.method!=='GET'))return json({error:'Method not allowed'},405);
 if(req.method==='POST'&&req.headers.get('Origin')!==env.ADMIN_ORIGIN)return json({error:'Forbidden'},403);
 try{
 const id=await authenticate(req,env);if(typeof id?.subject!=='string'||!id.subject||id.subject.length>128)return json({error:'Forbidden'},403);
 if(script)return new Response(WORKSPACE_SCRIPT,{headers:{...hdr,'Content-Type':'application/javascript; charset=utf-8'}});
 const db=env.DB;if(!db)return json({error:'Unavailable'},503);
 const now=new Date().toISOString(),expiry=new Date(Date.parse(now)+7*86400000).toISOString();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id.subject)));
 const actor='DEMO-'+Array.from(digest.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
 const list=async sql=>(await db.prepare(sql).bind(now).all()).results;
 if(req.method==='GET'){
 const [invoices,prospects,projects,tasks,proposals]=await Promise.all([
 list("SELECT reference,amount_cents,simulated_balance_cents,simulated_status FROM invoice_simulation_balances WHERE reference GLOB 'SSZA-I-TEST-*' AND expires_at>? ORDER BY reference LIMIT 50"),
 list("SELECT reference,score,status,version FROM sales_prospect_simulations WHERE reference GLOB 'DEMO-*' AND expires_at>? ORDER BY created_at DESC LIMIT 50"),
 list("SELECT reference,service_id,status,version FROM project_simulations WHERE reference GLOB 'DEMO-P-*' AND expires_at>? ORDER BY created_at DESC LIMIT 50"),
 list("SELECT t.reference,t.project_reference,t.milestone,t.status,t.version FROM project_task_simulations t JOIN project_simulations p ON p.reference=t.project_reference WHERE p.expires_at>? AND p.reference IN (SELECT reference FROM project_simulations WHERE reference GLOB 'DEMO-P-*' ORDER BY created_at DESC LIMIT 50) ORDER BY t.due_at"),
 list("SELECT reference,role,status,version FROM assistant_proposals WHERE synthetic=1 AND execution_allowed=0 AND expires_at>? ORDER BY created_at DESC LIMIT 50")]);
 return json({synthetic:true,executionAllowed:false,invoices,prospects,projects:projects.map(p=>({...p,tasks:tasks.filter(t=>t.project_reference===p.reference)})),proposals});
 }
 const x=await bounded(req);
 const transition=(fn,input)=>fn(db,{...input,actor,now}).then(r=>json(r,r.updated?200:409));
 if(x?.action==='prospect'&&exact(x,['action','serviceId']))return json(await storeProspect(db,{id:'DEMO-'+crypto.randomUUID().toUpperCase(),synthetic:true,sector:'other',source:'manual_demo',serviceId:x.serviceId,budgetBand:'unknown',needConfirmed:false,timing:'unknown',evidenceReviewed:false},actor,now),201);
 if(x?.action==='advance_prospect'&&exact(x,['action','reference','from','to','version']))return await transition(advanceProspect,{reference:x.reference,from:x.from,to:x.to,version:x.version});
 if(x?.action==='project'&&exact(x,['action','serviceId']))return json(await createProject(db,{serviceId:x.serviceId,actor,now}),201);
 if(x?.action==='delivery'&&exact(x,['action','kind','reference','from','to','version']))return await transition(transitionDelivery,{kind:x.kind,reference:x.reference,from:x.from,to:x.to,version:x.version});
 if(x?.action==='proposal'&&exact(x,['action']))return json(await enqueueProposal(db,{role:'sales',input:{serviceId:'automation',budgetBand:'unknown',timeline:'unknown',scopeClear:false},actor,now}),201);
 if(x?.action==='review_proposal'&&exact(x,['action','reference','from','to','version']))return await transition(reviewProposal,{reference:x.reference,from:x.from,to:x.to,version:x.version});
 if(x?.action==='invoice'&&exact(x,['action','reference'])&&typeof x.reference==='string'&&quote.test(x.reference)){
 const ref=x.reference.replace('SSZA-Q-TEST-','SSZA-I-TEST-');
 // Atomic guarded insert; the owner's explicit simulation is not real customer acceptance.
 await db.prepare("INSERT INTO invoice_simulations(reference,quote_reference,amount_cents,issued_at,expires_at) SELECT ?,reference,once_cents,?,? FROM quote_drafts WHERE reference=? AND status='approved_internal' AND expires_at>? AND once_cents>0 ON CONFLICT(quote_reference) DO NOTHING").bind(ref,now,expiry,x.reference,now).run();
 const row=await db.prepare('SELECT reference,quote_reference,amount_cents FROM invoice_simulations WHERE reference=? AND quote_reference=? AND expires_at>?').bind(ref,x.reference,now).first();
 return row?json({...row,synthetic:true,payable:false}):json({error:'Approved nonzero active quote required'},409);
 }
 if(x?.action==='pay'&&exact(x,['action','reference'])&&typeof x.reference==='string'&&invoice.test(x.reference)){
 const row=await db.prepare('SELECT simulated_balance_cents FROM invoice_simulation_balances WHERE reference=? AND expires_at>?').bind(x.reference,now).first();
 if(!row||row.simulated_balance_cents<=0)return json({error:'No outstanding simulation'},409);
 const result=await recordSimulation(db,{reference:x.reference,eventReference:'SSZA-P-TEST-'+crypto.randomUUID().toUpperCase(),amountCents:row.simulated_balance_cents,now});
 return json({...result,synthetic:true,payable:false});
 }
 return json({error:'Invalid action'},400);
 }catch(e){return json({error:e instanceof TypeError?'Invalid request':'Unavailable'},e instanceof TypeError?400:503)}
 };
}
