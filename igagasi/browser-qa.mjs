import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
import worker from './worker.js';
const server=http.createServer(async(req,res)=>{try{const r=await worker.fetch(new Request('http://127.0.0.1'+req.url,{method:req.method}));res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('error')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{for(const width of [360,768,1366]){
const page=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Content Security Policy|Refused to/.test(m.text()))errors.push(m.text())});
const url='http://127.0.0.1:'+server.address().port;
const go=async path=>{await page.locator('#nav a[href="'+path+'"]').click();assert.ok(page.url().endsWith(path));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+path)};
const create=async(kind,title)=>{await go('/studio');await page.locator('#kind').selectOption(kind);await page.locator('#title').fill(title);await page.locator('#brief').fill('An original fictional creative project.');await page.locator('[data-action=create]').click();assert.ok(page.url().endsWith('/library'));};
await page.goto(url);await page.locator('#ai-pilot summary').click();await page.locator('#ai-state').filter({hasText:'AI connected in locked mode'}).waitFor();assert.equal(await page.locator('#ai-run').isDisabled(),true);await page.locator('#ai-pilot summary').click();await create('music','Demo Sound');assert.equal(await page.locator('audio').count(),1);
await page.locator('audio').evaluate(a=>{a.preload='metadata';a.load()});for(let i=0;i<50;i++){if(await page.locator('audio').evaluate(a=>Number.isFinite(a.duration)))break;await new Promise(r=>setTimeout(r,100));}assert.equal(await page.locator('audio').evaluate(a=>a.duration),8);
await page.locator('[data-action=estimate]').click();assert.match(await page.locator('#credits').innerText(),/^55 simulated/);
await page.locator('[data-action=estimate]').click();assert.match(await page.locator('#credits').innerText(),/^55 simulated/);
const [d]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action=audio]').click()]);assert.equal(d.suggestedFilename(),'igagasi-sketch-1.wav');assert.equal(await d.failure(),null);
await page.locator('[data-action=playlist]').click();await go('/discover');assert.equal(await page.locator('audio').count(),1);await go('/library');await page.locator('[data-action=listing]').click();assert.match(await page.locator('#screen').innerText(),/Not listed for sale/);
await create('film','Demo Film');assert.equal(await page.locator('canvas').count(),1);const [png]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action=art]').click()]);assert.match(png.suggestedFilename(),/\.png$/);assert.equal(await png.failure(),null);
await go('/distribution');assert.match(await page.locator('#screen').innerText(),/Nothing is submitted/);await go('/plans');await page.locator('[data-action=plan][data-id="Artist Pro"]').click();assert.match(await page.locator('#credits').innerText(),/^200 simulated/);
const [pack]=await Promise.all([page.waitForEvent('download'),page.locator('#save-pack').click()]);assert.equal(pack.suggestedFilename(),'igagasi-project-pack.json');const packPath=await pack.path();await page.reload();await page.locator('#pack-file').setInputFiles(packPath);await page.locator('#screen h2').filter({hasText:'My creative library'}).waitFor();assert.equal(await page.locator('#screen article').count(),2);assert.match(await page.locator('#credits').innerText(),/^200 simulated/);await go('/');assert.equal(errors.length,0,errors.join('\n'));await page.close();console.log('PASS '+width+'px: local routes, WAV metadata and download, canvas export, credits, playlist, draft listing, distribution and plans');
}}finally{await browser.close();server.close()}
