// How Otis the cat gets about: he stands at the desk with a paw on it, drops down when you get up, stays at your side wherever you walk, and runs back when you sit.
// Only movement, no drawing. He walks where your side has been, so he never needs to look for a way round anything.
const SIDE=.6,GAP=.12,CRUMB=.1,NEAR=.2,FAST=6.4,LEAP=.75,SIT=1.8;
// Seconds: how long he stays standing at the desk after you get up, dropping to the floor, the run back at most, rising to the desk again. The last two end before you do.
const STAY=1.15,DROP=.6,RUN=1.2,RISE=.58,LONGEST=4.5;
// Jumping with you: how many seconds after you he does what you do, and how far above or below you that may leave him.
const LAG=.13,APART=.5;
// In the hole: how far to your side he falls (along its long way), how high he leaps to get in, and how far above your feet he is on the way down.
const ASIDE=.62,HOP=.38,OVER=.35;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// spots(): spot, where he stands at the desk {x,z,yaw}, route, the way from there round the chair [{x,z}], and nodes, corners he can go round by.
// rear: 0 on all fours, 1 up at the desk with his paw on it. Modes: desk (you sit, nothing is drawn), stand, drop, follow, home, rise, there.
// ground(x,z): how high the ground is; free(x,z,h): can he be there, h above it; keep(x,z,h): the nearest place he can be in the air.
// dodge(x,z): the nearest place clear of what he goes round; perch(x,z,yaw,way): a place on the stepping stones while you walk on them, or null (mermaid-way.js).
// reach(x,z): the nearest place he can get to; around(a,b): the way there round everything, or null where he needs none (both mermaid-way.js).
// dip: takes over while he is in the star pool or leaping in and out of it (star-otis.js).
// even(x,z): the floor there has steps at most, so his body rises evenly also while he jumps; in the bounce house it moves, and he moves with it.
export function createWay({spots,even=()=>false,ground=()=>0,free=()=>true,keep=(x,z)=>[x,z],dodge=(x,z)=>[x,z],perch=()=>null,reach=(x,z)=>({x,z}),around=()=>null,dip=null}){
 const s={x:0,y:0,z:0,yaw:0,speed:0,way:0,air:0,dip:0,sit:0,thin:0,rear:0,mode:'desk'};let waits=false,high=0,past=[],trail=[],time=0,long=1,path=null,quiet=0,was=null,side=1,dive=null,ahead=-1,stuck=0,mark=null;
 const swing=(yaw,k)=>{s.yaw=turn(s.yaw+turn(yaw-s.yaw)*k);};
 // The shortest way from a to b by the corners, clear of everything he can't walk through.
 function road(a,b,nodes){const P=[a,...nodes,b],cost=P.map((_,i)=>i?1e9:0),by=[],done=new Set(),d=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const clear=(p,q)=>{const n=Math.ceil(d(p,q)/.06);for(let i=1;i<n;i++){const c={x:p.x+(q.x-p.x)*i/n,z:p.z+(q.z-p.z)*i/n};if(d(c,a)>.3&&!free(c.x,c.z))return false;}return true;};
  for(;;){let i=-1;P.forEach((_,k)=>{if(!done.has(k)&&cost[k]<1e9&&(i<0||cost[k]<cost[i]))i=k;});if(i<0)return [nodes[0]||a,b];if(i===P.length-1)break;done.add(i);P.forEach((q,k)=>{const c=cost[i]+d(P[i],q);if(!done.has(k)&&c<cost[k]&&clear(P[i],q)){cost[k]=c;by[k]=i;}});}
  const out=[];for(let k=P.length-1;k!==undefined;k=by[k])out.unshift(P[k]);return out;}
 const face=(dx,dz,dt)=>{s.yaw=turn(s.yaw+turn(Math.atan2(dx,-dz)-s.yaw)*(1-Math.exp(-dt*9)));};
 // The place at your side; the other side when a wall is there, and right behind you where it is narrow.
 function beside(you){const stone=perch(you.x,you.z,you.yaw,ahead);if(stone){ahead=stone.way;return {x:stone.x,z:stone.z};}const p=near(you),[x,z]=dodge(p.x,p.z);return reach(x,z);}
 function near(you){const at=(a,d)=>({x:you.x+Math.sin(you.yaw+a)*d,z:you.z-Math.cos(you.yaw+a)*d}),ok=a=>{const p=at(a,SIDE),q=at(a,SIDE*.5);return free(p.x,p.z,high)&&free(q.x,q.z,high)?p:null;};
  let p=ok(side*1.35);if(p)return p;p=ok(-side*1.35);if(p){side=-side;return p;}p=ok(Math.PI);return p||{x:you.x,z:you.z};}
 // How high he is now, given how high you are (hop: above the floor, below 0 while it gives under you).
 function leap(dt,hop){for(const p of past)p[0]+=dt;past.push([0,hop]);while(past.length>1&&past[1][0]>=LAG)past.shift();return Math.max(0,clamp(past[0][1],hop-APART,hop+APART));}
 function join(you){const p=beside(you);Object.assign(s,{...p,y:ground(p.x,p.z),yaw:you.yaw,speed:0,way:0,air:0,dip:0,sit:0,thin:0,rear:0,mode:'follow'});past=[];trail=[];quiet=0;dive=null;was={x:you.x,z:you.z};}
 function home(){dip?.clear();Object.assign(s,{speed:0,way:0,air:0,dip:0,sit:0,thin:0,rear:0,mode:'desk'});trail=[];was=dive=null;}
 // At the desk, his paw on it.
 function there(mode='there'){const {spot}=spots();Object.assign(s,{...spot,y:ground(spot.x,spot.z),speed:0,way:0,air:0,dip:0,sit:0,thin:1,rear:1,mode});trail=[];was=dive=null;time=0;}
 return {state:s,join,home,there,
  up(still=false){there('stand');side=1;quiet=0;if(still)Object.assign(s,{rear:0,mode:'follow'});trail=spots().route.map(p=>({...p}));},
  // Sitting down: he runs back round the desk and rises to it. From very far off he is first seen on the last stretch.
  back(still=false){dip?.clear();s.air=s.dip=high=0;past=[];if(still||s.mode==='desk'){there();return;}if(s.rear){s.mode='rise';time=s.rear*RISE;return;}const {spot,nodes}=spots(),far=Math.hypot(s.x-spot.x,s.z-spot.z);
   if(far>LONGEST*1.6||Math.abs(s.y-ground(spot.x,spot.z))>.5){const n=nodes[1]||nodes[0]||spot;Object.assign(s,{x:n.x,z:n.z,y:ground(n.x,n.z),thin:0});}
   path=road({x:s.x,z:s.z},spot,nodes);let l=0;for(let i=1;i<path.length;i++)l+=path[i].l=Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z);
   while(l>LONGEST){const a=path[0],b=path[1],k=Math.min(1,(l-LONGEST)/b.l);l-=k*b.l;s.thin=0;if(k===1)path.shift();else{path[0]={x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k};b.l*=1-k;break;}}
   path.long=l;path.gone=0;long=clamp(l/2.4,.25,RUN);time=0;trail=[];s.mode='home';},
  // Down the hole with you. f: how far along you are (below.js, fall); feet: how high yours are.
  fall(dt,you,f,feet){dt=Math.min(.1,dt);const soft=k=>{k=clamp(k);return k*k*(3-2*k);},{t,leap:A,drop:B,pit}=f;
   if(!dive){const z=s.z-pit.z;dive={x:s.x,y:s.y,z:s.z,to:{x:pit.x+.1,z:pit.z+(z>.15?1:-1)*ASIDE},off:null};}
   Object.assign(s,{speed:0,way:0,rear:0,mode:'follow',thin:Math.min(1,s.thin+dt*5),sit:Math.max(0,s.sit-dt*8)});trail=[];past=[];quiet=0;was={x:you.x,z:you.z};
   if(t<A+B){const k=soft((t-.08)/(A-.08)),{to}=dive;s.x=dive.x+(to.x-dive.x)*k;s.z=dive.z+(to.z-dive.z)*k;s.y=t<A?dive.y*(1-k)+HOP*Math.sin(Math.PI*k):feet+OVER*soft((t-A)/B*2);
    s.dip=.8*Math.max(0,1-Math.abs(t-.07)/.07);s.air=clamp((t-.08)/.16);high=Math.max(0,s.y);swing(f.face,1-Math.exp(-dt*12));return s;}
   // Out of the cloud he is ahead of you, where you can see him, and comes down at your side.
   const k=soft((t-A-B)/f.glide),h=feet-ground(you.x,you.z),mine=beside(you),ahead={x:Math.sin(you.yaw+side*.5)*1.1,z:-Math.cos(you.yaw+side*.5)*1.1};
   if(!dive.off){dive.off=true;s.yaw=turn(you.yaw);}
   s.x=you.x+ahead.x+(mine.x-you.x-ahead.x)*k;s.z=you.z+ahead.z+(mine.z-you.z-ahead.z)*k;high=h>0?h+OVER*clamp(h/2):0;s.y=ground(s.x,s.z)+high;s.air=clamp(high/.35);s.dip=clamp(-h/.26);return s;},
  // you: {x,z,yaw}, yaw the way you look, so that he stays in the picture.
  // hop: how high you are jumping, where you can (leap).
  // wait: a place {x,z} where he waits for you, while you sit at the table. He goes there round the furniture (nodes), and comes back to you the same way.
  step(dt,you,hop=0,wait=null,nodes=[]){dt=Math.min(.1,dt);s.way=0;dive=null;if(s.mode==='desk')return s;if(s.mode==='there')return s;
   if(s.mode==='stand'){time+=dt;if(time>STAY){s.mode='drop';time=0;}return s;}
   if(s.mode==='drop'){time+=dt;s.rear=clamp(1-time/DROP);if(!s.rear)s.mode='follow';return s;}
   if(s.mode==='rise'){time+=dt;s.speed=0;s.sit=0;s.thin=Math.min(1,s.thin+dt*5);s.rear=clamp(time/RISE);swing(spots().spot.yaw,s.rear===1?1:1-Math.exp(-dt*12));if(s.rear===1)there();return s;}
   if(s.mode==='home'){time=Math.min(1,time+dt/long);s.sit=Math.max(0,s.sit-dt*6);s.thin=Math.min(1,s.thin+dt*5);const at=time*time*(3-2*time)*path.long;let left=at,i=1;while(i<path.length-1&&left>path[i].l)left-=path[i++].l;const a=path[i-1],b=path[i],k=clamp(left/(b.l||1));
    s.x=a.x+(b.x-a.x)*k;s.z=a.z+(b.z-a.z)*k;s.y=ground(s.x,s.z);s.way=at-path.gone;path.gone=at;s.speed=dt?s.way/dt:0;if(path.long-at<.3)swing(spots().spot.yaw,1-Math.exp(-dt*12));else face(b.x-a.x,b.z-a.z,dt*1.5);
    if(time===1){s.mode='rise';time=0;s.speed=0;}return s;}
   // The hole, the doors and the spiral take you somewhere else at once: he comes along.
   if(was&&Math.hypot(you.x-was.x,you.z-was.z)>LEAP){dip?.clear();high=Math.max(0,hop);join(you);if(wait){s.x=wait.x;s.z=wait.z;}s.y+=high;s.air=clamp(high/.35);return s;}
   if(dip){const d=dip.step(dt,s,you);if(d===true){s.thin=Math.min(1,s.thin+dt*2.5);s.speed=0;was={x:you.x,z:you.z};trail=[];past=[];high=quiet=stuck=0;mark=null;return s;}if(d){wait=d;nodes=dip.nodes;}}
   const old=high;high=leap(dt,hop);s.air=clamp(high/.35);s.dip=high?0:clamp(-hop/.6);if(hop)quiet=0;
   s.thin=Math.min(1,s.thin+dt*2.5);const fast=was&&dt?Math.hypot(you.x-was.x,you.z-was.z)/dt:0;was={x:you.x,z:you.z};
   const mine=wait||beside(you),end=trail[trail.length-1]||s;if(!!wait!==waits){waits=!!wait;trail=road({x:s.x,z:s.z},mine,nodes).slice(1).map(p=>({...p}));}
   if(!wait&&(fast>.05||trail.length)&&Math.hypot(mine.x-end.x,mine.z-end.z)>CRUMB)trail.push(mine);
   // You looked round: he comes to where you can see him, not through your legs.
   if(!wait&&!fast&&!trail.length&&(quiet>.7||s.air===1)&&Math.hypot(mine.x-s.x,mine.z-s.z)>.65){const dx=mine.x-s.x,dz=mine.z-s.z,l=Math.hypot(dx,dz),off=((you.x-s.x)*dz-(you.z-s.z)*dx)/l,k=off>0?-1:1,by={x:you.x-dz/l*.62*-k,z:you.z+dx/l*.62*-k};if(Math.abs(off)<.45&&free(by.x,by.z,high))trail.push(by);trail.push(mine);}
   // Whatever lies between him and a later place he already stands at is a detour.
   for(let i=trail.length-1;i>0;i--)if(Math.hypot(trail[i].x-s.x,trail[i].z-s.z)<NEAR){trail.splice(0,i);break;}
   let left=0,p=s;for(const c of trail){left+=Math.hypot(c.x-p.x,c.z-p.z);p=c;}
   const over=left-GAP,moving=s.speed>.05,want=over<(moving?.01:.22)?0:clamp(Math.min(fast,2.5+over*3)*.95+over*2.6+.25,0,FAST);
   s.speed+=(want-s.speed)*(1-Math.exp(-dt*(want>s.speed?8:12)));if(!want&&s.speed<.06)s.speed=0;
   let go=s.speed*dt;const x=s.x,z=s.z,squeeze=trail[0]?.squeeze;while(go>0&&trail.length){const c=trail[0],d=Math.hypot(c.x-s.x,c.z-s.z);if(d<=go){s.x=c.x;s.z=c.z;go-=d;trail.shift();}else{s.x+=(c.x-s.x)/d*go;s.z+=(c.z-s.z)/d*go;go=0;}}
   // Round what is in his way; what he can't get to he lets be.
   if(!squeeze)[s.x,s.z]=dodge(s.x,s.z);stuck=trail.length&&s.speed>.3&&Math.hypot(s.x-x,s.z-z)<s.speed*dt*.3?stuck+dt:0;if(stuck>.25){trail.shift();stuck=0;}
   // Hardly any nearer in most of a second though he tries: he looks for a way round, and may squeeze by the first bit to get to it.
   if(!mark||!trail.length||s.speed<.3)mark={t:0,x:s.x,z:s.z,go:0};else{mark.t+=dt;mark.go+=s.speed*dt;if(mark.t>.6){if(Math.hypot(s.x-mark.x,s.z-mark.z)<mark.go*.4){const path=around(s,mine);if(path){trail=path;trail[0].squeeze=true;stuck=0;}}mark=null;}}
   s.way=Math.hypot(s.x-x,s.z-z);/* setting off he turns gently, not with a jerk */if(s.way>1e-4)face(s.x-x,s.z-z,dt*Math.min(1,.15+s.speed/1.2));
   // You never step on him: he makes way.
   {const dx=s.x-you.x,dz=s.z-you.z,d=Math.hypot(dx,dz);if(d<.42){const k=Math.min(.42-d,dt*8)/(d||1),X=s.x+(d?dx:1)*k,Z=s.z+dz*k;if(free(X,Z,high))[s.x,s.z]=dodge(X,Z);}}
   // On stairs his body rises evenly.
   if(high)[s.x,s.z]=keep(s.x,s.z,high);const base=ground(s.x,s.z);if((hop||high)&&!even(s.x,s.z))s.y=base+high;else if(hop||high||old){const low=s.y-old;s.y=low+(base-low)*(1-Math.exp(-dt*16))+high;}else s.y+=(base-s.y)*(1-Math.exp(-dt*16));
   quiet=s.speed?0:quiet+dt;s.sit=clamp(s.sit+(quiet>SIT?dt*1.8:-dt*5));if(!s.speed&&quiet>.4&&quiet<SIT+.5)face(you.x-Math.sin(you.yaw)*.9-s.x,you.z+Math.cos(you.yaw)*.9-s.z,dt*.35);return s;}};}
