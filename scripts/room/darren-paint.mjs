// Paints shared/book/room/darren.webp: Darren's face without its eyeballs (the shader paints those, so he can look and blink). Runs with darren.mjs, or alone: node scripts/room/darren-paint.mjs [art=file.png]
import sharp from 'sharp';import {hypot,min,max,abs,sin,cos,exp,atan2,PI,mix,step,clamp} from './sculpt.mjs';import {FACE,EYES} from '../../shared/book/room/darren-paint.js';
const OUT=new URL('../../shared/book/room/',import.meta.url),W=FACE.wide*2,H=FACE.top-FACE.low;
// ---- In centimetres: x round the head from the middle (his left is +), y up from the chin, after the author's photos of him: low straight brows, heavy lids with a shadow below, patchy beard.
const X=x=>(x+FACE.wide).toFixed(3),Y=y=>(FACE.top-y).toFixed(3),at=(x,y)=>X(x)+','+Y(y),INK='#150a0c';
let r=5;const R=(a,b)=>{r=(r*16807)%2147483647;return a+(b-a)*(r/2147483647);};
const taper=(pts,w)=>{const n=pts.length-1,up=[],down=[];pts.forEach(([x,v],i)=>{const [a,b]=pts[max(0,i-1)],[c,d]=pts[min(n,i+1)],l=hypot(c-a,d-b)||1,k=w(i/n)/2;up.push([x-(d-b)/l*k,v+(c-a)/l*k]);down.unshift([x+(d-b)/l*k,v-(c-a)/l*k]);});return 'M'+[...up,...down].map(p=>at(...p)).join(' L')+'Z';};
const bend=(p,q,r,t)=>[0,1].map(i=>(1-t)*(1-t)*p[i]+2*t*(1-t)*q[i]+t*t*r[i]),run=(p,q,r,n=24)=>Array.from({length:n+1},(_,i)=>bend(p,q,r,i/n));
const stroke=(p,q,r,w,o=1,c=INK)=>`<path d="${taper(run(p,q,r,22),t=>w*(.18+.82*sin(PI*t)))}" fill="${c}" opacity="${o}"/>`,both=f=>f(1)+f(-1);
const glow=(x,v,rx,ry,c,o,f='a')=>`<ellipse cx="${X(x)}" cy="${Y(v)}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" filter="url(#${f})"/>`;
const hair=(x,y,a,l,w,o,c=INK)=>{const g=R(-.25,.25),m=[x+cos(a+g)*l*.5,y+sin(a+g)*l*.5],e=[x+cos(a)*l,y+sin(a)*l];return `<path d="M${at(x,y)} Q${at(...m)} ${at(...e)}" stroke="${c}" stroke-width="${w.toFixed(3)}" opacity="${o.toFixed(2)}" fill="none" stroke-linecap="round"/>`;};
// Where his hair starts, by the angle round his head from the front: lowest in the middle, higher at the temples, down before the ear, over it, and to the nape.
export const hairline=a=>a<.92?mix(16.75,17.75,step(.12,.62,a)):a<1.12?mix(17.75,12.6,step(.80,1.08,a)):a<1.44?mix(12.6,8.6,step(1.06,1.2,a)):a<2.05?mix(8.6,13.0,step(1.40,1.52,a)):mix(13.0,5.4,step(1.98,2.35,a));
// Thin roots, so the hair does not end like the rim of a cap.
const roots=()=>{let o='';for(let i=0;i<620;i++){const a=R(-1.12,1.12),k=abs(a),x=atan2(7.2*sin(a),7.2*cos(a)+2.2)*10.2,side=step(.78,.95,k),y=hairline(k)+R(-.55,.5)*(1-side*.4);o+=side>.5?hair(x-(a<0?-1:1)*R(-.1,.45),y+.5,-PI/2-(a<0?-1:1)*.5+R(-.3,.3),R(.4,.8),R(.05,.08),R(.4,.85),'#1a1012'):hair(x,y,PI/2-.25+R(-.5,.5),R(.6,1.2),R(.05,.09),R(.45,.9),'#1a1012');}return o;};
// Thick, nearly straight, sitting low over the eye; the outer end drops a little.
const brow=s=>{const p=[[1.42*s,12.02],[4.3*s,13.05],[5.95*s,12.18]];let o=`<path d="${taper(run(...p),t=>.60*(1-t**2.8)*min(1,.30+t*2.4)+.05)}" fill="#2b1b1a" opacity=".72" filter="url(#s)"/>`;for(let i=0;i<70;i++){const t=R(0,.95),[x,y]=bend(...p,t),k=.29*(1-t*t);o+=hair(x,y+R(-k,k*.4),s>0?mix(1.25,.1,t):PI-mix(1.25,.1,t),R(.35,.62)*(1-t*.4),R(.04,.075),R(.5,.9));}return o;};
const {u:EU,y:EV}=EYES,socket=s=>{const x=k=>s*(EU+k);return glow(x(-.3),EV+1.0,2.1,.5,'#8f4c50',.34,'b')+glow(x(-1.75),EV+.35,.6,.9,'#8f4c50',.30,'b')+glow(x(0),EV,2.0,.85,'#c98a7c',.5,'b')+glow(x(-.1),EV-1.0,1.8,.55,'#75465f',.50,'b')
 +stroke([x(-1.6),EV+.30],[x(-.1),EV+1.12],[x(2.0),EV+.22],.11,.9)+stroke([x(-1.35),EV-.95],[x(-.1),EV-1.52],[x(1.25),EV-1.05],.09,.35,'#5a2a36')+stroke([x(1.72),EV+.04],[x(1.95),EV-.05],[x(2.12),EV-.22],.10,.8);};
