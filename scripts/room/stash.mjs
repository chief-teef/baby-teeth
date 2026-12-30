// Models what stands on Darren's table, the table, his bong and lighter, and your joint. Writes shared/book/room/stash.bin and stash.webp (its prints are
// stash-paint.mjs). Run: node scripts/room/stash.mjs [log]. In metres from the ground under the flower's middle (HERE in stash.js), +y up; things that are
// picked up in their own measures (darren-rig.js). Every thing is made around its own middle and then set down with `put`.
import {writeFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';
import {V,T,PARTS,part,solid,sweep,curve,coarser,slimmer,order,hypot,min,max,abs,sin,cos,PI,floor,clamp,mix,step,add,sub,dot,cross,unit,rnd,A,noise,smin,smax,ball,egg,cone} from './sculpt.mjs';
import {TABLE,BONG,LIGHTER,JOINT,ASHTRAY,REST,JOINTREST,onTable} from '../../shared/book/room/darren-rig.js';
import {SUN} from '../../shared/book/room/shaders.js';
import {KIND,PART,GLASS,COL,PRINT,SQUARE,MAP,WIDE,HERE,JAR,around,budTurn,budCol} from '../../shared/book/room/stash.js';
import {paintStash} from './stash-paint.mjs';import {makeBuds} from './buds.mjs';
const TOP=TABLE.h,X0=TABLE.x0-HERE[0],Z0=TABLE.z0-HERE[2],none=()=>[];
// A place on the table; how far its things reach is checked against the flower's edge.
const at=(x,z,y=0,m=0)=>{if(!onTable(x+HERE[0],z+HERE[2],-m))throw Error('off the table: '+[x,z,m]);return [x,TOP+y,z];};
// ---- Tools. Everything made inside `make` gets its color, part, wear and outline, and is turned (degrees about up), tipped and set down.
const turnY=(p,g)=>[p[0]*cos(g)+p[2]*sin(g),p[1],p[2]*cos(g)-p[0]*sin(g)],turnX=(p,g)=>[p[0],p[1]*cos(g)-p[2]*sin(g),p[1]*sin(g)+p[2]*cos(g)],turnZ=(p,g)=>[p[0]*cos(g)-p[1]*sin(g),p[0]*sin(g)+p[1]*cos(g),p[2]];
const D=PI/180;function make(o,f){const from=V.length;f();const go=(p,far)=>{p=turnX(p,(o.x||0)*D);p=turnZ(p,(o.z||0)*D);p=turnY(p,(o.y||0)*D);return far?add(p,o.to||[0,0,0]):p;};
 for(let i=from;i<V.length;i++){const v=V[i];if(o.fit)v.p=o.fit(v.p);v.p=go(v.p,true);v.n=go(v.n);v.part??=o.part||0;v.col??=o.col?COL[o.col]:0;v.wear??=0;v.ink??=o.ink??1;v.of??=1000+from;}}
const quad=(q,n,kind,uv,more={})=>{const b=V.length;q.forEach((p,i)=>V.push({p,n,kind,uv:uv?uv[i]:[0,0],...more}));const g=dot(cross(sub(q[1],q[0]),sub(q[2],q[0])),n)>0;T.push(g?[b,b+1,b+2]:[b,b+2,b+1],g?[b,b+2,b+3]:[b,b+3,b+2]);};
// Whatever is a grid of points is kept as one, so that its coarser versions leave out whole rows and never crack: id(i,j), which way round.
const GRIDS=[],grid=(nu,nv,id,flip)=>{const from=T.length,list=(a,b)=>{const o=[];for(let j=0;j<nv;j+=b)for(let i=0;i<nu;i+=a){const p=id(i,j),q=id(i+a,j),c=id(i,j+b),d=id(i+a,j+b);for(const t of flip?[[p,c,q],[q,c,d]]:[[p,q,c],[q,d,c]])if(new Set(t).size===3)o.push(t);}return o;},fit=(n,k)=>{while(n%k)k--;return k;};T.push(...list(1,1));GRIDS.push({from,n:T.length-from,at:k=>list(fit(nu,k),fit(nv,k))});};
// A sheet of points f(u,v); its directions are felt from its own shape. flip: which side is out. close: u comes round.
function skin(nu,nv,f,kind,{uv=()=>[0,0],flip=false,wear=()=>0,close=false,col,ink}={}){const b=V.length,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const g=(i,j)=>P[j*(nu+1)+i];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=close&&i===0?g(nu-1,j):g(max(0,i-1),j),r=close&&i===nu?g(1,j):g(min(nu,i+1),j),d=g(i,max(0,j-1)),u=g(i,min(nv,j+1));let n=unit(cross(sub(r,l),sub(u,d)));if(flip)n=n.map(x=>-x);V.push({p:g(i,j),n,kind,uv:uv(i/nu,j/nv),wear:wear(i/nu,j/nv),...col&&{col:COL[col]},...ink!==undefined&&{ink}});}
 grid(nu,nv,(i,j)=>b+j*(nu+1)+i,flip);}
// Paper: the same sheet twice, a hair apart, so it has an outline and two sides.
const paper=(nu,nv,f,kind,o={})=>{const e=.0004;const n=(u,v)=>{const h=.02,a=f(max(0,u-h),v),b=f(min(1,u+h),v),c=f(u,max(0,v-h)),d=f(u,min(1,v+h));return unit(cross(sub(b,a),sub(d,c)));};skin(nu,nv,(u,v)=>add(f(u,v),n(u,v),e),kind,o);skin(nu,nv,(u,v)=>add(f(u,v),n(u,v),-e),o.under??kind,{...o,flip:true,uv:o.underUv||o.uv,col:o.underCol||o.col});};
// Rings round an upright axis, from the bottom outside up and in: [radius, height]. Corners stay sharp where the line bends; soft joins them.
const lathe=(rows,n,kind,{uv=()=>[0,0],soft=false,col,wear=0,ink}={})=>{const L=rows.length,dir=i=>{const [r,y]=rows[i],[q,z]=rows[i+1],l=hypot(q-r,z-y)||1;return [(z-y)/l,-(q-r)/l];};let len=0;for(let i=0;i<L-1;i++){const a=dir(i),before=i?dir(i-1):a,after=i<L-2?dir(i+1):a,m=(p,q)=>{const s=[p[0]+q[0],p[1]+q[1]],l=hypot(...s)||1;return s.map(x=>x/l);},near=(p,q)=>soft||p[0]*q[0]+p[1]*q[1]>.8,A_=near(a,before)?m(a,before):a,B_=near(a,after)?m(a,after):a,b=V.length,l=hypot(rows[i+1][0]-rows[i][0],rows[i+1][1]-rows[i][1]);
  for(let k=0;k<=n;k++){const g=k/n*PI*2,s=sin(g),c=cos(g);[[rows[i],A_,len],[rows[i+1],B_,len+l]].forEach(([[r,y],d,v])=>V.push({p:[s*r,y,c*r],n:unit([s*d[0],d[1],c*d[0]]),kind,uv:uv(k/n,y,r,s,c),wear,...col&&{col:COL[col]},...ink!==undefined&&{ink}}));}
  grid(n,1,(k,j)=>b+(j?(rows[i+1][0]>1e-5?k*2+1:1):(rows[i][0]>1e-5?k*2:0)),false);len+=l;}};
const inArt=(name,u,v)=>{const [a,b,c,d]=PRINT[name];return [mix(a+1.5,c-1.5,u)/1024,mix(b+1.5,d-1.5,v)/1024];};
const crease=t=>1-abs(t)*2;
// Folds of crushed paper: ridges in every direction, sharp ones.
const crush=(p,s,k=0)=>{let o=0,a=1;for(let i=0;i<3;i++){o+=a*(abs(noise(p[0]*s+k,p[1]*s+i*7,p[2]*s-k))*2-.6);s*=2.05;a*=.5;}return o;};
// A stick with flat sides: a fry, a filter, a pin. ends: color of its ends.
const stick=(l,w,h,kind,{bend=0,ends,n=4,taper=1}={})=>{const S=3,P=(i,k)=>{const t=i/S,g=(k+.5)/n*PI*2,q=mix(1,taper,t),c=1/cos(PI/n);return [cos(g)*w/2*c*q,sin(g)*h/2*c*q+bend*4*t*(1-t),(t-.5)*l];};for(let k=0;k<n;k++){for(let i=0;i<S;i++){const q=[P(i,k),P(i,k+1),P(i+1,k+1),P(i+1,k)],m=unit(cross(sub(q[1],q[0]),sub(q[3],q[0])));quad(q,m,kind);}}
 for(const i of [0,S]){const b=V.length,z=i?1:-1;for(let k=0;k<n;k++)V.push({p:P(i,k),n:[0,0,z],kind,uv:[0,0],...ends&&{col:COL[ends]}});for(let k=1;k<n-1;k++)T.push(z>0?[b,b+k,b+k+1]:[b,b+k+1,b+k]);}};
