// Physical 3D terrain: one authoritative height field for surface, bank, collision and shadows.
// Cliff UVs follow vertical relief. Never paste a whole cliff image as a freestanding prop.
import * as T from 'three';
export function buildTerrain(ground){
 const base=new T.PlaneGeometry(66,66,264,264);base.rotateX(-Math.PI/2);
 const p=base.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,ground(p.getX(i),p.getZ(i)));}
 base.computeVertexNormals();
 const g=base.toNonIndexed(),v=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3();
 const tops=[],face=[];
 for(let i=0;i<v.count;i+=3){
  a.fromBufferAttribute(v,i);b.fromBufferAttribute(v,i+1);c.fromBufferAttribute(v,i+2);
  normal.crossVectors(b.sub(a),c.sub(a)).normalize();
  const steep=normal.y<.77;
  for(let j=i;j<i+3;j++){
   const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
   if(steep){uv.setXY(j,(Math.abs(normal.x)>Math.abs(normal.z)?z:x)/3.3,y/3.0);face.push(j);}
   else{uv.setXY(j,(x+33)/66,(33-z)/66);tops.push(j);}
  }
 }
 g.setIndex(tops.concat(face));g.clearGroups();g.addGroup(0,tops.length,0);g.addGroup(tops.length,face.length,1);
 // geology is a genuine connected mesh; no floating cliff proxies.
 const groundMat=new T.MeshStandardMaterial({color:0x918f66,roughness:1});
 const cliffMat=new T.MeshStandardMaterial({color:0xbcb4a5,roughness:1,emissive:0x50463f,emissiveIntensity:.18,side:T.FrontSide});
 const terrain=new T.Mesh(g,[groundMat,cliffMat]);terrain.receiveShadow=true;terrain.castShadow=false;terrain.name='authored-relief-landscape';
 return {terrain,groundMat,cliffMat,base};
}
