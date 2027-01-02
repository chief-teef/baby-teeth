// What the speed checks of the room share (room-budget.mjs measures time, room-limits.mjs counts, room-rooms.test.js reads the list): the places they stand at,
// which files belong to which room, and the counters that sit between the page and the graphics chip.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {HALF,DOOR,BATHZ,MERZ,BEDZ,CROSSZ,POOLZ,WASHZ,COMMON} from '../shared/book/room/shaders.js';import {IN,HALL,ROOM as SOAPROOM,TABLE,DARK,EXIT,END} from '../shared/book/room/exit.js';
import {BATH,HALLWAY,TUB} from '../shared/book/room/bath-way.js';import {WAY,MER,POOL} from '../shared/book/room/mermaid-way.js';import {DJ} from '../shared/book/room/dj-rig.js';import {HALL as NEONHALL,ROOM as NEON} from '../shared/book/room/castle.js';
import {BED,WAY as BEDWAY,ROOM as BEDROOM} from '../shared/book/room/bed-way.js';
import {WAY as CROSSWAY,ROOM as CROSSROOM,SPOT} from '../shared/book/room/cross-way.js';
import {WAY as STARWAY,ROOM as STARROOM,POOL as STARPOOL} from '../shared/book/room/star-way.js';
import {DEN} from '../shared/book/room/car-wash-way.js';import {COUCH} from '../shared/book/room/couch-rig.js';import {PLUSH} from '../shared/book/room/plush-rig.js';import {BUNNY} from '../shared/book/room/bunny.js';import {LAND} from '../shared/book/room/below.js';import {MIDDLE} from '../shared/book/room/bounce.js';
export const N=0,E=Math.PI/2,S=Math.PI,W=-Math.PI/2,Z=DOOR.z;
// name, where the person stands (x, z), where they look (yaw, pitch), 'sit' to sit down there first, 'eyes' to look through your own eyes. Add a line for every new room or big thing. The camera is 2.7 m behind them.
export const PLACES=[
 ['desk, just stood up',null],
 ['desk and mirror from the lawn',0,9,N,-.05],
 ['lawn, whole length to the desk',0,34,N,-.03],
 ['lawn, the other way, nothing there',0,14,S,-.03],
 ['lawn to the neon doorway',3,Z,E,0],
 ['lawn to the bubble doorway',-3,Z,W,0],
 ['lawn to the bath doorway',3,BATHZ,E,0],
 ['DJ, close',DJ.x-2,DJ.z,E,0],
 ['neon hallway',NEONHALL.x0+4,Z,E,0],
 ['neon room and castle',NEON.x0+2,Z,E,0],
 ['neon room, looking back out',NEON.x0+3,Z,W,0],
 ['neon doorway, across to the bubbles',HALF-1,Z,W,0],
 ['giant bounce house',MIDDLE.x,MIDDLE.z,E,.05],
 ['bubble hallway',HALL.x0-3,Z,W,0],
 ['bubble room and fish woman',SOAPROOM.x0-3,Z,W,0],
 ['bubble room, looking back out',SOAPROOM.x1+5,Z,E,0],
 ['dark room, from the EXIT door',TABLE.x,DARK.z0+4,S,0],
 ['dark room, at the table',TABLE.x+1.8,TABLE.z,W,-.1],
 ['bath hallway',HALLWAY.x0+4,BATHZ,E,0],
 ['bath, in front of the tub',TUB.x0-1.5,BATHZ,E,-.1],
 ['bath, looking back out',TUB.x0-3,BATHZ,W,0],
 ['hill below',LAND.x,LAND.z,E,0],
 ['hill below, away from the door',LAND.x,LAND.z,W,0],
 // New ones go last: bubbles and cats move on between places, so one put in the middle changes what the later ones count.
 ['life-size bunny, close',BUNNY.x-1.6,BUNNY.z-.3,E,0],
 ['torn couch, close',COUCH.x+2.3,COUCH.z-.5,W,0],
 ['Bung Bung on the couch',COUCH.x+1.05,COUCH.z,W,-.55],
 ['Darren and his table, close',COUCH.x+2.3,COUCH.z+.5,W,-.2],
 ['beside Darren, through your own eyes',COUCH.x+1.1,COUCH.z-1.5,N,0,'sit'],
 ['lawn to the mermaid doorway',-3,MERZ,W,0],
 ['mermaid hallway',WAY.x0-4,MERZ,W,0],
 ['mermaid room, on the last stones',MER.x0-2.6,MERZ+1.1,W+.35,-.1],
 ['mermaid room, wading, looking back out',MER.x0-9,MERZ-5,E+.5,0],
 ['mermaid and her pool, close',POOL.x+2.2,POOL.z+.7,W-.2,-.15],
 ['lawn to the bedroom doorway',3,BEDZ,E,0],
 ['bedroom hallway',BEDWAY.x0+4,BEDZ,E,0],
 ['bedroom, from its doorway',BEDROOM.x0+1,BEDZ,E,-.05],
 ['bed, close',BED.x0-1,BED.z+.5,E,-.35],
 ['bedroom, looking back out',BED.x0-1,BEDZ,W,0],
 ['lawn to the crosses doorway',3,CROSSZ,E,0],
 ['crosses hallway',CROSSWAY.x0+4,CROSSZ,E,0],
 ['crosses, the picture',SPOT.x,SPOT.z,SPOT.yaw*Math.PI/180,-.12],
 ['crosses, close',CROSSROOM.x1-3.3,CROSSZ+1.1,SPOT.yaw*Math.PI/180+.35,0],
 ['crosses, looking back out',CROSSROOM.x1-1.2,CROSSZ-1.2,W,0],
 ['lawn to the star pool doorway',-3,POOLZ,W,0],
 ['star pool hallway',STARWAY.x0-4,POOLZ,W,0],
 ['star pool, the picture',STARROOM.x0-1.9,POOLZ-.2,W,-.16],
 ['star pool, in the water',STARPOOL.x+.3,STARPOOL.z,W,-.3],
 ['star pool, the writing',STARROOM.x0-4,POOLZ-1.7,S,.05],
 ['star pool, close to the screen',STARROOM.x1+1.2,POOLZ-1.1,W,.1],
 ['star pool, looking back out',STARROOM.x1+1,POOLZ-.6,E,0],
 ['door frame, close',HALF-1.6,BATHZ+.6,E+.35,.15],
 ['fairy statue, close',-1.9,2.7,N-.3,.15],
 ['velvet flower bed, close',PLUSH.x-2.2,PLUSH.z-.4,E,-.25],
 ['lawn to the car wash doorway',-3,WASHZ,W,0],
 ['car wash, the picture',-HALF-2,WASHZ,W,.02],
 ['car wash, before the suds',-HALF-11,WASHZ+.6,W,.12],
 ['car wash, in the bay',-HALF-18,WASHZ,W,0],
 ['car wash, going through the strips',-HALF-DEN.u0-1.1,WASHZ,W,0],
 ['small static room, before the table',-HALF-DEN.u0-2.05,WASHZ-1.3,-.25,-.1],
 ['small static room, sitting at the table',-HALF-DEN.u0-2.2,WASHZ+.9,W,-.1,'sit'],
 ['small static room, looking back at the strips',-HALF-DEN.u1+.4,WASHZ,E,0],
 ['car wash, from the side',-HALF-9,WASHZ-8.5,W+.9,-.05],
 ['car wash, looking back out',-HALF-12,WASHZ-1.5,E,0],
 ['car wash, the wet ground',-HALF-6,WASHZ-1,W,-.55],
 // Last: getting up you still face this way, so at the next place the camera would see your front, from nearer by, and count more.
 ['star pool, sitting between the ducks, through your own eyes',STARPOOL.x+.5,STARPOOL.z,W,0,'sit'],
 ['Raia on the flower bed, through your own eyes',PLUSH.x-2.05,PLUSH.z-.4,E,-.42,'eyes']];