// `sweep` as a grid.
const swept=(line,n,o)=>{const b=V.length,t=T.length;sweep(line,n,o);T.length=t;grid(n,line.length-1,(k,j)=>b+j*(n+1)+k,false);};
const rod=(pts,r,kind,around_=8,o={})=>{const n=o.n||pts.length*4,c=curve(pts,n),R=typeof r==='function'?r:()=>r;swept(c.map((p,i)=>{const d=unit(sub(c[min(n,i+1)],c[max(0,i-1)]));return {p,out:abs(d[1])>.8?[0,0,1]:unit(cross(d,[0,1,0])),w:R(i/n),t:R(i/n)};}),around_,{kind,bones:none,uv:o.uv});
 const from=V.length;for(const i of [0,n]){const b=V.length,d=unit(sub(c[i?n:0],c[i?n-1:1])),s=unit(cross(abs(d[1])>.8?[0,0,1]:[0,1,0],d)),t=cross(d,s);for(let k=0;k<around_;k++){const g=k/around_*PI*2;V.push({p:add(add(c[i],s,cos(g)*R(i/n)),t,sin(g)*R(i/n)),n:d,kind:o.cap??kind,uv:[0,0]});}for(let k=1;k<around_-1;k++)T.push([b,b+k,b+k+1]);}};
const crumbs=(n,where,r,kind,col)=>{for(let i=0;i<n;i++){const [a,b,y]=where(i);const q=r*A(.5,1.3);make({to:at(a,b,(y||0)+q*.35),y:A(0,360),x:A(-40,40),col,ink:.35},()=>stick(q*1.5,q*1.1,q*.9,kind,{n:4,taper:A(.4,1)}));}};

// ---- The table: one thick slab in the shape of a flower, its edges rounded, the notches between its petals left sharp; under every petal a stout round leg.
part('table',()=>{const O=[TABLE.x,TABLE.z],P=TABLE.petals.map(([x,z])=>[x-O[0],z-O[1]]),N=30;
 // How far petal i, drawn in by q, reaches in direction g; and in which direction it meets the next one.
 const reach=(i,g,q)=>{const a=TABLE.rx-q,b=TABLE.rz-q,[x,z]=P[i],c=cos(g)/a,s=sin(g)/b,A_=c*c+s*s,B_=-(x/a*c+z/b*s),C_=(x/a)**2+(z/b)**2-1,D_=B_*B_-A_*C_;return D_<0?0:(-B_+Math.sqrt(D_))/A_;},mid=i=>Math.atan2(P[(i+5)%5][1],P[(i+5)%5][0]);
 const meet=(i,q)=>{let a=mid(i),b=mid(i+1);while(b<a)b+=PI*2;for(let k=0;k<40;k++){const m=(a+b)/2;if(reach((i+5)%5,m,q)>reach((i+1)%5,m,q))a=m;else b=m;}return a;};
 const edge=(i,t,q)=>{let a=meet((i+4)%5,q),b=meet(i,q);while(b<a)b+=PI*2;const g=mix(a,b,t),l=reach(i,g,q),x=cos(g)*l,z=sin(g)*l;return {x,z,n:unit([(x-P[i][0])/(TABLE.rx-q)**2,0,(z-P[i][1])/(TABLE.rz-q)**2])};};
 const uv=(x,z)=>[(z-Z0)/WIDE.z*MAP[2]/1024,(x-X0)/WIDE.x*MAP[3]/1024],R=.017,low=TOP-TABLE.thick,rows=[];for(let k=0;k<=5;k++){const g=k/5*PI/2;rows.push([R*(1-sin(g)),low+R*(1-cos(g)),sin(g),-cos(g)]);}for(let k=0;k<=5;k++){const g=k/5*PI/2;rows.push([R*(1-cos(g)),TOP-R*(1-sin(g)),cos(g),sin(g)]);}
 make({},()=>{for(let i=0;i<5;i++){const b=V.length,W=rows.length;for(const [q,y,out,up] of rows)for(let k=0;k<=N;k++){const e=edge(i,k/N,q);V.push({p:[e.x,y,e.z],n:unit([e.n[0]*out,up,e.n[2]*out]),kind:KIND.side,uv:uv(e.x,e.z)});}
   grid(N,W-1,(k,j)=>b+j*(N+1)+k,true);
   for(const up of [1,-1]){const c=V.length,y=up>0?TOP:low;V.push({p:[0,y,0],n:[0,up,0],kind:up>0?KIND.slab:KIND.side,uv:uv(0,0)});for(let k=0;k<=N;k++){const e=edge(i,k/N,R);V.push({p:[e.x,y,e.z],n:[0,up,0],kind:up>0?KIND.slab:KIND.side,uv:uv(e.x,e.z)});}grid(N,1,(k,j)=>j?c:c+k+1,up>0);}}});
 for(const [x,z] of P)make({to:[x,0,z]},()=>{lathe([[.049,0],[.0535,.0025],[.055,.008]],30,KIND.side,{soft:true});lathe([[.055,.008],[.055,.10],[.055,.20],[.055,low+.002]],30,KIND.side,{soft:true});});
});
// ---- The rolling tray, in the flower's middle: rounded, its rim turned up, and printed on its flat floor the author's teeth, the right way up from the couch. Rim in the wine red of the gums, a mint line
// inside it, all else pale; nothing lies on it but the print. What was being rolled lies beside it, by the grinder (SPOT, tray()).
const ROLL={a:-.035,b:.0,y:-14,l:.176,w:.120,h:.019,r:.026,print:.300};
const SPOT={a:.165,b:.560,y:-6,l:.128,w:.080,h:.017,r:.022},tray=(u,v,y=.0004)=>{const p=turnY([v*(SPOT.w-.012),y,u*(SPOT.l-.012)],SPOT.y*D);return [p[0]+SPOT.a,p[2]+SPOT.b,p[1]];};
const heap=(u,v)=>.0062*max(0,1-hypot((u-.42)/.34,(v+.15)/.52)**2);
part('tray',()=>{make({to:at(ROLL.a,ROLL.b,.0004,.13),y:ROLL.y},()=>{const N=44,ring=(k,q)=>{const g=k/N*PI*2+PI/N,c=cos(g),s=sin(g),w=ROLL.w-q-ROLL.r,l=ROLL.l-q-ROLL.r;return [Math.sign(c)*w+c*ROLL.r,Math.sign(s)*l+s*ROLL.r,c,s];};
  const [X,Y,X1,Y1]=PRINT.teeth,uv=(x,z)=>[mix(X,X1,.5+z/ROLL.print)/1024,mix(Y,Y1,.5-x/(ROLL.print*(Y1-Y)/(X1-X)))/1024];
  const R=[[.012,0,'wine'],[.003,.004,'wine'],[0,ROLL.h-.0016,'wine'],[.0010,ROLL.h,'wine'],[.0036,ROLL.h,'wine'],[.0046,ROLL.h-.0014,'wine'],[.0062,.0105,'mint'],[.0072,.0070,'milk'],[.0098,.0026,'milk'],[.0150,.0014]];
  for(let i=0;i<R.length-1;i++){const [q,y,col]=R[i],[r,z]=R[i+1],d=unit([z-y,0,r-q]),b=V.length;for(let k=0;k<=N;k++)for(const [e,h] of [[q,y],[r,z]]){const [x,m,c,s]=ring(k%N,e);V.push({p:[x,h,m],n:unit([c*d[0],d[2],s*d[0]]),kind:KIND.plain,col:COL[col],uv:[0,0],ink:i<5?1:0});}grid(N,1,(k,j)=>b+k*2+j,true);}
  const b=V.length;V.push({p:[0,.0014,0],n:[0,1,0],kind:KIND.print,uv:uv(0,0),ink:0});for(let k=0;k<=N;k++){const [x,m]=ring(k%N,.0150);V.push({p:[x,.0014,m],n:[0,1,0],kind:KIND.print,uv:uv(x,m),ink:0});}grid(N,1,(k,j)=>j?b:b+1+k,true);
 });
 // Ground weed, heaped at one end with stray bits.
 {const [a,b,y]=tray(.56,-.30);make({to:at(a,b,y),y:20},()=>{const f=p=>{const g=noise(p[0]*260,p[1]*260,p[2]*260)*.0022+noise(p[0]*90,3,p[2]*90)*.003;return max((hypot(p[0]/.026,p[1]/.0105,p[2]/.034)-1)*.0095+g,-p[1])*.6;};solid(f,[[-.036,-.002,-.045],[.036,.016,.045]],.0026,{kind:KIND.bud,bones:none});});}
 crumbs(20,()=>{const [a,b,y]=tray(clamp(.55+A(-.3,.36),-.9,.95),clamp(-.3+A(-.45,.5),-.9,.9));return [a,b,y];},.0032,KIND.bud);
 // The half-rolled one: a paper bent into a trough, weed along it, the filter in at one end.
 {const [a,b,y]=tray(-.12,.12);make({to:at(a,b,y+.0004),y:SPOT.y+14,col:'cream',ink:.8},()=>{const L=.074;paper(16,12,(u,v)=>{const s=(v-.5)*.030,r=.0062,g=s/r,t=(u-.5)*L,o=1+.10*sin(u*9)+.05*sin(u*23);return abs(g)<1.45?[sin(g)*r*o,r-cos(g)*r,t]:[Math.sign(g)*(sin(1.45)*r+(abs(g)-1.45)*r*mix(.25,.75,u)*o),r-cos(1.45)*r+(abs(g)-1.45)*r*.86,t];},KIND.paper,{wear:()=>.1});
   const f=p=>{const t=clamp((p[2]+.022)/.057),r=.0042*(.85+.3*sin(t*17)*.3);return (hypot(p[0]/1.05,(p[1]-.0052)/.8)-r+noise(p[0]*420,p[1]*420,p[2]*420)*.0012+max(0,abs(p[2]-.0065)-.0275)*1.2)*.6;};const s=V.length;solid(f,[[-.008,-.001,-.026],[.008,.013,.040]],.0015,{kind:KIND.bud,bones:none});});
  const q=turnY([0,0,-.030],(SPOT.y+14)*D);make({to:at(a+q[0],b+q[2],y+.0052),y:SPOT.y+14,col:'white'},()=>rod([[0,0,-.0075],[0,0,.0075]],.0034,KIND.paper,10,{n:2}));}
 // The pack of papers, one leaf pulled out, and loose filters.
 {const [a,b,y]=tray(-.52,-.52);make({to:at(a,b,y),y:SPOT.y+97},()=>{const w=.0165,l=.034,h=.0052,c=[[-w,-l],[w,-l],[w,l],[-w,l]];const uv=[inArt('papers',0,1),inArt('papers',0,0),inArt('papers',1,0),inArt('papers',1,1)];quad(c.map(([x,z])=>[x,h,z]),[0,1,0],KIND.art,uv);for(let k=0;k<4;k++){const p=c[k],q=c[(k+1)%4],n=unit([p[0]+q[0],0,p[1]+q[1]].map((x,i)=>abs(x)>1e-6?x:0)),e=inArt('papers',.5,.02);quad([[p[0],0,p[1]],[q[0],0,q[1]],[q[0],h,q[1]],[p[0],h,p[1]]],n,KIND.art,[e,e,e,e]);}});
  const q=turnY([.0165,0,.004],(SPOT.y+97)*D);make({to:at(a+q[0],b+q[2],y+.003),y:SPOT.y+97,col:'cream',ink:.8},()=>paper(10,8,(u,v)=>[v*.022,.0016+.004*sin(v*2.6)+.0012*sin(u*7),(u-.5)*.060],KIND.paper));}
 for(const [u,v,g] of [[-.80,.42,10],[-.72,.66,64],[-.60,.40,-38],[.10,.76,24]]){const [a,b,y]=tray(u,v);make({to:at(a,b,y+.0031),y:g,col:'white'},()=>rod([[0,0,-.0085],[0,0,.0085]],.0031,KIND.paper,9,{n:2,cap:KIND.paper}));}
});

