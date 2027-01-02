// Paints shared/book/room/raia.webp: Raia's face without its eyeballs (the shader paints those, so she can look and blink). Runs with raia.mjs, or alone: node scripts/room/raia-paint.mjs [art=file.png]
import sharp from 'sharp';import {hypot,min,max,abs,sin,cos,exp,PI,mix,step} from './sculpt.mjs';import {FACE,EYES} from '../../shared/book/room/raia-rig.js';
const OUT=new URL('../../shared/book/room/',import.meta.url),W=FACE.wide*2,H=FACE.top-FACE.low;
// In centimetres: x round the head from the middle (her left is +), y up from the chin, after the author's photos of her.
const X=x=>(x+FACE.wide).toFixed(3),Y=y=>(FACE.top-y).toFixed(3),at=(x,y)=>X(x)+','+Y(y),INK='#1c0f14';
let r=9;const R=(a,b)=>{r=(r*16807)%2147483647;return a+(b-a)*(r/2147483647);};
const taper=(pts,w)=>{const n=pts.length-1,up=[],down=[];pts.forEach(([x,v],i)=>{const [a,b]=pts[max(0,i-1)],[c,d]=pts[min(n,i+1)],l=hypot(c-a,d-b)||1,k=w(i/n)/2;up.push([x-(d-b)/l*k,v+(c-a)/l*k]);down.unshift([x+(d-b)/l*k,v-(c-a)/l*k]);});return 'M'+[...up,...down].map(p=>at(...p)).join(' L')+'Z';};
const bend=(p,q,r,t)=>[0,1].map(i=>(1-t)*(1-t)*p[i]+2*t*(1-t)*q[i]+t*t*r[i]),run=(p,q,r,n=24)=>Array.from({length:n+1},(_,i)=>bend(p,q,r,i/n));
const stroke=(p,q,r,w,o=1,c=INK)=>`<path d="${taper(run(p,q,r,22),t=>w*(.18+.82*sin(PI*t)))}" fill="${c}" opacity="${o}"/>`,both=f=>f(1)+f(-1);
const glow=(x,v,rx,ry,c,o,f='a')=>`<ellipse cx="${X(x)}" cy="${Y(v)}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" filter="url(#${f})"/>`;
const hair=(x,y,a,l,w,o,c=INK)=>{const g=R(-.2,.2),m=[x+cos(a+g)*l*.5,y+sin(a+g)*l*.5],e=[x+cos(a)*l,y+sin(a)*l];return `<path d="M${at(x,y)} Q${at(...m)} ${at(...e)}" stroke="${c}" stroke-width="${w.toFixed(3)}" opacity="${o.toFixed(2)}" fill="none" stroke-linecap="round"/>`;};
// Straight dark brows with a soft arch, thinner at the outer end.
const brow=s=>{const p=[[1.45*s,12.25],[3.9*s,13.35],[5.35*s,12.45]];let o=`<path d="${taper(run(...p),t=>.44*(1-t**2.4)*min(1,.35+t*2.4)+.05)}" fill="#4a3236" opacity=".62" filter="url(#s)"/>`;for(let i=0;i<64;i++){const t=R(0,.95),[x,y]=bend(...p,t),k=.21*(1-t*t);o+=hair(x,y+R(-k,k*.4),s>0?mix(1.15,.0,t):PI-mix(1.15,.0,t),R(.32,.55)*(1-t*.35),R(.035,.06),R(.45,.85),'#2c1b20');}return o;};
const {u:EU,y:EV}=EYES,socket=s=>{const x=k=>s*(EU+k);return glow(x(-.2),EV+1.25,1.9,.4,'#b0686c',.26,'b')+glow(x(-1.75),EV+.2,.5,.8,'#b0686c',.26,'b')+glow(x(0),EV,1.9,.85,'#dba79d',.45,'b')+glow(x(-.1),EV-1.15,1.6,.40,'#a8707e',.34,'b')
 +stroke([x(-1.45),EV+.62],[x(-.1),EV+1.45],[x(1.85),EV+.55],.075,.62,'#5a2c36')+stroke([x(-1.2),EV-1.05],[x(0),EV-1.50],[x(1.2),EV-1.10],.06,.22,'#7a4450');};
