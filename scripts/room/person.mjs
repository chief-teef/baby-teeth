// Models the person you walk around as in the endless room, from the author's two drawings of themself. Writes shared/book/room/person.bin
// (every shape, with the bones each point follows) and person.webp (the painted face). Run: node scripts/room/person.mjs
// Metres, standing on y=0 in platform boots, facing +z; +x is their left. Soft shapes are distance fields turned into meshes; hair, laces,
// lashes and metal are swept tubes. The page reads the result in shared/book/room/person.js, which must agree on BONES and KIND.
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';import sharp from 'sharp';
import {BONES,JOINTS,KIND} from '../../shared/book/room/person-rig.js';
const OUT=new URL('../../shared/book/room/',import.meta.url);
const {hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,atan2}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return a.map(n=>n/l);},lerp=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
let seed=11;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},A=(a,b)=>a+(b-a)*rnd();
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
function noise(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),h=(i,j,k)=>hash(X+i,Y+j,Z+k);return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)*2-1;}
// Distance fields.
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*h*k/6;},smax=(a,b,k)=>-smin(-a,-b,k);
const ball=(p,c,r)=>hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
const egg=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=hypot(x,y,z),g=hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-min(...r):k*(k-1)/g;};
const cone=(p,a,b,ra,rb)=>{const d=sub(b,a),t=clamp(dot(sub(p,a),d)/dot(d,d));return hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t,p[2]-a[2]-d[2]*t)-mix(ra,rb,t);};
// A stack of ovals: rows of [height, half width, half depth, middle z].
const stack=(rows,x0=0,z0=0)=>p=>{const y=p[1];let i=0;while(i<rows.length-2&&y>rows[i+1][0])i++;const a=rows[i],b=rows[i+1],t=clamp((y-a[0])/(b[0]-a[0])),s=t*t*(3-2*t),k=mix(t,s,.6),rx=mix(a[1],b[1],k),rz=mix(a[2],b[2],k),zc=mix(a[3]||0,b[3]||0,k),x=(p[0]-x0)/rx,z=(p[2]-z0-zc)/rz,l=hypot(x,z),d=l<1e-6?-min(rx,rz):l*(l-1)/hypot(x/rx,z/rz);return max(d*.92,rows[0][0]-y,y-rows.at(-1)[0]);};
// All points of the whole figure. Each: where, which way it faces, bones and weights, a place in the pattern (u,v), kind, how loosely it hangs, and shade.
const V=[],T=[],solids=[];
const PARTS=[];const part=(name,f)=>{const a=T.length;f();PARTS.push([name,a,T.length-a]);};
// node scripts/room/person.mjs log: says how many points and how long each shape took.
const log=process.argv.includes('log'),said=[0,Date.now()],tell=n=>{if(log)console.log(n,V.length-said[0],'points',Date.now()-said[1],'ms');said[0]=V.length;said[1]=Date.now();};
const J=JOINTS,bone=n=>{const i=BONES.indexOf(n);if(i<0)throw Error(n);return i;};
// Which bones move a point: the nearest of those offered, softly.
const LIMB={pelvis:[[0,.80,0],[0,.90,0]],spine:[[0,.93,0],[0,1.04,0]],chest:[[0,1.1,0],[0,1.25,0]],neck:[[0,1.32,0],[0,1.38,0]],head:[[0,1.44,0],[0,1.6,0]]};
for(const s of ['L','R']){LIMB['arm'+s]=[lerp(J['arm'+s],J['fore'+s],.3),J['fore'+s]];LIMB['fore'+s]=[J['fore'+s],J['hand'+s]];LIMB['hand'+s]=[J['hand'+s],add(J['hand'+s],unit(sub(J['hand'+s],J['fore'+s])),.15)];LIMB['thigh'+s]=[add(J['thigh'+s],[0,-.07,0]),J['shin'+s]];LIMB['shin'+s]=[J['shin'+s],J['foot'+s]];LIMB['foot'+s]=[J['foot'+s],add(J['foot'+s],[0,-.06,.05])];}
const seg=(p,[a,b])=>max(.004,cone(p,a,b,0,0));
function rig(p,names,k=4){const w=names.map(n=>[bone(n),seg(p,LIMB[n])**-k]).sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const s=w.reduce((n,a)=>n+a[1],0);return w.map(([b,n])=>[b,n/s]);}
const only=n=>()=>[[bone(n),1],[0,0],[0,0],[0,0]];
const grad=(f,p,e=.0012)=>unit([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(a)-f(b);}));
// Turns a distance field into a mesh: one point in every cube the surface runs through, pulled onto the surface.
function solid(f,[lo,hi],h,{kind,bones,uv=()=>[0,0],hang=()=>0,normal=f,shade,keep=()=>true}){const N=lo.map((a,i)=>Math.ceil((hi[i]-a)/h)+1),at=(i,j,k)=>i+N[0]*(j+N[1]*k),D=new Float32Array(N[0]*N[1]*N[2]);solids.push([f,lo,hi]);
 // Blocks the surface cannot reach are filled without looking closer.
 const B=5,reach=B*h*1.5+.008;for(let c=0;c<N[2];c+=B)for(let b=0;b<N[1];b+=B)for(let a=0;a<N[0];a+=B){const m=f([lo[0]+(a+2)*h,lo[1]+(b+2)*h,lo[2]+(c+2)*h]),skip=abs(m)>reach;for(let k=c;k<min(N[2],c+B);k++)for(let j=b;j<min(N[1],b+B);j++)for(let i=a;i<min(N[0],a+B);i++)D[at(i,j,k)]=skip?m:f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);}
 const id=new Map();for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){const c=[];for(let n=0;n<8;n++)c.push(D[at(i+(n&1),j+(n>>1&1),k+(n>>2))]);const inside=c.filter(d=>d<0).length;if(!inside||inside===8)continue;let s=[0,0,0],m=0;for(let a=0;a<8;a++)for(const b of [a|1,a|2,a|4])if(b!==a&&(c[a]<0)!==(c[b]<0)){const t=c[a]/(c[a]-c[b]),q=[a&1,a>>1&1,a>>2],r=[b&1,b>>1&1,b>>2];s=s.map((n,x)=>n+mix(q[x],r[x],t));m++;}
  let p=[lo[0]+(i+s[0]/m)*h,lo[1]+(j+s[1]/m)*h,lo[2]+(k+s[2]/m)*h];if(!keep(p))continue;for(let n=0;n<2;n++){const g=grad(f,p);p=add(p,g,-clamp(f(p),-h*.5,h*.5));}
  id.set(at(i,j,k),V.length);const kd=typeof kind==='function'?kind(p):kind;V.push({p,of:solids.length,n:grad(normal,p),b:bones(p),uv:uv(p),kind:kd,hang:hang(p),shade:shade?shade(p):1});}
 const quad=(a,b,c,d,flip)=>{[a,b,c,d]=[a,b,c,d].map(n=>id.get(n));if([a,b,c,d].includes(undefined))return;if(flip)[b,d]=[d,b];const l=(x,y)=>hypot(...sub(V[x].p,V[y].p));if(l(a,c)<l(b,d))T.push([a,b,c],[a,c,d]);else T.push([a,b,d],[b,c,d]);};
 for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const d=D[at(i,j,k)]<0;if(d!==D[at(i+1,j,k)]<0)quad(at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k),!d);if(d!==D[at(i,j+1,k)]<0)quad(at(i-1,j,k-1),at(i-1,j,k),at(i,j,k),at(i,j,k-1),!d);if(d!==D[at(i,j,k+1)]<0)quad(at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k),!d);}
 tell(f.name||'shape');}
