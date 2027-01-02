// Raia puts her phone down, takes the weed pen off the bed, hits it, breathes out, lays it back and picks her phone up again: where her left hand, her fingers, the phone and the pen are at every moment. No drawing here, so node can use it too.
import {ARM,THUMB,PHONE,PEN,HEAD,onPhone,toHead} from './raia-rig.js';
import {SAME,STILL,about,mul,set,pin,after,undo,go,handAt,inHand,POLE} from './raia-arm.js';
const add=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l);},back=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],soft=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// The pen in her hand: this far along her fingers, this far out of the palm, and its middle this far towards her thumb (centimetres). Her hand for a pen with its middle at c, its mouthpiece towards t, her palm facing n.
const ALONG=7.5,OUT=3.4,UP=1.2,grip=(c,t,n)=>{t=unit(t);n=unit(add(n,t,-dot(n,t)));const d=cross(t,n);return handAt(add(add(add(c,d,-ALONG/100),n,-OUT/100),t,-UP/100),d,n);};
// Her fingers round the pen, over it before they close, and flat under the phone. Her thumb turns until its tip lies on the pen.
const CLOSED=[.95,1.05,1.08,1.35,.95,1.0,.63,.05],OVER=[.42,.10,.40,.15,.42,.10,.36,-.25],FLAT=[-.10,-.34,-.10,-.34,-.12,-.36,-.16,-.32],AS=[0,0,0,0,0,0,0,0];
const ROOT=onPhone(THUMB[1]),TIP=onPhone(THUMB[3]),own=p=>[ARM.d,ARM.n,ARM.t].map(v=>dot(add(p,ARM.w,-1),v)*100),[AX,AN]=(()=>{const r=own(ROOT),l=Math.hypot(...add(TIP,ROOT,-1))*100,e=Math.hypot(r[0]-ALONG,r[1]-OUT),k=1.2/e,to=inHand([ALONG+(r[0]-ALONG)*k,OUT+(r[1]-OUT)*k,r[2]-Math.sqrt(Math.max(0,l*l-(e-1.2)**2))]),a=unit(add(TIP,ROOT,-1)),b=unit(add(to,ROOT,-1));return [unit(cross(a,b)),Math.acos(dot(a,b))];})();
// The phone laid on the bed, its screen up; her hand as it puts it there, `high` metres above.
const BED=unit([-.20,1,.29]),REST=[-.42,.4085,.40],flat=(()=>{const y0=[.50,0,.86],y=unit(add(y0,BED,-dot(y0,BED)));return mul(set(cross(y,BED),y,BED),back(set(PHONE.x,PHONE.y,PHONE.n)));})(),LAID=pin(flat,PHONE.c,REST),lay=(high,off=[0,0,0])=>pin(flat,PHONE.c,add(add(REST,BED,high),off)),side=mul(flat,SAME),SIDE=[0,1,2].map(i=>dot(flat.slice(i*3,i*3+3),ARM.t));
// Over the pen on the bed, `high` above it.
const DOWN=unit([-.02,-1,-.20]),pick=high=>grip(add(PEN.c,PEN.n,high),PEN.t,DOWN),G=undo(pick(0));
// At her lips: the pen straight ahead of her, its lower end a little down.
const LIPS=toHead([0,4.45,6.62]),ahead=down=>unit(add(HEAD.F,HEAD.U,-down)),mouth=(far,down,roll,low=0)=>{const o=ahead(down),t=o.map(n=>-n),e=unit(add(HEAD.U,t,-dot(HEAD.U,t))),f=cross(t,e),d=add(e.map(n=>n*Math.cos(roll)),f,Math.sin(roll));return grip(add(add(LIPS,o,PEN.long/2+far),[0,-1,0],low),t,cross(d,t));};
const quat=m=>{const q=[1+m[0]+m[4]+m[8],m[7]-m[5],m[2]-m[6],m[3]-m[1]];if(q[0]<.2){const c=m[0]>m[4]&&m[0]>m[8]?0:m[4]>m[8]?1:2;const r=[[m[7]-m[5],1+m[0]-m[4]-m[8],m[1]+m[3],m[2]+m[6]],[m[2]-m[6],m[1]+m[3],1-m[0]+m[4]-m[8],m[5]+m[7]],[m[3]-m[1],m[2]+m[6],m[5]+m[7],1-m[0]-m[4]+m[8]]][c];return unit4(r);}return unit4(q);},unit4=q=>{const l=Math.hypot(...q);return q.map(n=>n/l);},turnOf=q=>{const [w,x,y,z]=unit4(q);return [1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)];};
// Where her elbow points: as she scrolls, over the bed, at her lips.
const LOW=[.95,-.35,.10],OFF=[1,.25,.45],HIGH=[1,-.25,.3];
// Every key: when, her hand, her fingers, how far her thumb has gone to the pen (below 0: lifted off the phone), her elbow, and whether she stops there.
const KEYS=[[0,STILL,AS,0,POLE,1],[1.1,lay(.030),AS,0,LOW,0],[1.35,lay(.017),AS,-.10,LOW,1],[1.60,lay(.015,SIDE.map(n=>n*.018)),FLAT,-.45,LOW,0],[2.0,lay(.022,SIDE.map(n=>n*.095)),FLAT,-.35,LOW,0],
 [2.45,handAt([-.285,.545,.300],[.06,-.16,1],[-1,-.15,0]),OVER,.1,OFF,0],[3.05,pick(.055),OVER,.35,OFF,0],[3.45,pick(.012),OVER,.45,OFF,1],[3.75,pick(.020),CLOSED,1,OFF,0],[4.25,pick(.11),CLOSED,1,OFF,0],[5.05,mouth(.045,.30,5.0),CLOSED,1,HIGH,0],[5.45,mouth(0,.25,5.0),CLOSED,1,HIGH,1],[7.5,mouth(0,.25,5.0),CLOSED,1,HIGH,1],
 [8.2,mouth(.075,.55,5.0,.065),CLOSED,1,HIGH,1],[10.4,mouth(.078,.60,5.0,.075),CLOSED,1,HIGH,1],[11.3,pick(.07),CLOSED,1,OFF,0],[11.75,pick(.016),CLOSED,1,OFF,1],[12.1,pick(.014),OVER,.45,OFF,0],[12.5,pick(.06),OVER,.35,OFF,0],[13.0,handAt([-.285,.545,.300],[.06,-.16,1],[-1,-.15,0]),OVER,.1,OFF,0],
 [13.5,lay(.022,SIDE.map(n=>n*.095)),FLAT,-.35,LOW,0],[13.95,lay(.015,SIDE.map(n=>n*.018)),FLAT,-.45,LOW,0],[14.25,lay(.017),AS,-.10,LOW,1],[15.4,STILL,AS,0,POLE,1]];
