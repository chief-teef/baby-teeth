// node scripts/room/couch.mjs : makes shared/book/room/couch.bin, the torn couch across from the DJ, after ../art/couch/torn-couch.webp.
// Every cloth is a grid that is really hung, pulled and dropped here (hang), so its folds fall as cloth does; where it is torn, each point carries how far
// it is from the tear and couch.js frays the edge per dot. Metres: x to the right as you look at it, y up, z towards you; the floor is 0, the wall z -.5.
import {LONGER} from '../../shared/book/room/couch-rig.js';
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';
import {hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,clamp,mix,step,add,sub,dot,cross,unit,lerp,rnd,A,noise,curve} from './sculpt.mjs';
export const KIND={cover:0,loose:1,fluff:2,slat:3,dark:4,leaf:5,thread:6,piping:7,wood:8};
const sheets=[];
// ---- Shapes the cloth lies on.
const TOP=.855,SEAM=.3,FRONT=.49,ARM=.845;
const dip=(x,z)=>.052*exp(-(((x+.36)/.34)**2)-((z-.12)/.3)**2)+.062*exp(-(((x-.38)/.36)**2)-((z-.1)/.3)**2);
const seatY=(x,z)=>{const e=max(0,z-.43)/.06;return .438-dip(x,z)+.012*step(.25,.42,z)-.06*(1-sqrt(max(0,1-min(1,e)**2)))+.006*noise(x*7,z*7,3);};
const backZ=(x,y)=>-.17-.085*clamp((y-.4)/.43)+.022*sin(PI*clamp((y-.4)/.44))-.012*noise(x*3,y*3,8);
const backW=y=>.74+.125*step(.70,.56,y);
const PROFILE=(()=>{const c=curve([[1.03,.29],[1.012,.37],[1.012,.45],[1.045,.505],[1.105,.535],[1.138,.59],[1.115,.65],[1.05,.678],[.97,.665],[.912,.61],[.88,.53],[.858,.45],[.842,.35],[.842,.29]],22),l=[0];for(let i=1;i<c.length;i++)l.push(l[i-1]+hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));const L=l[l.length-1];
 return {long:L,at(t){const s=clamp(t)*L;let i=1;while(i<l.length-1&&l[i]<s)i++;const k=(s-l[i-1])/(l[i]-l[i-1]);return [mix(c[i-1][0],c[i][0],k),mix(c[i-1][1],c[i][1],k)];}};})();
// A place in the photo's back, as metres: the tears are traced from there.
const P=(px,py)=>[(px-683)/520,TOP-(py-700)*.435/230],poly=a=>a.map(p=>P(...p));
const GAP=poly([[431,640],[436,760],[441,850],[482,902],[560,926],[628,944],[700,934],[788,916],[800,862],[822,806],[806,760],[804,640]]),HOLE=poly([[913,757],[940,744],[976,744],[968,815],[941,860],[917,836]]),EDGE=poly([[1066,640],[1064,715],[1046,765],[1060,835],[1036,925],[1034,1000],[1300,1000],[1300,640]]);
const ARMHOLE=[[-.6,.665],[-.6,.40],[-.12,.415],[-.05,.47],[-.075,.555],[-.03,.61],[-.10,.65],[-.2,.665]];
// How far a point is outside a shape; below zero inside.
const outside=(p,a)=>{let d=9,inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const [x0,y0]=a[j],[x1,y1]=a[i],ex=x1-x0,ey=y1-y0,t=clamp(((p[0]-x0)*ex+(p[1]-y0)*ey)/(ex*ex+ey*ey));d=min(d,hypot(p[0]-x0-ex*t,p[1]-y0-ey*t));if(y1>p[1]!==y0>p[1]&&p[0]<(x0-x1)*(p[1]-y1)/(y0-y1)+x1)inside=!inside;}return inside?-d:d;};
const rag=(x,y,k=.012)=>k*(noise(x*28,y*28,5)+.6*noise(x*70,y*70,9));
// ---- Cloth. nu, nv: points each way, a multiple of four and one more. at(u,v): where it starts. size: its real measures, slack included. tight(u,v,p): true
// where it is sewn on. solid(p): moves a point out of what it lies on. tear(u,v): metres to the nearest tear, below zero where the cloth is gone.
function hang({nu,nv,at,size,tight=()=>false,solid=p=>p,tear=()=>.1,kind,steps=260,pull=.00022,stiff=.25,out,tint=0,smooth=1,uv0=[0,0],rough=.004,own=0}){
 const N=nu*nv,p=[],q=[],free=new Uint8Array(N),t=new Float32Array(N),id=(i,j)=>i+nu*j;
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),a=at(u,v),k=id(i,j);t[k]=tear(u,v);free[k]=tight(u,v,a)?0:1;const r=free[k]?rough:0;p.push([a[0]+r*noise(u*31,v*31,1),a[1]+r*noise(u*31,v*31,2),a[2]+r*noise(u*31,v*31,3)]);q.push([...p[k]]);}
 const [W,H]=size,links=[],link=(i,j,a,b,k)=>{if(a<0||b<0||a>=nu||b>=nv)return;const m=id(i,j),n=id(a,b);if(t[m]<-.035||t[n]<-.035)return;links.push([m,n,hypot((a-i)*W/(nu-1),(b-j)*H/(nv-1)),k]);};
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){link(i,j,i+1,j,1);link(i,j,i,j+1,1);link(i,j,i+1,j+1,.5);link(i,j,i-1,j+1,.5);link(i,j,i+2,j,stiff);link(i,j,i,j+2,stiff);link(i,j,i+4,j,stiff*.4);link(i,j,i,j+4,stiff*.4);}
 for(let s=0;s<steps;s++){const drag=s<steps*.7?.985:.9;for(let k=0;k<N;k++)if(free[k]){const a=p[k],b=q[k];for(let x=0;x<3;x++){const now=a[x];a[x]+=(now-b[x])*drag-(x===1?pull:0);b[x]=now;}}
  // own: how far apart its layers stay where it lies double.
  if(own&&s%2){const cells=new Map();for(let k=0;k<N;k++){if(t[k]<-.035)continue;const c=p[k].map(n=>floor(n/own)),key=c[0]*73856093^c[1]*19349663^c[2]*83492791;let l=cells.get(key);if(!l)cells.set(key,l=[]);l.push(k);}
   for(let k=0;k<N;k++){if(t[k]<-.035)continue;const a=p[k],c=a.map(n=>floor(n/own));for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const l=cells.get((c[0]+x)*73856093^(c[1]+y)*19349663^(c[2]+z)*83492791);if(l)for(const m of l){if(m<=k||abs(m%nu-k%nu)<3&&abs(floor(m/nu)-floor(k/nu))<3)continue;const b=p[m],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e=hypot(...d)||1e-6;if(e<own){const g=(own-e)/e*.4;for(let w=0;w<3;w++){a[w]-=d[w]*g;b[w]+=d[w]*g;}}}}}}
  for(let r=0;r<10;r++){for(const [m,n,l,k] of links){const a=p[m],b=p[n],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=sqrt(x*x+y*y+z*z)||1e-6,w=free[m]+free[n];if(!w)continue;const g=(d-l)/d*k/w,c=free[m]*g,e=free[n]*g;a[0]+=x*c;a[1]+=y*c;a[2]+=z*c;b[0]-=x*e;b[1]-=y*e;b[2]-=z*e;}
   if(r%3===2)for(let k=0;k<N;k++)if(free[k]){const c=solid(p[k]);if(c!==p[k]){p[k][0]=c[0];p[k][1]=c[1];p[k][2]=c[2];for(let x=0;x<3;x++)q[k][x]+=(p[k][x]-q[k][x])*(own?.97:.4);}}}}
 for(let r=0;r<smooth;r++){const o=p.map(a=>[...a]);for(let j=1;j<nv-1;j++)for(let i=1;i<nu-1;i++){const k=id(i,j);if(!free[k])continue;for(let x=0;x<3;x++)p[k][x]=o[k][x]*.5+(o[k-1][x]+o[k+1][x]+o[k-nu][x]+o[k+nu][x])*.125;}}
 return sheet({nu,nv,p,t,kind,out,tint,uv:(i,j)=>[uv0[0]+i/(nu-1)*W,uv0[1]+j/(nv-1)*H]});}
