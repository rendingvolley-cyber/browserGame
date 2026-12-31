// Textured actual sloped rock faces following the terrain and meandering bank.
import * as T from 'three';
export function buildCliffBanks(scene,ground,riverCenter,riverHalf,texture){
 texture.wrapS=T.RepeatWrapping;texture.wrapT=T.ClampToEdgeWrapping;texture.repeat.set(1,1);texture.needsUpdate=true;
 const material=new T.MeshStandardMaterial({map:texture,roughness:1,color:0xc8c9bd,side:T.DoubleSide});
 for(const sign of [-1,1]) for(const [start,end] of [[-32,-.1],[3.1,32]]){
   const pts=[],uv=[],ix=[],count=Math.ceil((end-start)/.24);
   for(let i=0;i<=count;i++){
     const z=start+(end-start)*i/count,center=riverCenter(z),edge=riverHalf(z);
     const ripple=.075*Math.sin(z*2.3)+.042*Math.cos(z*4.6);
     for(let j=0;j<=5;j++){
       const t=j/5,x=center+sign*(edge-.62+(1.36+ripple)*t),y=ground(x,z)+.025+.018*Math.sin(z*3+j)*Math.sin(t*Math.PI);
       pts.push(x,y,z);uv.push((z-start)/2.7,t);
     }
   }
   for(let i=0;i<count;i++)for(let j=0;j<5;j++){const n=i*6+j;ix.push(n,n+1,n+6,n+1,n+7,n+6);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,material);o.receiveShadow=true;o.name='continuous-exposed-bank-rock';scene.add(o);
 }
}
