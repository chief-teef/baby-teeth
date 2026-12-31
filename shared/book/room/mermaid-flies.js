// Fireflies in the mermaid room: small soft lights that wander slowly over the water, each around its own spot, and light up and go dim again: pale
// green-gold, aqua and lilac. Each also shows on the water, drawn out toward you as a light on water is. A fly's place comes from its number and the
// time alone (so nothing is sent to the graphics chip, and they rest when time does). They are drawn by mermaid-air.js, in the same go as its clouds: here is only their shader text.
import {MERZ} from './shaders.js';
import {MER,WATER,POOL} from './mermaid-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=MERZ;
export const FLIES=40;
// Where fly i is at time t, in metres: the same sums as in the shader below, for tests. a, b: its own eight numbers, 0 to 1.
export function flyAt(a,b,t){const x=MER.x1+1.6+(MER.x0-1.2-MER.x1-1.6)*a[0]+1.1*Math.sin(t*(.050+.06*b[0])+a[3]*40)+.35*Math.sin(t*(.23+.2*b[1])+b[2]*30),z=Z+(a[2]-.5)*(MER.half*2-5.4)+1.1*Math.cos(t*(.045+.06*b[1])+b[3]*40)+.35*Math.cos(t*(.21+.2*b[0])+a[2]*30);
 return [x,Math.max(WATER+.12,WATER+.30+2.7*a[1]*a[1]+.22*Math.sin(t*(.17+.2*b[2])+b[0]*30)),z];}
// n: twice the fly's number, and one more for its light on the water. Needs rnd, the view and up from the shader it is put in; sets q's light (col) and core: 1 the fly, 0 its light on the water.
export const FLY_PLACE=`void fly_(int n,vec2 v){bool mirror=(n&1)==1;float i=float(n>>1)+1.,t=time;vec4 a=rnd(i,0.),b=rnd(i,1.);
 vec3 p=vec3(mix(${f(MER.x1+1.6)},${f(MER.x0-1.2)},a.x)+1.1*sin(t*(.050+.06*b.x)+a.w*40.)+.35*sin(t*(.23+.2*b.y)+b.z*30.),0.,${f(Z)}+(a.z-.5)*${f(MER.half*2-5.4)}+1.1*cos(t*(.045+.06*b.y)+b.w*40.)+.35*cos(t*(.21+.2*b.x)+a.z*30.));
 p.y=max(${f(WATER+.12)},${f(WATER+.30)}+2.7*a.y*a.y+.22*sin(t*(.17+.2*b.z)+b.x*30.));
 // Each glows up slowly and sinks back, never quite out.
 float lit=.16+.84*smoothstep(-.55,.70,sin(t*(.33+.45*b.w)+a.z*60.)),wide=mix(.15,.25,b.x);col=vec4(b.y<.40?vec3(.82,1.,.46):b.y<.72?vec3(.46,1.,.90):vec3(.80,.66,1.),1.);core=mirror?0.:1.;
 vec3 r=p-eye;float z;
 if(!mirror){z=dot(r,D);if(z<.25){gl_Position=vec4(2,2,2,1);return;}
  // Never smaller than a dot of the screen: further off it gets fainter instead. Right before your eyes it fades.
  float least=z*tanF.y/size.y*3.,s=max(wide,least);lit*=min(1.,wide*wide/(least*least)*1.6)*smoothstep(.35,1.1,z);vec2 c=vec2(dot(r,R),dot(r,U))+v*s;gl_Position=vec4(c/tanF,z*1.0004-.08,z);}
 else{
  // On the water, where you see the fly mirrored; longer the flatter you look at it, and it shakes a little with the ripples. None on the pool, which stands higher.
  float high=p.y-(${f(WATER)}),mine=eye.y-(${f(WATER)});vec2 g=eye.xz+(p.xz-eye.xz)*mine/(mine+high),to=g-eye.xz;float far=length(to);to/=far+1e-4;g+=.035*vec2(sin(t*1.9+i*7.),cos(t*1.6+i*5.))*min(1.,far*.3);
  vec2 h=g-vec2(${f(POOL.x)},${f(POOL.z)}),ax=vec2(${f(POOL.ax)},${f(POOL.az)});float pool=length(h-ax*clamp(dot(h,ax),0.,${f(POOL.long)}));
  if(mine<.2||pool<${f(POOL.wide+.75)}||g.x<${f(MER.x1+.3)}||g.x>${f(MER.x0-.3)}||abs(g.y-${f(Z)})>${f(MER.half-.3)}){gl_Position=vec4(2,2,2,1);return;}
  float s=wide*.8,l=s*clamp(length(vec2(far,mine))/mine,1.,6.)*1.5;vec3 w=vec3(g.x,${f(WATER+.012)},g.y)+vec3(to.x,0.,to.y)*v.y*l+vec3(-to.y,0.,to.x)*v.x*s;r=w-eye;z=dot(r,D);
  lit*=.50*exp(-high*.45)*smoothstep(.5,1.4,far);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}
 col.a*=lit*up;}`;
export const FLY_LIGHT=`vec4 flylight_(vec2 q,vec4 col,float core){float d=length(q);if(d>1.)discard;float a=core>.5?.50*(1.-d)*(1.-d)*(1.-d)+smoothstep(.17,.05,d):(1.-d)*(1.-d)*.8;vec3 c=mix(col.rgb,vec3(1.),core*.65*smoothstep(.15,.03,d));a=min(1.,a)*col.a;
 // Laid on as light: it adds to what is behind it.
 return vec4(grain(c,0.)*a,a*core*.4);}`;
