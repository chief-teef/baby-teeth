// Journal, desk wood, music player and small ornaments. Flat pieces are height maps lit from the
// upper left; rounded charms use the solid renderer. Units are the original sprite pixels.
import sharp from 'sharp';
import {hex,noise,renderSolid,ellipsoid,capsule,blend,torus,union} from './render.mjs';
const PINK=['#4a2443','#7A4468','#a85c8c','#d67fb2','#FC9BD0','#ffb3de','#FFC9EB','#FFE3F2','#fffafc'];
const GREEN=['#1f3d27','#33603b','#4B8352','#6C9F6D','#88B586','#a3c79f','#BAD6B5','#DCEBD8','#fbfff6'];
const PAPER=['#6f6650','#a39a78','#c6be9b','#DDD9B9','#ebe6cb','#F6F2DC','#fffdf0'];
const METAL=['#3c4a42','#5d6d62','#84958a','#aab8ab','#D0D9C9','#eaf0e2','#ffffff'];
const LILAC=['#5a4a78','#7f78ad','#a3a4d4','#b9bcea','#CDD0F9','#e2e4ff','#ffffff'];
const TOOTH=['#7d7058','#a89d7c','#c9c19d','#DDD9B9','#ece7cd','#F6F2DC','#fffdf0','#ffffff'];
const SCREEN=['#0d1c18','#142822','#1b332d','#234038','#2f5046','#4b6a58','#7d9c86'];
const WOOD=['#170e0a','#20150f','#291c16','#32231c','#3a2921','#432f26','#4c372c','#574034','#634a3c'];
const FILM=['#BAD6B5','#CBEBDD','#CDD0F9','#E6CFF6','#FFC9EB','#FFF0F1','#EEF3CF'].map(hex);
const INK='#203524',PLUM='#7A4468';
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const L=(()=>{const l=Math.hypot(.55,.7,.75);return [-.55/l,-.7/l,.75/l];})(),HF=(()=>{const l=Math.hypot(L[0],L[1],L[2]+1);return [L[0]/l,L[1]/l,(L[2]+1)/l];})();
const colors=new Map(),rampOf=r=>{let v=colors.get(r);if(!v)colors.set(r,v=r.map(hex));return v;};
const blank=(w,h,d)=>({width:Math.round(w*d),height:Math.round(h*d),data:Buffer.alloc(Math.round(w*d)*Math.round(h*d)*4)});

