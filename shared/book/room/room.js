// The endless room around the desk. The desk in it is measured from the real one, so sitting down lands exactly on it.
import {deskLayout,fitCamera} from '../camera.js';
import {ART as VERSION} from '../art-version.js';
import ART from './desk.json';
const FILES={raia:new URL('./raia.bin',import.meta.url).href,raiaArt:new URL('./raia.webp',import.meta.url).href,plush:new URL('./plush.bin',import.meta.url).href,fairy:new URL('./fairy.bin',import.meta.url).href,fairyArt:new URL('./fairy.webp',import.meta.url).href,end:new URL('./end.webp',import.meta.url).href,side:new URL('./side.webp',import.meta.url).href,ceil:new URL('./ceil.webp',import.meta.url).href,desk:new URL('./desk.webp',import.meta.url).href,below:new URL('./below-sky.webp',import.meta.url).href,toys:new URL('./toys3d.bin',import.meta.url).href,person:new URL('./person.bin',import.meta.url).href,face:new URL('./person.webp',import.meta.url).href,dj:new URL('./dj.bin',import.meta.url).href,djArt:new URL('./dj.webp',import.meta.url).href,tiles:new URL('./bath-tiles.webp',import.meta.url).href,cats:new URL('./bath-cats.bin',import.meta.url).href,bed:new URL('./bed.webp',import.meta.url).href,scratch:new URL('./scratch.webp',import.meta.url).href,crossHer:new URL('./cross-her.bin',import.meta.url).href,starArt:new URL('./star.webp',import.meta.url).href,carWash:new URL('./car-wash.webp',import.meta.url).href,starThings:new URL('./star.bin',import.meta.url).href,bunny:new URL('./bunny.bin',import.meta.url).href,graves:new URL('./graves.bin',import.meta.url).href,mermaid:new URL('./mermaid.bin',import.meta.url).href,couch:new URL('./couch.bin',import.meta.url).href,bung:new URL('./bung.bin',import.meta.url).href,darren:new URL('./darren.bin',import.meta.url).href,darrenArt:new URL('./darren.webp',import.meta.url).href,stash:new URL('./stash.bin',import.meta.url).href,stashArt:new URL('./stash.webp',import.meta.url).href,fish:new URL('./fish.webp',import.meta.url).href,girl:new URL('./girl.bin',import.meta.url).href,frame:new URL('./frame.webp',import.meta.url).href,otis:new URL('./otis.bin',import.meta.url).href};
import {COMMON,WALLS,WOOD,TOY,CARD,CAST,EYE,DESK,CHAIR,MIRROR,FOV,HALF,DOOR} from './shaders.js';
import {GRASS,createLawn} from './grass.js';
import {deskShade} from './light.js';
import {createControls} from './controls.js';
import {createChair} from './chair.js';
import {createMirror} from './mirror.js';
import {between} from './see.js';
import {createCastle,PIT,GATE} from './castle.js';
import {createBelow,isBelow,ground} from './below.js';
import {createBounce,isBounce} from './bounce.js';
import {createBubble} from './bubble.js';
import {taken} from './exit.js';
import {createBath} from './bath.js';
import {createBed} from './bed.js';
import {createCross} from './cross.js';
import {createMermaid} from './mermaid.js';
import {isMermaid,paddle,afloat,dodge,perch,reach,around} from './mermaid-way.js';
import {isCross,asideCross} from './cross-way.js';
import {createStar} from './star.js';
import {createCarWash} from './car-wash.js';
import {isStar,asideStar} from './star-way.js';
import {ROOMS,DOORS,roomAt,wayOut,createSleep} from './rooms.js';
import {ALL,boxOf,meet,through,narrowed} from './openings.js';
import {LEVELS,SHARE,isSoftware,seek,choose,plan,createQuality,createStopwatch} from './quality.js';
import {createSeats,LOWER} from './sit.js';
import {createPerson} from './person.js';
import {createFrames} from './frames.js';
import {createCasings,PAINT} from './casing.js';
import {createDj} from './dj.js';
import {createFairy} from './fairy.js';
import {createPlush} from './plush.js';
import {RAIA,LYING} from './raia-rig.js';
import {createRaia} from './raia.js';
import {createRaiaSmoke} from './raia-smoke.js';
import {PLUSH,ROUNDPLUSH} from './plush-rig.js';
import {FAIRY} from './fairy-parts.js';
import {DJ} from './dj-rig.js';
import {createCouch} from './couch.js';
import {createBung} from './bung.js';
import {BUNG} from './bung-rig.js';
import {COUCH} from './couch-rig.js';
import {DARREN,TABLE as STASHTABLE} from './darren-rig.js';
import {createDarren} from './darren.js';
import {createStash} from './stash.js';
import {createSmoke} from './smoke.js';
import {outside} from './couch-sit.js';
import {clearCouch} from './couch-rig.js';
import {createFollow} from './follow.js';
import {createOtis} from './otis.js';
import {createWay} from './otis-way.js';
import {createDip} from './star-otis.js';
import {soak} from './star-sit.js';
import {createGlow,lookAt} from './glow.js';
import {open} from './castle.js';
import {createSpecks} from './specks.js';
import {createBeams} from './beams.js';
import {createFloor} from './floor.js';
import {createBend} from './bend.js';
import {createTrail} from './trail.js';
const UNIT=1.7/3900,NEARBY=24;
const soft=t=>t*t*t*(t*(t*6-15)+10);
// Builds the room over the page in root. Any failure here throws, and any failure later calls onBreak: the journal underneath is never touched
// except for being hidden while you are up, and restore() always brings it back. The caller owns the canvas and the buttons (index.js).
export async function createRoom({root,scene,base,canvas,pad,dark,say,hint:hintLine,signal,onChange,onBreak}){
// alpha stays true although nothing is see-through: a canvas without it makes weak chips paint several times slower.
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'}),motion=matchMedia('(prefers-reduced-motion:reduce)');if(!gl)throw Error('No WebGL2');
// software: no graphics chip. There, unlike on a real one, it is quicker to paint whoever stands in a room after the room.
const info=gl.getExtension('WEBGL_debug_renderer_info'),software=isSoftware(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
// Windows draws one color per face much faster when the first corner carries it; without this every toy takes a slow detour.
{const x=gl.getExtension('WEBGL_provoking_vertex');x?.provokingVertexWEBGL(x.FIRST_VERTEX_CONVENTION_WEBGL);}
let calm=motion.matches;motion.addEventListener('change',()=>{calm=motion.matches;},{signal});
// The journal's own pause button also stills the grass.
// While the screen is being drawn it is looked up once for the whole picture (now_).
let now_=null;const still=()=>now_??paused(),paused=()=>calm||!!root.querySelector('.book-rail [aria-label="Resume animation"]');
const programs=[],together=gl.getExtension('KHR_parallel_shader_compile'),wait=ms=>new Promise(r=>setTimeout(r,ms));
// breath: lets the page do its own work before the next piece of ours. painted: when the graphics chip has caught up, without holding up the page meanwhile.
const post=new MessageChannel(),queue=[];post.port1.onmessage=()=>queue.shift()?.();const breath=()=>new Promise(r=>{queue.push(r);post.port2.postMessage(0);});
async function painted(){const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(!gl.isContextLost()&&gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED)await breath();gl.deleteSync(s);}
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;'+COMMON.replace(/vec3 grain\(.*$/s,m=>t===gl.FRAGMENT_SHADER?m:'')+s);gl.compileShader(o);gl.attachShader(p,o);}gl.linkProgram(p);programs.push(p);return p;}
async function linked(p){while(together&&!gl.isContextLost()&&!gl.getProgramParameter(p,together.COMPLETION_STATUS_KHR))await wait(8);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(p)?.map(o=>gl.getShaderInfoLog(o)).join()||'No program');const names=['eye','CHAIR','line','size','time','grainT','R','U','D','tanF','endT','sideT','ceilT','layer','span','deskT','woodT','deskHalf','up','flat_','foot','lie','turn_','wide','pivot','drop','pass','card','grainS','lawnS','windS','toyS','glitchS','skyT','slope','puff','poke','who','feet','lifts','bones','swing','ink','thin','faceT','fleeceT','pile','skins','perch','star','soapS','fishT','foot4','pet','drawn','page','from','pawT','uv4','filmA','filmB','filmC','from_','px','gain','stars','starC','kind_','spin','mood','floorS','sheen','bentS','bend','trailS','tileA','act','hop_','bunny'];p.u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));/* and what a painter has besides, by its own name */for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name.replace('[0]','');p.u[n]??=gl.getUniformLocation(p,n);}gl.useProgram(p);['grainS','lawnS','windS','toyS','glitchS'].forEach((n,i)=>gl.uniform1i(p.u[n],5+i));gl.uniform1i(p.u.floorS,17);gl.uniform1i(p.u.bentS,18);gl.uniform1i(p.u.trailS,19);}
const walls=program(...WALLS),grass=program(...GRASS),wood=program(...WOOD);
// Everything has one fixed place and faces the long side, where you sit. deskSolid is the wood; things are what is on it.
let deskSolid=[],things=[],seat={x:0,z:4,y:1.6},LEFT=0,DEEP=1,BACK=0,solidMesh=null,flatMesh=null,bookMesh=null;const TOP=DESK.h;
const face=(out,p,[u,v,w,h],light,kind=0)=>{const c=kind===1?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[u,v],[u+w,v],[u+w,v+h],[u,v+h]].map(c=>kind===2?c:c.map(n=>n/1024));for(const i of [0,1,2,0,2,3])out.push(...p[i],...c[i],light,kind);};
const TILE=2048*UNIT,boards=(w,h)=>[.07,.06,w/TILE,h/(TILE/2)];
function box(out,[a,b,c],[A,B,C],uv,lit,top){const s=(w,h)=>uv||boards(w,h),k=uv?0:2;face(out,[[a,B,c],[A,B,c],[A,B,C],[a,B,C]],top||s(A-a,C-c),lit,k);face(out,[[a,B,C],[A,B,C],[A,b,C],[a,b,C]],s(A-a,B-b),lit*.72,k);face(out,[[A,B,c],[a,B,c],[a,b,c],[A,b,c]],s(A-a,B-b),lit*.6,k);face(out,[[A,B,C],[A,B,c],[A,b,c],[A,b,C]],s(C-c,B-b),lit*.55,k);face(out,[[a,B,c],[a,B,C],[a,b,C],[a,b,c]],s(C-c,B-b),lit*.55,k);}
// Read the real desk off the page: where each thing was left, how it is turned, and where the closed book lies.
// A tall window has its own arrangement, which would lie sideways on a wide desk; there the room uses the wide one, lined up on the book.
function measure(root){const real=deskLayout(root.clientWidth,root.clientHeight),wide=root.clientWidth/root.clientHeight>=.95,W=wide?root.clientWidth:1440,H=wide?root.clientHeight:900,plan=wide?real:deskLayout(W,H),{cam,sizes}=plan,m=UNIT/cam,o=root.getBoundingClientRect(),lip=.012;
 DESK.w=W*m;DEEP=H*m;chair.slide(0,DEEP);LEFT=DESK.x-DESK.w/2;BACK=DESK.z-DEEP/2;deskSolid=[];things=[];
 const X=px=>LEFT+px*m,Z=px=>BACK+px*m,R=LEFT+DESK.w,F=BACK+DEEP,inset=.05,leg=.075,w=DESK.w+lip*2,d=DEEP+lip*2;
 box(deskSolid,[LEFT-lip,TOP-.045,BACK-lip],[R+lip,TOP,F+lip],null,1,[.5-w/2/TILE,.5-d/TILE,w/TILE,d/(TILE/2)]);box(deskSolid,[LEFT+inset,TOP-.16,BACK+inset],[R-inset,TOP-.045,F-inset],null,.82);
 for(const x of [LEFT+inset,R-inset-leg])for(const z of [BACK+inset,F-inset-leg])box(deskSolid,[x,0,z],[x+leg,TOP-.045,z+leg],null,.9);
 const c=root.querySelector('.front-cover').getBoundingClientRect(),shut=fitCamera(W,H,false),bw=988*UNIT,bh=1280*UNIT,bx=X(wide?c.left-o.left:shut.x+924*cam),bz=Z(wide?c.top-o.top:shut.y),T=TOP+.045,g=ART.green,p=ART.paper;
 // Each thing is modelled around its own middle, so it can turn in place. x, z: where it is; r: which way it faces.
 {const x=-bw/2,z=-bh/2,X1=bw/2,Z1=bh/2,flat=[],solid=[];const N=14,y0=TOP+.006,y1=T-.006;for(let k=0;k<N;k++)box(solid,[x+.012,y0+(y1-y0)*k/N,z+.009],[X1-.009-(k%3===1?.0012:0),y0+(y1-y0)*(k+1)/N,Z1-.009-(k%3===2?.0012:0)],p,k%2?1:.82);box(solid,[x+.004,TOP+.001,z],[X1,TOP+.007,Z1],g,1);box(solid,[x+.004,T-.006,z],[X1,T,Z1],g,1);
  for(let k=0;k<8;k++){const at=k=>{const a=Math.PI*k/8;return [x+.008-Math.sin(a)*.014,(TOP+T)/2+Math.cos(a)*(T-TOP-.001)/2];},[ax,ay]=at(k),[cx,cy]=at(k+1);face(solid,[[ax,ay,z],[ax,ay,Z1],[cx,cy,Z1],[cx,cy,z]],g,1.05-.45*Math.abs(k-2.5)/5);for(const [e,l] of [[z,.6],[Z1,.72]])face(solid,[[ax,ay,e],[cx,cy,e],[x+.012,cy,e],[x+.012,ay,e]],g,l);}
  face(flat,[[x,T+.001,z],[X1,T+.001,z],[X1,T+.001,Z1],[x,T+.001,Z1]],ART.cover,1);things.push({n:'book',x:bx+bw/2,z:bz+bh/2,a:0,w:bw,h:bh,flat,solid});}
 for(const i of ART.items){const e=root.querySelector('.desk-'+i.n);if(!e||e.hidden)continue;const q=e.getBoundingClientRect(),n=plan.positions[i.n],x=X(wide?q.left+q.width/2-o.left:n.x+sizes[i.n][0]/2),z=Z(wide?q.top+q.height/2-o.top:n.y+sizes[i.n][1]/2),w=sizes[i.n][0]*m,h=sizes[i.n][1]*m,a=wide&&parseFloat(e.style.rotate)||0;
  // Up: its foot takes the lower part of the space its picture had, never hanging over the desk's edge.
  const t=TOYS[i.n],deep=t.deep*w,X0=t.half*w,up=t.flat?z:Math.max(BACK+deep+.012,Math.min(F-deep-.012,z+h/2-deep));things.push({n:i.n,toy:t,x,z,up,w,h,a,uv:i.uv,fine:0,reach:Math.hypot(t.half,t.tall+t.deep)});}
 // Where your eyes are when the real page fills the window: over the book, at the height that makes both books the same size.
 {const k=UNIT/real.cam;seat={x:bx+bw/2+(innerWidth/2-c.left-c.width/2)*k,z:bz+bh/2+(innerHeight/2-c.top-c.height/2)*k,y:TOP+innerHeight*k/2/(Math.tan(FOV/2)*(innerWidth<innerHeight?1.15:1))};}
 // Otis's paw: where the page shows it, and where he stands with it at the desk's edge. In a tall window the desk goes on past the window, so off says how far apart those are.
 {const k=UNIT/real.cam,q=root.querySelector('.desk-paw').getBoundingClientRect(),page={x:seat.x+(q.left-innerWidth/2)*k,z:seat.z+(q.top-innerHeight/2)*k,w:q.width*k,h:q.height*k},z=Z(plan.paw);paw={R,z,page,off:{x:seat.x+(o.right-innerWidth/2)*k-R,z:page.z+page.h*.55-z}};}
 for(const old of [solidMesh,flatMesh,bookMesh])if(old){gl.deleteBuffer(old.b);gl.deleteVertexArray(old.vao);}
 const blank=n=>mesh(Array(n).fill(0),gl.DYNAMIC_DRAW),count=k=>things.reduce((n,t)=>n+(t[k]?.length||0),0);
 solidMesh=mesh(deskSolid,gl.STATIC_DRAW);flatMesh=blank(count('flat'));bookMesh=blank(count('solid'));lay();shadows();}
