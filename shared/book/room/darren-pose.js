// How Darren moves and when he talks: only numbers, no drawing (darren.js draws him). One round of the bong is a clock (u, seconds) that reads its curves below;
// talking slows that clock down, lowers the bong to his lap if need be, and turns him to you, so nothing ever jumps. His measures are in darren-rig.js, his lines in darren-lines.js.
import {DARREN,BONES,JOINTS,ARM,UPPER,FORE,THIGH,SHIN,BONG,LIGHTER,REST,MOUTH,JAW,ofHim} from './darren-rig.js';
import {SIT,TALK} from './darren-lines.js';
const rx=a=>[1,0,0,0,Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a)],ry=a=>[Math.cos(a),0,Math.sin(a),0,1,0,-Math.sin(a),0,Math.cos(a)],rz=a=>[Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a),0,0,0,1];
const mul=(a,b)=>a.map((_,i)=>{const r=(i/3|0)*3,c=i%3;return a[r]*b[c]+a[r+1]*b[c+3]+a[r+2]*b[c+6];}),put=(m,p)=>[0,1,2].map(i=>m[i*3]*p[0]+m[i*3+1]*p[1]+m[i*3+2]*p[2]);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{const k=clamp(x);return k*k*(3-2*k);},plus=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k),less=(a,b)=>plus(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>a.map((n,i)=>n+(b[i]-n)*k),lerp=(a,b,k)=>a+(b-a)*k;
const flip=([x,y,z])=>[-x,y,z],angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// The turn that takes one direction and a second one beside it to another such pair.
const frame=(a,b)=>{const u=unit(a),v=unit(plus(b,u,-dot(b,u)));return [u,v,cross(u,v)];},swing=(from,to)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>to[0][i]*from[0][j]+to[1][i]*from[1][j]+to[2][i]*from[2][j]));
// Part of the way from one turn to another.
const quat=m=>{const t=m[0]+m[4]+m[8];if(t>0){const s=Math.sqrt(t+1)*2;return [(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4];}const i=m[0]>m[4]&&m[0]>m[8]?0:m[4]>m[8]?1:2,j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(1+m[i*4]-m[j*4]-m[k*4])*2,q=[0,0,0,0];q[i]=s/4;q[j]=(m[j*3+i]+m[i*3+j])/s;q[k]=(m[k*3+i]+m[i*3+k])/s;q[3]=(m[k*3+j]-m[j*3+k])/s;return q;};
const unquat=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
const part=(A,B,k)=>{if(k<=0)return A;if(k>=1)return B;const a=quat(A),b=quat(B),d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],g=d<0?-1:1,w=Math.acos(Math.min(1,Math.abs(d))),n=Math.sin(w),p=w<1e-4?1-k:Math.sin((1-k)*w)/n,q=w<1e-4?k:Math.sin(k*w)/n;return unquat(a.map((v,i)=>v*p+b[i]*q*g));};
// ---- One round, in seconds ----
// rest, lean in, the left hand has the bong, lifts it out of the way, the right one has the lighter, up; sitting up with both, lips on, lighter at the bowl, lit, out, full, cleared; lean in again, lighter back, its hand off, bong back, hand off; leaning back, breathing out, all out.
export const TIMES={rest:0,lean:3.2,left:4.7,lift:4.9,right:5.4,liftR:5.6,armed:7.25,lips:8.15,bowl:8.65,lit:9.1,out:11.85,full:12.2,clear:12.35,cleared:13.55,lean2:14.05,downR:15.3,offR:15.5,down:15.95,off:16.15,back:17.8,blow:17.55,blown:20.85,long:23.2};
const T=TIMES,LONG=T.long,HZ=60,N=Math.round(LONG*HZ);
// A curve through [second, value], round and round: no overshoot, flat where two neighbours are the same, its corners rubbed off over an eighth of a second.
function curve(keys,rub=.12){const k=[...keys.slice(-2).map(([t,v])=>[t-LONG,v]),...keys,...keys.slice(0,2).map(([t,v])=>[t+LONG,v])],n=k.length,s=k.slice(1).map((b,i)=>(b[1]-k[i][1])/(b[0]-k[i][0])),m=k.map((_,i)=>i&&i<n-1&&s[i-1]*s[i]>0?2*s[i-1]*s[i]/(s[i-1]+s[i]):0);
 let a=Float64Array.from({length:N},(_,j)=>{const t=j/HZ;let i=0;while(k[i+1][0]<=t)i++;const h=k[i+1][0]-k[i][0],x=(t-k[i][0])/h,y=1-x;return k[i][1]*y*y*(1+2*x)+k[i+1][1]*x*x*(3-2*x)+h*(m[i]*x*y*y-m[i+1]*x*x*y);});
 const r=Math.round(rub*HZ/2);for(let n=0;n<2&&r;n++)a=a.map((_,j)=>{let v=0;for(let d=-r;d<=r;d++)v+=a[(j+d+N)%N];return v/(2*r+1);});return a;}
