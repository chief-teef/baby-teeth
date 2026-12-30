// What the life-size bunny does by himself: he waves as you come into his room, and hops once around in a circle when you come up to the portal or right up to him.
// Only numbers, no drawing; bunny.js draws them. Each happens once per visit: the wave again after you have been out in the hall, the circle after you have stepped away.
const soft=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export const WAVE={long:3.6,up:.5,down:.6},HOPS={n:8,long:.52,push:.38,high:.34,around:.66,rest:.6};
const CIRCLE=HOPS.n*HOPS.long;
// home: where he stands (x, z, turn, r). enter: the x where his room begins. gate: the portal. at: where he is now, kept up to date in place.
export function createAct({home,enter,gate,at}){let wave=-1,hop=-1,fresh=true,ready=true,wide=1;const flop={x:0,v:0},now={wave:0,swing:0,crouch:0,flop:0,lean:0,kick:0,tuck:0,high:0,turn:home.turn};
 const place=(u,k)=>{const t=home.turn-u*Math.PI*2;return [home.x+k*HOPS.around*(Math.sin(t)-Math.sin(home.turn)),home.z+k*HOPS.around*(Math.cos(home.turn)-Math.cos(t))];};
 const reset=()=>{wave=hop=-1;flop.x=flop.v=0;at.x=home.x;at.z=home.z;Object.assign(now,{wave:0,swing:0,crouch:0,flop:0,lean:0,kick:0,tuck:0,high:0,turn:home.turn});};
 return {now,reset,busy:()=>wave>=0||hop>=0||Math.abs(flop.x)+Math.abs(flop.v)>.002,
  step(dt,you){
   if(you.x<enter-2)fresh=true;else if(fresh&&you.x>enter-.3){fresh=false;if(you.x<enter+3)wave=0;}
   const dx=gate.x-you.x,side=Math.abs(you.z-gate.z),far=Math.hypot(you.x-home.x,you.z-home.z),close=dx>0&&dx<1.9&&side<1.25||far<1.15&&you.x>enter;
   if(hop<0){if(close&&ready){hop=0;ready=false;wide=1;}else if(!close&&(dx>2.6||dx<0||side>1.6)&&far>1.6)ready=true;}
   if(wave>=0){wave+=dt;if(wave>WAVE.long)wave=-1;}
   now.wave=wave<0?0:soft(wave/WAVE.up)*soft((WAVE.long-wave)/WAVE.down);now.swing=wave<0?0:Math.sin((wave-WAVE.up*.6)*11.5)*soft((wave-WAVE.up*.5)/.3);
   let speed=0;now.crouch=now.lean=now.kick=now.high=0;now.tuck=hop<0?0:soft(hop/.2)*soft((CIRCLE+HOPS.rest-hop)/.4);
   if(hop>=0){hop+=dt;if(hop>CIRCLE+HOPS.rest){hop=-1;at.x=home.x;at.z=home.z;now.turn=home.turn;}
    else if(hop>CIRCLE){now.crouch=Math.sin(Math.min(1,(hop-CIRCLE)/.32)*Math.PI)*.8;at.x=home.x;at.z=home.z;now.turn=home.turn;}
    else{const i=Math.floor(hop/HOPS.long),p=hop/HOPS.long-i,a=Math.max(0,(p-HOPS.push)/(1-HOPS.push)),u=Math.min(1,(i+a)/HOPS.n);
     // Like a rabbit: he gathers himself low and forward, pushes off with both back feet, which trail behind him, and swings them forward again to land on.
     now.crouch=a?-.25*Math.sin(Math.PI*a):Math.sin(Math.PI*p/HOPS.push);now.kick=a?.95*Math.sin(Math.PI*Math.min(1,a*1.5))-.4*Math.sin(Math.PI*Math.max(0,a*3-2)):0;now.high=HOPS.high*4*a*(1-a);now.lean=a?.1+.2*a*a+.08*Math.sin(Math.PI*a):(i||p>.19?.1:0)+.28*Math.sin(Math.PI*p/HOPS.push)+(i?.2*(1-p/HOPS.push):0);speed=a?1-2*a:0;
     // Someone in his way: he makes the circle smaller and turns on the spot instead.
     for(const ahead of [0,.06,.12]){const [x,z]=place(Math.min(1,u+ahead),wide);if(Math.hypot(you.x-x,you.z-z)<home.r+.2){wide=Math.max(0,wide-dt*3);break;}}
     [at.x,at.z]=place(u,wide);now.turn=home.turn-u*Math.PI*2;}}
   // His ears and the tails of his hat come after him.
   for(let i=0;i<4;i++){const h=Math.min(.1,dt)/4;flop.v+=((-speed-flop.x)*170-flop.v*9)*h;flop.x+=flop.v*h;}now.flop=flop.x;}};}
