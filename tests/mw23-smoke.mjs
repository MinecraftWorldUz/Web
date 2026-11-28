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
  assert.equal((await page.locator('.version-pill').textContent()).trim(),'v2.3');
  assert.match(await page.title(),/2\.3/);
  await page.locator('nav.bottom button[data-go="community"]').waitFor({state:'visible'});
  await page.locator('nav.bottom button[data-go="chat"]').waitFor({state:'visible'});
  assert(await page.locator('nav.bottom button').count()>=5);
  const layout=await page.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert(layout.width<=layout.viewport+2,'Horizontal overflow: '+JSON.stringify(layout));
  console.log('PASS '+name);
 }catch(e){failures++;console.error('FAIL '+name+': '+e.message);}
 finally{await browser?.close();}
}
if(failures)process.exitCode=1;