// ---- The grinder: its toothed lid lies upside down beside it.
const pins=(r,y,h,n,hole)=>{for(const [q,m,o] of [[r,n,0],[r*.58,floor(n*.55),.4],[r*.2,3,.2]])for(let k=0;k<m;k++){const g=(k+o)/m*PI*2;if(hole&&q<r*.3)continue;const from=V.length;stick(h,.0036,.0062,KIND.metal,{taper:.6});for(let i=from;i<V.length;i++){V[i].p=turnX(V[i].p,-PI/2);V[i].n=turnX(V[i].n,-PI/2);V[i].p=add(turnY(V[i].p,g),[sin(g)*q,y+h/2,cos(g)*q]);V[i].n=turnY(V[i].n,g);V[i].ink=.45;}}};
part('grinder',()=>{const R=.0275,knurl=(k,y)=>[k*30,y*10];
 make({to:at(-.030,.540,.0004,.03),y:20,col:'violet'},()=>{lathe([[R-.003,0],[R-.001,.001],[R,.003]],40,KIND.metal,{soft:true});lathe([[R,.003],[R,.017]],40,KIND.metal,{uv:knurl,wear:1});lathe([[R,.017],[R-.0012,.0185],[R-.0012,.0205],[R,.022]],40,KIND.metal);lathe([[R,.022],[R,.033]],40,KIND.metal,{uv:knurl,wear:1});lathe([[R,.033],[R-.001,.0345],[R-.0032,.0345],[R-.0038,.033],[R-.0038,.024]],40,KIND.metal);lathe([[R-.0038,.0245],[0,.0245]],32,KIND.metal,{col:'dark'});pins(R-.009,.0245,.0085,11,true);
  const f=p=>{const g=noise(p[0]*300,p[1]*300,p[2]*300)*.0022+noise(p[0]*110+4,1,p[2]*110)*.0030;return max((p[1]-.0282-g),hypot(p[0],p[2])-R+.0045,.0235-p[1])*.6;};solid(f,[[-R,.022,-R],[R,.036,R]],.0026,{kind:KIND.bud,bones:none});});
 make({to:at(.030,.592,.0004,.032),y:-30,col:'violet'},()=>{lathe([[R-.003,0],[R-.001,.001],[R,.003]],40,KIND.metal,{soft:true});lathe([[R,.003],[R,.012]],40,KIND.metal,{uv:knurl,wear:1});lathe([[R,.012],[R-.001,.0135],[R-.0032,.0135],[R-.0038,.012],[R-.0038,.004],[0,.004]],40,KIND.metal);pins(R-.009,.004,.0095,12);});
 crumbs(16,()=>{const g=A(0,6.3),r=A(.031,.05);return [.0+sin(g)*r*1.2,.566+cos(g)*r*1.1];},.0024,KIND.bud);
});

const BUDS=makeBuds();
// The heaps: middle, half the size both ways, height; up: how high the heaps are at a place.
const HEAPS=[{x:.036,z:.352,a:.150,b:.128,h:.066},{x:-.325,z:-.015,a:.072,b:.098,h:.034},{x:-.155,z:-.290,a:.066,b:.058,h:.027}],inHeap=(H,x,z)=>hypot((x-H.x)/H.a,(z-H.z)/H.b),up=(x,z)=>max(...HEAPS.map(H=>H.h*max(0,1-inHeap(H,x,z)**2)**.85*(1+.10*noise(x*30,z*30,2))));
// ---- The jar's weed, its lid beside it (the glass comes later).
const JARR=.0385,JARH=.098;
part('jar',()=>{
 make({to:at(.245,.463,.0004,.042),y:12,col:'hot'},()=>{const R=.0405;lathe([[R-.002,0],[R,.002]],36,KIND.metal,{soft:true});lathe([[R,.002],[R,.013]],36,KIND.metal,{uv:(k,y)=>[k*36,y],wear:1});lathe([[R,.013],[R-.0025,.0162],[R-.007,.0166]],36,KIND.metal,{soft:true});lathe([[R-.007,.0166],[R-.008,.0156],[0,.0156]],36,KIND.metal);});
});

// What is under the heap's nuggets: more of the same, dark.
const mound=()=>part('heap',()=>{for(const H of HEAPS){const b=V.length;make({to:[0,TOP,0],ink:0},()=>skin(28,6,(u,v)=>{const g=u*PI*2,x=H.x+sin(g)*H.a*.95*(1-v),z=H.z+cos(g)*H.b*.95*(1-v);return [x,max(.0005,up(x,z)-.005),z];},KIND.bud,{close:true,flip:false}));for(let i=b;i<V.length;i++){V[i].col=budCol(1,0);V[i].uv=[.5,.05];V[i].wear=.3;}}});

