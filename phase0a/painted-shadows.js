// Ground-draped soft shadow approximation for fixed-camera painted props.
// Uses the supplied alpha shape, rather than an opaque low-poly proxy silhouette.
import * as T from 'three';
const cache=new Map();
function silhouette(map){
 if(cache.has(map))return cache.get(map);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d');
 ctx.filter='blur(2.6px)';ctx.drawImage(map.image,6,6,116,116);
 ctx.filter='none';ctx.globalCompositeOperation='source-in';ctx.fillStyle='#283527';ctx.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;cache.set(map,tex);return tex;
}
export function paintedShadow(scene,ground,map,x,z,width,length,opacity=.23){
 const geo=new T.PlaneGeometry(1,1,12,12),p=geo.attributes.position,uv=geo.attributes.uv;
 // Sun (-12,24,-9), direction from prop along +X,+Z.
 for(let i=0;i<p.count;i++){
  const offset=(uv.getX(i)-.5)*width,dist=(uv.getY(i)-.05)*length;
  const wx=x+.8*dist-.6*offset,wz=z+.6*dist+.8*offset;
  p.setXYZ(i,wx,ground(wx,wz)+.022,wz);
 }
 geo.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({map:silhouette(map),transparent:true,opacity,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const mesh=new T.Mesh(geo,mat);mesh.renderOrder=1;scene.add(mesh);return mesh;
}
