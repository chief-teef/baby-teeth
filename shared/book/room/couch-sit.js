// Sitting down on the torn couch beside Darren, and getting up again. Only movement, with the same shape as sit.js; person.js bends the body.
// He has the far end, yours is the nearer; the middle belongs to Bung Bung the cat. You and the person are one and the same place here: between their hips.
import {EYE} from './shaders.js';
import {COUCH} from './couch-rig.js';
import {TABLE,onTable} from './darren-rig.js';
// From the couch's middle towards the DJ: where the ankles stand, where the hips end up. How high the hips are there, how far apart the feet are, and how close you have to be.
const STAND=.645,HIPS=.215,HIGH=.485,WIDE=.09,REACH=1.5,FACE=Math.PI/2;
// Metres per second on the way there; seconds to turn round at least, and to go down.
const PACE=1.2,TURN=.85,DOWN=1.05;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const SPOTS=[-.60,.61].map(s=>({x:COUCH.x+STAND,z:COUCH.z-s}));
const MINE=1,SPOT=SPOTS[MINE];
// A place measured from the couch's middle: out towards the DJ, and along it. OUT: where you come to stand again.
const at=(x,z)=>({x:COUCH.x+x,z:COUCH.z+z}),OUT=at(1.2,-1.04);
// A walk through these points with its corners cut twice, so it bends. long: metres; at(s): the place s metres along it, and the way it goes there.
export function curve(q){for(let n=0;n<2;n++){const o=[q[0]];for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(i)o.push({x:mix(a.x,b.x,.25),z:mix(a.z,b.z,.25)});if(i<q.length-2)o.push({x:mix(a.x,b.x,.75),z:mix(a.z,b.z,.75)});}o.push(q[q.length-1]);q=o;}
 let long=0;q[0].at=0;for(let i=1;i<q.length;i++)q[i].at=long+=Math.hypot(q[i].x-q[i-1].x,q[i].z-q[i-1].z);
 return {long,at(s){let i=1;while(i<q.length-1&&q[i].at<s)i++;const a=q[i-1],b=q[i],k=clamp((s-a.at)/(b.at-a.at||1));return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),dx:b.x-a.x,dz:b.z-a.z};}};}
// Round your end of the flower table and in before the seat, from wherever you are.
const road=p=>{const x=p.x-COUCH.x,z=p.z-COUCH.z;return curve([{...p},...x>1.5&&z>-.98?[...z>-.62?[at(Math.max(2.06,Math.min(x,2.2)),-.68)]:[],at(Math.min(x,1.72),-1.03)]:[],...x<.72&&z<-1.45?[at(.82,-1.4)]:[],...x>1.15?[at(1,-.86)]:[],{...SPOT}]);};
// Is this spot out of the table and the gap behind it? For Otis, who waits outside.
export const outside=(x,z)=>!onTable(x,z,.14)&&!(x>COUCH.x&&x<TABLE.x&&z>COUCH.z-.42&&z<COUCH.z+.95);
export function createCouchSit(you){let mode='',u=0,on=null,first=0,all=0,wait=null;
 function way(p){on=road(p);first=Math.max(TURN,on.long/PACE);all=first+DOWN;}
 function place(){const k=clamp(u/first),s=on.long*mix(k,ease(k),.85),down=ease((u-first)/DOWN),left=on.long-s;
  // On the last steps they turn their back to the couch.
  if(!down){const p=on.at(s),ahead=Math.atan2(p.dx,-p.dz)+(mode==='out'?Math.PI:0);you.x=p.x;you.z=p.z;return {facing:ahead+turn(FACE-ahead)*ease((.66-left)/.52),k:0,feet:null};}
  you.x=mix(SPOT.x,COUCH.x+HIPS,down);you.z=SPOT.z;
  // The feet stay where they stand, the hips go back and down onto the seat.
  return {facing:FACE,k:down,high:HIGH,feet:[1,-1].map((w,i)=>({x:SPOT.x+(i?-.02:.012),z:SPOT.z-w*WIDE,lift:0})),sure:ease((u-first)/.25)};}
 function clear(){mode='';u=0;on=wait=null;}
 // look: where their own eyes turn as they sit down: to him, with Bung Bung between you and the table at the edge. watch: from outside, how far to either side of straight ahead you still see both of them.
 return {clear,look:{yaw:FACE+1.45,pitch:-.38},watch:{yaw:-FACE,far:.8,low:-.45,high:-.12},
  // Corners Otis can go round the couch and the table by.
  nodes:[-1,1].flatMap(s=>[at(COUCH.deep+.45,s*(COUCH.wide+.4)),at(1.55,s*1.12),at(2.3,s*.5)]),
  get mode(){return mode;},get wait(){return wait;},state:()=>({mode,seat:mode?MINE:-1,couch:true}),
  near:()=>!mode&&you.x>COUCH.x+.25&&you.z<COUCH.z-.08&&Math.hypot(you.x-SPOT.x,you.z-SPOT.z)<REACH?MINE:-1,
  // Otis waits before the couch's arm, out of the way they come and go.
  sit(){if(this.near()<0)return;way({x:you.x,z:you.z});mode='in';u=0;wait={x:COUCH.x+COUCH.deep+.42,z:COUCH.z-COUCH.wide-.34};},
  rise(){if(mode!=='seated')return;way(OUT);u=all;mode='out';},
  step(dt,still){const {x,z}=you,was=mode;if(mode==='in'){u=still?all:Math.min(all,u+dt);if(u===all)mode='seated';}else if(mode==='out'){u=still?0:Math.max(0,u-dt);}
   const p=place(),gone=Math.hypot(you.x-x,you.z-z),walks=p.k===0&&dt>0;you.y=EYE;let done=was!==mode?'seated':'';
   if(mode==='out'&&u===0){done='up';clear();}
   return {done,facing:p.facing,way:walks?gone:0,vx:walks?(you.x-x)/dt:0,vz:walks?(you.z-z)/dt:0,sit:p.k?p:null,k:p.k};}};}