// at(x,y) returns null (empty) or {z height, ramp, tone 0..1 when flat, gloss, shine, alpha, rgb}.
// rgb replaces the ramp with a full color that is lightened or darkened by the light.
function relief(w,h,d,at,{dither=.35,relief:strength=.62,reach=5}={}){
 const out=blank(w,h,d),W=out.width,H=out.height,cells=new Array(W*H),z=new Float32Array(W*H).fill(NaN);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=at((i+.5)/d,(j+.5)/d,i,j);if(c){cells[j*W+i]=c;z[j*W+i]=c.z||0;}}
 const get=(i,j,own)=>{if(i<0||j<0||i>=W||j>=H)return own;const v=z[j*W+i];return v===v?v:own;};
 const slope=L[2]/Math.hypot(L[0],L[1]),ux=-.618,uy=-.786,near=Math.max(1,Math.round(d*.75));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const c=cells[j*W+i];if(!c)continue;const own=c.z||0;
  const gx=(get(i+1,j,own)-get(i-1,j,own))*d/2,gy=(get(i,j+1,own)-get(i,j-1,own))*d/2,l=Math.hypot(gx,gy,1),nx=-gx/l,ny=-gy/l,nz=1/l;
  let shade=0;for(let t=1;t<=reach*d;t++){const rise=get(Math.round(i+ux*t),Math.round(j+uy*t),own)-own-t/d*slope;if(rise>0){shade=Math.max(shade,clamp(rise*2.5));if(shade===1)break;}}
  let pit=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])pit+=Math.max(0,get(i+a*near,j+b*near,own)-own);
  const spec=(c.gloss||0)*Math.max(0,nx*HF[0]+ny*HF[1]+nz*HF[2])**(c.shine||24)*(1-shade),flat=(c.gloss||0)*HF[2]**(c.shine||24);
  const light=(nx*L[0]+ny*L[1]+nz*L[2]-L[2])*strength+spec-flat-shade*.2-Math.min(.22,pit*.09),o=(j*W+i)*4,b=BAYER[(j%4)*4+i%4]*dither;
  if(c.rgb){const k=Math.round((light+(c.lift||0))*24+b*1.6)/24;for(let q=0;q<3;q++)out.data[o+q]=clamp(Math.round(k>0?mix(c.rgb[q],255,Math.min(1,k*1.5)):c.rgb[q]*(1+k*[.95,1.15,.8][q])),0,255);}
  else{const r=rampOf(c.ramp),n=clamp(Math.round(((c.tone??.6)+light)*(r.length-1)+b),0,r.length-1);for(let q=0;q<3;q++)out.data[o+q]=r[n][q];}
  out.data[o+3]=Math.round(255*(c.alpha??1));
 }
 return out;
}
// Place an image (premultiplied-correct) at pixel x,y.
function paste(base,top,x=0,y=0,opacity=1){
 x=Math.round(x);y=Math.round(y);for(let j=0;j<top.height;j++)for(let i=0;i<top.width;i++){const X=i+x,Y=j+y;if(X<0||Y<0||X>=base.width||Y>=base.height)continue;
  const s=(j*top.width+i)*4,o=(Y*base.width+X)*4,a=top.data[s+3]/255*opacity;if(!a)continue;const b=base.data[o+3]/255,t=a+b*(1-a);for(let c=0;c<3;c++)base.data[o+c]=Math.round((top.data[s+c]*a+base.data[o+c]*b*(1-a))/t);base.data[o+3]=Math.round(t*255);}
 return base;
}
const tint=(img,color,alpha)=>{const c=hex(color),data=Buffer.from(img.data);for(let o=0;o<data.length;o+=4){data[o]=c[0];data[o+1]=c[1];data[o+2]=c[2];data[o+3]=Math.round(data[o+3]*alpha);}return {...img,data};};
// Grow a silhouette by n pixels in one color, for sticker edges.
function rimmed(img,color,n){const out={width:img.width+n*2,height:img.height+n*2,data:Buffer.alloc((img.width+n*2)*(img.height+n*2)*4)},t=tint(img,color,1);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(i*i+j*j<=n*n+.5)paste(out,t,n+i,n+j);return paste(out,img,n,n);}
// Darken the silhouette's own edge in its own hue.
function edge(img,color,strength=.85){const src=Buffer.from(img.data),c=hex(color),{width:W,height:H}=img,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&src[(y*W+x)*4+3]>200;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(x,y)&&!(on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1)))for(let q=0;q<3;q++){const o=(y*W+x)*4+q;img.data[o]=Math.round(mix(src[o],c[q],strength));}return img;}
async function vector(w,h,d,body){const W=w*d,H=h*d,{data,info}=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,width:info.width,height:info.height};}

// Distances: positive inside.
const roundBox=(x,y,x0,y0,x1,y1,r)=>{const a=Math.abs(x-(x0+x1)/2)-(x1-x0)/2+r,b=Math.abs(y-(y0+y1)/2)-(y1-y0)/2+r;return r-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0);};
const polygon=points=>(x,y)=>{let d=Infinity,inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,ay]=points[i],[bx,by]=points[j],ex=bx-ax,ey=by-ay,t=clamp(((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1));d=Math.min(d,Math.hypot(x-ax-ex*t,y-ay-ey*t));if(ay>y!==by>y&&x<ex*(y-ay)/ey+ax)inside=!inside;}return inside?d:-d;};
const bezier=(...curves)=>curves.flatMap(([a,b,c,d])=>Array.from({length:14},(_,i)=>{const t=i/14,u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);}));
const dome=(d,r,h)=>{const t=clamp(d/r);return h*Math.sqrt(1-(1-t)**2);};
// Row of thread stitches: s along the seam, v across it. Returns raised height or a small needle hole.
const stitch=(s,v,pitch=6,length=3.4,half=.62)=>{const m=((s%pitch)+pitch)%pitch-pitch/2,k=Math.max(0,Math.abs(m)-length/2+half),r=Math.hypot(k,v);if(r<half)return {z:.55*Math.sqrt(1-(r/half)**2)+.12};return Math.hypot(Math.abs(m)-length/2-.35,v)<.5?{hole:true}:null;};