// Write everything that lies on the desk where it is now: the book's cover, then its solid part.
function lay(){const put=(out,t,list)=>{const a=t.a,C=Math.cos(a),S=Math.sin(a);for(let i=0;i<list.length;i+=7)out.push(t.x+list[i]*C-list[i+2]*S,list[i+1],t.z+list[i]*S+list[i+2]*C,list[i+3],list[i+4],list[i+5],list[i+6]);},flat=[],solid=[];
 for(const t of things){if(t.flat)put(flat,t,t.flat);if(t.solid)put(solid,t,t.solid);}
 for(const [m,d] of [[flatMesh,flat],[bookMesh,solid]]){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(d));}}
// The objects are real solids (shapes.mjs, solids.mjs), colored like their drawings. While you sit they lie back, pressed flat,
// exactly over the drawing; as you get up they fill out and stand on the desk. card is the drawing itself, which fades as they do.
const TOYS={},toy=program(...TOY),card=program(...CARD);
const got=async url=>{const r=await fetch(url,{signal});if(!r.ok)throw Error(url+' '+r.status);return r;};
// They are unpacked by a helper beside the page (toys.js); here they only go to the graphics chip, one at a time.
let squares=null;const upload=m=>{const B=36,vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,B,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,B,12);gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_INT,B,16);
 // Every square is cut into two triangles the same way, so all toys share one list.
 const need=m.parts.reduce((n,p)=>n+p[1],0);if(!squares||squares.n<need){const n=Math.max(need,36000),ix=new Uint32Array(n*6);for(let i=0,o=0;i<n;i++){const a=i*4;ix[o++]=a;ix[o++]=a+1;ix[o++]=a+2;ix[o++]=a;ix[o++]=a+2;ix[o++]=a+3;}if(!squares)squares={b:gl.createBuffer()};squares.n=n;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,squares.b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,squares.b);return {vao,parts:m.parts,edge:m.edge};};
