import {CATALOGUE} from './quotations.js';
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function ownerWorkspace(){
 const options=Object.values(CATALOGUE).map(s=>'<option value="'+escape(s.id)+'">'+escape(s.name)+'</option>').join('');
 return '<section id="workspace"><h2>Owner workspace — synthetic practice</h2><p>No customer records or real transactions. All approvals are internal only.</p><div class="grid"><article><h3>Quotation builder</h3><label for="quote-service">Service</label><select id="quote-service">'+options+'</select><label for="quote-quantity">Quantity (per session/platform only)</label><input id="quote-quantity" type="number" min="1" max="20" value="1"><label><input id="quote-monthly" type="checkbox"> Include optional package support</label><button id="create-quote" type="button">Create draft</button><p id="quote-result" role="status"></p><div id="quote-list"></div></article><article><h3>Finance simulations</h3><p>After internal approval, explicitly simulate acceptance and create a non-payable invoice. No subscriptions are charged.</p><div id="invoice-list"></div></article></div><div class="grid"><article><h3>Sales opportunities</h3><label for="sales-service">Service</label><select id="sales-service">'+options+'</select><button id="create-prospect" type="button">Create fictional prospect</button><div id="sales-list"></div></article><article><h3>Project delivery</h3><label for="project-service">Service</label><select id="project-service">'+options+'</select><button id="create-project" type="button">Create independent practice project</button><div id="project-list"></div></article><article><h3>Assistant review</h3><button id="create-proposal" type="button">Generate example sales proposal</button><div id="assistant-list"></div></article></div><p id="workspace-status" role="status" aria-live="polite"></p><button id="refresh-workspace" type="button">Refresh workspace</button></section><script src="/api/admin/workspace.js" defer></script>';
}
export const WORKSPACE_SCRIPT=String.raw`(()=>{'use strict';
const $=id=>document.getElementById(id),qpath='/api/admin/quotation-workflow',opath='/api/admin/owner-operations';
const money=c=>'R '+(c/100).toFixed(2);
let busy=false;
function element(tag,text){const n=document.createElement(tag);n.textContent=String(text);return n}
async function request(path,data){const res=await fetch(path,data?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{credentials:'same-origin'});if(!res.ok)throw Error('Request failed ('+res.status+'). Check session or refresh.');return res.json()}
function button(label,fn){const b=element('button',label);b.type='button';b.addEventListener('click',()=>run(fn));return b}
function row(parent,label,actions=[]){const d=document.createElement('div');d.className='record';d.append(element('p',label),...actions);parent.append(d)}
function link(label,ref){const a=element('a',label);a.href=qpath+'?reference='+encodeURIComponent(ref);a.target='_blank';a.rel='noopener';return a}
async function refresh(){
 const [q,o]=await Promise.all([request(qpath),request(opath)]);
 for(const id of ['quote-list','invoice-list','sales-list','project-list','assistant-list'])$(id).replaceChildren();
 for(const x of q.quotes){const a=[link('Print draft',x.reference)];const next=x.status==='draft'?['in_review','rejected']:x.status==='in_review'?['approved_internal','rejected']:[];for(const to of next)a.push(button(to,()=>request(qpath,{action:'transition',reference:x.reference,from:x.status,to,version:x.version})));
 if(x.status==='approved_internal')a.push(button('Simulate acceptance & invoice',()=>request(opath,{action:'invoice',reference:x.reference})));
 row($('quote-list'),x.reference+' · '+x.status+' · '+money(x.once_cents)+' once-off / '+money(x.monthly_cents)+' monthly',a)}
 for(const x of o.invoices)row($('invoice-list'),x.reference+' · '+money(x.amount_cents)+' · '+x.simulated_status,x.simulated_balance_cents>0?[button('Simulate full balance payment',()=>request(opath,{action:'pay',reference:x.reference}))]:[]);
 for(const x of o.prospects){const next={identified:['qualified','lost'],qualified:['proposal_ready','lost'],proposal_ready:['won_simulated','lost']}[x.status]||[];row($('sales-list'),x.reference+' · '+x.status+' · score '+x.score,next.map(to=>button(to,()=>request(opath,{action:'advance_prospect',reference:x.reference,from:x.status,to,version:x.version}))))}
 for(const x of o.projects){const next={planned:['active','cancelled'],active:['completed','cancelled']}[x.status]||[];row($('project-list'),x.reference+' · '+x.service_id+' · '+x.status,next.map(to=>button(to,()=>request(opath,{action:'delivery',kind:'project',reference:x.reference,from:x.status,to,version:x.version}))));for(const t of x.tasks){const tn=x.status==='active'?({pending:['in_progress'],in_progress:['done','blocked'],blocked:['in_progress']}[t.status]||[]):[];row($('project-list'),t.milestone+' · '+t.status,tn.map(to=>button(to,()=>request(opath,{action:'delivery',kind:'task',reference:t.reference,from:t.status,to,version:t.version}))))}}
 for(const x of o.proposals){const next={proposed:['in_review','rejected'],in_review:['approved_internal','rejected']}[x.status]||[];row($('assistant-list'),x.role+' · '+x.status,next.map(to=>button(to,()=>request(opath,{action:'review_proposal',reference:x.reference,from:x.status,to,version:x.version}))))}
}
async function run(fn){if(busy)return;busy=true;$('workspace-status').textContent='Working…';try{await fn();await refresh();$('workspace-status').textContent='Updated. Refresh the page for executive totals.'}catch(e){$('workspace-status').textContent=e.message}finally{busy=false}}
$('create-quote').addEventListener('click',()=>run(()=>{const item={id:$('quote-service').value,quantity:Number($('quote-quantity').value)};if($('quote-monthly').checked)item.subscription=true;return request(qpath,{action:'create',items:[item]})}));
$('create-prospect').addEventListener('click',()=>run(()=>request(opath,{action:'prospect',serviceId:$('sales-service').value})));
$('create-project').addEventListener('click',()=>run(()=>request(opath,{action:'project',serviceId:$('project-service').value})));
$('create-proposal').addEventListener('click',()=>run(()=>request(opath,{action:'proposal'})));
$('refresh-workspace').addEventListener('click',()=>run(async()=>{}));run(async()=>{});
})();`;
