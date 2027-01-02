// Where the picture is taken from once you are up: from behind the person, or through their eyes (V, or the button on touch screens).
// It never leaves the rooms: with something in the way it comes closer, and the person fades before you could look inside them.
import {clearFairy} from './fairy-parts.js';
import {DESK,CHAIR} from './shaders.js';
import {open} from './castle.js';
import {LOOK,DUCK} from './person.js';
// AHEAD: how many seconds of your walk it looks ahead; GLIDE: how fast it then comes closer, metres per second.
const FAR=2.7,CLOSE=1.7,AHEAD=.6,GLIDE=2.4;
const mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// you: where you stand and look. cam: filled in here. depth(): how deep the desk is. sink(): how far the floor gives under you.
export function createFollow({you,cam,person,depth,sink}){let eyes=false,inside=0,far=FAR,front=0,met=false,low=0;
 const clear=(x,y,z)=>open(x,y,z)&&clearFairy(x,y,z)&&!(Math.abs(x-DESK.x)<DESK.w/2+.14&&Math.abs(z-DESK.z)<depth()/2+.14&&y<DESK.h+.5)&&!(Math.hypot(x-DESK.x-CHAIR.x,z-DESK.z-depth()/2-CHAIR.out)<CHAIR.r+.12&&y<CHAIR.h+.14);
 return {get eyes(){return eyes;},toggle(){eyes=!eyes;},behind(){eyes=false;},get far(){return far;},
  // How much of the person shows, and whether their own head would be in the way.
  thin(up=0,duck=0){return inside>=1?1:ease(.6,.95,Math.hypot(cam.x-you.x,cam.z-you.z,Math.max(0,cam.y-1.7-up+DUCK*duck)));},get within(){return inside>=1;},
  // What the person does about where you look: they turn the way they walk, watch what you watch, and look back at you from the front.
  wish(){const fast=Math.hypot(you.vx,you.vz),rel=angle(you.yaw-person.yaw);if(eyes)return {facing:you.yaw,look:0,nod:0};
   met=Math.abs(rel)>(met?1.5:1.85);return {facing:fast>.4?Math.atan2(you.vx,-you.vz):null,look:met?-angle(rel+Math.PI):-rel,nod:met?you.pitch*.7:-you.pitch*.5};},
  // Stays where it is and turns to watch them go: into the hole, but not all the way down, or through the door.
  watch(dt,up){const dx=you.x-cam.x,dz=you.z-cam.z,k=1-Math.exp(-dt*7);cam.yaw+=angle(Math.atan2(dx,-dz)-cam.yaw)*k;cam.pitch+=(Math.atan2(Math.max(up,-1.1)+1.15-cam.y,Math.max(.4,Math.hypot(dx,dz)))-cam.pitch)*k;},
  // duck: 0 to 1, how far they crouch. Their eyes come all the way down; from behind the view comes down a little less, from the front it stays on the face.
  // Beside furniture it comes down only as far as it stays clear, or it would leap at them. hop: how much of up is a jump, which never changes how far off it is.
  place(dt,snap=false,up=0,duck=0,hop=0){const k=r=>snap?1:1-Math.exp(-dt*r),want=eyes?1:0;inside=snap?want:eyes?Math.min(1,inside+dt/.35):Math.max(0,inside-dt/.35);
   const sy=Math.sin(you.yaw),cy=Math.cos(you.yaw),cp=Math.cos(you.pitch),sp=Math.sin(you.pitch),still=1-ease(.1,1,Math.hypot(you.vx,you.vz)),down=sink()*.8-up;
   // Standing still and seen from the front, you come up close to the face.
   front+=(still*ease(.1,.85,-Math.cos(you.yaw-person.yaw))-front)*k(3.5);const high=mix(1.52,1.4,front)-(down+up)*.5+up,most=mix(FAR,CLOSE,front),D=[sy*cp,sp,-cy*cp],reach=(y,x=you.x,z=you.z)=>{let l=0;while(l<most&&clear(x-D[0]*(l+.04),y-D[1]*(l+.04),z-D[2]*(l+.04)))l+=.04;return Math.min(l,most);};
   let got=reach(high),drop=DUCK*duck*mix(.6,.95,front);if(hop>0)got=Math.min(got,reach(high-hop));
   if(drop>0){const least=got-.12;if(reach(high-hop-drop)<least){let a=0,b=drop;for(let i=0;i<6;i++){const m=(a+b)/2;if(reach(high-hop-m)<least)b=m;else a=m;}drop=a;}got=Math.min(got,Math.max(least,reach(high-hop-drop)));}
   low=drop<DUCK*duck*.5||low<drop?low+(drop-low)*k(14):drop;const lift=high-low;
   // Walking, it looks ahead: what will be in its way in a moment (the top of a doorway, when you look down) brings it closer bit by bit beforehand, or it would leap at you there.
   let soon=got;if(!snap&&!eyes&&still<1)for(let t=.04;t<=AHEAD;t+=.04){const x=you.x+you.vx*t,z=you.z+you.vz*t;if(!clear(x,high,z))break;soon=Math.min(soon,reach(high,x,z)+GLIDE*Math.max(0,t-.12));}
   far=snap?got:Math.min(got,far+(soon-far)*k(soon<far?18:5));
   const b=ease(0,1,inside),e=[you.x+sy*LOOK[2],LOOK[1]+person.bob*.5-down-DUCK*duck,you.z-cy*LOOK[2]],p=[you.x-D[0]*far,lift-D[1]*far,you.z-D[2]*far];
   cam.x=mix(p[0],e[0],b);cam.y=mix(p[1],e[1],b);cam.z=mix(p[2],e[2],b);cam.yaw=you.yaw;cam.pitch=you.pitch;}};}