const W=247,H=320;
const cream={ramp:PAPER,tone:.8};
function filmColor(x,y){
 const i=(x-12)/2,j=(y-12)/2,t=(i*.9+j*.65)/58+.42*Math.sin(j/19+i/37)+.3*Math.sin(i/15-j/27)+2,q=(t%1)*7,X=Math.floor(x*2),Y=Math.floor(y*2);
 const step=Math.floor(q*5+BAYER[(Y%4)*4+X%4]*.7+.5)/5,n=Math.floor(step),f=step-n,a=FILM[n%7],b=FILM[(n+1)%7];return a.map((v,c)=>mix(v,b[c],f));
}
// Cover shell shared by both covers: piping, padded vinyl border with two stitched seams, then film.
function cover(){
 const img=relief(W,H,2,(x,y)=>{
  const e=roundBox(x,y,0,0,W,H,9);if(e<0)return null;
  if(e<4){const v=(e-2)/2.05;return {z:1.9*Math.sqrt(Math.max(0,1-v*v)),ramp:GREEN,tone:.42,gloss:.5,shine:18};}
  if(x>12&&x<236&&y>12&&y<308){
   const b=Math.min(x-12,236-x,y-12,308-y),z=1.1+.6*smooth(0,11,b)+.5*smooth(0,11,b)*Math.sin(x/19+1.2*Math.sin(y/31))*Math.sin(y/23-x/50)+.05*noise(x/5,y/5,4);
   const sweep=Math.exp(-(((x*.8+y*.6-62)/11)**2))*smooth(0,5,b)*.34+Math.exp(-(((x*.8+y*.6-86)/4)**2))*smooth(0,5,b)*.18+Math.exp(-(((x*.8+y*.6-345)/8)**2))*smooth(0,5,b)*.16;
   return {z,rgb:filmColor(x,y),lift:sweep};
  }
  const pad=.5+1.3*Math.sqrt(Math.max(0,1-((e-8.1)/4.3)**2)),wear=noise(x/9,y/9,12),vert=Math.min(x,W-x)<Math.min(y,H-y),s=vert?y-1:x+.5;
  let z=pad+.05*noise(x*1.6,y*1.6,2);
  if(e<11.6)for(const seam of [6.4,10.1]){const v=e-seam;z-=.16*Math.exp(-v*v*2);const t=stitch(s+(seam>8?3:0),v,6,3.2,.48);if(t?.hole)return {z:z-.1,ramp:GREEN,tone:.6};if(t)return {z:z+t.z*.45,...cream};}
  // Thin welt where the film is sealed into the vinyl.
  return {z,ramp:GREEN,tone:.7+(wear>.8?(wear-.8)*.5:0)-smooth(11.2,12.4,e)*.22,gloss:.32,shine:16};
 },{reach:4});
 return edge(img,'#2b5434',.8);
}
function toothSprite(d){return renderSolid({width:18,height:22,density:d,outline:'#4f4a38',tilt:4,dither:.35,parts:[{shape:blend(3,ellipsoid(5.7,6.7,0,4.8,5.5,4),ellipsoid(12.3,6.7,0,4.8,5.5,4),ellipsoid(9,9.2,0,7,5.6,4),capsule([5.4,11,0],[4.9,19.4,0],3,1.25),capsule([12.6,11,0],[13.1,19.4,0],3,1.25)),ramp:TOOTH,gloss:.55,shine:30}]});}
const STAR=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?4.1:8.1;return [9+Math.cos(a)*r,9.4+Math.sin(a)*r];});
function starSprite(d,ramp=PINK,tone=.76,rim='#a85c8c',inner=null){const dist=polygon(STAR),small=polygon(STAR.map(([x,y])=>[9+(x-9)*.5,9.4+(y-9.4)*.5]));return edge(relief(18,18,d,(x,y)=>{const e=dist(x,y)+.85;if(e<0)return null;return {z:dome(e,3.6,2.2),ramp:inner&&small(x,y)>-.3?inner:ramp,tone:inner&&small(x,y)>-.3?.8:tone,gloss:.45,shine:26};}),rim,.85);}
function heartSprite(d){const dist=polygon(bezier([[8,15],[5.6,13],[1.7,9.8],[1.7,6.2]],[[1.7,6.2],[1.7,2.6],[6.3,1.7],[8,4.9]],[[8,4.9],[9.7,1.7],[14.3,2.6],[14.3,6.2]],[[14.3,6.2],[14.3,9.8],[10.4,13],[8,15]]));return edge(relief(17,16,d,(x,y)=>{const e=dist(x,y)+.7;return e<0?null:{z:dome(e,4.6,2.6),ramp:GREEN,tone:.77,gloss:.6,shine:26};}),'#3f7046',.9);}

