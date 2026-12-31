// The measures of the mermaid room and its hallway, in the left-hand wall past Darren and the dark room: where it is, how deep the water stands, where you can walk and where the camera fits.
// Metres. Its doorway is just like the others (DOOR), with its middle at MERZ; everything runs away from it along -x. The dark room behind the EXIT ends at z 42.6, so nothing here may come nearer than FROM.
import {HALF,DOOR,MERZ,POOLFROM} from './shaders.js';
const IN=HALF+DOOR.deep,Z=MERZ;
export const FROM=43,WAY={x0:-IN,x1:-IN-11,half:1.7,h:3.5},MER={x0:-IN-11,x1:-IN-28,half:8.5,h:8};
// Where the water stands, what lies under it, how high the tops of the stepping stones are, and how low Otis is while he swims: his back, his head and his tail stay out of the water.
export const WATER=-.13,BOTTOM=-.54,TOP=.13,SWIM=-.41;
// left of the wall, past the dark room and before the star pool.
export const isMermaid=(x,z)=>x<-HALF&&z>FROM&&z<=POOLFROM;
// The stepping stones: x, z, how wide (half); the first two are lower, so you step up from the doorway bit by bit. Down the hallway a little to and fro, then on towards the pool's near end.
export const STEPS=[[-7.3,.05,.52],[-8.25,-.22,.5],[-9.2,.2,.54],[-10.2,.3,.5],[-11.15,-.12,.55],[-12.15,-.32,.5],[-13.1,.08,.53],[-14.1,.34,.51],[-15.05,.02,.55],[-16.05,-.26,.52],[-17,.02,.54],[-18,.36,.55],[-18.95,.78,.52],[-19.85,1.3,.56],[-20.8,1.75,.62]].map(([x,z,r],i)=>({x,z:Z+z,r,top:[.05,.09][i]??TOP}));
// The coffin pool (its heights are before it sank: all of it, and she, stand sunk metres lower): at the middle of its near end (where she rests her head), along (ax, az) to its far end. Half its width at the near end, at the shoulders (out: how far along those are) and at the far end.
const A=.62;export const POOL={x:-24.4,z:Z+1.6,ax:-Math.cos(A),az:-Math.sin(A),long:4,near:.62,wide:1.15,out:2.92,far:.62,h:.78,water:.6,sunk:.22};
// Her head as the pool has it, at: its middle; turned to the side you come from, lifted, and tipped a little (degrees). HEAD.x, .y, .z: its own directions, across, up and the way she faces. Her shape and her paint both read it.
const facing=(turn,lift,tip)=>{const [a,b,c]=[turn,lift,tip].map(n=>n*Math.PI/180),F=[-Math.cos(a),0,Math.sin(a)],X=[Math.sin(a),0,Math.cos(a)],f=F.map((n,i)=>n*Math.cos(b)+(i===1?Math.sin(b):0)),h=F.map((n,i)=>(i===1?Math.cos(b):0)-n*Math.sin(b));return {x:X.map((n,i)=>n*Math.cos(c)+h[i]*Math.sin(c)),y:h.map((n,i)=>n*Math.cos(c)-X[i]*Math.sin(c)),z:f};};
export const HEAD={at:[.47,1.095,.03],...facing(16,2,-6)};
// Its corners on the floor plan, in a row around it. A place as the pool has it: [along, across].
// How fast the water runs, in metres a second, and which way. CURRENT: the flood, [x, z]; STIR: the water in the pool, [along, across]. The water's own waves (mermaid.js, mermaid-pool.js)
// and the hair and silk that lie on it all read these, so they always keep the same pace. DRAG: the flood's current as the pool has its directions.
export const CURRENT=[.36,.132],STIR=[-.118,-.047],DRAG=[CURRENT[0]*POOL.ax+CURRENT[1]*POOL.az,-CURRENT[0]*POOL.az+CURRENT[1]*POOL.ax];
export const poolAt=(x,z)=>{const a=x-POOL.x,b=z-POOL.z;return [a*POOL.ax+b*POOL.az,-a*POOL.az+b*POOL.ax];},fromPool=(u,v)=>[POOL.x+u*POOL.ax-v*POOL.az,POOL.z+u*POOL.az+v*POOL.ax];
export const CORNERS=[[0,-POOL.near],[POOL.out,-POOL.wide],[POOL.long,-POOL.far],[POOL.long,POOL.far],[POOL.out,POOL.wide],[0,POOL.near]];
// Its six sides: which way each looks out, and how far out it lies.
export const SIDES=CORNERS.map((p,i)=>{const q=CORNERS[(i+1)%6],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,-(q[0]-p[0])/l],s=Math.sign(n[0]*(p[0]-POOL.long/2)+n[1]*p[1]);return [n[0]*s,n[1]*s,s*(n[0]*p[0]+n[1]*p[1])];});
export const offPool=(x,z)=>{const [u,v]=poolAt(x,z);return Math.max(...SIDES.map(([a,b,c])=>a*u+b*v-c));};
// What else stands in the water and stops you: rounds x, z, a, b as in controls.js.
// The gravestones (scripts/room/graves.mjs): how wide and thick each shape is where you walk (half), and how high.
export const SHAPES={steps:[.45,.25,2.24],gothic:[.46,.21,2.54],tall:[.34,.31,2.58],lobed:[.40,.18,2.33],plain:[.40,.15,2.29],slab:[.44,.13,1.98],snapped:[.43,.23,1.4]};
// x, z (from MERZ), shape, size, the way it looks (degrees; 90: to the hallway), how far it leans back and to its side (degrees), and how light a grey (0 to 1).
export const GRAVES=[
 // Along the far wall.
 [-33.1,-6.9,'slab',1.35,70,5,-6,.15],[-32.9,-4.3,'tall',1.2,80,-3,5,.55],[-33.3,-1.6,'slab',1.5,95,4,7,.3],[-32.8,.9,'gothic',1.15,92,3,-4,.7],[-33.4,3.2,'lobed',1.25,100,-4,6,.2],[-32.7,5.5,'steps',1.15,112,5,-7,.6],[-33.2,7.5,'slab',1.4,125,-3,4,.4],
 // Behind the pool, as in the picture: the big ones that lean together.
 [-30.7,-5.6,'lobed',1.1,62,6,8,.8],[-30.5,-3.1,'slab',1.3,75,-4,-7,.35],[-30.6,1.9,'plain',1.2,88,4,-9,.45],[-30.1,4.5,'snapped',1.15,108,-5,6,.75],
 // Along the two long walls.
 [-19.1,-7.2,'gothic',1.05,15,4,5,.35],[-21.6,-7.5,'slab',1.25,-8,5,-8,.6],[-24.2,-7.1,'steps',1.1,10,-4,6,.25],[-26.7,-7.5,'plain',1.25,-12,3,7,.7],[-29,-7.6,'snapped',1.2,20,6,-5,.4],
 [-19.2,7.3,'slab',1.2,172,5,6,.5],[-21.7,7.5,'tall',1.1,185,-4,-6,.25],[-24.4,7.2,'lobed',1.2,176,5,5,.65],[-27,7.5,'gothic',1.1,190,-3,-5,.45],[-29.7,7.2,'slab',1.3,165,4,8,.2],
 // In among them.
 [-19.3,-4.1,'lobed',.95,62,-5,7,.55],[-21.9,-3.9,'snapped',1,40,6,-6,.85],[-24.7,-4.5,'tall',.95,28,-3,-8,.4],[-27.7,-4.9,'gothic',.95,35,5,6,.6],
 [-19.1,4.4,'steps',.95,130,4,-6,.75],[-22.1,5,'plain',1,150,-5,9,.3],[-25,4.7,'steps',1.05,150,5,5,.5],[-29.8,-.2,'gothic',1.1,86,3,6,.5],[-23.1,-2.3,'slab',.85,50,-4,8,.45],[-30.9,-7.4,'tall',1.05,40,4,-5,.6],[-27.9,3.9,'slab',.95,140,-6,-7,.8]
].map(([x,z,shape,size,yaw,back,side,tone])=>({x,z:Z+z,shape,size,yaw:yaw*Math.PI/180,back:back*Math.PI/180,side:side*Math.PI/180,tone}));
// The hands that reach out of the water, as the pool has their places [along, across], or [x, z from MERZ, 1]: which of the four (mermaid.mjs), how it is turned (degrees), size.
export const HANDS=[[.1,-2.6,0,0,-145,1.12],[3.45,-1.5,0,1,-40,1],[2.9,-3.8,0,3,-70,1.05],[5.55,1.75,0,2,20,1.15],[-20.6,-2.6,1,3,10,1],[-22.9,6.3,1,2,140,1.05],[-28.7,-5.9,1,0,60,1],[-31.6,-1.2,1,3,90,1.15]].map(([a,b,plain,shape,yaw,size])=>{const [x,z]=plain?[a,Z+b]:fromPool(a,b);return {x,z,shape,size,yaw:yaw*Math.PI/180};});
// Lily pads: place, how wide (half), where the notch is.
export const PADS=[[-1.15,1.75,0,.46,.4],[-.75,-1.75,0,.36,2.1],[1.9,-2.95,0,.50,4],[3.0,-2.35,0,.34,1.2],[4.95,.95,0,.44,3],[2.9,2.25,0,.32,5.2],[-20.9,-5.6,1,.42,.9],[-21.2,3.3,1,.38,2.8],[-26.2,6.2,1,.45,1.9],[-30.9,3.2,1,.40,4.4],[-25.9,-6,1,.36,3.6]].map(([a,b,plain,r,turn])=>{const [x,z]=plain?[a,Z+b]:fromPool(a,b);return {x,z,r,turn};});
// Her tail fin swings up and down past the pool's far end, as far along as to and as far across as half (test-results/room-mermaid/tail.mjs measures it): nobody stands or swims there.
export const FIN={at:POOL.long+.3,to:POOL.long+.98,half:.7};
export const STANDING=GRAVES.map(({x,z,shape,size,yaw})=>{const [w,t,h]=SHAPES[shape],c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));return {x,z,a:(c*w+s*t)*size+.27,b:(s*w+c*t)*size+.27,h:h*size+BOTTOM};}).concat(HANDS.map(({x,z,size})=>({x,z,a:.16*size+.2,b:.16*size+.2,h:.8*size+WATER})),(([x,z])=>({x,z,a:1,b:1,h:1.9}))(fromPool(FIN.at,0)));
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
// How high the ground is. Stones that nearly touch carry you over the gap between them; past their edge it goes down to the bottom.
export function bed(x,z){if(x>-IN-.12)return 0;let up=BOTTOM;for(const s of STEPS)if(Math.abs(x-s.x)<1.1)up=Math.max(up,BOTTOM+(s.top-BOTTOM)*ease((s.r+.38-Math.hypot(x-s.x,z-s.z))/.2));return up*ease((-IN-.12-x)/.28);}
// The ground as Otis has it: in the deep he swims, and only on a stone itself does he stand.
export function paddle(x,z){if(x>-IN-.12)return 0;let up=SWIM;for(const s of STEPS)if(Math.abs(x-s.x)<1)up=Math.max(up,SWIM+(s.top-SWIM)*ease((s.r+.30-Math.hypot(x-s.x,z-s.z))/.24));return up*ease((-IN-.12-x)/.28);}
// 1 where he swims, 0 where he stands: from how high he is.
export const afloat=(x,y,z)=>isMermaid(x,z)&&x<-IN-.12?ease((WATER-.05-y)/.16):0;
// While you walk on the stones he keeps to them too, before or behind you: a place along the line of them. way: which way along them he was last (1: into the room). null: you are in the water, or there is no stone left on that side.
const LINE=[[-IN-.02,Z+.05],...STEPS.map(s=>[s.x,s.z])].map(([x,z],i,all)=>[x,z,i?Math.hypot(x-all[i-1][0],z-all[i-1][1]):0]);{let l=0;for(const p of LINE)p[2]=l+=p[2];}
const online=l=>{let i=1;while(i<LINE.length-1&&LINE[i][2]<l)i++;const [a,b]=[LINE[i-1],LINE[i]],k=Math.min(1,Math.max(0,(l-a[2])/(b[2]-a[2])));return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
export function perch(x,z,yaw,way=-1){if(!isMermaid(x,z)||x>-IN-.12||bed(x,z)<WATER)return null;let far=1e9,at=0,dir=0;for(let i=1;i<LINE.length;i++){const [ax,az,l]=LINE[i-1],dx=LINE[i][0]-ax,dz=LINE[i][1]-az,L=Math.hypot(dx,dz),k=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(L*L))),d=Math.hypot(ax+dx*k-x,az+dz*k-z);if(d<far){far=d;at=l+L*k;dir=(Math.sin(yaw)*dx-Math.cos(yaw)*dz)/L;}}
 if(Math.abs(dir)>.35)way=-Math.sign(dir);const to=at+way*.78;if(to<0||to>LINE[LINE.length-1][2]+.2)return null;const [px,pz]=online(to);return {x:px,z:pz,way};}