// k: how coarse a version is drawn, 0 the finest.
const paint=(m,k=0)=>{const [at,n]=m.parts[k];gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_INT,at*24);};
async function solids(url){const packed=await (await got(url)).arrayBuffer(),ready=[];let done=false,wake=()=>{},bad=null;const each=t=>{ready.push(t);wake();},end=e=>{done=true;bad=e;wake();};
 let helper=null;const alone=async()=>{helper?.terminate();helper=null;ready.length=0;const {decode}=await import('./toys.js');decode(packed,t=>{if(!TOYS[t.n])each(t);}).then(()=>end(),end);};
 try{helper=new Worker(new URL('./toys.js',import.meta.url),{type:'module'});helper.onmessage=({data:t})=>{if(!t)end();else if(t.error)end(Error(t.error));else each(t);};helper.onerror=()=>alone().catch(end);helper.postMessage(packed);}catch{await alone();}
 signal.addEventListener('abort',()=>{helper?.terminate();end(Error('Stopped'));});
 for(;;){while(!ready.length&&!done)await new Promise(r=>{wake=r;});if(bad)throw bad;const t=ready.shift();if(!t)break;TOYS[t.n]={...t,body:upload(t.body),glass:t.glass&&upload(t.glass)};await breath();}helper?.terminate();}
const cardMesh=gl.createVertexArray(),cardData=gl.createBuffer();
// Is any of a ball of this size, standing here, in the picture?
const eye=[0,0,0],D=[0,0,0],R=[0,0,0],U=[0,0,0];// part: the part of the picture that is being drawn, when it is only the mirror (or the shiny floor). pane: the box in which anything can show right now: a doorway's, while what lies behind it is drawn.
/* yard: the doorway's box while the endless room is seen from outdoors. */let yard=null,ty=1,tx=1,part=null,pane=ALL;
function inView(x,y,z,r){const a=x-eye[0],b=y-eye[1],c=z-eye[2],f=a*D[0]+b*D[1]+c*D[2];const [x0,y0,x1,y1]=pane;return f>-r&&between(a*R[0]+c*R[2],f,x0*tx,x1*tx,r)&&between(a*U[0]+b*U[1]+c*U[2],f,y0*ty,y1*ty,r);}
function settle(p,t){const s=Math.min(23.999,lifted*24),i=Math.floor(s),k=s-i,a=t.toy.poses[i],b=t.toy.poses[i+1],mid=a[1]+(b[1]-a[1])*k,low=a[0]+(b[0]-a[0])*k;gl.uniform1f(p.u.lie,Math.PI/2+(t.toy.rest-Math.PI/2)*lifted);gl.uniform1f(p.u.flat_,.02+.98*lifted);gl.uniform1f(p.u.wide,t.w);gl.uniform1f(p.u.drop,low*t.w);gl.uniform2f(p.u.pivot,0,(-t.toy.tall/2*(1-lifted)+mid*lifted)*t.w);gl.uniform3f(p.u.foot,t.x,TOP+.002,t.z+(t.up-t.z)*lifted);gl.uniform1f(p.u.turn_,t.a);}
// The toys' shadows on the desk, as they fall once everything stands. Drawn again only when something has moved.
const cast=program(...CAST),shade=deskShade(gl,cast);
function shadows(){const was=lifted;lifted=1;shade(JSON.stringify([DESK.w,DEEP,things.map(t=>[t.x,t.up??t.z,t.w,t.a])]),[DESK.w/2,DEEP/2],p=>{for(const t of things)if(t.toy){settle(p,t);gl.bindVertexArray(t.toy.body.vao);paint(t.toy.body,1);}
 for(const k of ['lie','turn_','drop'])gl.uniform1f(p.u[k],0);gl.uniform1f(p.u.wide,1);gl.uniform1f(p.u.flat_,1);gl.uniform2f(p.u.pivot,0,0);gl.uniform3f(p.u.foot,0,0,0);gl.bindVertexArray(bookMesh.vao);gl.drawArrays(gl.TRIANGLES,0,bookMesh.n);});lifted=was;}
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},A=(a,b)=>a+(b-a)*rnd();
const buffer=(data,at,n,stride,offset,div)=>{gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,n,gl.FLOAT,false,stride,offset);if(div)gl.vertexAttribDivisor(at,1);},fill=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b;};
const quad=gl.createVertexArray();gl.bindVertexArray(quad);fill([-1,-1,1,-1,-1,1,1,1]);buffer(0,0,2,0,0);const glow=createGlow({gl,program,quad}),specks=createSpecks({gl,program,quad}),float=kind=>specks.draw(set,kind,lifted,level>2||!shine),beams=createBeams({gl,program,fill}),floor=createFloor({gl}),lens=createBend({gl}),trail=createTrail({gl}),spare=()=>shine?lifted:0,
 // The bubble room's water and the view through its bubbles are what the room is, so they stay when the glow is given up for speed.
 wet=()=>lifted;let shine=false,film=lookAt(0,0);
const mesh=(d,use)=>{const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),use);buffer(0,0,3,28,0);buffer(0,1,4,28,12);return {vao,b,n:d.length/7};};
let thick=1,sharp=1.75,lawn=null;const castle=createCastle({gl,program,fill,linked}),soap=createBubble({gl,program,fill,linked}),chair=createChair({gl,program,fill}),mirror=createMirror({gl,program,fill}),bath=createBath({gl,program,fill}),bedroom=createBed({gl,program,fill}),crosses=createCross({gl,program,fill}),starpool=createStar({gl,program,fill}),carwash=createCarWash({gl,program,fill}),mermaid=createMermaid({gl,program,fill});
const floorAt=(x,z)=>roomAt(x,z).floor(x,z,made),person=createPerson({gl,program,floorAt}),
 // Otis doesn't wade: he swims there.
 petFloor=(x,z)=>isMermaid(x,z)?paddle(x,z):floorAt(x,z);
// you: where you stand and which way you look. cam: where the picture is taken from.
const you={x:0,y:EYE,z:8.2,yaw:0,pitch:.02,vx:0,vz:0,step:0},cam={x:0,y:EYE,z:8.2,yaw:0,pitch:0},follow=createFollow({you,cam,person,depth:()=>DEEP,sink:castle.sink});
const below=createBelow({gl,program,fill,quad,rnd,you,dark,pit:PIT,beside:()=>({x:DESK.x,y:EYE,z:DESK.z+DEEP/2+.9,yaw:0,pitch:-.35}),aside:()=>follow.eyes?0:.24});
const bounce=createBounce({gl,program,you,dark,door:GATE});
// What the rooms in rooms.js work with: every module by its name, and what this picture is like.
const made={castle,soap,bath,bedroom,crosses,starpool,carwash,mermaid,below,bounce,set,inView,you,eye,still,cat:()=>pet,specks:kind=>float(kind),light:n=>beams.light(set,n,spare(),clock),mist:n=>beams.mist(set,n,spare())},sleep=createSleep();
// up: how high the ground is under the person, for the hill and while they fall.
// shown: how much of them is there; the mirror always shows them whole, so it has its own (whole).
let paw=null,up=0,air=0,lifted=0,shown=0,whole=0,w=1,h=1,grainAt=0,clock=0;
// What every painter needs to know about this picture.
function set(p){const u=p.u;gl.useProgram(p);gl.uniform3fv(u.eye,eye);gl.uniform2f(u.size,w,h);gl.uniform1f(u.time,clock);gl.uniform1f(u.grainT,grainAt);if(u.filmA){const [a,b,c,d,e,f,g,h,i]=film,k=lifted;gl.uniform3f(u.filmA,a*k,b*k,c*k);gl.uniform3f(u.filmB,d*k,e*k,f*k);gl.uniform3f(u.filmC,g*k,h*k,i*k);}gl.uniform3fv(u.R,R);gl.uniform3fv(u.U,U);gl.uniform3fv(u.D,D);gl.uniform2f(u.tanF,tx,ty);if(u.deskHalf)gl.uniform2f(u.deskHalf,DESK.w/2,DEEP/2);if(u.who)gl.uniform4f(u.who,you.x,you.z,(part?whole:shown)*(1-air),0);if(u.pet)gl.uniform4f(u.pet,pet.x,pet.z,part?pet.thin&&1:pet.thin*(1-pet.air),0);if(u.perch){const c=chair.at;gl.uniform4f(u.perch,c.x,c.z,Math.cos(c.turn),Math.sin(c.turn));}const [a,b]=person.feet;if(u.feet&&b){gl.uniform4f(u.feet,a.x,a.z,b.x,b.z);gl.uniform2f(u.lifts,Math.max(0,1-Math.abs(a.y-a.ground)*5),Math.max(0,1-Math.abs(b.y-b.ground)*5));}}
// The part of the picture that something flat takes up, given its corners; null if none of it shows (openings.js).
const extent=corners=>boxOf(corners,{eye,D,R,U,tx,ty}),opening=(x,z,half,h)=>through(x,z,half,h,{eye,D,R,U,tx,ty});
function only([a,b,c,d]){
 const at=(n,s)=>Math.max(0,Math.min(s,Math.round((n*.5+.5)*s))),x=at(a,w),y=at(b,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,Math.max(0,at(c,w)-x),Math.max(0,at(d,h)-y));}
