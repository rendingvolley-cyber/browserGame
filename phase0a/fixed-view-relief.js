// Experimental textured relief geometry for a locked camera. The original painting
// is mapped across a tessellated depth surface, not an upright billboard or background.
import * as T from 'three';
const hutURL=new URL('./assets/muse/batch5/hut_diagonal_cutout.webp',import.meta.url).href;
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
export function createReliefGeometry(width,height,azimuth,elevation,anchorX=.56){
 const n=40,vertices=[],uv=[],indices=[];
 const right=new T.Vector3(Math.cos(azimuth),0,-Math.sin(azimuth));
 const up=new T.Vector3(-Math.sin(azimuth)*Math.sin(elevation),Math.cos(elevation),-Math.cos(azimuth)*Math.sin(elevation));
 const view=new T.Vector3(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation));
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/n;
   // A near corner on the forward face; 2 side planes recede from it.
   // Roof ridge and upper back recede from the lower wall. Values are local metres.
   const sideDist=Math.abs(u-anchorX),wallDepth=-sideDist*1.5;
   const roofBlend=clamp((v-.45)/.32,0,1),ridgeDepth=-.65*roofBlend-.40*Math.abs(u-.66)*roofBlend;
   const depth=(wallDepth+ridgeDepth)*clamp(v*8+.12,0,1);
   const p=right.clone().multiplyScalar((u-anchorX)*width).addScaledVector(up,v*height).addScaledVector(view,depth);
   vertices.push(p.x,p.y,p.z);uv.push(u,v);
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;indices.push(a,a+1,b,a+1,b+1,b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();return g;
}
export async function loadHutRelief(scene,ground,x,z,azimuth,elevation){
 const map=await new T.TextureLoader().loadAsync(hutURL);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const height=3.42,width=height*map.image.width/map.image.height;
 const g=createReliefGeometry(width,height,azimuth,elevation);
 const mat=new T.MeshBasicMaterial({map,alphaTest:.09,side:T.DoubleSide,toneMapped:false,depthWrite:true});
 const o=new T.Mesh(g,mat);o.name='fixed-camera-hut-relief';o.position.set(x+.65,ground(x+.65,z+.72)+.015,z+.72);
 o.castShadow=false;o.visible=false;scene.add(o);return o;
}
