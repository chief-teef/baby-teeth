// Models Otis, the author's orange cat, from their photos (../art/otis). Writes shared/book/room/otis.bin: every point with its bones, how long
// the fur is there, and how much light gets in. His coat is painted in shared/book/room/otis.js. Run: node scripts/room/otis.mjs
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';
import {BONES,JOINTS as J,KIND,EYE,NOSE,SCALE} from '../../shared/book/room/otis-rig.js';
const {hypot,min,max,abs,sin,cos,PI,sqrt,floor}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(n=>n/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*h*k/6;},smax=(a,b,k)=>-smin(-a,-b,k);
const egg=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=hypot(x,y,z),g=hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-min(...r):k*(k-1)/g;};
const cone=(p,a,b,ra,rb)=>{const d=sub(b,a),t=clamp(dot(sub(p,a),d)/dot(d,d));return hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t,p[2]-a[2]-d[2]*t)-mix(ra,rb,t);};
// A big soft cat: deep round belly that hangs a little, full cheeks, thick neck.
function torso(p){let d=egg(p,[0,.232,.085],[.094,.1,.135]);d=smin(d,egg(p,[0,.215,-.045],[.12,.108,.16]),.05);d=smin(d,egg(p,[0,.158,-.07],[.085,.06,.105]),.05);d=smin(d,egg(p,[0,.228,-.165],[.094,.1,.105]),.05);d=smin(d,egg(p,[0,.232,.175],[.066,.082,.066]),.05);return smin(d,cone(p,[0,.262,.165],[0,.325,.245],.07,.06),.05);}
function head(p){const m=[abs(p[0]),p[1],p[2]];let d=egg(p,[0,.372,.262],[.063,.055,.06]);d=smin(d,egg(m,[.041,.343,.272],[.037,.035,.038]),.03);d=smin(d,egg(p,[0,.332,.285],[.04,.027,.038]),.025);
 d=smin(d,cone(p,[0,.385,.3],[0,.352,.337],.021,.0115),.022);d=smin(d,egg(m,[.0125,.336,.334],[.0175,.0135,.0175]),.014);d=smin(d,egg(p,[0,.3215,.328],[.0125,.0095,.013]),.012);
 // Shallow sockets, and a brow over them.
 d=smax(d,-(hypot(m[0]-EYE.x,m[1]-EYE.y,m[2]-EYE.z-.012)-.0165),.012);return smin(d,egg(m,[.027,.387,.302],[.02,.006,.013]),.014);}
// Seen from further off his shape is coarser; his ears are then made thick enough not to fall through it.
let coarse=0;
function ear(p){const m=[abs(p[0]),p[1],p[2]],a=[.042,.4,.262],b=[.06,.461,.256],c=clamp(dot(sub(m,a),sub(b,a))/dot(sub(b,a),sub(b,a))),q=sub(m,add(a,sub(b,a),c)),w=mix(.037,max(.005,coarse*.6),c**1.15),t=Math.max(.0085,coarse*.95)*(1-.45*c);let d=(hypot(q[0]/w,q[1]/w,q[2]/t)-1)*t*.8;return coarse?d:smax(d,-egg(m,[.05,.424,.281],[.029,.042,.02]),.004);}
function leg(p){const m=[abs(p[0]),p[1],p[2]];
 let f=egg(m,[.056,.205,.125],[.038,.07,.052]);f=smin(f,cone(m,J.armL,J.foreL,.044,.036),.03);f=smin(f,cone(m,J.foreL,J.handL,.034,.0245),.02);f=smin(f,cone(m,J.handL,[.064,.024,.142],.0245,.024),.014);f=smin(f,egg(m,[.064,.0205,.156],[.0285,.02,.034]),.016);for(const [x,z] of [[-.0185,.176],[-.0065,.185],[.0065,.185],[.0185,.176]])f=smin(f,egg(m,[.064+x,.0155,z],[.0088,.0145,.0125]),.006);
 let h=egg(m,[.066,.185,-.15],[.046,.082,.08]);h=smin(h,cone(m,J.thighL,J.shinL,.055,.04),.04);h=smin(h,cone(m,J.shinL,J.footL,.037,.0215),.025);h=smin(h,cone(m,J.footL,J.toeL,.0205,.0205),.014);h=smin(h,egg(m,[.07,.0195,-.168],[.027,.019,.036]),.016);for(const [x,z] of [[-.0175,-.146],[-.006,-.138],[.006,-.138],[.0175,-.146]])h=smin(h,egg(m,[.07+x,.0145,z],[.0084,.0135,.0125]),.006);return [f,h];}
