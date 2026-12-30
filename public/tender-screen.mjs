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
