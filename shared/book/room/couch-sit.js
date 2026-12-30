// Sitting down on the torn couch across from the DJ, and getting up again. Only movement, with the same shape as sit.js; person.js bends the body.
// The seat has two hollows; you sit in the nearer one, facing the DJ. You and the person are one and the same place here: between their hips.
import {EYE} from './shaders.js';
import {COUCH} from './couch-rig.js';
// From the couch's middle towards the DJ: where the ankles stand, where the hips end up. How high the hips are there, how far apart the feet are, and how close you have to be.
const STAND=.645,HIPS=.215,HIGH=.485,WIDE=.09,REACH=.95,FACE=Math.PI/2;
// Metres per second on the way there; seconds to turn round at least, and to go down.
const PACE=1.35,TURN=.85,DOWN=1.05;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
export const SPOTS=[-.36,.37].map(s=>({x:COUCH.x+STAND,z:COUCH.z-s}));
export function createCouchSit(you){let mode='',u=0,seat=-1,from=null,first=0,all=0,long=0,wait=null;
 // The way there is open floor: you can only ask from in front, and the couch keeps you off itself.
 function way(p){from=p;long=Math.hypot(p.x-SPOTS[seat].x,p.z-SPOTS[seat].z);first=Math.max(TURN,long/PACE);all=first+DOWN;}
 function place(){const k=ease(u/first),down=ease((u-first)/DOWN),s=SPOTS[seat];
  if(!down){you.x=mix(from.x,s.x,k);you.z=mix(from.z,s.z,k);const left=long*(1-k);return {facing:left<.55?FACE:Math.atan2(s.x-from.x,from.z-s.z)+(mode==='out'?Math.PI:0),k:0,feet:null};}
  you.x=mix(s.x,COUCH.x+HIPS,down);you.z=s.z;
  // The feet stay where they stand, the hips go back and down onto the seat.
  return {facing:FACE,k:down,high:HIGH,feet:[1,-1].map((w,i)=>({x:s.x+(i?-.02:.012),z:s.z-w*WIDE,lift:0})),sure:ease((u-first)/.25)};}
 function clear(){mode='';seat=-1;u=0;from=wait=null;}
 return {clear,turn:FACE,
  // Corners Otis can go round the couch by.
  nodes:[-1,1].map(s=>({x:COUCH.x+COUCH.deep+.45,z:COUCH.z+s*(COUCH.wide+.4)})),
  get mode(){return mode;},get wait(){return wait;},state:()=>({mode,seat,couch:true}),
  near(){if(mode||you.x<COUCH.x)return -1;let best=-1,least=REACH;SPOTS.forEach((o,i)=>{const d=Math.hypot(you.x-o.x,you.z-o.z);if(d<least){least=d;best=i;}});return best;},
  // Otis waits beside their feet, on the side with more of the couch.
  sit(){const i=this.near();if(i<0)return;seat=i;way({x:you.x,z:you.z});mode='in';u=0;wait={x:COUCH.x+STAND+.22,z:SPOTS[i].z+(i?1:-1)*.62};},
  rise(){if(mode!=='seated')return;way({x:COUCH.x+COUCH.deep+.62,z:SPOTS[seat].z});u=all;mode='out';},
  step(dt,still){const {x,z}=you,was=mode;if(mode==='in'){u=still?all:Math.min(all,u+dt);if(u===all)mode='seated';}else if(mode==='out'){u=still?0:Math.max(0,u-dt);}
   const p=place(),gone=Math.hypot(you.x-x,you.z-z),walks=p.k===0&&dt>0;you.y=EYE;let done=was!==mode?'seated':'';
   if(mode==='out'&&u===0){done='up';clear();}
   return {done,facing:p.facing,way:walks?gone:0,vx:walks?(you.x-x)/dt:0,vz:walks?(you.z-z)/dt:0,sit:p.k?p:null,k:p.k};}};}