mound();
// ---- The ashtray: heavy glazed clay with three notches; ash, butts, bits of paper. Your joint lies in the notch nearest the couch.
part('ashtray',()=>{const c=[ASHTRAY[0]-HERE[0],TOP+.0004,ASHTRAY[2]-HERE[2]],d=unit([JOINTREST.to[0],0,JOINTREST.to[2]]),g0=Math.atan2(-d[0],-d[2]),R=.058;
 make({to:c,col:'teal'},()=>{const f=p=>{const r=hypot(p[0],p[2]),out=smax(r-mix(.047,R,step(0,.03,p[1])),abs(p[1]-.0185)-.0185,.006),inn=smax(r-mix(.036,.0475,step(.004,.034,p[1])),.0075-p[1],.008);let v=smax(out,-inn,.004);for(let k=0;k<3;k++){const g=g0+k*PI*2/3,a=[sin(g),0,cos(g)],h=[a[0]*.053,.0370,a[2]*.053];v=smax(v,-(hypot(dot(sub(p,h),[a[2],0,-a[0]]),p[1]-.0372)-.0062+100*max(0,.02-dot(p,a))),.003);}return v*.8;};solid(f,[[-.064,-.004,-.064],[.064,.042,.064]],0.0040,{kind:KIND.plain,bones:none});});
 make({to:add(c,[0,.0072,0]),col:'white',ink:.5},()=>{const f=p=>max(p[1]-.0030-.0042*max(0,1-hypot(p[0]+.012,p[2]-.010)/.030)-noise(p[0]*170,2,p[2]*170)*.0016,hypot(p[0],p[2])-.0372,-p[1]-.001)*.6;solid(f,[[-.041,-.003,-.041],[.041,.012,.041]],.0040,{kind:KIND.ash,bones:none});});
 // Butts, bent as they were put out. The first still smolders.
 const at_=(x,z,y)=>add(c,[x,y,z]);[[-.022,.016,.0125,-35,12,'filter'],[-.004,.028,.0128,70,8,'filter'],[.022,.024,.0118,20,-10,'white'],[-.026,-.006,.0125,8,-9,'white'],[.026,-.014,.0120,120,10,'filter'],[.006,-.029,.0122,85,-7,'filter']].forEach(([x,z,y,g,t,k],i)=>make({to:at_(x,z,y),y:g,x:t},()=>{const l=i%2?.019:.024,b=A(-.0025,.0025);rod([[0,0,-l*.5],[b*.4,0,-l*.1],[b,.0004,l*.25]],.0033,KIND.paper,8,{n:5});const q=V.length;rod([[b,.0004,l*.25],[b*1.4,.0010,l*.36],[b*1.6,.0018,l*.46]],t=>.0031-.0006*t,i?KIND.ash:KIND.ember,8,{n:3});for(let j=0;j<V.length;j++)if(V[j].col===undefined&&j<q&&V[j].kind===KIND.paper)V[j].col=V[j].uv[1]<.62&&k==='filter'?COL.filter:COL.white;}));
 crumbs(12,()=>{const g=A(0,6.3),r=A(.064,.080);return [ASHTRAY[0]-HERE[0]+sin(g)*r,ASHTRAY[2]-HERE[2]+cos(g)*r];},.0018,KIND.ash);
});

// ---- What is left of supper. The bag: crushed, its mouth pinched shut, grease coming through.
part('bag',()=>{const W=.066,G=.040,H=.205;make({to:at(.415,-.105,.0005,.07),y:-74,z:3},()=>{const P=(u,v)=>{const g=u*4,k=floor(g)%4,t=g-floor(g),pinch=step(.52,1,v),w=W*mix(1,1.06,pinch),d=G*mix(1,.10,pinch),c=[[-w,d],[w,d],[w,-d],[-w,-d]],a=c[k],b=c[(k+1)%4];let x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),y=v*H*(1-.05*abs(sin(x*31+1))*pinch);const round=.012*(1-pinch);const l=hypot(max(0,abs(x)-w+round),max(0,abs(z)-d+round));if(l>round&&round>0){const ex=abs(x)-w+round,ez=abs(z)-d+round;x=Math.sign(x)*(w-round+ex/l*round);z=Math.sign(z)*(d-round+ez/l*round);}
   const n=unit([x/w*.4,0,z/d]),q=crush([x,y,z],15,3)*mix(.0065,.0100,v)*min(1,v*7);x+=n[0]*q+.012*pinch*sin(y*20);z+=n[2]*q+.010*sin(y*24+.6)*pinch+.006*noise(x*30,v*4,1)*pinch;y+=noise(x*24,z*24,6)*.006*v;return [x,y,z];};
  const uv=(u,v)=>u%.5<.25&&u<1&&v<.92&&v>.03?inArt('bag',clamp(u%.5*4),clamp(1-v/.92)):inArt('bag',.02,.98);skin(76,40,P,KIND.art,{uv,close:true,wear:(u,v)=>clamp(.95-v*1.5+.35*noise(u*9,v*5,2))});
  // Its mouth: folded over once, a dark slit left.
  skin(76,3,(u,v)=>{const p=P(u,1),m=[p[0],H-.016,P(.625,1)[2]*.5+P(.125,1)[2]*.5];return p.map((x,i)=>mix(x,m[i],v*.94));},KIND.plain,{col:'dark',close:true});});
 // A paper receipt nobody wanted.
});
part('food',()=>{const c=at(.095,-.425,0,.13),W=.100;
 // The wrapper lies open round the burger, its corners up.
 make({to:add(c,[0,.0006,0]),y:-66},()=>paper(24,24,(u,v)=>{const x=(u-.5)*2,z=(v-.5)*2,r=max(abs(x),abs(z)),q=crush([x*.10,0,z*.10],22,8);return [x*W*(1-.05*z*z)+q*.004*r,max(.0004,(.0055+.0065*q)*step(.42,.85,r)+.020*max(0,r-.62)**1.4*(.7+1.0*noise(x*2.2,z*2.2,4))+.030*max(0,abs(x*z)-.42)),z*W*(1-.06*x*x)+q*.004*r];},KIND.paper,{uv:(u,v)=>inArt('wrap',u,v),wear:(u,v)=>clamp(1.15-hypot(u-.5,v-.5)*3.2),under:KIND.art,col:'white'}));
 // The burger, bitten twice.
 const B=.041,bites=[[.040,.028,.018,.0225],[.024,.034,.043,.0215],[.047,.022,-.010,.0165]],bite=(p,d)=>{for(const [x,y,z,r] of bites){const g=Math.atan2(p[2]-z,p[0]-x);d=smax(d,-(hypot(p[0]-x,(p[1]-y)*.55,p[2]-z)-r*(1+.055*sin(g*11))),.0012);}return d*.85;},box=[[-.05,-.004,-.05],[.05,.062,.05]];
 make({to:add(c,[-.006,.0022,-.004]),y:18,z:-1.5},()=>{const S=(f,h,kind,col,o={})=>{const s=V.length;solid(p=>bite(p,f(p)),box,h,{kind,bones:none});for(let i=s;i<V.length;i++){const v=V[i];v.col=COL[typeof col==='function'?col(v.p):col];v.ink=.8;}},disk=(p,r,y,h,k)=>smax(hypot(p[0],p[2])-r,abs(p[1]-y)-h,k),inside=p=>bites.some(([x,y,z,r])=>hypot(p[0]-x,(p[1]-y)*.55,p[2]-z)<r*1.09);
  S(p=>disk(p,B-.001,.0062,.0062,.007),.0047,KIND.food,p=>inside(p)?'crumb':'bun');
  S(p=>disk(p,B+.0015+.0012*noise(p[0]*140,p[1]*90,p[2]*140),.0175,.0052,.006),.0043,KIND.food,'patty');
  S(p=>{const q=turnY(p,.5),e=max(abs(q[0]),abs(q[2]));return smax(e-.0385,abs(p[1]-.0242+.62*max(0,hypot(p[0],p[2])-.0395))-.0011,.001);},.0028,KIND.food,'cheese');
  S(p=>disk(p,.0375,.0276,.0021,.003),.0040,KIND.food,'tomato');
  S(p=>{const r=hypot(p[0],p[2]),g=Math.atan2(p[2],p[0]);return smax(r-.0455-.002*sin(g*7),abs(p[1]-.0312-.0032*sin(g*13+r*40)*step(.020,.044,r)+.18*max(0,r-.040))-.0012,.001);},.0028,KIND.food,'lettuce');
  S(p=>smax(egg(p,[0,.0335,0],[B+.0012,.0245,B+.0012]),.0335-p[1],.006),.0046,KIND.food,p=>inside(p)?'crumb':'bun');
  for(let i=0;i<34;i++){const r=B*.86*rnd()**.5,g=A(0,6.3),x=cos(g)*r,z=sin(g)*r,y=.0335+.0245*Math.sqrt(max(0,1-(r/(B+.0012))**2));if(bite([x,y,z],-1)>-.003)continue;const n=unit([x*.36,y-.0335+.012,z*.36]),s=V.length;stick(.0034,.0019,.0014,KIND.plain,{taper:.4});const h=A(0,6);for(let k=s;k<V.length;k++){let q=turnY(V[k].p,h),m=turnY(V[k].n,h),a=unit(cross(n,[0,0,1])),b=cross(a,n),w=e=>add(add(a.map(t=>t*e[0]),n,e[1]),b,e[2]);V[k].p=add(add([x,y,z],n,.0004),w(q));V[k].n=w(m);V[k].col=COL.cream;V[k].ink=.4;}}});
 crumbs(9,()=>[.095+A(.035,.075),-.425+A(.02,.07),.002],.0024,KIND.food,'crumb');
 // The fries box on its side, most of them on the table.
 const F=at(.262,.022),fg=-26;make({to:add(F,[0,.0165,0]),y:fg},()=>{const w0=.026,w1=.036,d=.0155,L=.082,wall=(s)=>paper(12,8,(u,v)=>{const x=mix(-1,1,u),z=mix(0,L*(s>0?1:.80)+.012*(1-x*x)*(s>0?1:-1.1),v);return [x*mix(w0,w1,v),s*(d*(1-.14*x*x)*mix(.8,1,v))+.0010*sin(u*11+v*8),z-.045];},KIND.art,{uv:(u,v)=>inArt('fries',s>0?1-u:u,1-v)});wall(1);wall(-1);for(const s of [-1,1])paper(4,8,(u,v)=>{const y=mix(-.86,.86,u)*d*mix(.8,1,v);return [s*mix(w0,w1,v)*(1+.02*sin(u*PI)),y,v*L*.80-.045];},KIND.art,{uv:()=>inArt('fries',.165,.9)});paper(6,3,(u,v)=>[mix(-w0,w0,u),mix(-.7,.7,v)*d,-.0445],KIND.art,{uv:()=>inArt('fries',.165,.9)});});
 const fdir=turnY([0,0,1],fg*D),fs=turnY([1,0,0],fg*D);const fry=(l,s,y,g,o={})=>{const p=add(add(F,fdir,l),fs,s);make({to:[p[0],TOP+y,p[2]],y:fg+g,x:o.x||0,z:A(-6,6),col:'fry',ink:.75},()=>stick(o.l||A(.045,.066),.0068,.0064,KIND.food,{bend:o.b??A(-.002,.003),ends:'fryend'}));};
 [[-.010,-.017,.0068,4],[-.004,-.006,.0072,-5],[-.012,.006,.0068,3],[-.002,.017,.0070,-3],[.000,-.012,.0140,-6],[-.006,.002,.0142,5],[.004,.013,.0138,-9],[-.002,-.002,.0208,8],[.003,.009,.0210,-4]].forEach(([l,s,y,g])=>fry(l,s,y,g,{l:.060}));
 [[.058,-.014,.0036,34],[.063,.010,.0036,-22],[.050,.030,.0036,64],[.075,-.002,.0100,80,{x:3}],[.086,.022,.0036,-58],[.040,-.034,.0036,-15]].forEach(([l,s,y,g,o])=>fry(l,s,y,g,o));
 // Sauces: two shut, one torn open with a smear beside it.
 const packet=(a,b,g,name,open)=>make({to:at(a,b,.0004),y:g,ink:.9},()=>{const w=.0165,l=.0255,P=(u,v,s)=>{const x=mix(-1,1,u),z=mix(-1,1,v),e=max(0,1-abs(x)**4)*max(0,1-(abs(z)/.86)**4);return [x*w+.0007*sin(z*30),(s>0?.0012+.0046*e*(open?.5:1)*(1+.3*noise(x*3,z*3,g)):0)+.0006*sin(x*9+z*7)*(s>0?1:0),z*l*(open&&z>.6?1-.05*(1+x):1)];};skin(10,14,(u,v)=>P(u,v,1),KIND.shiny,{uv:(u,v)=>inArt(name,v,1-u),flip:true});skin(10,14,(u,v)=>P(u,v,-1),KIND.shiny,{uv:(u,v)=>inArt(name,v,1-u)});});
 packet(-.062,-.335,28,'red');packet(.222,-.262,-52,'mus');packet(.028,-.232,71,'red',true);
 make({to:at(-.004,-.208,.0002),col:'sauce',ink:.6},()=>{const f=p=>(hypot(p[0]*1.1,p[2]-.004*sin(p[0]*200),p[1]*3.4)-.0085-.002*sin(Math.atan2(p[0],p[2])*3))*.4;solid(f,[[-.014,-.002,-.014],[.014,.006,.014]],.0016,{kind:KIND.plain,bones:none});});
});

