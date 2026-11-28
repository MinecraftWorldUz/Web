import { chromium, firefox, webkit, devices } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.MW_TEST_URL||'http://127.0.0.1:4173/';
const configs=[
 ['Desktop Chromium',chromium,{viewport:{width:1366,height:768}}],
 ['Android emulation',chromium,devices['Pixel 7']],
 ['iPhone emulation',webkit,devices['iPhone 13']],
 ['Tablet emulation',webkit,devices['iPad Mini']],
 ['Desktop Firefox',firefox,{viewport:{width:1440,height:900}}]
];
let failures=0;
for(const [name,engine,options] of configs){
 let browser;
 try{
  browser=await engine.launch();
  const context=await browser.newContext(options),page=await context.newPage();
  const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});
  assert(response?.ok(),'HTTP response failed');
  await page.locator('#app').waitFor({state:'attached'});
  await page.locator('.version-pill').waitFor({state:'visible'});
  assert.equal((await page.locator('.version-pill').textContent()).trim(),'v2.4');
  assert.match(await page.title(),/2\.4/);
  await page.locator('nav.bottom button[data-go="community"]').waitFor({state:'visible'});
  await page.locator('nav.bottom button[data-go="chat"]').waitFor({state:'visible'});
  assert(await page.locator('nav.bottom button').count()>=5);
  await page.locator('[data-mw24="search"]').waitFor({state:'visible'});
  for(const width of [320,360,390,430]){
    const sample=await browser.newContext({viewport:{width,height:800}});
    try{
      const p=await sample.newPage();await p.goto(base,{waitUntil:'domcontentloaded'});
      const result=await p.locator('.top').evaluate(h=>{
        const box=s=>h.querySelector(s).getBoundingClientRect();
        const brand=box('.brand-word'),version=box('.version-pill'),actions=box('.head-actions'),header=h.getBoundingClientRect();
        return Math.max(brand.right,version.right)<=actions.left+1&&actions.right<=header.right+1&&brand.bottom<=version.top+1;
      });
      assert(result,'Header overlap at '+width+'px');
    }finally{await sample.close();}
  }
  const layout=await page.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert(layout.width<=layout.viewport+2,'Horizontal overflow: '+JSON.stringify(layout));
  // Isolated layout fixture; no production account or private messages required.
  const css=await (await page.request.get(new URL('mw21-layout.css',base).href)).text();
  const fixture=await context.newPage();
  await fixture.setContent('<main id="app" class="mw11-chat-page"><div id="msgs" data-mw-theme="snow"><div class="mw-theme-particles"><span class="mw-theme-particle"></span></div></div></main>');
  await fixture.addStyleTag({content:css});
  const bg=await fixture.locator('#msgs').evaluate(el=>({animation:getComputedStyle(el).animationName,attachment:getComputedStyle(el).backgroundAttachment}));
  assert.equal(bg.animation,'none','Chat background must not repaint continuously');
  assert.equal(bg.attachment,'scroll','Chat background must not span full scroll content');
  await fixture.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await fixture.locator('.mw-theme-particles').evaluate(el=>getComputedStyle(el).display),'none');
  await fixture.close();
  console.log('PASS '+name);
 }catch(e){failures++;console.error('FAIL '+name+': '+e.message);}
 finally{await browser?.close();}
}
if(failures)process.exitCode=1;
