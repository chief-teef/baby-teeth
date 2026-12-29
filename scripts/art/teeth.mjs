// A jar of old teeth, human and animal, stained with dried blood. Same units and light as toys.mjs, slightly enlarged so the shapes read at desk size.
import {renderSolid,cylinder,sphere,capsule,ellipsoid,torus,extrude,union,blend,cut,intersect,noise,over} from './render.mjs';
import {random} from './fur.mjs';
export const TEETH={width:28,height:36};
const ENAMEL=['#5a4636','#988066','#cbb796','#ebdfc4','#faf4e4','#ffffff'],AGED=['#574126','#94733f','#c7a769','#e6cf98','#f5e6bf','#fdf6df'],GREY=['#3d3834','#67605a','#938b80','#b9b2a3','#d8d2c3','#efebdf'];
const ROOT=['#3f291b','#74543a','#a27e58','#c8a679','#e0c79c'];
const BLOOD=['#1a0606','#32100c','#4d1711','#692219','#843327','#9f5848'],RUST=['#33120c','#5a2315','#834026','#a8653f','#c58d62'];
const GLASS=['#5a7068','#7f988c','#a6beb0','#cfe0d4','#ffffff'],TWINE=['#4a3422','#76583a','#a3835a','#c9ab7e','#e3cda5'];
const arc=(points,radii)=>blend(.5,...points.slice(1).map((p,i)=>capsule(points[i],p,radii[i],radii[i+1])));
// Each tooth stands on its root with the crown up, centred on the origin. neck: where enamel ends. size: a ball that holds it.
// Crowns are cut from a real tooth's side outline: chewing edge, narrow neck, separate roots.
const mirror=half=>[...half,...half.slice().reverse().filter(([x])=>x).map(([x,y])=>[-x,y])];
const KINDS={
 molar:{neck:.1,size:5.2,ramp:ENAMEL,shape:blend(.5,extrude(mirror([[0,-2.75],[.55,-3.1],[1.2,-3.75],[1.95,-3],[2.15,-1.7],[1.6,.1],[1.7,1.3],[1.6,2.9],[1.15,4.5],[.7,4],[.6,2.4],[0,1.2]]),0,1.25,.5),ellipsoid(0,-1.7,.3,1.75,1.35,1.4))},
 incisor:{neck:.1,size:5,ramp:ENAMEL,shape:extrude(mirror([[0,-3.8],[1.35,-3.75],[1.6,-3.2],[1.4,-1.4],[.95,.1],[.8,2],[.3,4.4],[0,4.6]]),0,.8,.5)},
 canine:{neck:.1,size:5.2,ramp:ENAMEL,shape:extrude(mirror([[0,-4.4],[.45,-3.7],[1.4,-2],[1.45,-1],[1.05,.1],[.95,2],[.4,4.5],[0,4.8]]),0,1,.55)},
 fang:{neck:.9,size:6.6,ramp:ENAMEL,shape:arc([[-2.6,-5.6,0],[-1.3,-3.6,0],[-.1,-.8,0],[.2,2,0],[-.4,5,0]],[.1,.7,1.5,1.4,.7])},
 tusk:{neck:3.6,size:8.2,ramp:AGED,shape:arc([[-3.4,-6.8,0],[-1.2,-4.6,0],[.4,-1.4,0],[.8,2,0],[.2,6,0]],[.12,.85,1.35,1.55,1.45])},
 shark:{neck:1.3,size:4.8,ramp:GREY,shape:blend(.3,extrude([[-.4,-4.2],[.3,-2.4],[1.2,-.4],[2.6,1.4],[-2.6,1.4],[-1.5,-.6],[-.9,-2.4]],0,.55,.4),capsule([-2,2.1,-.1],[0,1.5,0],.7,.85),capsule([0,1.5,0],[2,2.1,-.1],.85,.7))}
};
const row=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Turned by roll (in the picture), lean (toward the viewer) and spin (around its own length).
function tooth(kind,[x,y,z],roll,lean,spin,seed,gore=.5,big=1.3){
 const k=KINDS[kind],[a,b,c]=[roll,lean,spin].map(d=>d*Math.PI/180),[ca,sa,cb,sb,cc,sc]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];
 const X=[ca*cc-sa*sb*sc,sa*cc+ca*sb*sc,-cb*sc],Y=[-sa*cb,ca*cb,sb],Z=[ca*sc+sa*sb*cc,sa*sc-ca*sb*cc,cb*cc];
 const local=p=>{const q=[p[0]-x,p[1]-y,p[2]-z];return [row(X,q)/big,row(Y,q)/big,row(Z,q)/big];};
 return {gloss:.4,shine:24,ramp:k.ramp,shape:p=>{const far=Math.hypot(p[0]-x,p[1]-y,p[2]-z)-k.size*big;return far>1?far:k.shape(local(p))*big;},
  // Blood dried thickest at the root and gumline, thin and rusty where it wore off, with flecks on the crown.
  paint:p=>{const [u,v,w]=local(p),grain=noise(u*1.3+w,v*1.1+w*.6,seed)*.65+noise(u*3.4,v*3+w*2,seed+3)*.35,wet=(v-k.neck)*.15+gore*.75+(grain-.5)*1.3;
   if(wet>.78)return BLOOD;if(wet>.6)return RUST;return v>k.neck?ROOT:null;}};
}
// density 4 is exactly the shared art grid, so rendering finer only takes longer.
export function teethJar(density=4){
 const draw=options=>renderSolid({...TEETH,density,tilt:14,ambient:.36,...options});
 const X=14,within=t=>({...t,shape:intersect(t.shape,union(cylinder(X,22,0,10.5,9.3,1.5),cylinder(X,10,0,8.9,6,.3)))}),rnd=random(41),parts=[];let n=0;
 // Each tooth lies flat against the glass, broad side out, so its outline shows; a dark clotted core fills the gaps.
 const pile=[
  ['molar',-62,27.6,10],['fang',-36,28,-80],['molar',-9,27.2,-12],['canine',14,27.6,28],['molar',38,27.2,168],['incisor',66,27.4,-12],
  ['canine',-68,22.6,-20],['molar',-40,22.6,196],['shark',-16,21.6,14],['molar',12,21.4,20],['fang',38,21.6,40],['molar',66,22,-14],
  ['shark',-64,17.6,-16],['molar',-34,16.8,-24],['canine',-8,16.4,72],['molar',19,15.6,186],['shark',43,16.4,8],['incisor',68,17,16],
  ['molar',-50,12.8,70],['molar',-4,11.8,-70],['molar',46,12.6,80]];
 for(const [kind,deg,y,roll] of pile){const t=deg*Math.PI/180,r=y<14?6.8:8.7;parts.push(within(tooth(kind,[X+Math.sin(t)*r,y,Math.cos(t)*r],roll,(rnd()-.5)*12,-deg*.8,++n,.45+rnd()*.4,1.02)));}
 // The heap above the rim: some crown up, some roots up, with a tusk and a fang standing behind them.
 for(const [kind,x,y,z,roll,lean,spin,gore] of [['molar',-5.4,8,4,-62,-6,8,.5],['molar',.4,7.6,5.2,8,-6,-8,.5],['molar',6,8,3.6,152,-6,0,.5],['shark',2.8,5,.6,16,-4,0,.4],['molar',-3.2,4.9,.4,-158,0,0,.55],['fang',-6.4,5.8,-2.6,-10,0,0,.4],['tusk',5.8,6.4,-3,34,0,0,.35],['canine',.2,3.8,-3,-6,0,0,.45]])parts.push(tooth(kind,[X+x,y,z],roll,lean,spin,++n,gore,1));
 const wall=side=>intersect(cut(blend(1.4,cylinder(X,22.3,0,11.2,9.7,2.4),cylinder(X,10.5,0,9.7,3,.4)),cylinder(X,21.6,0,10.6,9.4,2),cylinder(X,9,0,9.1,5,.2)),p=>-side*p[2]),rim=side=>intersect(torus(X,8.2,0,9.7,.6),p=>-side*p[2]);
 const glass=(side,extra=[])=>draw({shadow:0,outline:'#56685f',parts:[{shape:union(wall(side),rim(side)),ramp:GLASS,gloss:1,shine:50,rim:.5,alpha:(m,f,s)=>Math.min(1,.13+(1-f)**2*.75+s*.9+(m[0]<-.6&&m[0]>-.74&&Math.abs(m[1])<.2?.4:0)+(m[0]>.8&&m[0]<.86&&Math.abs(m[1])<.2?.22:0))},...extra]});
 const inside=draw({outline:'#2a0f0c',seams:'#2a0f0c',parts:[{shape:union(cylinder(X,21,0,6.6,9.8,1),cylinder(X,11.5,-1,5.6,2.5,1)),ramp:BLOOD.slice(0,3),bump:p=>.5*noise(p[0]*1.2+p[2],p[1]*1.2,5)},{shape:cylinder(X,31,0,10.1,.5,.3),ramp:BLOOD.slice(0,4),gloss:.3,bump:p=>.3*noise(p[0]*.8,p[2],4)},...parts]});
 // Old drips that ran over the lip and dried on the outside, and twine round the neck.
 const drip=(deg,from,to,r)=>{const a=deg*Math.PI/180,at=(y,q)=>[X+Math.sin(a)*q,y,Math.cos(a)*q];return union(capsule(at(8,10.1),at(12,9.8),r*1.25,r),capsule(at(12,9.8),at(14.2,11.1),r,r*.9),capsule(at(14.2,11.1),at(to,11.2),r*.8,r),sphere(...at(to,11.1),r*1.3));};
 const dried={ramp:BLOOD,gloss:.5,shine:20,shape:union(drip(-36,8,22.5,.55),drip(-22,8,17,.42),drip(33,8,19.5,.5))};
 const twine={ramp:TWINE,shape:union(torus(X,10.2,0,9.9,.4),torus(X,11,0,9.9,.4)),bump:p=>.1*Math.sin(Math.atan2(p[0]-X,p[2])*46+p[1]*5)};
 return {name:'teeth',...TEETH,density,data:over(over(glass(-1),inside),glass(1,[{...twine,shape:intersect(twine.shape,p=>-p[2])},dried])).data};
}
