import {storeDraft,transitionQuote} from './quotation-store.js';
import {renderDocument} from './billing-documents.js';
const reference=/^SSZA-Q-TEST-[A-Z0-9-]{8,64}$/;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
const json=(v,status=200)=>Response.json(v,{status,headers});
const exact=(o,required,optional=[])=>o&&typeof o==='object'&&!Array.isArray(o)&&required.every(k=>Object.hasOwn(o,k))&&Object.keys(o).every(k=>required.includes(k)||optional.includes(k));
async function body(req){
 if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw new TypeError('Invalid content type');
 const reader=req.body?.getReader();if(!reader)throw new TypeError('Missing body');
 let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();throw new TypeError('Body too large')}chunks.push(value)}
 try{return JSON.parse(await new Blob(chunks).text())}catch{throw new TypeError('Invalid JSON')}
}
export function createQuotationWorkflow(authenticate){
 return async(req,env)=>{
  const url=new URL(req.url);
  if(url.pathname!=='/api/admin/quotation-workflow')return json({error:'Not found'},404);
  if(env.PORTAL_MODE!=='synthetic_staging'||env.PORTAL_ENABLED!=='true'||env.ADMIN_ENABLED!=='true'||env.ENQUIRIES_ENABLED!=='false'||env.QUOTATION_WORKFLOW_ENABLED!=='true')return json({error:'Not found'},404);
  if(!env.ADMIN_ORIGIN||url.origin!==env.ADMIN_ORIGIN||typeof authenticate!=='function')return json({error:'Forbidden'},403);
  if(!['GET','POST'].includes(req.method))return json({error:'Method not allowed'},405);
  if(req.method==='POST'&&req.headers.get('Origin')!==env.ADMIN_ORIGIN)return json({error:'Forbidden'},403);
  try{
   const identity=await authenticate(req,env);if(typeof identity?.subject!=='string'||!identity.subject||identity.subject.length>128)return json({error:'Forbidden'},403);
   if(!env.DB)return json({error:'Unavailable'},503);
   const now=new Date().toISOString();
   if(req.method==='GET'){
    const ref=url.searchParams.get('reference');
    if(ref!==null){
     if(!reference.test(ref))return json({error:'Invalid reference'},400);
     const row=await env.DB.prepare('SELECT snapshot_json FROM quote_drafts WHERE reference=? AND expires_at>?').bind(ref,now).first();
     if(!row)return json({error:'Not found'},404);
     return new Response(renderDocument(JSON.parse(row.snapshot_json)),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
    }
    const {results}=await env.DB.prepare("SELECT reference,status,version,once_cents,monthly_cents,expires_at FROM quote_drafts WHERE reference GLOB 'SSZA-Q-TEST-*' AND expires_at>? ORDER BY created_at DESC LIMIT 50").bind(now).all();
    return json({synthetic:true,sendable:false,quotes:results});
   }
   const data=await body(req);
   if(data?.action==='create'){
    if(!exact(data,['action','items'])||!Array.isArray(data.items)||!data.items.every(x=>exact(x,['id'],['quantity','subscription'])))return json({error:'Invalid draft'},400);
    return json(await storeDraft(env.DB,data.items,{actor:identity.subject,now,synthetic:true}),201);
   }
   if(data?.action==='transition'){
    if(!exact(data,['action','reference','from','to','version'])||typeof data.reference!=='string'||!reference.test(data.reference))return json({error:'Invalid transition'},400);
    const result=await transitionQuote(env.DB,{reference:data.reference,from:data.from,to:data.to,version:data.version,actor:identity.subject,now});
    return json(result,result.updated?200:409);
   }
   return json({error:'Invalid action'},400);
  }catch(e){return json({error:e instanceof TypeError?'Invalid request':'Unavailable'},e instanceof TypeError?400:503)}
 };
}