const read=(a,u)=>{const x=u*HZ,i=Math.floor(x),k=x-i;return a[i%N]*(1-k)+a[(i+1)%N]*k;};
// How he sits: hips forward (metres), how far pelvis, chest and head lean forward (radians, each by itself).
const POSE={rest:[.085,-.46,-.41,-.03],in:[.125,.62,.88,.66],up:[.055,-.04,.06,.20],hit:[.055,-.02,.13,.60],pull:[.055,-.06,.0,.47]};
const body=i=>curve([[0,POSE.rest[i]],[T.lean-(i===3?.3:0),POSE.rest[i]],[T.left-(i===3?.35:0),POSE.in[i]],[T.liftR+(i===3?.15:-.05),POSE.in[i]],[T.armed-(i===3?.1:0),POSE.up[i]],[T.lips+(i===3?-.05:.05),POSE.hit[i]],[T.clear-.05,POSE.hit[i]],[T.cleared-.25,POSE.pull[i]],[T.cleared,POSE.pull[i]],[T.lean2,POSE.up[i]],[T.downR-(i===3?.35:.2),POSE.in[i]],[T.off,POSE.in[i]],[T.back+(i===3?.1:0),POSE.rest[i]],[T.blown,POSE.rest[i]]]);
const BODY=[0,1,2,3].map(body),ASIDE=curve([[0,0],[T.lean,0],[lerp(T.lean,T.left,.58),.05],[T.left,.30],[T.liftR,.28],[lerp(T.liftR,T.armed,.6),.06],[T.armed,.03],[T.lean2,.03],[lerp(T.lean2,T.downR,.45),.06],[T.downR,.28],[T.down,.30],[T.off,.28],[lerp(T.off,T.back,.5),.04],[T.back,0]]);
// The bong when it is not at his lips: where its foot is, its tilt towards him, its turn. LAP: where it waits while he talks.
const HOME=ofHim(REST.bong),HOMER=ofHim(REST.lighter),ARMED=[.075,.68,.36],ALOFT=[HOME[0],.535,.80],KNEES=[.145,.655,.60],LAP=[.115,.592,.325],TILT={armed:.44,lips:.66,pull:.74,lap:.10},YAW={armed:-.22,lips:-.34,lap:-.10};
const BONGAT=[0,1,2].map(i=>curve([[0,HOME[i]],[T.lift,HOME[i]],[T.right-.12,ALOFT[i]],[T.right+.1,ALOFT[i]],[lerp(T.right,T.armed,.55),KNEES[i]],[T.armed,ARMED[i]],[T.lean2,ARMED[i]],[lerp(T.lean2,T.downR,.40),KNEES[i]],[T.downR-.1,ALOFT[i]],[T.offR,ALOFT[i]],[T.down-.12,HOME[i]],[T.off,HOME[i]]]));
const turnAt=(a,b,c,k)=>curve([[0,0],[T.lift,0],[T.right,k],[T.armed,a],[T.lips,b],[T.clear,b],[T.cleared-.2,c],[T.cleared+.05,c],[T.lean2+.1,a],[T.offR-.06,k],[T.down-.12,0],[T.off,0]]);
const BONGTILT=turnAt(TILT.armed,TILT.lips,TILT.pull,.32),BONGYAW=turnAt(YAW.armed,YAW.lips,YAW.lips,-.05);
const LIPS=curve([[T.armed-.1,0],[T.lips-.13,1],[T.cleared+.08,1],[T.lean2+.15,0]]);
// The lighter: on the table, in his hand before him, at the bowl.
const LIFTR=curve([[T.liftR,0],[T.armed-.05,1],[T.lean2,1],[T.downR-.12,0]]),BOWL=curve([[T.lips-.35,0],[T.bowl-.1,1],[T.out+.14,1],[T.full+.45,0]]);
// His hands: how far they have come to the thing they take, how far they stay back from it, how open the fingers are.
const near=(on,off,a,b,w=.3)=>curve([[a,0],[on-w,1],[off+w,1],[b,0]]),gap=(on,off)=>curve([[on-.55,1],[on-.13,0],[off+.13,0],[off+.5,1]]),hand=(on,off)=>curve([[on-1.1,.55],[on-.45,1],[on-.2,1],[on+.05,0],[off-.02,0],[off+.25,1],[off+.5,1],[off+1.3,.55]],.06);
const HANDS=[{near:near(T.left,T.off-.05,T.lean+.05,T.back+.05),gap:gap(T.left,T.off-.05),open:hand(T.left,T.off-.05)},{near:near(T.right,T.offR-.05,T.lean+.15,T.back-.1,.48),gap:gap(T.right,T.offR-.05),open:hand(T.right,T.offR-.05)}];
const FILL=curve([[T.lit+.1,0],[T.lit+1.2,.30],[T.full-.1,1],[T.clear,1],[T.cleared-.12,0]]),BUBBLE=curve([[T.lit-.05,0],[T.lit+.35,.7],[T.full,.8],[T.clear+.2,1],[T.cleared-.3,1],[T.cleared-.02,0]]),CLEAR=curve([[T.clear-.05,0],[T.clear+.3,1],[T.cleared-.35,1],[T.cleared,0]]),EMBER=curve([[T.lit,0],[T.lit+.5,.9],[T.out,.85],[T.clear,.45],[T.clear+.45,1],[T.cleared,.7],[T.down,0]]),INHALE=curve([[0,0],[T.lit,0],[T.full,.3],[T.cleared,1],[LONG-.6,1]]);
const lit=u=>u<T.lit-.27||u>T.out+.05?0:u<T.lit-.19?.55:u<T.lit-.06?0:Math.min(1,(u-T.lit+.06)/.09,(T.out+.05-u)/.08);
// ---- His arms ----
const side=(v,s)=>s>0?v:flip(v),MODEL=[1,-1].map(s=>{const S=side(JOINTS.shoulder,s),E=side(ARM.elbow,s),W=side(ARM.wrist,s),F=side(ARM.fist,s),K=side(ARM.knuckle,s),d=side(ARM.d,s),out=side(ARM.out,s);return {s,S,E,W,F,K,d,out};});
const bones=(s,e,w,d,out,side)=>{const n=unit(cross(less(e,s),less(w,e))),h=frame(d,out);return {upper:frame(less(e,s),n),fore:frame(less(w,e),plus(n,h[1],-side)),hand:h};};
for(const a of MODEL)a.rest=bones(a.S,a.E,a.W,a.d,a.out,a.s);
const REACH=(UPPER+FORE)*.992;
function bend(s,w,pole,a,b){const d=less(w,s),l=clamp(Math.hypot(...d),.15,(a+b)*.9995),u=unit(d),x=(l*l+a*a-b*b)/2/l,k=unit(plus(pole,u,-dot(pole,u)));return plus(plus(s,u,x),k,Math.sqrt(Math.max(0,a*a-x*x)));}
// A hand by the thing it holds (the direction up through the fist to the thumb) and where the fingers' knuckles point; and a flat one by its back.
const held=(up,ahead)=>{const y=unit(up),z=unit(plus(ahead,y,-dot(ahead,y))),x=cross(y,z);return [x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]];},LEAN=Math.atan2(-ARM.d[0],ARM.d[2]),flat=(a,d,out)=>swing(frame(a.d,a.out),frame(d,out));
// How the left fist lies round the neck, turned from straight ahead; the lighter's own turn is its fist's.
const ROUND=ry(LEAN-.62),ROUNDR=ry(-LEAN);
const FREE=[{f:[.140,.592,.310],m:flat(MODEL[0],[-.22,-.12,.95],[.12,1,.12]),pole:[.10,-.66,-.75]},{f:[-.555,.678,.225],m:flat(MODEL[1],[-.30,-.12,1],[.22,1,.14]),pole:[-.55,-.65,-.5]}];
const LIGHT={home:{m:held([0,1,0],[.42,0,1])},armed:{f:[-.205,.725,.36],m:held([.42,.86,-.12],[.35,-.05,1])},bowl:{m:held([.84,-.22,-.42],[.55,.55,.60])},lap:{f:[-.150,.628,.285],m:held([.87,.14,-.40],[.42,-.12,.9])}};
const FORLEGS=[1,-1].map(s=>({hip:side(JOINTS.thigh,s),knee:side(JOINTS.knee,s),ankle:side(JOINTS.ankle,s)}));
export const reading=line=>clamp(1.5+line.length*.065,2.4,8);
const TO=ry(DARREN.turn),IN=([x,y,z])=>put(TO,[x,y,z]),room=p=>{const [x,y,z]=IN(p);return [x+DARREN.x,y,z+DARREN.z];},EYES=.55;
// Any number that follows what it is told, softly from the first moment to the last.
const soft=(v=0)=>({v,d:0,a:v}),follow=(q,to,w,dt)=>{const e=Math.exp(-w*dt),x=q.v-q.a,b=q.d+w*x;q.v=q.a+(x+b*dt)*e;q.d=(q.d-w*b*dt)*e;q.a+=(to-q.a)*(1-Math.exp(-w*1.4*dt));return q.v;},snap=(q,to)=>{q.v=q.a=to;q.d=0;};
const any=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
export function createMotion(){const M=new Float32Array(BONES.length*12),mood=new Float32Array(4);
 const q=Object.fromEntries(['rate','up','low','yaw','pitch','chest','eyeX','eyeY','blow','jaw','gazeY','gazeP','wave','speak'].map(k=>[k,soft()]));snap(q.rate,1);
 const s={u:0,t:0,round:0,on:false,words:'',line:-1,say:'',left:0,nod:0,lap:false,lungs:0,haze:0,wink:2,shut:0,still:false,beside:false,you:[.76,1.2,.05]};
 const bong={m:[...TO],p:[...REST.bong],fill:0,bubble:0,ember:0},lighter={m:[...TO],p:[...REST.lighter],on:0},mouth=[0,0,0],aim=[1,0,0],head=[0,0,0],joints={};let exhale=0,clearing=0;
 function bone(i,m,joint,to){const R=mul(TO,m),o=put(m,joint),p=room(less(to,o));for(let j=0;j<3;j++){M[i*12+j*4]=R[j*3];M[i*12+j*4+1]=R[j*3+1];M[i*12+j*4+2]=R[j*3+2];M[i*12+j*4+3]=p[j];}return v=>plus(plus(put(m,v),o,-1),to);}
 function limb(a,s0,f,H,pole,open,first){const w=plus(f,put(H,less(a.W,a.F))),d=less(w,s0),l=Math.hypot(...d);const at=l>REACH?plus(s0,d,REACH/l):w,e=bend(s0,at,pole,UPPER,FORE),now=bones(s0,e,at,put(H,a.d),put(H,a.out),a.s);
  bone(first,swing(a.rest.upper,now.upper),a.S,s0);bone(first+1,swing(a.rest.fore,now.fore),a.E,e);const h=bone(first+2,H,a.W,at);bone(first+3,mul(H,ry(a.s*open*1.05)),a.K,h(a.K));return {s:s0,e,w:at,f:h(a.F),H,fore:now.fore,want:l};}
 function pose(u,still){const c=k=>read(k,u),t=still?0:s.t,low=q.low.v,up=q.up.v,blow=q.blow.v,breath=Math.sin(t*1.45)*.5+Math.sin(t*1.45-.9)*.12,lean=clamp((c(BODY[2])+.05)/.78),lip=c(LIPS)*(1-low),full=clamp(s.lungs);
  const calm=1-lean*.7,mild=i=>lerp(c(BODY[i]),POSE.up[i],low*(1-lean));
  // Hips, chest, head, jaw. He turns to you with a bit of his chest and most of his head; the eyes do the rest.
  const turn=q.chest.v*(1-lean*.75)+c(ASIDE),hips=[Math.sin(t*.23)*.004,JOINTS.hips[1],mild(0)],P=mul(ry(turn*.4),rx(mild(1))),pelvis=bone(1,P,JOINTS.hips,hips);
  const chestAt=pelvis(JOINTS.chest),CH=mul(mul(ry(turn+Math.sin(t*.31)*.012*calm),rx(mild(2)-breath*.012-full*.035*(1-lean)+blow*.05)),rz(Math.sin(t*.27+1)*.010-.02*(1-lean)*(1-up))),chest=bone(2,CH,JOINTS.chest,chestAt);
  const say=(Math.sin(t*3.1)*.5+Math.sin(t*4.7+1)*.5)*q.speak.v,yaw=q.yaw.v*(1-lean*.25)*(1-lip)+turn*.35,tip=c(BODY[3])*(1-up*.75)+q.pitch.v-blow*.17+low*(1-up)*-.12*lip;
  const H=mul(mul(ry(yaw),rx(tip+nodding()*.11-breath*.008+say*.018)),rz(-.045*up+Math.sin(t*.19+2)*.02*(1-lip)+say*.012)),neckAt=chest(JOINTS.neck),hd=bone(3,H,JOINTS.neck,neckAt),jaw=clamp(q.jaw.v+blow*.13+lip*.05,0,.34);bone(4,mul(H,rx(jaw)),JAW,hd(JAW));
  const lips=hd(MOUTH);
  // The bong: on the table or in his hand, at his lips, or on his lap while he talks.
  const by=lerp(c(BONGYAW),YAW.lap,low),tilt=lerp(c(BONGTILT),TILT.lap,low),B=mul(ry(by+yaw*lip),rx(-tilt)),kiss=less(lips,put(B,BONG.lip)),raw=BONGAT.map(c),swell=lip*(1-lip)*.20;
  let at=mix(raw,kiss,c(LIPS));at=plus(mix(at,LAP,low),[0,-swell*.25,swell]);
  // The lighter the same way; its flame at the bowl.
  const lift=c(LIFTR),bw=c(BOWL)*(1-low),arch=4*lift*(1-lift),flick=still?0:Math.exp(-(((u-T.lit+.16)/.055)**2))*.16;let L=part(part(LIGHT.home.m,LIGHT.armed.m,ease(lift*1.25-.15)),LIGHT.lap.m,low);let g=mix(plus(HOMER,LIGHTER.grip),LIGHT.armed.f,lift);g=plus(mix(g,LIGHT.lap.f,low),[-.02,.03,0],arch);
  const LB=mul(LIGHT.bowl.m,rx(Math.sin(t*2.3)*.02)),bowl=plus(plus(at,put(B,BONG.bowl)),[0,.003,0]),gb=plus(bowl,put(LB,less(LIGHTER.grip,LIGHTER.flame)));L=part(L,LB,bw);g=plus(mix(g,gb,bw),[-.07,.02,.05],bw*(1-bw)*2);
  // His hands: free (on his thigh, on the arm of the couch) or round what they hold.
  const wave=q.wave.v,took=[{f:plus(at,put(B,BONG.grip)),m:mul(B,ROUND),back:[.030,.012,-.085],pole:mix(mix([.12,-.9,-.35],[-.02,-.92,-.36],lean),[.20,-.95,-.05],c(LIPS)*(1-low))},{f:g,m:mul(mul(L,rx(.36*(1-lift)*(1-.6*c(HANDS[1].gap)))),ROUNDR),back:[-.035,.018,-.075],pole:mix([-.72,-.55,-.35],[-.80,-.58,-.10],bw)}];
  const arms=MODEL.map((a,i)=>{const h=HANDS[i],k=c(h.near),o=FREE[i],r=took[i],b=c(h.gap),e=ease(k),free=plus(plus(o.f,[0,breath*.003,mild(0)-POSE.rest[0]]),i?[.05*wave,.055*wave+.012*wave*say,.06*wave]:[0,0,0]),bow=k*(1-k)*4;
   const f=plus(mix(free,plus(r.f,put(r.m,r.back),b),k),i?[0,.075,-.02]:[-.025,.085,-.01],bow),m=part(i?mul(o.m,rx(-.18*wave)):o.m,mul(rx((i?.02:.42)*b),r.m),e),out=lean*.032*k;
   return limb(a,plus(chest(a.S),[a.s*-.01*lean*k,.006*breath+.010*full-.008*(1-lean),out]),f,m,unit(mix(o.pole,r.pole,e)),c(h.open)+(i?flick:0),i?9:5);});
  // Feet flat where they are; the legs bend to the hips.
  const legs=FORLEGS.map((l,i)=>{const s0=pelvis(l.hip),k=bend(s0,l.ankle,[i?-.16:.16,.75,.65],THIGH,SHIN),n=[1,0,0];bone(13+i*3,swing(frame(less(l.knee,l.hip),n),frame(less(k,s0),n)),l.hip,s0);bone(14+i*3,swing(frame(less(l.ankle,l.knee),n),frame(less(l.ankle,k),n)),l.knee,k);bone(15+i*3,ry(0),l.ankle,l.ankle);return {hip:s0,knee:k,ankle:l.ankle};});
  bone(0,ry(0),[0,0,0],[0,0,0]);
  // What the others see of it.
  const set=(to,v)=>{for(let i=0;i<v.length;i++)to[i]=v[i];};set(bong.m,mul(TO,B));set(bong.p,room(at));bong.fill=c(FILL);bong.bubble=c(BUBBLE)*clamp(1-low*8);bong.ember=c(EMBER)*(1-.85*low);
  const base=less(g,put(L,LIGHTER.grip));set(lighter.m,mul(TO,L));set(lighter.p,room(base));lighter.on=lit(u)*clamp(1.5-low*50);clearing=c(CLEAR)*clamp(1-low*6);
  set(mouth,room(hd([0,MOUTH[1]-.004*jaw/.1,MOUTH[2]+.012])));/* past his right shoulder and up, never at the one beside him and never over his own face */const out=clamp(yaw,-.7,0)-.62,rise=.34-Math.sin(clamp(tip,-.5,.3))*.9;set(aim,IN(unit([Math.sin(out),rise+.12*up,Math.cos(out)])));set(head,room(plus(hd([0,JOINTS.crown[1],.02]),[0,.10,0])));exhale=clamp(blow+s.haze*clamp(jaw*4)*.35);
  mood[0]=clamp(s.shut+blow*.45+lip*.22+.10+.08*(1-up)*(1-lean));mood[1]=lighter.on*(still?1:.85+.15*Math.sin(t*23)*Math.sin(t*37));mood[2]=clamp(q.eyeX.v,-1,1);mood[3]=clamp(q.eyeY.v,-1,1);
  Object.assign(joints,{hips,P,chestAt,CH,neckAt,H,lips,lip,low,B,at,L,g,base,bowl,arms,legs,flame:plus(base,put(L,LIGHTER.flame)),jaw,bw,yaw,turn,tip});}
 const nodding=()=>s.nod>0?Math.sin((1-s.nod)*Math.PI*2)*Math.sin(s.nod*Math.PI):0;
 function begin(line){s.on=true;s.words='';s.say=line;}
 function stop(){s.on=false;s.words='';s.say='';}
 pose(0,true);
 return {M,mood,bong,lighter,mouth,aim,head,joints,s,q,get exhale(){return exhale;},get clearing(){return clearing;},get words(){return s.words;},stop,
  // One press, one line, round and round. A press while he has not spoken yet does nothing; one while he speaks brings the next line.
  talk(){if(s.on&&!s.words)return;s.line=(s.line+1)%TALK.length;begin(TALK[s.line]);},greet(){if(SIT.length)begin(SIT[Math.floor(any(s.round+s.t)*SIT.length)%SIT.length]);},
  step(dt,you,still,beside){const at=ofHim([you.x,0,you.z]),far=Math.hypot(at[0],at[2]);if(far>14){if(s.on)stop();return;}dt=Math.min(dt,.1);s.t+=dt;s.beside=!!beside;s.nod=Math.max(0,s.nod-dt/.8);
   if(still){s.u=0;s.lap=false;s.lungs=s.haze=s.shut=s.nod=0;for(const k in q)snap(q[k],0);}
   const u=s.u,want=s.on,low=q.low.v,up=q.up.v,lips=read(LIPS,u)*(1-low);
   if(!still){
    // While he talks the clock stands: at rest where he is, with the bong in his hands once it is on his lap. Otherwise he finishes the move he is in.
    const smoking=u>T.armed-.15&&u<T.clear-.25||u>T.cleared+.05&&u<T.lean2-.1,resting=u>T.back-.1||u<T.lean;
    if(want&&smoking)s.lap=true;if(!want&&up<.15)s.lap=false;
    const hold=s.lap||low>.012||resting&&(want||up>.25),pace=want?(u>T.full-.4&&u<T.cleared?1.75:1.4):u>T.lit&&u<T.out?.88+.3*any(s.round*3+1):resting&&u<T.lean||u>T.blown?.8+.5*any(s.round*3+2):1;
    follow(q.rate,hold?0:pace,11,dt);follow(q.low,s.lap?1:0,7,dt);const was=read(INHALE,u);s.u+=dt*Math.max(0,q.rate.v);if(s.u>=LONG){s.u-=LONG;s.round++;}else s.lungs=Math.min(1,s.lungs+Math.max(0,read(INHALE,s.u)-was));
    // The breath: out as he leans back, or sooner and shorter when you want something.
    const early=want&&lips<.3&&s.lungs>.02&&(q.low.v>.5||!smoking),blows=s.lungs>0&&(early||u>T.blow+.15);follow(q.blow,blows?early?.85:1*clamp(.35+s.lungs*1.1):0,early?9:5,dt);if(blows)s.lungs=Math.max(0,s.lungs-dt*q.blow.v*(early?1.45:.36));
    s.haze=blows?1:Math.max(0,s.haze-dt/2.6);follow(q.up,want&&lips<.4&&s.lungs<.12?1:0,8,dt);}
   else snap(q.up,+want);
   // Words, for as long as the DJ's.
   if(s.on){if(!s.words){if(q.up.v>.8&&(still||q.blow.v<.45&&lips<.12)){s.words=s.say;s.left=reading(s.words);if(!s.nod)s.nod=1;}}else if((s.left-=dt)<=0)stop();}
   // Where he looks: at you while he talks, at what he does while he smokes, lazily around while he rests.
   const w=still?+want:q.up.v,to=[at[0],beside?1.17:1.45],yaw=clamp(angle(Math.atan2(at[0],at[2]-.03)),-1.9,1.9),sure=ease(w),slot=Math.floor(s.t/3.1),lazy=!still&&(s.u<T.lean-.5||s.u>T.blown-.2)&&!want,gz=lazy?(any(slot)-.5)*1.05:0,gp=lazy?(any(slot+.5)-.6)*.22:0,turn=clamp(yaw*.3,-.30,.30),face=clamp(yaw,-1.12,1.12),down=clamp(Math.atan2(1.17-to[1],Math.max(.5,far)),-.35,.25);
   const go=(k,v,r)=>still?snap(q[k],v):follow(q[k],v,r,dt);go('gazeY',gz,3);go('gazeP',gp,3);const seen=want&&w<.3?.8*Math.sign(yaw)*clamp(Math.abs(yaw)*2):0;
   go('chest',want&&q.up.a>.02||still&&want?turn:0,6);snapTo(q.yaw,lerp(q.gazeY.v*(1-q.blow.v*.7)-q.blow.v*.46,face,sure));snapTo(q.pitch,lerp(q.gazeP.v,down,sure));go('eyeX',lerp(lazy?clamp(gz*.8,-1,1):seen,clamp((yaw-face)/EYES+Math.sin(s.t*.9)*.06,-1,1),sure),12);go('eyeY',lerp(lazy?gp*-2:read(LIPS,s.u)*-.35,.05,sure),10);
   go('speak',s.words&&!still?1:0,8);go('wave',s.words&&!still&&(s.u<T.lean||s.u>T.back)?.55+.45*Math.sin(s.t*2.1):0,5);
   const open=s.words&&!still&&s.left>.35?clamp(.10+.13*Math.sin(s.t*15.3)*Math.sin(s.t*4.3+1)+.07*Math.sin(s.t*9.1),0,.26):0;go('jaw',open,26);
   // Sleepy lids: a slow blink now and then, sometimes two.
   if(!still){s.wink-=dt;if(s.wink<-.30)s.wink=any(s.t)>.8?.12:1.8+any(s.t*1.7)*3.2;s.shut=s.wink<0?Math.sin(clamp(-s.wink/.30)*Math.PI)**.7:0;}
   pose(s.u,still);}
 };
 function snapTo(k,v){k.v=v;}}
