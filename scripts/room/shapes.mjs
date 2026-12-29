// The desk objects as whole solids. Most come straight from scripts/art (their drawings are already modelled there); this file
// catches those shapes instead of drawing them, then fills in what a picture never showed: backs, far sides and undersides.
import {registerHooks} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
registerHooks({load(url,context,next){if(!url.endsWith('/scripts/art/render.mjs'))return next(url,context);const s=fs.readFileSync(fileURLToPath(url),'utf8'),k='export function renderSolid(options){';if(!s.includes(k))throw Error('render.mjs changed');return {format:'module',shortCircuit:true,source:s.replace(k,k+'if(globalThis.CAUGHT){const d=options.density||2,W=Math.round(options.width*d),H=Math.round(options.height*d);CAUGHT.push(options);return {data:Buffer.alloc(W*H*4),width:W,height:H};}')};}});
const art='../art/',R=await import(art+'render.mjs'),{box,cylinder,sphere,capsule,ellipsoid,union,blend,cut,intersect,turn,noise}=R;
const {propArt}=await import(art+'props.mjs'),{toyArt}=await import(art+'toys.mjs'),{geekbar}=await import(art+'gadgets.mjs');
const caught=async f=>{globalThis.CAUGHT=[];await f();const c=CAUGHT;globalThis.CAUGHT=null;return c;};
const P=await caught(propArt),T=await caught(toyArt),G=await caught(geekbar);
const [jarIn,jarGlass,jarLid,,,grinder,grinderTop,,pipe,,lighter,lighterLid,muscle,hotrod,tray,head]=P,[jester,,,,narwhal,egg,,bear,cub,tulip,teethIn,teethBack,teethFront]=T;
// Move a whole part (its shape, bumps and pattern together). f: point -> point in the part's own space; g does the same to directions.
const via=(part,f,g=n=>n)=>({...part,shape:p=>part.shape(f(p)),bump:part.bump&&(p=>part.bump(f(p))),paint:part.paint&&((p,n)=>part.paint(f(p),g(n))),opal:typeof part.opal==='function'?p=>part.opal(f(p)):part.opal});
const round=cx=>part=>via(part,([x,y,z])=>[2*cx-x,y,-z],([x,y,z])=>[-x,y,-z]),both=part=>via(part,([x,y,z])=>[x,y,Math.abs(z)],([x,y,z])=>[x,y,Math.abs(z)]),shift=(part,dy)=>via(part,([x,y,z])=>[x,y-dy,z]);
const quarter=(cx,s)=>part=>via(part,([x,y,z])=>[cx+s*z,y,-s*(x-cx)],([x,y,z])=>[s*z,y,-s*x]);
const repaint=(part,f)=>({...part,paint:(p,n)=>f(p,n,part.paint)}),scale=(s,k)=>p=>s(p)*k;
const SNOW=['#6f6678','#9d95a8','#c6c0ce','#e2dee7','#f4f2f6','#ffffff'],GLAZE=['#8f3f2a','#b9511f','#d96722','#ee7a2a','#f5934a','#f9b071','#ffd3a6','#fff1e0'],PANE=['#35506e','#4f7596','#75a3c6','#9fd0f5','#c9e8ff'],GRILLE=['#141116','#211c24','#322b36','#4a4250'];
const car=c=>({...c,cell:.3,parts:c.parts.map(both).map((p,i)=>i===1?repaint(p,(q,n,old)=>Math.abs(n[0])>.45&&n[1]<-.2&&q[1]>1.75&&q[1]<3.75&&Math.abs(q[2])<1.75?PANE:old?.(q,n)):i===0?repaint(p,(q,n,old)=>n[0]<-.6&&Math.abs(q[2])<1.35&&q[1]>4.5&&q[1]<5.8?GRILLE:old?.(q,n)):p)});
const tailed=(b,k)=>({...b,cell:.5,fuzz:.05,parts:[...b.parts,{...b.parts[6],paint:null,shape:ellipsoid(12*k,24.6*k,-6*k,2*k,1.9*k,1.8*k)}]});
// The cat was painted flat, so her body is modelled here: sitting, chest to the left front, tail round the right side.
function cat(){const BLACK=['#060507','#0c0a0e','#141117','#1f1a22','#2e2730','#453b46','#6f626e'],GINGER=['#4d1f0d','#84390f','#b95a18','#df8029','#f5a245','#ffc67c','#ffe6b8'],WHITE=['#7d6c78','#ab99a2','#d6c8cb','#f0e6e4','#fbf5f1','#ffffff'],PINK=['#6b3a44','#b8747c','#cf9096'];
 const fur=p=>.42*noise(p[0]*1.9+p[2]*1.3,p[1]*.75+p[2]*.4,3)+.16*noise(p[0]*4+p[2]*3,p[1]*2,5),ragged=p=>.35*noise(p[0]*2+p[2],p[1]*2-p[2],8);
 const spots=[[12.9,6.4,2,2.3,2.6,3.4],[5.6,10.9,3,1.5,1.7,2.5],[17.8,15.6,0,2,2.2,3],[19.6,21.4,1,1.6,2,3],[17.6,19.4,3.4,2,1.6,2],[9.2,16.4,4,1.3,1.7,2],[12.2,15.8,5,1.5,1.9,2],[22.3,18.4,0,2.8,1.7,3],[13.6,17.4,-6.5,3.1,2.6,3],[7.6,20.6,-4,2.4,2.2,3],[16.4,23.4,-7,2.4,2,3],[9,6.2,-1.8,2.2,2.2,2]];
 const coat=p=>spots.some(([x,y,z,a,b,c])=>Math.hypot((p[0]-x)/a,(p[1]-y)/b,(p[2]-z)/c)+1.5*noise(p[0]*.55+p[2]*.4,p[1]*.6-p[2]*.45,21)+ragged(p)<1.75)?GINGER:null,ear=(a,b)=>{const s=capsule(a,b,2.1,.3);return p=>s([p[0],p[1],a[2]+(p[2]-a[2])*1.7])/1.7;},tail=[[17,24.4,-4],[20.6,24.4,-2.6],[22.4,21.6,-1.2],[22,17.8,-.4],[22.6,14.9,0]],q=[1.7,2.3,2.5,2.2,1.4];
 const F={ramp:BLACK,bump:fur,paint:coat,gloss:.12,rim:.3};
 return {width:26,height:28,tilt:0,ambient:.36,cell:.5,sprite:{low:.42,high:.7},fuzz:.1,dim:.84,parts:[
  {...F,shape:blend(1.6,ellipsoid(11.2,17.6,0,5,7,4.8),ellipsoid(13.6,20.4,-3,6.2,6.6,5.8),ellipsoid(10.4,15,1.9,4.6,3.8,3.6))},
  {...F,shape:blend(.8,ellipsoid(17,22,.6,4,4.7,3.8),ellipsoid(10.4,22.6,-5.4,3.6,4.4,3.6))},
  {...F,shape:union(...tail.slice(1).map((b,i)=>capsule(tail[i],b,q[i],q[i+1])))},
  {...F,shape:union(capsule([12.7,16.5,2.6],[12.3,25,3.6],2,1.6),capsule([8.7,16.5,2.6],[8.3,25,3.8],2,1.6)),paint:p=>p[1]>22.1+ragged(p)*3?WHITE:coat(p)},
  {ramp:WHITE,bump:p=>fur(p)*.4,shape:union(ellipsoid(11.9,26.1,4.8,2,1.35,2.3),ellipsoid(7.9,26.1,5,2,1.35,2.3),ellipsoid(15.6,26.2,3.8,2.9,1.3,1.6),ellipsoid(9,26.2,-6.4,2.2,1.2,1.8))},
  {...F,shape:union(ear([7,5.9,1.6],[5.4,2.2,1.4]),ear([13.3,5.9,1.6],[15,2.2,1.4])),paint:(p,n)=>n[2]>.55&&p[1]<6.4&&p[1]>3.2?PINK:coat(p)},
  {...F,shape:blend(1,ellipsoid(10.2,8.7,2,5.2,4.6,4.4),ellipsoid(7.1,10.5,3.2,2.6,2.1,2.4),ellipsoid(13.3,10.5,3.2,2.6,2.1,2.4),ellipsoid(9.95,10.9,4.9,2,1.5,1.8))}]};}
