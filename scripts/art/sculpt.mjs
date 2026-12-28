// Turns a first-generation pixel drawing (assets/book/*.svg) into a sculpted, lit version of the same drawing.
// Its colors are sorted into materials, their staircase edges are smoothed at high resolution, each material
// is inflated into a rounded form and lit from the upper left, then finished as fur, enamel or paper.
import sharp from 'sharp';
import {hex} from './render.mjs';
import {random,ramp,strand,paint} from './fur.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const blur=(src,W,H,r)=>{let a=src;for(let pass=0;pass<3;pass++){for(const [n,m,step,line] of [[H,W,1,W],[W,H,W,1]]){const o=new Float32Array(W*H);for(let j=0;j<n;j++){let sum=0;const at=i=>a[j*line+clamp(i,0,m-1)*step];for(let i=-r;i<=r;i++)sum+=at(i);for(let i=0;i<m;i++){o[j*line+i*step]=sum/(2*r+1);sum+=at(i+r+1)-at(i-r);}}a=o;}}return a;};
// Distance to the nearest zero cell (two-pass chamfer).
const distance=(inside,W,H)=>{const d=new Float32Array(W*H);for(let i=0;i<W*H;i++)d[i]=inside[i]?1e6:0;const at=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[y*W+x];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],at(x-1,y)+1,at(x,y-1)+1,at(x-1,y-1)+1.414,at(x+1,y-1)+1.414);}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],at(x+1,y)+1,at(x,y+1)+1,at(x+1,y+1)+1.414,at(x-1,y+1)+1.414);}return d;};
// groups: [{name, colors, ramp, round (units), raise, gloss, shine, flat, hints:{color:tone}}]; the first group is the body.
export async function sculpt(svg,groups,{density=8,sigma=.62,fuzz=null,extra='',before='',clip=null,marks=[]}={}){
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height,W=w*density,H=h*density;
 const owner=new Map();const marked=new Map();groups.forEach((g,i)=>g.colors.forEach(c=>owner.set(c.toLowerCase(),i)));
 marks.forEach((m,i)=>m.colors.forEach(c=>{marked.set(c,i);owner.set(c,groups.findIndex(g=>g.name===m.on));}));
 const cell=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return -1;const o=(y*w+x)*4;if(data[o+3]<10)return -1;const c='#'+data.subarray(o,o+3).toString('hex'),i=owner.get(c);if(i===undefined)throw Error('Unsorted color '+c);return i;};
 const hintAt=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;const o=(y*w+x)*4;return groups[Math.max(0,cell(x,y))].hints?.['#'+data.subarray(o,o+3).toString('hex')]||0;};
 // Small features are redrawn cleanly on top, one shape per connected cluster of their own pixels.
 const seen=new Set(),colorAt=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return null;const o=(y*w+x)*4;return data[o+3]<10?null:'#'+data.subarray(o,o+3).toString('hex');};let drawn=marks.map(()=>'');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=marked.get(colorAt(x,y));if(m===undefined||seen.has(y*w+x))continue;const stack=[[x,y]],box={x0:x,y0:y,x1:x+1,y1:y+1,n:0};seen.add(y*w+x);
  while(stack.length){const [a,b]=stack.pop();box.n++;box.x0=Math.min(box.x0,a);box.y0=Math.min(box.y0,b);box.x1=Math.max(box.x1,a+1);box.y1=Math.max(box.y1,b+1);for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(marked.get(colorAt(a+u,b+v))===m&&!seen.has((b+v)*w+a+u)){seen.add((b+v)*w+a+u);stack.push([a+u,b+v]);}}
  box.cx=(box.x0+box.x1)/2;box.cy=(box.y0+box.y1)/2;box.w=box.x1-box.x0;box.h=box.y1-box.y0;drawn[m]+=marks[m].draw(box);}
 const label=new Int8Array(W*H).fill(-1),hint=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/density,y=(j+.5)/density,cx=Math.floor(x),cy=Math.floor(y),score=new Float32Array(groups.length+1);let sum=0,tone=0;
  for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const g=cell(cx+u,cy+v),k=Math.exp(-((cx+u+.5-x)**2+(cy+v+.5-y)**2)/2/sigma/sigma);score[g+1]+=k*(g<0?1:groups[g].weight||1);if(g>=0){sum+=k;tone+=k*hintAt(cx+u,cy+v);}}
  let best=0;for(let g=1;g<score.length;g++)if(score[g]>score[best])best=g;label[j*W+i]=best-1;hint[j*W+i]=sum?tone/sum:0;}
 const solid=label.map(v=>v>=0?1:0),field=new Float32Array(W*H);
 const add=(mask,g)=>{const R=(g.round??2)*density,d=distance(mask,W,H),rise=new Float32Array(W*H);for(let i=0;i<W*H;i++)if(mask[i]){const t=clamp(d[i]/R);rise[i]=Math.sqrt(1-(1-t)**2)*R*(g.raise??1);}const soft=blur(rise,W,H,Math.max(1,Math.round(density*(g.soft??.18))));for(let i=0;i<W*H;i++)field[i]+=soft[i];};
 add(solid,groups[0]);groups.forEach((g,i)=>{if(i&&!g.flat)add(label.map(v=>v===i?1:0),g);});
 const wide=blur(field,W,H,Math.round(density*.8)),out=Buffer.alloc(W*H*4),tones=new Float32Array(W*H),at=(x,y)=>field[clamp(y,0,H-1)*W+clamp(x,0,W-1)];
 const tables=groups.map(g=>g.ramp.map(hex));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=label[i];if(k<0)continue;const g=groups[k],gx=(at(x+1,y)-at(x-1,y))/2,gy=(at(x,y+1)-at(x,y-1))/2,l=Math.hypot(gx,gy,1),nx=-gx/l,ny=-gy/l,nz=1/l;
  const lit=Math.max(0,nx*-.473+ny*-.602+nz*.645),spec=(g.gloss||0)*Math.max(0,nx*-.26+ny*-.331+nz*.907)**(g.shine||24),ao=clamp(1-(wide[i]-field[i])/density*.42,.55,1.06),bounce=.1*Math.max(0,ny)*(1-nz);
  const tone=g.flat?clamp(.62+(g.flatShade||0)*(lit-.65)+hint[i]):clamp((.2+.82*lit)*ao+bounce+spec+hint[i]);tones[i]=tone;
  const v=tone*(tables[k].length-1),n=Math.min(tables[k].length-2,Math.floor(v)),a=tables[k][n],b=tables[k][n+1];for(let c=0;c<3;c++)out[i*4+c]=Math.round(mix(a[c],b[c],v-n));out[i*4+3]=255;}
 // Smooth the hard label edges a little at output size.
 let png=await sharp(out,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
 const soft=await sharp(png).blur(.6).png().toBuffer();
 const href=b=>`<image href="data:image/png;base64,${b.toString('base64')}" width="${w}" height="${h}"/>`;
 let hairs='';if(fuzz)hairs=fuzz({w,h,rnd:random(fuzz.seed||7),label:(x,y)=>x<0||y<0||x>=w||y>=h?-1:label[Math.floor(y*density)*W+Math.floor(x*density)],tone:(x,y)=>tones[clamp(Math.floor(y*density),0,H-1)*W+clamp(Math.floor(x*density),0,W-1)],slope:(x,y)=>{const X=Math.floor(x*density),Y=Math.floor(y*density);return [at(X-2,Y)-at(X+2,Y),at(X,Y-2)-at(X,Y+2)];}});
 return {...await paint(w,h,density,before+href(soft)+hairs+drawn.join('')+extra),clip};
}
// Short plush that follows the form: outward at the edges, downward on the chest.
export const plush=(colors,{count=5200,length=.55,seed=7}={})=>Object.assign(({w,h,rnd,label,tone,slope})=>{const list=[];for(let i=0;i<count;i++){const x=rnd()*w,y=rnd()*h;if(label(x,y)!==0)continue;const [sx,sy]=slope(x,y),m=Math.hypot(sx,sy),a=Math.atan2(sy+.8,sx),L=length*(.6+rnd()*.8);const ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L;if(label(ex,ey)>0)continue;list.push([y+rnd()*.6-(m>1.2?3:0),strand(x,y,a+(rnd()-.5)*.8,L,.13+rnd()*.07,(rnd()-.5)*.9,ramp(colors,tone(x,y)+(rnd()-.45)*.2),.8)]);}return list.sort((p,q)=>q[0]-p[0]).map(p=>p[1]).join('');},{seed});
const FACE=['#a8684a','#d69a72','#efbf94','#f8ddad','#fdeccb','#fff8ea'],EYE=['#1d120e','#38261a','#51382a','#8a6a55'],GLASS=['#3f5660','#6d8a90','#97b3b6','#c3d8d8','#e6f3f0','#ffffff'],FRAME=['#4c4526','#6f6638','#948a4c','#b8ae6c','#dcd49a'],MOUTH=['#6b2f22','#8f4a35','#b47753'],NOSE=['#b67850','#d79a70','#ecbd94','#f9dcc0'];
const TUBBIES={
 tinky:{ramp:['#2f1a4c','#4f3474','#6f4c9c','#8f67c0','#aa83d8','#c5a4ea','#e3cffa'],main:'#a37ad0',dark:'#4f3474',light:'#c9a7ee',shade:'#7f5bab'},
 dipsy:{ramp:['#1f3d12','#3a6420','#54872e','#73a93e','#92c558','#b4de7c','#dcf5b4'],main:'#83b94c',dark:'#3e6127',light:'#b6dd7f',shade:'#5e8a36'},
 figurine:{ramp:['#6b4c10','#9a741c','#c99f28','#eac23a','#fad858','#ffea8c','#fff8cc'],main:'#f3d34f',dark:'#9c7f31',light:'#ffe88b',shade:'#b79332',more:{'#c3a239':-.12,'#fff0a2':.1}},
 po:{ramp:['#571016','#861f22','#b52e2c','#d9453c','#ee6352','#fa8c78','#ffc4b2'],main:'#e0554a',dark:'#7e2424',light:'#f6988a',shade:'#b33a34'}};
