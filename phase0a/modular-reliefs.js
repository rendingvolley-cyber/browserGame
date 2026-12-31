import * as T from 'three';
import {createReliefGeometry} from './fixed-view-relief.js';
const source=import.meta.glob('./assets/muse/batch6/rock_*.webp',{eager:true,query:'?url',import:'default'});
// Decorative, inaccessible rock outcrops. Explicit footprints, not walkable image planes.
// Irregular set away from path center; test only, not a final cliff solution.
export const rockFootprints=[
 {x:13.6,z:-3.8,w:2.1,d:1.6,h:1.7,name:'rock_left_end'},
 {x:15.1,z:-4.9,w:2.0,d:1.6,h:1.75,name:'rock_front'},
 {x:-12.3,z:-2.0,w:2.2,d:1.65,h:1.85,name:'rock_right_end'},
];
export async function loadRockReliefs(scene,ground,az,el){
 const maps=new Map();
 await Promise.all(Object.entries(source).map(async ([p,u])=>{const map=await new T.TextureLoader().loadAsync(u);map.colorSpace=T.SRGBColorSpace;maps.set(p.split('/').pop().replace('.webp',''),map);}));
 for(const r of rockFootprints){
  const map=maps.get(r.name),h=r.h,geo=createReliefGeometry(h*map.image.width/map.image.height,h,az,el,.5);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.09,depthWrite:true,toneMapped:false}));
  mesh.position.set(r.x,ground(r.x,r.z)+.03,r.z);scene.add(mesh);
  const proxy=new T.Mesh(new T.BoxGeometry(r.w*.75,r.h*.58,r.d*.75),new T.MeshStandardMaterial({colorWrite:false,depthWrite:false}));
  proxy.position.set(r.x,ground(r.x,r.z)+r.h*.29,r.z);proxy.castShadow=true;scene.add(proxy);
 }
}
