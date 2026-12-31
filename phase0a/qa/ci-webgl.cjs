// Real Three.js WebGL2 on Chromium/SwiftShader. Visual evidence only, NOT hardware FPS.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve(process.env.MOSSVALE_QA_OUT || '../webgl-ci-evidence');
const smokeMode = process.env.QA_VISUAL_SMOKE==='1'||(process.env.QA_VISUAL_SMOKE!=='0'&&process.env.GITHUB_REF_NAME==='qa/phase0a-r14-authored-valley');
const report = { revision: process.env.GITHUB_SHA || 'local', engine: 'Chromium + ANGLE SwiftShader', status: 'BLOCKED', hardwarePerformance: 'NOT_TESTED', scenes: [], errors: [] };
fs.mkdirSync(output, {recursive:true});
const save = () => fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
async function run(){
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  report.browserVersion=browser.version();
  const sizes=[[1280,720],[1920,1080]].filter(([w])=>!process.env.QA_WIDTH||w===Number(process.env.QA_WIDTH));if(!sizes.length)throw Error('Unknown QA_WIDTH');
  for(const [width,height] of sizes){
   const quick=smokeMode;
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,...(quick?{}:{recordVideo:{dir:output,size:{width,height}}})});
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
      const person=avatar==='model'?'3D':avatar==='sprite'?'骨格2D':'手描き2D';
      await page.waitForFunction(({position,label})=>{
        const stats=document.querySelector('#stats')?.textContent||'';
        return stats.includes(position)&&stats.includes(label);
      },{position:positions[place],label:expected+' / '+person},{timeout:20000});
    }
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.museProps==='ready',{},{timeout:20000});
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.rig==='ready',{},{timeout:30000});
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.painted==='ready',{},{timeout:30000});
    scene.painted=await page.locator('#view').getAttribute('data-painted');
    scene.rig=await page.locator('#view').getAttribute('data-rig');
    scene.environment=await page.locator('#view').getAttribute('data-environment');if(scene.environment!=='muse-r14-authored-valley')throw Error('Environment candidate missing');
    scene.museProps=await page.locator('#view').getAttribute('data-muse-props');
    scene.masonry=await page.locator('#view').getAttribute('data-masonry');if(scene.masonry!=='continuous')throw Error('Continuous masonry not loaded');
    if(quick){
      await page.waitForFunction(()=>document.querySelector('#view')?.dataset.newCharacter==='ready'&&document.querySelector('#view')?.dataset.hutReady==='yes',{},{timeout:30000});
      await page.locator('#ortho').click();await page.locator('#painted-new').click();await page.locator('#relief').click();
      for(const place of ['start','bridge','ridge']){
        await page.locator('[data-place="'+place+'"]').click();
        await page.waitForFunction(expected=>{const s=document.querySelector('#stats')?.textContent||'';return s.includes(expected)&&s.includes('新人物2D');},positions[place],{timeout:20000});
        const name=width+'x'+height+'-'+place+'-visual-smoke.png';
        await page.screenshot({path:path.join(output,name),timeout:30000});scene.images.push(name);
      }
      if(scene.errors.length)throw Error(scene.errors.join('; '));
      scene.status='VISUAL_EVIDENCE_CAPTURED';
      continue;
    }
    for(const place of ['start','bridge','ridge']){
     for(const projection of ['ortho','persp']){
      for(const avatar of ['model','sprite','painted']){
       if(avatar==='painted'&&projection==='persp')continue;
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
    scene.spriteColor=await page.locator('#view').getAttribute('data-sprite-color');if(!['linear-hdr','linear-ldr'].includes(scene.spriteColor))throw Error('Sprite linear readback not active');
    scene.startTreeFade=await page.locator('#view').getAttribute('data-trunk-fade');
    scene.layout=await page.evaluate(()=>{
      const l=window.mossvaleLayout;const paths=[
       [[-8,1.5],[4.5,1.5],[6.5,.3],[8.6,-2.6],[9,-6]],
       [[4.5,1.5],[5.4,4.8],[5.9,9]]
      ];
      const blockedSamples=[];for(const route of paths)for(let i=1;i<route.length;i++){const [ax,az]=route[i-1],[bx,bz]=route[i];for(let t=0;t<=1;t+=.025){let x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(!l.pass(x,z))blockedSamples.push([x,z]);}}
      return {blockedSamples,opening:l.pass(8.6,-2.6),westBlocked:!l.pass(6,-2.6),eastBlocked:!l.pass(10.7,-2.6),
       openingRay:!l.wallRayBlocked({x:8.6,z:-1},{x:8.6,z:-4}),westRay:l.wallRayBlocked({x:6,z:-1},{x:6,z:-4})};
    });
    if(scene.layout.blockedSamples.length||!Object.entries(scene.layout).filter(([k])=>k!=='blockedSamples').every(([,v])=>v===true))throw Error('Route boundary check failed '+JSON.stringify(scene.layout));
    for(const place of ['east','canal']){
      await page.locator('[data-place="'+place+'"]').click();
      await page.waitForTimeout(500);
      const name=width+'x'+height+'-'+place+'-ortho-model.png';await page.screenshot({path:path.join(output,name)});scene.images.push(name);
    }
    await page.locator('[data-place="ridge"]').click();
    await page.locator('#ortho').click();
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.hutReady==='yes',{},{timeout:20000});
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.newCharacter==='ready',{},{timeout:30000});
    await page.locator('#relief').click();await page.locator('#painted-new').click();
    await page.waitForFunction(()=>document.querySelector('#view')?.dataset.hutRepresentation==='relief');
    const refName=width+'x'+height+'-ridge-relief.png';
    await page.screenshot({path:path.join(output,refName)});scene.images.push(refName);
    await page.locator('#persp').click();await page.waitForTimeout(500);
    const refName2=width+'x'+height+'-ridge-persp-relief.png';await page.screenshot({path:path.join(output,refName2)});scene.images.push(refName2);
    await page.locator('#solid-art').click();await page.locator('#ortho').click();await page.locator('#model').click();
    await page.locator('details summary').click();
    await page.locator('#weapon-probe').selectOption('bow');
    await page.locator('#coat-probe').selectOption('alt');
    await page.locator('#motion-probe').selectOption('Idle');
    for(const avatar of ['model','sprite']){
      await page.locator('#'+avatar).click();await waitRendered('ridge','ortho',avatar);
      const name=width+'x'+height+'-rig-alt-'+avatar+'.png';
      await page.screenshot({path:path.join(output,name)});scene.images.push(name);
    }
    await page.locator('#weapon-probe').selectOption('sword');
    await page.locator('#coat-probe').selectOption('default');
    await page.locator('#motion-probe').selectOption('normal');
    await page.locator('details summary').click();await page.locator('#model').click();
    // actual pointer input, return trip via the opening and branch. Fixed camera stays unchanged.
    await page.locator('[data-place="start"]').click();
    await page.waitForTimeout(400);
    scene.route=[];
    for(const [x,z] of [[-4.5,1.5],[0,1.5],[4.5,1.5],[6.5,.3],[8.6,-2.6],[9,-6],[8.6,-2.6],[6.5,.3],[4.5,1],[5.4,4.8],[4.5,1],[0,1.5],[-4.5,1.5],[-8,1.5]]){
      const pt=await page.evaluate(([x,z])=>window.mossvaleLayout.screen(x,z),[x,z]);
      await page.mouse.click(pt.x,pt.y);
      await page.waitForFunction(([x,z])=>{const p=window.mossvaleLayout.position();return Math.hypot(p.x-x,p.z-z)<.28;},[x,z],{timeout:30000});
      scene.route.push(await page.evaluate(()=>window.mossvaleLayout.position()));
    }
    await page.locator('[data-place="ridge"]').click();
    await page.locator('#painted').click();
    await waitRendered('ridge','ortho','painted');
    scene.paintedDirections=[];
    for(const [keys,expected] of [[['KeyS'],'front'],[['KeyS','KeyD'],'front_right'],[['KeyD'],'right'],[['KeyD','KeyW'],'back_right'],[['KeyW'],'back'],[['KeyW','KeyA'],'back_left'],[['KeyA'],'left'],[['KeyA','KeyS'],'front_left']]){
      await page.locator('[data-place="ridge"]').click();
      for(const key of keys)await page.keyboard.down(key);
      try{await page.waitForFunction(expected=>document.querySelector('#view')?.dataset.paintedDirection===expected,expected,{timeout:12000});scene.paintedDirections.push({direction:expected,frame:await page.locator('#view').getAttribute('data-painted-frame')});}
      finally{for(const key of keys)await page.keyboard.up(key);}
      await page.waitForTimeout(350);
      const name=width+'x'+height+'-painted-'+expected+'.png';await page.screenshot({path:path.join(output,name)});scene.images.push(name);
    }
    await page.locator('#model').click();
    await page.locator('[data-place="start"]').click();
    await waitRendered('start','ortho','model');
    await page.keyboard.down('KeyW');try{await page.waitForTimeout(1700);}finally{await page.keyboard.up('KeyW');}
    await page.waitForTimeout(400);
    scene.after=await page.locator('#stats').innerText();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    scene.pause=await page.locator('#status').innerText();
    scene.status='VISUAL_EVIDENCE_CAPTURED';
   }catch(e){scene.status='BLOCKED';scene.errors.push(e.message);}
   finally{await page.close();if(page.video()){const video=await page.video().path();const name=width+'x'+height+'-walkthrough.webm';fs.renameSync(video,path.join(output,name));scene.video=name;}save();}
  }
  if(report.scenes.every(s=>s.status==='VISUAL_EVIDENCE_CAPTURED'))report.status=smokeMode?'SMOKE_VISUAL_ONLY_NOT_QUALITY_APPROVED':'WEBGL2_VISUAL_EVIDENCE_CAPTURED_NOT_QUALITY_APPROVED';
 }catch(e){report.errors.push(e.message);}
 finally{if(browser)await browser.close();save();console.log(JSON.stringify(report,null,2));}
 if(report.status==='BLOCKED')process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;});

