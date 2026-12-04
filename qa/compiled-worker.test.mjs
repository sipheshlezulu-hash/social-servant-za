import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createTestHarness} from 'wrangler';

const dir=process.env.SSZA_BUILD_DIR||'/tmp/ssza-staging-build';
const files=(await readdir(dir)).filter(x=>x.endsWith('.js')||x.endsWith('.mjs'));
assert.equal(files.length,1,'expected one bundled Worker module');
const base={bindings:{ENQUIRIES_ENABLED:'false',PRIVACY_VERSION:'test-v1',PORTAL_MODE:'synthetic_staging',SYNTHETIC_PURGE_ENABLED:'false',PORTAL_ENABLED:'false',ADMIN_ENABLED:'false',QUOTATION_WORKFLOW_ENABLED:'false',OWNER_WORKSPACE_ENABLED:'false'}};
async function runtime(vars){
 const temp=await mkdtemp(join(tmpdir(),'ssza-worker-qa-'));
 const configPath=join(temp,'wrangler.json');
 await writeFile(configPath,JSON.stringify({name:'ssza-local-qa',main:join(dir,files[0]),compatibility_date:'2026-11-29',no_bundle:true,workers_dev:false,preview_urls:false,vars}));
 const server=createTestHarness({workers:[{configPath}]});
 try{await server.listen();return {dispatchFetch:(...args)=>server.getWorker('ssza-local-qa').fetch(...args),dispose:async()=>{try{await server.close()}finally{await rm(temp,{recursive:true,force:true})}}}}
 catch(e){try{await server.close()}finally{await rm(temp,{recursive:true,force:true})}throw e}
}
const origin='https://admin.example.invalid';
test('compiled staging Worker denies access by default',async()=>{
 const mf=await runtime(base.bindings);
 try {
 for(const path of ['/admin','/api/admin/executive','/api/admin/commercial','/api/admin/quotation-workflow','/api/admin/owner-operations','/api/admin/workspace.js','/api/payments','/']){
  const response=await mf.dispatchFetch(origin+path);
  assert.equal(response.status,404,path);
  assert.equal(response.headers.get('cache-control'),'no-store');
 }
 const enquiry=await mf.dispatchFetch(origin+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
 assert.equal(enquiry.status,503);
 } finally{await mf.dispose()}
});
test('compiled staging Worker rejects anonymous and spoofed administrator access',async()=>{
 const mf=await runtime({...base.bindings,PORTAL_ENABLED:'true',ADMIN_ENABLED:'true',QUOTATION_WORKFLOW_ENABLED:'true',OWNER_WORKSPACE_ENABLED:'true',ADMIN_ORIGIN:origin,TEAM_DOMAIN:'https://ssza-demo.cloudflareaccess.com',POLICY_AUD:'demo-audience',ADMIN_EMAILS:'owner@example.invalid'});
 try{
 for(const path of ['/admin','/api/admin/executive','/api/admin/commercial','/api/admin/quotation-workflow','/api/admin/owner-operations','/api/admin/workspace.js']){
   const res=await mf.dispatchFetch(origin+path,{headers:{'Cf-Access-Authenticated-User-Email':'owner@example.invalid'}});
   assert.equal(res.status,403,path);
   assert.equal(res.headers.get('cache-control'),'no-store');
 }
 const malformed=await mf.dispatchFetch(origin+'/api/admin/executive',{headers:{'Cf-Access-Jwt-Assertion':'not-a-jwt'}});
 assert.equal(malformed.status,403);
 const wrongOrigin=await mf.dispatchFetch('https://wrong.example.invalid/admin');
 assert.equal(wrongOrigin.status,403);
 const write=await mf.dispatchFetch(origin+'/api/admin/commercial',{method:'POST'});
 assert.equal(write.status,405);
 }finally{await mf.dispose()}
});