const LETTERS={b:'M1 0 V18 M1 10 Q12 3 12 12 Q12 21 1 18',y:'M0 7 L5 17 L11 7 M5 17 L2 25',t:'M5 0 V16 Q5 20 10 17 M0 7 H11',e:'M1 12 H12 Q11 3 4 7 Q-2 12 2 17 Q7 21 12 16',h:'M1 0 V18 M1 11 Q11 3 11 18'};
const word=(stroke,width,dx=0,dy=0,opacity=1)=>`<g transform="translate(${51+dx} ${105+dy}) rotate(-4)" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${[...'bbyteeth'].map((l,i)=>`<path transform="translate(${i*17} ${i%3-1})" d="${LETTERS[l]}"/>`).join('')}</g>`;
const twinkle=(x,y,r,fill,waist=.14)=>`<path d="M${x} ${y-r} Q${x+r*waist} ${y-r*waist} ${x+r} ${y} Q${x+r*waist} ${y+r*waist} ${x} ${y+r} Q${x-r*waist} ${y+r*waist} ${x-r} ${y} Q${x-r*waist} ${y-r*waist} ${x} ${y-r} Z" fill="${fill}"/>`;
async function marks(){
 const img=await vector(W,H,2,word('#ffffff',2.2,.45,.6,.55)+word(INK,2.15)+[[188,52,.6],[42,192,.7],[187,216,.55]].map(([x,y,s])=>twinkle(x+s+.35,y-s+.45,7*s+.6,'#ffffff')+twinkle(x+s,y-s,7*s+.6,INK)).join(''));
 const place=(sprite,x,y)=>{paste(img,tint(sprite,'#4a3a5c',.28),x+2,y+2);paste(img,sprite,x,y);};
 // Pink check sticker: glossy vinyl, thin plum edge, one lifted corner.
 const a=8*Math.PI/180,c=Math.cos(a),s=Math.sin(a),check=relief(34,30,2,(x,y)=>{const X=x-3,Y=y-6,u=X*c-Y*s,v=X*s+Y*c,e=roundBox(u,v,-1,-1,26,20,1.6);if(e<0)return null;
  const peel=u+v-39;if(peel>0&&peel<=7){if(peel>4)return null;return {z:1.6-peel*.3,ramp:PAPER,tone:.86-peel*.05};}
  if(e<.75)return {z:.3,ramp:PINK,tone:.16};const odd=(Math.floor(u/4)+Math.floor(v/4))%2===0;
  const lift=Math.exp(-(((u*.8+v*.6-7)/2.2)**2))*.16;return {z:.3+dome(e-.75,1.3,.5),ramp:odd?PINK:PAPER,tone:(odd?.5:.82)+lift+(peel>-3?-.12:0),gloss:.15};});
 place(check,(28-3)*2,(38-6)*2);
 const big=rimmed(starSprite(1.7,PAPER,.78,PLUM,PINK),PLUM,2),small=rimmed(starSprite(1.2,PINK,.6,PLUM,PAPER),PLUM,1);
 place(big,(36-7.65)*2-2,(264-7.65)*2-2);place(small,(49-5.4)*2-1,(271-5.4)*2-1);
 place(rimmed(toothSprite(1.5556),INK,1),197*2-1,270*2-1);
 return img;
}
function insideCover(){return edge(relief(W,H,2,(x,y)=>{const e=roundBox(x,y,0,0,W,H,9);if(e<0)return null;if(e<3.6)return {z:1.7*Math.sqrt(Math.max(0,1-((e-1.8)/1.85)**2)),ramp:GREEN,tone:.42,gloss:.45,shine:18};
 const s=Math.min(x,W-x)<Math.min(y,H-y)?y-1:x+.5;
 if(e<9.4){const v=e-6.4,z=.5+Math.sqrt(Math.max(0,1-((e-6.4)/3.1)**2)),t=stitch(s,v,6,3.2,.5);if(t?.hole)return {z:z-.1,ramp:GREEN,tone:.58};if(t)return {z:z+t.z*.45,...cream};return {z:z+.1*noise(x*1.6,y*1.6,2),ramp:GREEN,tone:.7,gloss:.25,shine:16};}
 // Endpaper: pale green with a small woven diamond print.
 if(e<12)return {z:.2,ramp:GREEN,tone:.5+(e-9.4)*.05};
 const u=(x+y)/9,v=(x-y)/9,line=Math.min(Math.abs(u-Math.round(u)),Math.abs(v-Math.round(v)))*9,dot=Math.hypot(u-Math.floor(u)-.5,v-Math.floor(v)-.5)*6.4;
 return {z:.45+.12*noise(x*1.2,y*1.2,6),ramp:GREEN,tone:.86-(line<.45?.09:0)-(dot<.9?.09:0)-(1-smooth(12,18,e))*.08};
 }),'#2b5434',.8);}
