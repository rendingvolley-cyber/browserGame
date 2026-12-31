// Assemble the previously supplied paintings into reusable world-space materials.
import * as T from 'three';
const assetURLs=import.meta.glob('./assets/muse/selected/*.webp',{eager:true,query:'?url',import:'default'});
const asset=name=>assetURLs['./assets/muse/selected/'+name+'.webp'];
const batch2=import.meta.glob('./assets/muse/batch2/*.webp',{eager:true,query:'?url',import:'default'});
const asset2=name=>batch2['./assets/muse/batch2/'+name+'.webp'];
const img=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Environment art load: '+url));i.src=url});
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function tiled(source,w,h,pw,ph=pw){const c=canvas(w,h),g=c.getContext('2d');for(let y=0,j=0;y<h;y+=ph,j++)for(let x=0,i=0;x<w;x+=pw,i++){g.save();g.translate(x+((i%2)?pw:0),y+((j%2)?ph:0));g.scale(i%2?-1:1,j%2?-1:1);g.drawImage(source,0,0,pw,ph);g.restore()}return c}
function imageTex(image){const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4;return t;}
export async function loadEnvironment(pathDist){
 const [lawn,dirt,stone,wood,water,large,small,reeds,flowers,bush]=await Promise.all(['grass_soil','dirt_path','stone_wall','wood','water','leaf_cluster_large','leaf_cluster_small','reeds','wildflowers','bush'].map(name=>img(asset(name))));
 const [freshGrass,freshStone,...newSprites]=await Promise.all(['grassland_seamless','stone_wall_seamless','tree_broad_main','tree_tall_variant','tree_windswept_variant','stones_boulders','stones_flat_cluster','waterside_iris','waterside_reeds','waterside_sedge'].map(name=>img(asset2(name))));
 const size=4096,base=tiled(freshGrass,size,size,220),soil=tiled(dirt,size,size,180);
 // A low-frequency shade field gives the uniform grass landscape structure without repeated stripes.
 const bg0=base.getContext('2d');for(let j=0;j<12;j++)for(let i=0;i<12;i++){let x=i*360+170*Math.sin(j*1.6+i*.7),y=j*360+140*Math.cos(i*.9-j);let shade=.025+.07*(.5+.5*Math.sin(i*1.7+j*.6)),r=330+80*Math.cos(i+j*2);const g=bg0.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(72,91,46,${shade})`);g.addColorStop(1,'rgba(72,91,46,0)');bg0.fillStyle=g;bg0.fillRect(x-r,y-r,r*2,r*2);}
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
 const stoneTile=tiled(freshStone,768,768,768);
 const grain=canvas(768);grain.getContext('2d').drawImage(wood,0,0,wood.width,wood.height,0,0,768,768);
 const stream=tex(waterTile);stream.wrapT=T.RepeatWrapping;
 return {ground:tex(base),water:stream,stone:tex(stoneTile),wood:tex(grain),trees:newSprites.slice(0,3).map(imageTex),rocks:newSprites.slice(3,5).map(imageTex),banks:newSprites.slice(5).map(imageTex),plants:[imageTex(reeds),imageTex(flowers),imageTex(bush)]};
}
