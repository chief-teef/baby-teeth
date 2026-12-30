// The four cats, the faucet and the tooth of the bathtub room: node scripts/room/bath-cats.mjs
// The cats are modelled the way Otis is (otis.mjs): the same head with its muzzle, brow and cheeks, larger ears after the author's drawing, and how long
// the fur is at every point. bath-cats.js paints them. Writes shared/book/room/bath-cats.bin. Places and sizes: bath-way.js. Tools: sculpt.mjs.
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';
import {V,T,solid,sweep,curve,ball,egg,cone,smin,smax,clamp,mix,step,add,sub,dot,unit,hypot,min,max,sin,cos,abs,bead} from './sculpt.mjs';
import {CATS,TUB,HEAD,EYES,headOf} from '../../shared/book/room/bath-way.js';
import {BATHZ} from '../../shared/book/room/shaders.js';
const HERE=new URL('../../shared/book/room/',import.meta.url),NAMES=['brown','black','grey','orange'],K=HEAD.size,none=()=>[];
let coarse=0;
// Heads, in Otis's own measures (metres of him, his nose towards +z).
function face(p,E,asleep){const m=[abs(p[0]),p[1],p[2]];let d=egg(p,[0,.372,.262],[.065,.055,.06]);d=smin(d,egg(m,[.043,.343,.270],[.039,.036,.039]),.03);d=smin(d,egg(p,[0,.332,.285],[.04,.027,.038]),.025);
 d=smin(d,cone(p,[0,.385,.3],[0,.352,.335],.021,.0115),.022);d=smin(d,egg(m,[.0125,.336,.332],[.0175,.0135,.0165]),.014);d=smin(d,egg(p,[0,.3215,.326],[.0125,.0095,.013]),.012);
 // Shut eyes are soft mounds; open ones sit in shallow sockets under a brow.
 if(asleep)return smin(d,egg(m,[E.x,E.y-.001,E.z-.002],[.0165,.0125,.0135]),.008);
 d=smax(d,-(hypot(m[0]-E.x,m[1]-E.y,m[2]-E.z-.012)-E.r-.0035),.012);return smin(d,egg(m,[E.x+.001,E.y+E.r+.007,.301],[.022,.006,.013]),.014);}
function ear(p){const m=[abs(p[0]),p[1],p[2]],a=[.043,.398,.262],b=[.067,.482,.255],c=clamp(dot(sub(m,a),sub(b,a))/dot(sub(b,a),sub(b,a))),q=sub(m,add(a,sub(b,a),c)),w=mix(.041,max(.005,coarse*.6),c**1.1),t=max(.0085,coarse*.95)*(1-.45*c);const d=(hypot(q[0]/w,q[1]/w,q[2]/t)-1)*t*.8;return coarse?d:smax(d,-egg(m,[.054,.430,.283],[.031,.052,.0205]),.004);}
// Bodies of the two dry cats, in metres of the room: x along the ledge away from the head, y up from the middle of the head, z towards the water.
// They lie on their bellies: front legs stretched out under the chin, the near back leg folded with its foot forward, the tail curled round it.
const FLOOR=TUB.h-CATS.black.y;
const PAWS=[[[-.47,FLOOR+.055,.10],[-.38,FLOOR+.055,-.13]],[[-.40,FLOOR+.055,.12],[-.47,FLOOR+.055,-.10]]],HIND=[.50,FLOOR+.05,.10],PAW=[.095,.058,.070];
const TAIL=curve([[1.02,-.20,-.34],[1.19,-.29,-.24],[1.23,-.31,-.04],[1.10,-.31,.13],[.90,-.31,.20],[.70,-.31,.205]],16);
const paw=(p,c)=>{let d=egg(p,c,PAW);for(const z of [-.75,-.26,.26,.75])d=smin(d,egg(p,[c[0]-PAW[0]*(.98-.35*z*z),c[1]-.012,c[2]+z*PAW[2]],[.034,.040,.021]),.013);return d;};
function lying(p,no){let d=smin(egg(p,[.12,-.13,-.25],[.25,.25,.22]),egg(p,[.45,-.13,-.29],[.42,.25,.24]),.14);d=smin(d,egg(p,[.84,-.14,-.31],[.27,.245,.24]),.10);d=smin(d,egg(p,[.45,FLOOR+.07,-.22],[.50,.09,.25]),.08);
 d=smin(d,cone(p,[.13,-.08,-.24],[.01,-.04,-.10],.20,.17),.08);d=smin(d,egg(p,[.10,-.21,-.06],[.14,.16,.11]),.06);d=smin(d,egg(p,[.82,-.17,-.12],[.225,.20,.15]),.035);
 for(const [k,q] of PAWS[no].entries()){const z=k?-.16:.02;d=smin(d,smin(cone(p,[.12,-.27,z],[q[0]+.06,q[1]+.006,q[2]],.080,.056),paw(p,q),.03),.04);}
 d=smin(d,smin(cone(p,[.86,-.30,.03],[HIND[0]+.06,HIND[1]+.004,HIND[2]],.062,.050),paw(p,HIND),.03),.03);
 let t=9;for(let i=1;i<TAIL.length;i++)t=min(t,cone(p,TAIL[i-1],TAIL[i],.056-.012*(i-1)/TAIL.length,.056-.012*i/TAIL.length));return smin(d,t,.03);}
