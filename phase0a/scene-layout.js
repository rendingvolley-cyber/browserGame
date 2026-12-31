// R10 independent scene-composition candidate. Authored landmarks, routes and clustered edges.
export const treeGroups=[
 [-13,5,1.6],[-15,4.1,1.1],[-14.6,7.2,1.4],[-12,8.3,1.2],[-9,8.4,1.1],[-7,6.5,1.65],
 [-16,-4,1.7],[-14,-5.8,1.5],[-13.8,-8.2,1.55],[-11.5,-7,1.1],[-15,-10,1.5],
 [-6,-3.4,1.15],[-6.3,-6.4,1.6],[-7.8,-8.5,1.3],[-5.2,-11,1.3],
 [3.9,-8.4,1.2],[3.9,-11.1,1.45],[5.8,-13.5,1.3],[9,-16,1.8],[12,-14.5,1.5],[14.2,-12,1.35],[15.5,-8,1.55],[16,-5.2,1.4],[17.5,-2,1.6],
 [11.5,0.7,1.6],[14,1.8,1.3],[15.5,4,1.55],[12.3,7,1.2],[10.5,8.2,1.1],[11.7,11.1,1.6],
 [-19,0,2],[-20,10,1.8],[-17,-15,1.7],[-21,-10,2],[20,-10,1.9],[19,8,1.75],[12,15,1.6],[-9,-17,1.6]
];
export const plantGroups=[
 [-12,4,2.0],[-8,5.7,1.9],[-5.7,3.4,1.05],[-6,-.8,1.25],[-13,-4.8,2.1],
 [-5,-5.1,1.5],[-4.7,-10,1.8],[4.1,5.7,1.35],[4.8,8.8,1.4],[7.9,6.7,1.5],
 [10,1.8,1.3],[13.1,1.3,1.75],[5.1,-5.6,1.3],[7.3,-8.6,1.2],[10.2,-11.2,1.6],
 [14.2,-5,1.4],[14.1,-11.3,1.6],[4.5,-13,1.9],[15.3,6.8,2.0]
];
export function riverCenter(z){const d=z-1.5;return 1.08*Math.sin(d*.17)*Math.min(1,Math.abs(d)/5);}
export function riverHalf(z){return 2.75+.34*Math.sin((z-1.5)*.21)**2;}
export function bankDistance(x,z){return Math.abs(x-riverCenter(z));}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
export function terrainHeight(x,z){
 const bank=smooth(riverHalf(z)-.6,riverHalf(z)+.75,bankDistance(x,z));
 let h=.13*Math.sin(z*.32)+.16*Math.cos(x*.28);
 // Raised east terrace and an irregular western wooded shoulder; never a flat rectangle.
 h+=2.25*smooth(4.5,13,x)*smooth(1.2,-6.5,z);
 h+=.95*smooth(11,16,x)*smooth(4,-2,z);
 h+=1.15*smooth(-10,-17,x)*smooth(0,-7,z);
 h+=.7*smooth(-10,-17,x)*smooth(3,9,z);
 return h*bank-1.22*(1-bank);
}
