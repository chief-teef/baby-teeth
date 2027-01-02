// What floats in the air: pollen over the lawn, fireflies on the hill, glitter in the static. One small draw each. Every speck's place comes from
// its number and the time alone, so nothing is sent to the graphics chip, and it all rests when time does.
import {HALF} from './shaders.js';
import {GROUND,DOORSTEP} from './below.js';
import {DARK} from './exit.js';
import {DEN,place} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),MANY=[480,260,460,460],A=place(DEN.u1,DEN.half),B=place(DEN.u0,-DEN.half);
const SPECK=[`layout(location=0) in vec2 v;uniform vec3 R,U,D;uniform vec2 tanF;uniform float kind_,up;out vec2 q;flat out vec4 col;flat out float core;${GROUND}
vec4 rnd(float i,float s){vec4 h=fract(vec4(i)*vec4(.1031,.1030,.0973,.1099)+s*vec4(.37,.71,.13,.59));h+=dot(h,h.wzxy+33.33);return fract((h.xxyz+h.yzzw)*h.zywx);}
void main(){q=v;float i=float(gl_InstanceID)+1.,t=time;vec4 a=rnd(i,0.),b=rnd(i,1.);vec3 p;float wide,lit=1.;core=0.;
 if(kind_<.5){
  // Pollen: carried slowly the way the grass leans, bobbing; there is always more of it around you.
  p=vec3(a.x*${f(HALF*2)}+t*(.10+.14*b.x),.18+2.5*a.y*a.y+.16*sin(t*(.3+.4*b.y)+b.z*40.),a.z*15.+t*(.03+.05*b.z));p.x=mod(p.x+.35*sin(t*.23+b.w*30.),${f(HALF*2)})-${f(HALF)};p.z+=.3*sin(t*.31+a.w*50.);p.z+=15.*floor((eye.z-p.z)/15.+.5);
  lit=smoothstep(0.,.5,${f(HALF)}-abs(p.x))*smoothstep(.1,.6,p.z)*smoothstep(7.5,5.5,abs(p.z-eye.z))*(.55+.45*sin(t*(.6+b.x)+b.y*40.));wide=mix(.009,.024,b.w*b.w);
  // Gold where the sun comes through, otherwise a pale pink.
  col=vec4(mix(vec3(1.,.80,.90),vec3(1.,.90,.58),step(.45,b.z))*(.72+.28*wind(p.xz).y),1.);}
 else if(kind_<1.5){
  // Fireflies: each wanders around its own spot over the grass, lights up, and goes dark again.
  float r=1.8+11.*a.x,g=a.y*6.28318;vec2 o=${DOORSTEP}+r*vec2(cos(g),sin(g));o+=vec2(sin(t*(.21+.2*b.x)+a.z*40.)+.4*sin(t*.9+b.y*30.),cos(t*(.19+.2*b.y)+a.w*40.)+.4*cos(t*.8+b.x*30.))*.7;p=vec3(o.x,hill(o)+.3+1.3*b.z*b.z+.16*sin(t*.7+b.w*30.),o.y);
  lit=smoothstep(-.25,.6,sin(t*(.55+.5*b.w)+a.z*60.));wide=mix(.06,.10,b.x);core=1.;col=vec4(mix(vec3(.72,1.,.30),vec3(1.,.88,.35),b.y*b.y),.95);}
 else{
  // Glitter: sinks slowly and turns, so each piece only flashes now and then.
  // There is always more of it around you; it never leaves the room.
  bool small=kind_>2.5;float top=small?${f(DEN.h)}:${f(DARK.h)};p=vec3(a.x*11.+.12*sin(t*.4+b.x*40.),mod(a.y*${f(DARK.h)}-t*(.035+.05*b.y),top),a.z*11.+.12*cos(t*.33+b.z*40.));p.xz+=11.*floor((eye.xz-p.xz)/11.+.5);
  vec2 off=abs(p.xz-eye.xz),in_=min(p.xz-(small?${`vec2(${f(A.x)},${f(A.z)})`}:${`vec2(${f(DARK.x0)},${f(DARK.z0)})`}),(small?${`vec2(${f(B.x)},${f(B.z)})`}:${`vec2(${f(DARK.x1)},${f(DARK.z1)})`})-p.xz);
  float turn=sin(t*(.8+1.5*b.w)+a.w*60.);lit=(.16+.84*pow(max(0.,turn),3.))*smoothstep(5.5,4.2,max(off.x,off.y))*smoothstep(.05,.25,min(in_.x,in_.y));lit*=smoothstep(0.,.3,p.y)*smoothstep(top,top-.4,p.y);wide=mix(.008,.022,b.x*b.x);
  col=vec4(b.z<.5?vec3(1.,.55,.86):b.z<.8?vec3(1.,.95,1.):vec3(.70,.66,1.),1.);}
 vec3 r=p-eye;float z=dot(r,D);if(z<.25||lit<.01){gl_Position=vec4(2,2,2,1);return;}
 // Never smaller than a dot of the screen: further off it gets fainter instead. Right before your eyes it fades.
 float least=z*tanF.y/size.y*1.5,s=max(wide,least);lit*=min(1.,wide*wide/(least*least)*1.6)*smoothstep(.35,1.1,z)*(kind_<.5?1.-fogged(length(r)):1.);
 col.a*=lit*up;vec2 c=vec2(dot(r,R),dot(r,U))+v*s;gl_Position=vec4(c/tanF,z*1.0004-.08,z);}`,
`in vec2 q;flat in vec4 col;flat in float core;out vec4 o;
void main(){float d=length(q);if(d>1.)discard;float a=core>.5?.42*(1.-d)*(1.-d)+smoothstep(.26,.10,d):smoothstep(1.,.35,d);vec3 c=mix(col.rgb,vec3(1.),core*.6*smoothstep(.22,.05,d));a=min(1.,a)*col.a;
 // Laid on so that light adds to what is behind it, but the middle still covers.
 o=vec4(grain(c,0.)*a,a*mix(.75,.5,core));}`];
export function createSpecks({gl,program,quad}){const p=program(...SPECK);
 // kind: 0 pollen, 1 fireflies, 2 glitter, 3 the same in the small room behind the car wash. much: how far you are up. few: on a chip without time to spare.
 return {draw(set,kind,much,few){if(much<=.01)return;set(p);gl.uniform1f(p.u.kind_,kind);gl.uniform1f(p.u.up,much);gl.bindVertexArray(quad);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,few?MANY[kind]>>1:MANY[kind]);gl.depthMask(true);gl.disable(gl.BLEND);}};}