const tubby=(name,svg)=>{const t=TUBBIES[name],hints={[t.dark]:-.1,[t.light]:.07,[t.shade]:-.1,...t.more};
 return sculpt(svg,[{name:'suit',colors:[t.main,t.dark,t.light,t.shade,...Object.keys(t.more||{})],ramp:t.ramp,round:3.4,raise:.8,hints,soft:.3},
  {name:'face',colors:['#f8ddad'],ramp:FACE,round:2.6,raise:.4,gloss:.12,shine:14,soft:.35},{name:'frame',colors:['#9c914f'],ramp:FRAME,round:.6,raise:.7,gloss:.35},
  {name:'glass',colors:['#80979a','#cbdcda','#f0f4e9'],ramp:GLASS,round:1.2,raise:.35,gloss:.3,shine:18,hints:{'#80979a':-.22,'#cbdcda':.02,'#f0f4e9':.2}},
  ],{fuzz:plush(t.ramp),before:name==='tinky'?`<path d="M10 .75L6.7 3.6H13.3Z" fill="none" stroke="#3b2560" stroke-width="1.25" stroke-linejoin="round"/><path d="M10 .75L6.7 3.6H13.3Z" fill="none" stroke="#7f5cb0" stroke-width=".8" stroke-linejoin="round"/><path d="M9.7 .85L7 3.3" stroke="#c9a7ee" stroke-width=".28" stroke-linecap="round"/>`:'',marks:[
   {colors:['#51482d'],on:'face',draw:b=>`<ellipse cx="${b.cx}" cy="${b.cy}" rx=".72" ry=".82" fill="#2a1a12"/><ellipse cx="${b.cx+.12}" cy="${b.cy+.24}" rx=".4" ry=".4" fill="#6b4a34"/><circle cx="${b.cx-.22}" cy="${b.cy-.28}" r=".25" fill="#fff"/>`},
   {colors:['#d5a77e'],on:'face',draw:b=>`<ellipse cx="${b.cx}" cy="${b.cy+.12}" rx=".95" ry=".58" fill="#c98d64"/><ellipse cx="${b.cx}" cy="${b.cy-.05}" rx=".88" ry=".5" fill="#efbf98"/><ellipse cx="${b.cx-.25}" cy="${b.cy-.2}" rx=".32" ry=".15" fill="#fff3e2"/>`},
   {colors:['#b47753'],on:'face',draw:b=>`<path d="M${b.x0+.25} ${b.y0+.35}Q${b.cx} ${b.y0+.95} ${b.x1-.25} ${b.y0+.35}Q${b.x1-.7} ${b.y1+.15} ${b.cx} ${b.y1+.2}Q${b.x0+.7} ${b.y1+.15} ${b.x0+.25} ${b.y0+.35}Z" fill="#8a3f30" stroke="#74301f" stroke-width=".18" stroke-linejoin="round"/><path d="M${b.cx-.9} ${b.y1-.08}Q${b.cx} ${b.y1-.55} ${b.cx+.9} ${b.y1-.08}Q${b.cx} ${b.y1+.12} ${b.cx-.9} ${b.y1-.08}Z" fill="#ea8b85"/><ellipse cx="${b.x0-.55}" cy="${b.y0-.1}" rx=".75" ry=".5" fill="#ff8f7a" opacity=".32"/><ellipse cx="${b.x1+.55}" cy="${b.y0-.1}" rx=".75" ry=".5" fill="#ff8f7a" opacity=".32"/>`}]});};
