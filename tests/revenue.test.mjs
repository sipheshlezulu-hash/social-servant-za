import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {shortlist,refreshRevenue,handleRevenue} from '../src/revenue.mjs';
import {campaign,planText,officialLink} from '../public/revenue.mjs';
const now=Date.parse('2026-12-30T10:30:00Z'),release=(id,title,status='active',closing='2027-01-20T10:00:00+02:00',date='2026-12-28T10:00:00Z')=>({ocid:'ocds-9t57fa-'+id,date,tag:['tender'],tender:{id:'RFQ-'+id,title,status,tenderPeriod:{endDate:closing},description:'Not retained',contactPoint:{email:'do-not-store@example.org'}}});
const rows=[release('1','Website development'),release('2','Cleaning services'),release('3','AI automation','active','2026-12-29T10:00:00Z'),release('4','Software development'),release('4','Software development','cancelled','2027-01-20T10:00:00Z','2026-12-29T10:00:00Z'),release('5','Cloud hosting')];
const matches=shortlist(rows,now);assert.equal(matches.length,2);assert.ok(matches.every(r=>r.source.startsWith('https://ocds-api.etenders.gov.za/')));assert.ok(!JSON.stringify(matches).includes('do-not-store'));assert.ok(!JSON.stringify(matches).includes('description'));assert.equal(shortlist([release('x','Website development','unknown')],now).length,0);
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(new URL('../migrations/0004_revenue_scan.sql',import.meta.url),'utf8'));db.exec('CREATE TABLE ss_commercial_ai(day TEXT, answer TEXT)');const adapter={prepare(q){let args=[];const s=db.prepare(q);return{bind(...a){args=a;return this},async first(){return s.get(...args)??null},async run(){return s.run(...args)}}}};
let calls=0;const env={SIGNAL_DB:adapter};const fetcher=async url=>{calls++;assert.ok(url.startsWith('https://ocds-api.etenders.gov.za/api/OCDSReleases?'));assert.ok(url.includes('PageSize=50'));return new Response(JSON.stringify({releases:rows}))};
const result=await refreshRevenue(env,now,fetcher);assert.equal(result.status,'ok');assert.equal(result.count,2);assert.equal(calls,1);assert.equal((await refreshRevenue(env,now,fetcher)).status,'already-claimed');assert.equal(calls,1);
const fail=await refreshRevenue(env,now+86400000,async()=>new Response('',{status:503}));assert.equal(fail.status,'error');assert.equal(fail.failure,'http-5xx');const status=await handleRevenue(new Request('https://ssza.example/api/revenue/status'),env);assert.equal((await status.json()).last.failure,'http-5xx');
let p=campaign('automation','LinkedIn',50000,5);assert.equal(p.value,14750);assert.equal(p.gap,35250);assert.equal(p.needed,17);assert.ok(planText(p).includes('not actual or guaranteed revenue'));assert.equal(campaign('management','Referral',10000,2).value,5380);assert.equal(officialLink('https://evil.example'),'https://data.etenders.gov.za/');
assert.equal((await handleRevenue(new Request('https://ssza.example/api/revenue/refresh',{method:'POST',headers:{Origin:'https://elsewhere.example'}}),env)).status,403);
assert.equal((await handleRevenue(new Request('https://ssza.example/api/revenue/refresh'),env)).status,405);
console.log('PASS: matching, deadlines, cancellation, data minimisation, daily claim, failure status, campaign calculations, same-origin refresh.');

