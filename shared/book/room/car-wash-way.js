// The measures of the car wash and the ground before it, outdoors behind the eighth doorway, in the left-hand wall past the star pool: what stands where, and where you can walk.
// Metres, worked out from the author's picture. Everything stands in the place's own directions: u, how far out from the wall, and v, how far to the right as you come out.
import {HALF,DOOR,WASHZ,WASHFROM} from './shaders.js';
import {setOf,clearSet} from './exit.js';
const IN=HALF+DOOR.deep,Z=WASHZ;
export const place=(u,v)=>({x:-IN-u,z:Z-v}),outside=(x,z)=>[-IN-x,Z-z];
export const isWash=(x,z)=>x<-HALF&&z>WASHFROM;
// The building: where its front is, half its width, its height and depth; line: the pink tube under the sign; the bay, and the sign's letters (big: how high, y: their middle).
export const HOUSE={u:16,half:5,h:6.2,deep:9,line:4.25,bay:{half:2.6,h:3.85,deep:3.2},sign:{big:.98,y:5.28}};
// Behind the curtain of strips at the end of the bay, still inside the building: a small copy of the dark room behind EXIT, with its table and four chairs.
export const DEN={u0:HOUSE.u+HOUSE.bay.deep,u1:24.8,half:3,h:HOUSE.bay.h},DENSET=(({x,z})=>setOf(x,z,-Math.PI/2))(place(22.1,0));
export const isDen=(x,z)=>isWash(x,z)&&-IN-x>DEN.u0&&-IN-x<DEN.u1+.3&&Math.abs(Z-z)<DEN.half+.3;
// The curtain opens only as somebody pushes through it, and never while the camera is still outside the building: from out there the room behind it must not show (the author's wish).
// How far the curtain at u is pushed aside, from 0 to 1, and around which place across: by who walks there, and all along between them and the camera.
export function parted(u,[a,av],[b,bv]){const w=b-a,t=Math.max(0,Math.min(1,(u-a)/(Math.abs(w)<.001?.001:w))),d=Math.max(0,Math.min(1,(Math.abs(a+w*t-u)-.12)/.40)),k=Math.max(0,Math.min(1,(b-HOUSE.u-.1)/.35));return [(1-d*d*(3-2*d))*k*k*(3-2*k),av+(bv-av)*t];}
// The picture, car-wash.webp: how high it is, and the middle of the sign in it (scripts/room/car-wash.mjs).
export const BOOK={h:980,sky:776,sign:912};
// Where the banks of foam lie along both sides, and how far to the sides you can go: through them and a little beyond.
export const SUDS=10.4,SIDE=13.2;
export const WASHZONES=[[-IN-.5,-HALF+.8,Z-DOOR.half+.3,Z+DOOR.half-.3],[-IN-HOUSE.u+.4,-IN-.35,Z-SIDE,Z+SIDE],[-IN-HOUSE.u-.8,-IN-HOUSE.u+.5,Z-HOUSE.bay.half+.35,Z+HOUSE.bay.half-.35],[-IN-DEN.u0-.5,-IN-HOUSE.u-.7,Z-HOUSE.bay.half+.35,Z+HOUSE.bay.half-.35],[-IN-DEN.u1+.35,-IN-DEN.u0-.35,Z-DEN.half+.35,Z+DEN.half-.35]];
// Is there room for the camera here?
export function clearWash(x,y,z,m=.2){if(y<.3)return false;const [u,v]=outside(x,z),w=Math.abs(v);if(u<m+.02)return u>-DOOR.deep-m-.05&&w<DOOR.half-m&&y<DOOR.h-m;if(w>SIDE+1||y>7)return false;
 return u<HOUSE.u-m||w<HOUSE.bay.half-m&&y<HOUSE.bay.h-m&&u<DEN.u0+m||u>=DEN.u0+m&&u<DEN.u1-m&&w<DEN.half-m&&y<DEN.h-m&&clearSet(DENSET,x,y,z);}
// The suds: lumps [u,v,y,r,tone], each a ball. A deep bank before the bay that runs off to the right, banks along both sides, and small puffs about on the ground.
export const [BANK,PUFFS]=(()=>{let s=11;const R=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647;},bank=[],puffs=[];
 const heap=(u,v,wide,deep,high,n,to=bank)=>{for(let i=0;i<n;i++){const a=R(0,Math.PI*2),d=Math.sqrt(R()),p=Math.cos(a)*d,q=Math.sin(a)*d,top=high*(1-d*d*.85),froth=i%5>2,r=froth?R(.035,.085):Math.max(.06,top*R(.16,.36)+.04);to.push([u+p*deep,v+q*wide,froth?top*R(.75,1.02):Math.max(r*.1,(top-r)*Math.sqrt(R())),r,R()]);}};
 // In front of the bay, lower where you wade in.
 for(let v=-6.2;v<11.6;v+=.72){const mid=Math.abs(v)<1.5,high=mid?.30:v>5?1.15-.05*(v-5):v<-4.6?.5:1.15;heap(HOUSE.u-.9+R(-.25,.25)-(v>5?(v-5)*.12:0),v,.85,1.15,high,mid?26:52);}
 for(let u=.9;u<15.4;u+=.85)for(const k of [-1,1])heap(u,k*(SUDS+1.25+R(-.4,.4)),R(.85,1.25),.95,R(.45,1.25),34);
 for(const v of [-9.4,-8,-6.6,6.6,8,9.4])heap(.5,v,.9,.5,R(.4,.8),14);
 // Inside, along the walls; the rest went when the bay got shorter, but its numbers are still drawn, so that the puffs outside stay as they are.
 for(let u=1.2;u<8;u+=1.2)for(const v of [-2.45,2.45])heap(HOUSE.u+u,v,.35,.6,R(.25,.5),9,u<2.9?bank:[]);heap(0,0,2.3,.4,.8,30,[]);
 for(const [u,v,k] of [[11.6,-5.6,1],[9.4,-6.9,1.3],[8.2,-4.2,.9],[10.6,-2.9,.8],[12.3,-7.8,1.1],[7.3,-2.2,.9],[5.2,-5.3,1],[10.9,5.2,.7],[8.6,6.9,.6],[6.7,5.4,1.2],[5.9,8.1,.8],[4.1,3.1,1.1],[3,5.4,.9],[2.6,-3.4,.8],[9.2,3.2,.6]])heap(u,v,.62*k,.3*k,.27*k,30,puffs);
 return [bank,puffs];})();
