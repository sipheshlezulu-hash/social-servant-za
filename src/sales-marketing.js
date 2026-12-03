// Synthetic commercial planning only. No scraping, contacts, sending or spending.
import {CATALOGUE,estimate} from './quotations.js';
const idPattern=/^DEMO-[A-Z0-9-]{1,40}$/;
const sectors=['online_retail','professional_services','creative_business','local_services','other'];
const sources=['manual_demo','scout_demo','referral_demo'];
const bands={unknown:null,under2500:249999,'2500to5000':500000,'5000to10000':1000000,above10000:Infinity};
function exact(x,keys){if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==keys.length||keys.some(k=>!Object.hasOwn(x,k)))throw new TypeError('Invalid structured input')}
export function scoreProspect(x){
 exact(x,['id','synthetic','sector','source','serviceId','budgetBand','needConfirmed','timing','evidenceReviewed']);
 if(x.synthetic!==true||typeof x.id!=='string'||!idPattern.test(x.id)||!sectors.includes(x.sector)||!sources.includes(x.source)||!Object.hasOwn(CATALOGUE,x.serviceId)||!Object.hasOwn(bands,x.budgetBand)||typeof x.needConfirmed!=='boolean'||typeof x.evidenceReviewed!=='boolean'||!['unknown','soon','flexible'].includes(x.timing))throw new TypeError('Invalid synthetic prospect');
 const p=CATALOGUE[x.serviceId],upper=bands[x.budgetBand],fit=upper!==null&&upper>=Math.max(p.once,p.monthly);
 const score=(x.needConfirmed?35:0)+(fit?25:0)+(x.evidenceReviewed?25:0)+(x.timing==='soon'?15:x.timing==='flexible'?5:0);
 const flags=[...(!x.needConfirmed?['confirm_need']:[]),...(upper===null?['confirm_budget']:!fit?['review_budget_fit']:[]),...(!x.evidenceReviewed?['verify_evidence']:[]),...(p.type==='from'?['review_scope']:[])];
 return {id:x.id,synthetic:true,sector:x.sector,source:x.source,serviceId:x.serviceId,score,priority:score>=75&&!flags.length?'high':score>=50?'medium':'low',flags,estimate:estimate([{id:x.serviceId}]),outreachAllowed:false,requiresHumanApproval:true};
}
export function rankProspects(items){
 if(!Array.isArray(items)||items.length>100)throw new TypeError('Invalid prospect batch');
 const seen=new Set();return items.map(x=>{const p=scoreProspect(x);if(seen.has(p.id))throw new TypeError('Duplicate prospect');seen.add(p.id);return p}).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
const channels=['website','organic_social','email_draft'];
const goals=['awareness','enquiries','consultations'];
export function planCampaign(x){
 exact(x,['synthetic','sector','serviceId','channel','goal']);
 if(x.synthetic!==true||!sectors.includes(x.sector)||!Object.hasOwn(CATALOGUE,x.serviceId)||!channels.includes(x.channel)||!goals.includes(x.goal))throw new TypeError('Invalid campaign');
 const service=CATALOGUE[x.serviceId];
 return {synthetic:true,status:'draft',sector:x.sector,channel:x.channel,goal:x.goal,headline:'Explore '+service.name+' with SOCIAL SERVANT ZA',priceBasis:service.type==='from'?'starting_price':'catalogue_estimate',onceCents:service.once,monthlyCents:service.monthly,steps:['review_audience','review_claims_and_scope','approve_content','review_distribution_permissions'],budgetCents:0,publishAllowed:false,sendAllowed:false,requiresHumanApproval:true};
}