// Sweeps an oval along points: each {p, out (which way its flat side faces), w (half width), t (half thickness)}.
function sweep(line,around,{kind,bones,uv=(u,v)=>[u,v],hang=()=>0,shade=()=>1,shape}){const L=line.length,base=V.length;line.forEach((o,i)=>{const a=line[max(0,i-1)].p,b=line[min(L-1,i+1)].p,d=unit(sub(b,a)),side=unit(cross(o.out,d)),out=unit(cross(d,side));for(let k=0;k<=around;k++){const g=k/around*PI*2,c=cos(g),s=sin(g),r=shape?shape(g):1,p=add(add(o.p,side,c*o.w*r),out,s*o.t*r);V.push({p,n:unit(add(side.map(n=>n*c/max(o.w,1e-4)),out,s/max(o.t,1e-4))),b:bones(p,i/(L-1)),uv:uv(k/around,i/(L-1)),kind,hang:hang(p,i/(L-1)),shade:shade(p,i/(L-1),k/around)});}});
 for(let i=0;i<L-1;i++)for(let k=0;k<around;k++){const a=base+i*(around+1)+k,b=a+around+1;T.push([a,a+1,b],[a+1,b+1,b]);}}
const bead=(c,r,kind,bones,n=8)=>{const top=[];for(let i=0;i<=n;i++){const g=(i/n)*PI,k=max(.02,sin(g));top.push({p:[c[0],c[1]+cos(g)*r,c[2]],out:[0,0,1],w:k*r,t:k*r});}sweep(top,n,{kind,bones});};
const curve=(pts,n)=>{const out=[];for(let i=0;i<=n;i++){const s=i/n*(pts.length-1),k=min(pts.length-2,floor(s)),t=s-k,P=j=>pts[clamp(j,0,pts.length-1)],[a,b,c,d]=[P(k-1),P(k),P(k+1),P(k+2)];out.push(b.map((_,x)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t*t*t)));}return out;};
const wire=(pts,r,kind,bones,n=12,around=6)=>{const c=curve(pts,n);sweep(c.map((p,i)=>{const d=unit(sub(c[min(n,i+1)],c[max(0,i-1)]));return {p,out:abs(d[1])>.9?[0,0,1]:unit(cross(d,[0,1,0])),w:r,t:r};}),around,{kind,bones});};

// ---- The head. Measured in centimetres from the chin, middle of the skull at z=0, then put on the neck. EYES is where the eyes end up.
const HEAD=[0,1.372,.012],CM=.0113,H=p=>[(p[0]-HEAD[0])/CM,(p[1]-HEAD[1])/CM,(p[2]-HEAD[2])/CM],W=p=>[HEAD[0]+p[0]*CM,HEAD[1]+p[1]*CM,HEAD[2]+p[2]*CM];
const EYE_X=3.35,EYE_Y=10.9;
const skull=q=>egg(q,[0,14.6,-.9],[7.35,8.1,8.9]);
function face(q){const m=[abs(q[0]),q[1],q[2]];let d=skull(q);d=smin(d,egg(q,[0,9.6,1.5],[6.75,8.2,6.9]),2.5);d=smin(d,egg(q,[0,5.0,2.5],[5.6,4.6,5.2]),2.6);d=smin(d,egg(q,[0,1.75,5.3],[2.2,1.65,1.9]),2.6);
 d=smin(d,egg(m,[3.9,7.5,4.9],[2.6,2.5,2.7]),2.2);d=smin(d,egg(m,[2.9,13.5,6.1],[2.9,.95,1.5]),1.8);
 // Hollow eyes under a heavy lid.
 d=smax(d,-egg(m,[EYE_X,10.55,8.9],[1.95,1.12,3.0]),.55);d=smin(d,egg(m,[EYE_X,12.05,6.75],[2.15,.75,1.35]),.7);
 // Nose: a narrow bridge, a round tip, two wings.
 let n=cone(q,[0,12.3,7.35],[0,8.7,9.35],.62,.86);n=smin(n,ball(q,[0,8.35,9.35],1.02),.9);n=smin(n,egg(m,[1.12,7.95,8.35],[.78,.72,.95]),.6);n=smax(n,-egg(m,[.58,7.35,8.95],[.36,.35,.55]),.25);d=smin(d,n,.75);
 // Lips: the upper with its two peaks, a fuller lower one, and the dent above the chin.
 let l=smin(egg(m,[.72,5.3,7.75],[1.15,.62,.95]),egg(m,[1.75,4.95,7.3],[1.3,.42,.8]),.5);l=smin(l,egg(q,[0,4.05,7.75],[1.65,.72,1.0]),.22);l=smin(l,egg(m,[1.2,4.2,7.45],[1.2,.55,.8]),.4);d=smin(d,l,.45);d=smax(d,-egg(q,[0,4.68,9.0],[1.15,.13,.8]),.18);
 return d;}
const neck=p=>smin(cone(p,[0,1.27,-.014],[0,1.42,-.004],.047,.043),stack([[1.2,.09,.05],[1.26,.09,.052],[1.3,.062,.05],[1.32,.045,.045]])(p),.03);
const headSkin=p=>smin(face(H(p))*CM,neck(p),.012);
// The face paint is laid on straight from the front: 16 across, 20 up, in the same centimetres.
const paintAt=p=>{const q=H(p);return [q[0]/16+.5,1-q[1]/20];};

// ---- Clothes and body.
const cloth=(p,s=1)=>{const w=noise(p[0]*7,p[1]*5,p[2]*7);return .0035*s*noise(p[0]*13+w,p[1]*9,p[2]*13)+.0022*s*noise(p[0]*31,p[1]*23+w*2,p[2]*31);};
const TORSO=stack([[.865,.17,.141,-.006],[.888,.176,.147,-.006],[.905,.197,.166,-.005],[.94,.196,.164,-.002],[.985,.176,.143,.003],[1.03,.161,.13,.01],[1.075,.168,.146,.025],[1.12,.182,.163,.034],[1.18,.172,.144,.026],[1.23,.152,.096,.0],[1.265,.112,.078,-.005],[1.293,.082,.066,-.007],[1.312,.068,.06,-.007]]);
// A fold in cloth: broad and round on top, a narrow crease between.
const crease=t=>(1-abs(sin(t)))**2.6;
const arm=s=>['arm'+s,'fore'+s,'hand'+s].map(n=>J[n]);
function sleeve(p,s){const [a,b,c]=arm(s),d=unit(sub(c,b)),e=add(c,d,-.012),cuff=add(c,d,.026);let k=cone(p,add(a,[s==='L'?-.02:.02,-.008,0]),b,.061,.062);k=smin(k,cone(p,b,e,.061,.068),.03);
 // Loose wool piles up above the cuff and folds at the elbow.
 const t=dot(sub(p,b),d),u=dot(sub(p,a),unit(sub(b,a)));k+=.011*crease(t*42+1.6*noise(p[0]*12,p[1]*12,p[2]*12)+p[2]*16)*step(.03,.12,t)+.011*crease(u*30+noise(p[0]*9,p[1]*9,p[2]*9)*2+p[2]*24)*step(.06,.2,u)*(1-step(.02,.08,t))-.003;return smin(k,cone(p,e,cuff,.041,.0385),.012);}
