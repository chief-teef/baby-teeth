// Models the DJ of the endless room and his table, after the author's drawing of him. Writes shared/book/room/dj.bin and dj.webp (its paint is
// dj-paint.mjs). Run: node scripts/room/dj.mjs [log]. He is sculpted in his pose, right hand on the deck, facing +z with +x to his left, in metres;
// `turned` then sets him in the room. Bones (three to an arm, legs and shoes on `feet`) carry everything he does in shared/book/room/dj.js. Measures: dj-rig.js. Tools: sculpt.mjs.
import './dj-paint.mjs';
import {V,T,solids,part,tell,solid,sweep,bead,curve,coarser,order,write,hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,atan2,clamp,mix,step,add,sub,dot,cross,unit,lerp,A,noise,smin,smax,ball,egg,cone,stack} from './sculpt.mjs';
import {BONES,KIND,ART,TABLE,DECK,WHEELS,WHEEL,SHOULDER,ELBOW,WRIST,HANDL,SHOULDERR,ELBOWR,WRISTR,HANDR,LEG,turned} from '../../shared/book/room/dj-rig.js';
const OUT=new URL('../../shared/book/room/',import.meta.url);
const bone=n=>BONES.indexOf(n),two=(a,b,t)=>[[bone(a),1-t],[bone(b),t],[0,0],[0,0]],only=n=>()=>two(n,n,0);
const inArt=(name,u,v)=>{const [a,b,c,d]=ART[name];return [mix(a,c,clamp(u))*6,mix(b,d,clamp(v))*6];};
const crease=t=>(1-abs(sin(t)))**2.6;

// ---- The head, in centimetres from the chin.
const HEAD=[0,1.586,.014],CM=.0117,H=p=>[(p[0]-HEAD[0])/CM,(p[1]-HEAD[1])/CM,(p[2]-HEAD[2])/CM],W=p=>[HEAD[0]+p[0]*CM,HEAD[1]+p[1]*CM,HEAD[2]+p[2]*CM];
const skull=q=>egg(q,[0,14.4,-.9],[7.35,8.2,8.8]);
// A round, soft face: one smooth curve from the temples over the cheeks to a small round chin, no corner at the jaw.
function face(q){const m=[abs(q[0]),q[1],q[2]];let d=skull(q);d=smin(d,egg(q,[0,9.2,1.2],[7.15,8.3,7.0]),2.8);d=smin(d,egg(q,[0,6.5,1.9],[7.0,6.1,6.2]),3.0);d=smin(d,egg(q,[0,2.3,4.0],[3.8,1.9,2.8]),3.0);
 d=smin(d,egg(m,[3.3,7.6,4.6],[2.7,2.5,2.9]),2.8);d=smin(d,egg(m,[2.9,13.3,6.0],[3.0,1.0,1.4]),2.4);
 // Eyes: a shallow hollow, the ball in it, and a soft upper lid.
 d=smax(d,-egg(m,[3.35,10.95,9.3],[2.3,1.25,2.6]),.9);d=smin(d,egg(m,[3.35,10.9,5.95],[1.95,1.3,1.6]),.35);d=smin(d,egg(m,[3.35,12.2,6.4],[2.3,.6,1.25]),.7);
 // A short soft nose with a round tip and round wings.
 let n=cone(q,[0,11.4,7.2],[0,9.0,8.4],.6,.8);n=smin(n,ball(q,[0,8.5,8.6],.98),1.0);n=smin(n,egg(m,[1.12,8.2,7.9],[.74,.64,.85]),.7);n=smax(n,-egg(m,[.56,7.6,8.4],[.33,.25,.45]),.25);d=smin(d,n,1.1);
 let l=smin(egg(m,[.62,5.4,7.5],[.98,.4,.78]),egg(m,[1.4,5.15,7.1],[1.05,.36,.75]),.5);l=smin(l,egg(q,[0,4.4,7.4],[1.35,.54,.85]),.22);l=smin(l,egg(m,[1.0,4.45,7.2],[1.0,.48,.75]),.4);d=smin(d,l,.6);return smax(d,-egg(q,[0,4.88,8.9],[1.2,.1,.8]),.18);}