// 1 where you stand in the water, 0 on a stone.
export const wet=(x,z)=>isMermaid(x,z)?ease((WATER-.02-bed(x,z))/.3):0;
export const MERZONES=[[-IN-.5,-HALF+.8,Z-DOOR.half+.3,Z+DOOR.half-.3],[WAY.x1-.45,WAY.x0-.35,Z-WAY.half+.35,Z+WAY.half-.35],[MER.x1+.5,MER.x0-.35,Z-MER.half+.5,Z+MER.half-.5]];
// Out of the pool and off what stands there, along the nearest side: the new place, and which way you were pushed (null: nothing stopped you).
export function aside(x,z,room=.3){let push=null;const [u,v]=poolAt(x,z);let far=-1e9,side=null;for(const s of SIDES){const d=s[0]*u+s[1]*v-s[2];if(d>far){far=d;side=s;}}
 if(far<room){const [a,b]=[side[0]*POOL.ax-side[1]*POOL.az,side[0]*POOL.az+side[1]*POOL.ax];x+=a*(room-far);z+=b*(room-far);push=[a,b];}
 for(const o of STANDING){const a=(x-o.x)/(o.a+room-.3),b=(z-o.z)/(o.b+room-.3),l=Math.hypot(a,b);if(l<1){const k=l||1;x=o.x+(l?a/k:1)*(o.a+room-.3);z=o.z+b/k*(o.b+room-.3);const p=(l?a:1)/o.a,q=b/o.b,n=Math.hypot(p,q);push=[p/n,q/n];}}
 return {x,z,push};}
