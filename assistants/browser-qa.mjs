import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import {chromium} from 'playwright';
import worker from './worker.js';
const endpoint='https://social-servant-za-assistant.sipheshle-zulu.workers.dev',official='https://social-servant-za.sipheshle-zulu.workers.dev';
const paths={'/':'index.html','/style.css':'style.css','/assistant.css':'assistant.css','/assistant.js':'assistant.js'};
const server=http.createServer(async(req,res)=>{const f=paths[req.url];if(!f){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':'application/javascript'});res.end(await readFile(new URL('../public/'+f,import.meta.url)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const health=await fetch(endpoint+'/health');assert.equal(health.status,200);assert.equal((await health.json()).ownerAIReady,false);
 const faq=await fetch(endpoint+'/api/faq?topic=packages',{headers:{Origin:official}});assert.equal(faq.status,200);assert.equal(faq.headers.get('Access-Control-Allow-Origin'),official);assert.match((await faq.json()).answer,/R4,490/);
 console.log('PASS remote health and FAQ (no model inference)');
 for(const width of [320,360,393,768,1366]){
 const mobile=width<600,page=await browser.newPage({viewport:{width,height:mobile?780:900},isMobile:mobile,hasTouch:mobile});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));let calls=0;
 await page.route(endpoint+'/**',async route=>{const req=route.request();const r=await worker.fetch(new Request(req.url(),{method:req.method(),headers:{Origin:official,...(req.method()==='POST'?{'Content-Type':'application/json'}:{})},...(req.postData()?{body:req.postData()}:{})}),{});calls++;await route.fulfill({status:r.status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},body:await r.text()})});
 await page.goto(url);assert.equal(await page.locator('form').count(),0);
 const toggle=page.locator('#ssza-chat-toggle'),panel=page.locator('#ssza-chat-panel');
 await toggle.click();assert.equal(await panel.isVisible(),true);
 await page.locator('[data-topic=packages]').click();await page.waitForFunction(()=>document.getElementById('ssza-chat-answer').textContent.includes('R4,490'));
 assert.equal(calls,1);assert.equal(await toggle.getAttribute('aria-expanded'),'true');
 const bounds=await panel.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1,'panel overflow');
 await page.locator('[data-topic=dala]').click();await page.waitForFunction(()=>document.getElementById('ssza-chat-answer').textContent.includes('practice studio'));
 assert.equal(calls,2);await page.locator('#ssza-owner-test > summary').click();await page.locator('#ssza-owner-send').click();assert.equal(calls,2,'owner request blocked without confirmation and token');
 await page.locator('#ssza-chat-close').click();assert.equal(await panel.isVisible(),false);assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 assert.equal(errors.length,0,errors.join('\n'));await page.close();console.log('PASS '+width+'px guide open, FAQ routing, close and private gate');
 }
}finally{await browser.close();server.close()}