// ---- The cup and its straw.
part('cup',()=>{const C=at(.415,.125,.0004,.042),r0=.0290,r1=.0415,H=.128;make({to:C,y:200,z:0},()=>{const uv=(k,y)=>inArt('cup',clamp(k),clamp(1-(y-.004)/(H-.004)));lathe([[r0-.002,.0025],[r0-.001,0],[r0,.001],[r0+.0004,.004]],40,KIND.plain,{col:'white'});{const b=V.length,S=5;skin(40,S,(u,v)=>{const g=u*PI*2,y=mix(.004,H,v),r=mix(r0,r1,v)*(1-.035*max(0,1-hypot((u-.62)*7,(v-.55)*3)))+.0004;return [sin(g)*r,y,cos(g)*r];},KIND.art,{uv:(u,v)=>inArt('cup',u,1-v),close:true,wear:()=>.12});}
  lathe([[r1+.0004,H-.003],[r1+.0034,H-.002],[r1+.0038,H+.003],[r1+.0014,H+.0052],[r1-.002,H+.0052],[r1-.0030,H+.0030],[r1-.0045,H+.0030],[r1-.0062,H+.0092],[r1-.0085,H+.0104],[.0085,H+.0104],[.0070,H+.0088],[0,H+.0088]],40,KIND.plain,{col:'lid'});for(const g of [.6,2.7,4.4]){const from=V.length;lathe([[.0055,0],[.0050,.0012],[0,.0018]],10,KIND.plain,{col:'lid',soft:true,ink:.4});for(let i=from;i<V.length;i++)V[i].p=add(V[i].p,[sin(g)*.023,H+.0104,cos(g)*.023]);}
  rod([[.001,H+.006,0],[.004,H+.035,.001],[.008,H+.064,.002],[.0115,H+.072,.004],[.026,H+.086,.012]],.0034,KIND.plain,10,{n:18,uv:(u,v)=>[0,v*11+u],cap:KIND.plain});for(let i=0;i<V.length;i++)if(V[i].part===undefined&&V[i].col===undefined&&V[i].kind===KIND.plain)V[i].col=COL.stripe;});
});

// ---- The bong's solid pieces: foot, rings, stem, bowl with its weed. In its own measures.
const stemA=[BONG.bowl[0],BONG.bowl[1]-.022,BONG.bowl[2]-.0145],stemB=[0,.021,.006];
part('bong',()=>{const P={part:PART.bong};
 make({...P,col:'hot'},()=>{lathe([[BONG.foot-.008,.0002],[BONG.foot-.002,.0008],[BONG.foot,.0035],[BONG.foot-.0004,.0068],[BONG.foot-.004,.0080]],48,KIND.plain,{soft:true});lathe([[BONG.foot-.004,.0080],[0,.0072]],48,KIND.plain,{col:'violet'});
  for(const [y,r] of [[.166,.0050],[.274,.0040]]){const N=8;lathe(Array.from({length:N+1},(_,i)=>{const g=-PI/2+i/N*PI;return [BONG.neck-.0012+cos(g)*r*.86,y+sin(g)*r];}),32,KIND.plain,{soft:true});}});
 make({...P,col:'hot'},()=>{const d=unit(sub(stemA,stemB)),M=t=>{const p=add(stemB,sub(stemA,stemB),t);return p;};rod([M(0),M(.5),M(1)],.0052,KIND.plain,12,{n:8});});
 // The collar where the stem goes in, and the cup on its end.
 make({...P,col:'violet'},()=>{const p=t=>add(stemB,sub(stemA,stemB),t);rod([p(.50),p(.56),p(.66)],t=>.0098-.0016*t,KIND.plain,14,{n:4});});
 make({...P,col:'teal',to:[stemA[0],stemA[1]-.004,stemA[2]+.0145]},()=>{const y1=BONG.bowl[1]-stemA[1]+.004;lathe([[0,-.004],[.0050,-.0028],[.0070,.002],[.0076,.008],[.0130,y1-.005],[.0140,y1-.0012],[.0134,y1],[.0118,y1-.0004],[.0112,y1-.004]],24,KIND.plain,{soft:true});});
 make({...P,col:'teal'},()=>rod([stemA,add(stemA,[0,.0006,.008]),add(stemA,[0,.001,.0145])],.0056,KIND.plain,10,{n:4}));
 make({...P,to:[BONG.bowl[0],BONG.bowl[1]-.004,BONG.bowl[2]],ink:.5},()=>{const f=p=>(max(hypot(p[0]/.0114,(p[1]+.004)/.0072,p[2]/.0114)-1,-p[1]/.0114-.4)*.0085+noise(p[0]*330,p[1]*330,p[2]*330)*.0016)*.6;solid(f,[[-.0145,-.006,-.0145],[.0145,.008,.0145]],.0017,{kind:KIND.bud,bones:none});});
});
part('lighter',()=>{const P={part:PART.lighter},r=LIGHTER.r;make({...P,col:'hot'},()=>{const o=(k,y)=>inArt('fire',k,clamp(1-(y-.002)/.056));lathe([[r-.0025,.0003],[r-.0006,.0010],[r,.0030]],24,KIND.plain,{soft:true});lathe([[r,.0030],[r,.0580]],24,KIND.shiny,{uv:o});lathe([[r,.0580],[r-.0012,.0592],[0,.0592]],24,KIND.plain);});
 make({...P,col:'silver'},()=>{const f=p=>{const q=[p[0]/.0082,p[2]/.0098],l=(hypot(...q)-1)*.0082,out=max(l,abs(p[1]-.0690)-.0110),in_=hypot(p[0],p[2]-.001)-.0052;return max(out,-max(in_,.066-p[1]),-max(.0705-p[1]-.6*(p[2]+.0098),-p[2]-.004,-20)*1)*.8;};solid(f,[[-.011,.056,-.013],[.011,.083,.013]],.0014,{kind:KIND.metal,bones:none});});
 make({...P,col:'dark',to:[0,.0735,-.0078],ink:.6},()=>{rod([[-.0052,0,0],[.0052,0,0]],.0046,KIND.metal,12,{n:2,uv:u=>[u*14,0]});});make({...P,col:'pink',to:[0,.0660,-.0108],x:-14},()=>stick(.0075,.0096,.0042,KIND.plain));
});
// ---- Your joint: rolled a little unevenly, the paper twisted off at the end that burns.
part('joint',()=>{const P={part:PART.joint},L=JOINT.long,r=JOINT.r,up=[0,1,0];make({...P,ink:.8},()=>{const n=16,pts=t=>[.0004*sin(t*7),t*L,.0004*cos(t*5)],R=t=>mix(r*.78,r,min(1,t*1.5))*(1+.045*sin(t*40)+.03*sin(t*17));const ring=(a,b,kind,col,m)=>{const s=V.length;rod(Array.from({length:4},(_,i)=>pts(mix(a,b,i/3))),t=>R(mix(a,b,t)),kind,10,{n:m});for(let i=s;i<V.length;i++)V[i].col=COL[col];};ring(0,.20,KIND.paper,'cream',2);ring(.20,.90,KIND.paper,'white',n);const s=V.length;rod([pts(.90),pts(.94),pts(.97),pts(1)],t=>R(1)*(1.02-.45*t*t),KIND.ember,10,{n:5});});});

