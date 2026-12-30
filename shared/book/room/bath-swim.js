// What moves in the bathtub: the two cats in the water swim slowly round it, one behind the other, and the teeth ride the waves, get pushed aside and drift home again.
// Both start where they are in the author's drawing (CATS, TEETH), and stay there under reduced motion, where time stands still. No drawing in here.
import {BATHZ} from './shaders.js';
import {TUB,CATS,TEETH} from './bath-way.js';
const Z=BATHZ,LAP={x:TUB.x0+3.7,a:2.5,b:1.2},CAT=.40,ROUND=.55,near=(v,a,b)=>Math.max(a,Math.min(b,v)),turnTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// The slow swell of the whole tub: two long waves. [how high, along x, along z, how fast, where it starts]; the water in bath.js leans by the same numbers.
export const SWELL=[[.011,1.3,.8,.9,0],[.009,-.9,1.9,1.25,1]];
// The rings that run out from a swimming cat: how high, how close together, how fast, how soon they die away.
export const WAKE={high:.014,close:9,fast:1.5,fade:1.1};
// Keeps a round thing this wide inside the water, also in its rounded corners. Returns true if it touched the side.
function keep(o,r){const mx=(TUB.in0+TUB.in1)/2,hx=(TUB.in1-TUB.in0)/2-r,hz=TUB.wet-r,k=Math.max(0,ROUND-r),x=o.x-mx,z=o.z-Z;let X=near(x,-hx,hx),Y=near(z,-hz,hz);const u=Math.abs(X)-(hx-k),v=Math.abs(Y)-(hz-k);
 if(u>0&&v>0){const l=Math.hypot(u,v);if(l>k){X=Math.sign(X)*(hx-k+u/l*k);Y=Math.sign(Y)*(hz-k+v/l*k);}}const hit=Math.abs(X-x)+Math.abs(Y-z)>1e-9;o.x=mx+X;o.z=Z+Y;return hit;}
export function createSwim(){
 const cats=['brown','orange'].map((name,i)=>({name,x:CATS[name].x,z:CATS[name].z,turn:CATS[name].turn,spin:0,vx:0,vz:0,lift:0,i})),teeth=TEETH.map((t,i)=>({...t,home:t,i,vx:0,vz:0,spin:0,lift:0,leanX:0,leanZ:0}));
 let last=null,lap=Math.atan2((CATS.brown.z-Z)/LAP.b,(CATS.brown.x-LAP.x)/LAP.a),clock=0,ease=0;
 // How high the water stands at x, z and how it slopes there.
 function wave(x,z,t){let h=0,sx=0,sz=0;for(const [a,kx,kz,w,s] of SWELL){const p=kx*x+kz*z-w*t+s;h+=a*Math.sin(p);sx+=a*kx*Math.cos(p);sz+=a*kz*Math.cos(p);}
  for(const c of cats){const u=x-c.x,v=z-c.z,l=Math.hypot(u,v)+1e-3,p=l*WAKE.close-t*WAKE.fast,q=WAKE.high*Math.exp(-l*WAKE.fade),s=q*WAKE.close*Math.cos(p);if(l<.05)continue;h+=q*Math.sin(p);sx+=s*u/l*.5;sz+=s*v/l*.5;}return [h,sx,sz];}
 function swim(dt){clock+=dt;ease=Math.min(1,ease+dt/3);lap-=dt*.085*ease;
  for(const c of cats){// Each follows a place on the oval, half a round apart, and can only swim the way it faces.
   const g=lap+c.i*Math.PI,wide=1+.10*Math.sin(clock*.11+c.i*2),X=LAP.x+LAP.a*Math.cos(g-.28),Y=Z+LAP.b*wide*Math.sin(g-.28),dx=X-c.x,dz=Y-c.z,far=Math.hypot(dx,dz),off=turnTo(c.turn,Math.atan2(dz,-dx));
   c.spin+=(near(off*.9,-.42,.42)*ease-c.spin)*Math.min(1,dt*1.6);c.turn+=c.spin*dt;
   // A little faster at every stroke of the paws.
   const go=near(far*.30,.05,.30)*ease*(.18+.82*Math.max(0,Math.cos(off)))*(1+.16*Math.sin(clock*2.1+c.i*2)),k=Math.min(1,dt*1.8);c.vx+=(-Math.cos(c.turn)*go-c.vx)*k;c.vz+=(Math.sin(c.turn)*go-c.vz)*k;c.x+=c.vx*dt;c.z+=c.vz*dt;keep(c,CAT);}
  for(const t of teeth){const r=t.wide*.6;let ax=(t.home.x-t.x)*.045,az=(t.home.z-t.z)*.045,twist=.05*Math.sin(clock*.13+t.i*1.9);
   // Lazy currents, then the water each cat drags along and pushes ahead of itself.
   let fx=.030*Math.sin(t.z*1.3+clock*.12+t.i),fz=.030*Math.sin(t.x*1.1-clock*.10+t.i*2);
   for(const c of cats){const u=t.x-c.x,v=t.z-c.z,l=Math.hypot(u,v)+1e-3,e=Math.exp(-l*l*1.6);fx+=c.vx*e*.8;fz+=c.vz*e*.8;const push=Math.max(0,CAT+r+.22-l);ax+=u/l*push*2.4;az+=v/l*push*2.4;twist+=(u*c.vz-v*c.vx)*e*6;}
   ax+=(fx-t.vx)*.9;az+=(fz-t.vz)*.9;t.vx+=ax*dt;t.vz+=az*dt;t.spin+=(twist-t.spin)*Math.min(1,dt*.7);t.turn+=t.spin*dt;t.x+=t.vx*dt;t.z+=t.vz*dt;}
  // Nothing floats through anything: teeth give way to cats and to each other, and stop at the side.
  for(let k=0;k<3;k++){for(const [i,a] of teeth.entries()){for(const c of cats){const u=a.x-c.x,v=a.z-c.z,l=Math.hypot(u,v)+1e-6,d=CAT+a.wide*.6-l;if(d>0){a.x+=u/l*d;a.z+=v/l*d;}}
   for(let j=i+1;j<teeth.length;j++){const b=teeth[j],u=a.x-b.x,v=a.z-b.z,l=Math.hypot(u,v)+1e-6,d=(a.wide+b.wide)*.6+.03-l;if(d>0){const m=d*.5;a.x+=u/l*m;a.z+=v/l*m;b.x-=u/l*m;b.z-=v/l*m;const s=(a.vx-b.vx)*u/l+(a.vz-b.vz)*v/l;if(s<0){a.vx-=u/l*s*.5;a.vz-=v/l*s*.5;b.vx+=u/l*s*.5;b.vz+=v/l*s*.5;}}}
   if(keep(a,a.wide*.6)){a.vx*=.9;a.vz*=.9;}}}}
 return {cats,teeth,wave,
  // t is the room's own clock; the same t twice, or one that stands still, moves nothing. After a time out of sight it goes on from where it was.
  step(t){if(last===null){last=t;}let dt=near(t-last,0,.1);last=t;while(dt>1e-6){const d=Math.min(1/40,dt);swim(d);dt-=d;}
   for(const c of cats)c.lift=wave(c.x,c.z,t)[0]*.8+.006*Math.sin(clock*2.1+c.i*2);for(const o of teeth){const [h,sx,sz]=wave(o.x,o.z,t);o.lift=h;o.leanX=near(-sx*3.4+o.vx*.5,-.3,.3);o.leanZ=near(-sz*3.4+o.vz*.5,-.3,.3);}}};}
