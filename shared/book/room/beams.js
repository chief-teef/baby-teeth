// Light you can see in the air, and mist that lies low. Shafts fan out around the door on the hill and the one to the dark room, and fall from the
// spiral over the giant bounce house; the endless room has none (the author's wish); mist lies on the hill, along the rim of the pit and in the static. Each place is one small draw from a list
// made once; everything that moves comes from the time alone, so it all rests when time does.
import {GROUND,DOORSTEP,FRONT} from './below.js';
import {MIDDLE} from './bounce.js';
import {EXIT,DARK,TABLE} from './exit.js';
import {DEN,DENSET} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),TAU=Math.PI*2;
const VIEW='uniform vec3 R,U,D;uniform vec2 tanF;vec4 seen(vec3 r,float z){return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}';
// A shaft runs from one place (a, half its width there) to another (b), turned so that you always see its broad side.
// spin: how far they have turned around the middle of the pit.
const BEAM=[`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;${VIEW}uniform float spin,up;out vec2 q;out float dim;flat out vec3 col;flat out float one;
vec3 turned(vec3 p){if(spin==0.)return p;vec2 m=vec2(${f(MIDDLE.x)},${f(MIDDLE.z)}),d=p.xz-m;float C=cos(spin),S=sin(spin);p.xz=m+vec2(d.x*C-d.y*S,d.x*S+d.y*C);return p;}
void main(){one=fract(float(gl_InstanceID)*.6180+.17);float t=v.y*.5+.5;vec3 A=turned(a.xyz),B=turned(b.xyz);
 vec3 p=mix(A,B,t),r=p-eye,along=normalize(B-A),s=cross(along,r);float l=length(s),near=length(r),wide=mix(a.w,b.w,t);
 // Looking along a shaft, or standing in it, there is nothing to see of it.
 dim=smoothstep(.04,.26,l/near)*smoothstep(wide*.8,wide*3.2,l)*smoothstep(wide*1.5,wide*5.,near);r+=s/max(l,.001)*v.x*wide;
 dim*=up*(.8+.2*sin(time*(.25+.3*one)+one*40.));q=vec2(v.x,t);col=c.rgb*c.a;float z=dot(r,D);gl_Position=seen(r,z);}`,
`in vec2 q;in float dim;flat in vec3 col;flat in float one;out vec4 o;
void main(){float e=1.-q.x*q.x,n=textureLod(lawnS,vec2(q.x*.045+one*7.3+time*.0012,q.y*.02+one*3.1),0.).r,m=textureLod(lawnS,vec2(q.x*.02+one*5.,q.y*.07-time*.004),1.).a;
 // Finer rays inside it, and dust drifting through.
 float k=e*e*(.35+1.1*smoothstep(.25,.75,n))*(.7+.6*m)*smoothstep(0.,.14,q.y)*pow(1.-q.y,1.2)*1.5*dim;if(k<.002)discard;
 o=vec4(col*k+(texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).r-.5)/170.,1);}`];