function paperStack(){return relief(225,300,2,(x,y)=>{
 const side=Math.min(x,225-x),low=300-y,depth=Math.max(5-side*1.7,6-low);
 if(depth<=0)return {z:.08*noise(x/1.4,y/1.4,9),ramp:PAPER,tone:.82-.05*(1-smooth(0,16,Math.min(side-2.9,low-6)))+.03*(noise(x/14,y/14,3)-.5)};
 // Leaf edges: fine uneven lines, darker as they go down the stack.
 const bottom=6-low>=5-side*1.7,s=bottom?x:y,line=bottom?low:side*2,wave=line+.25*noise(s/11,Math.floor(line),7),leaf=Math.floor(wave),within=wave-leaf;
 return {z:0,ramp:PAPER,tone:.72-.045*depth+(within<.45?-.24:.06)+.1*(noise(leaf*3.7,s/20,5)-.5)};
 });}
function deskWood(){
 const w=256,h=128,wrap=(v,n)=>((v%n)+n)%n,near=(v,n)=>{v=wrap(v,n);return v>n/2?v-n:v;};
 // Value noise whose lattice repeats across the tile.
 const loop=(x,y,cx,cy,seed)=>{const nx=Math.round(w/cx),ny=Math.round(h/cy),X=x/w*nx,Y=y/h*ny,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),n=(a,b)=>noise(wrap(a,nx),wrap(b,ny),seed);return mix(mix(n(i,j),n(i+1,j),s),mix(n(i,j+1),n(i+1,j+1),s),t);};
 const knots=[[182,24,3.1,2.5],[66,71,3.7,2.3],[232,112,1.9,2.2],[118,8,1.4,2]],scars=[[20,107.5,24,.5],[142,58,15,-.35],[86,118,11,.25],[206,82,19,.2]];
 return relief(w,h,2,(x,y)=>{
  const dA=near(y-31.5,h),dB=near(y-96.5,h),seam=Math.min(Math.abs(dA),Math.abs(dB)),plank=y>=31.5&&y<96.5?1:0;
  // One staggered end joint in each plank.
  const end=Math.abs(near(x-(plank?150:34),w)),board=plank*2;
  if(seam<.42||end<.32)return {z:0,ramp:WOOD,tone:seam<.42?.06:.12};
  let flow=y+1.8*(loop(x,y,64,32,21)-.5)*smooth(0,9,seam),knot=0,ring=0;
  for(const [kx,ky,r,stretch] of knots){const dx=near(x-kx,w)/stretch,dy=near(y-ky,h),q=Math.hypot(dx,dy)+.5*(loop(x,y,8,4,5)-.5);if(q<r){knot=1-q/r;ring=Math.sin(q*5.2);}else flow-=dy*r*r/(q*q)*smooth(1,8,seam)*clamp(2-q/14);}
  const bx=x+board*57,fine=loop(bx,flow,32,.8,31+board),mid=loop(bx,flow,64,2.6,41+board),broad=loop(bx,flow,85,8,51+board),pore=loop(bx,flow,9,.55,61+board);
  let tone=.5+(plank?-.012:.015)+(fine-.5)*.27+(mid-.5)*.21+(broad-.5)*.12+(loop(x,y,64,43,71)-.5)*.07;
  if(pore>.86)tone-=.1;
  if(knot)tone=.36-.17*smooth(.45,1,knot)+ring*.05+(fine-.5)*.08;
  // Handled edges: worn slightly pale, with a few old scratches.
  tone+=.07*Math.exp(-seam/1.2)*loop(x,y,11,64,81);
  for(const [sx,sy,len,lean] of scars){const dx=near(x-sx,w);if(dx>0&&dx<len&&Math.abs(near(y-sy,h)-dx/len*lean*3)<.3)tone+=.13*Math.sin(dx/len*Math.PI);}
  return {z:.6*smooth(.3,1.7,seam)*smooth(.2,1.2,end)-(pore>.86?.05:0)-(knot?.1:0),ramp:WOOD,tone};
 },{dither:.35,relief:.4,reach:1.5});
}
function spine(){return edge(relief(7,320,4,(x,y)=>{if(roundBox(x,y,0,0,247,320,9)<0)return null;const e=roundBox(x,y,0,0,247,320,9);
 // Rolled back with a pressed hinge on the right.
 const roll=x<5.4?2.3*Math.sqrt(Math.max(0,1-((x-2.6)/3)**2)):.5,z=roll*smooth(-.6,2.6,e)+(x>5.9?.5*smooth(5.9,6.5,x):0)+.07*noise(x*2.4,y*2.4,6);
 const t=y>10&&y<310?stitch(y-1,x-2.4,6,3.4,.5):null;if(t?.hole)return {z:z-.5,ramp:GREEN,tone:.3};if(t)return {z:z+t.z*.8,...cream,tone:.76};
 return {z,ramp:GREEN,tone:x>5.9?.64:.5,gloss:.35,shine:14};}),'#2b5434',.75);}
