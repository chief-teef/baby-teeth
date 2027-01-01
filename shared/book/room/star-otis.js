// Otis in the star pool with you. He leaps in over the tip of one of the star's arms and sits down in the water there; when you come too near he hops to the next arm, and when you leave he leaps out again.
// Only movement, for otis-way.js. He is never on the tube: every way over it is a leap.
import {POOL,ROOM,isStar,rim} from './star-way.js';
import {soak} from './star-sit.js';
// From the pool's middle: where he sits in an arm, and where he stands outside its tip. Seconds: how long you are in before he comes, a leap, landing. How high he leaps.
const SEAT=.83,BANK=1.92,AFTER=.5,LEAP=.62,LAND=.2,HIGH=.43;
const TAU=Math.PI*2,turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=x=>Math.max(0,Math.min(1,x)),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const at=(i,r)=>({x:POOL.x-r*Math.cos(i*TAU/5),z:POOL.z-r*Math.sin(i*TAU/5)}),SEATS=[0,1,2,3,4].map(i=>at(i,SEAT)),BANKS=[0,1,2,3,4].map(i=>at(i,BANK)),/* corners to go round the pool by */NODES=[0,1,2,3,4].map(i=>at(i+.5,1.78));
// How near p comes to the line from a to b.
const near=(p,a,b)=>{const x=b.x-a.x,z=b.z-a.z,k=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1));return Math.hypot(a.x+x*k-p.x,a.z+z*k-p.z);};
export function createDip({ground,still=()=>false}){let arm=-1,goal=-1,since=0,quiet=0,leap=null;
 // Whether he may be in arm i: beside your knees while you sit, else not where you stand.
 const fine=(i,you,room=.6)=>soak.arm===null?far(you,SEATS[i])>room:[1,4].includes((i-soak.arm+5)%5);
 const pick=(list,cost)=>list.reduce((b,i)=>b<0||cost(i)<cost(b)?i:b,-1),claim=i=>{soak.cat={...SEATS[i],wet:false,splash:soak.cat?.splash||0};};
 // No duck floats where he lands; they drift off as soon as he means to come (claim).
 const free=i=>still()||!(soak.ducks||[]).some(d=>far(d,SEATS[i])<.44);
 const clear=()=>{arm=goal=-1;since=quiet=0;leap=soak.cat=null;};
 function go(s,to,into){const yaw=Math.atan2(to.x-s.x,-(to.z-s.z));leap={from:{x:s.x,z:s.z,y:s.y},to:{...to,y:ground(to.x,to.z)},into,yaw,t:0,crouch:.14+.1*Math.abs(turn(yaw-s.yaw))};arm=goal=-1;quiet=0;}
 const swing=(s,yaw,k)=>{s.yaw=turn(s.yaw+turn(yaw-s.yaw)*k);};
 function fly(dt,s){const {from,to,crouch}=leap,t=leap.t=still()?9:leap.t+dt,k=clamp((t-crouch)/LEAP),after=clamp((t-crouch-LEAP)/LAND);
  /* until he is off the ground the ducks keep clear of where he sits */if(k&&!leap.up){leap.up=true;if(leap.into>=0)claim(leap.into);else soak.cat=null;}
  s.x=from.x+(to.x-from.x)*k;s.z=from.z+(to.z-from.z)*k;s.y=from.y+(to.y-from.y)*k+HIGH*4*k*(1-k);s.air=clamp(Math.min(k,1-k)/.1);s.dip=k?.7*Math.sin(Math.PI*after):.8*Math.sin(Math.PI/2*clamp(t/crouch))*(t<crouch?1:0);s.sit=Math.max(0,s.sit-dt*8);if(still())s.sit=0;swing(s,leap.yaw,still()?1:1-Math.exp(-dt*12));
  if(k===1&&leap.into>=0&&!soak.cat.wet){soak.cat.wet=true;soak.cat.splash++;}
  if(after===1){arm=leap.into;leap=null;s.dip=s.air=0;}}
 return {clear,nodes:NODES,get arm(){return arm;},
  // True: he is in the pool or on his way over its tube, and all about him is settled here. A place: where he has to go first. Null: he does as he always does.
  step(dt,s,you){const sits=soak.arm!==null,wants=sits||isStar(you.x,you.z)&&you.x<ROOM.x0&&rim(you.x,you.z)<(arm<0&&!leap?-.14:.05);since=wants?since+dt:0;
   if(leap){fly(dt,s);return true;}
   if(arm>=0){if(far(s,SEATS[arm])>.3){clear();return null;}
    if(!wants){if(near(you,s,BANKS[arm])>.5)go(s,BANKS[arm],-1);}
    else if(!fine(arm,you,.5)){const to=pick([(arm+1)%5,(arm+4)%5].filter(i=>fine(i,you)&&near(you,s,SEATS[i])>.28),i=>-far(you,SEATS[i]));if(to>=0){if(free(to))go(s,SEATS[to],to);else claim(to);}}
    else if(far(soak.cat,SEATS[arm])>.01){claim(arm);soak.cat.wet=true;}
    if(leap){fly(dt,s);return true;}
    // He sits down facing what is in front of you: the ducks, your knees.
    quiet+=dt;s.speed=0;s.y+=(ground(s.x,s.z)-s.y)*(1-Math.exp(-dt*16));const a=sits?soak.arm*TAU/5:0,p=sits?{x:POOL.x-Math.cos(a)*.35,z:POOL.z-Math.sin(a)*.35}:you;if(quiet<2.5||!sits)swing(s,Math.atan2(p.x-s.x,s.z-p.z),still()?1:1-Math.exp(-dt*2.5));s.sit=still()?1:clamp(s.sit+(quiet>.7?dt*1.8:0));return true;}
   if(!wants||!sits&&since<AFTER||!isStar(s.x,s.z)||s.x>ROOM.x0){if(goal>=0){goal=-1;soak.cat=null;}return null;}
   if(goal<0||!fine(goal,you)){goal=pick([0,1,2,3,4].filter(i=>fine(i,you)&&near(you,SEATS[i],BANKS[i])>.5),i=>far(s,BANKS[i]));if(goal<0){soak.cat=null;return null;}claim(goal);}
   if(still()||far(s,BANKS[goal])<.36&&free(goal)){go(s,SEATS[goal],goal);fly(dt,s);return true;}
   return BANKS[goal];}};}