const thomas=svg=>sculpt(svg,[
 {name:'blue',colors:['#3b78d8','#1d3c78','#7fb0f0','#2a5bb0'],ramp:['#0e1f4a','#173a80','#2255ae','#2f72d6','#4f92ee','#86b9fb','#d6eaff'],round:1.1,raise:.5,gloss:.4,shine:30,hints:{'#1d3c78':-.2,'#7fb0f0':.12,'#2a5bb0':-.08}},
 {name:'black',colors:['#2b2b33','#5a5a60','#4a4a55'],ramp:['#0c0c12','#1c1c24','#30303c','#4c4c5c','#767688','#b8b8c8'],round:1,raise:.6,gloss:.35,hints:{'#5a5a60':.15}},
 {name:'yellow',colors:['#f6d54a'],ramp:['#9a6a10','#cf9a1e','#f0c034','#fbdc58','#ffee9a','#fffbe0'],round:.55,raise:.5,gloss:.2},
 {name:'face',colors:['#dcdad4','#6f727a'],ramp:['#4e515c','#7e818c','#aaacb2','#d0cfcc','#eceae4','#ffffff'],round:2.4,raise:.3,gloss:.18,shine:16,soft:.5,hints:{'#6f727a':-.3}},
 {name:'red',colors:['#c8312c'],ramp:['#5c0f14','#92201f','#c8312c','#e8564a','#ff9484','#ffe0d6'],round:.7,raise:.8,gloss:.4},
 {name:'rod',colors:['#c9ccd2'],ramp:['#5c6070','#8c90a0','#b8bcc8','#dcdfe6','#ffffff'],round:.5,raise:.9,gloss:.5},
 {name:'pane',colors:['#bfe3ff','#e8f6ff'],ramp:['#4a7ca8','#7fb2da','#b2dcfa','#dcf2ff','#ffffff'],round:.7,raise:.35,gloss:.3,hints:{'#e8f6ff':.2}},
 ],{sigma:.5,marks:[
  {colors:['#ffffff'],on:'face',draw:b=>`<rect x="${b.x0}" y="${b.y0-.1}" width="${b.w}" height="${b.h+.1}" rx="${Math.min(b.w,b.h)*.46}" fill="#fff" stroke="#7d7f8a" stroke-width=".16"/>`},
  {colors:['#1a1a1a'],on:'face',draw:b=>`<circle cx="${b.cx}" cy="${b.cy}" r=".62" fill="#14141a"/><circle cx="${b.cx-.2}" cy="${b.cy-.22}" r=".2" fill="#fff"/>`},
  {colors:['#4a4a55'],on:'black',draw:b=>b.w>1&&b.y0>3?`<path d="M${b.x0} ${b.y1-.1}Q${b.cx} ${b.y0-.1} ${b.x1} ${b.y1-.1}" stroke="#3c3c48" stroke-width=".5" stroke-linecap="round" fill="none"/>`:''},
  {colors:['#5a5a60'],on:'face',draw:b=>b.w>1&&b.y0>3?`<path d="M${b.x0+.1} ${b.cy+.2}Q${b.cx} ${b.cy-.55} ${b.x1-.1} ${b.cy+.2}" stroke="#3c3c48" stroke-width=".5" stroke-linecap="round" fill="none"/>`:''},
  {colors:['#b8b5ae'],on:'face',draw:b=>`<ellipse cx="${b.cx}" cy="${b.cy+.15}" rx=".6" ry=".85" fill="#a9a9ae"/><ellipse cx="${b.cx-.08}" cy="${b.cy}" rx=".5" ry=".75" fill="#f1efea"/>`},
  {colors:['#e8b8b0'],on:'face',draw:b=>`<circle cx="${b.cx}" cy="${b.cy}" r=".85" fill="#f29a90" opacity=".5"/>`},
  {colors:['#5a3a30'],on:'face',draw:b=>`<path d="M${b.x0+.2} ${b.y0+.3}Q${b.cx} ${b.y1+.55} ${b.x1-.2} ${b.y0+.3}" fill="#6d3a30" stroke="#4a241c" stroke-width=".3" stroke-linejoin="round" stroke-linecap="round"/>`}]});