// Mist: wide soft patches (a: middle, half width; b: color, half height; c: how thick) that thin out where they touch the ground, so no edge shows. kind_: 1 follows the hill.
const MIST=[`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;${VIEW}uniform float kind_,up;out vec2 q;out vec3 at;flat out vec4 col;flat out float one;${GROUND}
void main(){one=fract(float(gl_InstanceID)*.6180+.31);vec3 p=a.xyz;p.xz+=a.w*.4*vec2(sin(time*.06+one*40.),cos(time*.05+one*70.));if(kind_==1.)p.y+=hill(p.xz);
 vec3 r=p-eye;vec2 s=normalize(vec2(-r.z,r.x)+1e-4);float near=length(r.xz);r+=vec3(s.x,0,s.y)*v.x*a.w+vec3(0,v.y*b.w,0);at=r+eye;q=v;col=vec4(b.rgb,c.x*up*smoothstep(a.w*.45,a.w*1.3,near));float z=dot(r,D);gl_Position=seen(r,z);}`,
`in vec2 q;in vec3 at;flat in vec4 col;flat in float one;out vec4 o;uniform float kind_;${GROUND}
void main(){float r=dot(q,q);if(r>1.)discard;float e=1.-r,floor_=kind_>1.5?-99.:kind_>.5?hill(at.xz):0.;
 vec2 u=q*vec2(.05,.03)+one*vec2(7.,3.);float n=textureLod(lawnS,u+vec2(time*.0016,0),1.).r*.6+textureLod(lawnS,u*2.3-vec2(time*.0022,time*.0008),1.).a*.4;
 float k=col.a*e*e*smoothstep(.22,.72,n+.18*e)*smoothstep(0.,.5,at.y-floor_);o=vec4(col.rgb*k+(texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).r-.5)/170.*step(.004,k),k);}`];
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},A=(a,b)=>a+(b-a)*rnd();
// Rays that fan out around a doorway: x, z: its middle, low: its foot, half, h: its size, way: which way it shines, along x or along z.
function fan({x,z,low=0,half,h},way,n,long,colors,much,wide=.16){const out=[];for(let i=0;i<n;i++){const g=(i+.5+A(-.3,.3))/n*Math.PI*1.16-Math.PI*.08,c=Math.cos(g),s=Math.sin(g),k=1/Math.max(Math.abs(c),Math.abs(s)),side=c*k*half,y=low+h/2+s*k*h/2,l=long*A(.7,1.15),go=[side*.9+c*l*.8,Math.max(low+.1,y+s*l*.55),l*.75],at=(a,o)=>way.x?[x+way.x*o,z+a]:[x+a,z+way.z*o],[x0,z0]=at(side,.03),[x1,z1]=at(go[0],go[2]);
 out.push(x0,y,z0,wide*A(.6,1.2),x1,go[1],z1,wide*A(3,5.5),...colors[i%colors.length],much*A(.7,1.2));}return out;}
const LISTS={
 // Out of the bands of light in the sky onto the hilltop, and around the door that stands there.
 hill(){const d=[];[[-3.4,[.42,.34,1],1.1],[-1.3,[.25,.62,1],.8],[.6,[.95,.4,.85],1.2],[2.6,[.45,.36,1],.9],[4.6,[.2,.7,.85],1]].forEach(([z,c,w],i)=>d.push(FRONT.x+9+i%2*2,FRONT.low+13,FRONT.z+z*2.1+2.5,w*.7,FRONT.x-1.5+i%3,FRONT.low-1.6,FRONT.z+z*.9,w*1.9,...c,.75));
  return [...d,...fan(FRONT,{x:-1},13,2.7,[[1,.76,.6],[.8,.5,1],[1,.6,.85]],.5,.1)];},
 pit(){const d=[];for(let i=0;i<7;i++){const g=i/7*TAU,r=A(7,19),s=A(20,36),h=g+A(.3,.7);d.push(MIDDLE.x+r*Math.cos(g),59,MIDDLE.z+r*Math.sin(g),A(1.2,2.2),MIDDLE.x+s*Math.cos(h),-42,MIDDLE.z+s*Math.sin(h),A(5,8),...(i%3===1?[.3,.55,1]:i%3?[.62,.25,1]:[1,.3,.85]),.85);}return d;},
 dark(){const d=[];for(let i=0;i<4;i++){const g=i/4*TAU+.5;d.push(TABLE.x+.16*Math.cos(g),DARK.h+.4,TABLE.z+.16*Math.sin(g),.18,TABLE.x+1.05*Math.cos(g),-.9,TABLE.z+1.05*Math.sin(g),.85,1,.6,.86,.2);}
  return [...d,...fan({x:EXIT.x,z:DARK.z0,half:EXIT.half,h:EXIT.h},{z:1},9,2.4,[[.75,.8,1],[1,.7,.85]],.3,.1)];},
 // The small copy behind the car wash: only what falls on its table. It takes no random numbers, so the others stay as they are.
 den(){const d=[],{x,z}=DENSET.TABLE;for(let i=0;i<4;i++){const g=i/4*TAU+.5;d.push(x+.16*Math.cos(g),DEN.h+.3,z+.16*Math.sin(g),.16,x+.95*Math.cos(g),-.9,z+.95*Math.sin(g),.75,1,.6,.86,.2);}return d;}};