const T5=[0,.252,-.61],line=[0,1,2,3,4,5].map(i=>J['tail'+i]).concat([T5]);
const tail=p=>{let d=1;for(let i=0;i<6;i++)d=min(d,cone(p,line[i],line[i+1],mix(.0285,.0185,i/6),mix(.0285,.0185,(i+1)/6)));return d;};
const body=p=>{const [f,h]=leg(p);let d=smin(torso(p),head(p),.022);d=smin(d,f,.03);d=smin(d,h,.035);d=smin(d,tail(p),.03);return min(smin(d,ear(p),.006),d+.02);};
const grad=(f,p,e=.0008)=>unit([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(a)-f(b);}));
// The bones a point follows: the nearest ones, each measured by how thick he is there.
const LIMB={hips:[[0,.225,-.19],[0,.235,-.12],.1],spine:[[0,.225,-.09],[0,.23,.02],.105],chest:[[0,.23,.07],[0,.235,.16],.095],neck:[[0,.262,.185],[0,.315,.235],.066],head:[[0,.358,.262],[0,.345,.3],.05]};
for(let i=0;i<6;i++)LIMB['tail'+i]=[line[i],line[i+1],.026];for(const s of ['L','R']){const at=(n,x=0,y=0,z=0)=>add(J[n+s],[s==='L'?x:-x,y,z]);LIMB['arm'+s]=[at('arm',0,-.02),at('fore'),.04];LIMB['fore'+s]=[at('fore'),at('hand'),.027];LIMB['hand'+s]=[at('hand',0,-.012,.005),at('hand',0,-.022,.04),.021];LIMB['thigh'+s]=[at('thigh',.008,-.02),at('shin'),.052];LIMB['shin'+s]=[at('shin'),at('foot'),.028];LIMB['foot'+s]=[at('foot'),at('toe',0,.008,-.004),.02];LIMB['toe'+s]=[at('toe',0,-.002,.012),at('toe',0,-.004,.04),.018];}
function rig(p){const w=[];for(const n of BONES){if(n.startsWith('ear'))continue;const l=LIMB[n],side=n.endsWith('L')?1:n.endsWith('R')?-1:0;let d=max(.0015,cone(p,l[0],l[1],0,0))/l[2];
  // One side's legs never pull at the other's.
  if(side)d/=max(.02,step(-.02,.03,p[0]*side));if(n==='head'&&p[1]>.36)d*=.6;w.push([BONES.indexOf(n),d**-5]);}
 w.sort((a,b)=>b[1]-a[1]);w.length=4;const s=w.reduce((n,a)=>n+a[1],0);return w.map(([b,n])=>[b,n/s]);}
