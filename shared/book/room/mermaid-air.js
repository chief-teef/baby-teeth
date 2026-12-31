// The air of the mermaid room: what used to be painted on its walls now hangs in the room itself. Shreds of near-black fog and soft glows of the room's
// colors drift through it, and a dark mist lies low over the water, thinning upward. You walk through all of it. Every place comes from a number and
// the time alone, so it rests when time does, and it is two small draws, made only while the room shows. What costs here is how much of the screen they cover: keep the clouds few.
import {MERZ} from './shaders.js';
import {MER,WAY,WATER,POOL} from './mermaid-way.js';
import {FLIES,FLY_PLACE,FLY_LIGHT} from './mermaid-flies.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=MERZ;
// How many clouds hang there (every third one is dark fog, the others are glows), and how high the sheets of low mist lie (each costs the weak chip .8 ms) over the water.
export const CLOUDS=9,LOW=[.58];
// The same for both: how far a place is from the pool's middle line, so nothing lies over her; and from the nearest wall.
const NEAR=`float pool_(vec2 p){vec2 a=vec2(${f(POOL.x)},${f(POOL.z)}),d=vec2(${f(POOL.ax)},${f(POOL.az)});p-=a;return length(p-d*clamp(dot(p,d),0.,${f(POOL.long)}));}
float wall_(vec3 p){return min(min(p.x-(${f(MER.x1)}),${f(MER.x0)}-p.x),${f(MER.half)}-abs(p.z-${f(Z)}));}`;
// The clouds and, after them in the same draw, the fireflies (mermaid-flies.js). A cloud always turns its face to you. It thins out right before your eyes, at the water and at the walls, so it never ends in a line.
const CLOUD=[`layout(location=0) in vec2 v;uniform vec3 R,U,D;uniform vec2 tanF;uniform float up;out vec2 q;out vec3 at;flat out vec4 col;flat out vec3 own;flat out float core;
vec4 rnd(float i,float s){vec4 h=fract(vec4(i)*vec4(.1031,.1030,.0973,.1099)+s*vec4(.37,.71,.13,.59));h+=dot(h,h.wzxy+33.33);return fract((h.xxyz+h.yzzw)*h.zywx);}
${FLY_PLACE}
void main(){q=v;at=vec3(0);own=vec3(0);if(gl_InstanceID>=${CLOUDS}){fly_(gl_InstanceID-${CLOUDS},v);return;}core=-1.;float i=float(gl_InstanceID)+1.,t=time;vec4 a=rnd(i,0.),b=rnd(i,1.);bool dark=gl_InstanceID%3==0;
 float wide=dark?1.6+1.0*b.w:1.5+1.5*b.w;vec3 p=vec3(mix(${f(MER.x1+2.2)},${f(MER.x0-1.6)},a.x)+1.3*sin(t*(.019+.02*b.x)+a.w*40.),${f(WATER)}+(dark?.9+1.5*a.y:1.3+3.0*a.y)+.3*sin(t*(.031+.03*b.z)+b.y*40.),${f(Z)}+(a.z-.5)*${f(MER.half*2-4.2)}+1.3*cos(t*(.016+.02*b.y)+b.z*40.));
 // Dark fog; or a glow: blue, violet, pink, or sea-green.
 vec3 c=b.x<.30?vec3(.10,.24,1.):b.x<.58?vec3(.46,.15,1.):b.x<.82?vec3(1.,.15,.62):vec3(.07,.70,.72);col=dark?vec4(.012,.008,.028,.55):vec4(c*(.23+.07*sin(t*(.11+.1*b.z)+a.w*50.)),.05);own=vec3(a.z*7.,b.y*7.,t*(.004+.004*b.w));
 vec3 r=p-eye;float z=dot(r,D);if(z<-wide||up<.01){gl_Position=vec4(2,2,2,1);return;}col*=up*smoothstep(.9,3.4,length(r));
 vec2 c2=vec2(dot(r,R),dot(r,U))+v*wide;at=eye+R*c2.x+U*c2.y+D*z;gl_Position=vec4(c2/tanF,z*1.0004-.08,z);}`,
`in vec2 q;in vec3 at;flat in vec4 col;flat in vec3 own;flat in float core;out vec4 o;${NEAR}${FLY_LIGHT}
void main(){if(core>-.5){o=flylight_(q,col,core);return;}float d=dot(q,q);float k=(1.-d)*(1.-d)*smoothstep(${f(WATER+.05)},${f(WATER+.75)},at.y)*smoothstep(.0,1.1,wall_(at));if(d>1.||k<.012)discard;vec4 m=textureLod(lawnS,q*.085+own.xy+vec2(own.z,-own.z*.7),2.);
 k*=smoothstep(.22,.62,m.r*.6+m.g*.4+.30*(1.-d));
 o=vec4(col.rgb*(.75+.5*m.b)*k,col.a*k);}`];
