// Pieces of shader text that everything in the mermaid room shares: what shows through its doorway, how far the pool is, old stone, and the black mist.
import {HALF,DOOR,MERZ} from './shaders.js';
import {WAY,MER,WATER,POOL,SIDES} from './mermaid-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=MERZ;
// Seen from the endless room, only what shows through the doorway counts, and it sinks into the same distance.
export const THROUGH=`float away=0.;if(eye.x>${f(-HALF)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(at.x<${f(-HALF-.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}||g.y<-.002))discard;away=fogged(length(g-eye));}`;
// How far a place is from the pool's outside; below zero inside it.
export const POOLED=`float pooled(vec2 p){vec2 d=p-vec2(${f(POOL.x)},${f(POOL.z)}),q=vec2(d.x*${f(POOL.ax)}+d.y*${f(POOL.az)},-d.x*${f(POOL.az)}+d.y*${f(POOL.ax)});return ${SIDES.map(([a,b,c])=>`dot(q,vec2(${f(a)},${f(b)}))-${f(c)}`).reduce((s,t)=>`max(${s},${t})`)};}`;
export const HASH='float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}';
// Old stone: greys, worn, with cracks that wander through it and moss where it is damp and where it looks up. p: a flat place on it in meters, tone: 0 to 1, how light a grey, damp: 0 to 1.
export const STONE=`vec3 stone_(vec2 p,float tone,float damp,float far){vec4 a=textureLod(lawnS,p*.055,1.5),b=textureLod(lawnS,p*.33+a.rg*.12,log2(1.+far*.35));
 vec3 c=mix(vec3(.17,.17,.22),vec3(.56,.55,.60),tone)*(.62+.8*b.r);c=mix(c,c*vec3(.80,.72,.98),smoothstep(.4,.7,a.b)*.6);
 float n=textureLod(lawnS,p*.085+(b.rg-.5)*.035+.4,1.).g,m=textureLod(lawnS,p.yx*.12+(b.gb-.5)*.05,1.).r,w=.0035+far*.0012,crack=max(smoothstep(w*2.4,w*.6,abs(n-.5)),.8*smoothstep(w*2.,w*.5,abs(m-.56)));c*=1.-.82*crack/(1.+far*.05);
 float moss=smoothstep(.62,.40,a.g+(b.b-.5)*.55+.42-damp*.75);return mix(c,mix(vec3(.05,.13,.06),vec3(.24,.42,.13),b.g*b.g*1.7),moss*.92);}`;
// Near-black mist that lies along the foot of the walls and in the corners, and slowly drifts; thickest at the water, gone two metres up (what hangs in the air is in mermaid-air.js). Gives how much of it lies over a place: 0 to 1.
export const MIST=`const vec3 BLACK=vec3(.007,.005,.014);float mist_(vec3 p){float m=textureLod(lawnS,p.xz*.045+vec2(time*.0016,-time*.0011)+p.y*.03,2.5).r*.6+textureLod(lawnS,p.zx*.11+vec2(-time*.0021,time*.0013)-p.y*.05,2.).g*.4,wide=abs(p.z-${f(Z)});
 if(p.x>${f(MER.x0)}){float e=${f(WAY.half)}-wide,low=p.y-${f(WATER)},high=${f(WAY.h)}-p.y;return .94*smoothstep(0.,1.6,p.x-(${f(MER.x0)}))*max(smoothstep(.95,.0,min(e+max(0.,low-.1)*.75,1.5)+(m-.5)*1.3),smoothstep(1.1,.0,high+(m-.5)*1.2)*smoothstep(1.7,.6,e));}
 float e=min(min(${f(MER.x0)}-p.x+smoothstep(3.2,1.2,wide)*3.5,p.x-${f(MER.x1)}),${f(MER.half)}-wide);return smoothstep(3.9,.5,e+(m-.5)*3.6+max(0.,p.y-.2)*2.2)*.985;}`;
// The same with one look at the picture instead of two, for the water: it fills the screen.
export const MIST1=MIST.replace(/\.r\*\.6\+textureLod\(.*?,2\.\)\.g\*\.4,wide/,',wide').replace('float m=textureLod','vec4 m4=textureLod').replace(',wide=',';float m=m4.r*.6+m4.g*.4,wide=');
