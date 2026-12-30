export const API='https://ocds-api.etenders.gov.za/api/OCDSReleases';
export const MAX_PAGES=3, PAGE_SIZE=50, DAYS=30;
const patterns=[['Web & software',/\b(website|web site|web development|software|mobile app|applications? development|portal development)\b/i],['AI & automation',/\b(artificial intelligence|machine learning|automation|chatbot|robotic process|business intelligence)\b/i],['IT & cloud',/\b(cloud|information technology|ICT|IT support|cybersecurity|cyber security|data centre|hosting|systems integration)\b/i],['Digital marketing',/\b(digital marketing|social media|graphic design|branding|marketing services|communications strategy)\b/i]];
const clean=(v,n=200)=>typeof v==='string'?v.replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
export function shortlist(releases,now=Date.now()){
 const latest=new Map();for(const r of releases){if(!r||typeof r.ocid!=='string'||!/^ocds-[a-z0-9]+-[a-z0-9._-]{1,120}$/i.test(r.ocid))continue;const d=Date.parse(r.date);if(!Number.isFinite(d))continue;const previous=latest.get(r.ocid);if(!previous||Date.parse(previous.date)<=d)latest.set(r.ocid,r)}
 const result=[];for(const r of latest.values()){const t=r.tender;if(!t||String(t.status).toLowerCase()!=='active'||(r.tag||[]).some?.(x=>/cancellation|award|contract/i.test(String(x))))continue;const closing=Date.parse(t.tenderPeriod?.endDate);if(!Number.isFinite(closing)||closing<=now)continue;
 const title=clean(t.title,240);if(!title)continue;
 // Match only procurement title and classification. Do not retain descriptions, parties, contacts or documents.
 const search=title+' '+clean(t.mainProcurementCategory,70)+' '+(Array.isArray(t.items)?t.items.slice(0,5).map(i=>clean(i?.classification?.description,80)).join(' '):'');
 const matches=patterns.filter(([,p])=>p.test(search)).map(([category])=>category);if(!matches.length)continue;
 result.push({ocid:r.ocid,title,reference:clean(t.id,90),published:new Date(Date.parse(r.date)).toISOString(),closing:new Date(closing).toISOString(),categories:matches,source:API+'/release/'+encodeURIComponent(r.ocid)});
 }return result.sort((a,b)=>b.categories.length-a.categories.length||Date.parse(a.closing)-Date.parse(b.closing)).slice(0,25);
}
async function fetchPage(page,now,fetcher=fetch){
 const day=new Date(now).toISOString().slice(0,10),from=new Date(now-DAYS*86400000).toISOString().slice(0,10),url=new URL(API);
 url.search=new URLSearchParams({PageNumber:String(page),PageSize:String(PAGE_SIZE),dateFrom:from,dateTo:day});
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
 try{const res=await fetcher(url.toString(),{headers:{Accept:'application/json'},redirect:'error',signal:controller.signal});if(!res.ok)throw Error('Source unavailable');
 const reader=res.body?.getReader();if(!reader)throw Error('Missing response');let bytes=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4*1024*1024){await reader.cancel();throw Error('Source response too large')}parts.push(value)}
 const data=JSON.parse(await new Blob(parts).text());if(!Array.isArray(data.releases))throw Error('Unexpected response format');return data.releases.slice(0,PAGE_SIZE);
 }finally{clearTimeout(timer)}
}
export async function refreshRevenue(env,now=Date.now(),fetcher=fetch){
 const db=env.SIGNAL_DB;if(!db)return {status:'unavailable'};
 const day=new Date(now).toISOString().slice(0,10);
 const claim=await db.prepare("INSERT OR IGNORE INTO ss_revenue_scan(day,status,started_at) VALUES(?,'running',?) RETURNING day").bind(day,now).first();
 if(!claim)return {status:'already-claimed'};
 const rows=[];let pages=0,failed=false;
 try{for(let page=1;page<=MAX_PAGES;page++){try{const batch=await fetchPage(page,now,fetcher);pages++;rows.push(...batch);if(batch.length<PAGE_SIZE)break}catch{failed=true;break}}
 const status=pages===0?'error':failed?'partial':'ok';const results=shortlist(rows,now);
 await db.prepare("UPDATE ss_revenue_scan SET status=?,finished_at=?,scanned=?,pages=?,results=? WHERE day=?").bind(status,Date.now(),rows.length,pages,JSON.stringify(results),day).run();
 return {status,pages,scanned:rows.length,count:results.length};
 }catch{await db.prepare("UPDATE ss_revenue_scan SET status='error',finished_at=? WHERE day=?").bind(Date.now(),day).run();return {status:'error'}}
}
export async function cleanupRevenue(env){if(env.SIGNAL_DB)await env.SIGNAL_DB.prepare("DELETE FROM ss_revenue_scan WHERE day < date('now','-14 days')").run()}
const json=(o,status=200)=>Response.json(o,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function handleRevenue(req,env){
 const url=new URL(req.url),db=env.SIGNAL_DB;if(!db)return json({error:'Unavailable'},503);
 try{if(url.pathname==='/api/revenue/refresh'){
 if(req.method!=='POST')return json({error:'Method not allowed'},405);if(req.headers.get('Origin')!==url.origin)return json({error:'Forbidden'},403);
 // No request contents or identifiers are stored. Exactly one scan claim per UTC day.
 return json(await refreshRevenue(env));
 }
 if(url.pathname!=='/api/revenue/status')return json({error:'Not found'},404);if(req.method!=='GET')return json({error:'Method not allowed'},405);
 const last=await db.prepare('SELECT day,status,started_at,finished_at,scanned,pages FROM ss_revenue_scan ORDER BY day DESC LIMIT 1').first();
 const good=await db.prepare("SELECT day,finished_at,scanned,pages,results,status FROM ss_revenue_scan WHERE status IN ('ok','partial') ORDER BY day DESC LIMIT 1").first();
 const today=new Date().toISOString().slice(0,10);const ai=await db.prepare('SELECT COUNT(*) AS attempts,SUM(CASE WHEN answer IS NOT NULL THEN 1 ELSE 0 END) AS generated FROM ss_commercial_ai WHERE day=?').bind(today).first();
 return json({last,snapshot:good?{day:good.day,finishedAt:good.finished_at,scanned:good.scanned,pages:good.pages,status:good.status,opportunities:JSON.parse(good.results).filter(x=>Date.parse(x.closing)>Date.now())}:null,ai:{attempts:Number(ai?.attempts||0),generated:Number(ai?.generated||0),dailyLimit:8},source:'South African National Treasury eTenders OCDS',coverage:{days:DAYS,maxPages:MAX_PAGES,pageSize:PAGE_SIZE}});
 }catch{return json({error:'Revenue data temporarily unavailable'},503)}
}
