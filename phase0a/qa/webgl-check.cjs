/* Real browser renderer evidence; no game code or user profile changes. */
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execSync} = require('node:child_process');
const url = process.env.MOSSVALE_QA_URL || 'http://127.0.0.1:5173/';
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mossvale-webgl-'));
const report = {url, output:out, host:os.platform(), version:null, tests:[], errors:[], status:'NOT_TESTED'};
try {report.version = execSync('git rev-parse HEAD',{encoding:'utf8'}).trim();} catch {}
function save(){fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
async function main(){
 let browser;
 const channels = process.env.MOSSVALE_QA_CHANNEL ? [process.env.MOSSVALE_QA_CHANNEL] : ['chrome','msedge'];
 try {
  for(const channel of channels){
   try {browser=await chromium.launch({channel,headless:false});report.channel=channel;break;}
   catch(e){report.errors.push({stage:'launch',channel,error:e.message});}
  }
  if(!browser) throw Error('Chrome/Edge could not be launched. No software-rendered substitute.');
  report.browserVersion=browser.version();
  for(const [width,height] of [[1280,720],[1920,1080]]){
   const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,...(process.env.MOSSVALE_QA_VIDEO==='1'?{recordVideo:{dir:out,size:{width,height}}}:{})});
   const page=await context.newPage();
   const scene={width,height,screenshots:[],errors:[]};report.tests.push(scene);
   try{
    page.on('pageerror',e=>scene.errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')scene.errors.push(m.text());});
    await page.goto(url,{waitUntil:'load'});
    await page.locator('#view canvas').waitFor({timeout:15000});
    await page.waitForFunction(()=>document.querySelector('#backend')?.textContent!=='描画方式を確認中');
    scene.backend=await page.locator('#backend').innerText();
    scene.gl=await page.locator('#view canvas').evaluate(canvas=>{
     const gl=canvas.getContext('webgl2');
     if(!gl)return null;
     const info=gl.getExtension('WEBGL_debug_renderer_info');
     return {version:gl.getParameter(gl.VERSION),renderer:gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER),vendor:gl.getParameter(info?info.UNMASKED_VENDOR_WEBGL:gl.VENDOR)};
    });
    if(scene.backend.trim()!=='WebGL 2'||!scene.gl){throw Error('Game not using actual WebGL2: '+scene.backend);}
    if(/swiftshader|llvmpipe|software|softpipe|basic render/i.test(scene.gl.renderer))throw Error('Software GPU backend: '+scene.gl.renderer);
    scene.hardwareIdentified=/nvidia|geforce|radeon|amd|intel|apple|adreno|mali/i.test(scene.gl.renderer);
    for(const place of ['start','bridge','ridge']){
     for(const projection of ['ortho','persp']){
      for(const avatar of ['model','sprite']){
       await page.locator('[data-place="'+place+'"]').click();
       await page.locator('#'+projection).click();
       await page.locator('#'+avatar).click();
       await page.waitForTimeout(450);
       const filename=width+'x'+height+'-'+place+'-'+projection+'-'+avatar+'.png';
       await page.screenshot({path:path.join(out,filename)});
       scene.screenshots.push(filename);
      }
     }
    }
    await page.locator('[data-place="start"]').click();
    await page.locator('#ortho').click();
    await page.locator('#model').click();
    await page.waitForTimeout(500);
    scene.before=await page.locator('#stats').innerText();
    await page.keyboard.down('KeyW');
    try {await page.waitForTimeout(1600);} finally{await page.keyboard.up('KeyW');}
    await page.waitForTimeout(500);
    scene.after=await page.locator('#stats').innerText();
    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    scene.pause=await page.locator('#status').innerText();
    await page.screenshot({path:path.join(out,width+'x'+height+'-pause.png')});
    await page.keyboard.press('Escape');
    scene.frames=await page.evaluate(()=>new Promise(resolve=>{
      let prev=performance.now(),start=prev,frame=[];
      function tick(t){frame.push(t-prev);prev=t;if(t-start<10000){requestAnimationFrame(tick);return;}
       frame.sort((a,b)=>a-b);resolve({seconds:(t-start)/1000,count:frame.length,medianMs:frame[Math.floor(frame.length*.5)],p95Ms:frame[Math.floor(frame.length*.95)]});}
      requestAnimationFrame(tick);
    }));
    scene.status='EVIDENCE_CAPTURED';
   }catch(e){scene.status='BLOCKED';scene.errors.push(e.message);}
   finally {await context.close();save();}
  }
  report.status=report.tests.every(s=>s.status==='EVIDENCE_CAPTURED'&&s.hardwareIdentified)?'GPU_EVIDENCE_CAPTURED_NOT_QUALITY_APPROVED':'BLOCKED_OR_GPU_UNVERIFIED';
 }catch(e){report.errors.push({stage:'test',error:e.message});report.status='BLOCKED';}
 finally {if(browser) await browser.close();save();console.log(JSON.stringify(report,null,2));}
 if(report.status!=='GPU_EVIDENCE_CAPTURED_NOT_QUALITY_APPROVED')process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
