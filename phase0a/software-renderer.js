// MOSSVALE compatibility renderer: CPU projection of the shared Three.js scene.
// Used only if WebGL 2 cannot be initialized. Not a GPU-quality benchmark.
import * as T from 'three';
const simpleBall=new T.IcosahedronGeometry(1,0);
const clip=new T.Matrix4(), model=new T.Matrix4(), matrix=new T.Matrix4(), instM=new T.Matrix4();
const linearToSrgb=v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)));
function color(r,g,b,shade=1){
  return 'rgb('+linearToSrgb(r*shade)+','+linearToSrgb(g*shade)+','+linearToSrgb(b*shade)+')';
}
export class SoftwareRenderer {
  constructor(){
    this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false});
    this.shadowMap={enabled:false};this.target=null;this.buffer=document.createElement('canvas');
    this.bufferCtx=this.buffer.getContext('2d',{willReadFrequently:true}); this.pixelRatio=1;
  }
  setPixelRatio(r){this.pixelRatio=Math.min(r,1);}
  setSize(w,h){const ratio=Math.min(this.pixelRatio,960/w,720/h);this.domElement.width=Math.round(w*ratio);this.domElement.height=Math.round(h*ratio);this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';}
  getRenderTarget(){return this.target;}
  setRenderTarget(t){this.target=t;if(t){this.buffer.width=t.width;this.buffer.height=t.height;}}
  setClearColor(){}
  clear(){if(this.target)this.bufferCtx.clearRect(0,0,this.buffer.width,this.buffer.height);}
  readRenderTargetPixels(t,x,y,w,h,data){const src=this.bufferCtx.getImageData(x,y,w,h).data;for(let j=0;j<h;j++)data.set(src.subarray((h-j-1)*w*4,(h-j)*w*4),j*w*4);}
  render(scene,camera){
    const ctx=this.target?this.bufferCtx:this.ctx, w=ctx.canvas.width,h=ctx.canvas.height;
    if(!w||!h)return;
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    ctx.clearRect(0,0,w,h);
    if(scene.background?.isColor){ctx.fillStyle=color(scene.background.r,scene.background.g,scene.background.b);ctx.fillRect(0,0,w,h);}
    const ops=[],pv=clip.elements;let layer=0;const sunDir=new T.Vector3(-.38,.83,-.4), normal=new T.Vector3();
    function project(x,y,z, m=pv){const a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13],c=m[2]*x+m[6]*y+m[10]*z+m[14],d=m[3]*x+m[7]*y+m[11]*z+m[15];if(d<=0)return null;return [(a/d+1)*w*.5,(1-b/d)*h*.5,c/d,d];}
    function visible(p,margin=100){return p&&p[0]>-margin&&p[0]<w+margin&&p[1]>-margin&&p[1]<h+margin&&p[2]>-1.1&&p[2]<1.1;}
    function tri(a,b,c,fill,alpha=1,double=false){
      if(!a||!b||!c)return;
      const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(!double&&area>=0)return;if(Math.abs(area)<.08)return;
      if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h)return;
      ops.push({layer,z:(a[2]+b[2]+c[2])/3,a,b,c,fill,alpha});
    }
    const tmp=new T.Vector3(), scale=new T.Vector3();
    scene.traverseVisible(o=>{
      if(o.isSprite){
        if(!o.material.map?.image)return;
        tmp.setFromMatrixPosition(o.matrixWorld);let p=project(tmp.x,tmp.y,tmp.z);if(!visible(p))return;
        scale.setFromMatrixScale(o.matrixWorld);const camRight=camera.matrixWorld.elements;
        let q=project(tmp.x+camRight[0]*scale.x,tmp.y+camRight[1]*scale.x,tmp.z+camRight[2]*scale.x);
        const size=q?Math.abs(q[0]-p[0]):0;if(size>0)ops.push({layer:0,z:p[2],p,size,img:o.material.map.image,alpha:o.material.opacity});
        return;
      }
      if(!o.isMesh||!o.material?.color||o.material.opacity===0)return;
      const mat=o.material, c=mat.color, alpha=mat.opacity??1;
      layer=0;
      if(o.isInstancedMesh){
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,instM);model.multiplyMatrices(o.matrixWorld,instM);tmp.setFromMatrixPosition(model);const p=project(tmp.x,tmp.y,tmp.z);if(!visible(p,10))continue;
          scale.setFromMatrixScale(model);
          const unit=camera.isOrthographic?h/(camera.top-camera.bottom): h/(2*p[3]*Math.tan(camera.fov*Math.PI/360));
          const s=Math.max(.7,unit*scale.x*(o.geometry.type==='ConeGeometry'?.1:.09));ops.push({layer:0,z:p[2],p,size:s,fill:color(c.r,c.g,c.b,.87),alpha,dot:true,grass:o.geometry.type==='ConeGeometry'});
        }return;
      }
      const actual=o.geometry;
      const terrain=actual.type==='PlaneGeometry'&&actual.parameters.widthSegments===132;
      layer=terrain?-2:actual.type==='PlaneGeometry'?-1:0;
      if(!terrain){tmp.setFromMatrixPosition(o.matrixWorld);const p=project(tmp.x,tmp.y,tmp.z);if(!visible(p,Math.max(w,h)*.13)&&actual.type!=='PlaneGeometry')return;}
      const g=actual.type==='IcosahedronGeometry'&&actual.parameters.detail===1?simpleBall:actual;
      const pos=g.attributes.position, idx=g.index, cols=g.attributes.color; if(!pos)return;
      matrix.multiplyMatrices(clip,o.matrixWorld);const m=matrix.elements;
      const verts=new Array(pos.count);
      const proj=i=>verts[i]??(verts[i]=project(pos.getX(i),pos.getY(i),pos.getZ(i),m));
      function face(i,j,k){
        let a=proj(i),b=proj(j),d=proj(k);if(!a||!b||!d)return;
        if(Math.max(a[0],b[0],d[0])<0||Math.min(a[0],b[0],d[0])>w||Math.max(a[1],b[1],d[1])<0||Math.min(a[1],b[1],d[1])>h)return;
        const area=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(mat.side!==T.DoubleSide&&area>=0)return;
        const dx=pos.getX(j)-pos.getX(i),dy=pos.getY(j)-pos.getY(i),dz=pos.getZ(j)-pos.getZ(i);
        const ex=pos.getX(k)-pos.getX(i),ey=pos.getY(k)-pos.getY(i),ez=pos.getZ(k)-pos.getZ(i);
        normal.set(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex).transformDirection(o.matrixWorld);
        const light=mat.isMeshBasicMaterial?1:.72+.28*Math.max(0,normal.dot(sunDir));
        const rgb=cols?[c.r*(cols.getX(i)+cols.getX(j)+cols.getX(k))/3,c.g*(cols.getY(i)+cols.getY(j)+cols.getY(k))/3,c.b*(cols.getZ(i)+cols.getZ(j)+cols.getZ(k))/3]:[c.r,c.g,c.b];
        tri(a,b,d,color(...rgb,light),alpha,mat.side===T.DoubleSide);
      }
      if(terrain){
        const n=133,s=3;for(let y=0;y<n-1;y+=s)for(let x=0;x<n-1;x+=s){
          const a=y*n+x,b=y*n+Math.min(x+s,n-1),c=Math.min(y+s,n-1)*n+x,d=Math.min(y+s,n-1)*n+Math.min(x+s,n-1);
          face(a,c,b);face(c,d,b);
        }
      }else if(idx){for(let i=0;i<idx.count;i+=3)face(idx.getX(i),idx.getX(i+1),idx.getX(i+2));}
      else{for(let i=0;i<pos.count;i+=3)face(i,i+1,i+2);}
    });
    ops.sort((a,b)=>a.layer-b.layer||b.z-a.z);
    for(const o of ops){ctx.globalAlpha=o.alpha;
      if(o.img){ctx.drawImage(o.img,o.p[0]-o.size/2,o.p[1]-o.size/2,o.size,o.size);continue;}
      ctx.fillStyle=o.fill;
      if(o.dot){const [x,y]=o.p;ctx.beginPath();if(o.grass){ctx.moveTo(x-o.size,y+o.size);ctx.lineTo(x+o.size*.2,y-o.size*3);ctx.lineTo(x+o.size,y+o.size);}else{ctx.ellipse(x,y,o.size,o.size*.65,0,0,Math.PI*2);}ctx.fill();continue;}
      ctx.beginPath();ctx.moveTo(o.a[0],o.a[1]);ctx.lineTo(o.b[0],o.b[1]);ctx.lineTo(o.c[0],o.c[1]);ctx.closePath();ctx.fill();
      if(o.layer===-2){ctx.strokeStyle=o.fill;ctx.lineWidth=.35;ctx.stroke();}
    }
    ctx.globalAlpha=1;
  }
}
