// Sitting down in the middle of the star pool, between the ducks, and getting up again. Only movement, with the same shape as couch-sit.js; person.js bends the body.
// You sit in the very middle (the author's wish) and your legs point into the star's arm you were looking at. You and the person are one and the same place here: between their hips.
import {POOL,ROOM,isStar,rim} from './star-way.js';
import {curve} from './couch-sit.js';
// From the pool's middle towards that arm: where the ankles stand before they go down and where they end up. How high the hips are over the bottom, how far apart the feet are.
const STAND=.45,FEET=.73,HIGH=.115,WIDE=.095,/* how far outside the tube's middle line you can still sit down from */REACH=.5;
// Metres per second on the way there; seconds to turn round at least, to go down, and to stretch the legs.
const PACE=1,TURN=.85,DOWN=1.35,SLIDE=.8;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// A place measured from the middle: towards the arm at angle a, and to the left of that.
const ARM=Math.PI*2/5,at=(a,r,left=0)=>({x:POOL.x-r*Math.cos(a)-left*Math.sin(a),z:POOL.z-r*Math.sin(a)+left*Math.cos(a)});
// Who is in the pool. arm: which of the star's arms your legs go into, from the moment you start to sit, or null; cat: where Otis is or soon will be (star-otis.js); ducks: star.js. now, whoever sits in it, for the ducks: null, or how far down they are (k), the hips, the ankles, and a place for a duck beside either knee (beds).
export const soak={now:null,arm:null,cat:null,ducks:null};
export function createStarSit(you){let mode='',u=0,a=0,on=null,first=0,all=0;
 const facing=()=>Math.atan2(-Math.cos(a),Math.sin(a));
 function place(){const k=clamp(u/first),s=on.long*mix(k,ease(k),.85),down=ease((u-first)/DOWN),out=clamp((u-first-DOWN)/SLIDE),left=on.long-s,F=facing();
  if(!down){const p=on.at(s),ahead=Math.atan2(p.dx,-p.dz)+(mode==='out'?Math.PI:0);you.x=p.x;you.z=p.z;return {facing:ahead+turn(F-ahead)*ease((.66-left)/.52),k:0,feet:null};}
  const hips=at(a,mix(STAND,0,down));you.x=hips.x;you.z=hips.z;
  // The feet stay where they stand while the body goes down; then the legs stretch out under the water, one after the other.
  const feet=[1,-1].map((w,i)=>{const t=ease((out-(i?.3:0))/.7);return {...at(a,mix(STAND+(i?-.02:.012),FEET-(i?.03:0),t),w*WIDE),lift:.03*Math.sin(Math.PI*t),tip:-.75*t};});
  return {facing:F,k:down,high:HIGH,feet,pole:1.3*down,lap:[.105,.2,.27],sure:ease((u-first)/.25)};}
 function clear(){mode='';u=0;on=null;soak.now=soak.arm=null;}
 return {clear,/* where the view turns once: ahead and down over the ducks; from outside, to the front */look:{get yaw(){return facing();},pitch:-.74},watch:{get yaw(){return turn(facing()+Math.PI);},far:.7,low:-.55,high:-.3},
  /* how much lower the head is once they sit; and the ground under you is the pool's */lower:.72,wet:true,
  // Otis comes in too, by himself (star-otis.js).
  nodes:[],wait:null,
  get mode(){return mode;},state:()=>({mode,seat:mode?0:-1,pool:true}),
  near:()=>!mode&&isStar(you.x,you.z)&&you.x<ROOM.x0&&rim(you.x,you.z)<REACH?0:-1,
  sit(){if(this.near()<0)return;a=Math.round(Math.atan2(Math.cos(you.yaw),-Math.sin(you.yaw))/ARM)*ARM;on=curve([{x:you.x,z:you.z},at(a,STAND)]);first=Math.max(TURN,on.long/PACE);all=first+DOWN+SLIDE;mode='in';u=0;soak.arm=(Math.round(a/ARM)+5)%5;},
  rise(){if(mode!=='seated')return;on=curve([at(a,STAND+.12),at(a,STAND)]);first=.45;all=first+DOWN+SLIDE;u=all;mode='out';},
  step(dt,still){const {x,z}=you,was=mode;if(mode==='in'){u=still?all:Math.min(all,u+dt);if(u===all)mode='seated';}else if(mode==='out'){u=still?0:Math.max(0,u-dt);}
   const p=place(),gone=Math.hypot(you.x-x,you.z-z),walks=p.k===0&&dt>0,mid=p.k?k=>(p.feet[0][k]+p.feet[1][k])/2:null;let done=was!==mode?'seated':'';
   soak.now=mid?{k:p.k,hips:{x:you.x,z:you.z},feet:{x:mid('x'),z:mid('z')},beds:[1,-1].map(w=>at(a,.38,w*.39))}:null;
   if(mode==='out'&&u===0){done='up';clear();}
   return {done,facing:p.facing,way:walks?gone:0,vx:walks?(you.x-x)/dt:0,vz:walks?(you.z-z)/dt:0,sit:p.k?p:null,k:p.k};}};}