function clasp(){
 const img=edge(relief(35,25,4,(x,y)=>{
  const bar=roundBox(x,y,28.6,0,35,25,2.4),strap=roundBox(x,y,0,4,34,21.5,3.2);
  if(bar>=0)return {z:1.6+dome(bar,2.6,1.7),ramp:PINK,tone:.6,gloss:.4,shine:20};
  if(strap<0||x>30)return null;
  let z=dome(strap,2.4,1.5);const v=strap-2.2,along=y<8||y>17.5?x:y+1;
  const t=stitch(along,v,3.4,2,.34);z-=.25*Math.exp(-v*v*7);
  if(t?.hole)return {z:z-.3,ramp:PINK,tone:.5};if(t)return {z:z+t.z*.7,ramp:PAPER,tone:.88};
  return {z:z+.06*noise(x*2.5,y*2.5,3),ramp:PINK,tone:.72,gloss:.35,shine:20};}),'#8f4e79',.9);
 const t=rimmed(toothSprite(2.2),'#5a4a44',1);paste(img,tint(t,PLUM,.45),18*4+1,6.6*4+2);return paste(img,t,18*4-1,6.6*4-1);
}
function anchor(){return edge(relief(9,25,4,(x,y)=>{const e=roundBox(x,y,0,0,9,25,2.4);if(e<0)return null;let z=dome(e,2.6,1.8);
 // Domed rivets hold the clasp loop.
 for(const cy of [4.6,20.4]){const r=Math.hypot(x-4.5,y-cy);if(r<1.55)return {z:z+dome(1.55-r,1.5,1.1)+.2,ramp:METAL,tone:.66,gloss:.6};if(r<2)z-=.35;}
 const t=y>7.5&&y<17.5?stitch(y-.9,x-4.5,3.4,2,.34):null;if(t?.hole)return {z:z-.3,ramp:PINK,tone:.5};if(t)return {z:z+t.z*.7,ramp:PAPER,tone:.88};
 return {z,ramp:PINK,tone:.72,gloss:.35,shine:20};}),'#8f4e79',.9);}
function ribbon(){return edge(relief(7,25,4,(x,y)=>{if(x<.25||x>6.75||y>24.8-Math.max(0,3.4-Math.abs(x-3.5))*1.05)return null;
 const rib=Math.min(x-.25,6.75-x),fold=.5*Math.sin(x*.95+.4+.2*Math.sin(y/6))+.3*Math.sin(y/3.6+x*.35);
 return {z:fold-(rib>.8&&rib<1.1?.12:0),ramp:PINK,tone:.72-.18*Math.exp(-y/1.6)+.05*Math.sin(y/2.2),gloss:.3,shine:12};}),'#b0628f',.85);}
function ringChain(){
 // Oval link: a torus stretched along y, seen from the front or edge on.
 const link=(cy,edgeOn)=>p=>{const q=edgeOn?p[2]:p[0]-8,o=edgeOn?p[0]-8:p[2],v=Math.max(0,Math.abs(p[1]-cy)-1.35);return Math.hypot(Math.hypot(q,v)-1.25,o)-.52;};
 return renderSolid({width:16,height:54,density:4,outline:'#55655a',dither:.35,parts:[{shape:torus(8,5.2,0,3.95,1.02,'z'),ramp:METAL,gloss:.8,shine:26},{shape:union(...Array.from({length:11},(_,i)=>link(11.6+i*3.98,i%2===0))),ramp:METAL,gloss:.8,shine:22}]});
}
function pageCorner(){const chevron=(x,y)=>Math.min(...[[10.2,8.4,12.6,10.6],[12.6,10.6,10.2,12.8]].map(([a,b,c,d])=>{const t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2));return Math.hypot(x-a-(c-a)*t,y-b-(d-b)*t);}));
 return relief(16,16,4,(x,y)=>{const curve=.9*Math.sin(clamp((x-y+16)/32)*Math.PI),f=(x+y-16)/Math.SQRT2+curve-.5;
  // Soft shadow the lifted corner drops on the page.
  if(f<0)return f>-1.6&&x>.4&&y>.4?{z:0,ramp:[PLUM,PLUM],alpha:.26*(1+f/1.6)**1.5}:null;
  if(f<.42)return {z:1,ramp:PINK,tone:.5};
  if(chevron(x,y)<.5)return {z:1,ramp:GREEN,tone:.3};
  if(x>15.72||y>15.72)return {z:1,ramp:PAPER,tone:.12};
  // Rolled along the fold, flattening toward the corner.
  return {z:1+1.5*Math.sin(clamp(f/4.4)*Math.PI/2)+.07*noise(x*1.5+y*1.5,(x-y)*.5,8),ramp:PAPER,tone:.76-.16*smooth(3,11,f)-.1*(f>3.4&&f<4.1?1:0)};
 });}
