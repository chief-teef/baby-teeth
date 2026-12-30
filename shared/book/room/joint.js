// Smoking along on the couch: now and then the person takes the joint out of the ashtray, draws on it, breathes out and lays it back. Only when, and where the joint is;
// person.js bends the arm that holds it. Everything here is in the body's own measures: from the ground under the hips, +z ahead, +x to their left.
// Seconds before the first one, and from one to the next: at least, and how much more at most.
const FIRST=[6,4],AGAIN=[14,8];
// From the smoking end to where two fingers hold it, and that spot in the hand: out of its back, down the fingers, towards the thumb.
const HELD=.047,GRIP=[-.006,.098,.0172];
// Between two draws the hand lies on the thigh, the joint up. p: the end you smoke, to: where the other end points, d: where the fingers point.
const HOLD={p:[-.155,.665,.215],to:[-.42,.62,.66],d:[.62,-.1,.6],lean:0};
// What happens, one after the other: where the joint goes, seconds, is it in the hand, how far the arm has left its rest (w), how high the way there curves.
const WAY=[{to:'tray',long:1.5,w:1,up:.09},{to:'tray',long:.28,w:1},{to:'lips',long:1.6,held:1,w:1,up:.05},{to:'lips',long:1.7,held:1,w:1},{to:'hold',long:1.25,held:1,w:1,out:.03},{to:'hold',long:4.2,held:1,w:1},{to:'tray',long:1.35,held:1,w:1,up:.06},{to:'tray',long:.22,held:1,w:1},{to:'hold',long:1.2,w:0,up:.05}],DRAW=3,HOME=8;
// Getting up in the middle of it: straight back to the ashtray.
const BACK=[{to:'tray',long:.72,held:1,w:1,up:.05},{to:'tray',long:.12,held:1,w:1},{to:'hold',long:.5,w:0,up:.03}];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t)),unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l);};
export function createJoint(){let way=WAY,i=-1,t=0,wait=0,since=1e9,was=null,now={...HOLD,w:0};
 const rest=()=>{way=WAY;i=-1;t=0;since=1e9;now={...HOLD,w:0};},go=(list,n)=>{way=list;i=n;t=0;was={...now};};
 return {rest,
  // on: they sit there. may: a good moment to begin (nobody is talking).
  step(dt,on,may){since+=dt;if(!on){if(i<0){wait=FIRST[0]+Math.random()*FIRST[1];return;}}else wait-=dt;
   if(i<0){if(wait>0||!may)return;wait=AGAIN[0]+Math.random()*AGAIN[1];go(WAY,0);}else{t+=dt;while(i>=0&&t>=way[i].long){const left=t-way[i].long;if(way===WAY&&i===DRAW)since=left;if(i+1<way.length){go(way,i+1);t=left;}else rest();}}},
  // They want to get up. free: the joint is out of their hand again.
  leave(){if(i<0||way===BACK)return;if(way[i].held)go(BACK,0);else if(i<HOME)go(BACK,2);},
  get free(){return i<0||!way[i].held;},get busy(){return i>=0;},get held(){return i>=0&&!!way[i].held;},get lean(){return now.lean;},get w(){return now.w;},
  // How it glows, how hard they breathe out, and how far the head goes back with that.
  get ember(){const k=way===WAY&&i===DRAW?ease(t/.35):0;return Math.max(.14,k,.14+.86*(1-ease(since/1.1)));},get exhale(){return ease((since-.42)/.3)*(1-ease((since-1.5)/.9));},get back(){return ease((since-.2)/.5)*(1-ease((since-1.7)/1));},
  // How far the body leans now; asked first, for the head and the shoulder go along.
  sway(){if(i<0)return now.lean=0;const s=way[i],k=s.up||s.out?ease(t/s.long):1;now.lean=mix(was.lean,s.to==='tray'?1:0,k);now.w=mix(was.w,s.w,s.w>was.w?ease(t/s.long*2):k);return now.lean;},
  // at: {tray,lips}, each {p,to,d}. Gives the joint's place now.
  place(at){if(i<0)return now;const s=way[i],goal=s.to==='hold'?HOLD:at[s.to],k=s.up||s.out?ease(t/s.long):1,over=Math.sin(Math.PI*k);now.p=blend(was.p,goal.p,k).map((n,j)=>n+over*(j===1?s.up||0:j===2?s.out||0:0));now.to=unit(blend(unit(was.to),unit(goal.to),k));now.d=unit(blend(unit(was.d),unit(goal.d),k));return now;}};}
// The right hand that holds it: its three directions (out of its back, along the fingers, to the thumb) and where the wrist is.
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const frame=(a,b)=>{const u=unit(a),k=u[0]*b[0]+u[1]*b[1]+u[2]*b[2],v=unit(b.map((n,i)=>n-u[i]*k));return [u,v,cross(u,v)];};
export function hold({p,to,d}){const h=frame(to,d);return {h,w:p.map((n,i)=>n+h[0][i]*(HELD-GRIP[0])-h[1][i]*GRIP[1]-h[2][i]*GRIP[2])};}
// From the wrist back to the end they smoke, along the same three directions.
hold.grip=[GRIP[0]-HELD,GRIP[1],GRIP[2]];