const armpit=(p)=>exp(-((abs(p[0])-.17)**2+(p[1]-1.13)**2)/.0042);
// stub: only the sleeves' first bit. The rest of each sleeve is its own shape, so an arm can leave the side.
function sweater(p,stub=false){let d=TORSO(p);const y=p[1],a=atan2(p[0],p[2]);
 // Folds: drooping over the hem, pulled out of the armpits, and a few long soft ones.
 d+=(.0085*sin(a*9+2.2*noise(p[0]*8,y*6,p[2]*8))+.004*sin(a*19+y*22))*exp(-(((y-.94)/.042)**2))+.013*crease(y*27+p[0]*13+p[2]*5+1.5*noise(p[0]*7,y*6,p[2]*7))*step(.92,.98,y)*(1-step(1.03,1.13,y))*(.35+.65*step(.0,.12,abs(p[0])))-.002;
 for(const s of ['L','R'])d=smin(d,stub?max(sleeve(p,s)-.0015,dot(sub(p,J['arm'+s]),unit(sub(J['fore'+s],J['arm'+s])))-.115):sleeve(p,s),.05);d+=.012*crease((y+abs(p[0])*1.5)*41+1.5*noise(p[0]*10,y*10,p[2]*10))*armpit(p);return d+cloth(p);}
const collar=p=>{const q=hypot(p[0]/.08,(p[2]+.004)/.076),y=1.3+.016*step(.05,-.07,p[2])-.01*step(-.02,.08,p[2]);const r=hypot(p[0],p[2]+.004)*(1-1/max(q,.2));return hypot(r,(p[1]-y)*.66)-.0125;};
const knitUV=(p,sleeved)=>{if(sleeved){const s=p[0]>0?'L':'R',[a,b,c]=arm(s),up=p[1]>b[1],o=up?a:b,d=unit(sub(up?b:c,o)),r=sub(p,o),t=dot(r,d),side=unit(cross(d,[0,0,1]));return [atan2(dot(r,side),p[2])*.066+3,1.6-(t+(up?0:.262))];}return [atan2(p[0],p[2])*.185+(p[0]<0&&0),p[1]];};
const bloomer=(p,sharp=1)=>{const s=p[0]>0?1:-1,x=p[0]*s,y=p[1];let d=smin(stack([[.782,.165,.142,-.018],[.83,.185,.157,-.02],[.895,.163,.134,-.009],[.95,.148,.118,0],[.98,.135,.105,0]])(p),1e9,.01);
 const c=[.092,0,-.006],a=atan2(x-c[0],p[2]-c[2]),low=1-step(.75,.82,y),pleat=(.0075*sin(a*13+1.2*noise(p[0]*14,y*7,p[2]*14))+.003*sin(a*29))*(.25+.9*low)*sharp;
 d=smin(d,stack([[.725,.09,.093],[.741,.103,.106],[.768,.124,.131],[.8,.125,.138],[.84,.11,.13],[.87,.08,.1]],c[0],c[2])([x,y,p[2]])+pleat,.03);return d+cloth(p,.7);};
// The frill below the gather.
// Filled in, so the leg comes out of it and nothing shows between.
const frill=(p,s)=>{const x=p[0]*s,a=atan2(x-.092,p[2]+.006),y=p[1]-.085;return max(hypot(x-.092,p[2]+.006)-mix(.119,.097,step(.598,.646,y))-.0085*sin(a*13+2*sin(a*4))*(1-step(.608,.652,y)),-y+.594+.005*sin(a*13+1),y-.655);};
const legs=(p,s=0)=>{const x=s?p[0]*s:abs(p[0]),q=[x,p[1],p[2]],t=[.097,.8,-.006],k=[.088,.462,.006],n=[.085,.2,-.012];let d=cone(q,t,[.092,.56,0],.093,.081);d=smin(d,cone(q,[.09,.56,0],k,.083,.054),.03);d=smin(d,egg(q,[.088,.468,.02],[.046,.05,.043]),.03);d=smin(d,cone(q,k,n,.05,.037),.02);return smin(d,egg(q,[.09,.37,-.022],[.05,.095,.046]),.03);};
const legUV=(p,s)=>[atan2(p[0]*s-.089,p[2])*.066,p[1]];
// Boots: tall shaft, round toe, a thick stepped sole with cut lugs.
const plan=(x,z,grow=0)=>{const t=clamp((z+.075)/.235),w=mix(.0365,.049,step(.15,.75,t))-.005*sin(t*PI)*(1-t),c=[0,-.075+.0365],e=[.004,.16-.048],k=clamp((z-c[1])/(e[1]-c[1]));return hypot(x-mix(c[0],e[0],k),z-mix(c[1],e[1],k))-w-grow;};
const bootAt=p=>[abs(p[0])-J.footL[0],p[1],p[2]-J.footL[2]];
const upper=p=>{const q=bootAt(p),y=q[1];let d=smax(max(plan(q[0],q[2],-.001),.05-y),y-mix(.118,.098,step(.03,.1,q[2]))-.012*exp(-(((q[2]-.105)/.04)**2)),.045);d=smin(d,egg(q,[.004,.085,.108],[.049,.04,.052]),.012);
 let s=stack([[.09,.041,.05,.0],[.15,.0385,.046,-.004],[.2,.043,.049,-.012],[.27,.054,.058,-.019],[.306,.057,.061,-.02]])([q[0],y,q[2]]);d=smin(d,s,.05);d=max(d,y-.305);d=smin(d,hypot(max(0,hypot(q[0]/.056,(q[2]+.02)/.06)*.058-.058),max(abs(y-.299)-.004,0))-.0065,.006);
 // Creases where the ankle bends.
 return d+.0032*sin(y*150+q[2]*60+noise(p[0]*20,y*20,p[2]*20)*2)*exp(-(((y-.155)/.045)**2))+.001*noise(p[0]*50,y*50,p[2]*50);};