// The low mist: a flat sheet over the water, of the room and on into the hallway, where it slowly fades to nothing before the doorway. It also thins out at every wall, so it never ends in a line.
// side_: how far the nearest real wall is, in the room and in the hallway alike; the hallway's mouth is no wall. Thin shreds of it are pale and catch the pool's pink; where it is thick it is black.
const SHEET=[`layout(location=0) in vec3 v;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;void main(){at=v;vec3 r=v-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at;out vec4 o;uniform float up;${NEAR}
float side_(vec2 p){float z=abs(p.y-${f(Z)}),h=${f(WAY.half)}-z,x=${f(MER.x0)}-p.x;return x<0.?h:min(min(p.x-(${f(MER.x1)}),${f(MER.half)}-z),length(vec2(x,max(h,0.))));}
void main(){float way=smoothstep(${f(WAY.x0-1.5)},${f(WAY.x1-1)},at.x),side=side_(at.xz),far=length(at-eye),high=at.y-(${f(WATER)}),pool=pool_(at.xz),open_=smoothstep(${f(POOL.wide+.5)},${f(POOL.wide+2.4)},pool)*smoothstep(.10,.55,abs(eye.y-at.y))*smoothstep(.5,2.0,far)*smoothstep(.0,1.3,side)*way*up;if(open_<.004)discard;vec2 w=vec2(time*.0042,-time*.0026)*(1.+high);
 vec4 m=textureLod(lawnS,at.xz*.047+w+high*.61,2.);float n=m.r*.55+m.g*.45,edge=smoothstep(3.6,.4,side)*way;
 float k=smoothstep(.37,.64,n+.16*edge-.10*high)*open_;if(k<.004)discard;
 vec3 c=mix(vec3(.20,.13,.44)+vec3(.05,.30,.34)*smoothstep(.45,.65,m.b)+vec3(.50,.05,.28)*exp(-pool*.42),vec3(.007,.005,.014),smoothstep(.0,.62,k+.25*edge));float a=k*.72;o=vec4(c*a,a);}`];
export function createAir({gl,program,fill}){const cloud=program(...CLOUD),sheet=program(...SHEET),quad=gl.createVertexArray(),flat=gl.createVertexArray();
 gl.bindVertexArray(quad);fill([-1,-1,1,-1,-1,1,1,1]);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const d=[];for(const y of LOW)for(const [x,z] of [[MER.x1,-1],[MER.x0,-1],[MER.x0,1],[MER.x1,-1],[MER.x0,1],[MER.x1,1]])d.push(x,WATER+y,Z+z*MER.half);
 for(const y of LOW)for(const [x,z] of [[WAY.x1,-1],[WAY.x0,-1],[WAY.x0,1],[WAY.x1,-1],[WAY.x0,1],[WAY.x1,1]])d.push(x,WATER+y,Z+z*WAY.half);
 gl.bindVertexArray(flat);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
 // much: 0 to 1, how far you are in, for all of it. Blending is on and stays on; nothing here hides anything behind it.
 return {draw(set,much){if(much<.01)return;gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);{set(sheet);gl.uniform1f(sheet.u.up,much);gl.bindVertexArray(flat);gl.drawArrays(gl.TRIANGLES,0,d.length/3);}
  set(cloud);gl.uniform1f(cloud.u.up,much);gl.bindVertexArray(quad);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,CLOUDS+FLIES*2);gl.depthMask(true);}};}
