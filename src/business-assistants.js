// Deterministic decision support, not an LLM. No external actions or personal data.
import {estimate,CATALOGUE} from './quotations.js';
const roles=new Set(['sales','quotation','finance','operations']);
const budgetBands=new Set(['unknown','under2500','2500to5000','5000to10000','above10000']);
const integer=(n,max=100000000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
function fields(input,allowed){if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!allowed.includes(k)))throw new TypeError('Unexpected input');}
function sales(x){
 fields(x,['serviceId','budgetBand','timeline','scopeClear']);
 if(!Object.hasOwn(CATALOGUE,x.serviceId)||!budgetBands.has(x.budgetBand)||!['unknown','urgent','flexible'].includes(x.timeline)||typeof x.scopeClear!=='boolean')throw new TypeError('Invalid lead');
 const service=CATALOGUE[x.serviceId],min=Math.max(service.once,service.monthly),upper={unknown:null,under2500:249999,'2500to5000':500000,'5000to10000':1000000,above10000:null}[x.budgetBand];
 const flags=[];if(!x.scopeClear)flags.push('Clarify scope');if(x.budgetBand==='unknown')flags.push('Confirm budget');if(upper!==null&&min>upper)flags.push('Review budget fit');if(service.type==='from')flags.push('Confirm custom scope');if(x.timeline==='urgent')flags.push('Check delivery capacity');
 return {serviceId:x.serviceId,service:service.name,priority:x.timeline==='urgent'?'review_soon':'normal',recommendation:flags.length?'qualify':'prepare_estimate',flags};
}
function quotation(x){
 fields(x,['items']);if(!Array.isArray(x.items))throw new TypeError('Invalid items');for(const item of x.items)fields(item,['id','quantity','subscription']);
 const q=estimate(x.items);return {estimate:q,flags:[...(q.scopeReview?['Confirm custom scope']:[]),...(q.packageOverlapReview?['Review package overlap']:[]),'Confirm tax and commercial terms']};
}
function finance(x){
 fields(x,['synthetic','invoiceCount','invoicedCents','receivedCents','outstandingCents']);
 if(x.synthetic!==true||!integer(x.invoiceCount,1000000)||![x.invoicedCents,x.receivedCents,x.outstandingCents].every(n=>integer(n))||x.invoicedCents!==x.receivedCents+x.outstandingCents||(x.invoiceCount===0&&x.invoicedCents!==0))throw new TypeError('Invalid synthetic finance summary');
 return {synthetic:true,currency:'ZAR',invoiceCount:x.invoiceCount,collectionPercent:x.invoicedCents?Math.round(x.receivedCents/x.invoicedCents*10000)/100:null,outstandingCents:x.outstandingCents,recommendation:x.outstandingCents?'Review outstanding simulated balances':'No simulated outstanding balance'};
}
function operations(x){
 fields(x,['tasks']);if(!Array.isArray(x.tasks)||x.tasks.length>100)throw new TypeError('Invalid tasks');
 const counts={pending:0,in_progress:0,blocked:0,done:0,overdue:0};
 const seen=new Set();
 for(const t of x.tasks){fields(t,['id','status','daysUntilDue']);if(typeof t.id!=='string'||!/^DEMO-[A-Z0-9-]{1,40}$/.test(t.id)||seen.has(t.id)||!['pending','in_progress','blocked','done'].includes(t.status)||!Number.isInteger(t.daysUntilDue)||Math.abs(t.daysUntilDue)>3650)throw new TypeError('Invalid synthetic task');seen.add(t.id);counts[t.status]++;if(t.status!=='done'&&t.daysUntilDue<0)counts.overdue++;}
 return {synthetic:true,counts,recommendation:counts.blocked||counts.overdue?'Review blockers and overdue tasks':'Review upcoming workload'};
}
export function propose(role,input){
 if(!roles.has(role))throw new TypeError('Unknown assistant');
 const output={sales,quotation,finance,operations}[role](input);
 return {organisation:'SOCIAL SERVANT ZA',role,mode:'rules_only',status:'proposed',requiresHumanApproval:true,executionAllowed:false,output};
}