// ---- Glass: the bong's wall inside and out, the jar, the flame.
const glass=[];const sheet=(name,f)=>{const a=T.length,b=V.length;f();for(let i=b;i<V.length;i++)Object.assign(V[i],{part:0,col:0,wear:0,ink:0,ao:1,sun:1,glass:true});glass.push([name,a,T.length-a]);};
const bodyRows=(d=0)=>{const R=[];for(let i=0;i<=22;i++){const y=mix(.0076,.166,i/22);R.push([around(y)-d,y]);}for(const y of [.21,.26,.31])R.push([BONG.neck-d,y]);R.push([BONG.neck-d,BONG.h-.010]);return R;};
const lip=(o)=>[[BONG.neck,BONG.h-.010],[BONG.neck+.0022,BONG.h-.0065],[BONG.neck+.0030,BONG.h-.0030],[BONG.neck+.0018,BONG.h-.0004],[BONG.neck-.0008,BONG.h],[BONG.neck-.0030,BONG.h-.0012],[BONG.neck-.0034,BONG.h-.005]];
const from=V.length,flip=rows=>rows.map(x=>x).reverse(),SOLIDS=T.length;
sheet('jarback',()=>{lathe(flip([[JARR-.001,.003],[JARR-.001,JARH-.016],[JARR-.006,JARH-.008],[JARR-.006,JARH]]),32,GLASS.jarback,{soft:true});for(let i=from;i<V.length;i++)V[i].p=add(V[i].p,[JAR[0],TOP,JAR[1]]);});
{const b=V.length;sheet('jar',()=>{lathe([[JARR-.004,.0005],[JARR,.004],[JARR,JARH-.018],[JARR-.0008,JARH-.013],[JARR-.0045,JARH-.009],[JARR-.0045,JARH-.003],[JARR-.0030,JARH-.0015],[JARR-.0036,JARH],[JARR-.0062,JARH-.0004]],36,GLASS.jar,{soft:true});for(let i=b;i<V.length;i++)V[i].p=add(V[i].p,[JAR[0],TOP,JAR[1]]);});}
sheet('back',()=>{lathe(flip(bodyRows(.0015)),36,GLASS.back,{soft:true});});
sheet('wall',()=>{lathe([...bodyRows(),...lip().slice(1)],44,GLASS.wall,{soft:true});});
sheet('flame',()=>{const b=V.length;for(const [x,y] of [[-1,0],[1,0],[-1,1.05],[1,1.05]])V.push({p:[0,0,0],n:[0,1,0],kind:GLASS.flame,uv:[x,y]});T.push([b,b+1,b+2],[b+1,b+3,b+2]);});

// ---- The buds (buds.mjs), then where every one lies: kind, x, z (its middle), size, turned, tipped, rolled, 1 for a coarser copy. Each is let down until it rests on what is there already. Big ones lean together in
// two bunches with a few alone, and by the grinder is the heap: wide, low, many small nuggets, strays round it, all well inside the table's edge. Nothing on the tray, the ashtray, or where the bong and lighter are set down.
const PUT=[],TOPS=new Map(),CELL_=.004,cell=(x,z)=>floor(x/CELL_)+4096*floor(z/CELL_),HALF=[.023,.020,.035,.014,.011,.009];
const spot=(k,m,s,x,z)=>BUDS[k].pts.map(v=>[0,1,2].map(i=>(m[0][i]*v.p[0]+m[1][i]*(v.p[1]-HALF[k])+m[2][i]*v.p[2])*s+[x,0,z][i]));
const PAPERS=tray(-.52,-.52);/* The name on the pack of papers stays free. */
const lay=(k,m,s,P,x,y,z,g,l,c,dark)=>{const jar=hypot(x-JAR[0],z-JAR[1])<.024;for(const p of P){const q=turnY([p[0]-ROLL.a,0,p[2]-ROLL.b],-ROLL.y*D),h=p[1]+y,bad=jar?(hypot(p[0]-JAR[0],p[2]-JAR[1])>JARR-.001||h>TOP+JARH-.006):!onTable(p[0]+HERE[0],p[2]+HERE[2],-.02)?'edge':abs(q[0])<ROLL.w+.004&&abs(q[2])<ROLL.l+.004?'tray':hypot(p[0]+HERE[0]-REST.bong[0],p[2]+HERE[2]-REST.bong[2])<BONG.foot+.016?'bong':hypot(p[0]+HERE[0]-ASHTRAY[0],p[2]+HERE[2]-ASHTRAY[2])<.072?'ashtray':hypot(p[0]-JAR[0],p[2]-JAR[1])<JARR+.003?'at the jar':hypot(p[0]-PAPERS[0],p[2]-PAPERS[1])<.036?'papers':'';if(bad){console.log('bud in the way:',bad,k,x.toFixed(3),z.toFixed(3));return false;}}
 const o=m[1].map(q=>q*-HALF[k]*s);PUT.push({k,l,c,s:+s.toFixed(3),g:g.map(q=>Math.round(q)),p:[x+o[0],y+o[1],z+o[2]].map(q=>+q.toFixed(4)),y:+dark.toFixed(4)});for(const p of P)for(const a of [-1,0,1])for(const b of [-1,0,1]){const c=cell(p[0]+a*CELL_,p[2]+b*CELL_);TOPS.set(c,max(TOPS.get(c)??TOP,p[1]+y));}return true;};
const setDown=(k,x,z,s,yaw,tip,roll,l=0,c=0,ground=TOP)=>{const m=budTurn(yaw,tip,roll),P=spot(k,m,s,x,z);let y=-9,low=9;for(const p of P)y=max(y,(TOPS.get(cell(p[0],p[2]))??ground)-p[1]);y-=y>ground+.018?.007:.003;/* On a heap: sunk into it a little. */if(up(x,z)>.012)y=TOP+up(x,z)+.011*s;for(const p of P)low=min(low,p[1]+y);lay(k,m,s,P,x,y,z,[yaw,tip,roll],l,c,max(TOP,low));};
{let n=0;const S=.0215;for(const H of HEAPS)for(let j=-9;j<=9;j++)for(let i=-10;i<=10;i++){const x=H.x+(i+(j&1)*.5)*S+A(-.004,.004),z=H.z+j*S*.87+A(-.004,.004),r=inHeap(H,x,z);if(r>1.02&&(r>1.30||rnd()>.30))continue;
  const k=rnd()<.6?4:5,s=A(1.10,1.60)*(r>1.02?.75:1),g=[A(0,360),A(55,125),A(0,360)],m=budTurn(...g),P=spot(k,m,s,x,z),slack=.002;let low=9;for(const p of P)low=min(low,p[1]);const h=up(x,z),y=h>.012?TOP+h-slack+A(-.003,.004):TOP-low-.001;if(lay(k,m,s,P,x,y,z,g,1,floor(rnd()*4),h>.012?y-.020:TOP-.006))n++;}console.log('heap',n);}
