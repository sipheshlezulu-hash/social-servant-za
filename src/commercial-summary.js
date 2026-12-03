// Read-only staging summaries. Only explicitly marked demo references; no contact fields.
export const COMMERCIAL_SQL=`WITH cutoff AS (SELECT ? AS at),
 c AS (SELECT COUNT(*) AS leads,COALESCE(SUM(status='new'),0) AS new_leads,COALESCE(SUM(status='reviewing'),0) AS reviewing,COALESCE(SUM(status='closed'),0) AS closed FROM enquiries,cutoff WHERE id GLOB 'ssza-demo-*' AND expires_at>at),
 q AS (SELECT COUNT(*) AS quotes,COALESCE(SUM(status='draft'),0) AS drafts,COALESCE(SUM(status='in_review'),0) AS in_review,COALESCE(SUM(status='approved_internal'),0) AS approved,COALESCE(SUM(status='rejected'),0) AS rejected,COALESCE(SUM(CASE WHEN status!='rejected' THEN once_cents ELSE 0 END),0) AS indicative_once_cents,COALESCE(SUM(CASE WHEN status!='rejected' THEN monthly_cents ELSE 0 END),0) AS indicative_monthly_cents FROM quote_drafts,cutoff WHERE reference GLOB 'SSZA-Q-TEST-*' AND expires_at>at)
 SELECT * FROM c CROSS JOIN q`;
export async function commercialSummary(db,now=new Date().toISOString()){
 const asOf=new Date(now).toISOString(),r=await db.prepare(COMMERCIAL_SQL).bind(asOf).first();
 const fields=['leads','new_leads','reviewing','closed','quotes','drafts','in_review','approved','rejected','indicative_once_cents','indicative_monthly_cents'];
 if(!r||fields.some(k=>!Number.isSafeInteger(r[k])||r[k]<0)||r.leads!==r.new_leads+r.reviewing+r.closed||r.quotes!==r.drafts+r.in_review+r.approved+r.rejected)throw new Error('Invalid commercial summary');
 return {organisation:'SOCIAL SERVANT ZA',synthetic:true,asOf,currency:'ZAR',crm:{total:r.leads,new:r.new_leads,reviewing:r.reviewing,closed:r.closed},quotations:{total:r.quotes,draft:r.drafts,inReview:r.in_review,approvedInternal:r.approved,rejected:r.rejected,indicativeOnceCents:r.indicative_once_cents,indicativeMonthlyCents:r.indicative_monthly_cents},sendable:false,executionAllowed:false};
}
