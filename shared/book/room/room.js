// The endless room around the desk. The desk in it is measured from the real one, so sitting down lands exactly on it.
import {deskLayout,fitCamera} from '../camera.js';
import {ART as VERSION} from '../art-version.js';
import ART from './desk.json';
const FILES={end:new URL('./end.webp',import.meta.url).href,side:new URL('./side.webp',import.meta.url).href,ceil:new URL('./ceil.webp',import.meta.url).href,desk:new URL('./desk.webp',import.meta.url).href,toys:new URL('./toys3d.bin',import.meta.url).href};
const HALF=6.5,TALL=5,EYE=1.65,DESK={x:0,z:4,w:1.7,d:1,h:.76},UNIT=1.7/3900,FOV=64*Math.PI/180;
const soft=t=>t*t*t*(t*(t*6-15)+10);
// Builds the room over the page in root. Any failure here throws, and any failure later calls onBreak: the journal underneath is never touched
// except for being hidden while you are up, and restore() always brings it back. The caller owns the canvas and the buttons (index.js).
export async function createRoom({root,scene,base,canvas,pad,hint:hintLine,signal,onChange,onBreak}){
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}),motion=matchMedia('(prefers-reduced-motion:reduce)');if(!gl)throw Error('No WebGL2');
let calm=motion.matches;motion.addEventListener('change',()=>{calm=motion.matches;},{signal});
// The journal's own pause button also stills the grass.
const still=()=>calm||!!root.querySelector('.book-rail [aria-label="Resume animation"]');
const COMMON=`uniform vec3 eye;uniform vec2 size;uniform float time,grainT;uniform highp sampler2D grainS;uniform vec2 deskHalf;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float patches(vec2 p){return vn(p*.5)*.6+vn(p*1.25+7.)*.4;}
// The room stays bright around you; further on the light gives out, to a murky teal and then a dim slate, never black.
float fogged(float d){return 1.-exp(-max(0.,d-9.)/27.);}vec3 gloom(float f){return mix(vec3(.38,.48,.49),vec3(.225,.235,.3),smoothstep(.45,.97,f));}
vec3 turf(float k){return k<.33?mix(vec3(.23,.06,.24),vec3(.46,.13,.45),max(k,0.)/.33):k<.66?mix(vec3(.46,.13,.45),vec3(.68,.3,.63),(k-.33)/.33):mix(vec3(.68,.3,.63),vec3(.9,.5,.87),min(1.,(k-.66)/.34));}
vec3 grassHaze(vec3 c,float d){float f=fogged(d);return mix(mix(c,vec3(.29,.12,.31),min(1.,f*1.1)),gloom(f),smoothstep(.5,1.,f));}
// The desk keeps the light off the grass beneath it.
float shade(vec2 p){vec2 d=max(abs(p-vec2(${DESK.x},${DESK.z}.))-deskHalf+.09,0.);return 1.-.5*exp(-dot(d,d)*16.);}
vec3 grain(vec3 c,float a){vec4 n=texelFetch(grainS,ivec2(floor(gl_FragCoord.xy*900./size.y)+grainT*vec2(17.,31.))&255,0);return c+(n.a*2.-1.)*a+(n.rgb-.5)*.045;}`;
const programs=[],together=gl.getExtension('KHR_parallel_shader_compile'),wait=ms=>new Promise(r=>setTimeout(r,ms));
function program(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;'+COMMON.replace(/vec3 grain\(.*$/s,m=>t===gl.FRAGMENT_SHADER?m:'')+s);gl.compileShader(o);gl.attachShader(p,o);}gl.linkProgram(p);programs.push(p);return p;}
async function linked(p){while(together&&!gl.isContextLost()&&!gl.getProgramParameter(p,together.COMPLETION_STATUS_KHR))await wait(8);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(p)?.map(o=>gl.getShaderInfoLog(o)).join()||'No program');const names=['eye','size','time','grainT','R','U','D','tanF','endT','sideT','ceilT','layer','span','deskT','woodT','deskHalf','up','flat_','foot','lie','turn_','wide','pivot','drop','pass','card','grainS'];p.u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));gl.useProgram(p);gl.uniform1i(p.u.grainS,5);}
// Walls: every pixel asks which surface its sight line meets. The end wall is at z=0; the other way there is none.
const walls=program('layout(location=0) in vec2 v;out vec2 q;void main(){q=v;gl_Position=vec4(v,1,1);}',`in vec2 q;out vec4 o;uniform vec3 R,U,D;uniform vec2 tanF;uniform sampler2D endT,sideT,ceilT;
void main(){vec3 d=D+R*q.x*tanF.x+U*q.y*tanF.y;float big=1e5,tx=abs(d.x)<1e-5?big:((d.x>0.?${HALF}:-${HALF})-eye.x)/d.x,ty=d.y>1e-5?(${TALL}.-eye.y)/d.y:d.y<-1e-5?-eye.y/d.y:big,tz=d.z<-1e-5?-eye.z/d.z:big,t=min(tx,min(ty,tz));vec3 p=eye+d*min(t,4000.);float far=length(d)*t;vec3 c;
 vec2 e=vec2((p.x+${HALF})/13.,(${TALL}.-p.y)/${TALL}.),s=vec2(p.z/26.+(d.x>0.?.43:0.),(${TALL}.-p.y)/${TALL}.),l=vec2(p.z/26.+.2,(p.x+${HALF})/13.);
 vec3 a=texture(endT,e).rgb,b=textureGrad(sideT,s,dFdx(vec2(p.z/26.,s.y)),dFdy(vec2(p.z/26.,s.y))).rgb,g=texture(ceilT,l).rgb;
 if(t==ty&&d.y<0.){float k=patches(p.xz);c=grassHaze(turf(k*.8-.12+.1*smoothstep(10.,40.,far))*shade(p.xz),far);}
 else{c=t==tz?a:t==tx?b:g;if(t==tx)c*=1.-.1*exp(-p.z*2.);if(t==ty)c*=1.-.14*exp(-p.z*2.);if(t==tz)c*=1.-.1*exp(-(${HALF}-abs(p.x))*2.6);float f=fogged(far);c=mix(c,gloom(f),f);}
 o=vec4(grain(c,.12),1);}`);
