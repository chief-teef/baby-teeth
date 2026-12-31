// The bedroom and the hallway to it, after the author's picture: everything around it solid white, without a seam (the author's wish, instead of the picture's black and clouds: no shade and no grain on it), and a purple and blue wooden bed.
// Its paint is cut from the picture itself (bed.webp, scripts/room/bed.mjs). Its measures, and what stops you there, are in bed-way.js.
import {HALF,DOOR,BEDZ} from './shaders.js';
import {ROOM,WAY,BED} from './bed-way.js';
import {createKinds,joined} from './kinds.js';
import {samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=BEDZ,UNIT=28,IN=WAY.x0;
const THROUGH=`float away=0.;if(eye.x<${f(HALF)}){vec3 g=eye+(at-eye)*(${f(HALF)}-eye.x)/(at.x-eye.x);if(at.x>${f(HALF+.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}))discard;away=fogged(length(g-eye));}`;
const PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
// a: what it is. 0 walls and ceilings, 1 the floor. Both plain white.
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;flat out int kind;
void main(){at=v;nor=n;kind=int(a+.5);vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor;flat in int kind;out vec4 o;uniform vec4 feet;uniform vec2 lifts;
void main(){${THROUGH}vec3 c=vec3(1);
 // Only what stands on the floor leaves a shadow there: your feet, and the dark right under the bed.
 if(kind==1){vec2 m=at.xz-who.xy,u=at.xz-feet.xy,w=at.xz-feet.zw;c*=1.-who.z*min(.5,.16*exp(-dot(m,m)*9.)+.4*lifts.x*exp(-dot(u,u)*60.)+.4*lifts.y*exp(-dot(w,w)*60.));
  vec2 q=abs(at.xz-vec2(${f((BED.x0+BED.x1)/2)},${f(BED.z)}))-vec2(${f((BED.x1-BED.x0)/2)},${f(BED.half)});c*=mix(vec3(1),vec3(.45,.40,.72),.6*smoothstep(.02,-.16,max(q.x,q.y)));}
 o=vec4(mix(c,gloom(away),away),1);}`];
// q: where in the picture's cut pieces (which square is q.z), or for q.z below zero a plain color: -1 lavender edge, -2 blue edge, -3 the underside.
const WOODS=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor,q;void main(){at=v;nor=n;q=a;vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor,q;out vec4 o;uniform highp sampler2DArray bedA;
void main(){${THROUGH}vec3 n=normalize(nor),e=normalize(eye-at),c=texture(bedA,vec3(q.xy,max(q.z,0.))).rgb;
 if(q.z<-.5){float s=textureLod(lawnS,vec2(at.x*.9+at.y,at.z*.9)*.3,1.).r-.5;c=(q.z>-1.5?vec3(.84,.73,.99):q.z>-2.5?vec3(.47,.62,.93):vec3(.22,.17,.5))*(1.+s*.16);}
 // Lit from everywhere, a little more from above and from the doorway's side, so the paint keeps its own colors.
 c*=.90+.10*n.y-.07*abs(n.z);
 // Shade in the corners where the blue base meets the boards, and close to the floor.
 vec2 k=vec2(min(at.x-${f(BED.x0+.07)},${f(BED.x1-.06)}-at.x),${f(BED.half-.11)}-abs(at.z-${f(BED.z)}));if(q.z>1.5&&q.z<2.5)c*=1.-.28*exp(-max(k.x,0.)*9.)-.28*exp(-max(k.y,0.)*9.);
 c*=mix(.72,1.,smoothstep(0.,.16,at.y));c+=vec3(.5,.5,.6)*pow(max(0.,dot(n,normalize(e+vec3(-.3,1.,0.)))),30.)*.10;
 c=mix(c,gloom(away),away);o=vec4(grain(c,.045),1);}`];
// The bed as triangles: x, y, z, the way it faces, and q. The outlines of the two boards follow the arches in the picture and stay inside its paint.
export function bedMesh(){const d=[],{x0,x1,z:M,half:W}=BED,L=M-W,N=28,put=(p,n,q)=>d.push(...p,...n,...q),
  quad=(n,ps,qs)=>{const [a,b,c]=ps,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],o=x[0]*n[0]+x[1]*n[1]+x[2]*n[2]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const i of o)put(ps[i],n,qs[i]);},plain=k=>Array(4).fill([0,0,k]);
 const arch=(u,edge,rise)=>{const s=Math.min(1,Math.abs(u-.5)/.42);return edge-rise*Math.cos(s*Math.PI/2)**2;};
 // An upright board from post to post, xa to xb. top(u), and to: where it ends, in the picture's square; high(v): how high that is.
 const board=(xa,xb,layer,edge,ua,top,to,high)=>{const at=u=>L+u*2*W;for(let i=0;i<N;i++){const a=ua+(1-2*ua)*i/N,b=ua+(1-2*ua)*(i+1)/N,A=top(a),B=top(b);
   for(const [x,s] of [[xa,-1],[xb,1]])quad([s,0,0],[[x,high(A),at(a)],[x,high(B),at(b)],[x,high(to),at(b)],[x,high(to),at(a)]],[[a,A,layer],[b,B,layer],[b,to,layer],[a,to,layer]]);
   const g=[0,at(b)-at(a),-(high(B)-high(A))],l=Math.hypot(...g);quad(g.map(v=>v/l),[[xa,high(A),at(a)],[xb,high(A),at(a)],[xb,high(B),at(b)],[xa,high(B),at(b)]],plain(edge));
   quad([0,-1,0],[[xa,high(to),at(a)],[xb,high(to),at(a)],[xb,high(to),at(b)],[xa,high(to),at(b)]],plain(-3));}};
 // A turned post: rings [height, radius, v], its paint taken from u either side of mid. Its top is a flat lid.
 const post=(x,z,rings,mid,wide,layer,lid)=>{const S=14,R=Math.max(...rings.map(r=>r[1])),p=(r,g)=>[x-Math.cos(g)*r[1],r[0],z+Math.sin(g)*r[1]],q=(r,g)=>[mid+Math.sin(g)*wide*r[1]/R,r[2],layer];
  for(let j=0;j<S;j++){const a=j/S*Math.PI*2,b=(j+1)/S*Math.PI*2;for(let i=1;i<rings.length;i++){const r=rings[i-1],s=rings[i],slope=(s[1]-r[1])/(Math.hypot(s[1]-r[1],s[0]-r[0])||1),flat=Math.sqrt(1-slope*slope),n=g=>[-Math.cos(g)*flat,slope*(s[0]<=r[0]?1:-1),Math.sin(g)*flat];
    for(const [c,g] of [[r,a],[r,b],[s,b],[r,a],[s,b],[s,a]])put(p(c,g),n(g),q(c,g));}
   for(const c of [[x,rings[0][0],z],p(rings[0],b),p(rings[0],a)])put(c,[0,1,0],[0,0,lid]);}};
 const foot=v=>BED.foot*(1-v),head=v=>BED.head-.77*v;
 board(x0+.03,x0+.10,0,-1,.055,u=>arch(u,.165,.15),.82,foot);board(x1-.08,x1-.02,1,-2,.045,u=>arch(u,.205,.185),.96,head);
 for(const s of [-1,1]){const k=s<0?0:1,z=M+s*(W-.066);
  post(x0+.066,z,[[foot(.035),.052,.05],[foot(.05),.066,.07],[foot(.17),.066,.17],[foot(.2),.054,.21],[foot(.88),.054,.87],[foot(.9),.064,.91],[0,.064,.985]],k?.962:.040,.030,0,-1);
  const h=M+s*(W-.05);post(x1-.05,h,[[head(.10),.046,.13],[head(.18),.046,.2],[head(.21),.038,.26],[head(.55),.038,.45],[0,.038,.45]],k?.968:.034,.016,1,-1);
  // The side boards: lavender on top, violet on both faces.
  const zo=M+s*(W-.03),zi=M+s*(W-.10),a=x0+.07,b=x1-.05,t=BED.side,y=.11,F=[[0,0,3],[1,0,3],[1,1,3],[0,1,3]],face=z=>[[b,t,z],[a,t,z],[a,y,z],[b,y,z]];
  quad([0,0,s],face(zo),F);quad([0,0,-s],face(zi),F);quad([0,1,0],[[a,t,zo],[b,t,zo],[b,t,zi],[a,t,zi]],plain(-1));quad([0,-1,0],[[a,y,zo],[b,y,zo],[b,y,zi],[a,y,zi]],plain(-3));}
 // The blue base, and its underside.
 const a=x0+.08,b=x1-.07,l=M-W+.09,r=M+W-.09;quad([0,1,0],[[b,BED.base,l],[b,BED.base,r],[a,BED.base,r],[a,BED.base,l]],[[.02,.02,2],[.97,.02,2],[.97,.93,2],[.02,.93,2]]);quad([0,-1,0],[[b,.13,l],[b,.13,r],[a,.13,r],[a,.13,l]],plain(-3));
 return d;}