// Where a doorway shows, seen from either side of it. outlook: where the endless room shows from inside a room, through all there is between.
const doorway=({side,z})=>opening(side*HALF,z,DOOR.half,DOOR.h),outlook=r=>r.door?(r.way||[]).reduce((box,[x,half,h])=>box&&Math.abs(eye[0])>Math.abs(x)?meet(box,opening(x,r.door.z,half,h)):box,doorway(r.door)):null;
// What a room is handed as inView: what stands past the end of its hall shows only through that end, from either side (openings.js). A room without a hall keeps the plain one.
function inside(r){if(!r.way)return inView;const boxes=[],cam={eye,D,R,U,tx,ty};return (x,y,z,rad)=>{const box=narrowed(r.way,r.door,cam,pane,x,rad,boxes);if(!box)return false;if(box===pane)return inView(x,y,z,rad);const was=pane;pane=box;const ok=inView(x,y,z,rad);pane=was;return ok;};}
const GLASS=[MIRROR.low,MIRROR.arch+MIRROR.half].flatMap(y=>[-MIRROR.half,MIRROR.half].map(x=>[MIRROR.x+x,y,.012])),PANE=[(MIRROR.low+MIRROR.arch+MIRROR.half)/2,(MIRROR.arch+MIRROR.half-MIRROR.low)/2+.3];
// The mirror: everything once more with your eyes behind the glass, only where the glass is. What is painted around the round top the wall covers later.
function reflect(){const box=meet(extent(GLASS),pane),was=pane;if(!box||box[2]-box[0]<.004||box[3]-box[1]<.004)return;const turn=()=>{for(const v of [eye,D,R,U])v[2]=-v[2];};
 part=pane=box;only(box);turn();gl.frontFace(gl.CW);view(false);turn();gl.frontFace(gl.CCW);only(box);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);part=null;pane=was;mirror.glass(set);}
// Otis, who follows you around. He keeps out of the furniture, the walls and the hole.
const way=createWay({ground:petFloor,dip:createDip({ground:petFloor,still:()=>still()}),dodge:(x,z)=>isStar(x,z)?asideStar(x,z):isCross(x,z)?asideCross(x,z):dodge(x,z),perch,reach,around,even:x=>!isBounce(x),keep:(x,z,h)=>isBounce(x)?bounce.keep(x,z,h,.3):[x,z],free:(x,z,h=0)=>!(taken.chair&&[taken.chair,taken.out].some(c=>Math.hypot(x-c.x,z-c.z)<.42))&&(h>0&&bounce.going()||open(x,Math.max(petFloor(x,z),isMermaid(x,z)?-.3:-9)+.55+h,z)&&/* he doesn't jump onto the couch or the table */outside(x,z)&&clearCouch(x,.1,z))&&Math.hypot(x-FAIRY.x,z-FAIRY.z)>FAIRY.r+.08&&Math.hypot((x-ROUNDPLUSH.x)/ROUNDPLUSH.a,(z-ROUNDPLUSH.z)/ROUNDPLUSH.b)>1&&!(Math.abs(x-DESK.x)<DESK.w/2+.2&&Math.abs(z-DESK.z)<DEEP/2+.2)&&Math.hypot(x-DESK.x-CHAIR.x,z-DESK.z-DEEP/2-CHAIR.out)>CHAIR.r+.16&&Math.hypot((x-PIT.x)/PIT.a,(z-PIT.z)/PIT.b)>1,
 spots(){const {R,z}=paw,front=DESK.z+DEEP/2,back=DESK.z-DEEP/2-.4,left=DESK.x-DESK.w/2-.4,right=Math.max(R+.75,DESK.x+CHAIR.x+CHAIR.r+.35),route=[{x:right,z:front+CHAIR.out},{x:DESK.x+CHAIR.x+.2,z:front+1.3}];
  return {spot:{x:R+.32,z:z-.07,yaw:-Math.PI/2},route,nodes:[...route,{x:R+.7,z:z-.07},{x:R+.45,z:back},{x:left,z:back},{x:left,z:front+.4}]};}}),pet=way.state,otis=createOtis({gl,program,ground:petFloor,afloat});
function beside(){way.join({x:you.x,z:you.z,yaw:Math.PI/2});pet.thin=1;otis.step(0,pet,null);}
// How far he and his paw still are from the desk's edge, towards the edge of a tall window: he slides over while neither can be seen.
const slid=()=>seated?soft(Math.max(0,(rise-.8)/.2)):1-soft(Math.min(1,rise/.2));
function onPage(){const k=slid()-1,x=paw.off.x*k,z=paw.off.z*k;return {page:{...paw.page,x:paw.page.x+x,z:paw.page.z+z},from:{x:seat.x+x,y:seat.y,z:seat.z+z}};}
// His pose for now. left, right: where his paws go, for a paw of size k; big: how far it is the page's own, which is larger. He then lies in your eyes' line to where it is drawn.
function cat(dt){const face=rise<1||seated?[cam.x,cam.y,cam.z]:[you.x,1.5+up,you.z];if(!pet.rear){otis.step(dt,pet,face,still());return;}
 const k=slid(),x=paw.off.x*k,z=paw.off.z*k,{page,from}=onPage(),tip=page.x+.03*page.w,mid=page.z+page.h*.55;
 otis.step(dt,{...pet,x:pet.x+x,z:pet.z+z},face,still(),{phi:Math.PI*1.5,big:1-soft(Math.min(1,lifted*1.15)),
  left(k,big){const y=TOP+.003+.04*k,h=(y-TOP)/(from.y-TOP),X=tip+(from.x-tip)*h,Z=mid+(from.z-mid)*h,a=paw.R-.085+x,b=paw.z+z;return [a+(X-a)*big+.074*k,y,b+(Z-b)*big];},
  right(k){return [paw.R+.012+x+.066*k,TOP-.02,paw.z+z-.14];}});}
function otisToo(only=false){const at=otis.state;if(!pet.thin||!inView(at.x,at.y+(pet.rear?.5:.25),at.z,pet.rear?.95:/* sitting, his tail lies round him */pet.sit===1&&!pet.air?.42:otis.reach))return;const far=Math.hypot(eye[0]-at.x,eye[1]-at.y-.25,eye[2]-at.z);otis.draw({set,time:clock},{thin:part||pet.rear?pet.thin:pet.thin*Math.min(1,Math.max(0,far/.3-1.2)),dots:Math.min(/* beside you in the star pool his finest fur would cost the most and hardly show */soak.cat?.wet?519:1e9,h/(2*ty*Math.max(.3,far))),shade:only?'only':!part&&!ground_&&Math.abs(at.x)>HALF&&!isBelow(at.x),drawn:pet.rear?1-soft(Math.min(1,Math.max(0,(lifted-.06)/.5))):0,...pet.rear&&onPage()});}
// ground_: the ground isn't painted yet, so his shadow comes after it (shadow).
const shadow=()=>{const x=otis.state.x;if(Math.abs(x)>HALF&&!isBelow(x))otisToo(true);};
// The person. The mirror shows all of them, also when you look through their eyes or stand so close behind that they fade.
let ground_=false;function body(){otisToo();const much=part?whole:shown;if(much>0&&inView(you.x,.85+up,you.z,1.2))person.draw({set,time:clock},you,much,!part&&follow.within,h/(2*ty*Math.max(.3,Math.hypot(eye[0]-you.x,eye[1]-1-up,eye[2]-you.z))));}
const STASH=[COUCH.x+1.02,.75,COUCH.z+.1,1.35],far=t=>Math.hypot(t.x-eye[0],t.up-eye[2]);
const couch=createCouch({gl,program}),frames=createFrames({gl,program}),casings=createCasings({gl,program}),bung=createBung({gl,program}),dj=createDj({gl,program}),fairy=createFairy({gl,program}),plush=createPlush({gl,program}),raia=createRaia({gl,program}),vapor=createRaiaSmoke({gl,program}),darren=createDarren({gl,program}),stash=createStash({gl,program}),smoke=createSmoke({gl,program});let said='',with_=null;
// Whom you could talk to here.
const talker=()=>rise<1||seated?null:dj.near(you)?dj:darren.near(you)&&Math.abs(you.x)<HALF?darren:null;
// What the DJ or Darren says hangs over his head, and stays inside the picture; walking off ends it.
function hush(){said='';dj.hush();darren.hush();if(say){say.hidden=true;say.textContent='';}}
function bubble(){if(!say)return;const who=talker();if(who!==with_){hush();with_=who;}if(!who)return;if(who.words!==said){said=who.words;say.textContent=said;say.hidden=!said;}if(!said)return;const [x,y,z]=who.head,a=x-eye[0],b=y+.06-eye[1],c=z-eye[2],f=Math.max(.2,a*D[0]+b*D[1]+c*D[2]),u=(a*R[0]+c*R[2])/f/tx,v=(a*U[0]+b*U[1]+c*U[2])/f/ty,W=innerWidth,H=innerHeight,w2=say.offsetWidth/2+10,h2=say.offsetHeight+10;const to=(u*.5+.5)*W,left=Math.max(w2,Math.min(W-w2,to)),most=Math.max(0,w2-36);say.style.left=left+'px';say.style.setProperty('--tail',Math.max(-most,Math.min(most,to-left))+'px');/* its point stays on whoever speaks, also at the picture's edge */say.style.top=Math.max(h2+8,Math.min(H-(table.mode==='seated'?168:110),(.5-v*.5)*H-14))+'px';}
function draw(t){bubble();film=lookAt(cam.x,cam.z);picture(t);if(shine)glow.draw(w,h,film,lifted);}
function picture(t){const quiet=still();if(quiet)t=4;clock=t;grainAt=quiet?0:Math.floor(t*9)%64;
 const dpr=Math.min(sharp,devicePixelRatio);w=Math.round((canvas.clientWidth||innerWidth)*dpr);h=Math.round((canvas.clientHeight||innerHeight)*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);D[0]=sy*cp;D[1]=sp;D[2]=-cy*cp;R[0]=cy;R[2]=sy;U[0]=-sy*sp;U[1]=cp;U[2]=cy*sp;ty=Math.tan(FOV/2)*(w<h?1.15:1);tx=ty*w/h;eye[0]=cam.x;eye[1]=cam.y;eye[2]=cam.z;
 const here=roomAt(eye[0],eye[2]),past=!here.apart&&here.id!=='open';pane=ALL;awake.clear();awake.add(here);
 // Nearest first, walls last: nothing is painted that something else then covers.
 gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);{const [r,g,b]=here.sky||[.1,.2,.3];gl.clearColor(r,g,b,1);}gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(here.apart){body();here.draw({...made,t,thick});return;}
 // Past the doorway you are among other walls, and the endless room is only what shows through it.
 // out: where the endless room shows from here. Whoever stands in here is drawn before the room, which is dear, so nothing behind them is painted.
 /* a room behind another one looks out through that one, while the way between is open */const via=here.beyond&&made[here.beyond].open(made)?ROOMS.find(r=>r.id===here.beyond):here,out=past?outlook(via):ALL;let glass=false;if(out){pane=out;glass=inView(MIRROR.x,PANE[0],0,PANE[1]);if(glass)reflect();pane=ALL;}
 if(past){const sheen=here.gloss?polish(here):0;const late=here.late||software;if(!late){ground_=true;body();ground_=false;}here.draw({...made,inView:inside(here),t,sheen,tall:h/(2*ty)});if(late)body();else shadow();}
 if(out){pane=out;if(via.yard)only(yard=out);view(glass,!past);if(yard){yard=null;gl.disable(gl.SCISSOR_TEST);}pane=ALL;}
 if(here.over){const much=wet()*soft(Math.min(1,(Math.abs(eye[0])-HALF)/2.5));here.over({...made,t,bend:much>.01&&{much,take:()=>lens.take(w,h)}});}}