const V=[],T=[];
const [lo,hi]=[[-.15,-.012,-.65],[.15,.485,.37]];
// How long his fur is: short on face and feet, longest on the belly, chest and tail.
const fur=p=>{let l=mix(.009,.015,step(.21,.12,p[1])*step(.12,.05,abs(p[0])));if(p[2]>.13)l=max(l,.014*step(.33,.26,p[1])*step(.17,.2,p[1]));if(p[2]<-.27)l=.013;l*=mix(.35,1,step(.03,.115,p[1])*(p[2]<-.27?0:1)+(p[2]<-.27?1:0));const f=step(.24,.33,p[2])*step(.3,.33,p[1]);l=mix(l,mix(.0045,.0016,step(.31,.335,p[2])),f);l=max(l,.0125*step(.03,.055,abs(p[0]))*step(.3,.27,p[2])*step(.24,.26,p[2])*step(.375,.35,p[1])*step(.3,.32,p[1]));if(p[1]>.41)l=mix(l,.0022,step(.41,.425,p[1]));return l;};
function mesh(f,h,kind,{near=()=>false}={}){const N=lo.map((a,i)=>Math.ceil((hi[i]-a)/h)+1),at=(i,j,k)=>i+N[0]*(j+N[1]*k),D=new Float32Array(N[0]*N[1]*N[2]).fill(1);
 const B=5,reach=B*h*1.6+.01;for(let c=0;c<N[2];c+=B)for(let b=0;b<N[1];b+=B)for(let a=0;a<N[0];a+=B){const m=f([lo[0]+(a+2)*h,lo[1]+(b+2)*h,lo[2]+(c+2)*h]),skip=abs(m)>reach;for(let k=c;k<min(N[2],c+B);k++)for(let j=b;j<min(N[1],b+B);j++)for(let i=a;i<min(N[0],a+B);i++)D[at(i,j,k)]=skip?m:f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);}
 const id=new Map();for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){const c=[];for(let n=0;n<8;n++)c.push(D[at(i+(n&1),j+(n>>1&1),k+(n>>2))]);const ins=c.filter(d=>d<0).length;if(!ins||ins===8)continue;let s=[0,0,0],m=0;for(let a=0;a<8;a++)for(const b of [a|1,a|2,a|4])if(b!==a&&(c[a]<0)!==(c[b]<0)){const t=c[a]/(c[a]-c[b]),q=[a&1,a>>1&1,a>>2],r=[b&1,b>>1&1,b>>2];s=s.map((n,x)=>n+mix(q[x],r[x],t));m++;}
  let p=[lo[0]+(i+s[0]/m)*h,lo[1]+(j+s[1]/m)*h,lo[2]+(k+s[2]/m)*h];for(let n=0;n<2;n++)p=add(p,grad(f,p),-clamp(f(p),-h*.5,h*.5));
  const n=grad(f,p);let ao=1;for(const d of [.015,.035,.07])ao-=clamp(d-f(add(p,n,d)),0,d)/d*.3;id.set(at(i,j,k),V.length);V.push({p,n,b:rig(p),kind,ao:clamp(ao,.1),fur:fur(p),x:0});}
 const quad=(a,b,c,d,flip)=>{[a,b,c,d]=[a,b,c,d].map(n=>id.get(n));if([a,b,c,d].includes(undefined))return;if(flip)[b,d]=[d,b];const l=(x,y)=>hypot(...sub(V[x].p,V[y].p));if(l(a,c)<l(b,d))T.push([a,b,c],[a,c,d]);else T.push([a,b,d],[b,c,d]);};
 for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const d=D[at(i,j,k)]<0;if(d!==D[at(i+1,j,k)]<0)quad(at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k),!d);if(d!==D[at(i,j+1,k)]<0)quad(at(i-1,j,k-1),at(i-1,j,k),at(i,j,k),at(i,j,k-1),!d);if(d!==D[at(i,j,k+1)]<0)quad(at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k),!d);}}
// Eyes and nose: small balls in their places. x: which eye.
function bead(c,r,kind,n=12,only=()=>true){const base=V.length;for(let i=0;i<=n;i++)for(let k=0;k<=n*2;k++){const a=i/n*PI,g=k/n*PI,d=[sin(a)*cos(g),cos(a),sin(a)*sin(g)],p=c.map((v,j)=>v+d[j]*(r[j]??r));V.push({p,n:unit(d.map((v,j)=>v/(r[j]??r))),b:only(),kind,ao:1,fur:0,x:c[0]>0?1:0});}for(let i=0;i<n;i++)for(let k=0;k<n*2;k++){const a=base+i*(n*2+1)+k,b=a+n*2+1;T.push([a,a+1,b],[a+1,b+1,b]);}}
const on=n=>()=>[[BONES.indexOf(n),1],[0,0],[0,0],[0,0]];
const parts=[];const part=(h,fine)=>{const from=T.length;mesh(body,h,KIND.fur);parts.push([from,T.length]);if(fine){for(const s of [1,-1])bead([EYE.x*s,EYE.y,EYE.z],[EYE.r,EYE.r,EYE.r],KIND.eye,12,on('head'));bead(NOSE,[.0072,.0052,.0048],KIND.nose,7,on('head'));}
 else{for(const s of [1,-1])bead([EYE.x*s,EYE.y,EYE.z],[EYE.r,EYE.r,EYE.r],KIND.eye,5,on('head'));bead(NOSE,[.0072,.0052,.0048],KIND.nose,3,on('head'));}parts.at(-1).push(T.length);};
