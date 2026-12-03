import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import production,{createHandler} from '../src/worker.js';
globalThis.crypto ??= webcrypto;
const host='social-servant-za.sipheshle-zulu.workers.dev', url='https://'+host+'/api/enquiries';
const data={name:'Synthetic Tester',email:'test@example.invalid',service:'Landing Page',budget:'Not sure yet',description:'Synthetic test only',token:'dummy',privacyAcknowledged:true};
const request=(body=data,headers={},method='POST')=>new Request(url,{method,headers:{Origin:'https://'+host,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...headers},...(method==='POST'?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
function fixture(result={success:true,hostname:host,action:'enquiry'}){
 let hits=0,inserts=[],deletions=[];
 const env={ENQUIRIES_ENABLED:'true',TURNSTILE_SECRET:'fake-test-only',RATE_LIMIT_SECRET:'fake-test-only',PRIVACY_VERSION:'test-v1',DB:{prepare(sql){return {bind(...args){return {async first(){assert.match(sql,/rate_limits/);return ++hits<=5?{hits}:null},async run(){assert.match(sql,/INSERT INTO enquiries/);assert.equal(args.length,9);inserts.push(args);return {success:true}},sql,args}}}},async batch(stmts){deletions.push(...stmts)}},ASSETS:{fetch:()=>new Response('static')}};
 const handler=createHandler({enabled:true,verify:async()=>Response.json(result)});
 return {handler,env,inserts,deletions};
}
test('production is disabled even with enabled environment',async()=>{const {env,inserts}=fixture();assert.equal((await production.fetch(request(),env)).status,503);assert.equal(inserts.length,0)});
test('static assets still served',async()=>{const {env}=fixture();assert.equal(await (await production.fetch(new Request('https://'+host+'/'),env)).text(),'static')});
test('input, origin, method and secrets fail closed',async()=>{const {env,handler,inserts}=fixture();for(const [req,status] of [[request({}, {}, 'GET'),405],[request(data,{Origin:'https://example.invalid'}),403],[request('bad json'),400],[request({...data,service:'unlisted'}),400],[request({...data,privacyAcknowledged:false}),400],[request({...data,description:'x'.repeat(9000)}),413]])assert.equal((await handler.fetch(req,env)).status,status);assert.equal((await handler.fetch(request(),{...env,TURNSTILE_SECRET:''})).status,503);assert.equal(inserts.length,0)});
test('challenge failure and hostname/action mismatch rejected',async()=>{for(const result of [{success:false},{success:true,hostname:'example.invalid',action:'enquiry'},{success:true,hostname:host,action:'wrong'}]){const {handler,env,inserts}=fixture(result);assert.equal((await handler.fetch(request(),env)).status,403);assert.equal(inserts.length,0)}});
test('valid synthetic input and sixth attempt rejected',async()=>{const {handler,env,inserts}=fixture();for(let i=0;i<5;i++)assert.equal((await handler.fetch(request(),env)).status,201);assert.equal((await handler.fetch(request(),env)).status,429);assert.equal(inserts.length,5);assert.equal(inserts[0][8],'test-v1')});
test('cleanup runs while collection disabled',async()=>{const {env,deletions}=fixture();await production.scheduled({},env);assert.equal(deletions.length,2);assert.match(deletions[0].sql,/DELETE FROM enquiries/);assert.match(deletions[1].sql,/DELETE FROM rate_limits/)});
