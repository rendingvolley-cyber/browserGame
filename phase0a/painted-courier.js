// Muse batch3 original art, tested alongside the shared rig, not an approved production character.
import * as T from 'three';
const sources=import.meta.glob('./assets/muse/batch3/*.webp',{eager:true,query:'?url',import:'default'});
const batch6=import.meta.glob('./assets/muse/batch6/idle_*.webp',{eager:true,query:'?url',import:'default'});
const dirs=['front','front_right','right','back_right','back','back_left','left','front_left'];
export async function loadPaintedCourier(scene,version=3){
 const loader=new T.TextureLoader(), textures=new Map();
 await Promise.all(Object.entries(version===6?batch6:sources).map(async([path,url])=>{
   const name=path.split('/').pop().replace('.webp',''),tex=await loader.loadAsync(url);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;textures.set(name,tex);
 }));
 const material=new T.SpriteMaterial({map:textures.get('idle_front'),transparent:true,depthTest:true,depthWrite:false,alphaTest:.06,toneMapped:false});
 const sprite=new T.Sprite(material);sprite.center.set(.5,20/512);sprite.scale.set(version===6?1.68:1.58,version===6?1.68:1.58,1);sprite.visible=false;scene.add(sprite);
 return {sprite,update(player,yaw,azimuth,motion,motionT){
   const index=(Math.round((yaw-azimuth)/(Math.PI/4))+8)%8,dir=dirs[index];
   // Only use the three supplied walking orientations. Do not invent missing motion or gear art.
   const walkDir=index===0?'front':index===2?'side':index===4?'back':null;
   const name=version===3&&motion==='Walk'&&walkDir?'walk_'+walkDir+'_'+(Math.min(3,Math.floor(motionT*4))+1):'idle_'+dir;
   const tex=textures.get(name)||textures.get('idle_front');
   if(material.map!==tex){material.map=tex;material.needsUpdate=true;}
   sprite.position.copy(player);
   return {dir,name,unsupported:motion!=='Idle'&&(version===6||motion!=='Walk'||!walkDir)};
 }};
}