// What the shiny floors show: the room once more from under the floor, small. It comes up as you walk in, so nothing jumps at the doorway.
function polish(r){const {back,always}=r.gloss,much=(always?wet():spare())*soft(Math.min(1,Math.max(0,(Math.abs(eye[0])-HALF)/2.5)));if(much<.01||eye[1]<.2)return 0;
 const was=[w,h,film,grainAt],turn=()=>{for(const v of [eye,D,R,U])v[1]=-v[1];};[w,h]=floor.size(w,h);film=PLAIN;part=ALL;grainAt=-1;turn();
 floor.take(w,h,back,()=>{body();(r.through||r.draw)({...made,t:clock,sheen:-1});});
 turn();part=null;[w,h,film,grainAt]=was;gl.viewport(0,0,w,h);return much;}
// The endless room and what stands in it, seen from eye. In the mirror nothing of the mirror itself is drawn, and toys are far enough off to be drawn coarsely.
function view(glass,people=true){if(people)body();
 const desk=inView(DESK.x,TOP/2,DESK.z,Math.hypot(DESK.w,DEEP,TOP)/2+.1);const most=lifted<1?4.4:level>2?1.8:1.3;seen.length=glazed.length=0;
 if(desk)for(const t of things)if(t.toy&&inView(t.x,TOP,t.up,t.w*t.reach)){
  // The size of one of its squares in picture points decides how finely it is drawn; a little slack keeps it from flickering between two. While they fill out you can't look closely.
  if(part){seen.push(t);if(t.toy.glass&&lifted>0)glazed.push(t);continue;}
  const px=t.w*t.toy.body.edge*h/(2*ty)/Math.max(.1,Math.hypot(t.x-eye[0],TOP-eye[1],t.up-eye[2]));while(t.fine<2&&px*2**(t.fine+1)<most)t.fine++;while(t.fine&&px*2**t.fine>most*1.2)t.fine--;seen.push(t);if(t.toy.glass&&lifted>0)glazed.push(t);}
 if(inView(chair.at.x,CHAIR.h/2,chair.at.z,.8))chair.draw(set,{near:(level>2?2.8:1)*Math.hypot(eye[0]-chair.at.x,eye[1]-.8,eye[2]-chair.at.z),thick,part});
 if(inView(FAIRY.x,2.4,FAIRY.z,2.65))fairy.draw({set},FAIRY.big*h/(2*ty*Math.max(.3,Math.hypot(eye[0]-FAIRY.x,eye[1]-2.4,eye[2]-FAIRY.z)))/(part?2:1));
 // Raia before her bed: what she hides of it is then never colored. Sitting or ducking far along the hall (Darren's seat), the petals hide her: not drawn.
 if((eye[1]>1.35||Math.hypot(eye[0]-RAIA.x,eye[2]-RAIA.z)<12)&&LYING.some(([x,y,z])=>inView(x,y,z,.62)))raia.draw({set},h/(2*ty*Math.max(.3,Math.hypot(eye[0]-RAIA.x,eye[1]-.7,eye[2]-RAIA.z)))/(part?2:1));
 if(inView(PLUSH.x,.42,PLUSH.z,1.7))plush.draw({set},h/(2*ty*Math.max(.3,Math.hypot(eye[0]-PLUSH.x,eye[1]-.5,eye[2]-PLUSH.z)-1.2))/(part?2:1));
 if(inView(DJ.x+.3,.95,DJ.z,1.2))dj.draw({set},h/(2*ty*Math.max(.3,Math.hypot(eye[0]-DJ.x,eye[1]-1.2,eye[2]-DJ.z)))/(part?2:1));
 // Darren, his table and all he smokes with; what is seen through comes last (haze).
 if(inView(DARREN.x+.2,.66,DARREN.z,.85))darren.draw({set},h/(2*ty*Math.max(.3,Math.hypot(eye[0]-DARREN.x,eye[1]-1,eye[2]-DARREN.z)))/(part?2:1));
 const stash_=inView(...STASH)&&h/(2*ty*Math.max(.25,Math.hypot(Math.max(0,Math.abs(eye[0]-STASHTABLE.x)-.4),eye[1]-.45,Math.max(0,Math.abs(eye[2]-STASHTABLE.z)-.55))))/(part?2:1);if(stash_)stash.draw({set},stash_);
 // Bung Bung before the couch: what she hides of it is then never colored.
 if(inView(BUNG.x,BUNG.y,BUNG.z,BUNG.wide))bung.draw({set},h/(2*ty*Math.max(.3,Math.hypot(eye[0]-BUNG.x,eye[1]-BUNG.y,eye[2]-BUNG.z)))/(part?2:1));
 if(inView(COUCH.x,.43,COUCH.z,1.5))couch.draw({set},h/(2*ty*Math.max(.3,Math.hypot(Math.max(0,eye[0]-COUCH.x-.5),eye[1]-.45,Math.max(0,Math.abs(eye[2]-COUCH.z)-1.24))))/(part?2:1));
 if(desk){set(wood);gl.uniform1i(wood.u.deskT,3);gl.uniform1i(wood.u.woodT,4);gl.uniform1f(wood.u.up,lifted);gl.uniform1f(wood.u.flat_,.02+.98*lifted);gl.bindVertexArray(solidMesh.vao);gl.drawArrays(gl.TRIANGLES,0,solidMesh.n);gl.bindVertexArray(bookMesh.vao);gl.drawArrays(gl.TRIANGLES,0,bookMesh.n);}
 if(seen.length){set(toy);gl.uniform1f(toy.u.up,lifted);gl.uniform1f(toy.u.pass,0);gl.enable(gl.CULL_FACE);for(const t of seen){settle(toy,t);gl.bindVertexArray(t.toy.body.vao);paint(t.toy.body,part?2:t.fine);}gl.disable(gl.CULL_FACE);}
 if(glass)mirror.frame(set);
 frames.draw({set,inView,eye},!!part);casings.draw({set,inView,eye},!!part);
 const wall=()=>{set(walls);gl.uniform1i(walls.u.endT,0);gl.uniform1i(walls.u.sideT,1);gl.uniform1i(walls.u.ceilT,2);};
 // The doorways, each with what shows through it, unless you are past it yourself.
 /* the walls around the doorways first, all with one painter, then what shows through them */const ways=DOORS.filter(r=>eye[0]*r.door.side<=HALF).map(r=>[r,meet(doorway(r.door),pane)]).filter(([,box])=>box);if(ways.length){wall();gl.uniform1f(walls.u.layer,1);for(const [r] of ways)r.rim(made);}
 for(const [r,box] of ways){const was=pane;pane=box;only(box);(r.through||r.draw)({...made,inView:inside(r),t:clock});pane=was;awake.add(r);if(part||yard)only(part||yard);else gl.disable(gl.SCISSOR_TEST);}
 lawn.draw({set,eye,D,R,U,ty,w,h,thick,coarse:!!part,pane});wall();gl.uniform1f(walls.u.layer,0);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);frames.shade({set});casings.shade({set});
 // Not in the mirror, which is far off.
 if(!part){if(stash_)stash.glass({set,eye},stash_);if(inView(COUCH.x+1.07,1.1,COUCH.z,1.9))smoke.draw({set},clock);if(vapor.many&&inView(RAIA.x-.6,.9,RAIA.z-.4,.9))vapor.draw({set});}
 float(0);
 if(desk){set(wood);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(flatMesh.vao);gl.drawArrays(gl.TRIANGLES,0,flatMesh.n);
 // Glass last, farthest jar first: the far wall, then the near one.
 if(glazed.length){set(toy);gl.uniform1f(toy.u.up,lifted);gl.uniform1f(toy.u.pass,1);gl.enable(gl.CULL_FACE);for(const t of glazed.sort((a,b)=>far(b)-far(a))){settle(toy,t);gl.uniform1f(toy.u.card,t.toy.clear);gl.bindVertexArray(t.toy.glass.vao);for(const s of [gl.FRONT,gl.BACK]){gl.cullFace(s);paint(t.toy.glass);}}gl.disable(gl.CULL_FACE);}
 if(lifted<.3){set(card);gl.uniform1i(card.u.deskT,3);gl.uniform1f(card.u.up,1-soft(lifted/.3));gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(cardMesh);gl.bindBuffer(gl.ARRAY_BUFFER,cardData);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
  for(const t of things){if(!t.toy)continue;const [u,v,w,h]=t.uv.map(n=>n/1024),y=t.h/t.w;settle(card,t);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,u,v+h,.5,0,u+w,v+h,-.5,y,u,v,.5,y,u+w,v]),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}}
 if(pet.rear&&!part){const p=onPage();otis.onDesk({set},{dark:otis.state.on*soft(lifted),card:pet.mode==='there'||pet.mode==='stand'?1-soft(Math.min(1,lifted/.14)):0,page:p.page});}
 gl.depthMask(true);gl.disable(gl.BLEND);}}