function starSheet(){return vector(32,24,4,['#DCEBD8','#F6F2DC','#FFC9EB'].map((color,row)=>[1.9,2.8,3.9,3.1].map((r,i)=>{const x=i*8+4,y=row*8+4;return (i===3?`<g transform="rotate(45 ${x} ${y})">${twinkle(x,y,r*.62,color)}</g>`:'')+twinkle(x,y,r,color,i?.1:.24)+`<circle cx="${x}" cy="${y}" r="${r*.15}" fill="#ffffff"/>`;}).join('')).join(''));}
function icons(){
 const s=(d,w=1.1)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,f=d=>`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>`;
 const horn=f('M.6 2.6 H1.9 L4 .75 V6.25 L1.9 4.4 H.6 Z');
 const cells=[s('M.65 .65 H6.35 V6.35 H.65 Z')+f('M2.6 2.6 H4.4 V4.4 H2.6 Z'),s('M.9 .9 L6.1 6.1 M6.1 .9 L.9 6.1',1.25),s('M3.9 .7 L1 3.5 L3.9 6.3',1.25),s('M2.6 .7 L5.5 3.5 L2.6 6.3',1.25),
  `<circle cx="2.9" cy="2.9" r="2.3" fill="none" stroke="${INK}" stroke-width="1.05"/><path d="M4.75 4.75 L6.9 6.9" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M2.9 1.95 V3.85 M1.95 2.9 H3.85" stroke="${INK}" stroke-width=".6" stroke-linecap="round"/>`,
  s('M1.4 3.5 H6.1',1.3),s('M1.5 1.75 A2.75 2.75 0 1 1 .85 4.4')+f('M.75 .5 L.75 2.75 L3 2.75 Z'),
  s('M.75 .65 H6.25 V6.35 H.75 Z')+s('M2.15 .8 V6.2',.7)+s('M3.4 2.2 H5 M3.4 3.5 H5 M3.4 4.8 H5',.7),
  horn+s('M5.1 2.3 Q6 3.5 5.1 4.7 M6.2 1.2 Q7.9 3.5 6.2 5.8',.75),
  s('M3.5 1.5 Q2.2 .6 .65 1 V5.5 Q2.2 5.1 3.5 6 Q4.8 5.1 6.35 5.5 V1 Q4.8 .6 3.5 1.5 V6',.9),
  twinkle(3.5,3.5,3.4,INK,.24),horn+s('M5.3 2.4 L7.3 4.6 M7.3 2.4 L5.3 4.6',.8),
  `<rect x=".65" y=".6" width="3.6" height="5.8" rx=".7" fill="none" stroke="${INK}" stroke-width=".95"/>`+s('M2.1 5.1 H2.8',.55)+s('M5.6 3.5 H7.3 M5.5 2 L6.9 .8 M5.5 5 L6.9 6.2',.7)];
 return vector(104,8,4,cells.map((c,i)=>`<svg x="${i*8}" y="0" width="8" height="8" viewBox="0 0 8 8">${c}</svg>`).join(''));
}
function player(){
 const plus=(x,y,cx)=>{const a=Math.abs(x-cx),b=Math.abs(y-62);return Math.max(Math.min(3-a,1.05-b),Math.min(1.05-a,3-b));};
 return edge(relief(55,75,4,(x,y)=>{
  const e=roundBox(x,y,0,0,55,75,5.2);if(e<0)return null;
  if(e<.75)return {z:0,ramp:PINK,tone:e<.4?.1:.2};
  let z=dome(e-.75,4.2,2.6),tone=.72;
  const bezel=roundBox(x,y,7,7,48,54,1.6);
  if(bezel>0){
   if(bezel<1)return {z:z-.5*smooth(0,.7,bezel),ramp:PINK,tone:.27};
   if(bezel<2)return {z:1.7+.5*Math.sin((bezel-1)*Math.PI),ramp:GREEN,tone:.42,gloss:.3};
   const X=x-9,Y=y-9,scan=Math.floor(y*4)%4===0?-.03:0,glare=.13*smooth(1,-1,Math.abs(X*.9+Y*.55-9)-3)+.06*smooth(.6,-.6,Math.abs(X*.9+Y*.55-15)-.8);
   return {z:1.2,ramp:SCREEN,tone:.33+scan+glare*(1-Y/60)+(y<11?.05:0)};
  }
  if(bezel>-.9)z-=.3*(1+bezel/.9);
  for(const cx of [12,43]){const p=plus(x,y,cx);if(p>0)return {z:z+dome(p,.9,1),ramp:LILAC,tone:.64,gloss:.4};if(p>-.4)return {z:z-.5,ramp:PINK,tone:.4};}
  const plate=roundBox(x,y,18,59,37,72,1.8);
  if(plate>0){if(plate<.8)return {z:z-.6,ramp:PINK,tone:.16};const key=roundBox(x,y,21,62,34,70,1.5);
   if(key>0){const line=Math.hypot(Math.max(0,Math.abs(x-27.5)-3),y-64.7);return {z:z+.5+dome(key,1.6,1.2)-(line<.5?.3:0),ramp:PINK,tone:line<.5?.95:.76,gloss:.3};}
   return {z:z+dome(plate-.8,1.2,.5)-(key>-.45?.4:0),ramp:PINK,tone:.56,gloss:.25};}
  // Seam under the screen, speaker slots and the top slider.
  if(Math.hypot(Math.max(0,Math.abs(x-27.5)-18.2),y-55.6)<.45)return {z:z-.7,ramp:PINK,tone:.5};
  for(const cx of [7.7,47.3])for(let k=0;k<3;k++)if(Math.hypot(Math.max(0,Math.abs(x-cx)-1.8),y-67.2-k*1.5)<.4)return {z:z-.8,ramp:PINK,tone:.26};
  const slider=roundBox(x,y,22,1,32,3.1,.9);if(slider>0)return {z:z+dome(slider,.8,.8),ramp:PINK,tone:.52,gloss:.3};
  return {z,ramp:PINK,tone:tone+.05*smooth(20,-10,x+y*.35)-.05*smooth(45,75,x*.6+y*.6),gloss:.4,shine:20};
 }),'#5f3355',.7);
}
function grain(){
 const n=32,img={width:n,height:n,data:Buffer.alloc(n*n*4)},rand=(i,k)=>{const v=Math.sin(i*91.7+k*37.3)*43758.5453;return v-Math.floor(v);};
 const dot=(x,y,c,a)=>{const o=((((Math.round(y)%n)+n)%n)*n+((Math.round(x)%n)+n)%n)*4;img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=Math.max(img.data[o+3],a);};
 for(let i=0;i<15;i++){let x=rand(i,1)*n,y=rand(i,2)*n,a=rand(i,3)*Math.PI*2;const pale=i%3===0,len=3+rand(i,4)*5;for(let s=0;s<len;s++){dot(x,y,pale?[255,255,255]:[62,44,36],pale?20:s===0||s>len-1?4:7);x+=Math.cos(a);y+=Math.sin(a);a+=(rand(i,5)-.5)*.5;}}
 for(let i=0;i<26;i++)dot(rand(i,7)*n,rand(i,8)*n,i%4?[32,53,36]:[255,255,255],i%4?5:16);
 return img;
}
export async function bookArt(){
 const shell=cover(),mark=await marks(),front=paste({...shell,data:Buffer.from(shell.data)},mark);
 const list=[['front-cover',W,H,2,front],['cover-marks',W,H,2,mark],['back-cover',W,H,2,shell],['inside-cover',W,H,2,insideCover()],['paper-stack',225,300,2,paperStack()],['desk-wood',256,128,2,deskWood()],
  ['spine',7,320,4,spine()],['clasp',35,25,4,clasp()],['clasp-anchor',9,25,4,anchor()],['tooth',18,22,4,toothSprite(4)],['star',18,18,4,starSprite(4)],['heart',17,16,4,heartSprite(4)],['ribbon',7,25,4,ribbon()],['ring-chain',16,54,4,ringChain()],['page-corner',16,16,4,pageCorner()],['stars',32,24,4,await starSheet()],['icons',104,8,4,await icons()],['mp3',55,75,4,player()],['grain',16,16,2,grain()]];
 return list.map(([name,width,height,density,{data}])=>({name,width,height,density,data}));
}