export const LONG=KEYS.at(-1)[0],TAKES=3.62,GIVES=11.9,DRAWS=[5.6,7.4],BREATHES=[8.0,10.3];
const ROWS=(()=>{let was=[1,0,0,0];return KEYS.map(([t,h,c,k,p,stop])=>{let q=quat(h.m);if(q.reduce((s,n,i)=>s+n*was[i],0)<0)q=q.map(n=>-n);was=q;return {t,stop,v:[...go(h,ARM.w),...q,...c,k,...p]};});})();
ROWS.forEach((r,i)=>{const a=ROWS[i-1],b=ROWS[i+1];r.d=r.v.map((n,j)=>{if(r.stop||!a||!b)return 0;const p=(n-a.v[j])/(r.t-a.t),q=(b.v[j]-n)/(b.t-r.t);/* never past a key, or fingers would close too far */return p*q<=0?0:2*p*q/(p+q);});});
// At t seconds into it. draw: how hard she draws in, out: how hard she breathes out, lids: how far they sink, eyes: how much she watches the pen and where that is, light: in the pen's end.
export function hit(t){if(!(t>0&&t<LONG))return null;let i=0;while(ROWS[i+1].t<=t)i++;const a=ROWS[i],b=ROWS[i+1],l=b.t-a.t,x=(t-a.t)/l,x2=x*x,x3=x2*x,v=a.v.map((n,j)=>n*(2*x3-3*x2+1)+a.d[j]*l*(x3-2*x2+x)+b.v[j]*(3*x2-2*x3)+b.d[j]*l*(x3-x2));
 const hand=pin(turnOf(v.slice(3,7)),ARM.w,v.slice(0,3)),c=v.slice(7,15),held=after(hand,G),settle=(k,up)=>({m:k.m,t:k.t.map((n,j)=>n+(up.t[j]-n))});
 // The phone goes with her hand until she lets go, then sinks the last bit as her fingers slip out; the pen is hers between taking and giving.
 const sink=t<8?soft((t-1.70)/.30):1-soft((t-13.48)/.30),from=lay(.017),phone=t<=1.38||t>=14.25?hand:{m:flat,t:LAID.t.map((n,j)=>n+(from.t[j]-n)*(1-sink))};
 const near=t<7?soft((t-TAKES+.10)/.14):1-soft((t-GIVES+.15)/.20),pen=near>=1?held:near<=0?STILL:{m:turnOf(quat(held.m).map((n,j)=>n*near+(j?0:1-near))),t:add(add(PEN.c,add(go(held,PEN.c),PEN.c,-1),near),PEN.c.map((_,r)=>0))};
 if(near>0&&near<1){const to=pen.t;pen.t=pin(pen.m,PEN.c,to).t;}
 const draw=soft((t-DRAWS[0])/.35)*(1-soft((t-DRAWS[1]+.15)/.25)),out=soft((t-BREATHES[0])/.25)*(1-soft((t-BREATHES[1]+1.1)/1.1)),watch=soft((t-1.5)/.5)*(1-soft((t-13.0)/.6));
 return {hand,curl:[0,1,2,3].map(j=>[c[j*2],c[j*2+1]]),thumb:about(AX,AN*v[15]),pole:v.slice(16,19),phone,pen,draw,out,purse:Math.max(soft((t-5.1)/.35)*(1-soft((t-7.45)/.25)),.8*out),lids:.42*soft((t-5.5)/.6)*(1-soft((t-9.2)/.9)),watch,eyes:go(pen,PEN.c)};}