[[0,-.232,.128,1.20,30,84,0],[1,-.262,.205,1.20,-60,82,40],[3,-.205,.212,1.15,40,10,0],[2,-.290,.150,.95,5,84,90],[0,-.243,.172,1.0,110,66,60],
 [1,-.330,-.020,1.10,-20,84,0],[0,-.310,.070,1.0,30,85,200],[3,-.300,-.095,.85,115,8,150],
 [0,.020,.345,1.30,50,80,20],[2,.085,.385,1.15,-30,78,0],[3,-.045,.330,1.15,10,12,0],[1,.060,.300,1.20,130,80,60],[2,-.010,.415,1.0,100,80,120],[0,.110,.330,1.0,-70,80,90],[3,.040,.265,1.0,60,20,0],[1,-.070,.400,1.0,20,82,200],
 [3,-.150,-.285,.95,70,10,0],[1,-.185,-.300,.85,-30,82,30],
 [2,.225,.215,1.0,-50,85,120],[1,.170,.135,.95,70,84,0],[3,.200,-.215,.95,10,5,0],[0,.165,.215,.9,20,85,60],[2,.130,-.250,.8,60,85,0]].forEach(a=>setDown(...a,a[3]<1.12?1:0));
for(let q=0;q<4;q++)for(let i=0;i<5;i++){const g=i*PI*.4+q*.63,r=i===4&&q%2?0:.0185,k=4+(i+q)%2,a=[A(0,360),i%2?A(20,40):A(75,100),A(0,360)],m=budTurn(...a),s=.92,x=JAR[0]+cos(g)*r,z=JAR[1]+sin(g)*r,y=TOP+.013+q*.0155+A(-.002,.002);lay(k,m,s,spot(k,m,s,x,z),x,y,z,a,q>1?1:2,(i+q)%4,y-.018);}

// ---- Light. Rays from every point, and from the table's top: how open it is, and how much of the lamp's light comes through.
const CELL=.012,groups=[0,1,2,3].map(()=>({cells:new Map(),tris:[]}));T.slice(0,SOLIDS).forEach(([a,b,c],n)=>{const [p,q,r]=[V[a].p,V[b].p,V[c].p],G=groups[V[a].part],i=G.tris.length;G.tris.push([p,sub(q,p),sub(r,p),V[a].kind===KIND.slab]);const lo=p.map((x,k)=>floor(min(x,q[k],r[k])/CELL)),hi=p.map((x,k)=>floor(max(x,q[k],r[k])/CELL));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=(x+512)+1024*((y+512)+1024*(z+512));let l=G.cells.get(k);if(!l)G.cells.set(k,l=[]);l.push(i);}});
const block=(G,t)=>{const [p,q,r]=t,i=G.tris.length;G.tris.push([p,sub(q,p),sub(r,p)]);const lo=p.map((x,k)=>floor(min(x,q[k],r[k])/CELL)),hi=p.map((x,k)=>floor(max(x,q[k],r[k])/CELL));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=(x+512)+1024*((y+512)+1024*(z+512));let l=G.cells.get(k);if(!l)G.cells.set(k,l=[]);l.push(i);}};
for(const q of PUT){const m=budTurn(...q.g),B=BUDS[q.k],P=B.pts.map(v=>[0,1,2].map(i=>(m[0][i]*v.p[0]+m[1][i]*v.p[1]+m[2][i]*v.p[2])*q.s+q.p[i]));for(const t of B.lists[1])block(groups[0],t.map(i=>P[i]));}
function hit(G,o,d,far){const at=o.map(x=>floor(x/CELL)),st=d.map(x=>x>0?1:-1),dt=d.map(x=>abs(CELL/(x||1e-9))),nx=o.map((x,k)=>((d[k]>0?at[k]+1:at[k])*CELL-x)/(d[k]||1e-9));let when=0;for(let g=0;g<120&&when<far;g++){const l=G.cells.get((at[0]+512)+1024*((at[1]+512)+1024*(at[2]+512)));if(l)for(const n of l){const [a,e,f]=G.tris[n],px=d[1]*f[2]-d[2]*f[1],py=d[2]*f[0]-d[0]*f[2],pz=d[0]*f[1]-d[1]*f[0],D=e[0]*px+e[1]*py+e[2]*pz;if(abs(D)<1e-14)continue;const tx=o[0]-a[0],ty=o[1]-a[1],tz=o[2]-a[2],u=(tx*px+ty*py+tz*pz)/D;if(u<0||u>1)continue;const qx=ty*e[2]-tz*e[1],qy=tz*e[0]-tx*e[2],qz=tx*e[1]-ty*e[0],v=(d[0]*qx+d[1]*qy+d[2]*qz)/D;if(v<0||u+v>1)continue;const t=(f[0]*qx+f[1]*qy+f[2]*qz)/D;if(t>.0003&&t<far)return t;}
  const k=nx[0]<nx[1]?(nx[0]<nx[2]?0:2):(nx[1]<nx[2]?1:2);when=nx[k];nx[k]+=dt[k];at[k]+=st[k];}return far;}
const ball_=Array.from({length:28},(_,i)=>{const y=1-(i+.5)/28,a=i*2.39996,r=Math.sqrt(1-y*y);return [cos(a)*r,y,sin(a)*r];}),frame=n=>{const s=unit(cross(abs(n[1])>.9?[1,0,0]:[0,1,0],n)),t=cross(n,s);return d=>[0,1,2].map(i=>s[i]*d[0]+n[i]*d[1]+t[i]*d[2]);};
const suns=[[0,0,0],[.09,0,0],[-.09,0,0],[0,.09,0],[0,-.09,0],[0,0,.09],[0,0,-.09]].map(d=>unit(add(SUN,d)));
const open=(G,p,n,reach)=>{const o=add(p,n,.0012),w=frame(n);let s=0,all=0;for(const d of ball_){const k=.35+d[1],t=hit(G,o,w(d),reach);s+=k*(t/reach);all+=k;}return s/all;},lamp=(G,p,n,m=suns)=>{if(dot(n,SUN)<-.25)return .5;const o=add(p,n,.0015);let s=0;for(const d of m)s+=hit(G,o,d,.5)>=.5?1:0;return s/m.length;};
const used=new Set(T.slice(0,SOLIDS).flat());let when=Date.now();for(const i of used){const v=V[i];if(v.kind===KIND.slab){v.ao=1;v.sun=1;continue;}const G=groups[v.part],low=v.part===0&&v.p[1]<TOP-.02;v.ao=clamp(open(G,v.p,v.n,low?.16:.045)**.85);v.sun=lamp(G,v.p,v.n);}
for(const B of BUDS){const G={cells:new Map(),tris:[]};for(const t of B.lists[0])block(G,t.map(i=>B.pts[i].p));for(const v of B.pts){v.ao=clamp(open(G,v.p,v.n,.014)**.8);v.sun=clamp(.25+v.ao);}}
const LW=460,LH=346,light=new Uint8Array(LW*LH);for(let j=0;j<LH;j++)for(let i=0;i<LW;i++){const p=[X0+(j+.5)/LH*WIDE.x,TOP+.0004,Z0+(i+.5)/LW*WIDE.z],o=open(groups[0],p,[0,1,0],.10),s=lamp(groups[0],p,[0,1,0]);light[j*LW+i]=Math.round(255*clamp(.10+.90*o**1.15*mix(.42,1,s)));}
console.log('light',Date.now()-when,'ms');
await paintStash({data:Buffer.from(light),w:LW,h:LH});