const toeCap=p=>{const q=bootAt(p);return smax(upper(p)-.0022,.075-q[2]+(q[1]-.05)*.25,.004);};
const sole=p=>{const q=bootAt(p),y=q[1],heel=1-step(-.012,.0,q[2]),lug=.0045*(sin(q[2]*150)>.1?1:0)*(1-step(.016,.021,y)),arch=step(-.012,.004,q[2])*(1-step(.035,.055,q[2]));return max(plan(q[0],q[2],.0075-lug-.002*(y>.03&&y<.036)-.0015*sin(y*420)*step(.036,.04,y)),y-.055,.0015+.012*arch-y);};
function hand(p,s){const m=s==='L'?1:-1,c=J['hand'+s],d=unit(sub(c,J['fore'+s])),fw=[0,0,1],side=unit(cross(fw,d)).map(n=>n*m),r=sub(p,c),q=[dot(r,side),dot(r,d),dot(r,fw)];return q;}
// In the hand's own frame: x out from the palm's back, y down the fingers, z towards the thumb.
const FINGERS=[[.024,.074,.0072,.070],[.008,.079,.0076,.079],[-.008,.077,.0073,.074],[-.0235,.071,.0064,.058]].map(([z,y,r,l],i)=>{const a=[.002,y,z*1.05],curl=.32+.09*i,b=add(a,[-sin(curl)*l*.46,cos(curl)*l*.46,z*.06]),c=add(b,[-sin(curl*2.4)*l*.32,cos(curl*2.4)*l*.32,0]),e=add(c,[-sin(curl*3.1)*l*.24,cos(curl*3.1)*l*.24,0]);return {pts:[a,b,c,e],r};});
FINGERS.push({pts:[[-.006,.026,.024],[-.018,.05,.041],[-.024,.072,.047],[-.028,.09,.046]],r:.0088});
const palm=q=>{let d=smin(cone(q,[0,-.03,0],[0,.02,0],.0225,.023),1e9,.01);d=smin(egg(q,[-.001,.05,0],[.0145,.038,.0345]),max(cone([q[0]*1.25,q[1],q[2]*.92],[0,-.04,0],[0,.03,0],.0215,.023),-.05-q[1]),.02);for(const {pts:[a,b,c,e],r} of FINGERS){d=smin(d,min(cone(q,a,b,r*1.08,r),cone(q,b,c,r,r*.9),cone(q,c,e,r*.9,r*.76)),.006);}return d;};
const HANDS=['L','R'].map(s=>{const m=s==='L'?1:-1,c=J['hand'+s],d=unit(sub(c,J['fore'+s])),fw=[0,0,1],side=unit(cross(fw,d)).map(n=>-n),out=dot(side,[m,0,0])<0?side.map(n=>-n):side;return {s,c,to:p=>{const r=sub(p,c);return [dot(r,out),dot(r,d),dot(r,fw)];},from:q=>add(add(add(c,out,q[0]),d,q[1]),fw,q[2])};});
void hand;

const SPINE=['pelvis','spine','chest'],UPPER=[...SPINE,'armL','foreL','armR','foreR'];
const sweaterBones=p=>{const x=p[0],s=x>0?'L':'R',[a,b,c]=arm(s),out=abs(x)>.13||cone(p,a,b,.0,.0)<TORSO(p)+.05;if(!out||p[1]<1.06)return rig(p,SPINE,3);const body=rig(p,SPINE,3),t=step(.135,.215,abs(x)+(1.27-p[1])*.18)*step(1.06,1.15,p[1]),w=rig(p,['arm'+s,'fore'+s],5),all=new Map();for(const [i,n] of body)all.set(i,(all.get(i)||0)+n*(1-t));for(const [i,n] of w)all.set(i,(all.get(i)||0)+n*t);const l=[...all].sort((m,n)=>n[1]-m[1]).slice(0,4);while(l.length<4)l.push([0,0]);const k=l.reduce((n,m)=>n+m[1],0);void c;return l.map(([i,n])=>[i,n/k]);};
// Under the frill the leg moves exactly as the frill does, so it can never come through.
const legBones=(p,s)=>{const k=s>0?'L':'R',t=step(.56,.66,p[1]),w=rig(p,['thigh'+k,'shin'+k],5).map(([b,n])=>[b,n*(1-t)+(b===bone('thigh'+k)?t:0)]);return w;};
const bloomerBones=p=>{const s=p[0]>0?'L':'R',t=(1-step(.76,.88,p[1]))*step(.0,mix(.012,.05,step(.755,.82,p[1])),abs(p[0]));return [[bone('pelvis'),1-t],[bone('thigh'+s),t],[0,0],[0,0]];};
const bootBones=p=>{const s=p[0]>0?'L':'R',t=step(.125,.2,p[1]);return [[bone('foot'+s),1-t],[bone('shin'+s),t],[0,0],[0,0]];};

