// Private synthetic staging retention only; never call on production.
export const RETENTION_RULES=Object.freeze([
 ["checkout_simulations","reference GLOB 'SSZA-P-TEST-*'"],
 ["invoice_simulations","reference GLOB 'SSZA-I-TEST-*'"],
 ["assistant_proposals","reference GLOB 'SSZA-A-TEST-*' AND synthetic=1"],
 ["sales_prospect_simulations","reference GLOB 'DEMO-*'"],
 ["project_simulations","reference GLOB 'DEMO-P-*'"],
 ["quote_drafts","reference GLOB 'SSZA-Q-TEST-*'"]
].map(Object.freeze));
export async function purgeSyntheticStaging(env,now=new Date().toISOString()){
 if(env.PORTAL_MODE!=='synthetic_staging'||env.ENQUIRIES_ENABLED!=='false'||env.SYNTHETIC_PURGE_ENABLED!=='true')return {enabled:false};
 if(!env.DB)throw Error('Staging DB unavailable');
 const cutoff=new Date(now).toISOString();
 const statements=RETENTION_RULES.map(([table,filter])=>env.DB.prepare('DELETE FROM '+table+' WHERE ('+filter+') AND expires_at<=?').bind(cutoff));
 await env.DB.batch(statements);
 return {enabled:true,tableCount:statements.length};
}
