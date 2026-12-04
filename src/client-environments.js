// Synthetic provisioning plans only. No network calls, secrets or resource creation.
const slug=/^demo-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const packages=new Set(['starter','professional','enterprise']);
const reserved=new Set(['7f0ce06c-64ee-4050-9762-a46116109192','273325fe-da11-4d80-a574-9dd5518496ef']);
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
export function planClientEnvironments(requests,{reservedDatabaseIds=[]}={}){
 if(!Array.isArray(requests)||requests.length<1||requests.length>25||!Array.isArray(reservedDatabaseIds)||reservedDatabaseIds.some(x=>typeof x!=='string'||!uuid.test(x)))throw new TypeError('Invalid planning input');
 const usedSlugs=new Set(),usedDb=new Set([...reserved,...reservedDatabaseIds]);
 return requests.map(r=>{
  if(!exact(r,['slug','package','databaseId','synthetic'])||r.synthetic!==true||typeof r.slug!=='string'||r.slug.length>32||!slug.test(r.slug)||!packages.has(r.package)||typeof r.databaseId!=='string'||!uuid.test(r.databaseId)||r.databaseId==='00000000-0000-0000-0000-000000000000')throw new TypeError('Invalid synthetic client');
  if(usedSlugs.has(r.slug)||usedDb.has(r.databaseId))throw new TypeError('Duplicate or reserved client resource');
  usedSlugs.add(r.slug);usedDb.add(r.databaseId);
  const name='ssza-client-'+r.slug;
  return {organisation:'SOCIAL SERVANT ZA',synthetic:true,client:r.slug,package:r.package,provisionAllowed:false,requiresHumanApproval:true,worker:{name,workers_dev:false,preview_urls:false,vars:{CLIENT_ID:r.slug,PORTAL_ENABLED:'false',ADMIN_ENABLED:'false',ENQUIRIES_ENABLED:'false',PAYMENTS_ENABLED:'false',AI_EXECUTION_ENABLED:'false',SYNTHETIC_PURGE_ENABLED:'false',PORTAL_MODE:'synthetic_staging'},d1_databases:[{binding:'DB',database_name:name+'-db',database_id:r.databaseId}]}};
 });
}
// Bindings must be supplied by the selected environment, never chosen by client-supplied IDs.
export function checkClientContext(env,identity){
 if(!env||!identity||env.PORTAL_MODE!=='synthetic_staging'||env.CLIENT_ID!==identity.clientId||typeof env.CLIENT_ID!=='string'||!slug.test(env.CLIENT_ID)||typeof identity.subject!=='string'||!identity.subject||identity.verified!==true||identity.synthetic!==true||!env.DB)return null;
 // Only used after independently verified signed identity. No user-controlled header mapping.
 return {clientId:env.CLIENT_ID,db:env.DB,subject:identity.subject,synthetic:true,executionAllowed:false};
}