const neck=p=>smin(cone(p,[0,1.5,-.024],[0,1.70,-.008],.066,.062),stack([[1.44,.12,.066],[1.5,.10,.064],[1.54,.074,.063],[1.58,.063,.06]])(p),.025);
// His left ear, under the cup until he lifts it: a round shell with a hollow in it.
const ear=q=>{const e=[q[0]-7.35-.12*(-.6-q[2]),q[1]-10.3,q[2]+.7];let d=egg(e,[0,.25,0],[.85,2.75,1.75]);d=smax(d,-egg(e,[.95,.2,.25],[.75,1.75,.95]),.3);return smin(d,egg(e,[.1,-2.1,.35],[.55,.85,.75]),.4);};
const headSkin=p=>{const q=H(p);return smin(smin(face(q),ear(q),.5)*CM,neck(p),.014);};
const paintAt=p=>{const q=H(p);return inArt('face',q[0]/16+.5,1-q[1]/20);};

// ---- Clothes and body.
const cloth=(p,s=1)=>{const w=noise(p[0]*7,p[1]*5,p[2]*7);return .0035*s*noise(p[0]*13+w,p[1]*9,p[2]*13)+.002*s*noise(p[0]*31,p[1]*23+w*2,p[2]*31);};
const TORSO=stack([[.965,.214,.160,-.002],[.99,.218,.163,0],[1.08,.211,.160,.008],[1.18,.212,.163,.015],[1.3,.221,.165,.017],[1.385,.226,.150,.007],[1.445,.214,.126,-.004],[1.489,.182,.106,-.011],[1.517,.142,.091,-.013],[1.538,.106,.081,-.014],[1.552,.082,.071,-.014]]);
// His right hand lies on the near rim of the wheel at his right (dj-rig.js).
const ARMS={R:{s:SHOULDERR,e:ELBOWR,w:WRISTR,d:unit(HANDR.d),out:HANDR.out},L:{s:SHOULDER,e:ELBOW,w:WRIST,d:unit(HANDL.d),out:HANDL.out}};
for(const a of Object.values(ARMS)){a.out=unit(sub(a.out,a.d.map(n=>n*dot(a.out,a.d))));a.t=cross(a.out,a.d);if(a===ARMS.L)a.t=a.t.map(n=>-n);}
// How far along the arm a point lies: 0 at the shoulder, 1 at the wrist and beyond.
const along=(p,a)=>{const l1=hypot(...sub(a.e,a.s)),l2=hypot(...sub(a.w,a.e)),u=unit(sub(a.e,a.s)),v=unit(sub(a.w,a.e)),x=dot(sub(p,a.s),u),y=dot(sub(p,a.e),v);return clamp((y>0?l1+min(y,l2):min(x,l1))/(l1+l2));};
const SLEEVE=.235;
const sleeve=(p,a)=>{const u=unit(sub(a.e,a.s)),x=dot(sub(p,a.s),u),end=add(a.s,u,SLEEVE+.03);let d=cone(p,add(a.s,[-a.s[0]*.12,-.036,0]),end,.060,.078);d+=.0035*crease(x*34+1.6*noise(p[0]*11,p[1]*11,p[2]*11)+p[2]*14)*step(.02,.12,x)-.002-(.006+.006*sin(atan2(p[2]-a.s[2],p[1]-a.s[1])*3+x*8))*step(.09,SLEEVE,x);return smax(d,x-SLEEVE,.008);};
const armpit=p=>exp(-((abs(p[0])-.23)**2+(p[1]-1.33)**2)/.006);
// Soft cloth: it hangs from the shoulders in a few loose, uneven folds that open towards the hem, which dips and swings a little.
const shirt=p=>{const y=p[1],a=atan2(p[0],p[2]),w=noise(p[0]*4,y*2.2,p[2]*4),hang=1-step(1.02,1.40,y);let d=TORSO([p[0]-.007*hang*sin(y*9),y+.012*sin(a+.6)*(1-step(.97,1.12,y)),p[2]]);
 d+=hang*(.0075*sin(a*5+2.6*w+y*3)+.0045*sin(a*9-y*6+3*w))-.010*hang*exp(-(((y-1.05-.02*sin(a*2))/.05)**2));
 // A soft pull from the shoulder of the working arm down across the chest.
 d+=.004*sin((p[0]*.75+y)*34+2.4*w)*step(.03,.1,p[2])*step(1.08,1.2,y)*(1-step(1.34,1.42,y));
 for(const k of ['L','R'])d=smin(d,sleeve(p,ARMS[k]),.045);return d+.004*crease((y+abs(p[0])*1.4)*30+1.5*noise(p[0]*10,y*10,p[2]*10))*armpit(p)+cloth(p,.8);};