part('head',()=>{
 solid(headSkin,[[-.1,1.255,-.115],[.1,1.65,.135]],.0042,{keep:p=>(p[1]<1.4||p[2]>-.03)&&(p[1]>1.3||TORSO(p)>-.012),kind:KIND.face,bones:p=>{const t=step(1.31,1.41,p[1]+p[2]*.25);return [[bone('head'),t],[bone(p[1]<1.3?'chest':'neck'),1-t],[0,0],[0,0]];},uv:paintAt});
 const on=only('head'),at=(x,y,lift=0)=>{let z=11,d;while(z>0&&(d=face([x,y,z])-lift)>.004)z-=max(.004,d*.6);return [x,y,z];};
 // Lashes: a thick fan from the edge of the lid, longest at the outside, and a few short ones below.
 for(const s of [-1,1]){const lid=t=>{const x=EYE_X+mix(-1.95,2.15,t),y=11.35+.42*sin(t*PI)-.25*t;return [x*s,y,at(x*s,y+.35)[2]+.02];};
  sweep(curve(Array.from({length:9},(_,i)=>lid(i/8)),20).map((p,i)=>({p:W(p),out:[0,0,1],w:CM*(.12+.3*sin(PI*min(1,i/20*1.02))),t:CM*.22})),6,{kind:KIND.ink,bones:on});
  for(let i=0;i<13;i++){const t=i/12,a=lid(mix(.04,1,t)),len=mix(.95,3.7,t**1.6)*(i%2?.78:1)*(1+.1*sin(i*7)),dir=unit([s*mix(-.5,1.25,t**.8),mix(1.0,.42,t)-(i===12?.45:i===11?.1:0),mix(1.0,.4,t)]),mid=add(add(a,dir,len*.5),[0,-.14*len,.1*len]),tip=add(add(a,dir,len),[0,.16*len,-.05*len]),c=curve([a,mid,tip],7);
   sweep(c.map((p,j)=>({p:W(p),out:[0,0,1],w:CM*max(.012,.17*(1-j/7)**.8),t:CM*max(.012,.12*(1-j/7))})),5,{kind:KIND.ink,bones:on});}
  for(let i=0;i<7;i++){const t=i/6,x=(EYE_X+mix(-1.5,1.9,t))*s,y=9.75-.18*sin(t*PI)+.25*t,a=at(x,y,.0),len=mix(.45,.95,t);sweep(curve([a,add(a,[s*.12*len+s*.2*t,-.55*len,.25]),add(a,[s*(.1+.55*t)*len,-1.0*len,.18])],4).map((p,j)=>({p:W(p),out:[0,0,1],w:CM*max(.01,.07*(1-j/4)),t:CM*max(.01,.06*(1-j/4))})),4,{kind:KIND.ink,bones:on});}
  // A star melting out of each hollow eye: the upper points hold, the lower ones run down the cheek.
  const cx=(EYE_X+.05)*s,cy=10.35,deep=new Map(),zq=(i,j)=>{const k=i*1000+j;if(!deep.has(k)){const x=i*.1,y=j*.1,b=at(x,y)[2],lip=at(x,9.35)[2];deep.set(k,y>9.6?max(b,mix(lip,lip-.55,clamp((y-9.6)/1.4))):b);}return deep.get(k);},zz=(x,y)=>{const i=floor(x*10),j=floor(y*10),u=x*10-i,v=y*10-j;return mix(mix(zq(i,j),zq(i+1,j),u),mix(zq(i,j+1),zq(i+1,j+1),u),v);},star=q=>{const x=(q[0]-cx)*s,y=q[1]-cy,a=atan2(x,y),r=hypot(x,y),k=PI/5,m=abs(((a+PI*4)%(2*k))-k),e=.62,R=1.5;let d=(r*cos(k-m)-R*e/ (1))*.9;const inner=R*.46;d=r-mix(inner,R,(m/k)**1.5);d*=.62;
    d=smin(d,cone([x,y,0],[.62,-.7,0],[.68,-1.75,0],.24,.1),.3);d=smin(d,cone([x,y,0],[-.55,-.7,0],[-.52,-2.45,0],.25,.11),.3);d=smin(d,hypot(x+.52,(y+2.5)*.85)-.18,.18);d=smin(d,hypot(x-.68,(y+1.8)*.85)-.14,.15);return smax(d,abs(q[2]-zz(q[0],q[1])-.12)-.3,.28);};
  const f=p=>star(H(p))*CM;solid(f,[W([cx-2,5.9,3]),W([cx+2,12,10.2])],.0016,{kind:KIND.star,bones:on,uv:p=>{const q=H(p);return [(q[0]-cx)*s/4+.5,(q[1]-6)/6];},hang:p=>clamp((9.4-H(p)[1])/3)});}
 // Metal: bridge, both sides of the nose, above and below the lips.
 const m=(x,y,r,lift=.05)=>bead(W(at(x,y,lift)),CM*r,KIND.metal,on,7);m(-.92,11.7,.2);m(.92,11.7,.2);m(0,6.55,.19);m(0,3.02,.19);m(-1.55,8.05,.15);
 {const y=7.45,z=9.35;wire([[-.5,y,z-.2],[-.52,y-.5,z+.05],[0,y-.78,z+.2],[.52,y-.5,z+.05],[.5,y,z-.2]].map(W),CM*.085,KIND.metal,on,14,5);for(const s of [-1,1])bead(W([s*.5,y-.42,z+.12]),CM*.17,KIND.metal,on,6);}
});
part('hair',()=>{
 // A soft cap under the locks, so nothing shows between them.
 const line=q=>{const a=atan2(abs(q[0]),q[2]);return 18.9-2.3*step(.05,.75,a)-9.5*step(.8,1.6,a);};
 const cap=p=>{const q=H(p);let d=skull(q)-.45-.6*step(17,21.5,q[1]);d=smax(d,line(q)-q[1],1.2);d+=.35*exp(-((q[0]/.35)**2))*step(18,20,q[1])*step(-3,1,q[2]);return d*CM;};
 const hb=(p,t)=>{const h=step(1.27,1.4,p[1]);void t;return [[bone('head'),max(h,.35)],[bone('chest'),1-max(h,.35)],[0,0],[0,0]];};
 solid(cap,[[-.105,1.44,-.12],[.105,1.66,.11]],.0075,{kind:KIND.hair,bones:only('head'),uv:p=>{const q=H(p);return [atan2(q[0],q[2])*1.6,clamp((1.645-p[1])/.47)*.82];}});
 const body=p=>min(sweater(p),neck(p)),outside=(p,gap)=>{for(let i=0;i<5;i++){const d=body(p);if(d>gap)break;const g=grad(body,p,.004);p=add(p,g,gap-d);}return p;},clear=(p,gap)=>{const q=H(p),d=skull(q);if(d<gap&&q[1]>5){const g=grad(skull,q,.02);return W(add(q,g,gap-d));}return p;};
 // One lock: starts at the parting (from: how far back), sweeps over the skull towards side a (0 front, 180 back), then hangs in waves.
 function lock(s,a,from,{len,w,lift,wave,flick=0,thick=.8,start=0}){const g=a*PI/180,dir=[s*sin(g),cos(g)],pts=[],root=[s*-.3,0,mix(7.6,-6.2,from)];{let y=24;while(y>10&&skull([root[0],y,root[2]])>0)y-=.05;root[1]=y+.05;}
  const wide=mix(10.1,9.4,clamp(a/180)),out=[dir[0]*wide*(1+.0*lift),11.8,dir[1]*(a<90?6.6:10.2)-.6],ph=wave+a*.03;
  for(let i=0;i<=8;i++){const t=i/8,k=sin(t*PI/2),c=1-cos(t*PI/2);pts.push([mix(root[0],out[0],mix(k,t,.12)),mix(root[1]+lift,out[1],c)+.5*sin(t*PI),mix(root[2],out[2],mix(t,k,.5))]);}
  const n=9,drop=len-11;for(let i=1;i<=n;i++){const t=i/n,r=1+.2*sin(t*PI*.85)-.02*t,wv=1.75*sin(t*PI*2.3+ph)*step(0,.3,t),tw=1.5*cos(t*PI*2.3+ph)*step(0,.3,t),side=[dir[1],-dir[0]*s];pts.push([out[0]*r+dir[0]*(wv+flick*t*t*t)+side[0]*tw*s,out[1]-drop*t+(flick>0?flick*.5*t*t*t:0),out[2]*(a<80?mix(1,1.32,t):mix(1,.86,t))+dir[1]*(wv+flick*t*t*t)+side[1]*tw]);}
  const N=30,c=curve(pts,N).map((q,i)=>{const t=i/N,gap=.35+lift+thick*.5;return outside(clear(W(q),gap),.008+.012*lift*step(.4,.7,t)+thick*CM*.6);});
  for(let k=0;k<2;k++)for(let i=1;i<N;i++)c[i]=lerp(c[i],lerp(c[i-1],c[i+1],.5),.5);
  const mid=[0,1.5,-.0],tone=A(.86,1.1),u0=rnd()*8;const rows=c.map((p,i)=>{const t=i/N,h=sub(p,[mid[0],min(p[1],1.52),mid[2]]),fat=min(1,.35+t*3.2)*sqrt(max(0,1-t**3.2))*(1+.12*sin(t*9+ph));return {p,out:unit(h),w:CM*max(.03,w*1.28*fat),t:CM*max(.03,thick*.72*min(1,.55+t*2.4)*sqrt(max(0,1-t**4)))};}).slice(start);
  sweep(rows,8,{kind:KIND.hair,bones:hb,uv:(u,v)=>{const x=rows[Math.round(v*(rows.length-1))].p[1];return [u0+u*2*w/2.6,clamp((1.645-x)/.47)*.82+v*.18];},hang:(p,v)=>step(.3,1,v)*step(1.5,1.2,p[1])*255/255,shade:()=>tone});}
 const each=(list,o)=>{for(const s of [-1,1])list.forEach(([a,from,len,w,wave,flick],i)=>lock(s,a+(s>0?2.5:0),from,{...o,len:len+(s>0?1.2*sin(i*3):-1.2*sin(i*2)),w,wave:wave+(s>0?.6:0),flick}));};
 // Underneath, long and full; over it the layers, each shorter, flicked out at the ends as in the drawings.
 each([[62,.12,35,2.7,.4,0],[84,.3,36,2.9,1.5,0],[106,.45,37,3.0,2.5,0],[128,.6,38,3.1,.8,0],[150,.75,39,3.1,1.9,0],[171,.9,39.5,3.0,.2,0]],{lift:.1,thick:1.1});
 each([[52,.03,33,2.1,2.1,1.4],[72,.16,31,2.5,.6,2.2],[93,.32,33,2.6,1.8,1.6],[114,.5,32,2.7,.2,2.0],[136,.66,34,2.8,1.3,1.5],[158,.84,33.5,2.8,2.4,1.3],[177,.97,35,2.4,.9,1]],{lift:.75,thick:1.0});
 each([[47,.0,25,1.7,1.0,2.6],[64,.09,24.5,2.0,2.3,3.2],[82,.22,26,2.1,.3,2.6],[103,.4,25,2.2,1.6,2.9],[125,.56,27,2.2,2.7,2.2],[147,.74,26,2.3,.7,2.4],[168,.92,28,2.2,1.9,1.8]],{lift:1.35,thick:.85});
 // Thin strands on top, loose ones by the face.
 each([[43,.01,29,.75,2.6,1.2],[57,.05,21,.8,1.4,3.6],[76,.2,29.5,.8,2.9,2.8],[97,.37,22,.85,.9,3.4],[119,.54,31,.8,2.0,2.4],[141,.7,23,.85,.1,3.0],[163,.88,31.5,.8,1.2,1.8]],{lift:1.8,thick:.5});
});
part('body',()=>{tell('hair');
 solid(p=>sweater(p,true),[[-.41,.72,-.2],[.41,1.335,.215]],.011,{kind:p=>p[1]<.898?KIND.rib:KIND.knit,bones:sweaterBones,uv:knitUV,hang:p=>.4*(1-step(.885,1.05,p[1]))*(abs(p[0])<.24?1:0)});
 for(const s of ['L','R']){const c=J['hand'+s],d=unit(sub(c,J['fore'+s])),m=s==='L'?1:-1;solid(p=>sleeve(p,s)+cloth(p),[[m>0?.08:-.41,.72,-.12],[m>0?.41:-.08,1.32,.17]],.011,{kind:p=>dot(sub(p,c),d)>-.008?KIND.rib:KIND.knit,bones:p=>rig(p,['arm'+s,'fore'+s],5),uv:p=>knitUV(p,true)});}
 solid(collar,[[-.12,1.27,-.11],[.12,1.35,.11]],.0056,{kind:KIND.rib,bones:()=>[[bone('chest'),.8],[bone('neck'),.2],[0,0],[0,0]],uv:p=>[atan2(p[0],p[2])*.09,p[1]]});
 solid(bloomer,[[-.27,.70,-.21],[.27,.96,.18]],.0105,{keep:p=>p[1]<.905,kind:KIND.silk,bones:bloomerBones,uv:p=>[atan2(abs(p[0])-.092,p[2]+.006)*.1,p[1]]});
 for(const s of [-1,1])solid(p=>frill(p,s),[[s>0?-.045:-.235,.665,-.15],[s>0?.235:.045,.75,.14]],.0068,{kind:KIND.silk,bones:()=>[[bone(s>0?'thighL':'thighR'),1],[0,0],[0,0],[0,0]],uv:p=>[atan2(p[0]*s-.092,p[2]+.006)*.1,p[1]],hang:p=>.25*(1-step(.685,.725,p[1]))});
 for(const s of [-1,1])solid(p=>legs(p,s),[[s>0?-.02:-.21,.27,-.12],[s>0?.21:.02,.77,.12]],.0115,{keep:p=>p[1]<.715,kind:KIND.net,bones:p=>legBones(p,s),uv:p=>legUV(p,s)});
 solid(upper,[[-.17,.045,-.12],[.17,.315,.185]],.0075,{kind:KIND.boot,bones:bootBones,uv:p=>{const q=bootAt(p);return [q[2],q[1]];}});
 solid(toeCap,[[-.17,.045,.05],[.17,.14,.185]],.0068,{kind:KIND.boot,bones:bootBones,uv:p=>{const q=bootAt(p);return [q[2]+2,q[1]];}});
 solid(sole,[[-.17,-.003,-.12],[.17,.06,.19]],.0066,{kind:KIND.sole,bones:bootBones,uv:p=>{const q=bootAt(p);return [q[2],q[1]];}});
 // Laces, crossed up the front, with a bow; metal eyelets beside them.
 for(const s of [-1,1]){const X=J.footL[0]*s,Z=J.footL[2],front=(x,y)=>{let z=.2;while(z>-.1&&upper([X+x,y,Z+z])>0)z-=.001;return [X+x,y,Z+z+.0022];},rows=8,Y=i=>mix(.128,.288,i/(rows-1)),wx=i=>mix(.0165,.019,i/(rows-1));
  for(let i=0;i<rows;i++){for(const m of [-1,1]){bead(front(m*wx(i),Y(i)),.0036,KIND.metal,bootBones,5);if(i<rows-1)wire([front(m*wx(i),Y(i)),add(front(m*wx(i)*.0,(Y(i)+Y(i+1))/2),[0,0,m*.0014+.0015]),front(-m*wx(i+1),Y(i+1))],.0025,KIND.lace,bootBones,6,5);}}
  const k=add(front(0,.294),[0,.002,.004]);bead(k,.0055,KIND.lace,bootBones,6);for(const m of [-1,1]){wire([k,add(k,[m*.02,.012,.008]),add(k,[m*.036,-.004,.004]),add(k,[m*.024,-.014,.006]),k],.0022,KIND.lace,bootBones,14,5);wire([k,add(k,[m*.01,-.016,.007]),add(k,[m*.017,-.05,.002])],.0021,KIND.lace,bootBones,8,5);}}
});
part('hands',()=>{for(const {s,c,to,from} of HANDS){const f=p=>palm(to(p)),b=()=>[[bone('hand'+s),1],[0,0],[0,0],[0,0]];solid(f,[add(c,[-.09,-.19,-.07]),add(c,[.09,.05,.085])],.0045,{kind:KIND.skin,bones:b});
 for(const {pts,r} of FINGERS){const [,,p,e]=pts,d=unit(sub(e,p)),thumb=r>.008,back=thumb?unit(cross(d,[1,0,.6])):unit([d[1],-d[0],0]),o=add(add(e,d,-.007),back,r*.62),n=[0,.3,.6,.85,1].map((t,i)=>({p:from(add(add(o,d,t*.0235),back,-.0022*t*t)),out:sub(from(back),from([0,0,0])),w:r*[.72,.8,.7,.4,.06][i],t:.0016*(1-.6*t)}));sweep(n,6,{kind:KIND.nail,bones:b});}}});