// awake: the rooms that were in the last picture; the others sleep (rooms.js).
const awake=new Set(),seen=[],glazed=[],PLAIN=lookAt(0,0).map(()=>0);
const hint=()=>hintLine.classList.add('gone');
const controls=createControls({canvas,pad,signal,you,seated:()=>seated,depth:()=>DEEP,sitDown:()=>sitDown(),act:()=>{if(!spot||spot==='hop')return false;jump();return true;},hint,keep:bounce.keep,flying:()=>isBounce(you.x)&&bounce.flying()}),leap=controls.leap;
// Sitting is the real page. Getting up puts this room over it, exactly in place, lifts your head and takes you back a few steps.
let seated=true,rise=1,from=null,to=null,busy=false,running=false,last=0,broken=false,frame=0,trip=0,hold=false,close=true,spot='',chat=false,queued='',low=false,tick=performance.now()/1000%1000;
function deskView(){return {...seat,yaw:0,pitch:-Math.PI/2};}
// Your eyes stay on the desk while you move, and lift only at the end.
function atDesk(p){return -Math.atan2(p.y-TOP,Math.hypot(p.x-seat.x,p.z-seat.z));}
const pose=()=>({...cam});
function move(sit){seated=sit;queued='';if(!sit)leap.stop();table.clear();leaving=false;
 // From beyond the doorway you start back at it, or the way to the desk would lead through walls.
 if(sit&&Math.abs(you.x)>HALF-.7){const x=Math.sign(you.x)*(HALF-1.2),{z}=wayOut(you.x,you.z);Object.assign(cam,{x,y:EYE,z,yaw:Math.atan2(DESK.x-x,z-DESK.z),pitch:-.1});}cam.yaw=Math.atan2(Math.sin(cam.yaw),Math.cos(cam.yaw));from=pose();controls.reset();to=deskView();
 // Getting up ends where the walking view begins: behind the person, who stands a step from the desk.
 if(!sit){way.up(still());follow.behind();Object.assign(you,{x:DESK.x,y:EYE,z:DESK.z+DEEP/2+1.35,yaw:0,pitch:-.13});stand(0,true);to=pose();Object.assign(cam,from);}if(sit)way.back(still());rise=calm?.999:0;}
// The person and the view of them, for where you are now.
// In the flooded room you stand on its bottom or on a stone, and hips and view follow softly, as on the hill. It lasts until you are quite back on the level.
const wading=()=>isMermaid(you.x,you.z)||isStar(you.x,you.z)||Math.abs(you.x)<20&&you.y!==EYE;
// The rooms you are in or can see go on.
function alive(t){const at=roomAt(you.x,you.z);sleep(t,made,r=>r===at||awake.has(r)||!!at.keeps?.includes(r.id));}
function wade(dt){if(isBounce(you.x)||isBelow(you.x)||!wading())return;const to=EYE+floorAt(you.x,you.z);you.y+=(to-you.y)*(still()?1:1-Math.exp(-dt*9));if(Math.abs(to-you.y)<.001)you.y=to;}
let stood=[0,0];function stand(dt,snap,way=0){const quiet=still();if(Math.hypot(you.x-stood[0],you.z-stood[1])>.7)snap=true;stood=[you.x,you.z];if(snap&&rise<1)person.yaw=you.yaw;const pit=isBounce(you.x),on=pit||isBelow(you.x)||wading();const g=on?you.y-EYE:0,{high}=leap;up=g+high;air=pit?bounce.air():leap.air;figure(dt,way,snap);
 // The camera takes a jump a little softer than the body, except through their own eyes; with less movement it stays down.
 const to=quiet&&!follow.eyes?0:high;raised=snap||quiet||follow.eyes?to:raised+(to-raised)*(1-Math.exp(-dt*16));if(!high&&raised<.002)raised=0;sight=(pit?bounce.view():g)+raised;follow.place(dt,snap||quiet,sight,leap.duck,raised);}
// Only the body. In the air it needs to know how high; on a level floor it finds the ground by itself.
let raised=0,sight=0;function figure(dt,way=0,snap=false){const {high,duck}=leap;person.step(dt,you,{...follow.wish(),way,still:still(),snap,up:isBounce(you.x)||isBelow(you.x)||wading()?up:high?floorAt(you.x,you.z)+high:null,air,duck});}
// The same while the hole or the door takes you somewhere. Seen from behind, the camera stays and watches; from the new place on it is behind them again.
function carried(dt){const {x,z}=you,ride=bounce.going()?bounce:below,done=ride.step(dt),how=ride.way();dt=Math.min(.1,dt);leap.step(dt,{sat:true});const {duck}=leap;if(done){you.vx=you.vz=0;stand(dt);return true;}
 const quiet=still(),far_=Math.hypot(you.x-x,you.z-z)>.7,fell=how.face!==null,way=fell||far_||how.there?0:Math.hypot(you.x-x,you.z-z),on=isBelow(you.x),wish=follow.wish();up=you.y-EYE;air=how.air;stood=[you.x,you.z];
 if(!follow.eyes){wish.facing=how.there?on?Math.PI/2-.06:you.yaw:fell?how.face:way>.001?Math.atan2(you.x-x,z-you.z):null;if(!how.there||fell)wish.look=wish.nod=0;}
 const body={...you,vx:way&&dt?(you.x-x)/dt:0,vz:way&&dt?(you.z-z)/dt:0};person.step(dt,body,{...wish,way,still:quiet,snap:far_,up:on||how.up||fell&&!how.there?up:null,air,duck});
 // Thrown out of the roof: the camera already waits where you will land, and watches you come.
 if(how.watch&&!follow.eyes){if(far_){const y=you.y,fx=you.x;Object.assign(you,{x:GATE.x-1.75,y:EYE});follow.place(dt,true,0);Object.assign(you,{x:fx,y});}follow.watch(far_?1:dt,up);}
 else if(how.there||follow.eyes)follow.place(dt,far_||quiet,up,duck);else if(!quiet)follow.watch(dt,up);return false;}
// At the table in the dark room, or on the couch. Meanwhile you can look around; asking to walk gets them up.
const table=createSeats(you);let calmKeys=false,swing=false,had=false,leaving=false,crane=0,both=0,roomy=0;
function atTable(dt){controls.step(dt,true);dt=Math.min(.1,dt);const quiet=still();if(leaving&&person.free){leaving=false;table.rise();}else if(table.mode==='seated'&&!leaving){if(!controls.walks)calmKeys=true;else if(calmKeys){getOff();}}
 const a=table.step(dt,quiet),far_=quiet&&!!a.done,{duck}=leap,wish=follow.wish();wish.facing=a.facing;if(follow.eyes)wish.look=wish.nod=0;air=0;/* in the pool its bottom is the ground */if(table.wet)wade(dt);up=table.wet?you.y-EYE:0;const wet=table.wet?up:null,low_=up-table.lower*a.k;/* on the couch the view turns once to where Darren shows: beside you through their own eyes, else from the front */if(!table.look||!table.mode||table.mode==='out')swing=had=false;else{if(had!==follow.eyes+1){had=follow.eyes+1;swing=true;}if(swing){const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),{look,watch}=table,off=turn(you.yaw-watch.yaw),d=follow.eyes?turn(look.yaw+(innerWidth<innerHeight?.2:0)-you.yaw):Math.max(-watch.far,Math.min(watch.far,off))-off,up_=(follow.eyes?look.pitch:Math.max(watch.low,Math.min(watch.high,you.pitch)))-you.pitch,k=quiet?1:1-Math.exp(-dt*3.2);you.yaw+=d*k;you.pitch+=up_*k;if(quiet||Math.abs(d)+Math.abs(up_)<.03)swing=false;}}stood=[you.x,you.z];
 person.step(dt,{...you,vx:a.vx,vz:a.vz},{...wish,way:a.way,still:quiet,snap:far_,up:wet,sit:a.done==='up'?null:a.sit,duck,smoke:!table.couch||table.mode!=='seated'?'':darren.words?'wait':'go'});follow.place(dt,far_||quiet,low_,duck);
 /* their eyes go along when they lean to the ashtray */crane+=(+follow.eyes-crane)*(1-Math.exp(-dt*9));if(crane>.01&&person.crane)peer(crane);
 both+=((table.couch&&table.mode!=='out'&&!follow.eyes?a.k:0)-both)*(quiet?1:1-Math.exp(-dt*3));if(both>.002)widen(both);else roomy=0;shown=follow.thin(low_,duck);
 if(a.done){busy=false;calmKeys=false;if(a.done==='seated'&&table.couch){with_=darren;darren.greet();}if(a.done==='up'){controls.pause();stand(0,quiet);}spot=offer();onChange();}}
