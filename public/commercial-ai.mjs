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
const localSystem='You are the Social Servant ZA business consultant. Give practical South African small-business advice in under 100 words. No invented prices, guarantees, contact details, customer references or payment commitments. No personal information. Plain text only.';
export async function askCloud(topic,fetcher=fetch){
 if(!Object.hasOwn(TOPICS,topic))throw Error('Choose a topic.');
 const res=await fetcher('/api/commercial/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic})});
 const data=await res.json();if(!res.ok||typeof data.answer!=='string')throw Error(data.error||'Cloud AI unavailable.');return data;
}
export async function askDevice(topic,notify=()=>{},model=globalThis.LanguageModel){
 if(!model||!Object.hasOwn(TOPICS,topic))throw Error('On-device AI is not supported on this browser.');
 const state=await model.availability();if(state==='unavailable')throw Error('On-device AI is unavailable on this device.');
 const session=await model.create({initialPrompts:[{role:'system',content:localSystem}],monitor(m){m.addEventListener('downloadprogress',e=>notify('Downloading local model: '+Math.round(e.loaded*100)+'%'));}});
 try{const answer=await session.prompt(TOPICS[topic][1]);if(typeof answer!=='string'||!answer.trim())throw Error('No response returned.');return {answer:answer.slice(0,1800),source:'device-ai',model:'Gemini Nano (browser)'}}finally{session.destroy?.()}
}
if(typeof document!=='undefined'){
 const root=document.querySelector('[data-ss-ai]');if(root){
 const selector=root.querySelector('[data-ai-topic]'),cloud=root.querySelector('[data-ai-cloud]'),device=root.querySelector('[data-ai-device]'),log=root.querySelector('[data-ai-log]'),status=root.querySelector('[data-ai-status]');
 const allowed=root.dataset.ssAi==='marketing'?['campaign']:Object.keys(TOPICS).filter(x=>x!=='campaign');
 for(const key of allowed){const o=document.createElement('option');o.value=key;o.textContent=TOPICS[key][0];selector.append(o)}
 const add=(role,copy)=>{const article=document.createElement('article');article.className='ss-ai-message';const h=document.createElement('strong');h.textContent=role;const p=document.createElement('p');p.textContent=copy;article.append(h,p);log.append(article);while(log.children.length>12)log.firstElementChild.remove()};
 let busy=false;async function run(local){if(busy)return;busy=true;cloud.disabled=device.disabled=true;const key=selector.value;add('You',TOPICS[key][0]);status.textContent=local?'Preparing on-device model…':'Connecting to live model…';try{const r=local?await askDevice(key,msg=>status.textContent=msg):await askCloud(key);add(r.source==='live-ai'?'SSZA · Live AI':r.source==='cached-ai'?'SSZA · Cached AI':'SSZA · On-device AI',r.answer);status.textContent=(r.source==='cached-ai'?'Reused today’s AI response.':'AI response received.')+' Model: '+r.model+'. Guidance only; verify pricing and scope.'}catch(e){status.textContent=e.message||'AI is unavailable. Use the guided estimator.'}finally{busy=false;cloud.disabled=device.disabled=false}}
 cloud.addEventListener('click',()=>run(false));device.addEventListener('click',()=>run(true));
 }
}
