// Where the picture is taken from once you are up: from behind the person, or through their eyes (V, or the button on touch screens).
// It never leaves the rooms: with something in the way it comes closer, and the person fades before you could look inside them.
import {DESK,CHAIR} from './shaders.js';
import {open} from './castle.js';
import {LOOK,DUCK} from './person.js';
const FAR=2.7,CLOSE=1.7;
const mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// you: where you stand and look. cam: filled in here. depth(): how deep the desk is. sink(): how far the floor gives under you.
export function createFollow({you,cam,person,depth,sink}){let eyes=false,inside=0,far=FAR,front=0,met=false;
 const clear=(x,y,z)=>open(x,y,z)&&!(Math.abs(x-DESK.x)<DESK.w/2+.14&&Math.abs(z-DESK.z)<depth()/2+.14&&y<DESK.h+.5)&&!(Math.hypot(x-DESK.x-CHAIR.x,z-DESK.z-depth()/2-CHAIR.out)<CHAIR.r+.12&&y<CHAIR.h+.14);
 return {get eyes(){return eyes;},toggle(){eyes=!eyes;},behind(){eyes=false;},get far(){return far;},
  // How much of the person shows, and whether their own head would be in the way.
  thin(up=0,duck=0){return inside>=1?1:ease(.6,.95,Math.hypot(cam.x-you.x,cam.z-you.z,Math.max(0,cam.y-1.7-up+DUCK*duck)));},get within(){return inside>=1;},
  // What the person does about where you look: they turn the way they walk, watch what you watch, and look back at you from the front.
  wish(){const fast=Math.hypot(you.vx,you.vz),rel=angle(you.yaw-person.yaw);if(eyes)return {facing:you.yaw,look:0,nod:0};
   met=Math.abs(rel)>(met?1.5:1.85);return {facing:fast>.4?Math.atan2(you.vx,-you.vz):null,look:met?-angle(rel+Math.PI):-rel,nod:met?you.pitch*.7:-you.pitch*.5};},
  // Stays where it is and turns to watch them go: into the hole, but not all the way down, or through the door.
  watch(dt,up){const dx=you.x-cam.x,dz=you.z-cam.z,k=1-Math.exp(-dt*7);cam.yaw+=angle(Math.atan2(dx,-dz)-cam.yaw)*k;cam.pitch+=(Math.atan2(Math.max(up,-1.1)+1.15-cam.y,Math.max(.4,Math.hypot(dx,dz)))-cam.pitch)*k;},
  // duck: 0 to 1, how far they crouch. Their eyes come all the way down; from behind the view comes down a little less, from the front it stays on the face.
  place(dt,snap=false,up=0,duck=0){const k=r=>snap?1:1-Math.exp(-dt*r),want=eyes?1:0;inside=snap?want:eyes?Math.min(1,inside+dt/.35):Math.max(0,inside-dt/.35);
   const sy=Math.sin(you.yaw),cy=Math.cos(you.yaw),cp=Math.cos(you.pitch),sp=Math.sin(you.pitch),still=1-ease(.1,1,Math.hypot(you.vx,you.vz)),down=sink()*.8-up;
   // Standing still and seen from the front, you come up close to the face.
   front+=(still*ease(.1,.85,-Math.cos(you.yaw-person.yaw))-front)*k(3.5);const lift=mix(1.52,1.4,front)-(down+up)*.5+up-DUCK*duck*mix(.6,.95,front),most=mix(FAR,CLOSE,front),D=[sy*cp,sp,-cy*cp];let got=0;
   while(got<most&&clear(you.x-D[0]*(got+.04),lift-D[1]*(got+.04),you.z-D[2]*(got+.04)))got+=.04;got=Math.min(got,most);far=got<far||snap?got:far+(got-far)*k(5);
   const b=ease(0,1,inside),e=[you.x+sy*LOOK[2],LOOK[1]+person.bob*.5-down-DUCK*duck,you.z-cy*LOOK[2]],p=[you.x-D[0]*far,lift-D[1]*far,you.z-D[2]*far];
   cam.x=mix(p[0],e[0],b);cam.y=mix(p[1],e[1],b);cam.z=mix(p[2],e[2],b);cam.yaw=you.yaw;cam.pitch=you.pitch;}};}
