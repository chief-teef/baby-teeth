// The pink music player and the Geek Bar, painted as glossy moulded plastic (vector layers at 8x).
import sharp from 'sharp';
import {paint,random} from './fur.mjs';
import {renderSolid,box,extrude,intersect} from './render.mjs';
const f=n=>+n.toFixed(2),rr=(x,y,w,h,r,fill,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const grad=(id,stops,x2=0,y2=1,x1=0,y1=0)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const glow=(id,stops,cx=.5,cy=.5,r=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const blur=(id,s)=>`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const heart=(x,y,s)=>`M${f(x)} ${f(y+s*.95)}C${f(x-s*1.55)} ${f(y+s*.05)} ${f(x-s*1.15)} ${f(y-s)} ${f(x-s*.5)} ${f(y-s*.88)}C${f(x-s*.2)} ${f(y-s*.82)} ${f(x)} ${f(y-s*.55)} ${f(x)} ${f(y-s*.36)}C${f(x)} ${f(y-s*.55)} ${f(x+s*.2)} ${f(y-s*.82)} ${f(x+s*.5)} ${f(y-s*.88)}C${f(x+s*1.15)} ${f(y-s)} ${f(x+s*1.55)} ${f(y+s*.05)} ${f(x)} ${f(y+s*.95)}Z`;
const star=(x,y,r,inner=.5,turn=0)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+turn+i*Math.PI/5,q=i%2?r*inner:r;return `${f(x+Math.cos(a)*q)} ${f(y+Math.sin(a)*q)}`;}).join('L')+'Z';
// Box 56x92, shown at 5px per unit. desk.css places the live screen over x 9..47, y 11..71 and the heart button over x 20..36, y 77..88.
export function player(){
 const rnd=random(5);let glitter='';for(let i=0;i<260;i++){const x=2+rnd()*52,y=2+rnd()*88;if(x>6&&x<50&&y>8&&y<74)continue;glitter+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.05+rnd()*.13)}" fill="${['#fff','#fff','#ffe08a','#cdd0f9'][i%4]}" opacity="${f(.25+rnd()*.65)}"/>`;}
 const cross=(x,y,s)=>`M${x-s} ${y-3.1}Q${x-s} ${y-3.6} ${x-s+.5} ${y-3.6}H${x+s-.5}Q${x+s} ${y-3.6} ${x+s} ${y-3.1}V${y-s}H${x+3.1}Q${x+3.6} ${y-s} ${x+3.6} ${y-s+.5}V${y+s-.5}Q${x+3.6} ${y+s} ${x+3.1} ${y+s}H${x+s}V${y+3.1}Q${x+s} ${y+3.6} ${x+s-.5} ${y+3.6}H${x-s+.5}Q${x-s} ${y+3.6} ${x-s} ${y+3.1}V${y+s}H${x-3.1}Q${x-3.6} ${y+s} ${x-3.6} ${y+s-.5}V${y-s+.5}Q${x-3.6} ${y-s} ${x-3.1} ${y-s}H${x-s}Z`;
 const pad=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="url(#well)"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#fff" stroke-width=".25" opacity=".55"/><path d="${cross(x+.15,y+.5,1.35)}" fill="#4b4480" opacity=".7"/><path d="${cross(x,y,1.35)}" fill="url(#lav)" stroke="#7d76b4" stroke-width=".18"/><path d="M${x-.7} ${y-3.1}H${x+.7}M${x-3.1} ${y-.75}H${x-1.2}" stroke="#fff" stroke-width=".35" stroke-linecap="round" opacity=".9"/><circle cx="${x}" cy="${y}" r=".75" fill="#9d9bd6"/><circle cx="${x+.08}" cy="${y+.12}" r=".6" fill="#c4c5f3"/>`;
 let bars='';[3,5.5,4,7,9,6,8,5,3.5,6.5,4.5,2.5].forEach((v,i)=>{for(let k=0;k<v;k++)bars+=rr(13.4+i*2.5,55-k*1.7,1.9,1.2,.25,k>6?'#FFC9EB':'#88B586',`opacity="${f(.45+k*.06)}"`);});
 const defs=`<defs>${grad('shell',[[0,'#ffe9f6'],[.12,'#ffcdea'],[.45,'#ffb0dc'],[.8,'#fb93cd'],[1,'#e874b6']],.55,1)}${grad('rim',[[0,'#fff'],[.3,'#ffd3ec'],[.62,'#d86aa8'],[1,'#8d3f74']],.6,1)}${grad('chrome',[[0,'#8b8fa6'],[.18,'#f7f8fc'],[.36,'#a9aec2'],[.55,'#fdfdff'],[.75,'#8f94ab'],[1,'#e2e4ee']],1,1)}${grad('glass',[[0,'#24443b'],[.5,'#16302a'],[1,'#0e211d']],.4,1)}${grad('sheen',[[0,'#fff',.36],[1,'#fff',.02]],.3,1)}${glow('well',[[0,'#c85a98'],[.7,'#dd74ae'],[1,'#f7a9d4']],.5,.35,.65)}${grad('lav',[[0,'#f3f3ff'],[.45,'#cdd0f9'],[1,'#a19fe0']],.5,1)}${glow('jewel',[[0,'#fff3fa'],[.3,'#ffc2e2'],[.7,'#f77fbd'],[1,'#c9478e']],.36,.26,.85)}${grad('band',[[0,'#fff',0],[.42,'#fff',.0],[.5,'#fff',.5],[.58,'#fff',0],[1,'#fff',0]],1,.55)}${blur('soft',.7)}${blur('tiny',.25)}${blur('wide',1.6)}<clipPath id="body"><rect x="1" y="1" width="54" height="90" rx="8"/></clipPath></defs>`;
 const body=rr(.5,.5,55,91,8.6,'#7a2f62')+rr(1,1,54,90,8.1,'url(#rim)')+rr(1.9,1.8,52.2,88,7.3,'url(#shell)')
  +`<g clip-path="url(#body)"><path d="M3.2 82V10Q3.2 3.2 10 3.2H40" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".85" filter="url(#soft)"/><path d="M52.8 20V82Q52.8 88.8 46 88.8H12" stroke="#b8407f" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".5" filter="url(#soft)"/><path d="M4 9Q4.2 4.4 8.8 4.1" stroke="#fff" stroke-width="1.1" stroke-linecap="round" fill="none"/><rect x="-6" y="0" width="70" height="92" fill="url(#band)" opacity=".55"/>${glitter}</g>`;
 // Ear slot and camera bead.
 const top=rr(21,3.9,14,2.3,1.15,'#a83f7c')+rr(21.3,4.35,13.4,1.75,.87,'#5b2349')+[...Array(9)].map((_,i)=>`<circle cx="${23.2+i*1.2}" cy="5.2" r=".32" fill="#f7a6d1"/>`).join('')+`<circle cx="39" cy="5.1" r="1" fill="#6b2c56"/><circle cx="39" cy="5.1" r=".68" fill="#2a1c44"/><circle cx="38.75" cy="4.8" r=".24" fill="#cdd0f9"/>`;
 const bezel=rr(6.2,8.2,43.6,65.6,4,'#c0508e','filter="url(#tiny)"')+rr(6.6,8.8,43.2,65.2,3.8,'#ffe3f3')+rr(6.7,8.5,42.6,65,3.6,'url(#chrome)')+rr(7.7,9.5,40.6,63,2.9,'#122620')+rr(8.2,10,39.6,62,2.5,'url(#glass)')
  +bars+`<path d="${heart(28,31,6.2)}" fill="#FFC9EB" opacity=".35" filter="url(#wide)"/><path d="${heart(28,31,5)}" fill="#FFC9EB"/><path d="M24.6 28.7Q25 27.6 26 27.6" stroke="#fff" stroke-width=".7" stroke-linecap="round" fill="none"/><path d="M8.2 12.5Q8.2 10 10.7 10H33L13 72H10.7Q8.2 72 8.2 69.5Z" fill="url(#sheen)" opacity=".55"/>`;
 const button=`<ellipse cx="28" cy="83" rx="10.4" ry="7.3" fill="#b94a88" opacity=".55" filter="url(#tiny)"/><ellipse cx="28" cy="82.6" rx="10" ry="6.9" fill="url(#chrome)"/><ellipse cx="28" cy="82.6" rx="9.1" ry="6" fill="#8d3f74"/><ellipse cx="28" cy="82.4" rx="8.7" ry="5.6" fill="url(#jewel)"/><ellipse cx="25.8" cy="79.4" rx="4.6" ry="1.5" fill="#fff" opacity=".6" filter="url(#tiny)"/><path d="${heart(28,82.9,2.75)}" fill="#a8357a" opacity=".6"/><path d="${heart(28,82.55,2.75)}" fill="#fff6fb"/>`;
 const vents=[...Array(3)].map((_,i)=>[5.2,44.8].map(x=>rr(x,86.2+i*1.35,6,.75,.37,'#a63c7a')+`<path d="M${x+.4} ${87.1+i*1.35}H${x+5.6}" stroke="#ffe0f1" stroke-width=".2"/>`).join('')).join('');
 const stickers=`<path d="${star(16.4,87.5,1.5,.5,.2)}" fill="#ffe693" stroke="#c98f2c" stroke-width=".2" stroke-linejoin="round"/><path d="${star(39.8,87.6,1.2,.5,-.2)}" fill="#fff" stroke="#c06a9c" stroke-width=".18" stroke-linejoin="round"/>`;
 return paint(56,92,8,defs+body+top+bezel+pad(11.6,80)+pad(44.4,80)+button+vents+stickers);
}
// Lacquer over the finished phone, added after the opal so the reflections stay pure white: hard highlights where the
// shell curves, a thin dark line inside them, a window mirrored in the lower shell, and a pane of light on the sleeping glass.
export async function lacquer(art){
 const line=(d,w,o=1,c='#fff')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
 const over=await paint(56,92,8,`<defs>${grad('pane',[[0,'#fff',.62],[.6,'#fff',.26],[1,'#fff',.06]])}${grad('low',[[0,'#fff',.8],[1,'#fff',.12]])}${grad('shade',[[0,'#6a2a78',0],[.6,'#6a2a78',0],[1,'#6a2a78',.42]],1,.25)}${grad('foot',[[0,'#6a2a78',0],[1,'#6a2a78',.4]])}${blur('b',.5)}<clipPath id="in"><rect x="1" y="1" width="54" height="90" rx="8"/></clipPath></defs>`
  +'<g clip-path="url(#in)"><rect x="49.6" y="0" width="6" height="92" fill="url(#shade)"/><rect x="0" y="85" width="56" height="7" fill="url(#foot)"/></g>'
  // Shell: long hard highlight down the left, over the shoulder, and a cooler bounce on the right.
  +line('M4.7 58V10.5Q4.9 5 9.8 4.6',.5,.55,'#8a4a9a')+line('M3.4 57V10Q3.6 3.5 9.6 3.1H18.6',1.25)+line('M3.4 61V66',1.15,.85)+line('M3.4 69V70.4',1.1,.6)+line('M37.6 3.1H46',.95,.85)
  +line('M53.2 13V44',.75,.8,'#f2e6ff')+line('M53 72V82Q52.8 88.6 46.4 89.1H35',.6,.8,'#ffe6fb')
  // The window, mirrored in the lower shell.
  +'<path d="M17.4 75.4H21.4L18.6 79.6Q16.9 81.2 16.8 83.6L15.9 77.6Z" fill="url(#low)" opacity=".7"/>'
  // Metal frame, heart button and pads catch hard points of light.
  +line('M7.1 24V12Q7.1 9 10 9H26',.55)+line('M48.9 50V70Q48.9 72.9 46 73H34',.5,.85)
  +'<path d="M21.2 80.2Q23.4 77.5 28 77.4Q31.4 77.4 33 78.5Q29.4 78.7 26.6 79.6Q23.6 80.5 21.6 82Q20.7 81.2 21.2 80.2Z" fill="#fff" opacity=".95"/>'+line('M31.6 87.2Q34.6 86.2 35.6 84',.45,.75)
  +[11.6,44.4].map(x=>line(`M${x-.7} 77H${x+.5}`,.6)+line(`M${x-3} 79.4V80.3`,.55,.9)+line(`M${x-3.9} 77.6Q${x-2.8} 75.9 ${x-1.6} 75.6`,.4,.9)).join('')
  // Sleeping glass.
  +'<path d="M31.6 10.6H39.4L24.4 71.4H16.6Z" fill="url(#pane)"/><path d="M41 10.6H42.8L27.8 71.4H26Z" fill="url(#pane)" opacity=".8"/>'+line('M9 22V12.6Q9 10.8 10.8 10.8H20',.45,.6,'#dff5ea'));
 const size={width:56*8,height:92*8,channels:4};
 return {...art,data:await sharp(art.data,{raw:size}).composite([{input:over.data,raw:size,blend:'atop'}]).raw().toBuffer()};
}
// The Geek Bar, after photos of the author's own: a frosted pink and blue shell with gold lettering, a rosy
// see-through panel full of sparkles, and a light bar at each end. Box 26x44; U is one art pixel.
const U=26/64,GEEK={width:26,height:44},FONT={G:['.###','#...','#.##','#..#','.###'],E:['####','#...','###.','#...','####'],K:['#..#','#.#.','##..','#.#.','#..#'],B:['###.','#..#','###.','#..#','###.'],A:['.##.','#..#','####','#..#','#..#'],R:['###.','#..#','###.','#.#.','#..#']};
const dot=(x,y,w,h,c,o=1)=>`<rect x="${f(x*U)}" y="${f(y*U)}" width="${f(w*U)}" height="${f(h*U)}" fill="${c}" opacity="${o}"/>`;
// Reads downward, tops of the letters toward the panel.
const lettering=(px,py,c)=>{let out='',at=py;for(const l of 'GEEK BAR'){if(l===' '){at+=3;continue;}FONT[l].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')out+=dot(px+(4-j)*1.4,at+i*1.15,1.45,1.2,c);}));at+=5.9;}return out;};
const twinkle=(x,y,r,c)=>dot(x,y,1,1,'#ffffff')+(r?[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>dot(x+i,y+j,1,1,c,.85)).join(''):'')+(r>1?[[2,0],[-2,0],[0,2],[0,-2]].map(([i,j])=>dot(x+i,y+j,1,1,c,.5)).join(''):'');
const BARS=['M10.2 10.1H23.6','M10 40.2Q13 41.2 18.4 41.2Q22.4 41.1 23.8 39.4'],bars=(color,core,o=1)=>`<g fill="none" stroke-linecap="round" opacity="${o}">${BARS.map(d=>`<path d="${d}" stroke="${color}" stroke-width="2.4" opacity=".55" filter="url(#g)"/><path d="${d}" stroke="${color}" stroke-width="1"/><path d="${d}" stroke="${core}" stroke-width=".42"/>`).join('')}</g>`;
const blendHex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export async function geekbar(){
 const {width,height}=GEEK,clampT=v=>Math.max(0,Math.min(1,v)),steps=(n,make)=>{const list=Array.from({length:n+1},(_,i)=>make(i/n));return t=>list[Math.round(clampT(t)*n)];};
 // Glossy moulded plastic: blue round the outer edge, pink toward the panel.
 const frost=steps(16,t=>{const c=blendHex('#74a8dd','#ee86bf',t);return [blendHex(c,'#3a2450',.72),blendHex(c,'#5a3a78',.45),blendHex(c,'#8a5aa0',.24),blendHex(c,'#8a5aa0',.08),c,blendHex(c,'#ffffff',.16)];});
 // Tinted glass over brushed metal, with violet light spilling in from the side display.
 const glass=steps(40,t=>{const sheen=.5+.5*Math.sin(t*9.5-.6),violet=clampT((t-.8)/.2);let c=blendHex('#4a2a40','#b87c98',sheen*sheen*.85);c=blendHex(c,'#7d5cf0',violet*.75);return [blendHex(c,'#1d0f1c',.72),blendHex(c,'#2a1526',.42),blendHex(c,'#2a1526',.12),c,blendHex(c,'#ffe6f0',.45)];});
 const outline=[[9.7,6.6],[9.7,12],[7.6,15.6],[7.6,36.2],[9.7,40],[9.7,45],[27,45],[27,6.6]],body=r=>box(13,25.4,0,12.4+r,18+r,3.3+r,3.1);
 const base=renderSolid({width,height,density:8,ambient:.42,shadow:.3,parts:[
  {shape:box(8.9,5.2,-.2,3.8,4.6,1.9,1.8),gloss:.9,shine:50,rim:.4,ramp:frost(1),paint:p=>p[1]<2.9+((p[0]-8.9)/3.8)**2*1.3?['#7c6a80','#b59db4','#e6d3e2','#f8edf4','#ffffff']:null},
  {shape:body(0),gloss:.9,shine:60,rim:.45,ramp:frost(1),paint:p=>frost((p[0]-1.2)/5.2)},
  {shape:intersect(extrude(outline,0,6,.3),body(.3)),gloss:1,shine:70,rim:.5,ramp:glass(.5),paint:p=>glass((p[0]-7.6)/17.4)}]});
 const rnd=random(31);let sky='';const taken=[];
 for(let tries=0;taken.length<44&&tries<900;tries++){const x=Math.round(21+rnd()*36),y=Math.round(30+rnd()*64),big=taken.length<5?2:taken.length<14?1:0,space=big?7:3.2;if(taken.some(([a,b,q])=>Math.hypot(a-x,b-y)<Math.max(space,q)))continue;taken.push([x,y,space]);sky+=big?twinkle(x,y,big,['#ffe3a0','#ffd0ee','#c9e4ff'][taken.length%3]):dot(x,y,1,1,['#fff','#ffe9b8','#ffd6ee','#cfe6ff'][tries%4],f(.55+rnd()*.45));}
 const over=await paint(width,height,8,`<defs>${blur('g',.55)}${grad('shine',[[0,'#fff',.42],[1,'#fff',0]],1,0)}${grad('pane',[[0,'#fff',.9],[.55,'#fff',.55],[1,'#fff',.22]])}</defs>`
  +'<path d="M9.7 7.6V12Q9.6 13 8.6 14.2Q7.6 15.3 7.6 16.6V35.4Q7.6 36.6 8.5 37.8Q9.6 39.2 9.7 40.2V43" fill="none" stroke="#4a2440" stroke-width=".5" opacity=".85"/>'
  +'<path d="M8.6 16.6H12.6L10.4 36.4H8.6Z" fill="url(#shine)"/><path d="M10.6 12.4H21" stroke="#8dff6a" stroke-width=".34" opacity=".5"/>'
  +bars('#5df02c','#d8ffb8')+sky
  // The clear shell is thick: its rim shows a dark line inside a bright one, and it mirrors a window and a lamp.
  +'<path d="M10.2 8.9H22.2Q24 9 24 11.2V39.4Q24 42.3 21.4 42.3H10.2" fill="none" stroke="#3a1a4a" stroke-width=".42" opacity=".6"/><path d="M10.4 8.2H22.4Q24.7 8.3 24.7 11V24" fill="none" stroke="#fff" stroke-width=".45" stroke-linecap="round" opacity=".95"/><path d="M24.7 27V38.6Q24.6 41.6 22.6 42.7" fill="none" stroke="#e3d2ff" stroke-width=".42" stroke-linecap="round" opacity=".75"/>'
  +'<path d="M18.9 11.8H21.7L20.9 27.4H18.5Z" fill="url(#pane)"/><path d="M22.3 11.8H22.9L22.2 27.4H21.6Z" fill="#fff" opacity=".6"/><path d="M18.4 29.2H20.8L20.4 38H18Z" fill="#fff" opacity=".2"/><path d="M11 42.6H20" stroke="#ffd9ec" stroke-width=".42" stroke-linecap="round" opacity=".7"/>'
  // Shell and mouthpiece: one long hard highlight, a softer bounce beside it, and a hot spot on each curve.
  +'<path d="M1.75 11.6V32" stroke="#fff" stroke-width=".85" stroke-linecap="round" opacity=".95"/><path d="M1.75 34V37.4" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".75"/><path d="M2.5 9.6Q3 8.7 4.4 8.5H8.6" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity=".9"/><path d="M3.4 42.6H8.8" stroke="#ffe3f4" stroke-width=".42" stroke-linecap="round" opacity=".75"/>'
  +'<path d="M6.35 3.6V6.6" stroke="#fff" stroke-width=".8" stroke-linecap="round"/><path d="M11.7 3.2V6.4" stroke="#fff" stroke-width=".4" stroke-linecap="round" opacity=".6"/><path d="M6.4 2.6Q8.8 4 11.4 2.6" fill="none" stroke="#c48bb4" stroke-width=".4" opacity=".7"/>'
  +lettering(7.7,37.7,'#7a3f7c').replaceAll('opacity="1"','opacity=".7"')+lettering(7,37,'#fff6dc'));
 return {data:await sharp(base.data,{raw:{width:base.width,height:base.height,channels:4}}).composite([{input:over.data,raw:{width:base.width,height:base.height,channels:4},blend:'atop'}]).raw().toBuffer(),width:base.width,height:base.height};
}
// Picked up, the light bars turn orange and the display on the side comes on: a ring round an X between two readings.
export function geekbarScreen(){
 const px=(list,c)=>list.map(([x,y,w=1,h=1])=>dot(x,y,w,h,c)).join(''),digits=y=>[[55,y,3,1],[55,y+2,3,1],[55,y+4,3,1],[55,y,1,5],[57,y,1,5]];
 const ring=[[55,55,3,1],[53,57,1,2],[54,56,1,1],[52,59,1,7],[53,66,1,2],[54,68,1,1],[55,69,3,1],[58,56,1,1],[59,57,1,2],[60,59,1,7],[59,66,1,2],[58,68,1,1]],cross=[[54,60],[55,61],[56,62],[57,63],[58,64],[58,60],[57,61],[55,63],[54,64]];
 const all=(c,x,w)=>px(ring,c)+px(cross,x)+px([...digits(38),...digits(82)],w)+px([[56,34,1,2],[56,89,1,2]],c);
 return paint(26,44,8,`<defs>${blur('g',.55)}${blur('w',1.1)}</defs><rect x="20.6" y="13" width="4.4" height="25" rx="2" fill="#5a4dff" opacity=".5" filter="url(#w)"/>${bars('#ff7a1c','#ffd9a0')}<g filter="url(#g)" opacity=".9">${all('#4a8bff','#7fd0ff','#a58bff')}</g>${all('#7cc4ff','#ffffff','#efe6ff')}`
  +[[26,35,'#fff'],[34,41,'#ffc25a'],[41,36,'#b58bff'],[29,84,'#ffd36a'],[45,46,'#fff'],[38,80,'#fff']].map(([x,y,c])=>dot(x,y,1,5,c,.95)+dot(x,y-1,1,7,c,.35)).join(''));
}