// Whatever is in their hand goes back first.
function getOff(){busy=true;spot='';leaving=true;person.leave();controls.pause();onChange();}
function peer(k){const [x,y]=person.crane;cam.x+=Math.sin(person.yaw)*x*k;cam.z-=Math.cos(person.yaw)*x*k;cam.y+=y*k;}
// From outside the picture takes in both of them: to the middle of the couch and further back, as far as nothing is in the way.
function widen(k){const cp=Math.cos(cam.pitch),far=innerWidth<innerHeight?1.5:.45,to=[-Math.sin(cam.yaw)*cp*far,-Math.sin(cam.pitch)*far-.3,(DARREN.z-you.z)*.5+Math.cos(cam.yaw)*cp*far];let t=0;while(t<1&&open(cam.x+to[0]*(t+.05),cam.y+to[1]*(t+.05),cam.z+to[2]*(t+.05)))t+=.05;roomy=Math.min(t,roomy+.03);cam.x+=to[0]*k*roomy;cam.y+=to[1]*k*roomy;cam.z+=to[2]*k*roomy;}
const away={};
// Darren, his table and the smoke go on while you are anywhere near.
function life(dt){dt=Math.min(.1,dt);if(rise<1&&seated)person.putBack(dt);if(Math.hypot(you.x-RAIA.x,you.z-RAIA.z)<NEARBY){raia.step(dt,you,still());vapor.step(dt,raia.breath,still());}if(Math.hypot(you.x-DARREN.x,you.z-DARREN.z)>NEARBY)return;const quiet=still();darren.step(dt,you,quiet,table.couch&&table.mode==='seated');/* so close that they are not drawn: nor is what they hold */const mine=person.smoking;away.joint=!shown&&!follow.within&&rise===1&&person.state().smoke.held?{...mine.joint,p:[mine.joint.p[0],-9,mine.joint.p[2]]}:mine.joint;stash.step(dt,darren,Object.assign(away,{mouth:mine.mouth,aim:mine.aim,exhale:mine.exhale}),quiet);smoke.step(dt,{darren,you:person.smoking},quiet);}
const gone=mine=>mine!==trip;
// Shows the journal again at once, whatever was going on up here.
function restore(){trip++;queued='';low=false;raised=0;hush();trail.clear();way.home();table.clear();leaving=false;with_=null;person.putBack();chair.slide(0,DEEP);below.stop();bounce.stop();spot='';up=air=0;seated=true;busy=running=false;rise=1;lifted=shown=whole=0;controls.release();cancelAnimationFrame(frame);canvas.hidden=true;canvas.classList.remove('shown','held');root.style.visibility='';root.inert=false;onChange();}
function fail(error){if(broken)return;broken=true;restore();onBreak(error);}
async function getUp(){if(busy||!seated||broken)return;busy=true;const mine=++trip;root.inert=true;onChange();try{
 if(scene.controller.state!=='closed'){await scene.close();for(let i=0;i<30&&scene.controller.state!=='closed'&&!gone(mine);i++)await wait(60);}
 if(gone(mine))return;if(scene.controller.state!=='closed'){restore();return;}
 scene.toDesk();await wait(20);
 // Usually the desk is already in full view and there is nothing to wait for.
 const moving=[...root.querySelectorAll('.book-camera,.desk-plane,.desk-wood,.front-cover,.paw-arm')].flatMap(e=>e.getAnimations()).filter(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity);if(moving.length)await Promise.race([Promise.allSettled(moving.map(a=>a.finished)),wait(700)]);if(gone(mine))return;
 measure(root);Object.assign(cam,deskView());lifted=shown=whole=0;way.there();cat(0);canvas.hidden=false;apply(quality.visit());draw(tick);await painted();if(gone(mine))return;canvas.classList.add('shown');move(false);start();await wait(calm?20:220);if(gone(mine))return;root.style.visibility='hidden';canvas.focus({preventScroll:true});}catch(error){fail(error);}}
function sitDown(){if(busy||seated||broken)return;busy=true;move(true);onChange();}
// Jump into the hole, or take the door back to the desk: only when asked, and only right beside it.
function jump(){if(busy||seated||broken||!spot||spot==='hop')return;
 // In the air you come down first; if it is still in reach then, it happens.
 if(leap.high&&spot!=='talk'){queued=spot;return;}queued='';if(spot==='stand'){getOff();return;}if(spot==='talk'){talker()?.talk();return;}busy=true;if(spot==='sit'){spot='';controls.pause();table.sit();onChange();return;}if(spot==='portal')bounce.go(false,still());else below.go(spot,still());spot='';controls.pause();onChange();}
async function arrived(){const mine=trip;if(!seated){busy=false;onChange();return;}
 root.style.visibility='';await wait(30);if(gone(mine))return;canvas.classList.remove('shown');await wait(calm?20:320);if(!gone(mine))restore();}
// What a press would do from here. hop: Space is for bouncing.
const offer=()=>table.mode==='seated'?table.couch?'talk':'stand':isBounce(you.x)?'hop':table.near()>=0?'sit':bounce.spot()||below.spot()||(talker()?'talk':'');
const near=()=>Math.hypot(Math.max(0,Math.abs(you.x-DESK.x)-DESK.w/2),Math.max(0,Math.abs(you.z-DESK.z)-DEEP/2))<1;
// How high you are jumping: in the giant bounce house, and on the way in and out of it. Otis jumps along.
const hop=()=>bounce.going()?Math.max(0,you.y-EYE):isBounce(you.x)?bounce.over():leap.high;
function walk(dt){const sway=go(dt);bung.step(Math.min(.1,dt),{x:you.x,y:table.mode==='seated'?1.15:1.5,z:you.z},still());tread(Math.min(.1,dt));life(dt);if(pet.mode!=='desk'){const t=Math.min(.1,dt);const f=below.fall();if(f)way.fall(t,you,f,you.y-EYE);else way.step(t,you,hop(),table.wait,table.nodes);cat(t);}return sway;}
// The path through the grass. Nobody leaves one in the air, on the way down the hole, or at the desk.
function tread(dt){const up_=rise<1||seated||below.going()||bounce.going();if(!isBelow(you.x)&&Math.abs(you.x)>HALF+4){trail.clear();return;}trail.step(dt,still(),you,{you:{x:you.x,z:you.z,wide:.4,much:up_?0:1-air},pet:{x:pet.x,z:pet.z,wide:.24,much:up_||pet.mode==='desk'?0:.75*pet.thin*(1-pet.air)}});}
function go(dt){
 if(rise<1){rise=Math.min(1,rise+dt/2.3);const a=soft(rise),head=soft(seated?Math.min(1,rise*2.2):Math.max(0,rise*2-1));for(const k of ['x','y','z','yaw'])cam[k]=from[k]+(to[k]-from[k])*a;const look=atDesk(cam);cam.pitch=seated?from.pitch+(look-from.pitch)*head:look+(to.pitch-look)*head;lifted=seated?Math.max(0,1-soft(Math.max(0,rise*2-1))):soft(Math.min(1,rise*2));if(seated)chair.slide(rise,DEEP,seat.x-DESK.x);
  // They appear once you are past them, and are gone well before you sit.
  shown=(seated?1-soft(Math.min(1,rise*3.3)):cam.z>you.z?1:0)*(follow.within&&!seated?0:Math.min(soft(Math.min(1,Math.max(0,Math.hypot(cam.x-you.x,cam.z-you.z)/.7-.7))),seated?shown||0:1));
  // In the mirror they stand there before you look up, and are gone once you look down.
  whole=seated?shown:soft(Math.min(1,rise*2));
  // Whoever sat down in the middle of a jump, or ducked, still lands and stands up.
  if(seated&&(leap.high||leap.duck)){const t=Math.min(.1,dt),g=up-leap.high;leap.step(t);up=g+leap.high;if(!isBounce(you.x))air=leap.air;figure(t);}
  if(rise===1){lifted=whole=seated?0:1;shown=seated?0:follow.thin();arrived();}return 0;}
 if(seated)return 0;
 if(below.going()||bounce.going()){const there=carried(dt);shown=follow.thin(up);if(there){busy=false;close=near();spot=offer();onChange();}return 0;}
 if(table.mode){atTable(dt);/* the ducks and the water go on around you */if(table.wet)alive(Math.min(.1,dt));return 0;}
 if(near()!==close){close=!close;onChange();}const {x,z}=you,sway=controls.step(dt),t=Math.min(.1,dt);/* a floor that gives comes up again while you are off it */you.push=person.push*(1-leap.air)-.8*leap.air;below.move(t,still());below.climb(dt);wade(t);if(isBounce(you.x)&&bounce.move(t,leap,still())){busy=true;spot='';bounce.go(true,still());controls.pause();onChange();return 0;}const at=offer(),too=at==='sit'&&!!talker();if(at!==spot||leap.low!==low||too!==chat){spot=at;low=leap.low;chat=too;onChange();}if(queued&&!leap.high){const mine=queued;queued='';if(mine===spot){jump();return 0;}}
 alive(t);dj.step(t,you,still());stand(t,false,Math.hypot(you.x-x,you.z-z));shown=follow.thin(sight,leap.duck);return sway;}