// The music player: a rounded slab, sunken glass, a raised heart button and pads. Its face is the drawing itself.
function phone(){const PINK=['#7a2f62','#a84a86','#d86aa8','#fb93cd','#ffb0dc','#ffcdea','#fff0f8'],slab=(x,y,a,b,c,r,e)=>p=>{const X=Math.abs(p[0]-x)-a+r,Y=Math.abs(p[1]-y)-b+r,d=Math.hypot(Math.max(X,0),Math.max(Y,0))+Math.min(Math.max(X,Y),0)-r+e,Z=Math.abs(p[2])-c+e;return Math.min(Math.max(d,Z),0)+Math.hypot(Math.max(d,0),Math.max(Z,0))-e;};
 return {width:56,height:92,tilt:0,ambient:.46,cell:.93,flat:true,sprite:{low:.72,high:.9},opal:{keep:.16,lift:.34,turns:1.7,seed:3},parts:[{gloss:.6,shine:40,rim:.3,ramp:PINK,opal:true,shape:cut(slab(28,46,27.5,45.5,3.6,8.6,1.7),p=>{const s=slab(28,41,19.6,30.8,9,2.6,.2);return Math.max(s(p),2.9-p[2]);})},{gloss:.9,ramp:PINK,opal:true,shape:ellipsoid(28,82.5,3.1,9,5.8,1.6)},{gloss:.5,ramp:PINK,opal:true,shape:union(...[11.6,44.4].flatMap(x=>[box(x,80,3.4,1.3,3.5,.9,.3),box(x,80,3.4,3.5,1.3,.9,.3)]))}]};}