export function createBed({gl,program,fill}){const shell=createKinds({gl,program},SHELL,[[0,1]]),wood=program(...WOODS);let ready=false;
 const quads=(()=>{const d=[],quad=(kind,n,[a,b,c,e])=>{for(const p of [a,b,c,a,c,e])d.push(...p,...n,kind);},{x0,x1,half:W,h:H}=ROOM,{half:w,h:L}=WAY,A=Z-W,B=Z+W,h=DOOR.half,T=DOOR.h;
  quad(0,[0,0,1],[[x0,0,A],[x1,0,A],[x1,H,A],[x0,H,A]]);quad(0,[0,0,-1],[[x0,0,B],[x1,0,B],[x1,H,B],[x0,H,B]]);quad(0,[-1,0,0],[[x1,0,A],[x1,0,B],[x1,H,B],[x1,H,A]]);
  // The two walls you see when you turn round, each with its opening.
  for(const [x,o,top,wide,high] of [[x0,w,L,W,H],[IN,h,T,w,L]])for(const [a,b,y] of [[-wide,-o,0],[o,wide,0],[-o,o,top]])quad(0,[1,0,0],[[x,y,Z+a],[x,y,Z+b],[x,high,Z+b],[x,high,Z+a]]);
  for(const s of [-1,1])quad(0,[0,0,-s],[[IN,0,Z+s*w],[x0,0,Z+s*w],[x0,L,Z+s*w],[IN,L,Z+s*w]]);quad(1,[0,1,0],[[HALF,0,Z-h],[IN,0,Z-h],[IN,0,Z+h],[HALF,0,Z+h]]);quad(1,[0,1,0],[[IN,0,Z-w],[x0,0,Z-w],[x0,0,Z+w],[IN,0,Z+w]]);quad(1,[0,1,0],[[x0,0,A],[x1,0,A],[x1,0,B],[x0,0,B]]);
  quad(0,[0,-1,0],[[IN,L,Z-w],[x0,L,Z-w],[x0,L,Z+w],[IN,L,Z+w]]);quad(0,[0,-1,0],[[x0,H,A],[x1,H,A],[x1,H,B],[x0,H,B]]);
  quad(0,[0,-1,0],[[HALF,T,Z-h],[IN,T,Z-h],[IN,T,Z+h],[HALF,T,Z+h]]);for(const s of [-1,1])quad(0,[0,0,-s],[[HALF,0,Z+s*h],[IN,0,Z+s*h],[IN,T,Z+s*h],[HALF,T,Z+s*h]]);return d;})();
 // d: numbers for every corner, size of them; parts: how many belong to each input. Gives what to draw, with its list of triangles.
 const list=(d,size,parts,order=ix=>ix)=>{const vao=gl.createVertexArray(),{data,ix}=joined(d,size);gl.bindVertexArray(vao);fill(data);let at=0;parts.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,size*4,at*4);at+=n;});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order(ix,data),gl.STATIC_DRAW);gl.bindVertexArray(null);return {vao,n:ix.length};};
 const room=list(quads,7,[3,3,1],(ix,data)=>shell.sort(ix,i=>data[i*7+6])),bed=list(bedMesh(),9,[3,3,3]);
 // The strip of wall around the doorway, as at the others.
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 return {rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},
  async load({got,url}){const S=512,T=128,blob=await (await got(url)).blob(),parts=await Promise.all(Array.from({length:4},(_,i)=>createImageBitmap(blob,0,i*T,S,T)));gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,S,T,4);
   parts.forEach((t,i)=>{gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,T,1,gl.RGBA,gl.UNSIGNED_BYTE,t);t.close();});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,8);ready=true;},
  draw({set,inView}){if(!ready)return;if(inView((BED.x0+BED.x1)/2,.45,BED.z,1.5)){set(wood);samplers(gl,wood,{bedA:UNIT});gl.bindVertexArray(bed.vao);gl.drawElements(gl.TRIANGLES,bed.n,gl.UNSIGNED_INT,0);}
   gl.bindVertexArray(room.vao);shell.draw(set,()=>{});}};}
