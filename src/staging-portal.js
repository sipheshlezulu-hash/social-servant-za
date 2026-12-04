// Private staging portal shell. No mutations or production routes.
import {executiveReport} from './executive-reporting.js';
import {commercialSummary} from './commercial-summary.js';
import {ownerWorkspace} from './owner-workspace.js';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
const json=(x,status=200)=>Response.json(x,{status,headers});
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rand=n=>'R '+(n/100).toFixed(2);
const count=n=>esc(n);
function render(r,c,workspace=false){
 const cards=(items)=>items.map(([k,v])=>'<article><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></article>').join('');
 return '<!doctype html><html lang="en-ZA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SSZA Business Operating System</title><style>*{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#171c19;font:16px system-ui}header{background:#173c30;color:white;padding:24px;border-bottom:5px solid #c6a66b}header small{color:#e4cd9c}main{max-width:1100px;margin:auto;padding:20px}nav{display:flex;flex-wrap:wrap;gap:14px}a{color:#173c30}section{margin:24px 0}h1{margin:8px 0}h2{font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px}article{background:white;border:1px solid #dedbd2;border-radius:8px;padding:16px}button,input,select{font:inherit;max-width:100%;margin:5px 0;padding:8px}button{background:#173c30;color:white;border:0;border-radius:5px;cursor:pointer}label{display:block}article{min-width:0;overflow-wrap:anywhere}.record{border-top:1px solid #dedbd2;margin:8px 0;padding:5px}.record button{margin-right:4px}article span{display:block;font-size:13px}article strong{display:block;font-size:24px;margin-top:8px}.notice{border-left:4px solid #c6a66b;background:white;padding:12px}</style><header><small>SOCIAL SERVANT ZA</small><h1>Business Operating System</h1><div>Private staging • Synthetic operations and reports</div></header><main><p class="notice">No actual revenue, customer records or live payments. All external actions disabled.</p><nav aria-label="Modules"><a href="#crm">CRM</a><a href="#quotes">Quotations</a><a href="#finance">Finance</a><a href="#sales">Sales</a><a href="#projects">Projects</a><a href="#assistants">AI workforce</a><a href="#pending">Pending modules</a></nav><section id="crm"><h2>CRM simulations</h2><div class="grid">'+cards([['New enquiries',count(c.crm.new)],['Reviewing',count(c.crm.reviewing)],['Closed',count(c.crm.closed)]])+'</div></section><section id="quotes"><h2>Quotation simulations</h2><div class="grid">'+cards([['Drafts',count(c.quotations.draft)],['In review',count(c.quotations.inReview)],['Approved internally',count(c.quotations.approvedInternal)],['Rejected',count(c.quotations.rejected)],['Indicative once-off',rand(c.quotations.indicativeOnceCents)],['Indicative monthly',rand(c.quotations.indicativeMonthlyCents)]])+'</div><p>Non-rejected estimates only; not accepted contracts or revenue.</p></section><section id="finance"><h2>Financial simulations</h2><div class="grid">'+cards([['Invoiced',rand(r.finance.invoiced)],['Collected',rand(r.finance.received)],['Outstanding',rand(r.finance.outstanding)]])+'</div></section><section id="sales"><h2>Sales pipeline</h2><div class="grid">'+cards([['Identified',count(r.sales.identified)],['Qualified',count(r.sales.qualified)],['Proposal ready',count(r.sales.proposal_ready)],['Won (simulated)',count(r.sales.won)],['Lost',count(r.sales.lost)]])+'</div></section><section id="projects"><h2>Project delivery</h2><div class="grid">'+cards([['Active projects',count(r.projects.active)],['Completed',count(r.projects.completed)],['Blocked tasks',count(r.projects.blocked_tasks)],['Overdue tasks',count(r.projects.overdue_tasks)]])+'</div></section><section id="assistants"><h2>Assistant approvals</h2><div class="grid">'+cards([['Proposed',count(r.assistants.proposed)],['In review',count(r.assistants.in_review)],['Approved internally',count(r.assistants.approved)]])+'</div></section><section id="pending"><h2>Pending modules</h2><p>Individual CRM customer records, real customer acceptance, live payments, live AI and campaign publishing remain disabled.</p></section><p>Snapshot: '+esc(r.asOf)+'</p>'+ (workspace?ownerWorkspace():'<p>Owner workspace is disabled.</p>')+'</main></html>';
}
export function createPortalHandler(authenticate){
 return async(req,env)=>{
  const url=new URL(req.url);
  if(env.PORTAL_ENABLED!=='true'||env.ADMIN_ENABLED!=='true'||env.ENQUIRIES_ENABLED!=='false'||env.PORTAL_MODE!=='synthetic_staging')return json({error:'Not found'},404);
  if(!env.ADMIN_ORIGIN||url.origin!==env.ADMIN_ORIGIN||typeof authenticate!=='function')return json({error:'Forbidden'},403);
  if(!['/admin','/api/admin/executive','/api/admin/commercial'].includes(url.pathname))return json({error:'Not found'},404);
  if(req.method!=='GET')return json({error:'Method not allowed'},405);
  try{
   const identity=await authenticate(req,env);if(!identity?.subject)return json({error:'Forbidden'},403);
   if(!env.DB)return json({error:'Unavailable'},503);
   if(url.pathname==='/api/admin/commercial')return json(await commercialSummary(env.DB));
   const report=await executiveReport(env.DB);
   if(url.pathname==='/api/admin/executive')return json(report);
   const workspace=env.OWNER_WORKSPACE_ENABLED==='true'&&env.QUOTATION_WORKFLOW_ENABLED==='true';
   return new Response(render(report,await commercialSummary(env.DB),workspace),{headers:{...headers,...(workspace?{'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}:{}),'Content-Type':'text/html; charset=utf-8'}});
  }catch{return json({error:'Unavailable'},503)}
 };
}