// Shade that never changes: how much of the outside each point can see, felt along its own direction.
{tell('hands');const bodies=[p=>headSkin(p),p=>sweater(p,true),bloomer,legs,upper].map((f,i)=>[f,[[-.11,1.25,-.12,.11,1.66,.14],[-.42,.72,-.21,.42,1.34,.23],[-.28,.69,-.22,.28,.98,.19],[-.21,.27,-.13,.21,.77,.13],[-.18,.04,-.13,.18,.32,.19]][i]]),far=(p,b)=>hypot(max(b[0]-p[0],p[0]-b[3],0),max(b[1]-p[1],p[1]-b[4],0),max(b[2]-p[2],p[2]-b[5],0)),all=p=>{let d=1;for(const [f,b] of bodies){const o=far(p,b);if(o<d)d=min(d,o>.06?o:f(p));}return d;};
 for(const v of V){let o=0;for(const [h,k] of [[.008,.9],[.02,.8],[.045,.6],[.09,.4]])o+=k*max(0,h-all(add(v.p,v.n,h)))/h;v.ao=clamp(1-o*.42,v.kind===KIND.knit?.34:.12,1);}
 // Hair shades what lies under it: the neck, the shoulders and the sides of the face.
 for(const v of V)if(v.kind===KIND.skin&&v.p[1]>1.25)v.ao*=.72;}