// ---- The beard: how much of it there is at a place, 0 to 1. Full on chin and jaw, thin and patchy on the cheeks, joined to the hair before the ears.
const lump=(x,y)=>.5+.25*sin(x*2.3+1.7*sin(y*1.9))+.25*sin(y*3.1+x*1.3+2*sin(x*1.1));
const under=a=>mix(-.5,3.4,step(5.5,12,a)),beard=(x,y)=>{const a=abs(x),jaw=mix(1.5,6.4,step(3.6,10.0,a)),up=mix(2.75,9.9,step(2.9,9.0,a))+.35*lump(x*1.7,3),full=step(up+.5,up-1.0,y)*step(12.6,11.4,a);
 const chin=step(5.6,3.4,a)*step(3.0,2.0,y+.10*a),line=step(jaw+2.4,jaw+.2,y),cheek=full*(.16+.50*step(.42,.78,lump(x,y)));return clamp(max(chin*.98,full*line*(.62+.38*lump(x,y)),cheek)*step(under(a)-1.1,under(a)+.5,y)*step(12.6,10.6,a+.35*max(0,5-y)));};
const lipTop=x=>{const a=abs(x);return a<2.15?4.84-.10*exp(-((a/.35)**2))+.07*exp(-(((a-.62)/.45)**2))-.30*(a/2.15)**2.2:4.55;};
const beardArt=()=>{let o='';const shade=[];for(let y=-2.8;y<11;y+=.55)for(let x=-12.6;x<=12.6;x+=.55){const k=beard(x,y);if(k>.05)shade.push(`<circle cx="${X(x)}" cy="${Y(y)}" r=".5" opacity="${(k*.60).toFixed(2)}"/>`);}
 o+=`<g fill="#5b3b38" filter="url(#b)">${shade.join('')}</g>`;
 const all=[];for(let i=0;i<12000&&all.length<3000;i++){const x=R(-12.4,12.4),y=R(-2.6,10.5),k=beard(x,y);if(R(0,1)>k*k*.9+.03*(k>.1))continue;if(abs(x)<1.5&&y>2.2&&y<3.4)continue;all.push([x,y,k]);}
 for(const [x,y,k] of all.sort((a,b)=>b[1]-a[1])){const s=x<0?-1:1,a=abs(x),down=-PI/2+s*mix(.25,.55,step(2,7,a))+R(-.55,.55);o+=hair(x,y,down,R(.3,.62)*(.7+.35*k),R(.04,.075),R(.45,.75)+.18*k,R(0,1)<.18?'#4a2d26':'#1b0f0f');}
 // Mustache: thin, parted in the middle, its ends reaching past the corners of the mouth; and the tuft under the lip.
 o+=both(s=>`<path d="${taper(run([.25*s,5.12],[1.4*s,5.35],[2.55*s,4.72]),t=>.55*sin(PI*min(1,t*.85+.12)))}" fill="#3a2322" opacity=".50" filter="url(#c)"/>`);
 for(let i=0;i<430;i++){const s=i%2?1:-1,t=R(0,1)**.8,[x,y]=bend([-.12*s,5.22],[1.4*s,5.50],[2.62*s,4.80],t);if(t<.32&&R(0,1)<.15)continue;const w=.36*(1-t*.45),high=R(0,1)<.16?R(.2,.7)*(1-t):0;o+=hair(x,max(y+R(-w,w)+high,lipTop(x)+.10),-PI/2+s*mix(.15,.6,t)+R(-.4,.4),R(.20,.36),R(.035,.058),high?R(.25,.5):R(.45,.85),R(0,1)<.15?'#4a2d26':INK);}
 for(let i=0;i<42;i++){const x=R(-.75,.75),y=R(2.3,3.05)-abs(x)*.5;o+=hair(x,y,-PI/2+x*.4+R(-.3,.3),R(.3,.5),R(.045,.07),R(.45,.85));}
 return o;};