const PATCHES={
 hill(){const d=[];for(let i=0;i<26;i++){const g=i*2.39996,r=3.6+9.5*Math.sqrt((i+.5)/26);d.push(FRONT.x+r*Math.cos(g),A(.22,.42),FRONT.z+r*Math.sin(g),A(1.9,3.2),...(i%3?[.34,.38,.56]:[.46,.36,.6]),A(.55,.95),A(.75,.95),0,0,0);}return d;},
 pit(){const d=[];for(let i=0;i<22;i++){const g=i/22*TAU+A(-.1,.1),r=i%2?A(43,50):A(24,38);d.push(MIDDLE.x+r*Math.cos(g),i%2?A(-1,1.5):A(1,1.8),MIDDLE.z+r*Math.sin(g),A(8,13),...(i%3?[.42,.17,.62]:[.24,.3,.66]),A(2.4,4),A(.7,.95),0,0,0);}return d;},
 dark(){const d=[];for(let i=0;i<14;i++){const g=i*2.39996,r=.6+3.2*Math.sqrt(i/14);d.push(TABLE.x+r*Math.cos(g),A(.2,.4),TABLE.z+r*Math.sin(g),A(1.1,1.9),.42,.2,.36,A(.42,.7),A(.7,.9),0,0,0);}
  // Thinner and wider further out, so the floor doesn't end at the table.
  for(let i=0;i<12;i++){const g=i*2.39996+.9,r=5+6*Math.sqrt((i+.5)/12);d.push(TABLE.x+r*Math.cos(g),A(.25,.5),TABLE.z+r*Math.sin(g),A(2,3),.34,.16,.32,A(.5,.8),A(.5,.7),0,0,0);}return d;},
 den(){const d=[],{x,z}=DENSET.TABLE;for(let i=0;i<9;i++){const g=i*2.39996,r=.6+1.5*Math.sqrt(i/9);d.push(x+r*Math.cos(g),A(.2,.35),z+r*Math.sin(g),A(.8,1.2),.42,.2,.36,A(.38,.6),A(.65,.85),0,0,0);}return d;}};
export function createBeams({gl,program,fill}){const beam=program(...BEAM),mist=program(...MIST),make=list=>Object.fromEntries(Object.entries(list).map(([n,l])=>{const d=l(),vao=gl.createVertexArray();gl.bindVertexArray(vao);fill([-1,-1,1,-1,-1,1,1,1]);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);fill(d);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1);}return [n,{vao,n:d.length/12}];})),beams=make(LISTS),patches=make(PATCHES);
 const paint=m=>{gl.depthMask(false);gl.enable(gl.BLEND);gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m.n);gl.disable(gl.BLEND);gl.depthMask(true);};
 // much: how far you are up. Light is laid on so that it only fills what isn't bright yet.
 return {light(set,name,much,time=0){if(much<=.01)return;set(beam);gl.uniform1f(beam.u.up,much);gl.uniform1f(beam.u.spin,name==='pit'?time*.045:0);gl.blendFuncSeparate(gl.ONE_MINUS_DST_COLOR,gl.ONE,gl.ZERO,gl.ONE);paint(beams[name]);},
  mist(set,name,much){if(much<=.01)return;set(mist);gl.uniform1f(mist.u.up,much);gl.uniform1f(mist.u.kind_,name==='hill'?1:name==='pit'?2:0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);paint(patches[name]);}};}