// Any grid of points. out(p): the way its good side faces, roughly. each: how many points the coarser versions skip (1: never thinned, 0: only drawn up close).
function sheet({nu,nv,p,t=new Float32Array(nu*nv).fill(.1),kind,out,tint=0,uv=(i,j)=>[i/(nu-1),j/(nv-1)],thin=true,near=false}){const id=(i,j)=>i+nu*j,n=p.map((_,k)=>{const i=k%nu,j=floor(k/nu),g=unit(cross(sub(p[id(min(nu-1,i+1),j)],p[id(max(0,i-1),j)]),sub(p[id(i,min(nv-1,j+1))],p[id(i,max(0,j-1))])));return dot(g,out(p[k],i,j))<0?g.map(x=>-x):g;});
 const s={nu,nv,p,n,t,kind,tint:typeof tint==='function'?p.map((q,k)=>tint(q,k)):p.map(()=>tint),uv:p.map((_,k)=>uv(k%nu,floor(k/nu))),thin,near};sheets.push(s);return s;}
const grid=(nu,nv,at,o)=>{const p=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)p.push(at(i/(nu-1),j/(nv-1)));return sheet({nu,nv,p,...o});};
// A tube along points; r may change along it.
function tube(pts,r,kind,{around=6,tint=0,near=false,thin=false}={}){const m=pts.length,P=[],mid=[];let side=null;pts.forEach((a,i)=>{const d=unit(sub(pts[min(m-1,i+1)],pts[max(0,i-1)]));side=side?unit(add(side,d,-dot(side,d))):unit(cross(d,abs(d[1])>.9?[0,0,1]:[0,1,0]));const up=cross(d,side),R=typeof r==='function'?r(i/(m-1)):r;for(let k=0;k<=around;k++){const g=k/around*PI*2;P.push(add(add(a,side,cos(g)*R),up,sin(g)*R));mid.push(a);}});
 let l=[0];for(let i=1;i<m;i++)l.push(l[i-1]+hypot(...sub(pts[i],pts[i-1])));return sheet({nu:around+1,nv:m,p:P,kind,tint,near,thin,out:(q,i,j)=>sub(q,mid[i+(around+1)*j]),uv:(i,j)=>[i/around*.02,l[j]]});}