// Pictures are unpacked beside the page and handed over one at a time.
const load=async(src,unit,wrap,art)=>{const i=await createImageBitmap(await (await got(src)).blob(),{premultiplyAlpha:art?'premultiply':'none'});gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,art?4:Math.floor(Math.log2(Math.max(i.width,i.height)))+1,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();if(art)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);await breath();};
// The quality the room is drawn at. quality.js decides on it; here it is only carried out.
let level=0,quality=null;
function use(n){level=Math.max(0,Math.min(LEVELS.length-1,n));sharp=LEVELS[level][0]*Math.min(1.75,devicePixelRatio);thick=LEVELS[level][1];}
const apply=q=>{use(q.level);shine=q.glow;},watch=createStopwatch(gl);
// How often this screen shows a new picture (ms), taken while everything loads.
let pace=16.7,counting=true;{const gaps=[];let l=0;const f=n=>{if(l)gaps.push(n-l);l=n;if(gaps.length>5)pace=Math.max(4,Math.min(17,gaps.slice().sort((a,b)=>a-b)[gaps.length>>2]));if(counting&&gaps.length<90&&!signal.aborted)requestAnimationFrame(f);};requestAnimationFrame(f);}
// The room only draws while you are up; at the desk it costs nothing.
function start(){if(running)return;running=true;last=0;let [ox,oz]=[cam.x,cam.z];
 // Time comes from the screen's own beat. A long wait counts as a short one, so nothing jumps.
 const loop=n=>{if(!running)return;try{const gap=last?n-last:0,dt=Math.min(.05,Math.max(0,gap)/1000);last=n;tick+=dt;now_=paused();
  if(!hold){if(quality.frame(gap,watch.read(),roomAt(cam.x,cam.z).id,Math.hypot(cam.x-ox,cam.z-oz)>5))apply(quality.now);ox=cam.x;oz=cam.z;walk(dt);if(running){watch.start(quality.curious);draw(tick);watch.stop();}}}catch(error){fail(error);return;}finally{now_=null;}frame=requestAnimationFrame(loop);};frame=requestAnimationFrame(loop);}
canvas.addEventListener('webglcontextlost',()=>fail(Error('The room lost its picture')),{signal});
// Going back to another entry in the browser belongs to the journal, so it is shown at once.
addEventListener('popstate',()=>{if(busy||!seated)restore();},{signal});
const files=Promise.all([load(FILES.end,0,false),load(FILES.side,1,true),load(FILES.ceil,2,true),load(FILES.desk,3,false,true),load(FILES.below,10,false),load(FILES.fish,14,false),load(base+'book/desk-wood.png?v='+VERSION,4,true,true),solids(FILES.toys),soap.load({got,url:FILES.girl}),bath.load({got,url:FILES.tiles,cats:FILES.cats}),bedroom.load({got,url:FILES.bed}),crosses.load({got,url:FILES.scratch,her:FILES.crossHer}),starpool.load({got,url:FILES.starArt,model:FILES.starThings}),carwash.load({got,url:FILES.carWash}),castle.load({got,url:FILES.bunny}),mermaid.load({got,url:FILES.graves,her:FILES.mermaid}),person.load({got,url:FILES.person,art:FILES.face}),dj.load({got,url:FILES.dj,art:FILES.djArt}),fairy.load({got,url:FILES.fairy,art:FILES.fairyArt}),plush.load({got,url:FILES.plush}),raia.load({got,url:FILES.raia,art:FILES.raiaArt}),couch.load({got,url:FILES.couch}),frames.load({got,url:FILES.frame}),bung.load({got,url:FILES.bung}),darren.load({got,url:FILES.darren,art:FILES.darrenArt}),stash.load({got,url:FILES.stash,art:FILES.stashArt}),otis.load({got,url:FILES.otis,base})]);files.catch(()=>{});await breath();lawn=createLawn({gl,program:grass,buffer,fill,rnd,A});await files;
gl.activeTexture(gl.TEXTURE4);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);{const n=new Uint8Array(256*256*4);for(let i=0;i<n.length;i+=4){n[i]=rnd()*256;n[i+1]=rnd()*256;n[i+2]=rnd()*256;n[i+3]=(rnd()+rnd())*127.99;}gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,n);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);}
await castle.paint(quad);await soap.paint(quad);for(const p of programs)await linked(p);crosses.merge();starpool.hang();if(gl.isContextLost())throw Error('No picture');
// Try the way up out of sight, and pick the finest picture this device draws in time. It also readies everything, so the first step doesn't stall.
// The last place is the dearest: right behind the desk, looking down over everything on it, with the chair and the long lawn beyond.
{measure(root);const FRONT=DESK.z+DEEP/2,PLACES=[[1.62,.9,-.62,1],[1.52,4.05,-.13,1],[1.5,-.3,-1.5,.2],[1.62,-DEEP-.4,-.6,1,Math.PI]],go=([y,z,pitch,up,yaw=0])=>{Object.assign(cam,{x:DESK.x,y,z:FRONT+z,yaw,pitch});Object.assign(you,{x:DESK.x,z:cam.z-2.7});person.step(0,you,{snap:true});beside();lifted=shown=whole=up;};await breath();
 // What drawing takes (ms), the best of a few tries, unless it is far more than goal anyway. go sets the view; pass: 0 lets no time go by, so what swims stays where it was drawn.
 const time=async(go,tries,goal,pass=1)=>{let best=1e9;for(let k=0;k<tries&&!(k&&best>goal*3);k++){go();draw(k*pass);await painted();const s=performance.now();go();draw((k+.1)*pass);draw((k+.2)*pass);await painted();best=Math.min(best,(performance.now()-s)/2);}return best;};
 // Ordinary places decide, not the dearest one; judging while you walk looks after that. Without a graphics chip there is no time to give away, so there it is the dearest.
 const cost=async goal=>{const all=[];for(const p of PLACES)all.push(await time(()=>go(p),3,goal));return all.sort((a,b)=>b-a)[software?0:1];};
 // Every room is drawn once, which readies it.
 const visit=([x,z,yaw=x<-HALF?-Math.PI/2:Math.PI/2])=>{lifted=shown=whole=1;const left=x<-HALF;Object.assign(cam,{x,y:EYE,z,yaw,pitch:0});Object.assign(you,{x:left?x-2:x+2,z});person.step(0,you,{snap:true});beside();};
 shine=true;for(const r of ROOMS)for(const at of r.warm){visit(at);draw(0);await painted();}shine=false;
 // The page goes on drawing meanwhile, so what is measured already holds the window's own share.
 const measured=async(n,goal)=>{use(n);return cost(goal);},found=software?{target:Math.max(pace,8.3),...await seek(measured,Math.max(pace,8.3)*SHARE)}:await choose(measured,pace),goal=found.target*SHARE;use(found.level);
 // The glow comes on top only if there is still time for it; the sharpness is never lowered for it. If pictures come late it is also the first thing to go.
 shine=true;const lit=await cost(goal),costs={};shine=lit<=goal*1.12;
 if(!software)for(const r of ROOMS)if(r.id!=='open')for(const at of r.warm)costs[r.id]=Math.max(costs[r.id]||0,await time(()=>visit(at),2,goal,0));
 quality=createQuality({plans:plan(costs,{level,glow:shine},found.target),target:found.target,glowCost:Math.max(1.05,Math.min(1.6,lit/found.ms)),timed:watch.works&&!software,fixed:software});
 if(gl.isContextLost())throw Error('No picture');
 // His paw on the desk is drawn once too, halfway out of the page.
 Object.assign(cam,deskView());way.there();for(const l of [0,.1,.3]){lifted=l;cat(0);draw(0);await painted();}
 counting=false;way.home();lifted=shown=whole=0;}
let later;addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>{if(canvas.hidden||seated||broken)return;try{measure(root);}catch(error){fail(error);}},350);},{signal});
const state=()=>({eyes:follow.eyes,sat:table.mode,shown,far:follow.far,seated,busy,rise,lifted,running,near:close,spot,chat:chat&&spot==='sit',duck:leap.duck,high:leap.high,low:leap.low,thick,sharp,level,pace,glow:shine});
const size=()=>({w:DESK.w,d:DEEP});
const list=()=>things.map(t=>({n:t.n,x:t.x,z:t.up??t.z,w:t.w,h:t.h,a:t.a}));
/* chat: Space sits you down here, but there is also someone to talk to. T talks wherever anyone is near, sitting or standing. */return {getUp,sitDown,jump,talk(){if(!busy&&!broken)talker()?.talk();},rise(){if(!busy&&table.mode==='seated')getOff();},state,size,list,you,cam,person:person.state,otis:pet,chair:chair.at,look(){follow.toggle();return follow.eyes;},walk,draw,use(n){use(n);quality.force({level});},shine(on){shine=on;quality.force({glow:on});},plush:plush.dye,casing:PAINT,castle:castle.moves,jester:castle.bunny,below:below.moves,bounce:bounce.state,bubbles:soap.state,crossHer:crosses.her,starpool:starpool.now,table:table.state,smoking:person.smoking,darren,rooms:ROOMS,hop:leap.space,ground,hold(on){hold=on;}};}
