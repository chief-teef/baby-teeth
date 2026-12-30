// How finely the room is drawn: the finest that this device still draws in time, found by itself, for every room apart. Only numbers in here, no drawing
// (tests/room-quality.test.js), except createStopwatch at the end. A quality is {level, glow}; the two are always kept and given back together.
//  Before you get up, seek() finds the quality for ordinary places and plan() works out each room's from what it was measured to cost.
//  While you walk, createQuality().frame() hears of every picture: if too many come late it goes one step coarser, the glow first; after a long calm stretch, with
//  time proven to be left, one step finer again. A step up that went wrong is not tried again before you next get up, so the picture can't waver.
// Fineness (share of the screen's own points), thickness of the grass, and roughly what each costs beside the first, from the best down.
export const LEVELS=[[1,1,1],[.9,.9,.86],[.8,.8,.73],[.71,.7,.62],[.62,.6,.53],[.53,.5,.45],[.45,.4,.38],[.37,.32,.32]];
const LAST=LEVELS.length-1,key=q=>q.level+(q.glow?'+':''),same=(a,b)=>a.level===b.level&&a.glow===b.glow,better=(a,b)=>a.level<b.level||a.level===b.level&&a.glow&&!b.glow,mid=(a,k=.5)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*k))];
const cost=l=>LEVELS[l][2];
// A picture must be ready well within its time, or now and then one comes late and walking stutters.
export const SHARE=.8;
// No graphics chip: everything is painted by the processor, which can't get faster and has nothing to tell the time with.
export const isSoftware=name=>/basic render|swiftshader|llvmpipe|software/i.test(name||'');
// How often a new picture is asked for (ms): with every beat of the screen, or for a device that can't do that even at its coarsest, with every second beat and so on,
// which is steady too. Never slower than 60 a second. pace: one beat of this screen.
export function beats(pace){const p=Math.max(4,pace),out=[p];for(let k=2;k*p<=17.2;k++)out.push(k*p);return out;}
const FAST=8;
// The finest level that costs at most goal. measure(level) tells what one really costs; the table only says where to look next.
export async function seek(measure,goal){let level=0,slow=-1,ms=0;const known={};for(let k=0;k<6;k++){ms=known[level]=await measure(level,goal);const guess=n=>ms*cost(n)/cost(level);
  if(ms<=goal){if(level-1<=slow||guess(level-1)>goal*1.1)break;level--;}else{slow=level;if(level===LAST)break;let n=level+1;while(n<LAST&&guess(n)>goal)n++;level=n;}}
 if(level<=slow&&level<LAST)level=slow+1;return {level,ms:known[level]??known[slow]*cost(level)/cost(slow),fits:level>slow};}
// Tries the beats in turn, the fastest first. Returns the target too: how long a picture may take. More than about 120 a second is only asked for if the picture stays fine.
export async function choose(measure,pace){let found=null;const known={},once=async(n,goal)=>known[n]??=await measure(n,goal);for(const target of beats(pace)){found={target,...await seek(once,target*SHARE)};if(found.fits&&(target>=FAST||found.level<2))return found;}return {...found,target:beats(pace).find(t=>t>=FAST)};}
// Every room's quality, from what each cost at base: {id: ms}. A room is never planned more than two levels finer than the ordinary places, so going through a doorway changes little.
export function plan(costs,base,target){const goal=target*SHARE,out={open:base};for(const [id,ms] of Object.entries(costs)){let level=Math.max(0,base.level-2);while(level<LAST&&ms*cost(level)/cost(base.level)>goal)level++;
  out[id]={level,glow:base.glow&&ms*cost(level)/cost(base.level)<=goal*1.12};}return out;}
