// Dead fish on the wet ground before the car wash: the bodies of car-wash-fish.js on their sides, limp, with clouded eyes. They never move.
import {swimmers} from './car-wash-fish.js';
import {outside} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4);
// u v: where; long: nose to where the tail fin starts; turn: where the nose points (0: away from the doorway); skin: see FISH; seed; up: which side; curl: how far the tail lies bent.
// The way from the doorway to the bay stays clear, and so do the drawn tooth and the puffs of foam. tests/room-carwash-fish.test.js looks after that.
export const LYING=[[3.4,-1.95,0.87,2.5,0,0.1,1,0.35],[6.1,2.05,0.74,-0.7,2,0.3,-1,-0.5],[6.4,-3.7,1.11,0.5,1,0.5,1,0.3],[4,-7.3,0.95,-2,3,0.7,-1,0.4],[8.9,2.1,0.95,2.9,3,0.2,1,-0.3],[9.7,-2,0.66,-1.1,2,0.9,-1,0.5],[11.9,-4,0.82,1.3,0,0.4,1,-0.4],[12.3,2.7,1.03,0.3,1,0.6,-1,0.35],
 [8,4.6,0.69,-2.5,3,0.8,1,0.5],[10.1,8.3,1.14,1,0,0.15,-1,-0.3],[12.9,6.3,0.77,-1.7,2,0.35,1,0.45],[2.2,7.4,0.82,0.9,1,0.55,-1,-0.45],[10.2,-9,0.98,-0.4,1,0.75,1,0.3],[13.1,-2.5,0.63,2.1,3,0.95,-1,-0.5],[7.5,-8.5,0.77,2.8,2,0.25,1,0.4],[4.6,8.9,0.66,-0.9,3,0.45,-1,0.5]];
// Half as thick as the body is at d (0 nose, 1 root of the tail), in its own length: how high its middle lies, so that it touches the ground from its head to its tail.
const THICK=.095,FLAT=.78,smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},half=d=>THICK*smooth(-.02,.28,d)*(1-smooth(.5,1.02,d));
// How high you stand there.
export function deadFloor(x,z){const [u,v]=outside(x,z);let y=0;for(const [U,V,l,turn] of LYING){const a=u-U,b=v-V;if(a*a+b*b>l*l*.4)continue;const c=Math.cos(turn),s=Math.sin(turn),p=(a*c+b*s)/l,q=(b*c-a*s)/l/.19,k=1-q*q;if(k>0)y=Math.max(y,2*FLAT*half(.5-p)*l*Math.min(1,k*1.5));}return y;}
export const dead=(VIEW,THROUGH)=>[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 w;layout(location=3) in vec4 a;layout(location=4) in vec4 b;${VIEW}out vec3 at,nor,fwd,own;out vec2 q;flat out ivec2 what;flat out vec2 k;
void main(){float d=.5-v.x,part=w.z,mid=${f(THICK)}*smoothstep(-.02,.28,d)*(1.-smoothstep(.5,1.02,d)),z=b.z*v.z,y=mid+z;
 // Fins hang: the tail and the back's flat on the ground in small folds, those on the upper side down over the belly.
 if(part>.5){float fold=.010*w.x*(.5+.5*sin(w.y*17.+b.y*40.));y=part<3.5?mid*(1.-w.x)*(1.-w.x)+.006+fold:mid+z*mix(1.,.35,w.x)+fold;}
 vec3 F=vec3(cos(a.w),0,sin(a.w)),Q=vec3(0,b.z,0),U=cross(Q,F);float back=min(0.,v.x-.05),bend=b.w*back*back,turn=2.*b.w*back;
 vec3 p=vec3(a.x,0,a.y)+(F*v.x+U*v.y+cross(vec3(0,1,0),F)*bend)*a.z;p.y=max(.004,y*${f(FLAT)}*a.z);at=world(p);
 vec3 T=normalize(F+cross(vec3(0,1,0),F)*turn),V=cross(Q,T),N=T*n.x+V*n.y+Q*n.z;nor=vec3(-N.x,N.y,-N.z);fwd=vec3(-T.x,0,-T.z);own=v;q=w.xy;what=ivec2(int(part),int(b.x));k=vec2(0,b.y);gl_Position=seen(at);}`,
 '\n#define DEAD\n'+swimmers(VIEW,THROUGH)[1]];
// The dark under each, where it presses on the wet ground.
export const under=(VIEW,THROUGH)=>[`layout(location=0) in vec2 v;layout(location=1) in vec4 a;${VIEW}out vec3 at;out vec2 q;void main(){q=v;vec2 p=vec2(v.x*.90-.06,v.y*.44)*a.z;float c=cos(a.w),s=sin(a.w);at=world(vec3(a.x+p.x*c-p.y*s,.003,a.y+p.x*s+p.y*c));gl_Position=seen(at);}`,
 `in vec3 at;in vec2 q;out vec4 o;void main(){${THROUGH}float l=length(q);o=vec4(vec3(.012,.004,.014),1.)*.90*smoothstep(1.,.40,l)*(1.-away);}`];
