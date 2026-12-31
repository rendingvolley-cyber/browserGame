// River valley: asymmetric terraces, sculpted rock shelves, low bridge approaches.
// Travel nodes are the existing Phase 0A points; height and passage share this layout.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function hill(x,z,cx,cz,rx,rz){return Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));}
export function riverCenter(z){
 const d=z-1.5, bend=(2.0*Math.sin(d*.19)*Math.min(1,Math.abs(d)/6)+.55*Math.sin(d*.39)*Math.min(1,Math.abs(d)/5));return bend*(d>0?.58:1);
}
export function riverHalf(z){const d=z-1.5;return 2.55+.60*Math.sin(d*.24)**2+.30*Math.sin(d*.57)**2;}
export function bankDistance(x,z){return Math.abs(x-riverCenter(z));}
export function terrainHeight(x,z){
 const side=x>riverCenter(z)?1:-1, d=bankDistance(x,z)-riverHalf(z);
 const approach=Math.exp(-(((z-1.5)/2.8)**2));
 const rib=.09*Math.sin(z*2.1)+.07*Math.sin(z*3.7+side);
 const low=-1.70+.17*Math.sin(z*.29);
 // Height above river increases upstream. Near bridge the deck remains level with paths.
 const canyon=1.15+(side===1?1.0:.50)*Math.sin((z-1.5)*.16)**2;
 const shelf=.42+(1-approach)*canyon;
 const bottom=smooth(-.45,.08,d-rib);
 const lip=smooth(.08,.65,d-rib);
 let h=low+(0.45+approach*.2)*bottom+(shelf-low-.45-approach*.2)*lip;
 const inland=smooth(.7,2.5,d);
 // Different-sized shelves shape the view and open spaces; no isolated floating rocks.
 const east=side===1?(1.8*hill(x,z,13,-10,5.0,7.5)+2.4*hill(x,z,18,-13,4.0,4.8)+1.15*hill(x,z,14,6,4,4.5)):0;
 const west=side===-1?(1.45*hill(x,z,-14,-4,4,4.5)+2.6*hill(x,z,-19,-9,4.5,6.0)+1.1*hill(x,z,-14,8,4,5)):0;
 h+=inland*(east+west+.15*Math.sin(x*.65+z*.24)+.08*Math.sin(x*1.7-z*.8));
 // Carved bridge approaches: a controlled grade, not teleporting across a mismatch.
 const bridgeDeck=.48;
 const crossing=approach*(1-smooth(4.0,7.6,Math.abs(x)))*smooth(.25,.70,d);
 h=h*(1-crossing)+bridgeDeck*crossing;
 return h;
}
export const treeGroups=[
 [-13.5,5.9,1.65],[-15,7.2,1.05],[-10,8.6,1.1],[-6.8,6.9,1.18],
 [-15,-4,1.6],[-14,-6.9,1.3],[-17,-9,1.6],[-12.7,-10,1.0],
 [-6,-4,1.50],[-6.8,-8.0,1.1],[-5.8,-12.0,1.4],
 [4.3,-9.3,1.45],[4.5,-12.0,1.0],[6,-15,1.50],[9,-17,1.5],[12,-15,1.5],[16,-12,1.4],[17,-8,1.25],
 [13.8,-2.7,1.45],[15.5,2,1.1],[12.4,8.4,1.2],[14.7,10,1.5],
 [-20,1,1.7],[-22,12,1.7],[-20,-15,1.6],[20,-10,1.8],[19,11,1.7],[10,15,1.5]
];
export const plantGroups=[
 [-12,4,1.9],[-10,5.2,1.5],[-5.8,3.5,1.15],[-5.4,-.8,1.25],[-13,-4.8,1.8],
 [-5,-5.1,1.35],[-5,-10,1.6],[4.1,5.7,1.3],[4.8,8.8,1.5],[7.9,6.7,1.1],
 [10.6,1.8,1.4],[13.1,1.3,1.4],[5.1,-5.6,1.2],[7.3,-8.6,1.2],[10.2,-11.2,1.6],
 [14.2,-5,1.6],[14.1,-11.3,1.8],[4.5,-13,1.4],[15.3,6.8,1.6]
];
