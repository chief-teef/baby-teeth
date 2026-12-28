// The desk as a table top: objects have weight, grip and a footprint, push each other, spin, bump the book and settle.
// Positions are object centres in CSS pixels. Purely spatial; prop.js owns pointers and drawing.
const STEP=1/120,REST=9;
export function createWorld({bounds,book,paint}){
 const bodies=new Map(),free=new Set();let frame=0,last=0,credit=0,paused=false;
 const key=(a,b)=>a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;
 // Footprint: discs along the long side. Standing objects only occupy the foot of their picture.
 function shape(b){const w=b.w*.86,h=(b.tall?Math.min(b.h,b.w*.62):b.h)*.88,r=Math.min(w,h)/2,n=Math.max(1,Math.min(5,Math.ceil(Math.max(w,h)/(r*1.5)))),span=Math.max(w,h)-r*2,drop=b.tall?(b.h-h)/2-b.h*.04:0;b.r=r;b.discs=Array.from({length:n},(_,i)=>{const t=n===1?0:(i/(n-1)-.5)*span;return w>h?[t,drop]:[0,t+drop];});b.im=1/b.mass;b.ii=1/(b.mass*(b.w*b.w+b.h*b.h)/10);}
 const spots=b=>{const c=Math.cos(b.a),s=Math.sin(b.a);return b.discs.map(([x,y])=>[b.x+x*c-y*s,b.y+x*s+y*c]);};
 function hit(a,b,nx,ny,depth,px,py){
  const ia=a.held?0:a.im,ib=b?b.held?0:b.im:0,sum=ia+ib;if(!sum)return 0;
  a.x-=nx*depth*ia/sum;a.y-=ny*depth*ia/sum;if(b){b.x+=nx*depth*ib/sum;b.y+=ny*depth*ib/sum;}
  const ra=[px-a.x,py-a.y],rb=b?[px-b.x,py-b.y]:[0,0],ja=a.held?0:a.ii,jb=b&&!b.held?b.ii:0;
  const vx=(b?b.vx-b.va*rb[1]:0)-(a.vx-a.va*ra[1]),vy=(b?b.vy+b.va*rb[0]:0)-(a.vy+a.va*ra[0]),vn=vx*nx+vy*ny;if(vn>0)return 0;
  const ca=ra[0]*ny-ra[1]*nx,cb=rb[0]*ny-rb[1]*nx,j=-(1.28)*vn/(sum+ca*ca*ja+cb*cb*jb);
  if(!a.held){a.vx-=j*nx*ia;a.vy-=j*ny*ia;a.va-=ca*j*ja;a.awake=true;}if(b&&!b.held){b.vx+=j*nx*ib;b.vy+=j*ny*ib;b.va+=cb*j*jb;b.awake=true;}return -vn;
 }
 function pair(a,b){
  let touching=false;const A=spots(a),B=spots(b),reach=a.r+b.r;let best=0,data;
  for(const [ax,ay] of A)for(const [bx,by] of B){const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);if(d<reach&&reach-d>best){best=reach-d;const n=d>.01?[dx/d,dy/d]:[1,0];data=[n[0],n[1],best,ax+n[0]*a.r,ay+n[1]*a.r];touching=true;}}
  const k=key(a,b);if(!touching){free.delete(k);return;}if(free.has(k)||a.held&&a.lifted>.8&&!b.awake&&false)return;hit(a,b,...data);
 }
 // The closed or open book is a thick slab: sliding things stop against its edge, things set down on it stay on it.
 function slab(b){const r=book();if(!r)return;let inside=0;for(const [x,y] of spots(b)){const cx=Math.max(r.x,Math.min(r.x+r.w,x)),cy=Math.max(r.y,Math.min(r.y+r.h,y)),dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d===0){inside++;continue;}if(d<b.r){if(b.onBook)inside++;else hit(b,null,-dx/d,-dy/d,(b.r-d),cx,cy);}}
  if(inside&&!b.awakeOnBook)b.onBook=true;if(!inside)b.onBook=false;}
 function walls(b){const {w,h}=bounds(),mx=b.w*.36,my=b.h*.36;const clip=(p,v,lo,hi)=>{if(b[p]<lo){b[p]=lo;if(b[v]<0)b[v]*=-.34;}else if(b[p]>hi){b[p]=hi;if(b[v]>0)b[v]*=-.34;}};clip('x','vx',Math.min(mx,w/2),Math.max(w-mx,w/2));clip('y','vy',Math.min(my,h/2),Math.max(h-my,h/2));}
 function step(dt){
  for(const b of bodies.values()){
   if(b.held){const s=1-Math.exp(-dt*16);b.lift+=(1-b.lift)*s;const swing=b.spin?Math.max(-.1,Math.min(.1,b.pull*.0001)):Math.max(-.16,Math.min(.16,b.pull*.00016));b.va+=((b.home+swing-b.a)*170-b.va*15)*dt;b.a+=b.va*dt;b.pull*=Math.exp(-dt*9);continue;}
   if(b.lift>0){b.fall+=dt*46;b.lift-=b.fall*dt;if(b.lift<=0){b.lift=0;if(b.fall>1.2){b.fall*=-.32;b.lift=.001;}else b.fall=0;}if(b.lift>0)b.awake=true;}
   if(!b.awake)continue;
   const speed=Math.hypot(b.vx,b.vy);
   if(b.roll){const c=Math.cos(b.a),s=Math.sin(b.a),along=b.vx*c+b.vy*s,side=-b.vx*s+b.vy*c,al=along*Math.exp(-dt*.9)-Math.sign(along)*Math.min(Math.abs(along),40*dt),si=side*Math.exp(-dt*9);b.vx=al*c-si*s;b.vy=al*s+si*c;}
   else{const loss=Math.min(speed,(b.grip*95*bounds().s+speed*b.grip*.42)*dt),k=speed?1-loss/speed:0;b.vx*=k;b.vy*=k;}
   b.va*=Math.exp(-dt*(b.spin?2.6:7));if(!b.spin)b.va+=((b.home-b.a)*120-b.va*5)*dt;
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;
   if(Math.hypot(b.vx,b.vy)<REST&&Math.abs(b.va)<.06&&b.lift===0&&(b.spin||Math.abs(b.a-b.home)<.004)){b.vx=b.vy=b.va=0;if(!b.spin)b.a=b.home;b.awake=false;}
  }
  const list=[...bodies.values()].filter(b=>!b.hidden);
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.awake||b.awake||a.held||b.held)pair(a,b);}
  for(const b of list)if(b.awake&&!b.held){slab(b);walls(b);}
 }
 const busy=()=>[...bodies.values()].some(b=>b.awake||b.held||b.lift>0);
 function tick(now){frame=0;if(paused||document.hidden)return;credit=Math.min(.05,credit+(now-last)/1000);last=now;while(credit>=STEP){step(STEP);credit-=STEP;}for(const b of bodies.values())if(b.awake||b.held||b.lift>0||b.dirty){b.dirty=false;paint(b);}if(busy())frame=requestAnimationFrame(tick);else for(const b of bodies.values())paint(b);}
 function wake(){if(!frame&&!paused){last=performance.now();credit=0;frame=requestAnimationFrame(tick);}}
 // Things laid out touching or stacked stay that way until they part.
 function settleOverlaps(){free.clear();const list=[...bodies.values()].filter(b=>!b.hidden),r=book();for(let i=0;i<list.length;i++){const a=list[i];a.onBook=!!r&&spots(a).some(([x,y])=>x>r.x-a.r&&x<r.x+r.w+a.r&&y>r.y-a.r&&y<r.y+r.h+a.r);for(let j=i+1;j<list.length;j++){const b=list[j];if(spots(a).some(([x,y])=>spots(b).some(([u,v])=>Math.hypot(x-u,y-v)<a.r+b.r)))free.add(key(a,b));}}}
 return {view:{s:1,x:0,y:0},draw:paint,
  // Point an object somewhere on purpose; it keeps that direction.
  aim(b,angle){b.home=angle;if(b.held&&!paused)wake();else{b.a=angle;b.va=0;paint(b);}},
  add(id,data){const b={id,x:0,y:0,a:0,home:0,vx:0,vy:0,va:0,w:10,h:10,lift:0,fall:0,pull:0,held:false,awake:false,hidden:false,...data};bodies.set(id,b);return b;},shape,settleOverlaps,wake,
  grab(b){b.held=true;b.awake=false;b.vx=b.vy=b.fall=0;if(b.spin)b.home=b.a;for(const o of bodies.values())if(o!==b&&!o.hidden&&spots(b).some(([x,y])=>spots(o).some(([u,v])=>Math.hypot(x-u,y-v)<b.r+o.r)))free.add(key(b,o));wake();},
  drop(b,vx=0,vy=0){b.held=false;b.awake=true;b.vx=vx;b.vy=vy;b.fall=0;if(b.spin&&Math.hypot(vx,vy)<60){b.a=b.home;b.va=0;}const r=book();b.onBook=!!r&&b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h;for(const o of bodies.values())if(o!==b&&!o.hidden&&!o.held&&spots(b).some(([x,y])=>spots(o).some(([u,v])=>Math.hypot(x-u,y-v)<(b.r+o.r)*.55)))free.add(key(b,o));wake();},
  shove(x,y,radius,vx,vy){for(const b of bodies.values())if(!b.held&&!b.hidden){const near=Math.min(...spots(b).map(([u,v])=>Math.hypot(u-x,v-y)-b.r));if(near<radius){const k=(1-Math.max(0,near)/radius)/Math.sqrt(b.mass);b.vx+=vx*k;b.vy+=vy*k+(b.y-y)*2*k;b.va+=(b.y-y)*.03*k*(b.spin?1:.3);b.awake=true;}}wake();},
  pause(value){paused=value;if(value){cancelAnimationFrame(frame);frame=0;for(const b of bodies.values()){b.vx=b.vy=b.va=0;b.awake=false;b.lift=0;b.fall=0;if(!b.spin)b.a=b.home;paint(b);}}},
  get moving(){return busy();},bodies,dispose(){cancelAnimationFrame(frame);bodies.clear();}};
}
