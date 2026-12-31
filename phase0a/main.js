import * as T from 'three';
import {loadCourierRig} from './courier-rig.js';
import {loadHutRelief} from './fixed-view-relief.js';
import {loadRockReliefs,rockFootprints} from './modular-reliefs.js';
import {treeGroups,plantGroups,riverCenter,riverHalf,bankDistance,terrainHeight} from './scene-layout.js';
import {paintedShadow} from './painted-shadows.js';
import {loadPaintedCourier} from './painted-courier.js';
import {loadEnvironment} from './environment-art.js';
import {SoftwareRenderer} from './software-renderer.js';
const view=document.querySelector('#view'), status=document.querySelector('#status'), stats=document.querySelector('#stats');
const scene=new T.Scene();scene.background=new T.Color(0xb8c3b6);scene.fog=new T.Fog(0xb8c3b6,30,62);
let renderer,software=false;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});}catch(e){renderer=new SoftwareRenderer();software=true;document.querySelector('#backend').textContent='簡易描画（WebGL 2 非対応）';}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=!software;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;view.append(renderer.domElement);
const hemi=new T.HemisphereLight(0xf3e8d0,0x716b92,2.0),sun=new T.DirectionalLight(0xffe3b8,2.3);sun.position.set(-12,17,-9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.1,far:70});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;scene.add(hemi,sun,sun.target);
const mat=(c,opts={})=>new T.MeshStandardMaterial({color:c,roughness:1,...opts});
const wood=mat(0x73543a),plank=mat(0xa17c50),stone=mat(0x858477),leafs=[0x426a43,0x638346,0x78934e,0x4b754c].map(c=>mat(c)),bark=mat(0x6d513a);
const boxGeo=new T.BoxGeometry(1,1,1),ballGeo=new T.IcosahedronGeometry(1,1);
function mesh(g,m,x,y,z,sx=1,sy=sx,sz=sx,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
const box=(m,x,y,z,w,h,d,p)=>mesh(boxGeo,m,x,y,z,w,h,d,p);
let seed=46573;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const ground=terrainHeight;
// 0A-1 layout: road centre lines and masonry use shared world-space boundaries.
const wallSections=Object.freeze([Object.freeze({start:4.73,end:7.1,z:-2.6}),Object.freeze({start:10.1,end:11.48,z:-2.6})]);
const wallHalfWidth=.30, playerRadius=.25;
const routes=[
 [[-28,1.5],[-4.5,1.5],[4.5,1.5],[6.5,.3],[8.6,-2.6],[9,-6],[8.1,-13],[7,-28]],
 [[4.5,1.5],[5.4,4.8],[5.9,9],[7.3,15],[6.4,28]],
 [[-8,1.5],[-9,-3],[-10.5,-12],[-12,-28]]
];
function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
const routeSegments=routes.flatMap(r=>r.slice(1).map((b,i)=>[r[i],b]));
function pathDist(x,z){let d=Infinity;for(const [a,b] of routeSegments)d=Math.min(d,segmentDistance(x,z,a,b));return d;}
function wallBlocked(x,z,r=playerRadius){return wallSections.some(w=>x>=w.start-r&&x<=w.end+r&&Math.abs(z-w.z)<=wallHalfWidth+r);}
function wallRayBlocked(a,b){return wallSections.some(w=>{
 let lo=0,hi=1;
 for(const [start,end,min,max] of [[a.x,b.x,w.start,w.end],[a.z,b.z,w.z-wallHalfWidth,w.z+wallHalfWidth]]){
  const d=end-start;if(Math.abs(d)<1e-9){if(start<min||start>max)return false;continue;}
  let t0=(min-start)/d,t1=(max-start)/d;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return false;
 }return true;
});}
const geo=new T.PlaneGeometry(66,66,132,132);geo.rotateX(-Math.PI/2);const p=geo.attributes.position, colors=[];
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=ground(x,z);p.setY(i,h);let c=new T.Color(Math.abs(x)<3?0x8a9271:0x778e53);let blend=1-T.MathUtils.smoothstep(pathDist(x,z),1.05,2.05);c.lerp(new T.Color(0xc5aa7c),blend);let shade=.94+rnd()*.08+.035*Math.sin(x*.8+z*.5);c.multiplyScalar(shade);colors.push(c.r,c.g,c.b);}geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const terrain=mesh(geo,mat(0xffffff,{vertexColors:true}),0,0,0);terrain.castShadow=false;
const waterGeo=new T.PlaneGeometry(1,66,8,132);waterGeo.rotateX(-Math.PI/2);
const wp=waterGeo.attributes.position;for(let i=0;i<wp.count;i++){const z=wp.getZ(i);wp.setX(i,riverCenter(z)+wp.getX(i)*(riverHalf(z)*2+.45));}waterGeo.computeVertexNormals();
const water=mesh(waterGeo,mat(0x5b9d9d,{roughness:.55,metalness:.04,transparent:true,opacity:.94}),0,-.58,0);water.castShadow=false;
const bridgeY=.48;
for(let i=0;i<17;i++){const x=-3.6+i*.45;box(i%3===0?wood:plank,x,bridgeY-.09,1.5,.42,.18,2.9);}
for(const z of [.15,2.85]){box(wood,0,bridgeY+.64,z,7.7,.15,.13);for(let i=0;i<7;i++){box(wood,-3.6+i*1.2,bridgeY+.24,z,.16,.82,.16);}}
for(const x of [-2.7,2.7])for(const z of [.32,2.68])box(wood,x,-.5,z,.32,1.8,.32);
// River stones and a raised stone wall alongside the ridge path.
const riverRocks=[];for(let i=0;i<95;i++){let z=-29+rnd()*58,x=riverCenter(z)+(rnd()<.5?-1:1)*(riverHalf(z)+rnd()*.55);const s=.25+rnd()*.42;const rock=mesh(ballGeo,stone,x,ground(x,z)+s*.18,z,s,s*.57,s*.8);rock.rotation.y=rnd()*6;riverRocks.push({rock,x,z,s});}
const wallMeshes=[];for(const w of wallSections){const n=Math.ceil((w.end-w.start)/.48);for(let i=0;i<n;i++){const width=(w.end-w.start)/n,x=w.start+(i+.5)*width,y=ground(x,w.z);wallMeshes.push(box(stone,x,y+.27,w.z,width,.55,.55),box(mat(0x989781),x,y+.57,w.z,width,.14,.6));}}
const treeTrunks=[];
function tree(x,z,s){const y=ground(x,z),g=new T.Group();scene.add(g);g.position.set(x,y,z);const trunk=mesh(new T.CylinderGeometry(.13,.25,1.75,7),bark,0,s*.875,0,s,s,s,g);trunk.rotation.z=-.075;
 const upper=mesh(new T.CylinderGeometry(.045,.14,.85,6),bark,-s*.08,1.8*s,0,s,s,s,g);upper.rotation.z=.17;
 for(const side of [-1,1]){const branch=mesh(new T.CylinderGeometry(.035,.10,.9,6),bark,side*.26*s,1.55*s,.03*s,s,s,s,g);branch.rotation.z=-side*.68;branch.name='trunk';}
 trunk.name=upper.name='trunk';for(let j=0;j<6;j++){const ang=j*2.4;const r=j===0?0:.5*s;mesh(ballGeo,leafs[j%4],Math.cos(ang)*r,1.75*s+(j%3)*.24*s,Math.sin(ang)*r,.90*s,.84*s,.91*s,g).rotation.y=j*.8;}g.traverse(o=>{if(o.isMesh)o.material=o.material.clone();});treeTrunks.push({x,z,r:.4*s,g,s,fade:1});}
