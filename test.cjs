const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+path.resolve(__dirname,'index.html'));
 await page.waitForFunction(()=>document.querySelector('#assetStatus').textContent==='1024 × 1024');
 assert.equal(await page.locator('#hp').innerText(),'HP 100 / 100');
 await page.locator('#game').click({position:{x:480,y:270}});
 assert.equal(await page.locator('#hp').innerText(),'HP 75 / 100');
 for(let i=0;i<3;i++) await page.keyboard.press('Space');
 assert.equal(await page.locator('#hp').innerText(),'HP 0 / 100');
 assert.equal(await page.locator('#kills').innerText(),'1');
 await page.locator('#reset').click();
 assert.equal(await page.locator('#hp').innerText(),'HP 100 / 100');
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'/tmp/mossvale-test.png'});
 console.log('PASS: PNG load / pointer attack / keyboard attack / defeat / respawn / console errors');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