const SLIT=x=>4.40-.06*exp(-((x/.42)**2))+.05*exp(-(((abs(x)-.9)/.55)**2))+.34*step(.8,2.3,abs(x));
const lipTop=x=>{const a=abs(x)/2.36;return 5.08-.12*exp(-((x/.30)**2))+.05*exp(-(((abs(x)-.55)/.35)**2))-.55*a**2.0;};
const lips=()=>{const xs=Array.from({length:41},(_,i)=>mix(-2.36,2.36,i/40)),top=xs.map(x=>at(x,max(lipTop(x),SLIT(x)))),mid=xs.map(x=>at(x,SLIT(x))),low=xs.map(x=>at(x,mix(3.56,SLIT(x)-.01,(abs(x)/2.36)**2)));
 return `<path d="M${top.join(' L')} L${[...low].reverse().join(' L')}Z" fill="#e09a97" filter="url(#m)"/><path d="M${top.join(' L')} L${[...mid].reverse().join(' L')}Z" fill="#c97f86" opacity=".5" filter="url(#m)"/>`+glow(0,3.95,.85,.16,'#f6c0b8',.75,'c')+glow(0,3.18,1.1,.20,'#b56a68',.24,'b')+`<path d="${taper(xs.map(x=>[x*1.05,SLIT(x)]),t=>.045+.05*sin(PI*t)**.5)}" fill="#4a1a24"/>`+both(s=>stroke([2.34*s,4.68],[2.46*s,4.74],[2.54*s,4.86],.06,.35,'#6a2c34'));};
// A little shade of her bangs on the forehead.
const shade=()=>{let o='';for(let i=0;i<34;i++){const x=mix(-5.6,5.6,(i+.5)/34),mid=exp(-((x/.9)**2));o+=`<ellipse cx="${X(x-.3)}" cy="${Y(15.6+mid)}" rx=".22" ry="${(2.3-mid*.7).toFixed(2)}" fill="#8a5f86" opacity=".20" filter="url(#c)"/>`;}return o;};
const mole=(x,y,k)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${k}" fill="#6d3a34" opacity=".8" filter="url(#s)"/>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*60}" height="${H*60}" viewBox="0 0 ${W} ${H}"><defs>${[['a',.75],['b',.32],['c',.1],['s',.035],['m',.07]].map(([n,d])=>`<filter id="${n}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="${d}"/></filter>`).join('')}</defs><rect width="${W}" height="${H}" fill="#f3cdbf"/>
${glow(0,15.2,4.4,1.5,'#f9dccf',.6)}${glow(0,10.2,.40,1.8,'#fbe3d8',.75,'b')}${both(s=>glow(s*4.5,7.7,2.0,1.5,'#ec8d8a',.42)+glow(s*3.9,8.5,1.2,.4,'#fbe0d6',.45)+glow(s*8.6,11.0,1.8,3.4,'#c98288',.30)+glow(s*1.15,9.5,.36,1.5,'#c98078',.20,'b')+glow(s*1.50,7.45,.34,.48,'#bb6a62',.34,'b'))}${glow(0,7.9,.9,.65,'#f0a098',.36,'b')}${glow(0,6.78,1.1,.20,'#a8605a',.30,'c')}${glow(0,1.5,1.4,.7,'#ee9f98',.20)}
${shade()}${both(socket)}${both(s=>stroke([1.40*s,8.15],[1.60*s,7.78],[1.36*s,7.42],.05,.30,'#9a5550')+stroke([.80*s,7.22],[.52*s,7.46],[.26*s,7.20],.14,.75,'#5a2a2e')+stroke([.17*s,6.5],[.22*s,6.0],[.30*s,5.45],.05,.16,'#9a5550'))}
${lips()}${both(brow)}${mole(-.85,16.3,.09)}${mole(-5.5,6.5,.085)}${mole(1.5,2.75,.07)}${mole(-1.3,15.1,.04)}</svg>`;
{const to=process.argv.find(a=>a.startsWith('art='));if(to)await sharp(Buffer.from(svg)).resize(1040).png().toFile(to.slice(4));}
console.log('webp',(await sharp(Buffer.from(svg)).resize(1408,Math.round(1408*H/W)).webp({quality:78}).toFile(new URL('raia.webp',OUT).pathname.replace(/^\/(\w:)/,'$1').replaceAll('%20',' '))).size>>10,'kB');