export const OBJECTS={
 // Buds on every side of the jar, not only the ones that showed.
 jar:{...jarIn,cell:.5,parts:[...jarIn.parts,...jarIn.parts.map(round(11)),...jarIn.parts.map(quarter(11,1)),...jarIn.parts.map(quarter(11,-1)),{...jarIn.parts[0],shape:union(...Array.from({length:9},(_,i)=>ellipsoid(11+Math.sin(i*.698)*5.7,24.9+i%2*.3,Math.cos(i*.698)*5.7,2.7,2.5,2.7)))},...jarLid.parts],glass:{shape:jarGlass.parts[0].shape,alpha:.12},ambient:.3},
 grinder:{...grinder,cell:.6,parts:[...grinder.parts,...grinderTop.parts]},
 lighter:{...lighter,flat:true,height:28.9,cell:.5,parts:[...lighter.parts.map(p=>shift(p,5.36)),{...lighterLid.parts[0],shape:intersect(lighterLid.parts[0].shape,p=>p[1]-5.42)}].map(part=>{const f=([x,y,z])=>[x,y,Math.abs(z)*1.35-1.1],g=([x,y,z])=>[x,y,Math.abs(z)],v=via(part,f,g);return {...v,shape:scale(v.shape,.74)};})},
 pipe:{...pipe,cell:.46,opal:{keep:.16,lift:.4,turns:1.8,seed:5},parts:pipe.parts.map(p=>({...p,opal:true}))},
 mp3:phone(),cat:cat(),
 jester:{...jester,cell:.45,fuzz:.07,opal:{keep:.2,lift:.4,turns:2,seed:4},soft:true,parts:jester.parts.map((p,i)=>i===1?repaint(p,(q,n,old)=>q[2]<1?null:old(q,n)):p).concat({...jester.parts[0],paint:null,shape:sphere(10,28.6,-4.4,1.9)},{...jester.parts[12],paint:null,shape:union(...[-1,0,1].map(i=>{const a=Math.PI+i*.62;return ellipsoid(10+Math.sin(a)*5,20.6+Math.cos(a),Math.cos(a)*3.8+.6,1.5,1.5,1.4);}))})},
 // Both sides of her: an eye, a cheek, a smile and a fin each.
 narwhal:{...narwhal,cell:.52,parts:narwhal.parts.map((p,i)=>i===1||i===3?p:i===0?{...p,paint:both(p).paint}:i===2?shift(both(p),-1.5):both(p))},
 egg:{...egg,cell:.5,opal:{keep:.7,lift:.16,turns:2,seed:9},soft:true},
 bear:tailed(bear,1),cub:{...tailed(cub,.655),cell:.34},
 tulip:{...tulip,cell:.5,opal:{keep:0,lift:.45,turns:4.6,tint:.8,seed:7},parts:tulip.parts.map((p,i)=>i>5?{...p,opal:true}:p)},
 // The far half of the heap is the near half turned round, so there are teeth wherever you stand.
 teeth:{...teethIn,cell:.5,ambient:.44,parts:[...teethIn.parts,...teethIn.parts.slice(2,23).map(round(14)),...[4,5,10,11,16,17,21].flatMap(i=>[1,-1].map(s=>quarter(14,s)(teethIn.parts[i]))),...teethFront.parts.slice(1),...teethFront.parts.slice(1).map(round(14))],glass:{shape:teethFront.parts[0].shape,alpha:.13,open:8.2}},
 muscle:car(muscle),hotrod:car(hotrod),
 // The drawing shows the tray from above and the puppy from the front. Here the head sits on the tray's end, chin a little up.
 ashtray:{...tray,cell:.5,parts:[...tray.parts.slice(0,2).map((p,i)=>i?p:repaint(p,(q,n,old)=>old([q[0],q[1],Math.abs(q[2])],n))),...head.parts.map((p,i)=>i?p:repaint(p,(q,n,old)=>q[2]<0?q[1]<5+.6*Math.sin(q[0]*1.3)?GLAZE:null:old(q,n))).map(p=>{const a=14*Math.PI/180,c=Math.cos(a),s=Math.sin(a),r=([x,y,z])=>[x,y*c+z*s,-y*s+z*c];return via(p,([x,y,z])=>{const q=r([x,y-6.2,z-2.6]);return [q[0],q[1]+9,q[2]];},r);})]},
 geekbar:{...G[0],flat:true,cell:.7,sprite:{low:.6,high:.85}}
};
// The teeth jar's glass was cut into a front and a back half; put the whole wall together, closed underneath and open on top.
{const X=14;OBJECTS.teeth.glass.shape=union(blend(1.4,cylinder(X,22.3,0,11.2,9.7,2.4),cylinder(X,10.5,0,9.7,3,.4)),R.torus(X,8.2,0,9.7,.6));}
