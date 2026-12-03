// Internal quotation estimator. Integer ZAR cents only. No customer data, payments or delivery.
export const CATALOGUE_VERSION='2026-12-03-v1';
const rows=[
['starter','Starter Presence',449000,19900,'package'],['growth','Business Growth',585000,49900,'package'],['premium','Premium AI Business',895000,99900,'package'],
['landing','Landing Page',249000,0,'fixed'],['website','Business Website',449000,0,'fixed'],['google','Google Business Profile Setup',89000,0,'fixed'],['social-profile','Social Media Profile Setup',69000,0,'per platform'],['social-management','Social Media Management',0,269000,'monthly'],['profile','Business Profile Document',149000,0,'fixed'],['prompts','AI Prompt Pack',69000,0,'fixed'],['consultation','AI Consultation',79000,0,'per session'],['workflow','AI Workflow Setup',249000,0,'from'],['app','Custom App Development',995000,0,'from'],['automation','AI Automation',295000,0,'from']];
export const CATALOGUE=Object.freeze(Object.fromEntries(rows.map(([id,name,once,monthly,type])=>[id,Object.freeze({id,name,once,monthly,type})])));
export function estimate(items){
  if(!Array.isArray(items)||items.length<1||items.length>14)throw new TypeError('Select between one and fourteen services');
  const seen=new Set();let once=0,monthly=0,scopeReview=false,packages=0;
  const lines=items.map(item=>{
    if(!item||typeof item!=='object'||!Object.hasOwn(CATALOGUE,item.id)||seen.has(item.id))throw new TypeError('Invalid or duplicate service');
    const p=CATALOGUE[item.id];seen.add(item.id);
    const q=item.quantity??1;
    if(!Number.isInteger(q)||q<1||q>20||(!['per platform','per session'].includes(p.type)&&q!==1))throw new TypeError('Invalid quantity');
    if(item.subscription!==undefined&&(p.type!=='package'||typeof item.subscription!=='boolean'))throw new TypeError('Invalid subscription selection');
    if(p.type==='package'&&++packages>1)throw new TypeError('Select one package only');
    const setup=p.once*q, recurring=(p.type==='package'?(item.subscription===true?p.monthly:0):p.monthly)*q;
    once+=setup;monthly+=recurring;scopeReview ||=p.type==='from';
    return {id:p.id,name:p.name,quantity:q,once:setup,monthly:recurring,type:p.type};
  });
  return {currency:'ZAR',catalogueVersion:CATALOGUE_VERSION,lines,once,monthly,firstMonth:once+monthly,scopeReview,packageOverlapReview:packages>0&&lines.length>1,taxStatus:'unconfirmed',status:'draft',sendable:false};
}
export function createDraft(items,{reference,issuedAt}={}){
  if(typeof reference!=='string'||!/^SSZA-Q-[A-Z0-9-]{8,64}$/.test(reference))throw new TypeError('Invalid draft reference');
  if(typeof issuedAt!=='string'||!Number.isFinite(Date.parse(issuedAt)))throw new TypeError('Invalid issue date');
  return {...estimate(items),reference,issuedAt:new Date(issuedAt).toISOString(),terms:['Estimate only; final scope and taxes require review.','Package monthly subscriptions are optional.','First-year standard .co.za domain for website packages, subject to availability. Renewals, email hosting, advertising and third-party services are additional.','No payment due on this draft.']};
}