// A board: six flat sides, cut along its length so shade can lie on it.
function board([x,y,z],[a,b,c],kind,{tint=0,turn=0,cut=8,rough=.002}={}){const C=cos(turn),S=sin(turn),at=(X,Y,Z)=>[x+X*C-Y*S+rough*noise(X*20+x*9,Y*9,1),y+X*S+Y*C,z+Z+rough*noise(X*9+x*7,Y*8,4)];const long=b>=a;
 const side=(f,o,flip)=>grid(long?2:cut+1,long?cut+1:2,(u,v)=>f(u*2-1,v*2-1),{kind,tint,thin:false,out:()=>[o[0]*C-o[1]*S,o[0]*S+o[1]*C,o[2]],uv:(i,j)=>long?[x*3+i*a*2,j/cut*b*2+x]:[y*3+j*b*2,i/cut*a*2+y]});
 side((u,v)=>at(u*a,v*b,c),[0,0,1]);side((u,v)=>at(-a,v*b,u*c),[-1,0,0]);side((u,v)=>at(a,v*b,u*c),[1,0,0]);side((u,v)=>at(u*a,b,v*c),[0,1,0]);}
const say=n=>console.log(n,sheets.reduce((s,o)=>s+o.p.length,0));
// ---- The skirt round the foot: straight down from the seam, a little too long and too wide, so it slumps.
{const r=.045,X=1.03,B=-.485,path=[],put=(x,z,nx,nz)=>path.push([x,z,nx,nz]);for(let z=B;z<FRONT-r;z+=.02)put(-X,z,-1,0);for(let a=0;a<=8;a++){const g=a/8*PI/2;put(-X+r-cos(g)*r,FRONT-r+sin(g)*r,-cos(g),sin(g));}for(let x=-X+r+.02;x<X-r;x+=.02)put(x,FRONT,0,1);for(let a=0;a<=8;a++){const g=a/8*PI/2;put(X-r+sin(g)*r,FRONT-r+cos(g)*r,sin(g),cos(g));}for(let z=FRONT-r-.02;z>=B;z-=.02)put(X,z,1,0);
 const l=[0];for(let i=1;i<path.length;i++)l.push(l[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const L=l[l.length-1],on=u=>{const s=u*L;let i=1;while(i<l.length-1&&l[i]<s)i++;const k=clamp((s-l[i-1])/(l[i]-l[i-1]));return path[i].map((b,x)=>mix(path[i-1][x],b,k));};
 hang({nu:273,nv:21,kind:KIND.cover,size:[L*1.022,SEAM*1.035],pull:.0003,at:(u,v)=>{const [x,z,a,b]=on(u),o=.004+.03*v**1.5+.012*sin(PI*v)*(1+noise(u*14,v*2,6));return [x+a*o,SEAM-(SEAM-.012)*v,z+b*o];},
  tight:(u,v,p)=>v===0||v===1&&abs(p[0])>.98||u===0||u===1||v===1&&noise(u*40,0,2)>.1,solid:p=>{let q=p;const dx=X+.002-abs(p[0]),dz=FRONT+.002-p[2];if(dx>0&&dz>0)q=dx<dz?[p[0]<0?-X-.002:X+.002,p[1],p[2]]:[p[0],p[1],FRONT+.002];if(q[1]<.004)q=[q[0],.004,q[2]];return q;},out:p=>[p[0]*.6*(abs(p[0])>.99?3:0),0,1.4*step(.3,.46,p[2])]});}
say('skirt');
// ---- The seat: a tired cushion, rolled over in front down to the seam.
{const D=.72,R=.062,L=D+R*1.57+.07,at=(x,s)=>{if(s<D-.06)return [x,seatY(x,-.23+s),-.23+s];s-=D-.06;const l=.09;if(s<l*1.35){const g=s/(l*1.35)*PI/2;return [x,seatY(x,.43)-.066+.066*cos(g),.43+.066*sin(g)];}s-=l*1.35;return [x,seatY(x,.43)-.066-(seatY(x,.43)-.066-SEAM)*clamp(s/(L-D+.06-l*1.35)),.496];};
 hang({nu:125,nv:61,kind:KIND.cover,tint:.35,size:[1.72*1.03,L*1.02],uv0:[2,1],at:(u,v)=>at((u-.5)*1.72,v*L),tight:(u,v)=>v===0||v===1||u===0||u===1,solid:p=>{const y=p[2]>.496?-1:p[2]>.43?seatY(p[0],.43)-.066+sqrt(max(0,.066**2-(p[2]-.43)**2)):seatY(p[0],p[2]);if(p[1]<y&&p[2]<.488)return [p[0],y,p[2]];if(p[2]<.494&&p[1]<seatY(p[0],.43)-.05)return [p[0],p[1],.494];return p;},out:()=>[0,1,1]});}
say('seat');
// ---- The arms: a big roll each, sewn along the seam and in front, with the cloth slipping down inside.
const inArm=(p,s)=>{const x=abs(p[0]),a=x-1.045,b=p[1]-.592,r=hypot(a,b*1.05);let q=p;if(r<.088&&p[1]>.5){const k=.088/(r||1e-6);q=[s*(1.045+a*k),.592+b*k,p[2]];}else if(p[1]<=.52){const inner=mix(.842,.88,clamp((p[1]-.35)/.18));if(x>inner&&x<1.008)q=[s*(x-inner<1.008-x?inner:1.008),p[1],p[2]];}return q;};
for(const s of [-1,1]){const Z0=-.485,Z1=.468,L=PROFILE.long;
 hang({nu:65,nv:61,kind:KIND.cover,tint:.1,size:[(Z1-Z0)*1.03,L*1.035],uv0:[s*3,3],at:(u,v)=>{const [x,y]=PROFILE.at(v),z=mix(Z0,Z1,u),k=1+.03*sin(u*PI);return [s*(1.0+(x-1.0)*k),y+(y>.55?.012*(1-u):0),z];},tight:(u,v)=>v===0||v===1||u===0||u===1||abs(v-.5)<.01&&noise(u*20,0,s)>.2,solid:p=>inArm(p,s),
  tear:(u,v)=>{const [,y]=PROFILE.at(v),z=mix(Z0,Z1,u);if(v<.57)return .1;return s>0?outside([z,y],ARMHOLE)+rag(z,y):outside([z,y],[[-.33,.60],[-.2,.62],[-.13,.56],[-.17,.47],[-.33,.45]])+rag(z,y);},out:p=>unit([p[0]-s*.98,p[1]-.5,0])});
 // The flat front of the arm: the same roll, closed towards a line down its middle.
 const mid=t=>t<.5?[mix(.95,1.045,clamp(t*2.6)),mix(.30,.60,clamp(t*2.2))]:[mix(.95,1.045,clamp((1-t)*2.6)),mix(.30,.60,clamp((1-t)*2.2))];
 grid(61,9,(u,v)=>{const a=PROFILE.at(u),b=mid(u),w=v*.985,x=mix(a[0],b[0],w),y=max(SEAM-.005,mix(a[1],b[1],w));return [s*x,y,Z1+.018*(1-(1-v)**3)+.0045*noise(x*22+s,y*9,2)*min(1,v*4)+.003*noise(x*8,y*34,7)*min(1,v*4)];},{kind:KIND.cover,tint:.1,out:()=>[0,0,1],uv:(i,j)=>{const a=PROFILE.at(i/60),b=mid(i/60),w=j/8*.985;return [mix(a[0],b[0],w)+5,mix(a[1],b[1],w)];}});
 const edge=[];for(let i=0;i<=60;i++){const [x,y]=PROFILE.at(i/60);if(y>SEAM-.01)edge.push([s*x,y,Z1+.004+.002*noise(i*.4,s,1)]);}tube(edge,.0065,KIND.piping,{thin:true});
 // Inside of it, where it is torn open: old boards and dark.
 grid(9,7,(u,v)=>[s*mix(.955,.985,v),mix(.33,.65,v),mix(-.46,.05,u)],{kind:KIND.dark,thin:false,out:()=>[-s,0,0]});}
{const seam=[];for(let i=0;i<=120;i++){const x=mix(-1.032,1.032,i/120);seam.push([x,SEAM+.001+.003*noise(x*9,0,4),FRONT+.006+(abs(x)>.86?-.004:.004)]);}tube(seam,.006,KIND.piping,{thin:true});for(const s of [-1,1])tube([...Array(25)].map((_,i)=>[s*1.034,SEAM+.001,mix(-.48,FRONT,i/24)]),.006,KIND.piping);}
board([.93,.50,-.13],[.012,.17,.02],KIND.wood,{tint:.3,turn:.12});board([.925,.62,-.22],[.03,.012,.18],KIND.wood,{tint:.6,cut:4});board([-.93,.52,-.22],[.012,.13,.05],KIND.wood,{tint:.4});
say('arms');
// ---- The back's cover, torn open: sewn on at the top and tucked in at the seat, loose along the tears.
{const Y0=.40,Y1=TOP-.045,L1=Y1-Y0,R=.045,L=L1+R*1.57+.17,at=(x,s)=>{if(s<L1){const y=Y0+s;return [x,y,backZ(x,y)];}s-=L1;const z=backZ(x,Y1);if(s<R*1.57){const g=s/R;return [x,Y1+R*sin(g),z-R+R*cos(g)];}return [x,TOP+.004*noise(x*9,s*9,2),z-R-(s-R*1.57)];};
 const X=(u,v)=>(u*2-1)*backW(at(0,v*L)[1]),H=v=>v*L<L1?Y0+v*L:v*L<L1+R*1.57?Y1+R*sin((v*L-L1)/R):TOP+(v*L-L1-R*1.57);
 const tear=(u,v)=>{const p=[X(u,v),H(v)],y=min(p[1],TOP+.05);return min(outside([p[0],y],GAP),outside([p[0],y],HOLE)+.004,outside([p[0],y],EDGE))+rag(p[0],y,.009);};
 hang({nu:117,nv:49,kind:KIND.cover,size:[1.5*1.035,L*1.045],uv0:[0,6],at:(u,v)=>{const p=at(X(u,v),v*L);p[2]+=.012*sin(PI*min(1,v*L/L1))*(1+noise(u*12,v*3,3));return p;},tear,rough:.008,
  tight:(u,v)=>v===1||v*L>L1+R*1.2&&tear(u,v)>.02||v===0&&tear(u,v)>.015||u===0||(u===1),solid:p=>{let q=p;const y=clamp(p[1],.3,Y1),z=backZ(p[0],y),in_=outside([p[0],p[1]],GAP)<-.01||outside([p[0],p[1]],HOLE)<-.01||outside([p[0],p[1]],EDGE)<-.01;if(p[1]<TOP&&p[2]<z&&!in_&&p[2]>z-.1)q=[p[0],p[1],z];const f=seatY(p[0],max(-.23,q[2]))+.004;if(q[1]<f)q=[q[0],f,q[2]];return q;},pull:.00026,out:p=>[0,p[1]>.8?1:.2,1]});
 // A flap that slid out of the tear and trails over the seat to the right, as in the photo.
 hang({nu:53,nv:21,kind:KIND.cover,size:[.66,.26],uv0:[0,8],at:(u,v)=>[-.58+u*.56,.62-.16*u-v*.13*(1-.3*u),-.165+v*.15+.02*sin(u*9)],tight:(u,v)=>v===0&&u<.12,solid:p=>{let q=p;const z=backZ(p[0],clamp(p[1],.3,Y1))+.006;if(q[2]<z)q=[q[0],q[1],z];const f=seatY(q[0],q[2])+.006;if(q[1]<f)q=[q[0],f,q[2]];return q;},tear:(u,v)=>min(u*.66+.03,(1-u)*.66,v*.26+.01,(1-v)*.26)+rag(u*.6+3,v*.3,.012)-.004,rough:.03,pull:.0004,steps:340,out:()=>[0,1,1]});
 for(const s of [-1,1]){grid(9,13,(u,v)=>{const y=mix(.56,TOP-.004,v),f=backZ(s*.74,min(y,Y1))-(y>Y1?R*.5:0);return [s*(backW(y)+.004+.005*noise(u*4,v*5,s)-.012*max(0,v-.8)*5*.4),y,mix(-.49,f-.004,u)];},{kind:KIND.cover,out:()=>[s,0,0],uv:(i,j)=>[i*.025+7,j*.024]});
  const e=[];for(let i=0;i<=16;i++){const y=mix(.6,Y1,i/16);e.push([s*backW(y),y,backZ(s*.74,y)+.002]);}for(let i=1;i<=6;i++){const g=i/6*PI/2;e.push([s*.738,Y1+R*sin(g),backZ(.74,Y1)-R+R*cos(g)+.002]);}for(let i=1;i<=5;i++)e.push([s*.738,TOP,backZ(.74,Y1)-R-i*.036]);if(s<0)tube(e,.006,KIND.piping);else tube(e.slice(9),.006,KIND.piping);}}
say('back');
// ---- What the tears show: boards standing side by side in the couch's own colors, the frame around them, and the dark behind.
for(const [w,a,b] of [[.725,.60,.835],[.90,.34,.60]])grid(25,5,(u,v)=>[mix(-w,w,u),mix(a,b,v),-.45],{kind:KIND.dark,thin:false,out:()=>[0,0,1]});
{const hues=[.62,.1,.86,.35,.12,.62,.38,.1,.86,.12,.62,.35,.1,.86,.38,.12];let x=-.80;for(let i=0;x<.86;i++){const w=A(.036,.044);const low=abs(x+w)>.68;board([x+w,low?.50:.60,-.365+A(-.012,.008)],[w,low?.125:.225,.007],KIND.slat,{tint:hues[i%hues.length],turn:A(-.018,.018)});x+=w*2+A(.004,.016);}
 board([0,.808,-.335],[.73,.024,.018],KIND.wood,{tint:.5,cut:24});board([0,.405,-.33],[.86,.022,.018],KIND.wood,{tint:.4,cut:24});board([-.262,.61,-.338],[.026,.2,.013],KIND.wood,{tint:.8,turn:-.01});}
// ---- Stuffing. A torn blanket of it hangs from the rail and swings down to the left; the rest is lumps.
{const back=p=>{const f=seatY(p[0],max(-.23,p[2]))+.008;let q=p[2]<-.33&&p[1]<.84?[p[0],p[1],-.33]:p;if(q[1]<f)q=[q[0],f,q[2]];return q;};
 const sh=poly([[604,690],[812,690],[812,790],[770,800],[730,806],[690,800],[648,812],[640,870],[615,925],[560,925],[475,880],[500,862],[540,838],[566,790]]),X0=-.44,X1=.27,Y0=.40,Y1=TOP+.02,at=(u,v)=>[mix(X0,X1,u),mix(Y1,Y0,v)];
 hang({nu:57,nv:37,kind:KIND.fluff,size:[(X1-X0)*1.05,(Y1-Y0)*1.06],at:(u,v)=>{const [x,y]=at(u,v);return [x,min(y,TOP-.004),mix(-.300,-.235,step(.2,1,v))+(y>TOP-.01?-.02:0)+.015*noise(u*9,v*7,4)-(y>TOP-.004?.03:0)];},tight:(u,v)=>v<.09,solid:back,tear:(u,v)=>{const [x,y]=at(u,v);return .012-outside([x,y],sh)-.0+rag(x,y,.013);},rough:.02,out:()=>[0,.2,1],smooth:1});}
const lump=(c,r,seed,{n=17,m=13}={})=>grid(n,m,(u,v)=>{const g=u*PI*2,h=v*PI,d=[sin(h)*cos(g),cos(h),sin(h)*sin(g)],k=1+.42*noise(d[0]*1.5+seed,d[1]*1.5,d[2]*1.5)+.24*noise(d[0]*3.4+seed,d[1]*3.4,d[2]*3.4)+.12*noise(d[0]*8+seed,d[1]*8,d[2]*8);return [c[0]+d[0]*r[0]*k,c[1]+d[1]*r[1]*k,c[2]+d[2]*r[2]*k];},{kind:KIND.fluff,tint:.5,out:p=>sub(p,c),uv:(i,j)=>[i*.03+seed,j*.03]});
// Along the top of the tear, and down over the torn corner on the right.
grid(97,13,(u,v)=>{const x=mix(-.49,.25,u),g=v*PI*2,k=(.7+.5*noise(x*9,0,3)+.35*noise(x*26,g>PI?2*PI-g:g,5)+.2*noise(x*60,(g>PI?2*PI-g:g)*2,6))*min(1,8*u+.2,8*(1-u)+.2);return [x+.012*noise(x*30,v*3,2),TOP-.016+.010*noise(x*6,1,1)+sin(g)*.026*k,-.288+.012*noise(x*7,4,1)+cos(g)*.040*k];},{kind:KIND.fluff,tint:.5,out:p=>[0,p[1]-TOP+.016,p[2]+.288],uv:(i,j)=>[i*.0077,j*.014]});
grid(65,9,(u,v)=>{const x=mix(-.5,.26,u);return [x,TOP-.012+.010*noise(x*13,v*3,5)+.006*noise(x*40,v*9,2),mix(-.285,-.495,v)];},{kind:KIND.fluff,tint:.5,out:()=>[0,1,0],uv:(i,j)=>[i*.0119,j*.026+2]});
for(const [x,y,z,r] of [[.745,.80,-.27,.035],[.765,.755,-.26,.036],[.80,.715,-.26,.038],[.845,.69,-.25,.036],[.90,.685,-.24,.034],[.76,.68,-.25,.03],[.75,.60,-.24,.034],[.80,.47,-.17,.05],[.86,.50,-.12,.04],[.89,.60,-.16,.036],[.90,.55,-.08,.034],[-.86,.55,-.24,.055],[-.84,.50,-.2,.05],[-.88,.59,-.19,.04]])lump([x,y,z],[r*1.1,r,r*.95],x*31+y*7);
// ---- Rays: for the shade everything throws on everything, and to find what lies under a point.
const CELL=.05,LO=[-1.5,-.05,-.6],DIM=[61,24,28];let cells,tris;
function gather(){tris=[];cells=new Map();for(const s of sheets){if(s.kind===KIND.thread)continue;const g=s.thin&&s.nu>20?2:1,id=(i,j)=>i+s.nu*j;for(let j=0;j+g<s.nv;j+=g)for(let i=0;i+g<s.nu;i+=g){const q=[id(i,j),id(i+g,j),id(i+g,j+g),id(i,j+g)];for(const t of [[0,1,2],[0,2,3]]){const k=t.map(n=>q[n]);if((s.t[k[0]]+s.t[k[1]]+s.t[k[2]])<0)continue;const [a,b,c]=k.map(n=>s.p[n]),n=tris.length;tris.push([a,sub(b,a),sub(c,a)]);const l=[0,1,2].map(x=>floor((min(a[x],b[x],c[x])-LO[x])/CELL)),h=[0,1,2].map(x=>floor((max(a[x],b[x],c[x])-LO[x])/CELL));for(let z=l[2];z<=h[2];z++)for(let y=l[1];y<=h[1];y++)for(let x=l[0];x<=h[0];x++){const key=x+DIM[0]*(y+DIM[1]*z);let o=cells.get(key);if(!o)cells.set(key,o=[]);o.push(n);}}}}}
function hit(o,d,far){const at=o.map((n,x)=>floor((n-LO[x])/CELL)),st=d.map(n=>n>0?1:-1),dt=d.map(n=>abs(CELL/(n||1e-9))),nx=o.map((n,x)=>((d[x]>0?at[x]+1:at[x])*CELL+LO[x]-n)/(d[x]||1e-9));let best=far,when=0;for(let g=0;g<90;g++){if(at.some((n,x)=>n<0||n>=DIM[x]))break;const l=cells.get(at[0]+DIM[0]*(at[1]+DIM[1]*at[2]));if(l)for(const n of l){const [a,e,f]=tris[n],px=d[1]*f[2]-d[2]*f[1],py=d[2]*f[0]-d[0]*f[2],pz=d[0]*f[1]-d[1]*f[0],D=e[0]*px+e[1]*py+e[2]*pz;if(abs(D)<1e-12)continue;const tx=o[0]-a[0],ty=o[1]-a[1],tz=o[2]-a[2],u=(tx*px+ty*py+tz*pz)/D;if(u<0||u>1)continue;const qx=ty*e[2]-tz*e[1],qy=tz*e[0]-tx*e[2],qz=tx*e[1]-ty*e[0],v=(d[0]*qx+d[1]*qy+d[2]*qz)/D;if(v<0||u+v>1)continue;const t=(f[0]*qx+f[1]*qy+f[2]*qz)/D;if(t>.004&&t<best)best=t;}
  const x=nx[0]<nx[1]?nx[0]<nx[2]?0:2:nx[1]<nx[2]?1:2;when=nx[x];if(when>best)break;nx[x]+=dt[x];at[x]+=st[x];}return best;}
// Rays need everything that is there so far: the cloth lies on the seat as it really fell.
const HX=93,HZ=41;let lies=[];const lie=(x,z)=>{const a=clamp((x+.86)/1.72)*(HX-1),b=clamp((z+.2)/.63)*(HZ-1),i=min(HX-2,floor(a)),j=min(HZ-2,floor(b)),g=(i,j)=>lies[i+HX*j];return mix(mix(g(i,j),g(i+1,j),a-i),mix(g(i,j+1),g(i+1,j+1),a-i),b-j);};
// ---- The crumpled cloth someone left on the seat; its corner hangs over the front.
{gather();for(let j=0;j<HZ;j++)for(let i=0;i<HX;i++)lies.push(min(.47,.8-hit([mix(-.86,.86,i/(HX-1)),.8,mix(-.2,.43,j/(HZ-1))],[1e-6,-1,1e-6],.8)));
 const S=p=>{let q=p;const front=seatY(p[0],.43);if(p[2]<.518&&p[1]>front-.066){const y=p[2]>.43?front-.066+sqrt(max(0,.074**2-(p[2]-.43)**2)) :lie(p[0],p[2])+.009;if(p[1]<y)q=[p[0],y,p[2]];}else if(p[2]<.524&&p[1]<=front-.066)q=[p[0],p[1],.524];return q;};
 hang({nu:93,nv:53,kind:KIND.loose,size:[1.26,.72],uv0:[4,4],steps:330,pull:.0004,stiff:.3,smooth:3,own:.016,rough:.05,at:(u,v)=>[-.24+u*.86+.05*sin(v*5)+.02*sin(v*23+u*3),.50+.028*sin(u*30+v*7)+.022*sin(v*24-u*6)+.03*noise(u*6,v*6,2),.02+v*.46+.05*u+.02*sin(u*19)],solid:S,tear:(u,v)=>min(u*1.2,(1-u)*1.2,v*.68,(1-v)*.68)+rag(u*1.1+9,v*.7,.006)-.004,out:()=>[0,1,.6]});}
say('cloth');
gather();
const fall=(x,z)=>{const y=.8-hit([x,.8,z],[1e-6,-1,1e-6],.8);return y;};
// ---- Lumps of stuffing on the seat, and dry leaves blown in among them, thickest along the back.
for(const [px,z,r] of [[375,-.05,.032],[512,-.06,.034],[566,.0,.024],[745,-.1,.045],[782,-.02,.03],[850,.02,.022],[912,-.08,.034],[1000,-.05,.026],[1075,-.02,.04],[640,.08,.014],[455,.05,.012],[930,.22,.012]]){const x=(px-683)/520;lump([x,fall(x,z)+r*.45,z],[r*1.25,r*.72,r],px*.13);}
gather();
for(let i=0;i<430;i++){const x=A(-.8,.82),z=-.16+.52*rnd()**3,near=noise(x*4,z*4,7);if(near<-.25&&rnd()<.8)continue;const y=fall(x,z);if(y>.56||y<.3)continue;const n=unit([(fall(x-.012,z)-fall(x+.012,z))/.024+A(-.5,.5),1.3,(fall(x,z-.012)-fall(x,z+.012))/.024+A(-.5,.5)]);if(!n.every(Number.isFinite))continue;
 const g=rnd()*PI*2,a=unit(cross(n,[cos(g),.01,sin(g)])),b=cross(n,a),l=A(.011,.027),w=l*A(.32,.55),curl=A(-.5,.9)*l,twist=A(-.3,.3)*l;grid(3,5,(u,v)=>{const X=u*2-1,Y=v*2-1,half=w*max(.03,(1-abs(Y)**1.7))*(1-.18*Y),q=add(add([x,y+.004,z],a,Y*l),b,X*half);return add(q,n,curl*Y*Y*.6+abs(X)*half*.45+twist*X*Y+.002);},{kind:KIND.leaf,tint:rnd(),thin:false,near:i%3>0,out:()=>n,uv:(i,j)=>[i-1,j/2-1]});}
say('leaves');
// ---- Threads: one long one across the big tear as in the photo, and loose ends all along the tears.
{const T=(pts,r,near=false)=>tube(curve(pts,12),r,KIND.thread,{around:3,near});T([[-.47,.85,-.24],[-.41,.75,-.225],[-.36,.68,-.215],[-.28,.60,-.21]],.0014);T([[.235,.80,-.23],[.21,.70,-.2],[.225,.62,-.19],[.2,.55,-.18]],.0011);T([[-.28,.60,-.21],[-.31,.545,-.195],[-.27,.50,-.18]],.0011);
 for(const s of sheets.slice())if((s.kind===KIND.cover||s.kind===KIND.loose||s.kind===KIND.fluff)&&s.nv>20){const at=[];for(let k=0;k<s.p.length-s.nu-1;k++){const i=k%s.nu;if(i&&i<s.nu-1&&s.t[k]>0&&(s.t[k+1]<=0||s.t[k-1]<=0||s.t[k+s.nu]<=0||s.t[k-s.nu]<=0))at.push(k);}const every=s.kind===KIND.fluff?3:4;for(let i=0;i<at.length;i+=1+floor(rnd()*every*2)){const k=at[i],a=s.p[k];let d=[0,0,0];for(const m of [k+1,k-1,k+s.nu,k-s.nu])if(s.t[m]<s.t[k])d=add(d,sub(s.p[m]??a,a));d=unit(add(unit(d),[A(-.7,.7),A(-.6,.3),A(-.1,.8)]));const l=A(.012,.05)*(rnd()<.12?2:1),b=add(a,d,l*.4),c=add(add(a,d,l*.75),[A(-.3,.3),-.35,A(-.1,.3)],l),e=add(c,[A(-.4,.4),-.6,A(-.1,.2)],l*.6);tube(curve([a,b,c,e],2),.00075,KIND.thread,{around:3,near:true,tint:s.kind===KIND.cover?0:s.kind===KIND.loose?.5:1});}}}
say('threads');
// ---- Longer, so Bung Bung fits between two people: everything past the hollows moves out by LONGER and the middle is drawn out, its weave with it so the
// threads stay as fine. Leaves, lumps and threads move whole. Everything above is still in the measures of the short couch.
{const far=x=>{const t=min(1,abs(x)/.42);return Math.sign(x)*LONGER*(1.5*t-.5*t**3);},slope=x=>{const t=abs(x)/.42;return t<1?1+LONGER/.42*1.5*(1-t*t):1;};
 for(const s of sheets){const whole=s.kind===KIND.leaf||s.kind===KIND.thread||s.kind===KIND.fluff&&s.nu===17,c=whole?far(s.p.reduce((a,p)=>a+p[0],0)/s.p.length):0;
  s.p=s.p.map((p,k)=>{if(whole)return [p[0]+c,p[1],p[2]];const d=far(p[0]);if(s.nu>20&&s.kind!==KIND.piping)s.uv[k]=[s.uv[k][0]+d,s.uv[k][1]];const n=s.n[k];s.n[k]=unit([n[0]/slope(p[0]),n[1],n[2]]);return [p[0]+d,p[1],p[2]];});}}
gather();
// ---- Shade. ao: how much of the sky and the room a point sees; sun: how much of the light from over the back (SUN in shaders.js, seen from here) reaches it.
const SUN=unit([.42,.7,-.6]),RAYS=56,dirs=[...Array(RAYS)].map((_,i)=>{const z=sqrt((i+.5)/RAYS),g=i*2.39996,r=sqrt(1-z*z);return [cos(g)*r,sin(g)*r,z];});
for(const s of sheets){s.ao=[];s.sun=[];s.p.forEach((p,k)=>{if(s.t[k]<-.05){s.ao.push(1);s.sun.push(1);return;}const n=s.n[k],a=unit(cross(n,abs(n[1])>.9?[1,0,0]:[0,1,0])),b=cross(n,a),o=add(p,n,.004);let open=0,all=0;
  if(s.kind===KIND.thread){s.ao.push(.85);s.sun.push(.6);return;}
  for(const d of dirs){const w=add(add(add([0,0,0],a,d[0]),b,d[1]),n,d[2]),h=hit(o,w,.7),ground=w[1]<0?-o[1]/w[1]:9;let v=h>=.7?1:(h/.7)**.8*.75;if(ground<h)v=mix(.35,.8,clamp(ground/.6));open+=v;all++;}
  s.ao.push(open/all);let lit=0;for(let i=0;i<8;i++)lit+=hit(o,unit(add(SUN,[A(-.16,.16),A(-.16,.16),A(-.16,.16)])),1.4)>=1.4;s.sun.push(lit/8);});
 if(s.nv>20&&s.nu>20)for(const key of ['ao','sun']){const o=[...s[key]];for(let j=1;j<s.nv-1;j++)for(let i=1;i<s.nu-1;i++){const k=i+s.nu*j;s[key][k]=o[k]*.5+(o[k-1]+o[k+1]+o[k-s.nu]+o[k+s.nu])*.125;}}}
// ---- Written like bunny.bin: a line of numbers per kind of number, each as the step from the one before, low bytes first. Three versions: every point, every second, every fourth.
const V=[],lists=[[],[],[]];
for(const s of sheets){const base=V.length,used=s.p.map((_,k)=>{const i=k%s.nu,j=floor(k/s.nu);for(let b=max(0,j-4);b<=min(s.nv-1,j+4);b++)for(let a=max(0,i-4);a<=min(s.nu-1,i+4);a++)if(s.t[a+s.nu*b]>-.03)return true;return false;}),of=[];s.p.forEach((p,k)=>{if(!used[k]){of.push(-1);return;}of.push(V.length);V.push([...p.map(n=>n*8000),s.kind,...s.n[k].map(n=>n*127),clamp(s.t[k],-.1,.1)*1270,s.ao[k]*255,s.sun[k]*255,s.tint[k]*255,0,...s.uv[k].map(n=>n*2500)]);});
 [1,2,4].forEach((g,l)=>{if(l&&(s.near||s.kind===KIND.thread&&l>1||s.kind===KIND.leaf&&l>1))return;const steps=(n,g)=>{const o=[];for(let i=0;i<n-1;i+=g)o.push(i);o.push(n-1);return o;},G=s.thin?g:1,I=steps(s.nu,G),J=steps(s.nv,G);for(let j=0;j<J.length-1;j++)for(let i=0;i<I.length-1;i++){const q=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>I[i+a]+s.nu*J[j+b]);if(q.every(k=>s.t[k]<-.03)||q.some(k=>of[k]<0))continue;const L=(a,b)=>hypot(...sub(s.p[q[a]],s.p[q[b]]));for(const t of L(0,2)<=L(1,3)?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]])lists[l].push(...t.map(n=>of[q[n]]));}});}
if(V.length>65535)throw Error('Too many points: '+V.length);
const ix=lists.flat(),cols=[...V[0].keys()].map(c=>V.map(v=>Math.round(v[c])&65535)),starts=[];let o=0;for(const l of lists){starts.push(o,l.length);o+=l.length;}cols.push(ix);
const top=[V.length,ix.length,...starts],raw=cols.flatMap(a=>{let was=0;const lo=Buffer.alloc(a.length),hi=Buffer.alloc(a.length);a.forEach((x,i)=>{const d=x-was&65535;was=x;lo[i]=d&255;hi[i]=d>>8;});return [lo,hi];}),head=Buffer.alloc(32);top.forEach((x,i)=>head.writeUInt32LE(x,i*4));
const file=gzipSync(Buffer.concat([head,...raw]),{level:9});writeFileSync(new URL('../../shared/book/room/couch.bin',import.meta.url),file);
console.log(V.length,'points; triangles',lists.map(l=>l.length/3).join(', '),'; kB',file.length>>10);