for(const [x,z,h] of treeGroups){if(bankDistance(x,z)>riverHalf(z)+.75&&pathDist(x,z)>2.15)tree(x,z,h);}
// Windmill landmark; its base sits on the bank.
let mill=new T.Group();mill.position.set(12,ground(12,-8),-8);scene.add(mill);
const walls=mat(0xdfcbb0),roof=mat(0x9b694d);mesh(new T.CylinderGeometry(1.15,1.55,4.4,10),walls,0,2.2,0,1,1,1,mill);mesh(new T.ConeGeometry(1.85,1.85,10),roof,0,5.2,0,1,1,1,mill);box(wood,0,.75,1.38,.68,1.5,.16,mill);
const blades=new T.Group();blades.position.set(0,3.75,1.42);mill.add(blades);mesh(new T.SphereGeometry(.23,12,8),wood,0,0,0,1,1,1,blades);for(let i=0;i<4;i++){let g=new T.Group();g.rotation.z=i*Math.PI/2+.15;blades.add(g);box(wood,0,1.55,0,.18,3.1,.13,g);box(mat(0xe0d6ae),.45,2.0,.06,.85,1.8,.09,g);}
// Instanced grass, flowers and scattered rocks along the path.
function scattered(count,g,m,filter,make){const inst=new T.InstancedMesh(g,m,count);let k=0;const o=new T.Object3D();for(let tries=0;k<count&&tries<count*10;tries++){const x=-27+rnd()*54,z=-27+rnd()*54;if(!filter(x,z))continue;const y=ground(x,z);make(o,x,y,z);o.updateMatrix();inst.setMatrixAt(k++,o.matrix);}inst.count=k;inst.receiveShadow=true;scene.add(inst);return inst;}
const oldGrass=scattered(2600,new T.ConeGeometry(.12,.52,3),mat(0x76964d), (x,z)=>Math.abs(x)>3.7&&pathDist(x,z)>1.8,(o,x,y,z)=>{o.position.set(x,y+.17,z);o.rotation.set(.2*rnd(),6*rnd(),.3*rnd());o.scale.setScalar(.5+rnd()*.8);});
const oldFlowers=[];for(const col of [0xffdf91,0xf1e5d5,0xd7b6c8])oldFlowers.push(scattered(210,new T.IcosahedronGeometry(.065,0),mat(col), (x,z)=>Math.abs(x)>3.6&&pathDist(x,z)>1.8&&pathDist(x,z)<3.5,(o,x,y,z)=>{o.position.set(x,y+.21,z);o.rotation.set(0,0,0);o.scale.setScalar(.6+rnd()*.7);}));
scattered(150,ballGeo,stone,(x,z)=>Math.abs(x)>3.7&&pathDist(x,z)>2,(o,x,y,z)=>{let s=.1+rnd()*.23;o.position.set(x,y+.04,z);o.rotation.set(0,6*rnd(),0);o.scale.set(s,s*.5,s*.8);});
// Original courier model. Both rendering modes use exactly the same silhouette.
const cream=mat(0xe4d8af),skin=mat(0xf0c9a2),hair=mat(0x60443a),boots=mat(0x59432d),red=mat(0xa84337),metal=mat(0xc8c9b7),dark=mat(0x34423a);
function makeCourier(parent){const root=new T.Group(),body=new T.Group();root.add(body);parent.add(root);
mesh(new T.CylinderGeometry(.26,.34,.64,10),cream,0,.78,0,1,1,1,body);
mesh(new T.SphereGeometry(.36,16,12),skin,0,1.42,0,1,.96,.91,body);mesh(new T.SphereGeometry(.38,12,8,0,Math.PI*2,0,Math.PI*.65),hair,0,1.51,-.025,1,1,.95,body);
for(const x of [-.115,.115])mesh(new T.SphereGeometry(.035,8,6),dark,x,1.43,.313,1,1,1,body);
box(red,.24,.72,-.21,.40,.43,.21,body);box(wood,0,.57,.19,.44,.09,.12,body);
const legs=[],arms=[];
for(const s of [-1,1]){let l=new T.Group();body.add(l);l.position.set(s*.13,.49,0);box(boots,0,-.24,.025,.19,.46,.22,l);box(boots,0,-.44,.085,.22,.12,.34,l);legs.push(l);let a=new T.Group();body.add(a);a.position.set(s*.31,1.01,0);box(cream,0,-.18,0,.17,.37,.17,a);mesh(new T.SphereGeometry(.10,10,6),skin,0,-.39,0,1,1,1,a);arms.push(a);}
box(wood,0,-.42,.21,.10,.16,.10,arms[1]);box(metal,0,-.39,.47,.11,.09,.45,arms[1]);return {root,body,legs,arms};}
function pose(c,phase,move,attack){const swing=move?Math.sin(phase)*.58:0;c.legs[0].rotation.x=swing;c.legs[1].rotation.x=-swing;c.arms[0].rotation.x=-swing*.65;c.arms[1].rotation.x=attack?-1.3*Math.sin(attack*Math.PI):swing*.65;c.body.position.y=move?Math.abs(Math.sin(phase))*.035:0;}
let character=makeCourier(scene);
const spriteScene=new T.Scene();spriteScene.add(new T.HemisphereLight(0xffeed7,0x617b89,2.1));const sl=new T.DirectionalLight(0xffdfab,3.1);sl.position.copy(sun.position);spriteScene.add(sl);let baked=makeCourier(spriteScene);const bakeType=!software&&renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType;const target=new T.WebGLRenderTarget(192,192,{depthBuffer:true,type:bakeType,colorSpace:T.LinearSRGBColorSpace});const spriteCam=new T.OrthographicCamera(-1.3,1.3,1.3,-1.3,.1,30);const spriteCache=new Map();
const sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:true,depthWrite:false,alphaTest:.04}));sprite.scale.set(2.6,2.6,1);scene.add(sprite);sprite.visible=false;
const shadow=mesh(new T.CircleGeometry(.32,24),new T.MeshBasicMaterial({color:0x203623,transparent:true,opacity:.25,depthWrite:false}),0,0,0,1,1,1);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;
let mode='model',projection='persp',paused=false,paintedCourier=null,newCourier=null;
const paintedButton=document.querySelector('#painted');paintedButton.disabled=true;
view.dataset.painted='loading';
if(!software)loadPaintedCourier(scene).then(c=>{paintedCourier=c;paintedButton.disabled=false;view.dataset.painted='ready';}).catch(e=>{view.dataset.painted='failed';console.error(e);});else view.dataset.painted='fallback';
const newButton=document.querySelector('#painted-new');newButton.disabled=true;
view.dataset.newCharacter='loading';
if(!software)loadPaintedCourier(scene,6).then(c=>{newCourier=c;newButton.disabled=false;view.dataset.newCharacter='ready';}).catch(e=>{view.dataset.newCharacter='failed';console.error(e);});
let probeClock=0, probeMotion='normal', weapon='sword', coat='default';
function clearBakes(){for(const t of spriteCache.values())t.dispose();spriteCache.clear();}
function updateGear(){character.setGear?.(weapon,coat);baked.setGear?.(weapon,coat);clearBakes();}
view.dataset.rig=software?'fallback':'loading';
if(!software)loadCourierRig().then(make=>{
 const c=make(scene),b=make(spriteScene);character.root.removeFromParent();baked.root.removeFromParent();
 character=c;baked=b;updateGear();character.root.visible=mode==='model';view.dataset.rig='ready';
}).catch(e=>{console.error('character rig',e);view.dataset.rig='failed';});
document.querySelector('#motion-probe').onchange=e=>{probeMotion=e.target.value;probeClock=0;};
document.querySelector('#weapon-probe').onchange=e=>{weapon=e.target.value;updateGear();};
document.querySelector('#coat-probe').onchange=e=>{coat=e.target.value;updateGear();};
const elevation=40*Math.PI/180,azimuth=28*Math.PI/180,viewOffset=new T.Vector3(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation));

 // Muse environment prop experiment: geometry/collision remains unchanged.
 const propTextures={tower:new URL('./assets/muse/tower.webp',import.meta.url).href,blades:new URL('./assets/muse/blades.webp',import.meta.url).href,wall:new URL('./assets/muse/moss-stone-wall-texture.webp',import.meta.url).href,sign:new URL('./assets/muse/sign.webp',import.meta.url).href};
 let paintedBlades=null;
 const house=new T.Group();house.position.set(12,ground(12,-8),-8);scene.add(house);mill.visible=false;
 const plasterMat=mat(0xddd3bb),roofMat=mat(0x9e6354),beamMat=mat(0x685143),foundationMat=mat(0x807d79),doorMat=mat(0x725641);
 box(foundationMat,0,.24,0,3.3,.48,2.65,house);box(plasterMat,0,1.43,0,2.94,2.02,2.3,house);
 const roofHalf=1.79,rise=1.04,tilt=Math.atan2(rise,roofHalf),roofLen=Math.hypot(roofHalf,rise);
 for(const side of [-1,1]){const roof=box(roofMat,side*roofHalf*.5,2.47+rise*.5,0,roofLen,.17,2.88,house);roof.rotation.z=-side*tilt;}
 for(const z of [-1.15,1.15]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1.47,2.4,z,1.47,2.4,z,0,3.48,z],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));g.computeVertexNormals();mesh(g,plasterMat,0,0,0,1,1,1,house).material.side=T.DoubleSide;}
 for(const x of [-1.47,1.47])for(const z of [-1.15,1.15])box(beamMat,x,1.44,z,.18,2.05,.18,house);
 for(const z of [-1.16,1.16]){box(beamMat,0,2.38,z,3,.18,.15,house);box(beamMat,0,.55,z,3,.13,.15,house);}
 box(doorMat,-.46,1.04,1.19,.73,1.44,.11,house);box(beamMat,-.46,1.81,1.23,.9,.13,.13,house);
 const windowMat=new T.MeshStandardMaterial({color:0x66503d,emissive:0xf5cb78,emissiveIntensity:.34,roughness:1});
 for(const [x,y,z] of [[.75,1.6,1.20],[.75,1.6,-1.20]]){box(windowMat,x,y,z,.53,.65,.05,house);box(beamMat,x,y,z+.035,.07,.66,.08,house);box(beamMat,x,y,z+.035,.56,.07,.08,house);}
 box(beamMat,0,3.56,-.85,.39,.82,.42,house);box(foundationMat,0,3.99,-.85,.49,.15,.53,house);
 const reliefButton=document.querySelector('#relief'),solidButton=document.querySelector('#solid-art');
 let hutRelief=null,reliefSelected=false;
 function setHutRelief(flag){
  reliefSelected=flag&&!!hutRelief;if(hutRelief)hutRelief.visible=reliefSelected;
  // Keep actual mesh silhouette and collision; hide color only when using the alternate relief.
  house.traverse(o=>{if(!o.isMesh)return;let mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){m.colorWrite=!reliefSelected;m.depthWrite=!reliefSelected;}});
  // Shared materials are used on bridge and other props: use per-mesh isolated shadow proxy instead.
  solidButton.setAttribute('aria-pressed',String(!reliefSelected));reliefButton.setAttribute('aria-pressed',String(reliefSelected));
  view.dataset.hutRepresentation=reliefSelected?'relief':'solid';
 }
 house.traverse(o=>{if(o.isMesh){const original=o.material;o.material=original.clone();o.userData.originalMaterial=original;}});
 const houseMaterials=[];house.traverse(o=>{if(o.isMesh){o.material.userData.hutBase=o.material.map;houseMaterials.push(o);}});
 reliefButton.disabled=true;
 reliefButton.onclick=()=>setHutRelief(true);solidButton.onclick=()=>setHutRelief(false);
 if(!software)loadHutRelief(scene,ground,12,-8,azimuth,elevation).then(o=>{hutRelief=o;reliefButton.disabled=false;view.dataset.hutReady='yes';}).catch(e=>{console.error('hut relief',e);view.dataset.hutReady='failed';});


 if(!software)loadRockReliefs(scene,ground,azimuth,elevation).then(()=>{view.dataset.rockModules='ready';}).catch(e=>{view.dataset.rockModules='failed';console.error(e);});
 let environment=null;
 function paintProp(tex,x,y,z,height,anchorY=0){
  const material=new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.08,depthWrite:true,toneMapped:false});
  const spr=new T.Sprite(material);spr.center.set(.5,anchorY);spr.position.set(x,y,z);spr.scale.set(height*tex.image.width/tex.image.height,height,1);scene.add(spr);return spr;
 }

 // A continuous, terrain-following wall. UVs follow the wall, not the camera.
 function makeMasonryWall(tex){
  tex.wrapS=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;
  for(const {start,end,z} of wallSections){const count=Math.ceil((end-start)/.34),points=[],uv=[],indices=[];
  const cross=[[-.3,-.14],[-.28,.52],[-.20,.64],[.20,.64],[.28,.52],[.3,-.14]];
  function section(i,j){const x=start+(end-start)*i/count;const [dz,dy]=cross[j];const top=dy>0?.025*Math.sin(i*1.93)+.018*Math.cos(i*3.31):0;return [x,ground(x,z+dz)+dy+top,z+dz];}
  function quad(a,b,c,d,u0,u1,v0,v1){const n=points.length/3;points.push(...a,...b,...c,...d);uv.push(u0,v0,u1,v0,u1,v1,u0,v1);indices.push(n,n+2,n+1,n,n+3,n+2);}
  for(let i=0;i<count;i++){
   const u0=(end-start)*i/count/2.4,u1=(end-start)*(i+1)/count/2.4;
   for(let j=0;j<3;j++){
    const ranges=[[0,.83],[.83,.96],[.80,1],[.96,.83],[.83,0]];
    const [v0,v1]=ranges[j];quad(section(i,j),section(i+1,j),section(i+1,j+1),section(i,j+1),u0,u1,v0,v1);
   }
  }
  for(const edge of [0,count]){
   const n=points.length/3;for(let j=0;j<6;j++){points.push(...section(edge,j));uv.push((cross[j][0]+.3)/.86,Math.max(0,cross[j][1]/.66));}
   for(let j=1;j<5;j++){if(edge===0)indices.push(n,n+j+1,n+j);else indices.push(n,n+j,n+j+1);}
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const masonry=new T.Mesh(geometry,new T.MeshStandardMaterial({map:tex,color:0xa8a39a,roughness:1,side:T.DoubleSide}));masonry.name='terrain-following-stone-wall';masonry.castShadow=true;masonry.receiveShadow=true;scene.add(masonry);
  }wallMeshes.forEach(o=>{o.visible=false;});view.dataset.masonry='continuous';view.dataset.layout='split-wall-r3';
 }

 // Textured geometry and planted clumps share the existing terrain, collisions and view.
 function applyEnvironment(art){
   terrain.material.map=art.ground;terrain.material.vertexColors=false;terrain.material.color.setHex(0xc4c8bd);terrain.material.needsUpdate=true;
   water.material.map=art.water;water.material.color.setHex(0xa1c8c5);water.material.opacity=.94;water.material.roughness=.7;water.material.metalness=0;water.material.needsUpdate=true;
   for(const m of [wood,plank,beamMat,doorMat]){m.map=art.wood;m.color.setHex(m===plank?0xd1c8b4:0xa59786);m.needsUpdate=true;}plasterMat.map=art.plaster;plasterMat.needsUpdate=true;roofMat.map=art.roof;roofMat.needsUpdate=true;foundationMat.map=art.stone;foundationMat.needsUpdate=true;for(const o of houseMaterials){const m=o.userData.originalMaterial;o.material.map=m.map;o.material.color.copy(m.color);o.material.needsUpdate=true;}
   oldGrass.visible=false;oldFlowers.forEach(o=>o.visible=false);
   const facing=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),viewOffset);
   const plane=new T.PlaneGeometry(1,1);
   const plantMaterials=art.plants.map(map=>new T.MeshStandardMaterial({map,alphaTest:.30,side:T.DoubleSide,roughness:1,color:0xc7c7af}));
   let rng=91737;const random=()=>((rng=(rng*1664525+1013904223)>>>0)/4294967296);
   const positions=art.clusters.map(()=>[]);
   for(const [cx,cz,r] of plantGroups){for(let i=0;i<34;i++){
    const a=random()*Math.PI*2,d=Math.sqrt(random())*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
    if(bankDistance(x,z)<riverHalf(z)+.35||pathDist(x,z)<1.9||wallBlocked(x,z,.12)||Math.hypot(x-12,z+8)<2.1)continue;
    const k=Math.floor(random()*art.clusters.length);positions[k].push({x,z,h:.42+random()*.66});
   }}
   for(let k=0;k<positions.length;k++){
    const map=art.clusters[k],material=new T.MeshBasicMaterial({map,alphaTest:.12,side:T.DoubleSide,toneMapped:false}),inst=new T.InstancedMesh(plane,material,positions[k].length),o=new T.Object3D();
    for(let i=0;i<positions[k].length;i++){const {x,z,h}=positions[k][i];o.position.set(x,ground(x,z)+.02,z).add(new T.Vector3(0,h*.48,0).applyQuaternion(facing));o.quaternion.copy(facing);o.scale.set(h*map.image.width/map.image.height,h,1);o.updateMatrix();inst.setMatrixAt(i,o.matrix);}
    scene.add(inst);
   }
   // Use the selected full painted trees at the locked camera angle, with the existing
   // solid collision footprint and shadow proxies retained. No trunk is painted twice.
   for(const [i,t] of treeTrunks.entries()){ 
     t.g.traverse(o=>{if(o.isMesh)shadowProxy(o);});
     const variant=i%9===0?1:i%7===0?2:0,map=art.trees[variant];
     const h=(variant===1?3.9:3.45)*t.s;
     const spr=paintProp(map,t.x,ground(t.x,t.z)+.02,t.z,h,0);
     spr.material.color.setHex(0xf3eddb);
     t.painted=spr;t.fade=-1;t.trunkFade=-1;
     t.softShadow=paintedShadow(scene,ground,map,t.x,t.z,h*map.image.width/map.image.height*.81,h*.64,.32);
   }
   // Moss-covered rock groups and water-edge plants replace the uniformly spaced grey eggs.
   for(const [i,r] of riverRocks.entries()){
      r.rock.visible=false;
      if(i%3===0||Math.abs(r.z-1.5)<2.05)continue;
      const z=r.z,x=riverCenter(z)+Math.sign(r.x-riverCenter(z))*Math.max(riverHalf(z)+.30,bankDistance(r.x,z));const y=ground(x,z);
      const map=art.rocks[i%5===0?0:1];const h=(i%5===0?.66:.32)+r.s*.34;
      paintProp(map,x,y+.015,z,h,0);
      if(i%3===1){const plant=art.banks[i%11===0?0:i%2?1:2];paintProp(plant,x+Math.sign(x)*.19,y+.01,z+.36,.46+r.s*.48,0);}
   }
   view.dataset.environment='muse-r13-module-comparison';view.dataset.propShadow='alpha-draped-candidate';

 }
 function shadowProxy(o){if(!o.isMesh)return;const m=o.material.clone();m.colorWrite=false;m.depthWrite=false;o.material=m;o.receiveShadow=false;o.castShadow=false;}
 view.dataset.museProps='loading';
 if(!software){
  const loader=new T.TextureLoader();
  Promise.all([Promise.all(Object.entries(propTextures).map(async ([key,url])=>{const tex=await loader.loadAsync(url);tex.colorSpace=T.SRGBColorSpace;return [key,tex];})),loadEnvironment(pathDist,bankDistance,riverHalf)]).then(([entries,art])=>{
   const t=Object.fromEntries(entries);
   environment=art;applyEnvironment(art);
   makeMasonryWall(art.stone);
   paintProp(t.sign,4.8,ground(4.8,-.7),-.7,1.5);
   view.dataset.museProps='ready';
  }).catch(e=>{view.dataset.museProps='failed';console.error('Muse prop textures unavailable',e);});
 }else view.dataset.museProps='fallback';