const grass=program(`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;uniform vec3 R,U,D;uniform vec2 tanF,span;uniform float layer;out vec3 col;out float far;
void main(){vec2 root=a.xy;
 // Each patch of lawn is moved along with you, so there is always more of it; its look comes from where it stands.
 if(layer<.5)root+=span*floor((eye.xz-root)/span+.5);else root.y+=span.y*floor((eye.z-root.y)/span.y+.5);
 vec2 away=root-eye.xz;float dist=length(away),reach=layer<.5?span.x*.5:span.y*.5,t=v.y,rim=min(${HALF}-abs(root.x),root.y);
 if(rim<.02||dist>reach||dot(vec3(away.x,-eye.y,away.y),D)<-.6){gl_Position=vec4(2,2,2,1);return;}
 float clump=vn(root*1.7+4.),wild=exp(-rim*1.9),h=a.z*(.75+.5*vn(root*.9))*(1.+wild*(.5+2.7*clump*clump))*smoothstep(reach,reach*.8,dist);
 float gust=vn(vec2(root.x*.24-time*.42,root.y*.27+time*.09)),fine=vn(root*.9-vec2(time*1.3,0)),push=smoothstep(.3,.85,gust);
 float wind=.08+.66*push+.16*(fine-.5)+.08*sin(time*.9+root.x*.4+root.y*.5)+(.03+.07*push)*sin(time*(3.+b.w*2.4)+b.w*40.);
 vec2 lean=vec2(cos(a.w),sin(a.w))*b.z+vec2(.94,.34)*wind;lean+=normalize(away+1e-4)*1.1*exp(-dist*dist*2.6);float bend=min(length(lean),1.45),q=bend*t;vec2 dir=lean/max(length(lean),1e-4);
 vec3 p=vec3(root.x,0,root.y)+vec3(dir.x*sin(q),cos(q*.9),dir.y*sin(q))*h*t;vec3 side=normalize(R+.55*vec3(cos(a.w*3.),0,sin(a.w*3.)));p+=side*v.x*b.x*(1.-t*t*.96);
 vec3 r=p-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);
 float k=-.14+patches(root)*.98+b.y+(t-.55)*.44+push*t*.17-wild*.16,glow=step(.93,b.w)*.55+wild*step(.62,fract(b.w*7.))*.45;col=mix(turf(k),vec3(.75,.1,.8),glow*(.35+.45*t))*mix(shade(root),1.,t*.35);}`,
 `in vec3 col;in float far;out vec4 o;void main(){o=vec4(grain(grassHaze(col,far),.06),1);}`);