// ---- The same person from a third of the triangles, for a small picture: points sharing a cell become the one nearest its middle. Triangles
// smaller than a dot on the screen cost a weak chip more than all the grass. TINY is coarser again, for weak chips and for someone far off in the mirror.
const coarser=(big,fine)=>{const cell=v=>big*([KIND.star,KIND.ink].includes(v.kind)?fine:v.kind===KIND.face?.0085:[KIND.lace,KIND.metal,KIND.nail].includes(v.kind)?.006:v.kind===KIND.hair?.0095:v.kind===KIND.skin?.012:.021),cells=new Map(),of=new Int32Array(V.length);
 V.forEach((v,i)=>{const c=cell(v);if(!c){of[i]=i;return;}const k=[v.kind,v.of,...v.p.map(n=>floor(n/c))].join();let l=cells.get(k);if(!l)cells.set(k,l=[]);let g=l.find(g=>dot(g.n,v.n)>.2);if(!g)l.push(g={n:v.n,m:[0,0,0],all:[]});g.m=add(g.m,v.p);g.all.push(i);});
 for(const l of cells.values())for(const g of l){const m=g.m.map(n=>n/g.all.length);let best=g.all[0],d=9;for(const i of g.all){const e=hypot(...sub(V[i].p,m));if(e<d){d=e;best=i;}}for(const i of g.all)of[i]=best;}
 const ix=[],parts=[];PARTS.forEach(([name,from,count])=>{const at=ix.length,seen=new Set();for(let i=from;i<from+count;i++){let [a,b,c]=T[i].map(n=>of[n]);if(a===b||b===c||a===c)continue;const p=V[a],q=V[b],r=V[c];if(dot(cross(sub(q.p,p.p),sub(r.p,p.p)),add(add(p.n,q.n),r.n))<0)[b,c]=[c,b];const k=[a,b,c].sort((m,n)=>m-n).join();if(seen.has(k))continue;seen.add(k);ix.push(a,b,c);}parts.push([name,at,ix.length-at]);});return {ix,parts};},FAR=coarser(1,0),TINY=coarser(1.75,.004);
// The order the triangles are drawn in: neighbours right after each other, so a chip works out each point about once instead of again and again.
function neighbours(ix){const n=ix.length/3,of=new Map(),out=[],done=new Uint8Array(n),when=new Map(),stack=[],CACHE=16;for(let t=0;t<n;t++)for(let k=0;k<3;k++){const v=ix[t*3+k];if(!of.has(v))of.set(v,[]);of.get(v).push(t);}
 const left=new Map([...of].map(([v,l])=>[v,l.length])),all=[...of.keys()];let time=CACHE+1,next=0,v=all[0];while(v!==undefined){const ring=[];for(const t of of.get(v)){if(done[t])continue;done[t]=1;for(let k=0;k<3;k++){const w=ix[t*3+k];out.push(w);ring.push(w);stack.push(w);left.set(w,left.get(w)-1);if(time-(when.get(w)??0)>CACHE)when.set(w,time++);}}
  let best,most=-1;for(const w of ring)if(left.get(w)>0){const age=time-when.get(w),k=age+2*left.get(w)<=CACHE?age:0;if(k>most){most=k;best=w;}}while(best===undefined&&stack.length){const w=stack.pop();if(left.get(w)>0)best=w;}while(best===undefined&&next<all.length){const w=all[next++];if(left.get(w)>0)best=w;}v=best;}return out;}
const misses=ix=>{const c=[];let m=0;for(const v of ix)if(!c.includes(v)){m++;c.push(v);if(c.length>16)c.shift();}return (m/(ix.length/3)).toFixed(2);};
for(const [name,o] of [['far',FAR],['tiny',TINY]]){const was=misses(o.ix);o.ix=o.parts.flatMap(([,at,n])=>neighbours(o.ix.slice(at,at+n)));console.log(name,o.ix.length/3,'triangles, points worked out for each:',was,'then',misses(o.ix));}
// ---- Write it. 24 bytes a point, each number kept together with its own kind so it packs well.
{const n=V.length,ix=T.flat(),pos=new Int16Array(n*3),nor=new Int8Array(n*4),bn=new Uint8Array(n*4),wt=new Uint8Array(n*4),uv=new Int16Array(n*2),more=new Uint8Array(n*4);
 V.forEach((v,i)=>{v.p.forEach((a,k)=>{pos[i*3+k]=Math.round(a*16000);});v.n.forEach((a,k)=>{nor[i*4+k]=Math.round(clamp(a||0,-1,1)*127);});let left=255;v.b.forEach(([b,w],k)=>{bn[i*4+k]=b;const g=k===3?left:min(left,Math.round(w*255));wt[i*4+k]=g;left-=g;});if(left)wt[i*4]+=left;v.uv.forEach((a,k)=>{uv[i*2+k]=Math.round(clamp(a,-8,8)*4000);});more.set([v.kind,Math.round(v.hang*255),Math.round(v.ao*255),Math.round(clamp(v.shade/1.25)*255)],i*4);});
 tell('shade');const head=Buffer.from(JSON.stringify({n,t:ix.length,parts:PARTS.map(([a,b,c])=>[a,b*3,c*3]),far:{t:FAR.ix.length,parts:FAR.parts},tiny:{t:TINY.ix.length,parts:TINY.parts}}));const size=Buffer.alloc(4);size.writeUInt32LE(head.length+(4-head.length%4)%4);
 const b=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength),split=(a,k,B)=>{const o=Buffer.alloc(a.length*B);let j=0;for(let c=0;c<k;c++){let was=0;for(let i=c;i<a.length;i+=k){const d=a[i]-was;was=a[i];for(let e=0;e<B;e++)o[j+e*a.length]=d>>e*8&255;j++;}}return o;};
 const raw=Buffer.concat([size,head,Buffer.alloc((4-head.length%4)%4,32),split(new Uint32Array(ix),3,3),split(pos,3,2),split(uv,2,2),split(b(nor),4,1),split(bn,4,1),split(wt,4,1),split(more,4,1),split(new Uint32Array(FAR.ix),3,3),split(new Uint32Array(TINY.ix),3,3)]),z=gzipSync(raw,{level:9});writeFileSync(new URL('person.bin',OUT),z);
 console.log('points',n,'triangles',T.length,'kB',z.length>>10,PARTS.map(p=>p[0]+' '+p[2]).join(', '));}

