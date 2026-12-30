// Assemble the previously supplied paintings into reusable world-space materials.
import * as T from 'three';
import atlasURL from './assets/environment/material-atlas.webp';
import grassURL from './assets/environment/grass.webp';
import fernURL from './assets/environment/fern.webp';
import shrubURL from './assets/environment/shrub.webp';
import beechURL from './assets/environment/beech.webp';
import oakURL from './assets/environment/oak.webp';
const img=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Environment art load: '+url));i.src=url});
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function swatch(a,i){const c=canvas(384);c.getContext('2d').drawImage(a,(i%4)*a.width/4,Math.floor(i/4)*a.height/2,a.width/4,a.height/2,0,0,384,384);return c}
function tiled(source,w,h,pw,ph=pw){const c=canvas(w,h),g=c.getContext('2d');for(let y=0,j=0;y<h;y+=ph,j++)for(let x=0,i=0;x<w;x+=pw,i++){g.save();g.translate(x+((i%2)?pw:0),y+((j%2)?ph:0));g.scale(i%2?-1:1,j%2?-1:1);g.drawImage(source,0,0,pw,ph);g.restore()}return c}
function foliage(image){const h=Math.round(image.height*.69),c=canvas(image.width,h),g=c.getContext('2d');g.drawImage(image,0,0);g.globalCompositeOperation='destination-in';const fade=g.createLinearGradient(0,h*.84,0,h);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');g.fillStyle=fade;g.fillRect(0,0,c.width,c.height);return tex(c)}
export async function loadEnvironment(pathDist){
 const [a,grass,fern,shrub,beech,oak]=await Promise.all([atlasURL,grassURL,fernURL,shrubURL,beechURL,oakURL].map(img));
 const [lawn,dirt,stone,wood,roof,plaster,leaf,water]=Array.from({length:8},(_,i)=>swatch(a,i));
 const size=4096,base=tiled(lawn,size,size,158),soil=tiled(dirt,size,size,196);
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
 const waterTile=tiled(water,512,2048,256,160);
 const stoneTile=tiled(stone,768,768,384);
 const grain=canvas(384);grain.getContext('2d').drawImage(wood,0,72,384,54,0,0,384,384);
 const images=[grass,fern,shrub].map(image=>{const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t});
 return {ground:tex(base),water:tex(waterTile),stone:tex(stoneTile),wood:tex(grain),leaf:tex(leaf),canopies:[foliage(beech),foliage(oak)],plants:images};
}
