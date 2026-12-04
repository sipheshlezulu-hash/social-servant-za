// Prototype commercial handoff. No publishing, payments, data storage or network calls.
// Catalogue amounts are proposed, not final approved sale prices.
export const plans=Object.freeze({basic:Object.freeze({cents:49900,pages:1}),professional:Object.freeze({cents:99900,pages:1}),business:Object.freeze({cents:199900,pages:5})});
const reserved=new Set(['admin','api','www','mail','support','billing','preview','sites','builder','dashboard','login','social-servant-za','vah-afrika','vahafrika']);
export function planSyntheticLaunch(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!=='package,slug,synthetic'||input.synthetic!==true||typeof input.slug!=='string'||input.slug.length>45||!/^demo-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)||reserved.has(input.slug.slice(5))||!Object.hasOwn(plans,input.package))throw new TypeError('Invalid synthetic launch request');
 const p=plans[input.package];return {synthetic:true,slug:input.slug,package:input.package,currency:'ZAR',indicativeOnceCents:p.cents,maxPages:p.pages,domainIncluded:false,hostingIncluded:false,previewAddress:'https://sites.socialservantza.co.za/'+input.slug,addressActive:false,requiresHumanApproval:true,paymentAllowed:false,publishAllowed:false,availabilityChecked:false};
}
