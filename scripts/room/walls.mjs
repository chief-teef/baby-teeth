// Bakes one cloud surface: node walls.mjs end|side|ceil. Metres. Side and ceiling tile seamlessly every 26m, so the room never ends.
import sharp from 'sharp';import {random} from '../art/fur.mjs';
const kind=process.argv[2],rnd=random({end:23,side:61,ceil:97}[kind]),R=(a,b)=>a+(b-a)*rnd(),P=26;
const [LEN,HIGH,W,H]={end:[13,5,2048,788],side:[26,5,4096,788],ceil:[26,13,2560,1280]}[kind];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),st=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t);};
// Noise that repeats every 26m along the wall: f is waves per 26m.
const hash=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v);};
const vn=(u,v,f,s,fv=f)=>{const x=u*f/P,y=v*fv/P,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,p=a*a*(3-2*a),q=b*b*(3-2*b),w=n=>((n%f)+f)%f,m=(c,d,t)=>c+(d-c)*t;return m(m(hash(w(i),j,s),hash(w(i+1),j,s),p),m(hash(w(i),j+1,s),hash(w(i+1),j+1,s),p),q);};
const fbm=(u,v,f,s)=>.5*vn(u,v,f,s)+.25*vn(u,v,f*2,s+1)+.14*vn(u,v,f*4,s+2)+.11*vn(u,v,f*8,s+3);
const AQUA=[158,220,212],MINT=[172,218,199],GREEN=[142,190,160],LIGHT=[194,234,218];
const cloud=(x,y,w,h,tilt=0,n=17)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*2-1,e=1-t*t;return [x+t*w+R(-.15,.15),y+t*w*tilt+R(-.5,.35)*h*e,h*(.34+.62*e)*R(.75,1.25)];});
let dabs=[];
if(kind==='end')dabs=[[2.7,1.05,2.2,.68,.06],[6.9,1.1,1.6,.7,.55],[10.3,2.5,1.6,.6,.25],[11.4,.9,.7,.45,.4],[5.2,2.8,2.4,.92,.1],[1.5,3.6,1,.6,.1],[8.6,4,1.9,.85,-.08],[12,4.1,1,.65,.1],[3.6,4.8,2.2,.8,-.08],[8.7,2.7,.5,.3,0]].flatMap(c=>cloud(...c));
else if(kind==='side')for(let i=0;i<17;i++)dabs.push(...cloud(i*P/17+R(-.5,.5),[1,3.3,2,4.3][i%4]+R(-.35,.35),R(.8,2.5),R(.42,.88),R(-.2,.2)));
else for(let i=0;i<8;i++)for(let j=0;j<5;j++)dabs.push(...cloud(i*3.25+(j%2)*1.6+R(-.7,.7),1.3+j*2.6+R(-.6,.6),R(.8,2.3),R(.42,.9),R(-.2,.2)));
if(kind!=='end')dabs=dabs.flatMap(([x,y,r])=>[[x-P,y,r],[x,y,r],[x+P,y,r]]).filter(d=>d[0]>-3&&d[0]<P+3);
const bins=new Map();for(const d of dabs)for(let i=Math.floor(d[0]-d[2]*1.5);i<=d[0]+d[2]*1.5;i++)for(let j=Math.floor(d[1]-d[2]*1.5);j<=d[1]+d[2]*1.5;j++){const k=i*1000+j;(bins.get(k)||bins.set(k,[]).get(k)).push(d);}
const px=Buffer.alloc(W*H*3);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let u=(x+.5)/W*LEN,v=(y+.5)/H*HIGH;const edge0=kind==='ceil'?Math.min(v,HIGH-v):v;
 let c=mix(MINT,AQUA,st(.42,.62,fbm(u+7,v,5,9)));c=mix(c,GREEN,st(.47,.72,fbm(u,v,5,3))*.95);c=mix(c,LIGHT,st(.56,.74,1-fbm(u,v,5,3))*.55);
 const wx=u+(fbm(u,v,20,31)-.5)*.6,wy=v+(fbm(u+9,v,20,32)-.5)*.6;let d=0,sum=0;for(const [a,b,r] of bins.get(Math.floor(wx)*1000+Math.floor(wy))||[]){const q=((wx-a)**2+(wy-b)**2)/(r*r);if(q<2.2){const e=Math.exp(-q*1.7)-.0238;d+=e;sum+=e*(wy-b)/r;}}
 if(d>0){const low=sum/d,edge=(fbm(u,v,36,41)-.5)*1.1+(fbm(u,v,124,43)-.5)*.75,k=st(.26,.98,d+edge*st(.03,.3,d)),shade=st(-.05,.75,low+(fbm(u,v,16,52)-.45)*1.5);c=mix(c,mix([240,240,241],[206,196,214],shade*.75),k*.97);}
 const join=1-.2*Math.exp(-edge0*2.4);for(let i=0;i<3;i++)px[(y*W+x)*3+i]=Math.round(cl(c[i]*join,0,255));
}
await sharp(px,{raw:{width:W,height:H,channels:3}}).webp({quality:88}).toFile(`shared/book/room/${kind}.webp`);
