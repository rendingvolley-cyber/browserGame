import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent{constructor(type,init){Object.assign(this,init,{type});}};
const file=fs.readFileSync(process.argv[2]||'courier-rig.glb');
const model=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
const names=['Idle','Walk','Attack','Dodge','Hit','Death'];
assert.deepEqual(model.animations.map(a=>a.name),names);
const a=clone(model.scene),b=clone(model.scene);const ma=new T.AnimationMixer(a),mb=new T.AnimationMixer(b);
const getBones=o=>{const r=[];o.traverse(x=>{if(x.isBone)r.push(x)});return r;};
let checks=0;const boneNames=getBones(a).map(b=>b.name);assert.equal(boneNames.length,17);
assert.notEqual(getBones(a)[0],getBones(b)[0]);
function gear(o,mode){let sword=0,bow=0;o.traverse(x=>{if(x.name.startsWith('Sword')){x.visible=mode==='sword';sword++}if(x.name.startsWith('Bow')){x.visible=mode==='bow';bow++}});assert.equal(sword,3);assert.equal(bow,5);}
for(let dir=0;dir<8;dir++){
 a.rotation.y=b.rotation.y=dir*Math.PI/4;
 for(let weapon of ['sword','bow']){
  gear(a,weapon);gear(b,weapon);
  for(const clip of model.animations){
   ma.stopAllAction();mb.stopAllAction();const aa=ma.clipAction(clip),bb=mb.clipAction(clip);
   aa.reset().play();bb.reset().play();
   for(const t of [0,.25,.50,.75,.95]){
    ma.setTime(clip.duration*t);mb.setTime(clip.duration*t);a.updateMatrixWorld(true);b.updateMatrixWorld(true);
    const bonesA=getBones(a),bonesB=getBones(b);
    for(let i=0;i<bonesA.length;i++){const ar=bonesA[i].matrixWorld.elements,br=bonesB[i].matrixWorld.elements;assert(ar.every(Number.isFinite));assert(ar.every((v,j)=>Math.abs(v-br[j])<1e-5));}
    checks++;
   }
  }
 }
}
const result={status:'RIG_DATA_OK_VISUAL_NOT_TESTED',bones:boneNames.length,clips:model.animations.map(x=>({name:x.name,duration:x.duration,tracks:x.tracks.length})),directionCount:8,weaponCount:2,poseChecks:checks};
fs.writeFileSync('rig-report.json',JSON.stringify(result,null,2));console.log(result);
