// How Otis the cat gets about: down from the desk when you get up, at your side wherever you walk, and back when you sit.
// Only movement, no drawing. He walks where your side has been, so he never needs to look for a way round anything.
const SIDE=.6,GAP=.12,CRUMB=.1,NEAR=.2,FAST=6.4,LEAP=.75,SIT=1.8,WAIT=.75;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// spots(): perch, where he comes over the desk's edge {x,y,z}, floor, where he lands {x,z}, and route, the way from there round the chair [{x,z}].
// ground(x,z): how high the ground is; free(x,z): can he stand there.
export function createWay({spots,ground=()=>0,free=()=>true}){
 const s={x:0,y:0,z:0,yaw:0,speed:0,way:0,air:0,sit:0,thin:0,mode:'desk'};let trail=[],hop=0,long=.5,from=null,to=null,quiet=0,was=null,side=1;
 const leap=(a,b,mode,wait)=>{from=a;to=b;long=.42+.16*Math.hypot(a.x-b.x,a.z-b.z);hop=-wait/long;Object.assign(s,a,{mode,speed:0,yaw:Math.atan2(b.x-a.x,a.z-b.z)});trail=[];};
 const face=(dx,dz,dt)=>{s.yaw=turn(s.yaw+turn(Math.atan2(dx,-dz)-s.yaw)*(1-Math.exp(-dt*9)));};
 // The place at your side; the other side when a wall is there, and right behind you where it is narrow.
 function beside(you){const at=(a,d)=>({x:you.x+Math.sin(you.yaw+a)*d,z:you.z-Math.cos(you.yaw+a)*d}),ok=a=>{const p=at(a,SIDE),q=at(a,SIDE*.5);return free(p.x,p.z)&&free(q.x,q.z)?p:null;};
  let p=ok(side*1.35);if(p)return p;p=ok(-side*1.35);if(p){side=-side;return p;}p=ok(Math.PI);return p||{x:you.x,z:you.z};}
 function join(you){const p=beside(you);Object.assign(s,{...p,y:ground(p.x,p.z),yaw:you.yaw,speed:0,way:0,air:0,sit:0,thin:0,mode:'follow'});trail=[];quiet=0;was={x:you.x,z:you.z};}
 function home(){Object.assign(s,{speed:0,way:0,air:0,sit:0,thin:0,mode:'desk'});trail=[];was=null;}
 return {state:s,join,home,
  up(still=false){const {perch,floor,route}=spots();s.sit=0;side=1;if(still)Object.assign(s,{...floor,y:ground(floor.x,floor.z),air:0,thin:1,mode:'follow'});else{leap({...perch},{...floor,y:ground(floor.x,floor.z)},'down',WAIT);s.thin=0;}trail=route.map(p=>({...p}));was=null;quiet=0;},
  // Sitting down: from beside the desk he jumps back up; from anywhere else he is simply there again.
  back(still=false){const {perch}=spots();if(s.mode==='desk')return;if(still||s.x<perch.x-.1||Math.hypot(s.x-perch.x,s.z-perch.z)>1.8)s.mode='gone';else leap({x:s.x,y:s.y,z:s.z},{...perch},'up',0);},
  // you: {x,z,yaw}, yaw the way you look, so that he stays in the picture.
  step(dt,you){dt=Math.min(.1,dt);s.way=0;if(s.mode==='desk')return s;if(s.mode==='gone'){s.speed=0;s.thin=Math.max(0,s.thin-dt*3);if(!s.thin)home();return s;}
   if(s.mode!=='follow'){hop=Math.min(1,hop+dt/long);if(hop<0)return s;s.thin=s.mode==='up'?clamp((1-hop)*4):clamp(hop*5);const h=hop;s.x=from.x+(to.x-from.x)*h;s.z=from.z+(to.z-from.z)*h;s.y=from.y+(to.y-from.y)*h+.2*4*h*(1-h);s.air=Math.sin(Math.PI*h)**.7;s.sit=Math.max(0,s.sit-dt*6);
    if(hop===1){s.air=0;if(s.mode==='up')home();else{s.mode='follow';s.y=to.y;}}return s;}
   // The hole, the doors and the spiral take you somewhere else at once: he comes along.
   if(was&&Math.hypot(you.x-was.x,you.z-was.z)>LEAP){join(you);return s;}
   s.thin=Math.min(1,s.thin+dt*2.5);const fast=was&&dt?Math.hypot(you.x-was.x,you.z-was.z)/dt:0;was={x:you.x,z:you.z};
   const mine=beside(you),end=trail[trail.length-1]||s;if((fast>.05||trail.length)&&Math.hypot(mine.x-end.x,mine.z-end.z)>CRUMB)trail.push(mine);
   // You looked round: he comes to where you can see him, not through your legs.
   if(!fast&&!trail.length&&quiet>.7&&Math.hypot(mine.x-s.x,mine.z-s.z)>.65){const dx=mine.x-s.x,dz=mine.z-s.z,l=Math.hypot(dx,dz),off=((you.x-s.x)*dz-(you.z-s.z)*dx)/l,k=off>0?-1:1,by={x:you.x-dz/l*.62*-k,z:you.z+dx/l*.62*-k};if(Math.abs(off)<.45&&free(by.x,by.z))trail.push(by);trail.push(mine);}
   // Whatever lies between him and a later place he already stands at is a detour.
   for(let i=trail.length-1;i>0;i--)if(Math.hypot(trail[i].x-s.x,trail[i].z-s.z)<NEAR){trail.splice(0,i);break;}
   let left=0,p=s;for(const c of trail){left+=Math.hypot(c.x-p.x,c.z-p.z);p=c;}
   const over=left-GAP,moving=s.speed>.05,want=over<(moving?.01:.22)?0:clamp(Math.min(fast,2.5+over*3)*.95+over*2.6+.25,0,FAST);
   s.speed+=(want-s.speed)*(1-Math.exp(-dt*(want>s.speed?8:12)));if(!want&&s.speed<.06)s.speed=0;
   let go=s.speed*dt;const x=s.x,z=s.z;while(go>0&&trail.length){const c=trail[0],d=Math.hypot(c.x-s.x,c.z-s.z);if(d<=go){s.x=c.x;s.z=c.z;go-=d;trail.shift();}else{s.x+=(c.x-s.x)/d*go;s.z+=(c.z-s.z)/d*go;go=0;}}
   s.way=Math.hypot(s.x-x,s.z-z);if(s.way>1e-4)face(s.x-x,s.z-z,dt);
   // You never step on him: he makes way.
   {const dx=s.x-you.x,dz=s.z-you.z,d=Math.hypot(dx,dz);if(d<.42){const k=Math.min(.42-d,dt*8)/(d||1),X=s.x+(d?dx:1)*k,Z=s.z+dz*k;if(free(X,Z)){s.x=X;s.z=Z;}}}
   // On stairs his body rises evenly.
   s.y+=(ground(s.x,s.z)-s.y)*(1-Math.exp(-dt*16));
   quiet=s.speed?0:quiet+dt;s.sit=clamp(s.sit+(quiet>SIT?dt*1.8:-dt*5));if(!s.speed&&quiet>.4&&quiet<SIT+.5)face(you.x-Math.sin(you.yaw)*.9-s.x,you.z+Math.cos(you.yaw)*.9-s.z,dt*.35);return s;}};}