// ---- The face paint, in the same centimetres (y up from the chin), traced by eye from the second drawing.
{const y=v=>20-v,P=(d)=>d.replace(/(-?[\d.]+),(-?[\d.]+)/g,(_,a,b)=>`${(+a+8).toFixed(3)},${y(+b).toFixed(3)}`),both=(f)=>`<g>${f}</g><g transform="translate(16 0) scale(-1 1)">${f}</g>`;
 const S=96,brow=Array.from({length:46},(_,i)=>{const t=i/45,x=mix(1.05,5.7,t),b=14.55+.18*sin(t*3)-.95*t*t*.9+.0,l=mix(.62,.2,t);return `<path d="${P(`M${x},${(b-.13).toFixed(3)} L${(x+.5+.25*t).toFixed(3)},${(b+l*(.42+.3*abs(sin(i*5)))).toFixed(3)}`)}" stroke-width="${mix(.13,.07,t)}"/>`;}).join('');
 const stars=Array.from({length:26},(_,i)=>{const a=(i*.618)%1,b=(i*.377)%1;return `<circle cx="${8+1.6+a*3.9}" cy="${y(12.3+b*1.6)}" r="${.04+.05*((i*.71)%1)}" fill="#d9b8ff" opacity="${.35+.4*b}"/>`;}).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${16*S}" height="${20*S}" viewBox="0 0 16 20"><defs><filter id="a" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation=".75"/></filter><filter id="b" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation=".32"/></filter><filter id="c" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation=".1"/></filter>
 <linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c040d"/><stop offset=".5" stop-color="#4a0c22"/><stop offset="1" stop-color="#6d1230"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56102c"/><stop offset=".5" stop-color="#1c0410"/><stop offset="1" stop-color="#7a1a3c"/></linearGradient></defs>
 <rect width="16" height="20" fill="#f3e9ea"/>
 <rect y="${y(20)}" width="16" height="2.4" fill="#f7a9c8" opacity=".55" filter="url(#a)"/>
 ${both(`<ellipse cx="${8+4.6}" cy="${y(7.0)}" rx="2.5" ry="1.7" fill="#e0215f" opacity=".95" filter="url(#a)"/><ellipse cx="${8+5.6}" cy="${y(8.6)}" rx="1.7" ry="2.2" fill="#ee4f86" opacity=".7" filter="url(#a)"/>
 <path d="${P('M1.3,12.1 L1.7,14.1 L4.3,14.2 L6.4,13.3 L6.7,11.6 L4.0,12.0Z')}" fill="#e5207f" filter="url(#b)"/><path d="${P('M1.5,11.6 L2.4,13.0 L4.6,13.1 L6.3,12.2 L6.0,11.2 L3.5,11.5Z')}" fill="#8a1f8f" opacity=".85" filter="url(#b)"/><path d="${P('M1.2,11.0 L1.5,12.6 L2.5,13.2 L2.2,11.0Z')}" fill="#ff5fb0" opacity=".7" filter="url(#b)"/>${stars}
 <path d="${P('M1.2,10.3 L3.35,4.9 L5.75,10.4Z')}" fill="#2a0611" opacity=".6" filter="url(#b)"/><path d="${P('M1.25,10.6 L3.4,5.1 L5.65,10.7Z')}" fill="url(#d)"/>
 <path d="${P('M1.05,11.0 C1.8,12.1 4.4,12.6 5.75,11.3 L5.4,9.9 C4.2,9.2 2.4,9.2 1.5,10.1Z')}" fill="#060104" filter="url(#c)"/>
 <path d="${P('M1.7,12.55 C2.8,13.05 4.3,13.0 5.3,12.35')}" fill="none" stroke="#14030c" stroke-width=".07"/>
 <path d="${P('M2.0,15.05 L3.55,17.35 L5.0,14.8Z')}" fill="#6b1a33" opacity=".5" filter="url(#b)"/><path d="${P('M2.15,15.1 L3.5,17.1 L4.85,14.85Z')}" fill="#3d0a1c"/>
 <g stroke="#10040a" stroke-linecap="round" fill="none"><path d="${P('M1.0,14.5 C2.4,14.75 4.2,14.4 6.1,13.35')}" stroke-width=".3"/>${brow}</g>
 <path d="${P('M1.5,8.9 C1.95,8.5 1.95,7.9 1.6,7.5')}" fill="none" stroke="#2a0813" stroke-width=".07"/><ellipse cx="8.58" cy="${y(7.38)}" rx=".46" ry=".22" fill="#0a0205" transform="rotate(14 8.58 ${y(7.38)})"/>`)}
 <ellipse cx="8" cy="${y(8.2)}" rx="2.1" ry="1.3" fill="#e8447c" opacity=".6" filter="url(#a)"/><circle cx="7.86" cy="${y(8.62)}" r=".78" fill="#a3183e" opacity=".75" filter="url(#c)"/><circle cx="7.66" cy="${y(8.95)}" r=".34" fill="#d25878" opacity=".45" filter="url(#c)"/>
 <ellipse cx="8" cy="${y(4.7)}" rx="3" ry="1.5" fill="#f7a7bf" opacity=".5" filter="url(#a)"/>
 <path d="${P('M-4.75,4.75 C-3.6,4.95 -2.4,5.35 -1.55,5.95 C-1.0,6.3 -.5,6.2 0,5.9 C.5,6.2 1.0,6.3 1.55,5.95 C2.4,5.35 3.6,4.95 4.75,4.75 C3.5,4.55 2.9,4.2 2.1,3.6 C1.3,3.1 -1.3,3.1 -2.1,3.6 C-2.9,4.2 -3.5,4.55 -4.75,4.75Z')}" fill="url(#l)" stroke="#080105" stroke-width=".13" stroke-linejoin="round"/>
 <path d="${P('M-1.5,3.95 C-.8,3.45 .8,3.45 1.5,3.95 C.8,4.2 -.8,4.2 -1.5,3.95Z')}" fill="#a02a52" opacity=".6" filter="url(#c)"/><path d="${P('M-1.35,5.5 C-1,5.8 -.6,5.75 -.35,5.6 M.35,5.6 C.6,5.75 1,5.8 1.35,5.5')}" fill="none" stroke="#a8315b" stroke-width=".16" opacity=".6" filter="url(#c)"/>
 <path d="${P('M-3.2,4.72 C-1.5,4.5 1.5,4.5 3.2,4.72')}" stroke="#050003" stroke-width=".16" fill="none"/><path d="${P('M-.78,4.95 L.78,4.95 L.66,4.42 L-.66,4.42Z')}" fill="#e6b6c6"/><circle cx="8" cy="${y(4.68)}" r=".3" fill="#6f9a96"/><circle cx="8" cy="${y(4.68)}" r=".16" fill="#1b1030"/><circle cx="7.9" cy="${y(4.78)}" r=".07" fill="#fff"/>
 <path d="${P('M0,3.68 C-.35,3.95 -.2,4.12 0,3.98 C.2,4.12 .35,3.95 0,3.68Z')}" fill="#e9c3d0"/>
 <path d="${P('M-.9,2.75 C-.4,2.6 .4,2.6 .9,2.75')}" fill="none" stroke="#3a1420" stroke-width=".05" opacity=".7"/></svg>`;
 await sharp(Buffer.from(svg)).resize(1024,1280).webp({quality:88}).toFile(new URL('person.webp',OUT).pathname.replace(/^\/(\w:)/,'$1').replaceAll('%20',' '));}