const LOOK=30,SETTLE=8,CALM=20,TRIAL=6,ROOM=400,SPARE=.72;
// plans: {id: quality}. target: ms. glowCost: what the glow adds, as a factor. timed: does the chip tell how long it worked? fixed: never finer again (software).
export function createQuality({plans,target,glowCost=1.25,timed=false,fixed=false}){
 let some=[],room='open',next='open',held=0,now={...plans.open},memory={},failed=new Set(),climbed=new Set(),gaps=[],work=[],skip=SETTLE,calm=0,trial=0,bad=0,past=0,idle=0,began=now,stuck=false,from=null;const beat=target;
 const id=q=>room+key(q),fresh=()=>{gaps=[];some=[];work=[];skip=SETTLE;calm=0;},to=q=>{now=q;memory[room]=q;fresh();return true;},of=r=>memory[r]||plans[r]||now;
 const down=(q,far)=>q.glow?{level:q.level,glow:false}:q.level<LAST?{level:Math.min(LAST,q.level+(far?2:1)),glow:false}:null,up=q=>!q.glow?{level:q.level,glow:true}:q.level?{level:q.level-1,glow:true}:null;
 // Late pictures count, not the average: a single hitch says nothing about the next picture. steady: a few late ones all the time, over ten looks.
 function judge(){const m=mid(gaps),late=gaps.filter(g=>g>target*1.35).length,steady=(some=[...some.slice(-9),late]).reduce((a,b)=>a+b)>=12,slow=m>target*1.25||late>3||steady,very=m>target*1.6||late>LOOK/2,mean=(gaps.reduce((a,b)=>a+b)-Math.max(...gaps))/(gaps.length-1);gaps=[];
  if(!slow){bad=past=idle=0;began=now;calm++;if(trial&&!--trial&&some.reduce((a,b)=>a+b)>3)return back();return finer();}
  calm=0;if(target<FAST){while(target<FAST)target+=beat;return false;}if(trial)return back();
  if(stuck)return false;
  // When two steps bring nothing, the picture isn't what is slow, and it goes back to how it was, unless the chip itself says it is at its limit.
  if(past){idle=mean>past*.94&&!(work.length>3&&mid(work)>target*.85)?idle+1:0;if(idle>1){stuck=true;past=idle=bad=0;return !same(now,began)&&to(began);}}
  if(++bad<2&&!very)return false;const q=down(now,very);if(!q){stuck=true;return false;}
  if(climbed.has(id(now)))failed.add(id(now));past=mean;bad=0;return to(q);}
 // A step up on trial must bring no late pictures of its own.
 const back=()=>{trial=0;failed.add(id(now));return to(from);};
 function finer(){if(fixed||trial||stuck)return false;const q=up(now);if(!q||calm<CALM||failed.has(id(q)))return false;
  // Its dearest moments count, for the next view may be one of them. Up to what the room is known to manage no proof is needed.
  const more=q.level===now.level?glowCost:cost(q.level)/cost(now.level),proven=!better(q,of(room))||(timed?work.length>=12&&mid(work,.9)*more<=target*SPARE:calm>=CALM*2&&!better(q,plans[room]||plans.open));if(!proven)return false;
  from=now;climbed.add(id(q));trial=TRIAL;return to(q);}
 return {get now(){return now;},get room(){return room;},
  // The chip is asked for its time only if that can change something: there is something finer to go to, or pictures come late.
  get curious(){if(fixed||!timed||stuck)return false;const q=up(now);return !!(bad||past||q&&!failed.has(id(q)));},
  // One picture: gap, the time since the last one; ms, how long the chip worked, if known; place, the room you are in; far: you were carried there. True if the quality has changed.
  // A room counts once you have been in it for a moment, so standing in a doorway changes nothing. Through a doorway the picture never turns finer at once, only after
  // a calm stretch in there (finer), or walking back and forth would change its sharpness every time. What a room needs coarser it gets right away.
  frame(gap,ms,place,far=false){if(place!==next){next=place;held=0;}else held+=Math.min(gap,100);
   if(next!==room&&(far||held>ROOM)){room=next;const its=of(room),q=!far&&better(its,now)?now:its,other=!same(q,now);trial=bad=past=idle=0;stuck=false;fresh();now=began=q;return other;}
   if(gap>250){gaps=[];return false;}if(skip>0){skip--;return false;}gaps.push(gap);if(ms!=null){work.push(ms);if(work.length>90)work.shift();}return gaps.length<LOOK?false:judge();},
  // You get up again: every room may try one step finer than it ended with, up to what was planned.
  visit(){failed.clear();climbed.clear();stuck=false;trial=bad=past=idle=0;for(const r in memory){const q=up(memory[r]);if(q&&!better(q,plans[r]||plans.open))memory[r]=q;}room=next='open';held=0;now=began=of(room);fresh();return now;},
  // Set by hand, for tests.
  force(q){now=began={...now,...q};memory[room]=now;fresh();},plans,get target(){return target;}};}
// Asks the graphics chip how long it worked on a picture, now and then. The answer comes a few pictures later; read() gives it, or null.
export function createStopwatch(gl){const T=gl.getExtension('EXT_disjoint_timer_query_webgl2'),free=[],asked=[];let on=null,n=0;
 return {works:!!T,start(want){if(!T||!want||n++%4||asked.length>3)return;on=free.pop()||gl.createQuery();gl.beginQuery(T.TIME_ELAPSED_EXT,on);},stop(){if(!on)return;gl.endQuery(T.TIME_ELAPSED_EXT);asked.push(on);on=null;},
  read(){const q=asked[0];if(!q||!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return null;asked.shift();free.push(q);const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;return gl.getParameter(T.GPU_DISJOINT_EXT)?null:ms;}};}