part(.0062,true);
// Whiskers, long and pale: flat ribbons, each seen from both sides.
{for(const s of [1,-1])for(let i=0;i<9;i++){const row=i%3,far=floor(i/3),a=[s*(.017+.0035*far),.3405-row*.004,.342-far*.0045],l=.06+.012*((i*7)%4),d=unit([s*1,.12-.22*row+.05*far,.28-.3*far]);let last=null;for(let k=0;k<=6;k++){const t=k/6,p=add(add(a,d,l*t),[0,-.018*t*t,-.018*t*t]),w=.00055*(1-.8*t),e=V.length;for(const y of [1,-1])V.push({p:add(p,[0,y*w,0]),n:unit([s*.2,.7,.6]),b:on('head')(),kind:KIND.whisker,ao:1,fur:0,x:t});if(last!==null)T.push([last,last+1,e],[last+1,e+1,e],[last,e,last+1],[last+1,e,e+1]);last=e;}}parts[0].push(T.length);}
coarse=.0125;part(.0125,false);parts[1].push(T.length);coarse=.0185;part(.0185,false);parts[2].push(T.length);
// The ears turn on their own.
for(const v of V)if(v.kind===KIND.fur&&v.p[1]>.4&&abs(v.p[0])>.012){const w=step(.402,.424,v.p[1]+.12*(abs(v.p[0])-.03)),n=v.p[0]>0?'earL':'earR';if(w>0){v.b=[[BONES.indexOf(n),w],[BONES.indexOf('head'),1-w],[0,0],[0,0]];}}
const n=V.length,cols=[];const col=(wide,bytes,f)=>{const a=bytes===2?new Uint16Array(n*wide):new Uint8Array(n*wide);V.forEach((v,i)=>f(v).forEach((x,k)=>a[i*wide+k]=x));cols.push([a,wide,bytes]);};
col(3,2,v=>v.p.map(x=>Math.round(x*SCALE)&65535));col(4,1,v=>[...v.n.map(x=>Math.round(x*127)&255),0]);col(4,1,v=>v.b.map(b=>b[0]));col(4,1,v=>{const w=v.b.map(b=>Math.round(b[1]*255));w[0]+=255-w.reduce((a,b)=>a+b);return w;});col(4,1,v=>[v.kind,v.ao*255,v.fur/.02*255,v.x*255]);
const ix=new Uint16Array(T.flat());if(n>65535)throw Error('Too many points');cols.push([ix,3,2]);
// Every column as steps from the row before, low bytes first, then high ones: it packs far smaller.
const out=[];for(const [a,w,b] of cols)for(let k=0;k<w;k++){const m=a.length/w,lo=new Uint8Array(m),hi=new Uint8Array(m);let was=0;for(let i=0;i<m;i++){const d=a[i*w+k]-was&(b===2?65535:255);was=a[i*w+k];lo[i]=d&255;hi[i]=d>>8;}out.push(lo);if(b===2)out.push(hi);}
const head0=Buffer.from(JSON.stringify({n,t:T.length,parts})),size=Buffer.alloc(4);size.writeUInt32LE(head0.length);const file=gzipSync(Buffer.concat([size,head0,...out]),{level:9});writeFileSync(new URL('../../shared/book/room/otis.bin',import.meta.url),file);console.log(n,'points',T.length,'faces',parts,file.length,'bytes');