// The desk: a wooden table with the blog's own things on it. kind 0 is a picture, 1 a soft shadow.
const wood=program(`layout(location=0) in vec3 v;layout(location=1) in vec4 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform float flat_;out vec4 q;out float far;void main(){q=a;vec3 p=v;if(p.y>${DESK.h})p.y=${DESK.h}+(p.y-${DESK.h})*flat_;vec3 r=p-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
 `in vec4 q;in float far;out vec4 o;uniform sampler2D deskT,woodT;uniform float up;void main(){vec4 t=q.w>1.5?vec4(texture(woodT,q.xy).rgb*(1.+.35*up),1):texture(deskT,q.xy);float f=fogged(far);if(q.w>.5&&q.w<1.5){float s=max(0.,1.-dot(q.xy,q.xy));o=vec4(gloom(f)*f,1)*s*s*.62*up;return;}if(t.a<.02)discard;vec3 c=t.rgb/t.a*q.z;o=vec4(grain(mix(c,gloom(f),f),.06*up)*t.a,t.a);}`);
// Everything has one fixed place and faces the long side, where you sit. deskSolid is the wood; things are what is on it.
let deskSolid=[],things=[],seat={x:0,z:4,y:1.6},LEFT=0,DEEP=1,BACK=0,solidMesh=null,flatMesh=null,bookMesh=null;const TOP=DESK.h;
const face=(out,p,[u,v,w,h],light,kind=0)=>{const c=kind===1?[[-1,-1],[1,-1],[1,1],[-1,1]]:[[u,v],[u+w,v],[u+w,v+h],[u,v+h]].map(c=>kind===2?c:c.map(n=>n/1024));for(const i of [0,1,2,0,2,3])out.push(...p[i],...c[i],light,kind);};
const TILE=2048*UNIT,boards=(w,h)=>[.07,.06,w/TILE,h/(TILE/2)];
function box(out,[a,b,c],[A,B,C],uv,lit,top){const s=(w,h)=>uv||boards(w,h),k=uv?0:2;face(out,[[a,B,c],[A,B,c],[A,B,C],[a,B,C]],top||s(A-a,C-c),lit,k);face(out,[[a,B,C],[A,B,C],[A,b,C],[a,b,C]],s(A-a,B-b),lit*.72,k);face(out,[[A,B,c],[a,B,c],[a,b,c],[A,b,c]],s(A-a,B-b),lit*.6,k);face(out,[[A,B,C],[A,B,c],[A,b,c],[A,b,C]],s(C-c,B-b),lit*.55,k);face(out,[[a,B,c],[a,B,C],[a,b,C],[a,b,c]],s(C-c,B-b),lit*.55,k);}
const pool=(out,x,z,w,h)=>face(out,[[x-w,TOP+.002,z-h],[x+w,TOP+.002,z-h],[x+w,TOP+.002,z+h],[x-w,TOP+.002,z+h]],[0,0,1,1],1,1);
// Read the real desk off the page: where each thing was left, how it is turned, and where the closed book lies.
// A tall window has its own arrangement, which would lie sideways on a wide desk; there the room uses the wide one, lined up on the book.
function measure(root){const real=deskLayout(root.clientWidth,root.clientHeight),wide=root.clientWidth/root.clientHeight>=.95,W=wide?root.clientWidth:1440,H=wide?root.clientHeight:900,plan=wide?real:deskLayout(W,H),{cam,sizes}=plan,m=UNIT/cam,o=root.getBoundingClientRect(),lip=.012;
 DESK.w=W*m;DEEP=H*m;LEFT=DESK.x-DESK.w/2;BACK=DESK.z-DEEP/2;deskSolid=[];things=[];
 const X=px=>LEFT+px*m,Z=px=>BACK+px*m,R=LEFT+DESK.w,F=BACK+DEEP,inset=.05,leg=.075,w=DESK.w+lip*2,d=DEEP+lip*2;
 box(deskSolid,[LEFT-lip,TOP-.045,BACK-lip],[R+lip,TOP,F+lip],null,1,[.5-w/2/TILE,.5-d/TILE,w/TILE,d/(TILE/2)]);box(deskSolid,[LEFT+inset,TOP-.16,BACK+inset],[R-inset,TOP-.045,F-inset],null,.82);
 for(const x of [LEFT+inset,R-inset-leg])for(const z of [BACK+inset,F-inset-leg])box(deskSolid,[x,0,z],[x+leg,TOP-.045,z+leg],null,.9);
 const c=root.querySelector('.front-cover').getBoundingClientRect(),shut=fitCamera(W,H,false),bw=988*UNIT,bh=1280*UNIT,bx=X(wide?c.left-o.left:shut.x+924*cam),bz=Z(wide?c.top-o.top:shut.y),T=TOP+.045,g=ART.green,p=ART.paper;
 // Each thing is modelled around its own middle, so it can turn in place. x, z: where it is; r: which way it faces.
 {const x=-bw/2,z=-bh/2,X1=bw/2,Z1=bh/2,shadow=[],flat=[],solid=[];pool(shadow,.015,.02,bw*.66,bh*.62);const N=14,y0=TOP+.006,y1=T-.006;for(let k=0;k<N;k++)box(solid,[x+.012,y0+(y1-y0)*k/N,z+.009],[X1-.009-(k%3===1?.0012:0),y0+(y1-y0)*(k+1)/N,Z1-.009-(k%3===2?.0012:0)],p,k%2?1:.82);box(solid,[x+.004,TOP+.001,z],[X1,TOP+.007,Z1],g,1);box(solid,[x+.004,T-.006,z],[X1,T,Z1],g,1);
  for(let k=0;k<8;k++){const at=k=>{const a=Math.PI*k/8;return [x+.008-Math.sin(a)*.014,(TOP+T)/2+Math.cos(a)*(T-TOP-.001)/2];},[ax,ay]=at(k),[cx,cy]=at(k+1);face(solid,[[ax,ay,z],[ax,ay,Z1],[cx,cy,Z1],[cx,cy,z]],g,1.05-.45*Math.abs(k-2.5)/5);for(const [e,l] of [[z,.6],[Z1,.72]])face(solid,[[ax,ay,e],[cx,cy,e],[x+.012,cy,e],[x+.012,ay,e]],g,l);}
  face(flat,[[x,T+.001,z],[X1,T+.001,z],[X1,T+.001,Z1],[x,T+.001,Z1]],ART.cover,1);things.push({n:'book',x:bx+bw/2,z:bz+bh/2,a:0,w:bw,h:bh,shadow,flat,solid});}
 for(const i of ART.items){const e=root.querySelector('.desk-'+i.n);if(!e||e.hidden)continue;const q=e.getBoundingClientRect(),n=plan.positions[i.n],x=X(wide?q.left+q.width/2-o.left:n.x+sizes[i.n][0]/2),z=Z(wide?q.top+q.height/2-o.top:n.y+sizes[i.n][1]/2),w=sizes[i.n][0]*m,h=sizes[i.n][1]*m,a=wide&&parseFloat(e.style.rotate)||0,shadow=[],flat=[];
  // Up: its foot takes the lower part of the space its picture had, never hanging over the desk's edge.
  const t=TOYS[i.n],deep=t.deep*w,X0=t.half*w,up=t.flat?z:Math.max(BACK+deep+.012,Math.min(F-deep-.012,z+h/2-deep));pool(shadow,.014,.012,X0*1.3,(t.flat?h/2:deep)*1.35);things.push({n:i.n,toy:t,x,z,up,w,h,a,shadow,uv:i.uv});}
 // Where your eyes are when the real page fills the window: over the book, at the height that makes both books the same size.
 {const k=UNIT/real.cam;seat={x:bx+bw/2+(innerWidth/2-c.left-c.width/2)*k,z:bz+bh/2+(innerHeight/2-c.top-c.height/2)*k,y:TOP+innerHeight*k/2/(Math.tan(FOV/2)*(innerWidth<innerHeight?1.15:1))};}
 for(const old of [solidMesh,flatMesh,bookMesh])if(old){gl.deleteBuffer(old.b);gl.deleteVertexArray(old.vao);}
 const blank=n=>mesh(Array(n).fill(0),gl.DYNAMIC_DRAW),count=k=>things.reduce((n,t)=>n+(t[k]?.length||0),0);
 solidMesh=mesh(deskSolid,gl.STATIC_DRAW);flatMesh=blank(count('shadow')+count('flat'));bookMesh=blank(count('solid'));lay();}
// Write everything that lies on the desk where it is now: shadows first, then the things.
function lay(){const put=(out,t,list)=>{const a=t.a,C=Math.cos(a),S=Math.sin(a);for(let i=0;i<list.length;i+=7)out.push(t.x+list[i]*C-list[i+2]*S,list[i+1],t.z+list[i]*S+list[i+2]*C,list[i+3],list[i+4],list[i+5],list[i+6]);},flat=[],solid=[];
 for(const t of things)put(flat,{...t,z:t.up??t.z},t.shadow);for(const t of things){if(t.flat)put(flat,t,t.flat);if(t.solid)put(solid,t,t.solid);}
 for(const [m,d] of [[flatMesh,flat],[bookMesh,solid]]){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(d));}}
// The objects are real solids (shapes.mjs, solids.mjs), colored like their drawings. While you sit they lie back, pressed flat,
// exactly over the drawing; as you get up they fill out and stand on the desk. card is the drawing itself, which fades as they do.
const TOYS={},PLACE=`uniform vec3 R,U,D,foot;uniform vec2 tanF,pivot;uniform float lie,turn_,flat_,wide,drop;out float far;
vec3 around(vec3 v){float L=sin(lie),K=cos(lie),w=v.z*flat_;return vec3(v.x,v.y*K+w*L,w*K-v.y*L);}vec3 spun(vec3 p){float C=cos(turn_),S=sin(turn_);return vec3(p.x*C-p.z*S,p.y,p.x*S+p.z*C);}
void set(vec3 v){vec3 p=around(v)*wide;p.y-=drop;p.x-=pivot.x;p.z-=pivot.y;p=spun(p)+foot;vec3 r=p-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`;
const toy=program(`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in uvec4 c;${PLACE}flat out uvec4 cols;out vec2 q;out vec3 side,ray;
void main(){set(v);cols=c;int k=gl_VertexID&3;q=vec2(k==1||k==2?2.:0.,k>1?2.:0.);side=spun(around(n));ray=eye-foot;}`,
`flat in uvec4 cols;in vec2 q;in vec3 side,ray;in float far;out vec4 o;uniform float up,pass,card;vec3 un(uint c){return vec3(float(c&255u),float(c>>8&255u),float(c>>16&255u))/255.;}
void main(){float f=fogged(far);vec3 n=normalize(side),e=normalize(ray);
 // Glass: nearly clear face on, milky at the edge, with a bright window and a thin glint in it.
 if(pass>.5){if(!gl_FrontFacing)n=-n;float g=abs(dot(n,e)),m=clamp(card+(1.-g)*(1.-g)*.8+.75*pow(max(0.,dot(n,normalize(vec3(-.45,.55,.7)+e*.9))),60.),0.,.95)*(gl_FrontFacing?1.:.45);vec3 c=mix(vec3(.5,.62,.57),vec3(.86,.95,.91),smoothstep(.1,.75,g)*.6+.4*max(0.,n.y));c=mix(c,vec3(1),smoothstep(.55,.95,m));o=vec4(mix(c,gloom(f),f),1)*m*up;return;}
 uvec2 h=q.y<1.?cols.xy:cols.zw;vec3 near=un(q.x<1.?h.x:h.y),all=(un(cols.x)+un(cols.y)+un(cols.z)+un(cols.w))*.25;vec2 w=fwidth(q);vec3 c=mix(near,all,smoothstep(.5,1.1,max(w.x,w.y)));
 // A soft dark edge stands in for the drawings' outline.
 c*=1.-.38*up*(1.-smoothstep(.08,.34,abs(dot(n,e))));o=vec4(grain(mix(c,gloom(f),f),.05*up),1);}`);
const card=program(`layout(location=0) in vec4 v;${PLACE}out vec2 q;uniform vec4 span4;void main(){q=v.zw;set(vec3(v.xy,0));}`,`in vec2 q;in float far;out vec4 o;uniform sampler2D deskT;uniform float up;void main(){vec4 t=texture(deskT,q);if(t.a<.02)discard;o=t*up;}`);
const got=async url=>{const r=await fetch(url,{signal});if(!r.ok)throw Error(url+' '+r.status);return r;};
async function solids(url){const raw=new Uint8Array(await new Response((await got(url)).body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),view=new DataView(raw.buffer),size=view.getUint32(0,true),heads=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size))),base=4+size;
 for(const [n,h] of Object.entries(heads)){await wait(0);let at=base+h.at;const stream=k=>{const out=new Int32Array(k);let last=0;for(let i=0;i<k;i++){last=last+(raw[at+i]|raw[at+k+i]<<8)<<16>>16;out[i]=last;}at+=k*2;return out;};
  const read=(nv,nq,ink)=>{const p=[0,1,2].map(()=>stream(nv)),s=[0,1,2,3].map(()=>stream(nq).map(v=>v&65535)),q=[s[0],s[3],s[2],s[1]],N=new Float32Array(nv*3);
   for(let i=0;i<nq;i++){const [a,b,c,d]=[0,1,2,3].map(k=>q[k][i]),u=[0,1,2].map(k=>p[k][c]-p[k][a]),v=[0,1,2].map(k=>p[k][d]-p[k][b]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const w of [a,b,c,d])for(let k=0;k<3;k++)N[w*3+k]+=x[k];}
   const B=36,data=new ArrayBuffer(nq*4*B),f=new Float32Array(data),u=new Uint32Array(data),ix=new Uint32Array(nq*6),col=ink&&h.palette.map(c=>c[0]|c[1]<<8|c[2]<<16);
   for(let i=0;i<nq;i++){for(let k=0;k<4;k++){const w=q[k][i],o=(i*4+k)*9,l=Math.hypot(N[w*3],N[w*3+1],N[w*3+2])||1;for(let c=0;c<3;c++)f[o+c]=p[c][w]/h.scale;u[o+3]=[0,1,2].reduce((s,c)=>s|(Math.round(N[w*3+c]/l*127)&255)<<c*8,0);if(ink)for(let c=0;c<4;c++)u[o+4+c]=col[raw[at+[0,2,1,3][c]*nq+i]];}ix.set([0,1,2,0,2,3].map(k=>i*4+k),i*6);}
   if(ink)at+=nq*4;const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,B,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,B,12);gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_INT,B,16);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return {vao,n:ix.length,p};};
  const body=read(h.nv,h.nq,true),glass=h.gq?read(h.gv,h.gq,false):null,rest=h.tilt*Math.PI/180,flat=h.tilt===90,STEPS=24,poses=[];
  // How far it reaches at every stage of getting up, so it always rests on the wood, neither sinking nor floating.
  for(let s=0;s<=STEPS;s++){const a=Math.PI/2+(rest-Math.PI/2)*s/STEPS,L=Math.sin(a),K=Math.cos(a),t=.02+.98*s/STEPS;let low=9,near=-9,back=9;for(let i=0;i<h.nv;i++){const y=body.p[1][i]/h.scale,z=body.p[2][i]/h.scale*t;low=Math.min(low,y*K+z*L);near=Math.max(near,z*K-y*L);back=Math.min(back,z*K-y*L);}poses.push([low,(near+back)/2,(near-back)/2]);}
  let half=0;for(const x of body.p[0])half=Math.max(half,Math.abs(x)/h.scale);TOYS[n]={body,glass,rest,flat,poses,half,deep:poses[STEPS][2],tall:h.tall,clear:h.glass};}}
const cardMesh=gl.createVertexArray(),cardData=gl.createBuffer();
function settle(p,t){const s=Math.min(23.999,lifted*24),i=Math.floor(s),k=s-i,a=t.toy.poses[i],b=t.toy.poses[i+1],mid=a[1]+(b[1]-a[1])*k,low=a[0]+(b[0]-a[0])*k;gl.uniform1f(p.u.lie,Math.PI/2+(t.toy.rest-Math.PI/2)*lifted);gl.uniform1f(p.u.flat_,.02+.98*lifted);gl.uniform1f(p.u.wide,t.w);gl.uniform1f(p.u.drop,low*t.w);gl.uniform2f(p.u.pivot,0,(-t.toy.tall/2*(1-lifted)+mid*lifted)*t.w);gl.uniform3f(p.u.foot,t.x,TOP+.002,t.z+(t.up-t.z)*lifted);gl.uniform1f(p.u.turn_,t.a);}
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},A=(a,b)=>a+(b-a)*rnd();
const buffer=(data,at,n,stride,offset,div)=>{gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,n,gl.FLOAT,false,stride,offset);if(div)gl.vertexAttribDivisor(at,1);},fill=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b;};
const quad=gl.createVertexArray();gl.bindVertexArray(quad);fill([-1,-1,1,-1,-1,1,1,1]);buffer(0,0,2,0,0);
const mesh=(d,use)=>{const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),use);buffer(0,0,3,28,0);buffer(0,1,4,28,12);return {vao,b,n:d.length/7};};
const lite=matchMedia('(pointer:coarse)').matches?.45:1;let thick=1,sharp=1.75;
function lawn(count,[w,l],wide,[lo,hi],seg){count=count*lite|0;const vao=gl.createVertexArray();gl.bindVertexArray(vao);const s=[];for(let i=0;i<=seg;i++)s.push(-1,i/seg,1,i/seg);fill(s);buffer(0,0,2,0,0);const d=new Float32Array(count*8),nx=Math.ceil(w/(w<8?1.2:3.3)),nz=Math.ceil(l/(w<8?1.2:l<30?2.8:7.5)),each=Math.ceil(count/(nx*nz)),tiles=[];for(let i=0;i<nx*nz;i++)tiles.push({x:((i%nx+.5)/nx-.5)*w,z:((i/nx|0)+.5)/nz*l,at:i*each,n:Math.max(0,Math.min(each,count-i*each))});for(let i=0,t;i<count;i++)t=tiles[i/each|0],d.set([t.x+A(-.5,.5)*w/nx,t.z+A(-.5,.5)*l/nz,A(lo,hi),A(0,6.283),wide*A(.6,1.4),A(-.24,.27),A(.05,.75),rnd()],i*8);const b=fill(d);buffer(0,1,4,32,0,1);buffer(0,2,4,32,16,1);return {vao,b,tiles,r:Math.hypot(w/nx,l/nz)/2+.75,n:s.length/2,span:[w,l]};}
const lawns=[lawn(52000,[7,7],.0055,[.16,.4],5),lawn(60000,[13,22],.0095,[.2,.46],4),lawn(46000,[13,90],.022,[.26,.52],2)];
const you={x:0,y:EYE,z:8.2,yaw:0,pitch:.02,vx:0,vz:0,step:0},keys=new Set();let spin=0,lookX=0,lookY=0,stepped=0;
let lifted=0;
function draw(t,moving=0){const quiet=still();if(quiet)t=4;const dpr=Math.min(sharp,devicePixelRatio),w=Math.round((canvas.clientWidth||innerWidth)*dpr),h=Math.round((canvas.clientHeight||innerHeight)*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);
 const cy=Math.cos(you.yaw),sy=Math.sin(you.yaw),cp=Math.cos(you.pitch),sp=Math.sin(you.pitch),D=[sy*cp,sp,-cy*cp],R=[cy,0,sy],U=[-sy*sp,cp,cy*sp],ty=Math.tan(FOV/2)*(w<h?1.15:1),eye=[you.x,you.y+(still()?0:Math.sin(you.step*7)*.022*moving),you.z];
 const set=p=>{gl.useProgram(p);gl.uniform3fv(p.u.eye,eye);gl.uniform2f(p.u.size,w,h);gl.uniform1f(p.u.time,t);gl.uniform1f(p.u.grainT,quiet?0:Math.floor(t*9)%64);gl.uniform3fv(p.u.R,R);gl.uniform3fv(p.u.U,U);gl.uniform3fv(p.u.D,D);gl.uniform2f(p.u.tanF,ty*w/h,ty);gl.uniform2f(p.u.deskHalf,DESK.w/2,DEEP/2);};
 // Nearest first, walls last: nothing is painted that something else then covers.
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 set(wood);gl.uniform1i(wood.u.deskT,3);gl.uniform1i(wood.u.woodT,4);gl.uniform1f(wood.u.up,lifted);gl.uniform1f(wood.u.flat_,.02+.98*lifted);gl.bindVertexArray(solidMesh.vao);gl.drawArrays(gl.TRIANGLES,0,solidMesh.n);gl.bindVertexArray(bookMesh.vao);gl.drawArrays(gl.TRIANGLES,0,bookMesh.n);
 set(grass);lawns.forEach((l,i)=>{gl.uniform1f(grass.u.layer,i);gl.uniform2fv(grass.u.span,l.span);gl.bindVertexArray(l.vao);gl.bindBuffer(gl.ARRAY_BUFFER,l.b);
  // A tile is looked for where it is drawn, and on both sides when the edge of the lawn runs through it.
  const [sw,sl]=l.span,seen=(x,z)=>{const v=[x-eye[0],.3-eye[1],z-eye[2]],f=v[0]*D[0]+v[1]*D[1]+v[2]*D[2],a=v[0]*R[0]+v[2]*R[2],u=v[0]*U[0]+v[1]*U[1]+v[2]*U[2],tx=ty*w/h;return f>-l.r&&Math.abs(a)<f*tx+l.r*Math.hypot(1,tx)&&Math.abs(u)<f*ty+l.r*Math.hypot(1,ty);};
  for(const t of l.tiles){const x=i?t.x:t.x+sw*Math.floor((eye[0]-t.x)/sw+.5),z=t.z+sl*Math.floor((eye[2]-t.z)/sl+.5),xs=i?[x]:[x,x+(x<eye[0]?sw:-sw)],zs=[z,z+(z<eye[2]?sl:-sl)];if(!xs.some(x=>zs.some(z=>seen(x,z))))continue;const n=Math.ceil(t.n*thick);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,t.at*32);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,t.at*32+16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,l.n,n);}});
 set(walls);gl.uniform1i(walls.u.endT,0);gl.uniform1i(walls.u.sideT,1);gl.uniform1i(walls.u.ceilT,2);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 set(wood);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
 gl.depthMask(false);gl.bindVertexArray(flatMesh.vao);gl.drawArrays(gl.TRIANGLES,0,flatMesh.n);gl.depthMask(true);
 const solid=things.filter(t=>t.toy);set(toy);gl.uniform1f(toy.u.up,lifted);gl.uniform1f(toy.u.pass,0);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);for(const t of solid){settle(toy,t);gl.bindVertexArray(t.toy.body.vao);gl.drawElements(gl.TRIANGLES,t.toy.body.n,gl.UNSIGNED_INT,0);}
 // Glass last, farthest jar first: the far wall, then the near one.
 gl.enable(gl.BLEND);gl.depthMask(false);gl.uniform1f(toy.u.pass,1);if(lifted>0)for(const t of solid.filter(t=>t.toy.glass).sort((a,b)=>Math.hypot(b.x-eye[0],b.up-eye[2])-Math.hypot(a.x-eye[0],a.up-eye[2]))){settle(toy,t);gl.uniform1f(toy.u.card,t.toy.clear);gl.bindVertexArray(t.toy.glass.vao);for(const s of [gl.FRONT,gl.BACK]){gl.cullFace(s);gl.drawElements(gl.TRIANGLES,t.toy.glass.n,gl.UNSIGNED_INT,0);}}gl.disable(gl.CULL_FACE);
 if(lifted<.3){set(card);gl.uniform1i(card.u.deskT,3);gl.uniform1f(card.u.up,1-soft(lifted/.3));gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(cardMesh);gl.bindBuffer(gl.ARRAY_BUFFER,cardData);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
  for(const t of solid){const [u,v,w,h]=t.uv.map(n=>n/1024),y=t.h/t.w;settle(card,t);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,u,v+h,.5,0,u+w,v+h,-.5,y,u,v,.5,y,u+w,v]),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}gl.enable(gl.DEPTH_TEST);}
 gl.depthMask(true);gl.disable(gl.BLEND);}
const hint=()=>hintLine.classList.add('gone');
addEventListener('keydown',e=>{if(seated||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Escape'){e.preventDefault();sitDown();}else if(/^(Key[WASDQE]|Arrow|Shift)/.test(e.code)){keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();}},{signal});addEventListener('keyup',e=>keys.delete(e.code),{signal});addEventListener('blur',()=>keys.clear(),{signal});
let grab=null;canvas.addEventListener('pointerdown',e=>{if(grab)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('held');},{signal});
canvas.addEventListener('pointermove',e=>{if(grab?.id!==e.pointerId)return;const k=2.4/innerHeight;lookX+=(e.clientX-grab.x)*k;lookY-=(e.clientY-grab.y)*k;grab.x=e.clientX;grab.y=e.clientY;},{signal});for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,e=>{if(grab?.id===e.pointerId){grab=null;canvas.classList.remove('held');}},{signal});
for(const b of pad.querySelectorAll('button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.k);},{signal});for(const n of ['pointerup','pointercancel'])b.addEventListener(n,()=>keys.delete(b.dataset.k),{signal});}
// Sitting is the real page. Getting up puts this room over it, exactly in place, lifts your head and takes you back a few steps.
let seated=true,rise=1,from=null,to=null,busy=false,running=false,last=0,broken=false,frame=0,trip=0,hold=false,close=true,slow=16;
function deskView(){return {...seat,yaw:0,pitch:-Math.PI/2};}
// Your eyes stay on the desk while you move, and lift only at the end.
function atDesk(p){return -Math.atan2(p.y-TOP,Math.hypot(p.x-seat.x,p.z-seat.z));}
const pose=()=>({x:you.x,y:you.y,z:you.z,yaw:you.yaw,pitch:you.pitch});
function move(sit){seated=sit;you.yaw=Math.atan2(Math.sin(you.yaw),Math.cos(you.yaw));from=pose();to=sit?deskView():{x:DESK.x,y:EYE,z:DESK.z+DEEP/2+2.15,yaw:0,pitch:-.13};rise=calm?.999:0;lookX=lookY=spin=you.vx=you.vz=0;keys.clear();}
const gone=mine=>mine!==trip;
// Shows the journal again at once, whatever was going on up here.
function restore(){trip++;seated=true;busy=running=false;rise=1;lifted=0;grab=null;keys.clear();cancelAnimationFrame(frame);canvas.hidden=true;canvas.classList.remove('shown','held');root.style.visibility='';root.inert=false;onChange();}
function fail(error){if(broken)return;broken=true;restore();onBreak(error);}
async function getUp(){if(busy||!seated||broken)return;busy=true;const mine=++trip;root.inert=true;onChange();try{
 if(scene.controller.state!=='closed'){await scene.close();for(let i=0;i<30&&scene.controller.state!=='closed'&&!gone(mine);i++)await wait(60);}
 if(gone(mine))return;if(scene.controller.state!=='closed'){restore();return;}
 scene.toDesk();await wait(20);
 // Usually the desk is already in full view and there is nothing to wait for.
 const moving=[...root.querySelectorAll('.book-camera,.desk-plane,.desk-wood,.front-cover')].flatMap(e=>e.getAnimations()).filter(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity);if(moving.length)await Promise.race([Promise.allSettled(moving.map(a=>a.finished)),wait(700)]);if(gone(mine))return;
 measure(root);Object.assign(you,deskView());lifted=0;canvas.hidden=false;draw(performance.now()/1000);await wait(20);if(gone(mine))return;canvas.classList.add('shown');move(false);start();await wait(calm?20:220);if(gone(mine))return;root.style.visibility='hidden';canvas.focus({preventScroll:true});}catch(error){fail(error);}}
function sitDown(){if(busy||seated||broken)return;busy=true;move(true);onChange();}
async function arrived(){const mine=trip;if(!seated){busy=false;onChange();return;}
 root.style.visibility='';await wait(30);if(gone(mine))return;canvas.classList.remove('shown');await wait(calm?20:320);if(!gone(mine))restore();}
const near=()=>Math.hypot(Math.max(0,Math.abs(you.x-DESK.x)-DESK.w/2),Math.max(0,Math.abs(you.z-DESK.z)-DEEP/2))<1;
function walk(dt){
 if(rise<1){rise=Math.min(1,rise+dt/2.3);const a=soft(rise),head=soft(seated?Math.min(1,rise*2.2):Math.max(0,rise*2-1));for(const k of ['x','y','z','yaw'])you[k]=from[k]+(to[k]-from[k])*a;const look=atDesk(you);you.pitch=seated?from.pitch+(look-from.pitch)*head:look+(to.pitch-look)*head;lifted=seated?1-soft(Math.max(0,rise*2-1)):soft(Math.min(1,rise*2));
  if(rise===1){lifted=seated?0:1;arrived();}return 0;}
 if(seated)return 0;
 if(near()!==close){close=!close;onChange();}const on=(...k)=>k.some(c=>keys.has(c)),f=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),s=on('KeyD')-on('KeyA'),turn=on('ArrowRight','KeyE')-on('ArrowLeft','KeyQ'),ease=1-Math.exp(-dt*14);
 spin+=(turn*1.7-spin)*(1-Math.exp(-dt*8));you.yaw+=spin*dt+lookX*ease;lookX*=1-ease;you.pitch=Math.max(-1.1,Math.min(1.1,you.pitch+lookY*ease));lookY*=1-ease;
 const len=Math.hypot(f,s)||1,v=(on('ShiftLeft','ShiftRight')?4.6:2.3),wx=(Math.sin(you.yaw)*f+Math.cos(you.yaw)*s)/len*v,wz=(-Math.cos(you.yaw)*f+Math.sin(you.yaw)*s)/len*v,k=1-Math.exp(-dt*5);you.vx+=(wx-you.vx)*k;you.vz+=(wz-you.vz)*k;
 let x=Math.max(-HALF+.7,Math.min(HALF-.7,you.x+you.vx*dt)),z=Math.max(.8,you.z+you.vz*dt);
 // You slide along the desk instead of through it.
 const bx=DESK.w/2+.28,bz=DEEP/2+.28,ox=bx-Math.abs(x-DESK.x),oz=bz-Math.abs(z-DESK.z);if(ox>0&&oz>0){if(ox<oz)x=DESK.x+(x<DESK.x?-bx:bx);else z=DESK.z+(z<DESK.z?-bz:bz);}
 stepped+=Math.hypot(x-you.x,z-you.z);you.x=x;you.z=z;const go=Math.hypot(you.vx,you.vz);you.step+=go*dt*.55;if(stepped>3)hint();return Math.min(1,go/2.3);}
const load=(src,unit,wrap,art)=>new Promise((ok,no)=>{const i=new Image();i.onerror=no;i.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!art);gl.texImage2D(gl.TEXTURE_2D,0,art?gl.RGBA:gl.RGB,art?gl.RGBA:gl.RGB,gl.UNSIGNED_BYTE,i);if(art){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,3);}gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);ok();};i.src=src;});
// Sharpness (picture points per screen point) and thickness of the grass, from the best down.
const LEVELS=[[1.75,1],[1.25,.85],[1,.7],[.85,.55],[.7,.45],[.55,.35]];let level=0;function use(n){level=n;[sharp,thick]=LEVELS[n];}
// The room only draws while you are up; at the desk it costs nothing.
function start(){if(running)return;running=true;last=performance.now();const loop=n=>{if(!running)return;try{const gap=n-last,dt=Math.min(.05,Math.max(0,gap)/1000);last=n;
  // The quality is chosen before you get up; if that was too hopeful, it steps down here.
  if(gap<500&&(slow+=(Math.min(gap,60)-slow)*.08)>24&&level<LEVELS.length-1){use(level+1);slow=12;}
  if(!hold){const m=walk(dt);if(running)draw(n/1000,m);}}catch(error){fail(error);return;}frame=requestAnimationFrame(loop);};frame=requestAnimationFrame(loop);}
canvas.addEventListener('webglcontextlost',()=>fail(Error('The room lost its picture')),{signal});
// Going back to another entry in the browser belongs to the journal, so it is shown at once.
addEventListener('popstate',()=>{if(busy||!seated)restore();},{signal});
await Promise.all([load(FILES.end,0,false),load(FILES.side,1,true),load(FILES.ceil,2,true),load(FILES.desk,3,false,true),load(base+'book/desk-wood.png?v='+VERSION,4,true,true),solids(FILES.toys)]);
gl.activeTexture(gl.TEXTURE4);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);{const n=new Uint8Array(256*256*4);for(let i=0;i<n.length;i+=4){n[i]=rnd()*256;n[i+1]=rnd()*256;n[i+2]=rnd()*256;n[i+3]=(rnd()+rnd())*127.99;}gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,n);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);}
for(const p of programs)await linked(p);if(gl.isContextLost())throw Error('No picture');
// Try the way up out of sight, and pick the finest picture this device draws in time. It also readies everything, so the first step doesn't stall.
{const px=new Uint8Array(4),cost=()=>{const t=performance.now();draw(1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t;};measure(root);
 for(use(0);;use(level+1)){let worst=0;for(const [y,z,pitch,up] of [[1.62,.9,-.62,1],[1.35,.25,-1.2,.5]]){Object.assign(you,{x:DESK.x,y,z:DESK.z+DEEP/2+z,yaw:0,pitch});lifted=up;cost();await wait(0);worst=Math.max(worst,Math.min(cost(),cost()));await wait(0);}if(worst<16||level===LEVELS.length-1)break;if(worst>32&&level<3)level++;}lifted=0;}
let later;addEventListener('resize',()=>{clearTimeout(later);later=setTimeout(()=>{if(canvas.hidden||seated||broken)return;try{measure(root);}catch(error){fail(error);}},350);},{signal});
const state=()=>({seated,busy,rise,lifted,running,near:close,thick,sharp,level});
const size=()=>({w:DESK.w,d:DEEP});
const list=()=>things.map(t=>({n:t.n,x:t.x,z:t.up??t.z,w:t.w,h:t.h,a:t.a}));
return {getUp,sitDown,state,size,list,you,walk,draw,hold(on){hold=on;}};}