const note=svg=>{const rnd=random(19);let fibers='';for(let i=0;i<420;i++)fibers+=strand(rnd()*32,rnd()*32,rnd()*6.3,.5+rnd()*1.1,.05,(rnd()-.5)*2,rnd()<.5?'#fff6b8':'#c9a52e',.28);
 return sculpt(svg,[
 {name:'paper',colors:['#f7e463','#efd552','#d9bf3d','#fbef9a'],ramp:['#a98a24','#d2b23a','#ecd04e','#f8e56a','#fdf09a','#fff9d0'],flat:true,round:.6,raise:.1,hints:{'#efd552':-.05,'#d9bf3d':-.14}},
 {name:'ink',colors:['#1a1018'],ramp:['#120a12','#1a1018','#2c1c2a','#4a3444'],flat:true,weight:1.3},
 {name:'coat',colors:['#e6a2b0','#c98694','#f4c4ce'],ramp:['#a85c74','#cc7f94','#e6a2b0','#f4bcc8','#ffdfe6'],flat:true,flatShade:.35,hints:{'#c98694':-.1,'#f4c4ce':.12}},
 {name:'white',colors:['#ffffff'],ramp:['#b8bccc','#e4e6ee','#ffffff'],flat:true,hints:{'#ffffff':.3}},{name:'brown',colors:['#b05a28'],ramp:['#66290e','#8e4218','#b05a28','#d0803e','#f0b070'],flat:true}],
 {sigma:.6,extra:`<ellipse cx="11.6" cy="9.7" rx="1.25" ry="1.7" fill="#fff"/><ellipse cx="16.5" cy="9.9" rx="1.25" ry="1.7" fill="#fff"/><ellipse cx="11.7" cy="10.2" rx=".55" ry=".85" fill="#120a12"/><ellipse cx="16.4" cy="10.2" rx=".55" ry=".85" fill="#120a12"/><defs><linearGradient id="fall" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#7a5a10" stop-opacity=".22"/><stop offset=".14" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#fff" stop-opacity=".1"/><stop offset=".84" stop-color="#7a5a10" stop-opacity="0"/><stop offset="1" stop-color="#7a5a10" stop-opacity=".3"/></linearGradient><linearGradient id="curl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c49a28"/><stop offset=".35" stop-color="#fffbd6"/><stop offset="1" stop-color="#e8cc4c"/></linearGradient></defs>${fibers}<rect width="32" height="32" fill="url(#fall)"/><path d="M24.6 32Q28.6 30.6 32 25.4V32Z" fill="#7a5a10" opacity=".35"/><path d="M25.6 32Q26.4 27.6 32 26.4Q30 30.4 25.6 32Z" fill="url(#curl)"/>`,clip:(x,y)=>{const u=(x-25.6)/6.4,v=(y-26.4)/5.6;return !(u>0&&v>0&&u+v>1.08);}});};
export async function sculptures(drawings){
 const make={tinky:s=>tubby('tinky',s),dipsy:s=>tubby('dipsy',s),figurine:s=>tubby('figurine',s),po:s=>tubby('po',s),thomas,note};
 return Promise.all(Object.entries(make).map(async([name,build])=>{const {width,height,svg}=drawings.get(name),art=await build(svg);
  if(art.clip)for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++)if(!art.clip((x+.5)/8,(y+.5)/8))art.data[(y*art.width+x)*4+3]=0;
  return {name,width,height,density:8,data:art.data,redrawn:true};}));
}