// Otis swims round what is in his way: the pool, the stones, the hands and the lily pads.
export function dodge(x,z){if(!isMermaid(x,z)||x>MER.x0-.3)return [x,z];for(let i=0;i<3;i++){const o=aside(x,z,.27);let moved=!!o.push;x=o.x;z=o.z;for(const p of PADS){const a=x-p.x,b=z-p.z,l=Math.hypot(a,b),r=p.r+.25;if(l<r){const k=l>1e-4?r/l:0;x=k?p.x+a*k:p.x+r;z=p.z+b*k;moved=true;}}if(!moved)break;}return [x,z];}
// Where he can swim, as squares .2 m wide, all of them joined up; made the first time it is asked for. With it he finds his way out from between the pool and the gravestones.
const CELL=.2,[GX,GZ,NX,NZ]=[MER.x1+.4,Z-MER.half+.4,Math.floor((MER.x0-MER.x1-.7)/CELL),Math.floor((MER.half*2-.8)/CELL)];let water=null;
const square=(x,z)=>[Math.min(NX-1,Math.max(0,Math.round((x-GX)/CELL))),Math.min(NZ-1,Math.max(0,Math.round((z-GZ)/CELL)))],middle=c=>({x:GX+c%NX*CELL,z:GZ+Math.floor(c/NX)*CELL});
// Steps outward from one square; done(c) ends it. Gives the square each was reached from.
function spread(start,ok,done=()=>false){const by=new Int32Array(NX*NZ).fill(-1),list=[start];by[start]=start;for(let q=0;q<list.length;q++){const c=list[q];if(done(c))return {by,end:c};const i=c%NX,j=(c-i)/NX;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=i+a,l=j+b,n=l*NX+k;if(k<0||l<0||k>=NX||l>=NZ||by[n]>=0||!ok(n)||a&&b&&!(ok(j*NX+k)&&ok(l*NX+i)))continue;by[n]=c;list.push(n);}}return {by,end:-1};}
function swims(){if(water)return water;const ok=new Uint8Array(NX*NZ);for(let c=0;c<ok.length;c++){const {x,z}=middle(c),[a,b]=dodge(x,z);ok[c]=Math.hypot(a-x,b-z)<1e-6?1:0;}const [i,j]=square(MER.x0-1.2,Z+.9),{by}=spread(j*NX+i,c=>ok[c]);return water=ok.map((_,c)=>by[c]>=0?1:0);}
const nearest=(x,z)=>{const w=swims(),[i,j]=square(x,z);if(w[j*NX+i])return j*NX+i;let best=-1,far=1e9;for(let c=0;c<w.length;c++)if(w[c]){const m=middle(c),d=Math.hypot(m.x-x,m.z-z);if(d<far){far=d;best=c;}}return best;};
const inWater=(x,z)=>isMermaid(x,z)&&x<MER.x0-.3;
// The place itself if he can get there, or else the nearest where he can.
export function reach(x,z){if(!inWater(x,z))return {x,z};const [i,j]=square(x,z);return swims()[j*NX+i]?{x,z}:middle(nearest(x,z));}
// The way round everything from a to b: places to swim to, one after the other. null: neither the room nor its water.
export function around(a,b){if(!inWater(a.x,a.z)||!isMermaid(b.x,b.z))return null;const w=swims(),from=nearest(a.x,a.z),to=nearest(b.x,b.z),{by,end}=spread(from,c=>w[c],c=>c===to);if(end<0)return null;const all=[];for(let c=end;;c=by[c]){all.unshift(middle(c));if(c===from)break;}
 // Straight on wherever nothing is in between.
 const see=(p,q)=>{const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.08);for(let i=1;i<n;i++){const [k,l]=square(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n);if(!w[l*NX+k])return false;}return true;},out=[all[0]];for(let i=0;i<all.length-1;){let j=all.length-1;while(j>i+1&&!see(all[i],all[j]))j--;out.push(all[j]);i=j;}return out;}
// Room for the camera, and for Otis.
export function clearMermaid(x,y,z,m=.2){const w=Math.abs(z-Z);if(y<.2)return false;
 return x>-IN-m-.05&&x<-HALF+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x<WAY.x0-m&&x>WAY.x1-m-.05&&w<WAY.half-m&&y<WAY.h-m||x<MER.x0-m&&x>MER.x1+m&&w<MER.half-m&&y<MER.h-m&&!(y<1.35&&offPool(x,z)<m)&&!(y<3&&STANDING.some(o=>y<o.h&&Math.hypot((x-o.x)/(o.a-.15),(z-o.z)/(o.b-.15))<1));}