// ---- Coarser versions, by what a thing is, and the file.
const size=v=>v.glass?0:v.kind===KIND.slab||v.kind===KIND.side?.024:v.kind===KIND.bud?.0045:v.kind===KIND.shiny||v.kind===KIND.metal?.0042:v.part===PART.bong?.0060:v.kind===KIND.paper||v.kind===KIND.art?.0085:v.kind===KIND.food?.0060:v.kind===KIND.ash?.0065:.0062;
for(const v of V){v.b=[[v.part,1]];v.shade=v.sun;v.hang=v.wear*.3+(v.col||0)*4+v.kind*9;}
// Rows of points are thinned row by row (GRIDS); only what was sculpted goes through the tools for that.
const g=n=>T.slice(glass.find(x=>x[0]===n)[1],glass.find(x=>x[0]===n)[1]+glass.find(x=>x[0]===n)[2]).flat(),J=[...g('jarback'),...g('jar')],W=[...g('back'),...g('wall'),...g('flame')];
const rows=GRIDS.filter(q=>q.from<SOLIDS),row_=new Uint8Array(T.length);for(const q of rows)row_.fill(1,q.from,q.from+q.n);const rest=[],small=[];T.slice(0,SOLIDS).forEach((t,i)=>{if(!row_[i])(V[t[0]].of<1000?rest:small).push(t);});T.length=0;T.push(...rest);const names=PARTS.map(q=>q[0]+' '+q[2]).join(', ');PARTS.length=0;PARTS.push(['sculpted',0,rest.length]);
const also=(l,k,min_)=>{const at=l.ix.length;for(const q of rows)for(const t of q.at(k))l.ix.push(...t);for(const t of small)if(!min_||hypot(...sub(V[t[0]].p,V[t[1]].p))+hypot(...sub(V[t[0]].p,V[t[2]].p))>min_)l.ix.push(...t);l.parts.push(['rows',at,l.ix.length-at]);return l;};
const near=also(slimmer(.00045,v=>v.kind===KIND.slab||v.kind===KIND.side?[.0030,.02]:[v.kind===KIND.plain||v.kind===KIND.print||v.kind===KIND.metal||v.kind===KIND.shiny?.0016:v.kind===KIND.bud||v.kind===KIND.ash?.0006:.0010,.12]),1),far=also(slimmer(.0011,v=>[.0022,.05]),2),tiny=also(coarser(v=>size(v)*1.9),4,.006);order('near',near);order('far',far);order('tiny',tiny);
// The buds' kinds go behind the table's own points; their lists behind its lists.
// What has no ink line goes last in its list, so the pass that draws the line stops before it.
const inks=[],inkedFirst=ix=>{const a=[],b=[];for(let i=0;i<ix.length;i+=3){const t=ix.slice(i,i+3);(t.some(j=>(V[j].ink??1)>.004)?a:b).push(...t);}inks.push(a.length);return [...a,...b];};
// What nobody can see from any side above the table's top is left out: a triangle stays when from its middle or near a corner some way out is free. Of the nuggets, which are copies, a row of bits says which triangles stay.
const ways=Array.from({length:44},(_,i)=>{const y=.04+.95*(i+.5)/44,a=i*2.39996,r=Math.sqrt(1-y*y);return [cos(a)*r,y,sin(a)*r];});
const spots=t=>{const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3);return [c,...t.map(p=>add([0,0,0].map((_,k)=>p[k]*.85),c,.15))];};
const free=(G,t,both)=>{const n=unit(cross(sub(t[1],t[0]),sub(t[2],t[0])));if(!n.every(Number.isFinite))return false;for(const p of spots(t))for(const d of ways){const s=dot(n,d);if(s>.02||both&&s<-.02){if(hit(G,add(p,n,s>0?.0002:-.0002),d,.45)>=.45)return true;}}return false;};
const bare=ix=>{const G={cells:new Map(),tris:[]},P=i=>V[i].p,out=[];for(let i=0;i<ix.length;i+=3)if(V[ix[i]].part===0)block(G,[P(ix[i]),P(ix[i+1]),P(ix[i+2])]);
 for(let i=0;i<ix.length;i+=3){const t=ix.slice(i,i+3);if(V[t[0]].part===0&&t.every(j=>P(j)[1]>TOP+.0005)&&!free(G,t.map(P),true))continue;out.push(...t);}console.log('hidden, left out:',(ix.length-out.length)/3,'of',ix.length/3);return out;};
const bits=[];{const world=(q,l)=>{const m=budTurn(...q.g);return BUDS[q.k].lists[l].map(t=>t.map(i=>{const p=BUDS[q.k].pts[i].p;return [0,1,2].map(k=>(m[0][k]*p[0]+m[1][k]*p[1]+m[2][k]*p[2])*q.s+q.p[k]);}));};
 const G={cells:new Map(),tris:[]};for(let i=0;i<near.ix.length;i+=3)if(V[near.ix[i]].part===0)block(G,[0,1,2].map(k=>V[near.ix[i+k]].p));for(const q of PUT)for(const t of world(q,Math.max(q.l,1)))block(G,t);
 let kept=0,all=0,gone=0;for(let n=PUT.length-1;n>=0;n--){const q=PUT[n];if(q.k<4)continue;q.see=[...new Set([q.l,2])].map(l=>world(q,l).map(t=>free(G,t,false)?1:0));if(!q.see.some(s=>s.includes(1))){PUT.splice(n,1);gone++;}}
 for(const q of PUT)if(q.see){for(const s of q.see)bits.push(...s);kept+=q.see[0].filter(Boolean).length;all+=q.see[0].length;delete q.see;}console.log('nuggets: gone',gone,'triangles kept',kept,'of',all);}
while(bits.length%8)bits.push(0);const see=Buffer.from(Array.from({length:bits.length/8},(_,i)=>bits.slice(i*8,i*8+8).reduce((a,b,k)=>a|b<<k,0))).toString('base64');
const lists=[...[near.ix,far.ix,tiny.ix].map(bare).map(inkedFirst),[...J,...W],[...W,...J]];
{const keep=new Int32Array(V.length).fill(-1),order_=[];for(const l of lists)for(const i of l)if(keep[i]<0){keep[i]=order_.length;order_.push(i);}const own=order_.length,shapes=[];for(const B of BUDS){/* What the coarser versions need comes first, so a copy that is never drawn finely takes only that much. */const rank=new Map();for(const l of [2,1,0])for(const L of [B.lists,B.hairs])for(const t of L[l])for(const i of t)if(!rank.has(i))rank.set(i,rank.size);const upto=[0,1,2].map(l=>1+Math.max(-1,...[B.lists,B.hairs].flatMap(L=>L.slice(l).flat(2)).map(i=>rank.get(i))));B.pts=[...rank.keys()].map(i=>B.pts[i]);for(const L of [B.lists,B.hairs])for(let l=0;l<3;l++)L[l]=L[l].map(t=>t.map(i=>rank.get(i)));const s={i:order_.length,n:B.pts.length,upto,body:[],hair:[]};for(const v of B.pts){v.kind=KIND.bud;v.part=0;order_.push(V.length);V.push(v);}shapes.push(s);}const n=order_.length;if(n>65535)throw Error('too many points: '+n);const ix=lists.flat().map(i=>keep[i]);let o=0;const pairs=[];for(const l of lists){pairs.push(o,l.length);o+=l.length;}BUDS.forEach((B,k)=>{for(const [w,L] of [['body',B.lists],['hair',B.hairs]])for(const l of L){shapes[k][w].push([ix.length,l.length*3]);for(const t of l)for(const i of t)ix.push(shapes[k].i+i);}});const words=Buffer.from(JSON.stringify({shapes,put:PUT,inks,see})),heads=[n,ix.length,...pairs,words.length,own];while(heads.length<16)heads.push(0);
 const cols=[];const b=x=>Math.round(clamp(x)*255);const s16=(f)=>{const a=new Uint16Array(n);order_.forEach((i,k)=>{a[k]=Math.round(max(-32767,min(32767,f(V[i]))))&65535;});return a;},s8=f=>{const a=new Uint8Array(n);order_.forEach((i,k)=>{a[k]=f(V[i])&255;});return a;};
 const wide=[v=>v.p[0]*32000,v=>v.p[1]*32000,v=>v.p[2]*32000,v=>v.kind+32*v.part,v=>v.uv[0]*8000,v=>v.uv[1]*8000].map(s16),thin=[...[0,1,2].map(k=>v=>Math.round(clamp(v.n[k],-1,1)*127)),v=>Math.round((v.ink??1)*127),v=>b(v.ao??1),v=>b(v.sun??1),v=>v.col||0,v=>b(v.wear||0)].map(s8);
 const pack=(a,m)=>{const o=Buffer.alloc(a.length*2);let was=0;a.forEach((x,i)=>{const d=x-was&65535;was=x;o[i]=d&255;o[a.length+i]=d>>8;});return o;};
 const z=gzipSync(Buffer.concat([Buffer.from(new Uint32Array(heads).buffer),...wide.map(a=>pack(a)),...thin.map(a=>pack(a)),pack(new Uint16Array(ix)),words]),{level:9});writeFileSync(new URL('../../shared/book/room/stash.bin',import.meta.url),z);
 console.log('points',n,'triangles',lists.map(l=>l.length/3).join(' '),'kB',z.length>>10,'buds',PUT.length,BUDS.map(B=>[B.pts.length,...B.lists.map(l=>l.length),...B.hairs.map(l=>l.length)].join('/')).join(' '),'added near',PUT.reduce((a,q)=>a+BUDS[q.k].lists[q.l].length*2+BUDS[q.k].hairs[q.l].length,0));console.log(names);}