const collar=p=>{const y=1.532+.010*step(.05,-.07,p[2])-.034*step(-.03,.09,p[2]),q=hypot(p[0]/.092,(p[2]+.014)/.084),r=hypot(p[0],p[2]+.014)*(1-1/max(q,.2));return hypot(r,(p[1]-y)*.62)-.006;};
// Wide sweatpants, pooling over the shoes.
const legAt=y=>{const t=clamp(y/LEG.top);return [mix(LEG.x0,LEG.x1,t),mix(LEG.z0,LEG.z1,t)];};
const LEGS=[[.038,.112,.119],[.055,.120,.127],[.12,.125,.132],[.2,.115,.123],[.35,.110,.119],[.5,.108,.118],[.65,.111,.124],[.8,.116,.138],[.9,.112,.145],[1.0,.095,.13]],legStack=stack(LEGS),HIPS=stack([[.82,.12,.11,-.01],[.88,.182,.141,-.01],[.96,.190,.145,-.004],[1.04,.178,.137,0]]);
const leg=(p,s)=>{const y=p[1],[cx,cz]=legAt(y),x=p[0]*s-cx,z=p[2]-cz,a=atan2(x,z);let d=legStack([x,y,z]);
 d+=.013*crease(y*38+1.1*sin(a*2+s)+1.6*noise(p[0]*9,y*9,p[2]*9))*step(.045,.09,y)*(1-step(.2,.34,y))+.009*crease(y*21+a*.9+1.6*noise(p[0]*7,y*6,p[2]*7))*step(.3,.5,y)*(1-step(.7,.82,y))+.004*sin(a*6+2*noise(p[0]*6,y*3,p[2]*6));return d-.003;};
const pants=p=>smin(smin(leg(p,1),leg(p,-1),.02),HIPS(p),.04)+cloth(p,.9);
// Chunky low shoes, toes turned out a little.
const FOOT=.148,foot=p=>{const s=p[0]>0?1:-1,x=p[0]*s-FOOT,z=p[2]-.0,a=.16,c=cos(a),n=sin(a);return [x*c-z*n,p[1],x*n+z*c];};
const plan=(x,z,grow=0)=>{const t=clamp((z+.105)/.33),w=mix(.041,.0545,step(.15,.7,t))-.005*sin(t*PI)*(1-t),k=clamp((z+.062)/.232);return hypot(x-.006*sin(t*PI),z-mix(-.062,.170,k))-w-grow;};
const upper=p=>{const q=foot(p),y=q[1],z=q[2];let d=smax(max(plan(q[0],z,-.004),.034-y),y-mix(.125,.083,step(.03,.17,z))+.022*step(.17,.225,z),.05);d+=.0022*crease(z*34+abs(q[0])*18)*step(.06,.1,z)*(1-step(.14,.17,z));return d+.0008*noise(p[0]*60,y*60,z*60);};
const shoeSole=p=>{const q=foot(p),y=q[1],z=q[2],wave=.0045*sin(z*52+y*40);return max(smax(plan(q[0],z,.008+wave*step(.008,.02,y)-.004*exp(-(((y-.024)/.004)**2))),y-.044-.01*step(.17,.22,z)-.012*(1-step(-.09,-.03,z)),.012),.001+.014*step(.17,.24,z)-y);};
// ---- Hands: the same as the person's, larger. In the hand's own frame: x out from its back, y down the fingers, z towards the thumb.
const SIZE=1.2,FINGERS=open=>{const l=[[.024,.074,.0076,.070],[.008,.079,.008,.079],[-.008,.077,.0077,.074],[-.0235,.071,.0068,.058]].map(([z,y,r,l],i)=>{const a=[.002,y,z*1.05],c0=open?.10+.03*i:.32+.09*i,k=open?2.0:2.4,b=add(a,[-sin(c0)*l*.46,cos(c0)*l*.46,z*(open?.22:.06)]),c=add(b,[-sin(c0*k)*l*.32,cos(c0*k)*l*.32,z*(open?.12:0)]),e=add(c,[-sin(c0*k*1.3)*l*.24,cos(c0*k*1.3)*l*.24,0]);return {pts:[a,b,c,e],r};});l.push({pts:open?[[-.004,.024,.024],[-.012,.046,.048],[-.018,.066,.060],[-.020,.084,.066]]:[[-.006,.026,.024],[-.018,.05,.041],[-.024,.072,.047],[-.028,.09,.046]],r:.0094});return l;};
const HAND={R:FINGERS(true),L:FINGERS(false)};
const palm=(q,F)=>{let d=smin(cone(q,[0,-.05,0],[0,.02,0],.0225,.0235),egg(q,[-.001,.05,0],[.0155,.039,.036]),.02);for(const {pts:[a,b,c,e],r} of F)d=smin(d,min(cone(q,a,b,r*1.08,r),cone(q,b,c,r,r*.92),cone(q,c,e,r*.92,r*.8)),.006);return d;};
const armSkin=(p,k)=>{const a=ARMS[k],r=sub(p,a.w),q=[dot(r,a.out),dot(r,a.d),dot(r,a.t)].map(n=>n/SIZE);let d=smin(cone(p,add(a.s,[-a.s[0]*.12,-.036,0]),a.e,.044,.047),cone(p,a.e,a.w,.048,.030),.03);d=smin(d,egg(p,lerp(a.e,a.w,.28),[.050,.052,.050]),.03);return smin(d,palm(q,HAND[k])*SIZE,.018);};

