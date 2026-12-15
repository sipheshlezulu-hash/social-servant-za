// Social Servant ZA Growth AI — internal draft-only Worker.
// Required bindings: AI (Workers AI), CAMPAIGNS (KV); secret ADMIN_TOKEN.
// Optional AI_MODEL overrides the model already used by our assistant.
// Configure daily cron 0 7 * * * (09:00 SAST) only after deployment and testing.
const SITE = 'https://social-servant-za.sipheshle-zulu.workers.dev';
const OFFERS = [
  ['Google Business Profile setup','R890 once-off'],
  ['Landing page','R2,490 once-off'],
  ['Business website','R4,490 once-off'],
  ['AI consultation','R790 per session'],
  ['AI automation','From R2,950 once-off'],
  ['Social media profile setup','R690 per platform'],
  ['AI workflow setup','From R2,490 once-off']
];
const roles = [
  ['market', 'Choose one customer segment and a problem worth solving. Give three ethical ways to reach it and search terms for a human researcher. Do not invent prospects or claim live research.'],
  ['creative', 'Write Facebook, Instagram, LinkedIn and WhatsApp Status copy, plus a 15-second reel script and a visual design brief. Use accurate prices only and clear CTA.'],
  ['sales', 'Write a reply to an inbound enquiry, five qualification questions, an opt-in follow-up template and a daily KPI checklist. Do not initiate unsolicited direct messages.']
];
const json = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function dayKey(date=new Date()){
  return 'campaign:'+new Date(date.getTime()+7200000).toISOString().slice(0,10);
}
async function generate(env,date=new Date()){
  if(!env.AI||!env.CAMPAIGNS)throw Error('AI or KV binding missing');
  const key=dayKey(date);
  const previous=await env.CAMPAIGNS.get(key,'json');
  if(previous)return previous;
  const index=Math.floor((date.getTime()+7200000)/86400000)%OFFERS.length;
  const offer=OFFERS[index];
  const url=SITE+'/?utm_source=organic&utm_medium=social&utm_campaign='+key.slice(9)+'#pricing';
  const pack={date:key.slice(9),status:'draft',requiresHumanReview:true,offer,landingPage:url,agents:{},publishingEnabled:false,spendApprovedZAR:0};
  for(const [name,task] of roles){
    const result=await env.AI.run(env.AI_MODEL||'@cf/ibm-granite/granite-4.0-h-micro',{
      messages:[{role:'system',content:'You are the internal marketing team of Social Servant ZA, South Africa. Write concise South African English. Draft only, no external actions. No fictitious clients, fake testimonials, unverified claims or guaranteed results. Website quotations and payments are not enabled. Direct public visitors to browse pricing; for social campaigns invite inbound replies on the authorised channel. Products in development must be labelled. All prices are indicative and subject to written quotation. Never imply that an advertised service includes other separately priced services. No promises of rankings, market dominance, or guaranteed customers. Google Business Profile setup covers profile setup only, not website SEO, social media management or email campaigns. Every draft needs human review before publication. No unsolicited mass outreach or scraping.'},{role:'user',content:'Date '+pack.date+'. Offer: '+offer.join(' — ')+'. Website: '+url+'. Task: '+task+(name==='creative'?' Market brief: '+pack.agents.market:'')}],
      max_tokens:900
    });
    const response=result?.response ?? result?.choices?.[0]?.message?.content;
    if(typeof response!=='string'||!response.trim())throw Error('Empty AI response for '+name);
    pack.agents[name]=response.trim();
  }
  await env.CAMPAIGNS.put(key,JSON.stringify(pack),{expirationTtl:90*86400});
  return pack;
}
export {generate,dayKey};
export default {
 async fetch(req,env){
   const path=new URL(req.url).pathname;
   if(path==='/health'&&req.method==='GET')return json({service:'growth-ai',mode:'draft-only'});
   if(!env.ADMIN_TOKEN||req.headers.get('Authorization')!=='Bearer '+env.ADMIN_TOKEN)return json({error:'Unauthorized'},401);
   try{
     if(path==='/campaign'&&req.method==='GET'){
       if(!env.CAMPAIGNS)return json({error:'Storage not configured'},503);
       const pack=await env.CAMPAIGNS.get(dayKey(),'json');return pack?json(pack):json({error:'No campaign today'},404);
     }
     if(path==='/generate'&&req.method==='POST')return json(await generate(env));
     return json({error:'Not found'},404);
   }catch(e){console.error('Growth AI failed',e.message);return json({error:'Campaign generation failed'},503);}
 },
 async scheduled(event,env,ctx){ctx.waitUntil(generate(env,new Date(event.scheduledTime)).catch(e=>{console.error('Growth AI cron failed',e.message);throw e;}));}
};