const viewHeight=13.2, dist=29, fov=2*Math.atan(viewHeight/(2*dist))*180/Math.PI;
const ortho=new T.OrthographicCamera(-1,1,1,-1,.1,100),persp=new T.PerspectiveCamera(fov,1,.1,100);let cam=persp;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);const a=w/h;ortho.left=-viewHeight*a/2;ortho.right=viewHeight*a/2;ortho.top=viewHeight/2;ortho.bottom=-viewHeight/2;ortho.updateProjectionMatrix();persp.aspect=a;persp.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
let player=new T.Vector3(-8,0,1.5),yaw=0,walk=0,atk=0,dest=null;
function walkHeight(x,z){if(Math.abs(x)<=3.87&&Math.abs(z-1.5)<1.25)return bridgeY;return ground(x,z);}
function pass(x,z){if(Math.abs(x)>26||Math.abs(z)>26)return false;if(bankDistance(x,z)<riverHalf(z)+.24&&Math.abs(z-1.5)>=1.25)return false;if(wallBlocked(x,z))return false;if(rockFootprints.some(r=>Math.abs(x-r.x)<r.w/2+.25&&Math.abs(z-r.z)<r.d/2+.25))return false;if(Math.abs(x-12)<1.83&&Math.abs(z+8)<1.57)return false;return !treeTrunks.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+.25);}
function updateCam(){const aim=player.clone().add(new T.Vector3(0,.78,0));cam.position.copy(aim).addScaledVector(viewOffset,dist);cam.lookAt(aim);cam.updateMatrixWorld();}
const frameCounts={Idle:4,Walk:8,Attack:6,Dodge:4,Hit:3,Death:5};
function bake(dir,motion,t){const steps=frameCounts[motion],frame=Math.min(steps-1,Math.floor(t*steps));const key=[dir,motion,frame].join(':');if(spriteCache.has(key))return spriteCache.get(key);baked.root.rotation.y=dir*Math.PI/4;
 if(baked.setPose)baked.setPose(motion,frame/steps);else pose(baked,frame/steps*Math.PI*2,motion==='Walk',motion==='Attack'?frame/steps:0);
 const center=new T.Vector3(0,.95,0);spriteCam.position.copy(center).addScaledVector(viewOffset,6);spriteCam.lookAt(center);spriteCam.updateMatrixWorld();let old=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(spriteScene,spriteCam);const n=192,data=bakeType===T.HalfFloatType?new Uint16Array(n*n*4):new Uint8Array(n*n*4);renderer.readRenderTargetPixels(target,0,0,n,n,data);renderer.setRenderTarget(old);let tex;if(software){const canvas=document.createElement('canvas');canvas.width=canvas.height=n;const ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);for(let y=0;y<n;y++)im.data.set(data.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);ctx.putImageData(im,0,0);tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;}else{tex=new T.DataTexture(data,n,n,T.RGBAFormat,bakeType);tex.colorSpace=T.LinearSRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;}view.dataset.spriteColor=software?'fallback':bakeType===T.HalfFloatType?'linear-hdr':'linear-ldr';spriteCache.set(key,tex);return tex;}

