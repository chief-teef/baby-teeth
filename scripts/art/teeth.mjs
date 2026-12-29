// A jar of old teeth, human and animal, stained with dried blood. Same units and light as toys.mjs; true size, so 3.2 units are one centimetre.
import {renderSolid,box,cylinder,sphere,capsule,ellipsoid,torus,extrude,union,blend,cut,intersect,noise,over} from './render.mjs';
import {random} from './fur.mjs';
export const TEETH={width:28,height:36};
const ENAMEL=['#54402f','#8d7355','#bda57d','#dfcfa9','#f2e8cd','#fdf9ec'],AGED=['#574126','#94733f','#c7a769','#e6cf98','#f5e6bf','#fdf6df'],GREY=['#3d3834','#67605a','#938b80','#b9b2a3','#d8d2c3','#efebdf'];
const ROOT=['#4b3324','#86644a','#b8966f','#dcc098','#efdcb8'],ORANGE=['#5a2a10','#8f4a18','#bd6c22','#dc9038','#f0b765'];
const BLOOD=['#1a0606','#32100c','#4d1711','#692219','#843327','#9f5848'],RUST=['#33120c','#5a2315','#834026','#a8653f','#c58d62'];
const GLASS=['#5a7068','#7f988c','#a6beb0','#cfe0d4','#ffffff'],TWINE=['#4a3422','#76583a','#a3835a','#c9ab7e','#e3cda5'];
const arc=(points,radii)=>blend(.5,...points.slice(1).map((p,i)=>capsule(points[i],p,radii[i],radii[i+1])));
// Each tooth stands on its root with the crown up, centred on the origin. neck: where enamel ends. size: a ball that holds it.
const KINDS={
 molar:{neck:-.1,size:4.7,ramp:ENAMEL,shape:blend(.7,box(0,-1.6,0,1.65,1.2,1.5,.8),...[[-.85,.75],[.85,.75],[-.85,-.75],[.85,-.75]].map(([x,z])=>sphere(x,-2.6,z,.72)),capsule([-.85,-.3,.3],[-1.35,3.4,.2],.85,.3),capsule([.85,-.3,.3],[1.2,3.2,.4],.85,.3),capsule([0,-.3,-.6],[.1,3.3,-1],.8,.3))},
 incisor:{neck:0,size:4.6,ramp:ENAMEL,shape:blend(.8,box(0,-2.3,0,1.35,1.5,.5,.4),capsule([0,-.7,0],[.15,3.7,-.2],.95,.3))},
 canine:{neck:0,size:4.9,ramp:AGED,shape:blend(.8,capsule([0,-3.7,.1],[0,-1.2,0],.35,1.15),capsule([0,-.7,0],[-.2,4,-.3],1,.3))},
 fang:{neck:.6,size:6.6,ramp:ENAMEL,shape:arc([[-2.2,-5.6,0],[-1,-3.4,0],[0,-.6,0],[.2,2,0],[-.4,5,0]],[.14,.72,1.4,1.45,.7])},
 tusk:{neck:3.6,size:8.2,ramp:AGED,shape:arc([[-3.4,-6.8,0],[-1.2,-4.6,0],[.4,-1.4,0],[.8,2,0],[.2,6,0]],[.2,.85,1.35,1.55,1.45])},
 shark:{neck:1.2,size:4.6,ramp:GREY,shape:blend(.4,extrude([[-.3,-3.9],[.5,-1.6],[2.5,1.4],[-2.5,1.4],[-1.1,-1.4]],0,.55,.4),capsule([-2,1.8,-.1],[0,1.5,0],.75,.85),capsule([0,1.5,0],[2,1.8,-.1],.85,.75))},
 horse:{neck:2,size:5.6,ramp:ENAMEL,shape:cut(box(0,0,0,1.7,4.7,1.45,.55),capsule([-.55,-3.6,1.65],[-.55,5,1.65],.32),capsule([.65,-3.6,1.65],[.65,5,1.65],.32),capsule([-.7,-4.9,0],[.7,-4.8,.2],.3))},
 beaver:{neck:1.4,size:5.4,ramp:ORANGE,shape:arc([[-1.7,-4.4,0],[-.3,-2.4,0],[.3,.4,0],[-.2,2.6,0],[-1.6,4.4,0]],[.4,.8,.85,.8,.5])}
};
const row=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Turned by roll (in the picture), lean (toward the viewer) and spin (around its own length).
function tooth(kind,[x,y,z],roll,lean,spin,seed,gore=.5){
 const k=KINDS[kind],[a,b,c]=[roll,lean,spin].map(d=>d*Math.PI/180),[ca,sa,cb,sb,cc,sc]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];
 const X=[ca*cc-sa*sb*sc,sa*cc+ca*sb*sc,-cb*sc],Y=[-sa*cb,ca*cb,sb],Z=[ca*sc+sa*sb*cc,sa*sc-ca*sb*cc,cb*cc];
 const local=p=>{const q=[p[0]-x,p[1]-y,p[2]-z];return [row(X,q),row(Y,q),row(Z,q)];};
 return {gloss:.4,shine:24,ramp:k.ramp,shape:p=>{const far=Math.hypot(p[0]-x,p[1]-y,p[2]-z)-k.size;return far>1?far:k.shape(local(p));},
  // Blood dried thickest at the root and gumline, thin and rusty where it wore off, with flecks on the crown.
  paint:p=>{const [u,v,w]=local(p),grain=noise(u*1.3+w,v*1.1+w*.6,seed)*.65+noise(u*3.4,v*3+w*2,seed+3)*.35,wet=(v-k.neck)*.22+gore*.75+(grain-.5)*1.5;
   if(wet>.78)return BLOOD;if(wet>.6)return RUST;if(noise(u*2.6+w*1.7,v*2.4,seed+9)>.97-gore*.06)return BLOOD.slice(1);return v>k.neck?ROOT:null;}};
}
// density 4 is exactly the shared art grid, so rendering finer only takes longer.
export function teethJar(density=4){
 const draw=options=>renderSolid({...TEETH,density,tilt:14,ambient:.36,...options});
 const X=14,within=t=>({...t,shape:intersect(t.shape,union(cylinder(X,22,0,10.5,9.3,1.5),cylinder(X,10,0,8.9,6,.3)))}),rnd=random(41),pick=['molar','fang','incisor','shark','molar','horse','canine','molar','molar','incisor','fang','canine'],parts=[];let n=0;
 // Packed against the glass in staggered rings, front and sides only; a dark clotted core fills the gaps.
 for(let ring=0;ring<6;ring++)for(let i=0;i<6;i++){const t=(-78+i*31+(ring%2)*15)*Math.PI/180,kind=pick[(n*5+ring)%pick.length],r=(ring>4?8.6:9.9)-KINDS[kind].size*.5;
  parts.push(within(tooth(kind,[X+Math.sin(t)*r,29.2-ring*3.5+(rnd()-.5)*1.4,Math.cos(t)*r],rnd()*360,(rnd()-.5)*36,rnd()*360,n,.4+rnd()*.45)));n++;}
 // The heap above the rim, with a tusk and a fang standing out of it.
 for(const [kind,x,y,z,roll,lean,spin,gore] of [['molar',-5.6,9.2,3.2,-24,-14,20,.35],['shark',5.4,9,3.8,24,-10,8,.3],['molar',.2,8.4,5.2,12,-12,-25,.4],['horse',-3.4,7.6,-1,-62,-8,10,.4],['canine',3.2,7.2,1.6,-38,-8,0,.35],['incisor',-1.8,6.8,2.6,28,-12,12,.4],['beaver',6.2,7.8,-1.4,46,0,0,.3],['tusk',4.4,6.8,-3.2,38,0,0,.25],['fang',-4.6,6.6,-2.6,-8,0,0,.45],['molar',1,5.9,-1.6,168,-10,30,.45]])parts.push(tooth(kind,[X+x,y,z],roll,lean,spin,++n,gore));
 const wall=side=>intersect(cut(blend(1.4,cylinder(X,22.3,0,11.2,9.7,2.4),cylinder(X,10.5,0,9.7,3,.4)),cylinder(X,21.6,0,10.6,9.4,2),cylinder(X,9,0,9.1,5,.2)),p=>-side*p[2]),rim=side=>intersect(torus(X,8.2,0,9.7,.6),p=>-side*p[2]);
 const glass=(side,extra=[])=>draw({shadow:0,outline:'#56685f',parts:[{shape:union(wall(side),rim(side)),ramp:GLASS,gloss:1,shine:50,rim:.5,alpha:(m,f,s)=>Math.min(1,.13+(1-f)**2*.75+s*.9+(m[0]<-.6&&m[0]>-.74&&Math.abs(m[1])<.2?.4:0)+(m[0]>.8&&m[0]<.86&&Math.abs(m[1])<.2?.22:0))},...extra]});
 const inside=draw({outline:'#2a0f0c',parts:[{shape:union(cylinder(X,21,0,6.6,9.8,1),cylinder(X,11.5,-1,5.6,2.5,1)),ramp:BLOOD.slice(0,3),bump:p=>.5*noise(p[0]*1.2+p[2],p[1]*1.2,5)},{shape:cylinder(X,31,0,10.1,.5,.3),ramp:BLOOD.slice(0,4),gloss:.3,bump:p=>.3*noise(p[0]*.8,p[2],4)},...parts]});
 // Old drips that ran over the lip and dried on the outside, and twine round the neck.
 const drip=(deg,from,to,r)=>{const a=deg*Math.PI/180,at=(y,q)=>[X+Math.sin(a)*q,y,Math.cos(a)*q];return union(capsule(at(8,10.1),at(12,9.8),r*1.25,r),capsule(at(12,9.8),at(14.2,11.1),r,r*.9),capsule(at(14.2,11.1),at(to,11.2),r*.8,r),sphere(...at(to,11.1),r*1.3));};
 const dried={ramp:BLOOD,gloss:.5,shine:20,shape:union(drip(-36,8,22.5,.55),drip(-22,8,17,.42),drip(33,8,19.5,.5))};
 const twine={ramp:TWINE,shape:union(torus(X,10.2,0,9.9,.4),torus(X,11,0,9.9,.4)),bump:p=>.1*Math.sin(Math.atan2(p[0]-X,p[2])*46+p[1]*5)};
 return {name:'teeth',...TEETH,density,data:over(over(glass(-1),inside),glass(1,[{...twine,shape:intersect(twine.shape,p=>-p[2])},dried])).data};
}
