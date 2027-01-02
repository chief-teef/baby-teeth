// Sitting down at the table in the dark room, or at the one behind the car wash, and getting up again: the way round to the chair, the chair that slides back and in, and where the body and the feet are meanwhile.
// Only movement, no drawing; person.js bends the body (sit). You and the person are one and the same place here: between their hips.
import {EYE} from './shaders.js';
import {SET,isDark,taken} from './exit.js';
import {DENSET,isDen} from './car-wash-way.js';
import {createCouchSit,curve} from './couch-sit.js';
import {createStarSit} from './star-sit.js';
const TAU=Math.PI*2,REACH=1.2;
// How far the chair slides out and how far it stays out; where the hips are on the seat and the ankles from there (along the way it faces); how far apart the feet are; where they stand before they sit, from the chair's own place.
const OUT=.36,STAY=.06,HIPS=-.045,SHINS=.375,WIDE=.09,STAND=.15;
// Metres per second on the way there, and seconds to go down and to slide in.
const PACE=1.35,DOWN=.95,SLIDE=.75;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createSit(you,{TABLE,CHAIRS},here){const home=CHAIRS.map(c=>({x:c.x,z:c.z})),polar=(a,r)=>({x:TABLE.x+Math.sin(a)*r,z:TABLE.z+Math.cos(a)*r});let mode='',u=0,seat=-1,side=1,road=null,long=0,first=0,all=0,wait=null;
 const c=()=>CHAIRS[seat],h=()=>home[seat],f=()=>[Math.sin(c().turn),Math.cos(c().turn)];
 const along=(d,s=0)=>{const [x,z]=f(),o=h();return {x:o.x+x*d+z*s,z:o.z+z*d-x*s};};
 const angleOf=p=>Math.atan2(p.x-TABLE.x,p.z-TABLE.z);
 // The way to stand before the chair: round behind the other chairs if need be, in through the gap beside it, and along the table's edge.
 function way(p0){const mine=angleOf(h()),others=home.map(angleOf).filter((_,i)=>i!==seat).map(a=>turn(a-mine));
  const gap=s=>{let best=s*TAU/4;for(const o of others)if(Math.sign(o)===s&&Math.abs(o)<Math.PI*.75)best=o;return best/2;},at=turn(angleOf(p0)-mine),r0=Math.hypot(p0.x-TABLE.x,p0.z-TABLE.z);
  if(!mode)side=Math.abs(at-gap(1))<Math.abs(at-gap(-1))?1:-1;const g=gap(side),p=[p0];let d=g-at;
  if(Math.abs(d)>.35||r0>1.8){const n=Math.max(1,Math.ceil(Math.abs(d)/.2));for(let i=1;i<=n;i++)p.push(polar(mine+at+d*i/n,Math.max(1.5,mix(r0,1.5,Math.min(1,i/n*1.5)))));}
  const inside=r0<1.05&&Math.abs(d)<.35;if(!inside)p.push(polar(mine+g,1.05));for(const k of [.92,.7,.45,.2])p.push(polar(mine+g*k,.81));p.push(along(STAND));
  road=curve(p);long=road.long;first=Math.max(.6,long/PACE);all=first+DOWN+SLIDE;}
 // Everything at one moment of the way down (u in seconds, from the first step to the table).
 function place(){const k=clamp(u/first),s=long*mix(k,ease(k),.6),down=ease((u-first)/DOWN),slid=clamp((u-first-DOWN)/SLIDE),left=long-s,facing=turn(Math.PI-c().turn);
  let out=mix(OUT*ease((1.75-left)/1.0),STAY,ease(slid));{const p=along(-out);c().x=p.x;c().z=p.z;}
  if(!down){const p=road.at(s);you.x=p.x;you.z=p.z;return {facing:left<.6?facing:Math.atan2(p.dx,-p.dz)+(mode==='out'?Math.PI:0),k:0,feet:null};}
  const hips=along(mix(STAND,HIPS-out,down));you.x=hips.x;you.z=hips.z;
  // The feet stay where they stand while the body goes down, then take one small step each as the chair slides in.
  const feet=[1,-1].map((w,i)=>{const t=clamp((slid-(i?.38:.04))/.55),stands=STAND+(i?-.024:.01),sits=HIPS-OUT+SHINS,a=mix(stands,sits,down),p=along(mix(a,HIPS-STAY+SHINS,ease(t)),w*mix(.086,WIDE,down));return {...p,lift:.035*Math.sin(Math.PI*t)};});
  return {facing,k:down,feet,sure:ease((u-first)/.25)};}
 function clear(){mode='';seat=-1;u=0;road=wait=null;taken.chair=taken.out=null;CHAIRS.forEach((o,i)=>Object.assign(o,home[i]));}
 return {clear,nodes:[...Array(12)].map((_,i)=>polar(i*Math.PI/6,1.75)),get mode(){return mode;},get wait(){return wait;},state:()=>({mode,seat,chairs:CHAIRS.map(o=>[o.x,o.z])}),
  // The chair you could sit down on from here.
  near(){if(mode||!here(you.x,you.z))return -1;let best=-1,least=REACH;home.forEach((o,i)=>{const d=Math.hypot(you.x-o.x,you.z-o.z);if(d<least){least=d;best=i;}});return best;},
  sit(){const i=this.near();if(i<0)return;seat=i;taken.chair=CHAIRS[i];taken.out=along(-OUT);way({x:you.x,z:you.z});mode='in';u=0;
   // Otis waits on the side they don't come from.
   const s=along(0,1),far=turn(angleOf(s)-angleOf(h()))*side>0?-1:1;wait=along(-.12,far*.74);},
  // Out the way they came, and a step away from the chairs.
  rise(){if(mode!=='seated')return;way(polar(angleOf(h())+side*.785,1.62));u=all;mode='out';},
  // One step in time. still: at once, for those who asked for less motion. done: 'seated' or 'up' when it just got there.
  step(dt,still){const x=you.x,z=you.z,was=mode;if(mode==='in'){u=still?all:Math.min(all,u+dt);if(u===all)mode='seated';}else if(mode==='out'){u=still?0:Math.max(0,u-dt);}
   const p=place(),way_=Math.hypot(you.x-x,you.z-z);you.y=EYE;let done=was!==mode?'seated':'';const walks=p.k===0&&dt>0;
   if(mode==='out'&&u===0){done='up';clear();}
   return {done,facing:p.facing,way:walks?way_:0,vx:walks?(you.x-x)/dt:0,vz:walks?(you.z-z)/dt:0,sit:p.k?p:null,k:p.k};}};}
// How much lower the head is once they sit.
export const LOWER=.335;
// Every place you can sit down on, as one: the chairs at both tables, the couch and the star pool. Whichever you used last answers. nodes: corners Otis goes round it by.
export function createSeats(you){const table=createSit(you,SET,isDark),den=createSit(you,DENSET,isDen),couch=createCouchSit(you),pool=createStarSit(you);let now=table;
 return {get mode(){return now.mode;},get wait(){return now.wait;},get nodes(){return now.nodes;},get look(){return now.look;},get watch(){return now.watch;},get couch(){return now===couch;},get wet(){return !!now.wet;},get lower(){return now.lower||LOWER;},state:()=>({...table.state(),...now.state()}),near:()=>now.mode?-1:Math.max(table.near(),den.near(),couch.near(),pool.near()),
  sit(){now=couch.near()>=0?couch:pool.near()>=0?pool:den.near()>=0?den:table;now.sit();},rise(){now.rise();},step:(dt,still)=>now.step(dt,still),clear(){table.clear();den.clear();couch.clear();pool.clear();}};}