// Each arm bends at the shoulder, the elbow and the wrist: the left one lifts to his headphones, the right one leaves the deck when he turns round.
const armBones=(p,k)=>{const u=along(p,ARMS[k]);return u<.34?two('chest','arm'+k,step(.0,.27,u)):u<.76?two('arm'+k,'fore'+k,step(.45,.63,u)):two('fore'+k,'hand'+k,step(k==='R'?.77:.84,1,u));};
const shirtBones=p=>{const k=p[0]>0?'L':'R',a=ARMS[k],u=along(p,a),o=step(.2,.26,abs(p[0]))*step(1.05,1.2,p[1]),own=step(-.012,.03,TORSO(p)-sleeve(p,a));if(o>0&&own>0&&u>0)return two('chest','arm'+k,step(.0,.27,u)*o*own);return two('hips','chest',step(.94,1.22,p[1]));};
const legBones=p=>two('feet','hips',step(.1,.92,p[1]));
const CUPS=[0,0];
part('head',()=>{
 solid(headSkin,[[-.13,1.46,-.13],[.13,1.875,.16]],.0046,{keep:p=>p[1]>1.485&&(H(p)[1]<15||p[2]>-.03),kind:KIND.face,bones:p=>two('chest','head',step(1.538,1.622,p[1]+(p[2]+.01)*.3)),uv:paintAt});
 // Headphones: soft pink cushions, white cups, and a white band lined with pink.
 const on=only('head'),pill=(q,c,h,ry,rz,r)=>{const x=abs(q[0]-c[0])-h+r,k=hypot((q[1]-c[1])/ry,(q[2]-c[2])/rz),d=(k-1)*min(ry,rz)+r;return hypot(max(x,0),max(d,0))+min(max(x,d),0)-r;};
 for(const s of [-1,1]){const on=only(s>0?'cupL':'head');if(s>0)CUPS[0]=solids.length;const box=(a,b)=>{const m=W([s*a,4.5,-6]),n=W([s*b,16.6,5.2]);return [m.map((v,i)=>min(v,n[i])),m.map((v,i)=>max(v,n[i]))];};
  solid(p=>pill(H(p),[s*7.3,10.4,-.5],1.2,4.7,4.0,1.1)*CM,box(5.4,9.2),.0048,{kind:KIND.pink,bones:on});
  solid(p=>{const q=H(p);return smin(pill(q,[s*8.75,10.5,-.5],.95,4.95,4.25,.55),pill(q,[s*9.55,10.6,-.5],.75,3.7,3.1,.45),.5)*CM;},box(7.2,11.2),.0048,{kind:KIND.white,bones:on});if(s>0)CUPS[1]=solids.length;}
 const band=p=>two('head','cupL',step(1,8.4,H(p)[0])),arc=(rx,top,from)=>Array.from({length:33},(_,i)=>{const a=mix(-1,1,i/32)*(PI/2+from),x=sin(a)*rx,y=12.2+cos(a)*(top-12.2);return {q:[x,y,-.6-.02*(y-12)],out:unit([sin(a),cos(a),0])};});
 sweep(arc(9.25,24.9,.12).map(({q,out},i)=>({p:W(q),out,w:CM*(1.55+.35*sin(i/32*PI)),t:CM*.55})),10,{kind:KIND.white,bones:band,shape:g=>1/max(abs(cos(g))**5+abs(sin(g))**5,1e-3)**.2*.93});
 sweep(arc(8.6,24.05,-.45).map(({q,out},i)=>({p:W(q),out,w:CM*(1.35+.3*sin(i/32*PI))*min(1,.2+sin(i/32*PI)*3),t:CM*.55})),10,{kind:KIND.pink,bones:band});
});
part('hair',()=>{const on=only('head'),lineAt=a=>a<1.05?mix(17.6,16.4,step(.45,1.0,a)):a<1.5?mix(16.4,9.8,step(1.05,1.32,a)):mix(9.8,4.6,step(1.7,2.5,a));
 const cap=p=>{const q=H(p),a=atan2(abs(q[0]),q[2]);let d=skull(q)-.75-.35*step(17,22,q[1])-.45*noise(q[0]*.9,q[1]*.9,q[2]*.9)-.3*noise(q[0]*2.1,q[1]*1.4,q[2]*2.1);d=smin(d,egg(q,[0,8,-3.6],[6.6,5,5.2])-.25,1.5);return smax(d,lineAt(a)+(a<1?.55*noise(q[0]*1.3,3,1)+.3*noise(q[0]*3.1,8,2):0)-q[1],.6)*CM;};
 solid(cap,[W([-9.4,3.6,-11.5]),W([9.4,24.6,9.8])],.0056,{kind:KIND.hair,bones:on,uv:p=>{const q=H(p);return [atan2(q[0],q[2]),q[1]/12];}});
 // Short tufts, brushed up and to one side, so the outline is as ragged as in the drawing.
 const top=(x,z)=>{let y=25;while(y>8&&skull([x,y,z])>.7)y-=.05;return [x,y,z];};
 for(let i=0;i<120;i++){const a=i*2.39996,r=sqrt((i+.5)/120)*7.1,x=cos(a)*r*.93,z=sin(a)*r*1.05-.4;if(abs(z+.6)<1.9&&r<9)continue;const o=top(x,z);if(o[1]<16.5)continue;const n=unit([x/56,(o[1]-14.4)/67,(z+.9)/79]),l=A(1.5,2.7)*(z>4?1.05:.9),lean=unit([.75+A(-.4,.4),.25,z>2?.75:A(-.5,.2)]),m=add(add(o,n,l*.5),lean,l*.28),e=add(add(o,n,l*.62),lean,l*.95),c=curve([add(o,n,-.7),m,e],5);sweep(c.map((q,j)=>({p:W(q),out:n,w:CM*max(.03,A(.5,.8)*(1-j/5)**.75),t:CM*max(.03,.42*(1-j/5)**.75)})),5,{kind:KIND.hair,bones:on,uv:(u,v)=>[x+u,1.5+v*.2]});}
});
part('body',()=>{tell('head');
 solid(shirt,[[-.5,.88,-.24],[.5,1.585,.26]],.0115,{kind:KIND.shirt,bones:shirtBones,uv:p=>[atan2(p[0],p[2])*.2,p[1]]});
 solid(collar,[[-.13,1.46,-.13],[.13,1.6,.13]],.006,{kind:KIND.shirt,bones:only('chest'),uv:p=>[atan2(p[0],p[2])*.09+4,p[1]]});
 solid(pants,[[-.34,.02,-.22],[.34,1.06,.22]],.0115,{keep:p=>p[1]<1.03,kind:KIND.pants,bones:legBones});
 solid(upper,[[-.29,.02,-.13],[.29,.15,.26]],.0075,{kind:KIND.shoe,bones:only('feet'),uv:p=>{const q=foot(p);return [q[2],q[1]];}});
 solid(shoeSole,[[-.29,-.004,-.14],[.29,.075,.27]],.0072,{kind:KIND.sole,bones:only('feet'),uv:p=>{const q=foot(p);return [q[2],q[1]];}});
 for(const k of ['R','L']){const a=ARMS[k],e=add(a.w,a.d,.2),lo=[0,1,2].map(i=>min(a.s[i],a.e[i],a.w[i],e[i])-.075),hi=[0,1,2].map(i=>max(a.s[i],a.e[i],a.w[i],e[i])+.075),u=unit(sub(a.e,a.s));solid(p=>armSkin(p,k),[lo,hi],.0054,{keep:p=>dot(sub(p,a.s),u)>SLEEVE-.03,kind:KIND.skin,bones:p=>armBones(p,k)});}
 // The small square label on his chest, laid onto the cloth.
 {const N=5,base=V.length,mid=[.112,1.345],h=.024;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,x=mid[0]+(u-.5)*2*h,y=mid[1]-(v-.5)*2*h;let z=.3;while(z>0&&shirt([x,y,z])>.0035)z-=.0006;V.push({p:[x,y,z],n:unit([.42,.05,1]),b:shirtBones([x,y,z]),uv:inArt('label',u,v),kind:KIND.art,hang:0,shade:1});}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=base+j*(N+1)+i,b=a+N+1;T.push([a,b,a+1],[a+1,b,b+1]);}}
});
// How open each point is, felt along its own direction among all the soft shapes; then he is turned to his place.
{tell('hands');const far=(p,lo,hi)=>hypot(...[0,1,2].map(i=>max(lo[i]-p[i],p[i]-hi[i],0))),all=(p,bare)=>{let d=1;for(let i=0;i<solids.length;i++){if(bare&&i>=CUPS[0]&&i<CUPS[1])continue;const [f,lo,hi]=solids[i];const o=far(p,lo,hi);if(o<d)d=min(d,o>.05?o:f(p));}return d;};
 for(const v of V){let o=0;/* the skin and hair under the cup he lifts */const bare=v.p[1]>1.62&&(v.kind===KIND.face||v.kind===KIND.hair);for(const [h,k] of [[.008,.9],[.02,.8],[.045,.6],[.09,.4]])o+=k*max(0,h-all(add(v.p,v.n,h),bare))/h;v.ao=clamp(1-o*.42,v.kind===KIND.shirt||v.kind===KIND.pants?.3:.16,1);v.p=turned(v.p);v.n=turned(v.n);}tell('shade');}

