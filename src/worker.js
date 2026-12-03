// Fail closed until production privacy and security approval.
const PUBLIC_COLLECTION_ENABLED = false;
const SERVICES = new Set(['Starter Presence','Business Growth','Premium AI Business','Landing Page','Business Website','Google Business Profile Setup','Social Media Profile Setup','Social Media Management','Business Profile Document','AI Prompt Pack','AI Consultation','AI Workflow Setup','Custom App Development','AI Automation','Strategic partnership']);
const BUDGETS = new Set(['','Not sure yet','Under R2,500','R2,500–R5,000','R5,000–R10,000','Above R10,000']);
const HOST = 'social-servant-za.sipheshle-zulu.workers.dev';
const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function createHandler({enabled=false, verify=fetch}={}) { return {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname!='/api/enquiries') return env.ASSETS.fetch(req);
 if(!enabled || env.ENQUIRIES_ENABLED !== 'true') return reply({error:'Enquiry submissions are not yet enabled'},503);
 if(req.method!=='POST') return reply({error:'Method not allowed'},405);
 if(url.hostname!==HOST || req.headers.get('Origin')!=='https://'+HOST) return reply({error:'Forbidden'},403);
 if(!env.DB||!env.TURNSTILE_SECRET||!env.RATE_LIMIT_SECRET||!env.PRIVACY_VERSION) return reply({error:'Unavailable'},503);
 if(!req.headers.get('content-type')?.startsWith('application/json')) return reply({error:'Invalid content type'},415);
 try {
 const reader=req.body?.getReader(); if(!reader)return reply({error:'Missing body'},400);
 let size=0, chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return reply({error:'Too large'},413)}chunks.push(value)}
 let data;try{data=JSON.parse(await new Blob(chunks).text());}catch{return reply({error:'Invalid JSON'},400);}
 if(!data||typeof data!=='object'||Array.isArray(data))return reply({error:'Invalid input'},400);
 const field=(k,max,required=false)=>{const v=data[k]??'';if(typeof v!=='string'||v.length>max||(required&&!v.trim()))throw new Error('invalid');return v.trim()};
 let name,email,business,service,budget,description,token;
 try{name=field('name',100,true);email=field('email',254,true);business=field('business',150);service=field('service',120,true);budget=field('budget',80);description=field('description',2000,true);token=field('token',2048,true)}catch{return reply({error:'Invalid fields'},400)}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!SERVICES.has(service)||!BUDGETS.has(budget)||data.privacyAcknowledged!==true)return reply({error:'Invalid email or privacy acknowledgement'},400);
 const ip=req.headers.get('CF-Connecting-IP');if(!ip)return reply({error:'Unavailable'},503);
 const now=Math.floor(Date.now()/1000),window=Math.floor(now/600);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.RATE_LIMIT_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const hash=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(ip+':'+window))),b=>b.toString(16).padStart(2,'0')).join('');
 const rate=await env.DB.prepare('INSERT INTO rate_limits(bucket,hits,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<5 RETURNING hits').bind(hash,(window+1)*600).first();
 if(!rate)return reply({error:'Too many requests'},429);
 const verification=await verify('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token}),signal:AbortSignal.timeout(5000)});
 const result=await verification.json();if(!verification.ok||!result.success||result.hostname!==HOST||result.action!=='enquiry')return reply({error:'Challenge failed'},403);
 const id=crypto.randomUUID();const expires=new Date(Date.now()+90*86400000).toISOString();
 await env.DB.prepare('INSERT INTO enquiries(id,expires_at,name,email,business,service,budget,description,privacy_version) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,expires,name,email,business,phone,service,budget,description,env.PRIVACY_VERSION).run();
 return reply({reference:id},201);
 }catch{return reply({error:'Request could not be processed'},503)}
},async scheduled(event,env){if(!env.DB)return;await env.DB.batch([env.DB.prepare("DELETE FROM enquiries WHERE expires_at <= ?").bind(new Date().toISOString()),env.DB.prepare("DELETE FROM rate_limits WHERE expires_at <= ?").bind(Math.floor(Date.now()/1000))]);}}; }
export default createHandler({enabled:PUBLIC_COLLECTION_ENABLED});
