// The velvet flower bed: a deep round nest. Seven fat petals pressed together, rounded on top and rolling out over the rim, a puffed bowl under them, and a small plump cushion with a button.
// node scripts/room/plush.mjs [quick]   writes shared/book/room/plush.bin (quick: coarse, only for looking). Modelled from a photo the author sent (../../../art/flower-bed-wanted.png), none of it is in here.
// Its own measure: x along the wall, y up, z towards the hall; metres. plush-rig.js says where it stands.
import {V,T,PARTS,part,solid,egg,smax,smin,noise,clamp,mix,step,hypot,max,min,abs,sin,cos,exp,PI,atan2,slimmer,packed} from './sculpt.mjs';
import {PLUSH} from '../../shared/book/room/plush-rig.js';
const SX=PLUSH.wide/1.5,SZ=PLUSH.deep/1.5,N=7,HALF=PI/N,one=()=>[[0,1]];
function hash(n){const x=sin(n*12.9898+4.1)*43758.5453;return x-Math.floor(x);}
// A fold of gathered cloth: round on top, sharp in between, never quite even.
const gather=(k,seed,y=0)=>{const w=k+1.1*noise(k*.37+seed,seed*3.1,y*2.5);return 1-abs(sin(w*PI));};
// Petals, from the front round: the two in front are low and lie over the rim, the rest rise towards the back. Each has a piece of the bowl under it.
const petals=Array.from({length:N},(_,i)=>{const a=(i+.5)/N*PI*2,k=step(.03,.60,.5-.5*cos(a)),top=mix(.72,1.17,k)+(hash(i)-.5)*.04,foot=mix(.21,.22,k);return {i,a,c:cos(a),s:sin(a),high:(top-foot)/2,mid:(top+foot)/2,lean:mix(.40,.34,k),root:mix(1.02,.93,k),thick:mix(.37,.365,k),arch:mix(2.35,2.7,k),full:mix(1.06,1.15,k),tilt:(hash(i+9)-.5)*.10};});
const bowls=petals.map(o=>({...o,i:o.i+N,low:true,high:.25,mid:.235,lean:.50,root:.90,thick:.42,arch:4.5,full:1.12}));const rows=[...petals,...bowls];
// Into a petal's own place: how far out, how high, and how far round from its middle (1: where it meets the next).
const place=(o,p)=>{const x=p[0]/SX,z=p[2]/SZ,u=x*o.s+z*o.c,v=x*o.c-z*o.s;return [hypot(u,v),p[1],atan2(v,u)/HALF];};
const shape=(o,q)=>{const [r,y,w]=q,h=y-o.mid;return [r-o.root-o.lean*(h+o.high)-o.tilt*w*.5+.05*w*w,h,w,h/o.high];};
// Full right up to its neighbours, where it turns in steeply, and round over the top.
const plain=(o,q)=>{const [u,h,w,s]=shape(o,q),t=w*HALF*max(.3,q[0]),k=(abs(u/o.thick)**2.3+abs(s)**2.4+abs(w/o.full)**o.arch)**.42,l=hypot(u,h,t);return k<1e-3?-o.thick:max(l*(1-1/k),-.25)*.75;};
const fat=(o,q)=>{const [u,h,w,s]=shape(o,q),t=w*HALF*q[0],g=atan2(s,u/o.thick),out=step(-.3,.5,u/o.thick);let d=plain(o,q);
 // The seam over the middle, with the cloth a little drawn in beside it.
 d+=(o.low?.006:.011)*exp(-abs(t)/.016)+.007*exp(-abs(t)/.08);
 // Where it is sewn on it is gathered: folds run up from there, longer on the outside. Shorter ones run in from its neighbours.
 const low=o.low?step(.15,.75,s):step(mix(-.25,.25,out),-.75,s),side=step(.50,.86,abs(w))*(1-.8*step(.9,1.05,abs(w)));
 d+=low*mix(.003,.026,out)*gather(w*(o.low?5.3:4.7),o.i*3+5,g*.2)+(1-low)*(o.low?0:1)*step(.10,.75,s*.7+u/o.thick*.5)*(1-.85*step(.55,.80,abs(w)))*.014*step(-.25,.5,noise(w*2.2+o.i*3,g*.8,o.i*5)+.45*abs(w))*gather(w*5.0,o.i*5+11,g*.16)+(1-low)*side*.006*gather(g*2.9,o.i*2+30+(w>0?1:0),abs(w)*2);
 // Soft dents and swellings, as in anything stuffed by hand.
 d+=.015*noise(u*2.6+o.i*7,h*3.1,t*3.2);return o.low?smax(d,-q[1]-.03,.05):d;};