// ---- The table and the deck, already in their place.
const flatFace=(q,n,kind,b,uv=[[0,0],[0,0],[0,0],[0,0]],shade=1,ao=1)=>{const base=V.length;q.forEach((p,i)=>V.push({p,n,b:b(),uv:uv[i],kind,hang:0,ao,shade}));const f=dot(cross(sub(q[1],q[0]),sub(q[2],q[0])),n)>0;T.push(f?[base,base+1,base+2]:[base,base+2,base+1],f?[base,base+2,base+3]:[base,base+3,base+2]);};
const box=([a,b,c],[d,e,f],kind,bn=only('still'),o={})=>{const s=o.shade||1,g=o.ao||[1,1];flatFace([[a,e,c],[a,e,f],[d,e,f],[d,e,c]],[0,1,0],kind,bn,o.top,s,g[0]);if(o.under)flatFace([[a,b,c],[a,b,f],[d,b,f],[d,b,c]],[0,-1,0],kind,bn,undefined,s,.4);flatFace([[a,b,c],[a,b,f],[a,e,f],[a,e,c]],[-1,0,0],o.frontKind??kind,bn,o.front,s,g[1]);flatFace([[d,b,c],[d,b,f],[d,e,f],[d,e,c]],[1,0,0],kind,bn,undefined,s,.6);flatFace([[a,b,c],[d,b,c],[d,e,c],[a,e,c]],[0,0,-1],kind,bn,undefined,s,g[1]);flatFace([[a,b,f],[d,b,f],[d,e,f],[a,e,f]],[0,0,1],kind,bn,undefined,s,g[1]);};
// Rings around an upright axis: [radius, height] from the outside in; each band keeps its own flat light.
const lathe=(c,rows,n,kind,bn,uv,shade=1)=>{for(let i=0;i<rows.length-1;i++){const [r,y]=rows[i],[q,z]=rows[i+1],l=hypot(z-y,r-q)||1,base=V.length;for(let k=0;k<=n;k++){const g=k/n*PI*2,x=sin(g),w=cos(g),m=[x*(z-y)/l,(r-q)/l,w*(z-y)/l];for(const [a,h] of [[r,y],[q,z]])V.push({p:[c[0]+x*a,c[1]+h,c[2]+w*a],n:m,b:bn(),uv:uv?uv(x*a,w*a):[0,0],kind,hang:0,ao:1,shade});}for(let k=0;k<n;k++){const a=base+k*2;T.push([a,a+2,a+1],[a+1,a+2,a+3]);}}};
const onDeck=(u,v)=>[mix(DECK.x1,DECK.x0,v),DECK.h,mix(DECK.z0,DECK.z1,u)];
part('table',()=>{const B=KIND.black,t=TABLE;
 box([t.x0,t.h-.032,t.z0],[t.x1,t.h,t.z1],B,undefined,{under:true,shade:.8});for(const x of [t.x0+.03,t.x1-.07])for(const z of [t.z0+.04,t.z1-.08])box([x,0,z],[x+.04,t.h-.03,z+.04],B,undefined,{shade:.7});box([t.x1-.06,.2,t.z0+.06],[t.x1-.04,.24,t.z1-.06],B,undefined,{shade:.7});
 const d=DECK,q=(n,u,v)=>inArt(n,u,v);box([d.x0,t.h+.006,d.z0],[d.x1,d.h,d.z1],KIND.black,undefined,{shade:1});
 {const e=.0008;flatFace([[d.x1,d.h+e,d.z0],[d.x1,d.h+e,d.z1],[d.x0,d.h+e,d.z1],[d.x0,d.h+e,d.z0]],[0,1,0],KIND.art,only('still'),[q('top',0,0),q('top',1,0),q('top',1,1),q('top',0,1)]);flatFace([[d.x0-e,d.h,d.z0],[d.x0-e,d.h,d.z1],[d.x0-e,t.h+.006,d.z1],[d.x0-e,t.h+.006,d.z0]],[-1,0,0],KIND.art,only('still'),[q('front',0,0),q('front',1,0),q('front',1,1),q('front',0,1)]);}
 WHEELS.forEach((c,i)=>{const on=only(i?'wheelB':'wheelA'),R=WHEEL;lathe(c,[[R,.002],[R+.003,.012],[R-.002,.022],[R-.016,.032]],40,KIND.metal,on);lathe(c,[[R-.016,.032],[0,.034]],40,KIND.art,on,(x,z)=>inArt('wheel',.5+z/(R-.016)/2,.5-x/(R-.016)/2));for(let k=0;k<20;k++){const g=k/20*PI*2;bead([c[0]+sin(g)*(R-.006),c[1]+.025,c[2]+cos(g)*(R-.006)],.0095,B,on,4);}});
 const knob=(u,v,r=.0115,h=.024)=>{const c=onDeck(u,v);lathe(c,[[r*1.15,0],[r*1.1,h*.35],[r,h*.4],[r*.88,h],[0,h]],10,B,only('still'),null,.9);box([c[0]-.002,c[1]+h,c[2]-.0016],[c[0]+r*.9,c[1]+h+.0012,c[2]+.0016],KIND.white2);};
 for(const u of [.459,.541])for(const v of [.075,.19,.305,.42,.535])knob(u,v);knob(.5,.03,.010,.022);knob(.385,.38);knob(.385,.52);knob(.622,.09);knob(.63,.55);
 const slide=(u,v,w,l,h=.02)=>{const c=onDeck(u,v);box([c[0]-l/2,c[1],c[2]-w/2],[c[0]+l/2,c[1]+h,c[2]+w/2],B,undefined,{shade:1.3});box([c[0]-.0012,c[1]+h,c[2]-w/2],[c[0]+.0012,c[1]+h+.001,c[2]+w/2],KIND.white2);};
 slide(.459,.70,.034,.016);slide(.541,.76,.034,.016);slide(.323,.74,.03,.018);slide(.977,.68,.03,.018);{const c=onDeck(.5,.925);box([c[0]-.017,c[1],c[2]-.007],[c[0]+.017,c[1]+.02,c[2]+.007],KIND.metal);}
});
const coarse=big=>coarser(v=>big*(v.kind===KIND.face?.009:v.kind===KIND.hair?.012:v.kind===KIND.skin?.0125:[KIND.white,KIND.pink].includes(v.kind)?.012:[KIND.shirt,KIND.pants].includes(v.kind)?.023:[KIND.shoe,KIND.sole].includes(v.kind)?.016:0)),FAR=coarse(1),TINY=coarse(1.75);
order('far',FAR);order('tiny',TINY);write(new URL('dj.bin',OUT),FAR,TINY);
