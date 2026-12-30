export const TOPICS={
  "presence": [
    "Build an online presence",
    "Explain how a South African small business should choose between a landing page, business website, Google Business Profile and Starter Presence."
  ],
  "automation": [
    "Automate repetitive work",
    "Suggest practical first steps for a small business that wants automation. Explain AI consultation, AI workflow setup and AI automation."
  ],
  "growth": [
    "Grow my business",
    "Suggest how a small business can improve its visibility and marketing via website, social profiles, company profile and Business Growth package."
  ],
  "software": [
    "Build custom software",
    "Explain when a custom app is appropriate and what to prepare before requesting a scoped quote."
  ],
  "marketing": [
    "Improve marketing",
    "Suggest a practical small-business marketing approach using profile setup, content and social media management."
  ],
  "quote": [
    "Prepare a project estimate",
    "Explain the difference between initial costs, monthly subscriptions, minimum estimates and written quotations."
  ],
  "next": [
    "What happens after planning?",
    "Explain discovery, scope, testing, delivery and ongoing support. No online orders, customer collection or payments are enabled."
  ],
  "campaign": [
    "Draft a short marketing message",
    "Write one concise sample Social Servant ZA marketing message for a South African business audience, with a call to explore the website. No claims about specific customers, revenue, endorsements or guaranteed results."
  ]
};
export const MODEL='@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const SYSTEM='You are the Social Servant ZA business consultant. We offer software engineering, websites, AI consultation, AI automation, cloud infrastructure, digital design and marketing. Give concise practical guidance in South African English, up to 100 words. Do not invent prices, guarantees, client results, contact details, timelines, endorsements or product availability. Prices and written quotations are handled by the project calculator. Do not request personal information. No online payment, order or enquiry collection is enabled. Output plain text.';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function handleCommercial(req,env){
 const url=new URL(req.url);
 if(url.pathname!='/api/commercial/ask')return reply({error:'Not found'},404);
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 if(req.headers.get('Origin')!==url.origin)return reply({error:'Forbidden'},403);
 if(!env.AI||!env.SIGNAL_DB||env.COMMERCIAL_AI_ENABLED!=='true')return reply({error:'Live model is temporarily unavailable. Use the guided estimator.'},503);
 if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Invalid content type'},415);
 try{
 const reader=req.body?.getReader();if(!reader)return reply({error:'Missing topic'},400);
 let size=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>256){await reader.cancel();return reply({error:'Too large'},413)}parts.push(value)}
 const data=JSON.parse(await new Blob(parts).text());
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==1||typeof data.topic!=='string'||!Object.hasOwn(TOPICS,data.topic))return reply({error:'Choose a supported topic'},400);
 const day=new Date().toISOString().slice(0,10),topic=data.topic,db=env.SIGNAL_DB;
 const row=await db.prepare('SELECT answer FROM ss_commercial_ai WHERE day=? AND topic=?').bind(day,topic).first();
 if(row?.answer)return reply({answer:row.answer,source:'cached-ai',model:MODEL});
 if(row)return reply({error:'This topic is being prepared or has reached its daily inference limit. Try again later or use the estimator.'},429);
 const claim=await db.prepare('INSERT OR IGNORE INTO ss_commercial_ai(day,topic) VALUES(?,?) RETURNING topic').bind(day,topic).first();
 if(!claim)return reply({error:'This topic is already being prepared. Try again later.'},429);
 // Eight allow-listed topics, one claim each UTC day across all isolates; errors still consume the claim.
 const answer=await env.AI.run(MODEL,{messages:[{role:'system',content:SYSTEM},{role:'user',content:TOPICS[topic][1]}],max_tokens:200,temperature:0.3});
 const raw=typeof answer?.response==='string'?answer.response:answer?.choices?.[0]?.message?.content;
 if(typeof raw!=='string'||!raw.trim())return reply({error:'No AI response received. Use the guided estimator.'},503);
 const plain=raw.trim().slice(0,1600);
 await db.prepare('UPDATE ss_commercial_ai SET answer=? WHERE day=? AND topic=?').bind(plain,day,topic).run();
 return reply({answer:plain,source:'live-ai',model:MODEL});
 }catch{return reply({error:'The AI service is temporarily unavailable. Use the guided estimator.'},503)}
}
export async function cleanupCommercial(env){if(!env.SIGNAL_DB)return;try{await env.SIGNAL_DB.prepare("DELETE FROM ss_commercial_ai WHERE day < date('now','-7 days')").run()}catch{}}
