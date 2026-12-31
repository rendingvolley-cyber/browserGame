// Assemble the previously supplied paintings into reusable world-space materials.
import * as T from 'three';
import atlasURL from './assets/environment/material-atlas.webp';
import beechURL from './assets/environment/beech.webp';
import oakURL from './assets/environment/oak.webp';
const assetURLs=import.meta.glob('./assets/muse/selected/*.webp',{eager:true,query:'?url',import:'default'});
const asset=name=>assetURLs['./assets/muse/selected/'+name+'.webp'];
const img=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Environment art load: '+url));i.src=url});
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function tiled(source,w,h,pw,ph=pw){const c=canvas(w,h),g=c.getContext('2d');for(let y=0,j=0;y<h;y+=ph,j++)for(let x=0,i=0;x<w;x+=pw,i++){g.save();g.translate(x+((i%2)?pw:0),y+((j%2)?ph:0));g.scale(i%2?-1:1,j%2?-1:1);g.drawImage(source,0,0,pw,ph);g.restore()}return c}
function imageTex(image){const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4;return t;}
export async function loadEnvironment(pathDist){
 const [lawn,dirt,stone,wood,water,large,small,reeds,flowers,bush]=await Promise.all(['grass_soil','dirt_path','stone_wall','wood','water','leaf_cluster_large','leaf_cluster_small','reeds','wildflowers','bush'].map(name=>img(asset(name))));
 const [atlas,beech,oak]=await Promise.all([atlasURL,beechURL,oakURL].map(img));
 const old=canvas(384);old.getContext('2d').drawImage(atlas,0,0,atlas.width/4,atlas.height/2,0,0,384,384);
 const size=4096,base=tiled(old,size,size,158),soil=tiled(dirt,size,size,180);
 const grassLayer=tiled(lawn,size,size,214);
 const bg0=base.getContext('2d');bg0.globalAlpha=.32;bg0.drawImage(grassLayer,0,0);bg0.globalAlpha=1;
 function fullCanopy(image){const h=Math.round(image.height*.69),c=canvas(image.width,h),g=c.getContext('2d');g.drawImage(image,0,0);g.globalCompositeOperation='destination-in';const f=g.createLinearGradient(0,h*.84,0,h);f.addColorStop(0,'white');f.addColorStop(1,'transparent');g.fillStyle=f;g.fillRect(0,0,c.width,c.height);return tex(c);}

 const mask=canvas(1024),mg=mask.getContext('2d'),data=mg.createImageData(1024,1024);
 for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){
   const x=(i+.5)*66/1024-33,z=(j+.5)*66/1024-33;
   const d=pathDist(x,z)+.12*Math.sin(x*2.1+z*3.3)+.09*Math.sin(z*4.7-x*1.9);
   const bank=1-T.MathUtils.smoothstep(Math.abs(x),2.6,3.35);
   const alpha=Math.max(bank*.85,1-T.MathUtils.smoothstep(d,1.05,2.05));
   const k=(j*1024+i)*4;data.data[k]=data.data[k+1]=data.data[k+2]=255;data.data[k+3]=Math.round(alpha*255);
 }
 mg.putImageData(data,0,0);const sg=soil.getContext('2d');sg.globalCompositeOperation='destination-in';sg.drawImage(mask,0,0,size,size);
 const bg=base.getContext('2d');bg.drawImage(soil,0,0); // low-frequency variation reduces visible repetition
 const waterTile=tiled(water,512,2048,256,200);
 const stoneTile=tiled(stone,768,768,384);
 const grain=canvas(768);grain.getContext('2d').drawImage(wood,0,0,wood.width,wood.height,0,0,768,768);
 const stream=tex(waterTile);stream.wrapT=T.RepeatWrapping;
 return {ground:tex(base),water:stream,stone:tex(stoneTile),wood:tex(grain),canopies:[fullCanopy(beech),fullCanopy(oak)],plants:[imageTex(reeds),imageTex(flowers),imageTex(bush)]};
}