// The cushion, sunk deep between the petals: plump, highest halfway out, drawn in at the button, pleated to the rim.
const RAD=.74,RX=RAD*SX,RZ=RAD*SZ,cush0=p=>egg([p[0],p[1]-.27,p[2]],[0,0,0],[RX,.25,RZ]);
const cushion=p=>{const r=hypot(p[0]/RX,p[2]/RZ),a=atan2(p[2]/RZ,p[0]/RX),up=step(.14,.28,p[1]),d=cush0(p);
 return d+up*(.095*exp(-((r/.15)**2))+.022*exp(-((r/.42)**2))+.022*step(.10,.34,r)*(1-.35*step(.7,1,r))*gather(a*17/(2*PI),77,r*.3))+.014*noise(p[0]*3.3,9,p[2]*3.3);};
const button=p=>egg(p,[0,.43,0],[.058,.026,.058]);
// Everything without its folds, for the shade.
const all=p=>{let d=min(cush0(p),.9);for(const o of rows){const q=place(o,p);if(abs(q[2])>1.9)continue;d=min(d,plain(o,q));}return min(d,p[1]+.03);};
const rest=(p,but)=>{let d=9;for(const o of rows){if(but===o)continue;const q=place(o,p);if(abs(q[2])>1.9)continue;d=min(d,plain(o,q));}return but==='c'?d:min(d,cush0(p));};
const H=process.argv.includes('quick')?.024:.0165,box=(o,r0,r1,lo,hi)=>{const X=[],Z=[];for(const r of [r0,r1])for(let k=-4;k<=4;k++){const a=o.a+k/4*HALF*1.15;X.push(r*sin(a)*SX);Z.push(r*cos(a)*SZ);}return [[min(...X),lo,min(...Z)],[max(...X),hi,max(...Z)]];};
part('bed',()=>{
 solid(cushion,[[-RX-.03,.10,-RZ-.03],[RX+.03,.56,RZ+.03]],H,{kind:0,bones:one,keep:p=>p[1]>.14&&rest(p,'c')>-.05});
 solid(button,[[-.07,.39,-.07],[.07,.48,.07]],.008,{kind:1,bones:one,keep:p=>p[1]>.415});
 for(const o of rows){const f=p=>fat(o,place(o,p));
  solid(f,box(o,.45,1.70,-.05,o.mid+o.high+.07),H,{kind:2+o.i,bones:one,keep:p=>p[1]>-.02&&abs(place(o,p)[2])<1.2&&rest(p,o)>-.05&&(cush0(p)>-.04)&&(hypot(p[0]/SX,p[2]/SZ)>.8||p[1]>.25)});}});
// Fewer triangles first, so only the points that stay are shaded.
for(const v of V){v.ao=v.shade=1;v.uv=[0,0];}
const lists=[slimmer(.0050,()=>[.024,0]),slimmer(.013,()=>[.022,0])],used=[...new Set(lists.flatMap(l=>l.ix))].map(i=>V[i]);
// Shade: how much sky a point sees past the whole bed, how deep it lies in a fold, and how much of the lamp reaches it.
const SUN=(v=>v.map(n=>n/hypot(...v)))([-.42,.7,.6]),DIRS=[];for(let i=0;i<22;i++){const y=1-(i+.5)/22,r=Math.sqrt(1-y*y),a=i*2.39996;DIRS.push([cos(a)*r,y,sin(a)*r]);}
const own=v=>v.kind===0?cushion:v.kind===1?button:null;
for(const v of used){const {p,n}=v,at=k=>p.map((a,i)=>a+n[i]*k);let open=0,sum=0;const q0=at(.03);
 for(const d of DIRS){const w=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(w<.03)continue;let free=1;for(let s=.07;s<.95;s*=1.65){const k=all(q0.map((a,i)=>a+d[i]*s));free=min(free,clamp(.5+k/(s*.55)));if(free<=0)break;}open+=w*free;sum+=w;}
 const down=clamp(.5+.5*n[1]+.15);v.sky=sum?open/sum*mix(.55,1,down):.1;
 let lamp=1;for(let s=.06;s<1.3;s*=1.45)lamp=min(lamp,clamp(.5+all(q0.map((a,i)=>a+SUN[i]*s))/(s*.30)));v.lamp=lamp;
 const o=rows[v.kind-2],near=p2=>{if(own(v))return own(v)(p2);return fat(o,place(o,p2));},near2=k=>clamp(near(at(k))/k);
 // .5 on flat cloth, less down in a fold, more along a ridge.
 v.fold=clamp(.5+.9*(near2(.035)-.93)+.5*(near2(.012)-.95));
 let meet=9;{const d=own(v)?rest(p,'c'):rest(p,o);meet=d;}
 v.sky*=mix(.30,1,step(-.03,.10,meet));v.ao=clamp(v.sky);v.shade=clamp(v.lamp);}
console.log('sky',avg('ao'),'lamp',avg('shade'),'fold',avg('fold'));
function avg(k){return [min,max].map(f=>used.reduce((a,v)=>f(a,v[k]),.5).toFixed(2)).join('-')+' '+(used.reduce((a,v)=>a+v[k],0)/used.length).toFixed(2);}
packed(new URL('../../shared/book/room/plush.bin',import.meta.url),lists,12000,v=>[v.ao*255,v.shade*255,v.fold*255,v.kind]);