// How long the fur is, in metres of Otis: short on face, ears and feet, long on cheeks, chest and tail.
const headFur=q=>{let l=.0125;l=mix(l,mix(.0052,.0018,step(.31,.335,q[2])),step(.27,.325,q[2]));l=max(l,.0185*step(.035,.062,abs(q[0]))*step(.305,.275,q[2])*step(.385,.35,q[1]));l=mix(l,.0024,step(.41,.43,q[1]));if(q[1]>.40&&q[1]<.43&&q[2]>.27)l=max(l,.009*step(.43,.41,q[1]));return l;};
const bodyFur=(p,no)=>{let near=9;for(const c of [...PAWS[no],HIND])near=min(near,hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]));let l=.0165;l=max(l,.021*step(.35,.1,p[0])*step(-.3,-.05,p[2]));if(p[0]>.6&&p[2]>.03||p[0]>1.08)l=.017;return l*mix(.22,1,step(.10,.24,near));};
const parts=[];
for(const [no,name] of NAMES.entries()){const {to,from}=headOf(name),wet=name==='brown'||name==='orange',which=name==='grey'?1:0,E=EYES[name],H=p=>min(smin(face(from(p),E,E.shut),ear(from(p)),.006))*K,B=wet?p=>egg(p,[0,-.24,-.11],[.235,.34,.25]):p=>lying(p,which),f=p=>smin(H(p),B(p),wet?.05:.045);
 const low=wet?TUB.water-CATS[name].y-.07:FLOOR-.012,box=[[-.62,low-.03,wet?-.5:-.64],[wet?.62:1.36,.55,.5]];
 for(const [lod,h] of [.0235,.046,.068].entries()){coarse=lod?h/K:0;const start=T.length,first=V.length;
  solid(f,box,h,{kind:0,bones:none,keep:p=>p[1]>low-(lod?h*.5:0)});
  for(let i=first;i<V.length;i++){const v=V[i],q=from(v.p);v.hw=wet?1:step(-.03,.03,B(v.p)-H(v.p));let ao=1;for(const d of [.055,.13,.26])ao-=clamp(d-f(add(v.p,v.n,d)),0,d)/d*.3;v.ao=clamp(ao,.1);v.fur=mix(wet?.012:bodyFur(v.p,which),headFur(q),v.hw)/.022;}
  const skin=T.length,put=(from_,kind)=>{for(let i=from_;i<V.length;i++){const v=V[i];if(v.done)continue;const n=add(to(add(v.p,v.n)),to(v.p),-1);v.p=to(v.p);v.n=unit(n);v.kind=kind;v.hw=v.hw??1;v.ao=1;v.fur=0;v.done=1;}};
  if(!E.shut)for(const s of [1,-1]){const i=V.length;bead([E.x*s,E.y,E.z],E.r,1,none,lod?6:14);put(i,1);}
  {const i=V.length;bead([0,.3485,.3495],.0068,2,none,lod?4:8);for(let j=i;j<V.length;j++){const v=V[j];v.p=[v.p[0]*1.08,.3485+(v.p[1]-.3485)*.78,.3495+(v.p[2]-.3495)*.75];}put(i,2);}
  // Whiskers, long and pale: flat ribbons, each seen from both sides.
  if(!lod)for(const s of [1,-1])for(let i=0;i<9;i++){const at=V.length,row=i%3,far=i/3|0,a=[s*(.017+.0035*far),.3415-row*.004+(name==='brown'?.006:0),.340-far*.0045],l=.066+.012*(i*7%4),d=unit([s,.16-.2*row+.05*far,.28-.3*far]);for(let k=0;k<=6;k++){const t=k/6,p=add(add(a,d,l*t),[0,-.018*t*t,-.018*t*t]),w=.00075*(1-.8*t),e=V.length;for(const y of [1,-1])V.push({p:add(p,[0,y*w,0]),n:unit([s*.2,.7,.6]),hw:t});if(k)T.push([e-2,e-1,e],[e-1,e+1,e],[e-2,e,e-1],[e-1,e,e+1]);}put(at,3);}
  parts.push(start*3,skin*3,T.length*3);}}