const right=new T.Vector3(),forward=new T.Vector3();const keys=new Set();const places={start:[-8,1.5],bridge:[0,1.5],east:[4.5,1],ridge:[9,-6],canal:[5.4,4.8]};
function setPlace(k){let [x,z]=places[k];player.set(x,walkHeight(x,z),z);dest=null;updateCam();}
document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>setPlace(b.dataset.place));
function setProjection(p){projection=p;cam=p==='ortho'?ortho:persp;for(let id of ['ortho','persp'])document.querySelector('#'+id).setAttribute('aria-pressed',id===p);updateCam();}
function setMode(m){mode=m;for(let id of ['model','sprite','painted','painted-new'])document.querySelector('#'+id).setAttribute('aria-pressed',id===m);character.root.visible=m==='model';sprite.visible=m==='sprite';if(paintedCourier)paintedCourier.sprite.visible=m==='painted';if(newCourier)newCourier.sprite.visible=m==='painted-new';document.querySelector('#new-note').hidden=m!=='painted-new';document.querySelector('#painted-note').hidden=m!=='painted';for(const id of ['weapon-probe','coat-probe'])document.querySelector('#'+id).disabled=m==='painted'||m==='painted-new';view.dataset.characterMode=m;}
document.querySelector('#ortho').onclick=()=>setProjection('ortho');document.querySelector('#persp').onclick=()=>setProjection('persp');document.querySelector('#model').onclick=()=>setMode('model');document.querySelector('#sprite').onclick=()=>setMode('sprite');paintedButton.onclick=()=>setMode('painted');newButton.onclick=()=>setMode('painted-new');
function togglePause(p=!paused){paused=p;keys.clear();dest=null;document.querySelector('#pause').textContent=paused?'再開':'一時停止';status.textContent=paused?'一時停止中':'';}
document.querySelector('#pause').onclick=()=>togglePause();
window.addEventListener('keydown',e=>{if(['Space','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Escape'&&!e.repeat)togglePause();if(e.code==='Space'&&!paused&&!e.repeat)atk=.001;keys.add(e.code);});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>togglePause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePause(true);});
const ray=new T.Raycaster();view.addEventListener('pointerdown',e=>{if(paused)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const hit=ray.intersectObject(scene.children.find(o=>o.geometry===geo),false)[0];if(hit&&pass(hit.point.x,hit.point.z))dest=hit.point;});
let last=performance.now(),frames=[],prevPad=false,padAttack=false,padMenu=false;
function loop(now){requestAnimationFrame(loop);let raw=now-last;last=now;let dt=Math.min(.10,raw/1000);if(raw<2000){frames.push(raw);if(frames.length>180)frames.shift();}
let pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);if(prevPad&&!pad)togglePause(true);prevPad=!!pad;
if(pad){if(pad.buttons[9]?.pressed&&!padMenu)togglePause();padMenu=!!pad.buttons[9]?.pressed;if(pad.buttons[2]?.pressed&&!padAttack&&!paused)atk=.001;padAttack=!!pad.buttons[2]?.pressed;}
right.set(Math.cos(azimuth),0,-Math.sin(azimuth));forward.set(-Math.sin(azimuth),0,-Math.cos(azimuth));
let h=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),v=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
if(pad){h+=Math.abs(pad.axes[0])>.2?pad.axes[0]:0;v-=Math.abs(pad.axes[1])>.2?pad.axes[1]:0;}
let dir=new T.Vector3().addScaledVector(right,h).addScaledVector(forward,v);
if(dir.lengthSq()>.01)dest=null;else if(dest){dir.set(dest.x-player.x,0,dest.z-player.z);if(dir.length()<.15){dest=null;dir.set(0,0,0);}}
let moving=!paused&&dir.lengthSq()>.002;if(moving){dir.normalize();yaw=Math.atan2(dir.x,dir.z);let nx=player.x+dir.x*3.8*dt,nz=player.z+dir.z*3.8*dt;if(pass(nx,player.z))player.x=nx;if(pass(player.x,nz))player.z=nz;walk+=dt*10;}
player.y=walkHeight(player.x,player.z);if(!paused){blades.rotation.z+=dt*.22;if(paintedBlades)paintedBlades.material.rotation=blades.rotation.z;if(environment)environment.water.offset.y=(environment.water.offset.y+dt*.007)%1;if(atk){atk+=dt/.48;if(atk>=1)atk=0;}}
if(!paused)probeClock+=dt;
const motion=probeMotion==='normal'?(atk?'Attack':moving?'Walk':'Idle'):probeMotion;
const motionT=probeMotion==='normal'?(atk|| (moving?(walk/(Math.PI*2))%1:probeClock/1.5%1)):probeClock/(motion==='Death'?1.4:1)%1;
character.root.position.copy(player);character.root.rotation.y=yaw;
if(character.setPose)character.setPose(motion,motionT);else pose(character,walk,moving,atk);
shadow.position.set(player.x,player.y+.012,player.z);updateCam();
if(mode==='sprite'){let d=((Math.round(yaw/(Math.PI/4))%8)+8)%8;const tex=bake(d,motion,motionT);if(sprite.material.map!==tex){sprite.material.map=tex;sprite.material.needsUpdate=true;}sprite.position.copy(player).add(new T.Vector3(0,.95,0));}
if(mode==='painted'&&paintedCourier){const p=paintedCourier.update(player,yaw,azimuth,motion,motionT);view.dataset.paintedDirection=p.dir;view.dataset.paintedFrame=p.name;view.dataset.paintedUnsupported=String(p.unsupported);}
if(mode==='painted-new'&&newCourier){const p=newCourier.update(player,yaw,azimuth,motion,motionT);view.dataset.newDirection=p.dir;view.dataset.newUnsupported=String(p.unsupported);}
for(const tree of treeTrunks){const dx=tree.x-player.x,dz=tree.z-player.z;const depth=dx* Math.sin(azimuth)+dz*Math.cos(azimuth),side=dx*Math.cos(azimuth)-dz*Math.sin(azimuth);const fade=depth>0.15&&depth<tree.s*3.2&&Math.abs(side)<tree.s*1.2;const trunkFade=depth>0.05&&depth<tree.s*3.2&&Math.abs(side)<tree.s*.60;
const opacity=fade?.23:1;tree.g.visible=!(software&&fade);
if(tree.painted){const o=fade?.16:1;if(tree.fade!==o){tree.fade=o;tree.painted.material.opacity=o;tree.painted.material.alphaTest=fade?.025:.12;tree.painted.material.transparent=fade;tree.painted.material.depthWrite=!fade;tree.painted.material.needsUpdate=true;if(tree.secondary){const m=tree.secondary.material;m.opacity=o;m.alphaTest=fade?.025:.12;m.transparent=fade;m.depthWrite=!fade;m.needsUpdate=true;}}
if(tree.secondary&&tree.trunkFade!==trunkFade){tree.g.traverse(o=>{if(o.isMesh&&o.name==='trunk'){o.material.opacity=trunkFade?.38:1;o.material.transparent=trunkFade;o.material.depthWrite=!trunkFade;o.material.needsUpdate=true;}});}tree.trunkFade=trunkFade;continue;}
if(tree.trunkMat&&tree.trunkFade!==trunkFade){tree.trunkFade=trunkFade;tree.trunkMat.opacity=trunkFade?.17:1;tree.trunkMat.transparent=trunkFade;tree.trunkMat.depthWrite=!trunkFade;tree.trunkMat.needsUpdate=true;}
if(tree.fade!==opacity){tree.fade=opacity;(tree.foliage||tree.g).traverse(o=>{if(o.isMesh){o.material.opacity=opacity;o.material.alphaTest=fade?.045:.27;o.material.transparent=fade;o.material.depthWrite=!fade;o.material.needsUpdate=true;}});}}
view.dataset.trunkFade=String(treeTrunks.filter(t=>t.trunkFade===true).length);
renderer.render(scene,cam);
if(Math.floor(now/350)!==Math.floor((now-raw)/350)){let sorted=frames.slice().sort((a,b)=>a-b);const med=sorted[Math.floor(sorted.length*.5)]||0,p95=sorted[Math.floor(sorted.length*.95)]||0;stats.textContent=`${med?Math.round(1000/med):0} fps · p95 ${p95.toFixed(1)} ms\n位置 ${player.x.toFixed(1)}, ${player.z.toFixed(1)} · 高さ ${player.y.toFixed(2)}m\n${projection==='ortho'?'平行':'透視'} / ${mode==='model'?'3D':mode==='sprite'?'骨格2D':mode==='painted-new'?'新人物2D':'手描き2D'}${pad?' · PAD':''}`;}
}
if(!software)document.querySelector('#backend').textContent='WebGL 2';
// Read-only geometry checks: future enemies and ground-level projectiles share this boundary.
Object.defineProperty(window,'mossvaleLayout',{value:Object.freeze({
 wallSections,pass:(x,z)=>pass(x,z),wallRayBlocked:(a,b)=>wallRayBlocked(a,b),pathDist:(x,z)=>pathDist(x,z),
 position:()=>({x:player.x,z:player.z,y:player.y}),
 screen:(x,z)=>{const q=new T.Vector3(x,ground(x,z),z).project(cam);return {x:(q.x+1)*innerWidth/2,y:(1-q.y)*innerHeight/2};}
}),writable:false});
setPlace('start');requestAnimationFrame(loop);

