// Read-only synthetic executive report. No contact data or accounting claims.
// One SQL statement provides a consistent snapshot; all monetary values in cents.
export const REPORT_SQL=`WITH cutoff AS (SELECT ? AS at),
 f AS (SELECT COUNT(*) AS invoices,COALESCE(SUM(amount_cents),0) AS invoiced,COALESCE(SUM(simulated_paid_cents),0) AS received,COALESCE(SUM(simulated_balance_cents),0) AS outstanding FROM invoice_simulation_balances,cutoff WHERE expires_at>at),
 s AS (SELECT COUNT(*) AS prospects,COALESCE(SUM(status='identified'),0) AS identified,COALESCE(SUM(status='qualified'),0) AS qualified,COALESCE(SUM(status='proposal_ready'),0) AS proposal_ready,COALESCE(SUM(status='won_simulated'),0) AS won,COALESCE(SUM(status='lost'),0) AS lost FROM sales_prospect_simulations,cutoff WHERE expires_at>at),
 p AS (SELECT COUNT(*) AS projects,COALESCE(SUM(status='planned'),0) AS planned,COALESCE(SUM(status='active'),0) AS active,COALESCE(SUM(status='completed'),0) AS completed,COALESCE(SUM(status='cancelled'),0) AS cancelled FROM project_simulations,cutoff WHERE expires_at>at),
 t AS (SELECT COUNT(*) AS active_tasks,COALESCE(SUM(t.status='done'),0) AS done_tasks,COALESCE(SUM(t.status='blocked'),0) AS blocked_tasks,COALESCE(SUM(t.status!='done' AND t.due_at<at),0) AS overdue_tasks FROM project_task_simulations t JOIN project_simulations p ON p.reference=t.project_reference,cutoff WHERE p.expires_at>at AND p.status='active'),
 a AS (SELECT COUNT(*) AS proposals,COALESCE(SUM(status='proposed'),0) AS proposed,COALESCE(SUM(status='in_review'),0) AS in_review,COALESCE(SUM(status='approved_internal'),0) AS approved,COALESCE(SUM(status='rejected'),0) AS rejected FROM assistant_proposals,cutoff WHERE expires_at>at AND synthetic=1 AND execution_allowed=0)
 SELECT * FROM f CROSS JOIN s CROSS JOIN p CROSS JOIN t CROSS JOIN a`;
const ratio=(n,d)=>d?Math.round(n/d*10000)/100:null;
const groups={finance:['invoices','invoiced','received','outstanding'],sales:['prospects','identified','qualified','proposal_ready','won','lost'],projects:['projects','planned','active','completed','cancelled','active_tasks','done_tasks','blocked_tasks','overdue_tasks'],assistants:['proposals','proposed','in_review','approved','rejected']};
export async function executiveReport(db,now=new Date().toISOString()){
 const asOf=new Date(now).toISOString();
 const row=await db.prepare(REPORT_SQL).bind(asOf).first();
 if(!row)throw new Error('Report unavailable');
 const data={};for(const [group,keys] of Object.entries(groups)){data[group]={};for(const key of keys){const n=row[key];if(!Number.isSafeInteger(n)||n<0)throw new Error('Invalid aggregate: '+key);data[group][key]=n}}
 const {finance:f,sales:s,projects:p,assistants:a}=data;
 if(f.invoiced!==f.received+f.outstanding||s.prospects!==s.identified+s.qualified+s.proposal_ready+s.won+s.lost||p.projects!==p.planned+p.active+p.completed+p.cancelled||p.done_tasks+p.blocked_tasks>p.active_tasks||p.overdue_tasks>p.active_tasks-p.done_tasks||a.proposals!==a.proposed+a.in_review+a.approved+a.rejected)throw new Error('Aggregate reconciliation failed');
 return {organisation:'SOCIAL SERVANT ZA',synthetic:true,asOf,currency:'ZAR',...data,metrics:{collectionPercent:ratio(f.received,f.invoiced),closedOpportunityWinPercent:ratio(s.won,s.won+s.lost),activeTaskCompletionPercent:ratio(p.done_tasks,p.active_tasks)},alerts:[...(f.outstanding?['simulated_outstanding_balance']:[]),...(p.blocked_tasks?['blocked_tasks']:[]),...(p.overdue_tasks?['overdue_tasks']:[]),...(a.proposed+a.in_review?['assistant_review_pending']:[])],expenses:null,profit:null,executionAllowed:false};
}