const SLIT=x=>4.376-.05*exp(-((x/.45)**2))+.07*exp(-(((abs(x)-.95)/.6)**2))+.022*x*x+.035*x+.20*step(.6,2.1,x);
const lips=()=>{const xs=Array.from({length:41},(_,i)=>mix(-1.98,1.98,i/40)),top=xs.map(x=>at(x,lipTop(x))),mid=xs.map(x=>at(x,SLIT(x))),low=xs.map(x=>at(x,mix(3.36,SLIT(x)-.02,(abs(x)/1.98)**2.4)));
 return `<path d="M${top.join(' L')} L${[...low].reverse().join(' L')}Z" fill="#d3a096" filter="url(#s)"/><path d="M${top.join(' L')} L${[...mid].reverse().join(' L')}Z" fill="#bd857d" opacity=".7" filter="url(#s)"/>`+glow(0,3.82,.95,.17,'#ecbcae',.7,'c')+glow(0,3.1,1.3,.22,'#8a4a4a',.45,'c')+`<path d="${taper(xs.map(x=>[x*1.04,SLIT(x)]),t=>.06+.06*sin(PI*t)**.5)}" fill="${INK}"/>`+stroke([-1.98,4.36],[-2.15,4.36],[-2.28,4.26],.08,.5)+stroke([1.98,4.74],[2.26,4.88],[2.42,5.12],.10,.65);};
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*60}" height="${H*60}" viewBox="0 0 ${W} ${H}"><defs>${[['a',.75],['b',.32],['c',.1],['s',.035]].map(([n,d])=>`<filter id="${n}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="${d}"/></filter>`).join('')}</defs><rect width="${W}" height="${H}" fill="#eabaa6"/>
${glow(0,15.6,4.6,1.5,'#f3cdb8',.7)}${glow(0,10.4,.42,1.9,'#f8d9c8',.8,'b')}${both(s=>glow(s*4.4,8.6,1.6,.9,'#e58a80',.08)+glow(s*5.6,6.6,1.3,1.8,'#a8776a',.22)+glow(s*8.6,11.8,2.2,3.4,'#b56f70',.30)+glow(s*3.7,9.0,1.4,.5,'#f6d0bd',.55)+glow(s*1.25,9.7,.42,1.7,'#a85c55',.30,'b')+glow(s*1.55,7.5,.42,.55,'#96483f',.42,'b'))}${glow(0,8.2,.95,.75,'#e69488',.34,'b')}${glow(0,7.0,1.3,.25,'#8c463f',.38,'c')}
${both(socket)}${both(s=>stroke([1.66*s,8.35],[1.96*s,7.85],[1.68*s,7.42],.09,.6)+stroke([1.02*s,7.22],[.62*s,7.62],[.26*s,7.16],.24)+stroke([.20*s,6.7],[.28*s,6.2],[.36*s,5.6],.06,.2,'#7a3b36'))}
${roots()}${beardArt()}${lips()}${both(brow)}${[[-4.4,8.3],[4.9,8.8],[-3.6,14.9]].map(([a,b])=>`<circle cx="${X(a)}" cy="${Y(b)}" r=".07" fill="#8a4038" opacity=".7"/>`).join('')}</svg>`;
{const to=process.argv.find(a=>a.startsWith('art='));if(to)await sharp(Buffer.from(svg)).resize(1040).png().toFile(to.slice(4));}
console.log('webp',(await sharp(Buffer.from(svg)).resize(1408,Math.round(1408*H/W)).webp({quality:78}).toFile(new URL('darren.webp',OUT).pathname.replace(/^\/(\w:)/,'$1').replaceAll('%20',' '))).size>>10,'kB');
