import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {getPlatformProxy} from 'wrangler';
import {createOwnerOperations} from '../src/owner-operations.js';
import {createQuotationWorkflow} from '../src/quotation-workflow.js';
import {ownerWorkspace,WORKSPACE_SCRIPT} from '../src/owner-workspace.js';

test('owner workspace connects synthetic operations in local D1',async()=>{
 const proxy=await getPlatformProxy({configPath:'wrangler.staging.jsonc',persist:false});
 try{
 const db=proxy.env.DB,dir=new URL('../migrations/',import.meta.url);
 const files=(await readdir(dir)).filter(f=>/^000[2-7]_.*\.sql$/.test(f)).sort();
 assert.equal(files.length,6);
 for(const file of files){const sql=await readFile(new URL(file,dir),'utf8');const stmts=sql.replace(/^--.*$/gm,'').trim().split(/;\s*(?=CREATE\s|$)/i).filter(x=>x.trim());await db.batch(stmts.map(x=>db.prepare(x)))}
 const origin='https://admin.example.invalid',identity=async()=>({subject:'DEMO-OWNER'});
 const env={DB:db,PORTAL_MODE:'synthetic_staging',PORTAL_ENABLED:'true',ADMIN_ENABLED:'true',ENQUIRIES_ENABLED:'false',QUOTATION_WORKFLOW_ENABLED:'true',OWNER_WORKSPACE_ENABLED:'true',ADMIN_ORIGIN:origin};
 const ops=createOwnerOperations(identity),quotes=createQuotationWorkflow(identity);
 const get=path=>new Request(origin+path);
 const post=(path,body,from=origin)=>new Request(origin+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const op='/api/admin/owner-operations',qp='/api/admin/quotation-workflow';
 const call=(data)=>ops(post(op,data),env),qcall=data=>quotes(post(qp,data),env);
 const ok=async(r,status)=>{assert.equal(r.status,status,await r.clone().text());return r.json()};
 assert.equal((await ops(get(op),{...env,OWNER_WORKSPACE_ENABLED:'false'})).status,404);
 assert.equal((await createOwnerOperations(async()=>null)(get(op),env)).status,403);
 assert.equal((await ops(post(op,{action:'proposal'},'https://wrong.invalid'),env)).status,403);
 assert.equal((await ops(get('/api/admin/workspace.js'),env)).status,200);
 assert.match(ownerWorkspace(),/create-quote/);assert.match(WORKSPACE_SCRIPT,/owner-operations/);
 assert.equal((await call({action:'project',serviceId:'starter',actor:'spoof'})).status,400);
 const q=await ok(await qcall({action:'create',items:[{id:'starter',subscription:true}]}),201);
 assert.equal((await call({action:'invoice',reference:q.reference})).status,409);
 await ok(await qcall({action:'transition',reference:q.reference,from:'draft',to:'in_review',version:0}),200);
 await ok(await qcall({action:'transition',reference:q.reference,from:'in_review',to:'approved_internal',version:1}),200);
 const inv=await ok(await call({action:'invoice',reference:q.reference}),200);
 assert.equal(inv.amount_cents,449000);assert.equal(inv.payable,false);
 assert.equal((await ok(await call({action:'invoice',reference:q.reference}),200)).reference,inv.reference);
 await ok(await call({action:'pay',reference:inv.reference}),200);
 assert.equal((await call({action:'pay',reference:inv.reference})).status,409);
 const prospect=await ok(await call({action:'prospect',serviceId:'starter'}),201);
 await ok(await call({action:'advance_prospect',reference:prospect.reference,from:'identified',to:'qualified',version:0}),200);
 const project=await ok(await call({action:'project',serviceId:'starter'}),201);
 await ok(await call({action:'delivery',kind:'project',reference:project.reference,from:'planned',to:'active',version:0}),200);
 for(const task of project.tasks){await ok(await call({action:'delivery',kind:'task',reference:task.reference,from:'pending',to:'in_progress',version:0}),200);await ok(await call({action:'delivery',kind:'task',reference:task.reference,from:'in_progress',to:'done',version:1}),200)}
 await ok(await call({action:'delivery',kind:'project',reference:project.reference,from:'active',to:'completed',version:1}),200);
 const proposal=await ok(await call({action:'proposal'}),201);
 await ok(await call({action:'review_proposal',reference:proposal.reference,from:'proposed',to:'in_review',version:0}),200);
 const approved=await ok(await call({action:'review_proposal',reference:proposal.reference,from:'in_review',to:'approved_internal',version:1}),200);
 assert.equal(approved.executionAllowed,false);
 const result=await ok(await ops(get(op),env),200);
 assert.equal(result.invoices.length,1);assert.equal(result.invoices[0].simulated_status,'paid');assert.equal(result.prospects[0].status,'qualified');assert.equal(result.projects[0].status,'completed');assert.equal(result.projects[0].tasks.length,4);assert.equal(result.proposals[0].status,'approved_internal');
 }finally{await proxy.dispose()}
});
