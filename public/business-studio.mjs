export const services = [
  {
    "id": "starter",
    "name": "Starter Presence",
    "setup": 4490,
    "monthly": 199,
    "type": "optional",
    "description": "Web presence and business essentials"
  },
  {
    "id": "growth",
    "name": "Business Growth",
    "setup": 5850,
    "monthly": 499,
    "type": "optional",
    "description": "Website, social profiles and business profile"
  },
  {
    "id": "premium",
    "name": "Premium AI Business",
    "setup": 8950,
    "monthly": 999,
    "type": "optional",
    "description": "Website and AI workflow"
  },
  {
    "id": "landing",
    "name": "Landing Page",
    "setup": 2490,
    "monthly": 0,
    "type": "once",
    "description": "Focused one-page website"
  },
  {
    "id": "website",
    "name": "Business Website",
    "setup": 4490,
    "monthly": 0,
    "type": "once",
    "description": "Multi-page website"
  },
  {
    "id": "google",
    "name": "Google Business Profile Setup",
    "setup": 890,
    "monthly": 0,
    "type": "once",
    "description": "Improve local search presence"
  },
  {
    "id": "social",
    "name": "Social Media Profile Setup",
    "setup": 690,
    "monthly": 0,
    "type": "platform",
    "description": "One social media platform"
  },
  {
    "id": "management",
    "name": "Social Media Management",
    "setup": 0,
    "monthly": 2690,
    "type": "monthly",
    "description": "Monthly content and community management"
  },
  {
    "id": "profile",
    "name": "Business Profile Document",
    "setup": 1490,
    "monthly": 0,
    "type": "once",
    "description": "Company profile document"
  },
  {
    "id": "prompts",
    "name": "AI Prompt Pack",
    "setup": 690,
    "monthly": 0,
    "type": "once",
    "description": "Tailored everyday AI prompts"
  },
  {
    "id": "consult",
    "name": "AI Consultation",
    "setup": 790,
    "monthly": 0,
    "type": "session",
    "description": "One AI consultation session"
  },
  {
    "id": "workflow",
    "name": "AI Workflow Setup",
    "setup": 2490,
    "monthly": 0,
    "type": "from",
    "description": "Scope a basic AI-assisted workflow"
  },
  {
    "id": "app",
    "name": "Custom App Development",
    "setup": 9950,
    "monthly": 0,
    "type": "from",
    "description": "Custom software, scoped individually"
  },
  {
    "id": "automation",
    "name": "AI Automation",
    "setup": 2950,
    "monthly": 0,
    "type": "from",
    "description": "Lead capture and repetitive workflows"
  }
];
const goals = {presence:['google','landing','starter','website'],growth:['social','profile','growth'],automation:['prompts','consult','workflow','automation','premium'],software:['consult','app'],marketing:['social','profile','management','growth']};
export const money = n => 'R'+Number(n).toLocaleString('en-ZA').replace(/\s/g,',');
export function calculate(id, support=false, quantity=1){
 const s=services.find(x=>x.id===id); if(!s)throw new Error('Unknown service');
 const qty=['platform','session'].includes(s.type)?Math.max(1,Math.min(5,Math.trunc(Number(quantity)||1))):1;
 const setup=s.setup*qty, recurring=s.type==='monthly'||(s.type==='optional'&&support)?s.monthly:0;
 return {service:s,qty,setup,recurring,first:setup+recurring,year:setup+recurring*12,minimum:s.type==='from'};
}
export function recommend(goal,budget,monthlyBudget=0){
 const choices=goals[goal]; if(!choices)return null;
 const available=choices.map(id=>calculate(id)).filter(x=>x.setup<=budget&&x.recurring<=monthlyBudget);
 if(!available.length)return null;
 // A higher-scope option that still fits the selected budgets, not a binding quotation.
 return available.at(-1).service;
}
export function estimateText(q){
 return ['SOCIAL SERVANT ZA | Engineering tomorrow','Indicative project estimate — not a binding quotation',q.service.name+(q.qty>1?' × '+q.qty:''),q.service.description,'Once-off / initial: '+(q.minimum?'From ':'')+money(q.setup),'Recurring monthly: '+money(q.recurring),'First month estimate: '+(q.minimum?'From ':'')+money(q.first),'12-month estimate: '+(q.minimum?'From ':'')+money(q.year),'Subject to agreed scope, applicable taxes, domain renewals, third-party fees and written quotation. Optional recurring services can be discussed. No order has been placed and no payment is due.','Website: https://social-servant-za.sipheshle-zulu.workers.dev/'].join('\n');
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const form=$('ss-advisor'),selector=$('ss-service'),support=$('ss-support'),quantity=$('ss-quantity');
 if(form&&selector){
 for(const s of services){const o=document.createElement('option');o.value=s.id;o.textContent=s.name;selector.append(o)}
 selector.value='consult';
 let current;
 function render(){
 const s=services.find(x=>x.id===selector.value);
 $('ss-support-wrap').hidden=s.type!=='optional'; $('ss-quantity-wrap').hidden=!['session','platform'].includes(s.type);
 $('ss-quantity-label').textContent=s.type==='platform'?'Number of platforms':'Number of sessions';
 current=calculate(s.id,support.checked,quantity.value);
 $('ss-quote-service').textContent=s.name;$('ss-quote-desc').textContent=s.description;
 const prefix=current.minimum?'From ':'';
 $('ss-setup').textContent=prefix+money(current.setup);$('ss-monthly').textContent=money(current.recurring);$('ss-first').textContent=prefix+money(current.first);$('ss-year').textContent=prefix+money(current.year);
 $('ss-cloud-plan').href='https://social-servant-cloud.sipheshle-zulu.workers.dev/commercial?service='+encodeURIComponent(s.name);
 }
 selector.addEventListener('change',()=>{support.checked=false;quantity.value=1;render()});support.addEventListener('change',render);quantity.addEventListener('input',render);
 form.addEventListener('submit',e=>{e.preventDefault();const goal=$('ss-goal').value,budget=Number($('ss-budget').value),monthly=Number($('ss-monthly-budget').value),s=recommend(goal,budget,monthly);if(!s){$('ss-advice').textContent='No listed option fits both budgets for this goal. Try a higher budget or review the catalogue; no purchase is required.';return}selector.value=s.id;support.checked=false;quantity.value=1;render();$('ss-advice').textContent='Suggested starting point: '+s.name+'. '+s.description+'. '+(s.type==='from'?'The final scope may cost more.':'Review the estimate and scope before proceeding.');if(s.type==='optional'&&s.monthly<=monthly&&monthly>0){support.checked=true;render()}});
 $('ss-download').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([estimateText(current)],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Social-Servant-ZA-project-estimate.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('ss-quote-status').textContent='Estimate prepared for download.';});
 $('ss-share').addEventListener('click',async()=>{const url=location.origin+'/';try{if(navigator.share){await navigator.share({title:'Social Servant ZA',text:'Engineering tomorrow. Discover digital solutions, AI and automation.',url});$('ss-share-status').textContent='Share completed.'}else{await navigator.clipboard.writeText(url);$('ss-share-status').textContent='Website link copied.'}}catch(e){$('ss-share-status').textContent=e.name==='AbortError'?'Share cancelled.':'Copy the website address from your browser.'}});
 render();
 }
}
