import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const url=new URL('./assets/characters/courier-rig.glb',import.meta.url).href;
export async function loadCourierRig(){
 const gltf=await new GLTFLoader().loadAsync(url);
 const clips=new Map(gltf.animations.map(a=>[a.name,a]));
 return function instantiate(parent){
  const root=new T.Group(),model=clone(gltf.scene);root.add(model);parent.add(root);
  const mixer=new T.AnimationMixer(model);let action=null,active='';
  const palettes=[];
  model.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true;x.material=x.material.clone();if(x.material.name==='cape'){palettes.push([x.material,x.material.color.clone()]);}}});
  function setGear(weapon,coat){model.traverse(x=>{if(x.name.startsWith('Sword'))x.visible=weapon==='sword';if(x.name.startsWith('Bow'))x.visible=weapon==='bow';});for(const [m,base] of palettes){m.color.copy(base);if(coat==='alt')m.color.set(0x71365a);}}
  function setPose(name,t){const clip=clips.get(name)||clips.get('Idle');if(active!==clip.name){if(action)action.stop();action=mixer.clipAction(clip);action.reset().play();active=clip.name;}action.time=clip.duration*T.MathUtils.clamp(t,0,.999);mixer.update(0);root.updateMatrixWorld(true);}
  setGear('sword','default');setPose('Idle',0);return {root,setGear,setPose};
 }
}
