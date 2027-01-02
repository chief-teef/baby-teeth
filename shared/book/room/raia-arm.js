// How Raia's left arm moves: from where her hand is, to a turn and a shift for each bone of it. Everything in her own measures (raia-rig.js), and no drawing here, so node can use it too.
// A turn is nine numbers, row by row. A bone {m,t} takes a point p of her as modelled to m p + t. As modelled she holds the phone: then every bone is "no turn".
import {ARM,UPPER,FORE,THUMB,onPhone,bend} from './raia-rig.js';
export const SAME=[1,0,0,0,1,0,0,0,1],STILL={m:SAME,t:[0,0,0]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
// A turn of `a` about a direction; two turns, the right one first; a turn back; a turned point.
export const about=([x,y,z],a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];},mul=(a,b)=>a.map((_,i)=>{const r=(i/3|0)*3,c=i%3;return a[r]*b[c]+a[r+1]*b[c+3]+a[r+2]*b[c+6];}),back=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],turn=(m,p)=>[dot([m[0],m[1],m[2]],p),dot([m[3],m[4],m[5]],p),dot([m[6],m[7],m[8]],p)];
// The turn whose columns are three directions; the turn that takes one such set to another. The bone that turns by m and takes the point c to `to`; two bones, the right one first; a point moved by a bone.
export const set=(a,b,c)=>[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]],pin=(m,c,to=c)=>({m,t:add(to,turn(m,c),-1)}),after=(a,b)=>({m:mul(a.m,b.m),t:add(turn(a.m,b.t),a.t)}),undo=b=>{const m=back(b.m);return {m,t:turn(m,b.t).map(n=>-n)};},go=(b,p)=>add(turn(b.m,p),b.t);
// Her hand as modelled: a place in it from centimetres along d, n and t (ARM), and its finger joints there: the knuckles and the middle joints of index to little finger.
export const inHand=([d,n,t])=>[0,1,2].map(i=>ARM.w[i]+(ARM.d[i]*d+ARM.n[i]*n+ARM.t[i]*t)/100);
export const KNUCKLES=[[8,0,2.55],[8.3,0,.85],[7.9,0,-.9],[7.2,0,-2.5]].map(inHand),MIDDLES=[[11.45,.99,2.87],[12.2,.87,.97],[11.48,.91,-1.01],[9.79,1.28,-2.76]].map(inHand),THUMBAT=onPhone(THUMB[1]);
// A hand at the wrist place w, pointing along d, its palm facing n.
export const handAt=(w,d,n)=>{d=unit(d);n=unit(add(n,d,-dot(n,d)));return pin(mul(set(d,n,cross(n,d)),back(set(ARM.d,ARM.n,cross(ARM.n,ARM.d)))),ARM.w,w);};
export const POLE=[.42,-1,-.12];
const plane=(a,b)=>{const u=unit(a),n=unit(cross(a,b));return set(u,n,cross(u,n));},UP0=add(ARM.e,ARM.s,-1),LOW0=add(ARM.w,ARM.e,-1),V0=unit(LOW0),UPPER0=back(plane(UP0,LOW0)),n0=unit(cross(UP0,LOW0)),FORE0=back(set(V0,n0,cross(V0,n0)));
// hand: a bone (handAt). shoulder: how far her shoulder has moved with her breath. pole: which way her elbow points. curl: for each finger how much further its two joints close; thumb: its own turn about its root.
// twist: how far her forearm is turned about itself, near `was`, so it never jumps from one way round to the other.
export function arm({hand=STILL,shoulder=[0,0,0],pole=POLE,curl=null,thumb=SAME,was=0}){
 const s=add(ARM.s,shoulder),w=go(hand,ARM.w),e=bend(s,w,UPPER,FORE,pole),a=add(e,s,-1),b=add(w,e,-1),v=unit(b),n=unit(cross(a,b)),up=mul(plane(a,b),UPPER0),low=mul(set(v,n,cross(v,n)),FORE0),r=mul(back(low),hand.m);
 // The part of the hand's turn that is about the forearm.
 let twist=2*Math.atan2(dot([r[7]-r[5],r[2]-r[6],r[3]-r[1]],V0),1+r[0]+r[4]+r[8]);twist+=Math.round((was-twist)/2/Math.PI)*2*Math.PI;
 const out={arm:pin(up,ARM.s,s),hand,thumb:after(hand,pin(thumb,THUMBAT))};for(let i=0;i<4;i++)out['fore'+i]=pin(i?mul(low,about(V0,twist*i/3)):low,ARM.e,e);
 for(let i=0;i<4;i++){const c=curl?curl[i]:[0,0],f=c[0]?after(hand,pin(about(ARM.t,-c[0]),KNUCKLES[i])):hand;out['f'+i]=f;out['t'+i]=c[1]?after(f,pin(about(ARM.t,-c[1]),MIDDLES[i])):f;}
 return {bones:out,elbow:e,twist,wrist:Math.acos(Math.max(-1,Math.min(1,dot(v,turn(hand.m,ARM.d)))))};}