// In the page, before each place: gets up when still sitting. SIT: from where you stand, sits down there and looks through your own eyes.
export const SEAT=`window.UP=R=>{if(R.state().sat!=='seated'){if(R.state().eyes)R.look();return;}if(R.state().eyes)R.look();R.rise();for(let i=0;i<600&&R.state().sat;i++)R.walk(1/60);};window.SIT=(R,how)=>{if(how==='eyes'){if(!R.state().eyes)R.look();for(let i=0;i<60;i++)R.walk(1/60);return;}R.jump();for(let i=0;i<600&&R.state().sat!=='seated';i++)R.walk(1/60);if(R.state().sat!=='seated')throw Error('could not sit down');R.look();for(let i=0;i<60;i++)R.walk(1/60);};`;
// Doorways between two rooms, other than those to the endless room: the two rooms, and the corners of the opening.
export const BETWEEN=[['bubble','dark',[-.1,EXIT.h+.2].flatMap(y=>[-1,1].map(s=>[EXIT.x+s*(EXIT.half+.2),y,END]))],['carwash','den',[-.1,DEN.h+.2].flatMap(y=>[-1,1].map(s=>[-HALF-DOOR.deep-DEN.u0,y,WASHZ+s*(DEN.half+.2)]))]];
// The room (its id in rooms.js) each file with a painter in it belongs to. Its painters may only work while that room can be seen. A new room's files go here too.
export const OWN={open:['fairy','fairy-parts','plush','raia','raia-paint','raia-smoke','grass','frames','casing','dj','couch','bung','darren','darren-paint','stash','smoke','walls','wood'],neon:['castle','bunny'],pit:['bounce'],bubble:['bubble','girl'],dark:['dark'],den:['dark'],bath:['bath','bath-cats'],bedroom:['bed'],crosses:['cross','cross-her','cross-way'],starpool:['star','star-way'],carwash:['car-wash','car-wash-fish','car-wash-dead','car-wash-way','car-wash-sky','car-wash-sign'],mermaid:['mermaid','mermaid-pool','mermaid-air','mermaid-flies'],hill:['below']};
// Painters that work in more than one room, or for all of them.
export const SHARED=['bake','beams','chair','glow','kinds','mirror','otis','person','shaders','specks'];
// A shader belongs to the file that holds its lines, so new ones name themselves.
const DIR=fileURLToPath(new URL('../shared/book/room',import.meta.url)),SOURCES=fs.readdirSync(DIR).filter(f=>f.endsWith('.js')).map(f=>[f.slice(0,-3),fs.readFileSync(path.join(DIR,f),'utf8')]);
export function name(src){const lines=src.split('\n').map(l=>l.trim()).filter(l=>l.length>24&&!COMMON.includes(l)),score=SOURCES.map(([n,t])=>[n,lines.filter(l=>t.includes(l)).length]).sort((a,b)=>b[1]-a[1])[0];if(!score?.[1])return 'other';const [file]=score;if(file!=='shaders')return file==='grass'?'GRASS':file;
 const text=SOURCES.find(s=>s[0]===file)[1],at=lines.map(l=>text.indexOf(l)).filter(i=>i>=0).pop();return (text.slice(0,at).match(/const ([A-Z]+)=\[/g)||[file]).pop().replace(/const |=\[/g,'');}
// Runs in the page before anything else: counts every call into WebGL, and can leave things out.
export function spy(){const P=WebGL2RenderingContext.prototype,c=window.GLCOUNT={},srcs=new WeakMap(),parts=new WeakMap(),names=window.GLPROGRAMS=[];window.GLSKIP=null;let prog=null,cw=false,fb=null,sc=false;const zero=()=>Object.assign(c,{draws:0,tris:0,programs:0,uniforms:0,gets:0,bytes:0,texBytes:0,uploads:0,textures:0,copies:0});zero();window.GLZERO=zero;window.GLLOG=[];
 const wrap=(n,f)=>{const o=P[n];P[n]=function(...a){return f(this,o,a);};};
 // GLMEM: how many bytes the pictures (tex) and shapes (buf) on the chip take up, estimated from their sizes. c.texBytes: picture bytes sent.
 {const M=window.GLMEM={tex:0,buf:0},had=new WeakMap(),ask=P.getParameter,DOTS={0x8229:1,0x822b:2,0x822d:2,0x81a5:2,0x881a:8,0x8814:16},BOUND={0xde1:0x8069,0x806f:0x806a,0x8c1a:0x8c1d};
  const keep=(k,o,part,n)=>{if(!o)return;const m=had.get(o)||new Map();had.set(o,m);M[k]+=n-(m.get(part)||0);m.set(part,n);},map=(g,t)=>ask.call(g,BOUND[t]||0x8514),sent=(d,n)=>typeof d==='number'||!d?0:d.byteLength??n;
  for(const [n,deep] of [['texStorage2D'],['texStorage3D',true]])wrap(n,(g,o,a)=>{let n=0;for(let l=0;l<a[1];l++)n+=Math.max(1,a[3]>>l)*Math.max(1,a[4]>>l);keep('tex',map(g,a[0]),'all',n*(DOTS[a[2]]||4)*(deep?a[5]:1));return o.apply(g,a);});
  wrap('texImage2D',(g,o,a)=>{const d=a.length<9?a[5]:a[8],w=a.length<9?d.width:a[3],h=a.length<9?d.height:a[4],n=w*h*(DOTS[a[2]]||4);keep('tex',map(g,a[0]),a[0]+'/'+a[1],n);c.texBytes+=sent(d,n);return o.apply(g,a);});
  wrap('texImage3D',(g,o,a)=>{const n=a[3]*a[4]*a[5]*(DOTS[a[2]]||4);keep('tex',map(g,a[0]),a[1],n);c.texBytes+=sent(a[9],n);return o.apply(g,a);});
  wrap('texSubImage2D',(g,o,a)=>{const d=a.length<9?a[6]:a[8],w=a.length<9?d.width:a[4],h=a.length<9?d.height:a[5];c.texBytes+=sent(d,w*h*4);return o.apply(g,a);});
  wrap('texSubImage3D',(g,o,a)=>{c.texBytes+=sent(a[10],a[5]*a[6]*a[7]*4);return o.apply(g,a);});
  for(const [n,at] of [['renderbufferStorage',1],['renderbufferStorageMultisample',2]])wrap(n,(g,o,a)=>{keep('tex',ask.call(g,0x8ca7),'all',a[at+1]*a[at+2]*(DOTS[a[at]]||4)*(at===2?a[1]||1:1));return o.apply(g,a);});
  wrap('bufferData',(g,o,a)=>{const d=a[1];keep('buf',ask.call(g,a[0]===g.ELEMENT_ARRAY_BUFFER?0x8895:0x8894),'all',typeof d==='number'?d:a[4]?a[4]*(d.BYTES_PER_ELEMENT||1):d?.byteLength||0);return o.apply(g,a);});
  for(const [n,k] of [['deleteTexture','tex'],['deleteRenderbuffer','tex'],['deleteBuffer','buf']])wrap(n,(g,o,a)=>{const m=a[0]&&had.get(a[0]);if(m)for(const p of [...m.keys()])keep(k,a[0],p,0);return o.apply(g,a);});
  window.GLCOMPILED=0;wrap('compileShader',(g,o,a)=>{window.GLCOMPILED++;return o.apply(g,a);});}
 wrap('shaderSource',(g,o,a)=>{srcs.set(a[0],a[1]);return o.apply(g,a);});wrap('attachShader',(g,o,a)=>{parts.set(a[0],(parts.get(a[0])||'')+'\n'+(srcs.get(a[1])||''));return o.apply(g,a);});
 wrap('linkProgram',(g,o,a)=>{a[0].id=names.push(parts.get(a[0]))-1;return o.apply(g,a);});wrap('useProgram',(g,o,a)=>{c.programs++;prog=a[0];return o.apply(g,a);});
 wrap('frontFace',(g,o,a)=>{cw=a[0]===g.CW;return o.apply(g,a);});wrap('bindFramebuffer',(g,o,a)=>{if(a[0]!==g.READ_FRAMEBUFFER)fb=a[1];return o.apply(g,a);});wrap('enable',(g,o,a)=>{if(a[0]===g.SCISSOR_TEST)sc=true;return o.apply(g,a);});wrap('disable',(g,o,a)=>{if(a[0]===g.SCISSOR_TEST)sc=false;return o.apply(g,a);});
 const skip=()=>{const s=window.GLSKIP;return s&&(s.all||s.ids?.includes(prog?.id)||s.where==='mirror'&&cw&&!fb||s.where==='floor'&&fb&&!window.GLNAMES?.[prog?.id]?.startsWith('glow')||s.where==='door'&&sc&&!cw&&!fb);};
 for(const [n,at,many] of [['drawArrays',2],['drawElements',1],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4],['drawRangeElements',3]])wrap(n,(g,o,a)=>{if(skip())return;c.draws++;const t=(a[0]===g.TRIANGLES?a[at]/3:a[at]-2)*(many?a[many]:1);c.tris+=t;if(window.GLEACH)(window.GLEACH[prog.id]||=[0,0]).forEach((v,i,e)=>e[i]+=i?t:1);return o.apply(g,a);});
 for(const n of Object.getOwnPropertyNames(P)){let f=null;try{f=typeof P[n]==='function';}catch{}if(!f)continue;if(/^uniform[1-4M]/.test(n))wrap(n,(g,o,a)=>{c.uniforms++;return o.apply(g,a);});
  else if(/^(get(?!Extension|ContextAttr)|is[A-Z]|checkFramebuffer|readPixels|finish)/.test(n)&&n!=='isContextLost')wrap(n,(g,o,a)=>{if(!window.GLQUIET)c.gets++;return o.apply(g,a);});
  else if(/^buffer(Sub)?Data$/.test(n))wrap(n,(g,o,a)=>{const i=n==='bufferData'?1:2,d=a[i],size=typeof d==='number'?d:a[i+(n==='bufferData'?3:2)]?a[i+(n==='bufferData'?3:2)]*(d.BYTES_PER_ELEMENT||1):d?.byteLength||0;c.uploads++;c.bytes+=size;return o.apply(g,a);});
  else if(/^(tex(Sub)?Image|texStorage|renderbufferStorage|generateMipmap)/.test(n))wrap(n,(g,o,a)=>{c.textures++;return o.apply(g,a);});else if(/^(blitFramebuffer|copyTex)/.test(n))wrap(n,(g,o,a)=>{c.copies++;return o.apply(g,a);});
  else if(/^(create|delete)(Texture|Buffer|Framebuffer|Renderbuffer|VertexArray)$/.test(n))wrap(n,(g,o,a)=>{const L=window.GLLIVE||={},k=n.replace(/create|delete/,'');if(n[0]==='c')L[k]=(L[k]||0)+1;else if(a[0])L[k]--;return o.apply(g,a);});}}

// Single places that may cost more than their room's budget in rooms.js, in ms on the weak chip at the finest quality; each only with the author's yes (2026-12-30).
// On the way through the strips both rooms show at once: as much as the car wash itself may cost.
export const DEARER={'car wash, going through the strips':24,'beside Darren, through your own eyes':28};
