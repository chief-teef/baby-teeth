// The colored light that lands on the person and Otis, and slides over them as they walk. The neon rooms are worked out for every point of a body,
// from the same pattern the floors are drawn with (castle.js, bounce.js), so what is pink underfoot is pink on the boots. The star path is a few
// soft lights, the nearest ones to where the body stands (starsAt). Nothing here has a pass or a picture of its own.
import {HALL,ROOM} from './castle.js';
import {MIDDLE,CELL} from './bounce.js';
import {DOOR} from './shaders.js';
import {HALOS} from './bubble.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=f(DOOR.z);
export const LAMPS=`uniform vec4 stars[4];uniform vec3 starC[4];
vec3 tubeColor(vec4 n){vec3 c=mix(vec3(1,.03,.8),vec3(.03,.8,1),smoothstep(.44,.56,n.r));c=mix(c,vec3(.2,.3,1),smoothstep(.6,.72,n.a));return mix(c,vec3(.8,.62,.8),smoothstep(.6,.67,n.g));}
vec3 tubeAt(float u,float v){return tubeColor(textureLod(lawnS,vec2(u,v),1.));}
// How much of a lamp at this distance and direction a side facing n gets. Light bends a little round a body, as it does off a soft floor.
float caught(vec3 to,vec3 n,float fall){float d=length(to)+1e-3;return max(0.,dot(n,to)/d*.72+.28)/(1.+d*d*fall);}
// The tubes in the floor that run past a point: two on either side, each fading out before the next one takes its place. g: which tube, and how far past it. size_: how far apart they are.
vec3 net(vec2 g,float y,vec3 n,float size_,float fall,vec4 seedA,vec4 seedB,vec2 step_){vec3 c=vec3(0);vec2 k=floor(g),t=g-k;
 for(int i=0;i<2;i++){float o=float(i);vec2 d=vec2(o)-t,w=1.-abs(d);w*=w;
  c+=tubeAt(g.y*step_.x+(k.x+o)*seedA.x+seedA.y,(k.x+o)*seedA.z+seedA.w)*w.x*caught(vec3(d.x*size_,-y,0),n,fall)+tubeAt(g.x*step_.y+(k.y+o)*seedB.x+seedB.y,(k.y+o)*seedB.z+seedB.w)*w.y*caught(vec3(0,-y,d.y*size_),n,fall);}return c;}
vec3 lampsOn(vec3 p,vec3 n,float inside_,float soap,float below){vec3 c=vec3(0);
 if(p.x>200.){float y=max(p.y-.3,.05);vec2 m=p.xz-${`vec2(${f(MIDDLE.x)},${f(MIDDLE.z)})`};c=net(m/${f(CELL)},y,n,${f(CELL)},.28,vec4(.137,0.,.291,.13),vec4(.137,0.,.291,11.77),vec2(.048))*2.1;
  // The spiral overhead turns, and its bright arms pass over them.
  float r=length(m),arm=.5+.5*sin(6.28318*(r/8.5-atan(m.y,m.x)/3.14159+time*.22));c+=vec3(.62,.22,.85)*arm*arm*max(0.,n.y*.8+.2)*(.3+.5*smoothstep(4.,45.,p.y));}
 else if(below>.5){
  // Bands of light in the sky behind the door, drifting: violet, then teal.
  float w=.5+.5*sin(p.z*.55+p.x*.3+time*.33);c=mix(vec3(.34,.16,.72),vec3(.05,.46,.5),w)*max(0.,dot(n,vec3(.80,.52,.3))*.8+.2)*(1.25+.35*sin(time*.5+p.z*.8));}
 else if(p.x>0.&&inside_>.001){float side=p.z-${Z},y=max(p.y,.05);bool hall=p.x<${f(HALL.x1)};float W=hall?${f(HALL.half)}:${f(ROOM.half)};vec2 g=vec2(p.x-${f(ROOM.x0)},side);
  c=net(g,y,n,1.,.62,vec4(.137,0.,.291,.13),vec4(.173,.4,.317,.57),vec2(.055))*1.7;
  // The tubes along the foot of both walls, and in the hall the two under the ceiling.
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,row=float(i)+1.,z=s*W-side;c+=tubeAt(p.x*.031+row*.27,row*.19+.33)*caught(vec3(0,-y,z),n,hall?.4:.2)*1.15;if(hall)c+=tubeAt(p.x*.031+(row+4.)*.27,(row+4.)*.19+.33)*caught(vec3(0,${f(HALL.h)}-p.y,z),n,.2)*1.0;}
  c*=inside_;}
 else if(soap>.001){for(int i=0;i<4;i++)if(stars[i].w>0.)c+=starC[i]*stars[i].w*caught(stars[i].xyz-p,n,.75);c*=soap;}
 return c;}`;
// The lights of the path nearest to x, z: fading to nothing before another takes over, and beating towards the exit as the stars do.
const at=new Float32Array(16),col=new Float32Array(12),REACH=1.75;
export function shineStars(gl,u,x,z,t){at.fill(0);if(x<0){const near=HALOS.map(h=>[Math.hypot(h.x-x,h.z-z),h]).filter(h=>h[0]<REACH).sort((a,b)=>a[0]-b[0]).slice(0,4);
  near.forEach(([d,h],i)=>{const k=1-d/REACH;at.set([h.x,.03,h.z,k*k*(3-2*k)*(.8+.32*Math.sin(t*1.5-h.t*16)+.08*Math.sin(t*.7+h.t*90))*3.2],i*4);col.set(h.c,i*3);});}
 gl.uniform4fv(u.stars,at);gl.uniform3fv(u.starC,col);}
