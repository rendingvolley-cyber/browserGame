// Real Three.js WebGL2 on Chromium/SwiftShader. Visual evidence only, NOT hardware FPS.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve(process.env.MOSSVALE_QA_OUT || '../webgl-ci-evidence');
const report = { revision: process.env.GITHUB_SHA || 'local', engine: 'Chromium + ANGLE SwiftShader', status: 'BLOCKED', hardwarePerformance: 'NOT_TESTED', scenes: [], errors: [] };
fs.mkdirSync(output, {recursive:true});
const save = () => fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
async function run(){
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  report.browserVersion=browser.version();
  for(const [width,height] of [[1280,720],[1920,1080]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
   const scene={width,height,images:[],errors:[]};
   report.scenes.push(scene);
   try{
    page.on('pageerror',e=>scene.errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error')scene.errors.push(msg.text());});
    await page.goto('http://127.0.0.1:5173/',{waitUntil:'load'});
    await page.locator('#view canvas').waitFor({timeout:15000});
    await page.waitForFunction(()=>document.querySelector('#backend')?.textContent!=='描画方式を確認中');
    scene.backend=await page.locator('#backend').innerText();
    scene.gl=await page.locator('#view canvas').evaluate(c=>{
     const g=c.getContext('webgl2');if(!g)return null;
     const i=g.getExtension('WEBGL_debug_renderer_info');
     return {version:g.getParameter(g.VERSION),renderer:g.getParameter(i?i.UNMASKED_RENDERER_WEBGL:g.RENDERER)};
    });
    if(scene.backend.trim()!=='WebGL 2'||!scene.gl)throw Error('Three.js actual WebGL2 renderer unavailable: '+scene.backend);
    const positions={start:'位置 -8.0, 1.5',bridge:'位置 0.0, 1.5',ridge:'位置 9.0, -6.0'};
    async function waitRendered(place,projection,avatar){
      const expected=projection==='ortho'?'平行':'透視';
      const person=avatar==='model'?'3D':'2D';
      await page.waitForFunction(({position,label})=>{
        const stats=document.querySelector('#stats')?.textContent||'';
        return stats.includes(position)&&stats.includes(label);
      },{position:positions[place],label:expected+' / '+person},{timeout:20000});
    }
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.museProps==='ready',{},{timeout:20000});
    scene.museProps=await page.locator('#view').getAttribute('data-muse-props');
    scene.masonry=await page.locator('#view').getAttribute('data-masonry');if(scene.masonry!=='continuous')throw Error('Continuous masonry not loaded');
    for(const place of ['start','bridge','ridge']){
     for(const projection of ['ortho','persp']){
      for(const avatar of ['model','sprite']){
       await page.locator('[data-place="'+place+'"]').click();
       await page.locator('#'+projection).click();
       await page.locator('#'+avatar).click();
       await waitRendered(place,projection,avatar);
       const name=width+'x'+height+'-'+place+'-'+projection+'-'+avatar+'.png';
       await page.screenshot({path:path.join(output,name),timeout:30000});
       scene.images.push(name);
      }
     }
    }
    await page.locator('[data-place="start"]').click();
    await page.locator('#ortho').click();
    await page.locator('#model').click();
    await waitRendered('start','ortho','model');
    scene.before=await page.locator('#stats').innerText();
    await page.keyboard.down('KeyW');try{await page.waitForTimeout(1700);}finally{await page.keyboard.up('KeyW');}
    await page.waitForTimeout(400);
    scene.after=await page.locator('#stats').innerText();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    scene.pause=await page.locator('#status').innerText();
    scene.status='VISUAL_EVIDENCE_CAPTURED';
   }catch(e){scene.status='BLOCKED';scene.errors.push(e.message);}
   finally{await page.close();save();}
  }
  if(report.scenes.every(s=>s.status==='VISUAL_EVIDENCE_CAPTURED'))report.status='WEBGL2_VISUAL_EVIDENCE_CAPTURED_NOT_QUALITY_APPROVED';
 }catch(e){report.errors.push(e.message);}
 finally{if(browser)await browser.close();save();console.log(JSON.stringify(report,null,2));}
 if(report.status==='BLOCKED')process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
