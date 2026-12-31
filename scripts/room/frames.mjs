// node scripts/room/frames.mjs [preview.png] : carves shared/book/room/frame.webp, the gold frames' ornament.
// Everything is carved as heights on a strip that runs along a frame's side: t along it, w from the outermost leaf tips inwards to the picture (metres).
// Four pieces lie behind one another in it (PIECES in frame-parts.js): a corner, one stretch that repeats, the middle of the top and bottom, the middle of the sides.
// frames.js puts them together to a frame of any size. A corner is mirrored over its diagonal, a middle over its middle, so half of each is enough.
// The picture is grey, four parts under one another: how it leans along t, along w, its height, and how open to the light it is.
import sharp from 'sharp';
import {PIECES,BAND,EDGE,RAIL,DEEP,PX,PAD,WIDE,ROW,STEP} from '../../shared/book/room/frame-parts.js';
import {hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,clamp,mix,step,noise} from './sculpt.mjs';
const FINE=2,M=FINE/PX,TAU=PI*2;
// ---- A sheet to carve on: heights over a piece, with room around it so that nothing is cut off at its ends.
const sheet=(x0,x1,y0,y1)=>{const w=Math.round((x1-x0)*M),h=Math.round((y1-y0)*M);return {x0,y0,w,h,d:new Float32Array(w*h)};};
const each=(s,f)=>{for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++)s.d[j*s.w+i]=f(s.x0+(i+.5)/M,s.y0+(j+.5)/M,s.d[j*s.w+i]);};
// Rounds the seam between two shapes a little, the way gesso fills it.
const join=(a,b,k)=>{if(k<=1e-6)return max(a,b);const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
// A curve through points, as many small steps.
function curve(p,n=60){const o=[];for(let i=0;i<=n;i++){const t=i/n*(p.length-1),k=min(p.length-2,floor(t)),u=t-k,a=p[max(0,k-1)],b=p[k],c=p[k+1],d=p[min(p.length-1,k+2)];o.push(b.map((_,m)=>.5*(2*b[m]+(c[m]-a[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(3*b[m]-a[m]-3*c[m]+d[m])*u*u*u)));}return o;}
// A rounded ridge along a curve. r: half its width along the way (0 to 1). lift: how high its foot is. tall: how round. groove: how deep a channel runs along it.
function ridge(s,line,r,{lift=()=>0,tall=.9,groove=0,soft=.0012}={}){const n=line.length-1,R=[],L=[];let big=0;for(let i=0;i<=n;i++){R.push(max(1e-4,r(i/n)));L.push(lift(i/n));big=max(big,R[i]);}
 let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const [x,y] of line){a=min(a,x);b=max(b,x);c=min(c,y);e=max(e,y);}
 const I0=max(0,floor((a-big-s.x0)*M)),I1=min(s.w-1,Math.ceil((b+big-s.x0)*M)),J0=max(0,floor((c-big-s.y0)*M)),J1=min(s.h-1,Math.ceil((e+big-s.y0)*M));
 for(let j=J0;j<=J1;j++)for(let i=I0;i<=I1;i++){const x=s.x0+(i+.5)/M,y=s.y0+(j+.5)/M;let best=9,at=0,far=0;
  for(let k=0;k<n;k++){const [px,py]=line[k],dx=line[k+1][0]-px,dy=line[k+1][1]-py,t=clamp(((x-px)*dx+(y-py)*dy)/(dx*dx+dy*dy||1e-12)),d=hypot(x-px-dx*t,y-py-dy*t),rr=mix(R[k],R[k+1],t),q=d/rr;if(q<best){best=q;at=k+t;far=rr;}}
  if(best>=1)continue;const k=min(n-1,floor(at)),h=mix(L[k],L[k+1],at-k)+far*tall*(sqrt(1-best*best)-groove*exp(-((best/.42)**2))),o=j*s.w+i;s.d[o]=join(s.d[o],h,soft);}}
const knob=(s,x,y,r,lift,tall=1)=>ridge(s,[[x,y],[x+1e-5,y]],()=>r,{lift:()=>lift,tall});
const spiral=(x,y,r,from,turns,tight=.16)=>{const o=[],n=Math.round(abs(turns)*30);for(let i=0;i<=n;i++){const k=i/n,a=from+turns*TAU*k,q=r*(1-k*(1-tight));o.push([x+cos(a)*q,y+sin(a)*q]);}return o;};
// An acanthus leaf along a spine: on both sides lobes that fan into fingers and bend towards the tip, each with its own ridge, and a stem over them.
// wide: how far the lobes reach. lift: the ground under it, over its length. side: 0 both, 1 or -1 only one. curl: how much the tips stand up.
function leaf(s,spine,{wide,lobes=6,lift,side=0,curl=.006,stem=.0032,fingers=3,from=.04}){const n=spine.length-1,at=k=>{const t=clamp(k)*n,i=min(n-1,floor(t)),u=t-i,p=spine[i],q=spine[i+1],l=hypot(q[0]-p[0],q[1]-p[1])||1;return {p:[mix(p[0],q[0],u),mix(p[1],q[1],u)],a:Math.atan2((q[1]-p[1])/l,(q[0]-p[0])/l)};};
 const size=k=>wide*sin(PI*clamp(.2+.66*k))**.7;
 for(let i=lobes;i--;)for(const g of side?[side]:[-1,1]){const k=from+(1-from-.1)*i/lobes,{p,a}=at(k),l=size(k)*(1+.06*noise(i*3.1,g*2,1)),hi=lift(k);
  for(let f=0;f<fingers;f++){const m=fingers>1?f/(fingers-1)*2-1:0,long=l*(1-.24*abs(m)-.06*m),open=a+g*(1.02-m*.4),pts=[];let x=p[0],y=p[1],b=open;for(let q=0;q<=10;q++){pts.push([x,y]);x+=cos(b)*long/10;y+=sin(b)*long/10;b-=g*(.075-.03*m);}
   ridge(s,pts,t=>l*(.07+.165*sin(PI*min(1,.1+t*.74))**.9),{lift:t=>hi+.0025*(1-abs(m))+curl*t*t-.002*(1-t),tall:.62,groove:.16});}}
 // The tip bends over on itself.
 {const {p,a}=at(.93),l=size(1)*1.05;for(const m of [-1,1,0]){const pts=[];let x=p[0],y=p[1],b=a+m*.5;for(let q=0;q<=8;q++){pts.push([x,y]);x+=cos(b)*l/8;y+=sin(b)*l/8;b-=m*.1;}ridge(s,pts,t=>l*(.13+.17*sin(PI*min(1,.15+t*.72))),{lift:t=>lift(1)+.003+curl*1.5*t,tall:.7,groove:.12});}}
 ridge(s,spine,t=>stem*(1.15-.95*t),{lift:t=>lift(t)+.0045+.001*t,tall:1.1,groove:.25});}
// A scallop shell: ribs out of one point, wider and higher outwards, with a scalloped rim.
function shell(s,x,y,face,r,{ribs=9,open=2.3,lift=.05,rise=.02}={}){for(let i=0;i<ribs;i++){const m=ribs>1?i/(ribs-1)*2-1:0,a=face+m*open/2,l=r*(1-.17*m*m),o=[];for(let q=0;q<=14;q++){const k=.12+.88*q/14;o.push([x+cos(a-m*.12*(1-k))*l*k,y+sin(a-m*.12*(1-k))*l*k]);}
  const w=r*open/ribs*.56;ridge(s,o,t=>w*(.2+.8*t),{lift:t=>lift+rise*sin(t*PI*.62)-.006*m*m,tall:.8,groove:.1,soft:.0008});if(i<ribs-1){const b=a+open/(ribs-1)/2,L=l*.93,z=[];for(let q=0;q<=14;q++){const k=.3+.7*q/14;z.push([x+cos(b)*L*k,y+sin(b)*L*k]);}ridge(s,z,t=>w*(.08+.26*t),{lift:t=>lift+rise*sin((.2+.8*t)*PI*.62)+w*.42*(.3+.7*t)-.006*m*m,tall:.9,soft:.0006});}}}
// ---- The moulding itself, from the outer edge to the picture. v: how far in from the back edge.
const smooth=(a,b,x)=>step(a,b,x),bump=(x,m,r)=>{const q=(x-m)/r;return abs(q)<1?sqrt(1-q*q):0;};
const wave=(t,p)=>((t/p)%1+1)%1;
function rail(t,w){const v=min(w-EDGE,RAIL);if(v<0)return 0;let h=0;
 h=mix(.021,.030,smooth(.004,.012,v))+.004*bump(v,.008,.007);
 // Eggs between darts, on a quarter round.
 if(v>.015){h=mix(.030,.052,sin(clamp((v-.015)/.027)*PI/2));}
 if(v>.015&&v<.043){const e=(wave(t,STEP)-.5)*STEP,q=(v-.0285)/.0125,egg=1-(e/(.0098*(1+.16*q)))**2-q*q,ring=1-abs(sqrt((e/(.0098*(1+.16*q)))**2+q*q)-1.32)/.2,dart=1-abs(abs(e)-STEP/2)/(.0026*(1.1-.5*q));
  h-=.0045*smooth(1.1,.7,abs(q));if(egg>0)h+=.0095*sqrt(egg);else if(ring>0&&abs(q)<1.15)h+=.0042*sqrt(ring);else if(dart>0&&abs(q)<1)h+=.005*sqrt(dart);}
 if(v>=.043)h=.0525+.002*bump(v,.047,.004);
 // The high round, bound with laurel: three leaves side by side, over and over, with berries between.
 if(v>.052&&v<.112){const m=.082,r=.031,q=(v-m)/r,up=q*q<1?sqrt(1-q*q):0;h=max(.050,.050+.021*up);if(abs(q)<.97){let add=0;const a=Math.asin(clamp(q,-1,1))*r;
   for(let n=-1;n<=2;n++)for(const [o,y,tilt,l,b] of [[0,0,0,.0245,.0088],[.5,-.0165,-.26,.022,.0076],[.5,.0165,.26,.022,.0076],[.98,-.031,-.2,.02,.0065],[.98,.031,.2,.02,.0065]]){const c=(floor(t/STEP)+n+o-.5)*STEP,x=t-c,yy=a-y-tilt*x*.6,k=x/l;if(k<-.35||k>1)continue;const half=b*sin(PI*clamp((k+.35)/1.35)**.8),e=abs(yy)/max(half,1e-5);if(e<1)add=max(add,(.0062*sqrt(1-e*e)+.0024*k)*(1-.22*exp(-((yy/.0009)**2)))+.0004);}
   for(let n=-1;n<=1;n++)for(const y of [-.0085,.0085]){const x=t-(floor(t/STEP)+n+.42)*STEP,d=hypot(x,a-y)/.0031;if(d<1)add=max(add,.0068*sqrt(1-d*d));}
   h+=add*smooth(1,.8,abs(q));}}
 if(v>=.112)h=.051+.002*bump(v,.1155,.0035);
 // The hollow: a net of crossed lines with a small flower in every mesh, as on old French frames.
 if(v>.119&&v<.163){const k=(v-.119)/.044;h=mix(.050,.0265,sin(k*PI/2))-.006*sin(k*PI);const g=STEP/2,a=wave(t+v,g)-.5,b=wave(t-v,g)-.5,line=max(1-abs(abs(a)-.5)/.085,1-abs(abs(b)-.5)/.085),in_=smooth(0,.14,k)*smooth(1,.86,k);if(line>0)h+=.0019*sqrt(line)*in_;
  const x=a*g,y=b*g,X=(x+y)/2*1.41,Y=(x-y)/2*1.41,rr=hypot(X,Y),pet=.0032*(.72+.28*cos(4*Math.atan2(Y,X)));if(rr<pet)h+=.0022*sqrt(1-(rr/pet)**2)*in_;if(rr<.001)h+=.0006*in_;}
 if(v>=.163)h=.0265;
 // Pearls, then a leaf-tongued lip down to the picture.
 if(v>.165&&v<.181){const x=(wave(t,STEP/4)-.5)*STEP/4,d=hypot(x,v-.173)/.0041;h=.0235;if(d<1)h+=.0082*sqrt(1-d*d);else{const c=1-abs(v-.173)/.0013;if(c>0)h+=.0025*sqrt(c);}}
 if(v>=.181)h=.0275;
 if(v>.1845){const k=(v-.1845)/(RAIL-.1845);h=mix(.0265,.0125,k*k*(3-2*k));const x=(wave(t,STEP/2)-.5)*2,edge=.92*sqrt(max(0,1-(k*.93)**2.4)),e=abs(x)/max(edge,1e-4);if(e<1)h+=.0022*sqrt(1-e*e)*(1-.4*exp(-((x/.12)**2)))*smooth(0,.12,k);}
 return h;}
// ---- The corner: a shell on the diagonal that looks out over the edge, scrolls along both sides, and long leaves that run along the rails.
function corner(){const s=sheet(-.02,.46,-.02,.46),E=EDGE;each(s,(x,y)=>rail(max(x,y),min(x,y)));
 const both=f=>{f((x,y)=>[x,y]);f((x,y)=>[y,x]);},c=E+.052;
 // A smooth swelling carries it all, so nothing floats.
 each(s,(x,y,h)=>{const d=hypot(x-c-.02,y-c-.02),inside=min(x,y)>E-.03;return inside&&d<.118?join(h,.071*sqrt(1-(d/.118)**2),min(.012,h)):h;});
 both(m=>{const L=(p,n)=>curve(p.map(q=>m(...q)),n),flip=m(1,0)[0]?1:-1;
  leaf(s,L([[c+.045,c+.022],[c+.105,E+.066],[c+.165,E+.084],[c+.262,E+.081]]),{wide:.045,lobes:7,lift:t=>.066+.013*sin(t*PI*.8)-.004*t,curl:.007});
  leaf(s,L([[c+.052,c+.075],[c+.085,E+.134],[c+.13,E+.150],[c+.198,E+.142]]),{wide:.029,lobes:5,lift:t=>.055-.012*t,curl:.007});
  // The scroll that rides on the outer edge, rolled up at both ends.
  const arc=spiral(E+.168,E-.001,.0265,-PI/2+.35,1.35,.3);
  ridge(s,L([[E+.03,E+.006],[E+.062,E-.02],[E+.10,E-.035],[E+.145,E-.032],...arc],260),t=>.0098-.0052*t,{lift:t=>.032+.012*sin(PI*min(1,t*1.15)),tall:1.05,groove:.3});knob(s,...m(E+.168,E-.001),.0068,.045,1.1);
  leaf(s,L([[E+.172,E-.012],[E+.205,E-.024],[E+.245,E-.016],[E+.275,E+.008]]),{wide:.022,lobes:5,lift:t=>.030-.004*t,curl:.005,stem:.0024});
  leaf(s,L([[E+.10,E-.034],[E+.09,E-.052],[E+.108,E-.066]]),{wide:.016,lobes:3,lift:()=>.028,curl:.004,stem:.0022});
  for(let i=0;i<5;i++)knob(s,...m(c+.083+i*.0165,E+.047-i*.0014),.0058-i*.0006,.066-i*.001);void flip;});
 shell(s,c+.012,c+.012,-PI*.75,.118,{ribs:11,open:2.5,lift:.056,rise:.024});
 for(const [a,b] of [[1,-1],[-1,1]])ridge(s,curve([[c+.012+a*.004,c+.012+b*.004],[c+.012+a*.03,c+.012+b*.03],...spiral(c+.034+a*.044,c+.034+b*.044,.02,a>0?PI*1.05:PI*1.45,a*1.3,.3)],200),t=>.0088-.004*t,{lift:()=>.074,tall:1.05,groove:.3});
 knob(s,c+.014,c+.014,.0165,.078,.85);knob(s,c+.014,c+.014,.0075,.088,1);
 leaf(s,curve([[c+.03,c+.03],[c+.066,c+.066],[c+.108,c+.108]],30),{wide:.032,lobes:5,lift:t=>.062-.022*t,curl:.007});
 return s;}
// ---- A middle, seen from the middle outwards (t 0): its shell stands over the edge, with leaves and scrolls to the side. big: the one at the top.
function middle(long,big){const s=sheet(-long-.03,long+.03,-.02,BAND+.02),E=EDGE;each(s,(x,y)=>rail(long-abs(x),y));const k=big?1:.78,Y=E+(big?.062:.066),q=big?1:.8;
 each(s,(x,y,h)=>{const u=1-(x/(.145*q))**2-((y-Y-.012)/.088)**2;return y>E-.03&&u>0?join(h,.070*sqrt(u),min(.012,h)):h;});
 for(const g of [-1,1]){const L=(p,n)=>curve(p.map(([x,y])=>[g*x*q,E+(y-(1-k)*.0)*1]),n);
  leaf(s,L([[.03,.074],[.09,.066],[.15,.078],[big?.232:.216,.083]]),{wide:.043*k,lobes:7,lift:t=>.067+.010*sin(t*PI*.8)-.004*t,curl:.007});
  leaf(s,L([[.026,.108],[.07,.142],[.115,.150],[.175,.139]]),{wide:.028*k,lobes:5,lift:t=>.054-.012*t,curl:.006});
  ridge(s,L([[.036,.012],[.066,-.018],[.10,-.034],[.14,-.0285],...spiral(.158,0,.0255,-PI/2+.35,1.35,.3)],260),t=>.0096-.005*t,{lift:t=>.033+.012*sin(PI*min(1,t*1.15)),tall:1.05,groove:.3});knob(s,g*.158*q,E,.0064,.045,1.1);
  leaf(s,L([[.166,-.01],[.194,-.02],[.226,-.012],[.25,.008]]),{wide:.02*k,lobes:5,lift:t=>.030-.004*t,curl:.005,stem:.0024});
  if(big)leaf(s,L([[.098,-.032],[.085,-.050],[.10,-.066]]),{wide:.017,lobes:3,lift:()=>.028,curl:.004,stem:.0022});
  ridge(s,L([[.006,.075],[.024,.088],...spiral(.05,.072,.0195,PI*.8,-1.3,.3)],200),t=>.0088-.004*t,{lift:()=>.072,tall:1.05,groove:.3});}
 shell(s,0,Y+.008,-PI/2,big?.138:.112,{ribs:big?13:11,open:2.5,lift:.055,rise:.025});
 knob(s,0,Y+.012,.0165,.078,.85);knob(s,0,Y+.012,.0075,.088,1);
 leaf(s,curve([[0,Y+.03],[0,Y+.06],[0,Y+.094]],30),{wide:.032*k,lobes:5,lift:t=>.060-.022*t,curl:.007});
 return s;}
// ---- From heights to the picture.
function blur(d,w,h,r){r=max(1,Math.round(r));let a=d;for(let pass=0;pass<2;pass++){const b=new Float32Array(w*h),c=new Float32Array(w*h),n=2*r+1;for(let j=0;j<h;j++){let q=0;const at=i=>a[j*w+clamp(i,0,w-1)];for(let i=-r;i<=r;i++)q+=at(i);for(let i=0;i<w;i++){b[j*w+i]=q/n;q+=at(i+r+1)-at(i-r);}}
  for(let i=0;i<w;i++){let q=0;const at=j=>b[clamp(j,0,h-1)*w+i];for(let j=-r;j<=r;j++)q+=at(j);for(let j=0;j<h;j++){c[j*w+i]=q/n;q+=at(j+r+1)-at(j-r);}}a=c;}return a;}
function finish(s){// Carved by hand: never quite even.
 each(s,(x,y,h)=>h>.002?h+.00022*noise(x*170,y*170,3)+.0005*noise(x*38,y*38,8):h);const {w,h,d}=s,near=[1.6,4.5,13].map(mm=>[mm,blur(d,w,h,mm/1000*M)]),nx=new Float32Array(w*h),ny=new Float32Array(w*h),open=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,gx=(d[j*w+min(w-1,i+1)]-d[j*w+max(0,i-1)])*M/2,gy=(d[min(h-1,j+1)*w+i]-d[max(0,j-1)*w+i])*M/2,l=hypot(gx,gy,1);nx[o]=-gx/l;ny[o]=-gy/l;let a=1;for(const [mm,b] of near)a-=clamp((b[o]-d[o])/(mm/1000)*.62,-.05,.55);open[o]=clamp(a);}
 return {...s,nx,ny,open};}
const names=Object.keys(PIECES),out=new Uint8Array(WIDE*ROW*4).fill(128),made={corner:corner(),run:(()=>{const s=sheet(-.03,PIECES.run.long+.03,-.02,BAND+.02);each(s,rail);return s;})(),crest:middle(PIECES.crest.long,true),side:middle(PIECES.side.long,false)};
let top=0,cut=0;for(const n of names){const s=finish(made[n]),{at,long}=PIECES[n],wide=Math.round(long/PX);for(const v of s.d)top=max(top,v);
 for(let j=-PAD;j<ROW-PAD;j++)for(let i=-PAD;i<wide+PAD;i++){const X=Math.round(at/PX)+PAD+i;if(X<0||X>=WIDE)continue;let a=0,b=0,c=0,e=0;for(let q=0;q<FINE;q++)for(let r=0;r<FINE;r++){const x=clamp(Math.round(((i+(q+.5)/FINE)*PX-s.x0)*M-.5),0,s.w-1),y=clamp(Math.round(((j+(r+.5)/FINE)*PX-s.y0)*M-.5),0,s.h-1),o=y*s.w+x;a+=s.nx[o];b+=s.ny[o];c+=s.d[o];e+=s.open[o];}
  const k=FINE*FINE;[a/k*.5+.5,b/k*.5+.5,c/k/DEEP,e/k].forEach((v,m)=>{if(m===2&&v>1)cut++;out[((m*ROW)+j+PAD)*WIDE+X]=Math.round(clamp(v)*255);});}}
const file=new URL('../../shared/book/room/frame.webp',import.meta.url);await sharp(out,{raw:{width:WIDE,height:ROW*4,channels:1}}).toColourspace('b-w').webp({quality:86,smartSubsample:false}).toFile(decodeURIComponent(file.pathname).replace(/^\/(\w:)/,'$1'));
console.log(`frame.webp ${WIDE} x ${ROW*4}, highest ${(top*1000).toFixed(1)} mm${cut?`, ${cut} dots over DEEP`:''}`);
// A look at it lit from the upper left, one row for each piece's neighbours.
if(process.argv[2]){const p=Buffer.alloc(WIDE*ROW*3);for(let i=0;i<WIDE*ROW;i++){const x=out[i]/127.5-1,y=out[WIDE*ROW+i]/127.5-1,z=sqrt(max(0,1-x*x-y*y)),h=out[2*WIDE*ROW+i],a=out[3*WIDE*ROW+i]/255,l=clamp(x*-.5+y*-.55+z*.62),g=l**22*.9;const c=h<3?[70,120,115]:[230,170,75].map((v,m)=>min(255,v*(.2+.85*l)*(a*.85+.15)+g*[255,235,180][m]));for(let m=0;m<3;m++)p[i*3+m]=c[m];}await sharp(p,{raw:{width:WIDE,height:ROW,channels:3}}).png().toFile(process.argv[2]);}
