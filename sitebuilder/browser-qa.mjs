import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
import worker from './worker.js';
const server=http.createServer(async(req,res)=>{try{const r=await worker.fetch(new Request('http://127.0.0.1'+req.url,{method:req.method}));res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('error')}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [320,360,393,768,1366]){
 const mobile=width<600;
 const page=await browser.newPage({viewport:{width,height:mobile?800:900},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Content Security Policy|Refused to apply|Refused to execute/.test(m.text()))errors.push(m.text())});
 const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow '+width);
 const canvas=()=>page.locator('#preview');
 await page.goto(url);assert.ok(await page.locator('img[src="/logo.webp"]').evaluate(async e=>{await e.decode();return e.naturalWidth===88}),'approved logo loads');await page.locator('#name').fill('Demo Studio');
 await page.locator('#headline').fill('A mobile-first website with an exceptionally long headline and a creative vision');
 await page.locator('#panel-edit #about').fill('A fictional business. '.repeat(16));
 await page.locator('#panel-edit #services').fill('Design, Strategy, Consulting, Photography, Creative workshops');
 await overflow();await page.locator('#apply').click();await page.locator('#preview h1').waitFor();assert.match(await page.locator('#preview h1').innerText(),/mobile-first/);
 assert.equal(await page.locator('iframe').count(),0);
 assert.equal(await page.locator('#panel-edit:visible, #panel-style:visible, #panel-preview:visible').count(),1);
 await overflow();
 for(const device of ['phone','tablet','desktop']){
 await page.locator('[data-device='+device+']').click();await overflow();
 const metrics=await canvas().evaluate(e=>({w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight,hero:getComputedStyle(e.shadowRoot.querySelector('.hero')).gridTemplateColumns}));
 assert.ok(metrics.sw<=metrics.w+1,'canvas overflow '+width+' '+device);
 assert.ok(metrics.sh<=metrics.h+1,'nested scroll '+width+' '+device);
 if(device==='phone'){assert.ok(metrics.w<=390);assert.equal(metrics.hero.trim().split(/\s+/).length,1)}
 }
 await page.locator('#preview a.cta').click();assert.ok(await page.evaluate(()=>scrollY>0),'canvas navigation scrolls document');
 await page.locator('#back-design').click();await page.locator('[data-theme=ocean]').click();await page.locator('#show-about').uncheck();await page.locator('#design-preview').click();assert.equal(await page.locator('#preview #about').count(),0);await overflow();
 await page.locator('#undo').click();assert.equal(await page.locator('#preview #about').count(),1);
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);assert.equal(download.suggestedFilename(),'demo-studio.html');assert.equal(await download.failure(),null);
 await page.locator('#reset').click();assert.equal(await page.locator('#name').inputValue(),'Nuru Creatives');await page.locator('#local-assets summary').click();await page.locator('#asset-file').setInputFiles({name:'brief.txt',mimeType:'text/plain',buffer:Buffer.from('Fictional creative brief <script>')});await page.locator('#asset-status').filter({hasText:'Local text loaded'}).waitFor();await page.locator('#asset-apply').click();assert.equal(await page.locator('#panel-edit #about').inputValue(),'Fictional creative brief <script>');await page.locator('#asset-clear').click();await page.locator('#local-assets summary').click();await page.locator('#reset').click();
 if(width===360){const target='https://social-servant-za-assistant.sipheshle-zulu.workers.dev/api/draft';let calls=0;await page.route(target,async route=>{const q=route.request();const body=q.postDataJSON();assert.deepEqual(Object.keys(body).sort(),['idea','sector','synthetic']);assert.equal(body.synthetic,true);assert.equal(body.idea,'Fictional fashion boutique');calls++;await route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},json:{mode:'ai-draft',draft:{headline:'Make it yours',about:'A fictional boutique.',services:'Design, Retail',theme:'warm',font:'editorial',layout:'center'}}})});await page.locator('details.assistant > summary').click();await page.locator('#idea').fill('Fictional fashion boutique');await page.locator('#owner-ai > summary').click();await page.locator('#ai-token').fill('synthetic-owner-token-only-for-tests');await page.locator('#ai-confirm').check();await page.locator('#ai-create').click();await page.locator('#ai-status').filter({hasText:'applied locally'}).waitFor();assert.equal(calls,1);assert.equal(await page.locator('#headline').inputValue(),'Make it yours');assert.equal(await page.locator('#ai-token').inputValue(),'');console.log('PASS mocked owner AI draft integration (no live inference)');await page.locator('#reset').click();}assert.equal(errors.length,0,errors.join('\n'));
 await page.screenshot({path:'dala-'+width+'.png',fullPage:true});await page.close();console.log('PASS '+width+'px: editing, device widths, single scroll, design, undo, export, reset');
 }
}finally{await browser.close();server.close()}