const metal=T.length;
// The faucet on the ledge between the two dry cats, over the water, with a hot and a cold knob: metal (7), a pink cap (8) and a blue one (9).
{const from=V.length,X=TUB.in1+.52,H=TUB.h,put=(f,lo,hi,h,kind)=>solid(f,[lo,hi],h,{kind,bones:none});
 const disc=(p,y,r,t)=>{const a=hypot(p[0],p[2])-r+.012,b=abs(p[1]-y)-t+.012;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-.012;};
 put(p=>smin(disc(p,.02,.13,.03),cone(p,[0,.0,0],[0,.10,0],.075,.055),.05),[-.17,-.03,-.17],[.17,.17,.17],.017,7);
 const neck=curve([[0,.03,0],[0,.30,0],[-.05,.50,0],[-.22,.60,0],[-.42,.55,0],[-.52,.40,0],[-.535,.30,0]],30);sweep(neck.map((p,i)=>({p,out:[0,0,1],w:i>27?.066:.054,t:i>27?.066:.054})),18,{kind:7,bones:none});
 {const c=neck.at(-1),b=V.length;V.push({p:[c[0],c[1]+.012,0],n:[0,-1,0],kind:7,uv:[0,0]});for(let i=0;i<18;i++){const g=i/18*6.28318;V.push({p:[c[0]+cos(g)*.064,c[1]+.002,sin(g)*.064],n:[0,-1,0],kind:7,uv:[0,0]});T.push([b,b+1+i,b+1+(i+1)%18]);}}
 for(const [z,cap] of [[-.42,8],[.42,9]]){const turn=z>0?.35:.6,arms=[0,1].map(i=>[cos(turn+i*1.5708),sin(turn+i*1.5708)]);
  put(p=>{const q=[p[0],p[1],p[2]-z];let d=smin(disc(q,.015,.10,.03),cone(q,[0,0,0],[0,.18,0],.05,.032),.04);d=smin(d,egg(q,[0,.20,0],[.05,.04,.05]),.03);for(const [a,b] of arms)for(const o of [-1,1])d=smin(min(d,cone(q,[0,.20,0],[a*.115*o,.20,b*.115*o],.02,.024)),ball(q,[a*.125*o,.20,b*.125*o],.036),.02);return d;},[-.19,-.03,z-.19],[.19,.27,z+.19],.0165,7);
  put(p=>egg(p,[0,.235,z],[.034,.018,.034]),[-.05,.2,z-.05],[.05,.27,z+.05],.012,cap);}
 for(let i=from;i<V.length;i++){const v=V[i];v.p=add(v.p,[X-(TUB.x0+TUB.x1)/2,H,0]);v.ao=0;v.hw=0;v.fur=0;}}
const split=T.length;
// A tooth one wide, with the water at its height 0: four rounded points with the valleys between them.
{const from=V.length,tooth=p=>{let d=egg(p,[0,.10,0],[.50,.53,.42]);for(const x of [-1,1])for(const z of [-1,1])d=smin(d,egg(p,[x*.23,.34+(x>0?.03:0)-(z<0?.02:0),z*.17],[.27,.31,.24]),.2);return d;};
 solid(tooth,[[-.6,-.22,-.5],[.6,.85,.5]],.062,{kind:6,bones:none,keep:p=>p[1]>-.17});for(let i=from;i<V.length;i++){const v=V[i];v.hw=0;v.fur=0;v.ao=clamp(tooth(add(v.p,v.n,.16))/.16);}}
// ---- Write it: a line of numbers per kind of number, each as the step from the one before, low bytes first; it packs far smaller.
const n=V.length,ix=T.flat(),cols=[];const col=(wide,f)=>{for(let k=0;k<wide;k++)cols.push(V.map(v=>Math.round(f(v)[k])&65535));};
if(n>65535)throw Error('Too many points');
col(3,v=>v.p.map(x=>x*4096));col(1,v=>[v.kind]);col(3,v=>v.n.map(x=>x*32767));col(1,v=>[v.ao*32767]);col(2,v=>[v.fur*32767,v.hw*32767]);cols.push(ix);
// First: how many points, how many corners, where the metal and the tooth start, then for each cat and fineness where its fur starts and ends and its last face.
const top=[n,ix.length,metal*3,split*3,...parts],out=cols.flatMap(a=>{let was=0;const lo=Buffer.alloc(a.length),hi=Buffer.alloc(a.length);a.forEach((x,i)=>{const d=x-was&65535;was=x;lo[i]=d&255;hi[i]=d>>8;});return [lo,hi];}),head=Buffer.alloc(top.length*4);top.forEach((x,i)=>head.writeUInt32LE(x,i*4));
const file=gzipSync(Buffer.concat([head,...out]),{level:9});writeFileSync(new URL('bath-cats.bin',HERE),file);console.log(n,'points',ix.length/3,'faces; faces of each cat, fine to coarse:',NAMES.map((m,i)=>m+' '+[0,1,2].map(l=>(parts[i*9+l*3+2]-parts[i*9+l*3])/3).join('/')).join(', '),'; metal',split-metal,'tooth',ix.length/3-split,'; bytes',file.length);
