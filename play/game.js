'use strict';
const M=window.Moss, canvas=document.querySelector('#field'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const golem=new Image();golem.src='../assets/moss_golem_idle.png';
let state=M.create(),keys=new Set(),held=new Set(),queued={},last=performance.now(),ended=false;
const project=(x,y)=>({x:560+(x-y)*33,y:305+(x+y)*19});
const screenDir=(x,y)=>({x:x+y,y:y-x});
function ellipse(x,y,rx,ry,color,stroke,line=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function path(points,fill,stroke,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
let seed=98;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const tufts=Array.from({length:660},()=>({x:(rand()-.5)*24,y:(rand()-.5)*24,n:rand(),h:3+rand()*8}));
const rocks=Array.from({length:36},()=>({x:(rand()-.5)*22,y:(rand()-.5)*22,r:3+rand()*10}));
const land=document.createElement('canvas');land.width=1120;land.height=660;
function terrain(){ // static field texture drawn to cache
 const g=land.getContext('2d');g.fillStyle='#526f57';g.fillRect(0,0,1120,660);
 const grad=g.createRadialGradient(560,305,80,560,305,650);grad.addColorStop(0,'#b5b88a');grad.addColorStop(.65,'#819a70');grad.addColorStop(1,'#4b7357');g.fillStyle=grad;g.fillRect(0,0,1120,660);
 for(let i=-13;i<13;i++)for(let j=-13;j<13;j++){let a=project(i,j),b=project(i+1,j),c=project(i+1,j+1),d=project(i,j+1);g.beginPath();[a,b,c,d].forEach((p,k)=>k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fillStyle='rgba(40,75,34,'+((Math.sin(i*13+j*9)+1)*.021)+')';g.fill();}
 // Wind path, gently curving between stone markers.
 g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(80,490);g.bezierCurveTo(310,420,410,300,640,260);g.bezierCurveTo(850,220,970,195,1100,90);g.strokeStyle='#b5ae83';g.lineWidth=70;g.stroke();g.strokeStyle='#d0c59c';g.lineWidth=54;g.stroke();g.strokeStyle='#e0d6ae66';g.lineWidth=28;g.stroke();
 for(const t of tufts){let p=project(t.x,t.y);if(p.x<0||p.x>1120||p.y<0||p.y>660)continue; if(Math.abs(p.y-(500-p.x*.36))<30)continue;g.lineWidth=1.3;g.strokeStyle=t.n>.7?'#d3d398a0':'#426e4b99';g.beginPath();g.moveTo(p.x-3,p.y);g.lineTo(p.x-6,p.y-t.h*.7);g.moveTo(p.x,p.y);g.lineTo(p.x+3,p.y-t.h);g.stroke();if(t.n>.96){g.fillStyle='#f5e7b1';g.beginPath();g.arc(p.x+3,p.y-t.h,2,0,7);g.fill();}}
 for(const r of rocks){let p=project(r.x,r.y);g.fillStyle='#53644c66';g.beginPath();g.ellipse(p.x,p.y,r.r*1.5,r.r*.6,0,0,7);g.fill();g.fillStyle='#969b82';g.beginPath();g.ellipse(p.x,p.y-r.r*.5,r.r,r.r*.7,-.2,0,7);g.fill();}
}
terrain();
const props=[[-7,-6,'tree'],[-6,6,'tree'],[7,-5,'tree'],[6,7,'tree'],[7,4,'stone'],[-7,2,'stone'],[4,-7,'windmill']];
function tree(x,y){ellipse(x,y,40,15,'#233d3155');path([[x-9,y],[x-4,y-62],[x+7,y-65],[x+11,y]],'#74614a','#534c38');for(const [dx,dy,r] of [[-30,-57,31],[19,-62,38],[-8,-90,44],[23,-95,29]]){ellipse(x+dx,y+dy,r,r*.8,'#3f6d4d','#41664b');ellipse(x+dx-5,y+dy-7,r*.82,r*.64,'#69875b');ellipse(x+dx-12,y+dy-15,r*.45,r*.37,'#8a9d6a');}}
function windmill(x,y){ellipse(x,y,56,20,'#36473755');path([[x-33,y],[x-24,y-98],[x+23,y-98],[x+35,y]],'#e0d0ae','#80775e',2);path([[x-32,y-91],[x+1,y-127],[x+34,y-91]],'#935d47','#654b3e',2);path([[x-9,y],[x-9,y-26],[x+10,y-29],[x+10,y]],'#7e735b');ctx.save();ctx.translate(x,y-81);ctx.rotate(.24);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);path([[-3,0],[-4,-57],[11,-57],[10,-8]],'#e7dbb9','#7e7251',2)}ellipse(0,0,6,6,'#9c8454');ctx.restore();}
function stone(x,y){ellipse(x,y,24,9,'#344a3355');path([[x-18,y],[x-15,y-25],[x+4,y-35],[x+19,y-19],[x+19,y]],'#9d9d85','#737d67');path([[x-15,y-25],[x+4,y-35],[x+19,y-19],[x,y-14]],'#c4c1a1');}
function hero(p){let a=project(p.x,p.y),x=a.x,y=a.y;ellipse(x,y,18,8,'#28422d55');ellipse(x,y,19,8,null,'#f2dd91',2);const moving=keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')||[...keys].some(k=>k.startsWith('Arrow'));let bob=moving?Math.sin(state.time*17)*2:0;
 ctx.save();ctx.translate(x,y+bob);ellipse(-6,-7,5,7,'#514935');ellipse(6,-7,5,7,'#514935');path([[-9,-13],[-13,-30],[-7,-43],[7,-43],[14,-28],[10,-12]],'#e5dfc0','#585c49',1.5);path([[-12,-27],[-8,-42],[4,-39],[12,-21],[-6,-18]],'#b45f48','#68493a');ellipse(-12,-22,7,10,'#9a6845','#65533d');ellipse(0,-44,12,13,'#efc9a2','#72604d');path([[-13,-43],[-13,-53],[-2,-61],[13,-51],[13,-44],[2,-49]],'#85714c','#524f3f');let sx=project(p.dir.x,p.dir.y).x-560;ctx.strokeStyle='#e8e2c8';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx<0?-13:13,-24);ctx.lineTo(sx<0?-29:29,-40);ctx.stroke();ctx.restore();}
function enemy(e){const {x,y}=project(e.x,e.y);let bob=Math.sin(state.time*3+e.id)*1.5;ellipse(x,y,24,10,'#293d3455');if(e.mark>state.time)ellipse(x,y,29,11,null,'#ffe3a0',3);if(state.target===e.id)ellipse(x,y,32,13,null,'#fdf3ce',2);
 if(golem.complete&&golem.naturalWidth){ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(golem,x-50,y-92+bob,100,100);ctx.restore();}else{ellipse(x,y-36,27,35,'#788b60','#445d46',2);ellipse(x-9,y-40,4,5,'#efd587');ellipse(x+9,y-40,4,5,'#efd587');}
 if(e.hit>state.time)ellipse(x,y-45,29,30,'#fff0b455');
}
function groundCircle(x,y,r,color,stroke,w=2){let a=project(x,y);ellipse(a.x,a.y,r*46.67,r*26.87,color,stroke,w);}
function draw(){ctx.drawImage(land,0,0);for(const e of M.living(state)){if(e.wind){let a=project(e.wind.x,e.wind.y);groundCircle(e.wind.x,e.wind.y,1.25,'#a9524250','#ad4a36',3);ctx.save();ctx.beginPath();ctx.ellipse(a.x,a.y,58.3,33.6,0,0,7);ctx.clip();ctx.strokeStyle='#fbe0af99';ctx.lineWidth=2;for(let i=-94;i<100;i+=12){ctx.beginPath();ctx.moveTo(a.x+i,a.y+40);ctx.lineTo(a.x+i+70,a.y-40);ctx.stroke();}ctx.restore();}}
 let objects=props.map(([x,y,type])=>({x,y,draw:()=>{let a=project(x,y);({tree,stone,windmill})[type](a.x,a.y)}}));
 objects.push({x:state.player.x,y:state.player.y,draw:()=>hero(state.player)},...M.living(state).map(e=>({x:e.x,y:e.y,draw:()=>enemy(e)})));
 objects.sort((a,b)=>(a.x+a.y)-(b.x+b.y));objects.forEach(o=>o.draw());
 for(const e of M.living(state)){let {x,y}=project(e.x,e.y);ctx.fillStyle='#2d3f33';ctx.fillRect(x-22,y-98,44,4);ctx.fillStyle='#d88968';ctx.fillRect(x-22,y-98,44*e.hp/M.C.enemyHP,4);}
 for(const f of state.fx){let a=project(f.x,f.y),remain=f.end-state.time;if(f.kind==='number'){ctx.save();ctx.globalAlpha=Math.min(1,remain*4);ctx.textAlign='center';ctx.font=(f.crit?'bold 22px':'bold 17px')+' system-ui';ctx.lineWidth=3;ctx.strokeStyle='#394333';ctx.strokeText(f.text,a.x,a.y-60-(.7-remain)*34);ctx.fillStyle=f.hurt?'#ffb1a1':f.crit?'#ffe394':'#fff6d9';ctx.fillText(f.text,a.x,a.y-60-(.7-remain)*34);ctx.restore();}else if(f.kind==='burst')groundCircle(f.x,f.y,1.0+(1-remain/.45)*1.2,null,'#f5e0a7',2);else{ctx.save();ctx.globalAlpha=Math.min(1,remain*5);ctx.translate(a.x,a.y);let dir=project(f.dir.x,f.dir.y);let ang=Math.atan2(dir.y-305,dir.x-560);ctx.rotate(ang);ctx.strokeStyle=f.kind==='release'?'#ffe6a4':'#faf3d6';ctx.lineWidth=f.kind==='release'?8:4;ctx.beginPath();ctx.arc(0,0,f.kind==='release'?76:51,-.7,.7);ctx.stroke();ctx.restore();}}
}
function update(){let p=state.player; $('hpText').textContent=p.hp+' / '+M.C.hp;$('hpBar').style.width=p.hp/M.C.hp*100+'%';$('progress').textContent=state.kills+' / 4';for(const k of ['mark','release','dodge']){let remain=Math.max(0,p[k]-state.time);$(k+'Cd').textContent=remain?remain.toFixed(1)+'秒':'準備完了';document.querySelector('[data-skill="'+k+'"]').classList.toggle('cool',remain>0);}
 if(state.outcome&&!ended){ended=true;$('result').hidden=false;$('result').querySelector('small').textContent=state.outcome==='won'?'依頼達成':'撤退';$('result').querySelector('h2').textContent=state.outcome==='won'?'風が戻ってきた':'もう一度、風の野原へ';$('summary').textContent='討伐 '+state.kills+' / 4　風印追撃 '+state.followups+' 回';}}
function reset(){state=M.create();ended=false;keys.clear();held.clear();queued={};$('result').hidden=true;update();canvas.focus();}
const controls={Space:'normal',KeyQ:'mark',KeyE:'release',ShiftLeft:'dodge',ShiftRight:'dodge'};
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON')return;if(controls[e.code]||movement.includes(e.code)){e.preventDefault();keys.add(e.code);if(controls[e.code]&&!e.repeat)queued[controls[e.code]]=true;}});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();held.clear();queued={};});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();held.clear();queued={};}});
canvas.addEventListener('pointerdown',e=>{canvas.focus();let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1120/r.width,y=(e.clientY-r.top)*660/r.height;let target=M.living(state).map(e=>({e,p:project(e.x,e.y)})).filter(({p})=>Math.hypot(p.x-x,(p.y-40-y)*.65)<37).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-40-y)-Math.hypot(b.p.x-x,b.p.y-40-y))[0];state.target=target?target.e.id:null;if(!target){let p=project(state.player.x,state.player.y),dx=(x-p.x)/33,dy=(y-p.y)/19,d=Math.hypot(dx+dy,dy-dx);if(d)state.player.dir={x:(dx+dy)/d,y:(dy-dx)/d};}});
for(const b of document.querySelectorAll('[data-skill]')){let k=b.dataset.skill;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(k);queued[k]=true;canvas.focus();});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held.delete(k));b.addEventListener('click',e=>{if(e.detail===0)queued[k]=true;});}
$('restart').onclick=$('again').onclick=reset;$('auto').onchange=()=>canvas.focus();
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));let move=screenDir(x,y);M.step(state,dt,{move,normal:keys.has('Space')||held.has('normal')||queued.normal,mark:queued.mark,release:queued.release,dodge:queued.dodge,auto:$('auto').checked});queued={};draw();update();requestAnimationFrame(frame);}
canvas.focus();requestAnimationFrame(frame);
