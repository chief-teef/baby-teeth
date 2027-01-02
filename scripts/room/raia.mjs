// Models Raia, a friend of the author, lying on her side on the velvet flower bed, after the author's photos of her (docs/raia-plan.md). Writes shared/book/room/raia.bin and raia.webp (raia-paint.mjs).
// Run: node scripts/room/raia.mjs [log]. She is sculpted in the pose she lies in; only her chest and head move (raia.js). Measures: raia-rig.js. Tools: sculpt.mjs.
import './raia-paint.mjs';
import {V,T,solids,part as part_,tell,solid,sweep,curve,wire,coarser,slimmer,settle,order,write,grad,hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,atan2,clamp,mix,step,add,sub,dot,cross,unit,lerp,A,noise,smin,smax,ball,egg,cone,stack} from './sculpt.mjs';
import {BONES,KIND,UPPER,FORE,THIGH,SHIN,CM,HEAD,FACE,cushion,ofHead as H,toHead as W} from '../../shared/book/room/raia-rig.js';
// ONLY=head (or head,steel) builds just those parts, in a few seconds, for looking at while working.
const ONLY=process.env.ONLY?.split(','),part=(n,f)=>{if(!ONLY||ONLY.includes(n))part_(n,f);};
const OUT=new URL('../../shared/book/room/',import.meta.url),bone=n=>BONES.indexOf(n),two=(a,b,t)=>[[bone(a),1-t],[bone(b),t],[0,0],[0,0]];
const crease=t=>(1-abs(sin(t)))**2.6,way=q=>[0,1,2].map(i=>HEAD.L[i]*q[0]+HEAD.U[i]*q[1]+HEAD.F[i]*q[2]),headwise=v=>[dot(v,HEAD.L),dot(v,HEAD.U),dot(v,HEAD.F)];

// ---- The line of her back: level at the hips, rising to the neck. Into her body's own place: l to her left (up), h from the hips to the neck, z ahead.
const SPINE=(()=>{const P=[0,.526],N=[-.475,.645],l=.50,m0=[-l,-.02],m1=[-l*.90,l*.44],rows=[];const at=t=>{const a=2*t**3-3*t*t+1,b=t**3-2*t*t+t,c=-2*t**3+3*t*t,d=t**3-t*t;return [0,1].map(i=>a*P[i]+b*m0[i]+c*N[i]+d*m1[i]);};let h=0,was=P;for(let i=0;i<=80;i++){const p=at(i/80),q=at(min(1,i/80+.002)),r=at(max(0,i/80-.002)),n=hypot(q[0]-r[0],q[1]-r[1]);h+=hypot(p[0]-was[0],p[1]-was[1]);was=p;rows.push({p,h,u:[(q[0]-r[0])/n,(q[1]-r[1])/n]});}return rows;})();
const TALL=SPINE.at(-1).h;
// Between two steps of the line both are mixed, or the skin of her neck gets ripples.
const B=p=>{let i=0,d=9;for(let j=0;j<SPINE.length;j++){const r=SPINE[j],e=(p[0]-r.p[0])**2+(p[1]-r.p[1])**2;if(e<d){d=e;i=j;}}const by=r=>{const x=p[0]-r.p[0],y=p[1]-r.p[1],[a,b]=r.u;return [x*b-y*a,r.h+x*a+y*b,p[2]];},q=by(SPINE[i]),o=SPINE[i+(q[1]>SPINE[i].h?1:-1)];return o?lerp(q,by(o),clamp(abs(q[1]-SPINE[i].h)/abs(o.h-SPINE[i].h))):q;};
const P=([l,h,z])=>{let r=SPINE[0];for(const s of SPINE)if(s.h<=h)r=s;const [a,b]=r.u,k=h-r.h;return [r.p[0]+l*b+k*a,r.p[1]-l*a+k*b,z];};
console.log('hips to neck',TALL.toFixed(3));
// ---- Where her limbs are. Two bones between two points, bent towards `pole`.
const bend=(s,w,a,b,pole)=>{const d=sub(w,s),l=min(hypot(...d),a+b-.002),u=unit(d),x=(a*a-b*b+l*l)/(2*l),y=sqrt(max(0,a*a-x*x)),n=unit(add(pole,u,-dot(pole,u)));return add(add(s,u,x),n,y);};
const ARMS={R:{s:P([-.132,TALL-.078,-.030]),w:W([-8.3,-1.3,2.2])},L:{s:P([.130,TALL-.084,-.004]),w:[-.262,.456,.222]}};
{// Her right elbow sinks a little into the cushion: turn the arm until it is that high.
 const r=ARMS.R;let best=9;for(let g=0;g<628;g++){const e=bend(r.s,r.w,UPPER,FORE,[cos(g/100),-1.2,sin(g/100)]),o=abs(e[1]-cushion(e[0],e[2])-.022)+(e[0]>r.w[0]+.02?.5:0)+(e[2]<r.w[2]?.5:0);if(o<best){best=o;r.e=e;}}console.log('right elbow',r.e.map(n=>n.toFixed(3)).join(),'off by',best.toFixed(3),'arm',hypot(...sub(r.w,r.e)).toFixed(3));}
ARMS.L.e=bend(ARMS.L.s,ARMS.L.w,UPPER,FORE,[1,.15,.25]);
const LEGS=(()=>{const hipR=[.045,.455,-.045],hipL=[.045,.597,-.045],ground=(x,z,r)=>cushion(x,z)+r,leg=(h,kx,kz,ky,ax,az,ay)=>{const k=add(h,unit(sub([kx,ky,kz],h)),THIGH),a=add(k,unit(sub([ax,ay,az],k)),SHIN);return {h,k,a};};return {R:leg(hipR,.355,.155,ground(.355,.155,.030),.70,-.01,ground(.68,-.01,.024)),L:leg(hipL,.290,.235,ground(.29,.235,.092),.610,.085,ground(.60,.08,.078))};})();
// ---- Her head, in centimetres from the chin: ONE smooth oval, its width and depth slow curves of the height, so nothing can bulge. Only the nose is a shape of its own; lids, lips and chin are low soft swells on it.
const HY=10.6,skull=q=>egg(q,[0,13.5,-1.2],[6.95,8.1,8.7]);
const mass=q=>{const y=q[1]-.30*max(0,.3-q[2])*step(9,1,q[1]),wide=mix(6.72,7.25,step(9,15,y)),deep=q[2]>-1?mix(8.6,10.5,step(7.2,.8,y)):8.9,v=y>HY?((y-HY)/10.5)**1.3:-(((HY-y)/10.1)**1.15);return egg([q[0]/wide*7,v*HY,(q[2]+1)/deep*8.6],[0,0,0],[7,HY,8.6])*.86;};
const slit=x=>4.40-.06*exp(-((x/.42)**2))+.05*exp(-(((abs(x)-.9)/.55)**2))+.34*step(.8,2.3,abs(x));
const swell=(x,y,cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-((y-cy)/sy)**2);
function face(q){const x=abs(q[0]),y=q[1],m=[x,y,q[2]],w=step(0,3,q[2]);let d=mass(q);
 if(w>0){const mouth=step(2.35,1.2,x);d+=w*(.46*swell(x,y,2.35,11.35,1.5,1.05)-.40*swell(x,y,3.15,10.85,1.45,.80)-.10*swell(x,y,2.9,12.9,2.0,.8)-.10*swell(x,y,3.9,8.2,2.0,1.7)-.42*swell(x,y,0,1.75,1.7,1.15)+.10*swell(x,y,0,3.0,1.5,.45)
  -mouth*(.17*swell(0,y,0,4.95,1,.52)+.20*swell(0,y,0,3.92,1,.55))+.05*swell(x,y,0,5.95,.32,.5));
  // A soft nose, low at the bridge, round at the tip.
  let n=cone(q,[0,12.2,6.70],[0,9.2,7.75],.46,.62);n=smin(n,egg(q,[0,8.15,8.25],[.84,.76,.90]),.9);n=smin(n,egg(m,[.90,7.82,7.60],[.46,.54,.78]),.85);d=smin(d,n,1.7);d=smax(d,-egg(m,[.48,7.22,7.95],[.26,.22,.46]),.20);}
 return d;}
// ---- Her body under the cloth: half width, half depth, middle, by h.
const TORSO=stack([[-.14,.132,.092,-.012],[-.07,.152,.106,-.014],[0,.153,.107,-.012],[.06,.136,.098,-.008],[.13,.115,.086,-.002],[.20,.118,.086,.001],[.28,.130,.090,0],[.36,.142,.088,-.006],[TALL-.07,.140,.078,-.010],[TALL-.030,.098,.060,-.012],[TALL+.030,.024,.026,-.010]]);
const bust=b=>{const m=[abs(b[0]+.008),b[1],b[2]];return egg(m,[.062,.318,.050],[.062,.070,.054]);};
const body=b=>smin(TORSO(b),bust(b),.05);
const neck=p=>{const b=B(p);return smin(cone(p,P([0,TALL-.03,-.014]),W([0,4.0,-1.6]),.0425,.0405),max(TORSO(b)+.004,TALL-.11-b[1]),.055);};
const skin=p=>smin(face(H(p))*CM,neck(p),.007);
const round=q=>atan2(q[0],q[2]+2.2)*10.2,artAt=q=>[clamp(round(q)/FACE.wide/2+.5)*6,q[2]<-2.5?6:clamp((FACE.top-q[1])/(FACE.top-FACE.low))*6];
const headBones=p=>two('chest','head',step(-3.5,3.0,H(p)[1]));
// ---- Arms and hands. A hand: w its wrist, d where it points, n where the palm faces, s the thumb's side; bend: how far each joint of the four fingers closes.
const HAND=(k,w,d,n,s,bends,spread,thumb)=>{d=unit(d);n=unit(add(n,d,-dot(n,d)));s=unit(add(add(s,d,-dot(s,d)),n,-dot(s,n)));const B0=[.0255,.0085,-.0090,-.0250],A0=[.080,.083,.079,.072],LEN=[[.036,.022,.017],[.040,.025,.018],[.037,.023,.018],[.029,.018,.016]],RAD=[.0078,.0080,.0077,.0068],all=[];
 for(let i=0;i<4;i++){let p=add(add(w,d,A0[i]),s,B0[i]),g=0;const pts=[p],backs=[];for(let j=0;j<3;j++){g+=bends[i][j];const v=unit(add(add(d.map(x=>x*cos(g)),n,sin(g)),s,spread*(1.5-i)));p=add(p,v,LEN[i][j]);pts.push(p);backs.push(unit(add(d.map(x=>x*sin(g)),n,-cos(g))));}all.push({pts,backs,r:RAD[i]});}
 {let p=add(add(add(w,d,.020),s,.018),n,.006);const pts=[p];for(const [v,l] of thumb){p=add(p,unit(add(add(d.map(x=>x*v[0]),s,v[1]),n,v[2])),l);pts.push(p);}const b=unit(add(s,n,-.8));all.push({pts,backs:[b,b,b],r:.0092,thumb:true});}return {w,d,n,s,all};};
const HANDS={R:HAND('R',ARMS.R.w,way([.13,1,-.42]),way([1,0,.05]),way([0,0,-1]),[[.05,.28,.25],[.04,.30,.25],[.06,.34,.28],[.10,.42,.30]],.09,[[[.62,.70,.25],.038],[[.85,.42,.25],.029],[[.92,.25,.28],.023]]),
 L:HAND('L',ARMS.L.w,[-.80,-.13,.60],[0,-1,-.06],[-.60,0,-.80],[[-.04,.14,.12],[-.05,.15,.12],[-.04,.18,.14],[-.02,.22,.16]],.10,[[[.60,.78,.20],.038],[[.84,.52,.10],.029],[[.95,.30,.10],.023]])};
const fingers=(p,h)=>{let d=1;for(const {pts:[a,b,c,e],r} of h.all){const f=min(cone(p,a,b,r*1.08,r*.97),cone(p,b,c,r*.97,r*.90),cone(p,c,e,r*.90,r*.74));d=smin(d,f,.0035);}return d;};
const palm=(p,h)=>{let d=1;for(let i=0;i<4;i++){const k=h.all[i].pts[0];d=smin(d,cone(p,add(add(h.w,h.d,.006),h.s,(1.5-i)*.007),k,.0150,.0102),.011);}const t=h.all[4].pts;return smin(d,cone(p,t[0],t[1],.0145,.0108),.014);};
const armSkin=(p,k)=>{const a=ARMS[k],fl=lerp(a.e,a.w,.25);let d=smin(cone(p,a.s,a.e,.0375,.0315),cone(p,a.e,a.w,.0310,.0205),.03);d=smin(d,cone(p,fl,lerp(a.e,a.w,.5),.0310,.0265),.03);return smin(d,smin(palm(p,HANDS[k]),fingers(p,HANDS[k]),.006),.016);};
// Along the nearest finger: round it (0 on its back), and down it from the tip, in centimetres.
const fingerUv=(p,k)=>{let best=.02,uv=[8,8];for(const {pts,backs,r} of HANDS[k].all){let down=0;for(let i=2;i>=0;i--){const a=pts[i],b=pts[i+1],d=sub(b,a),l=hypot(...d),t=clamp(dot(sub(p,a),d)/l/l),c=add(a,d,t),e=hypot(...sub(p,c))-r;if(e<best&&(i||t>.35)){best=e;const f=unit(d),back=unit(add(backs[i],f,-dot(backs[i],f))),side=cross(back,f),o=sub(p,c),s=dot(o,side),w=dot(o,back);uv=[atan2(s,w)*r*100,(down+(1-t)*l+(i===2&&t>=1?-dot(sub(p,b),f):0)+r*.8)*100+8*step(0,-.7,w/max(hypot(s,w),1e-5))];}down+=l;}}return best<.006?uv:[8,8];};
const upOf=(p,a)=>dot(sub(p,a.s),unit(sub(a.e,a.s)))/UPPER,armBones=(p,k)=>k==='L'?two('chest','still',step(.25,1,upOf(p,ARMS.L))):two('still','still',0);
// ---- A plain black tee, short loose sleeves. Lying down it hangs to the side she lies on.
const cloth=(p,s=1)=>{const w=noise(p[0]*7,p[1]*5,p[2]*7);return .0035*s*noise(p[0]*13+w,p[1]*9,p[2]*13)+.0014*s*noise(p[0]*31,p[1]*23+w*2,p[2]*31);};
const CUT=.150,sleeve=(p,a)=>{const u=unit(sub(a.e,a.s)),x=dot(sub(p,a.s),u),r=sub(p,add(a.s,u,x)),g=atan2(r[2],r[1]),w=noise(p[0]*13,p[1]*11,p[2]*13);let d=cone(p,add(a.s,u,-.02),add(a.s,u,CUT+.05),.0480,.0520);d+=.0050*crease(x*26+g*.8+1.3*w)*step(.02,.06,x)*step(.15,.10,x)-.0026*sin(g*4+x*16+w)*step(.04,.14,x);return smax(d,x-CUT,.006);};
const HEM=b=>-.030+.016*sin(atan2(b[0],b[2])*2+.6)+.006*sin(atan2(b[0],b[2])*7);
const teeLine=b=>TALL-.006-.030*step(-.05,.07,b[2]);
const tee0=p=>{const b=B(p),[l,h,z]=b,w=noise(p[0]*5,p[1]*4,p[2]*5),a=atan2(l,z),waist=exp(-(((h-.13)/.085)**2));let d=body(b)-.0065-.014*waist*step(.3,-.9,l/.15)-.006*waist;
 // Pulls: from the lower shoulder to the waist, and short folds where she bends and where the cloth heaps up on the cushion.
 const s=h*.75+l*.55;d+=.0075*crease(s*30+1.2*w)*step(-.02,.05,z)*step(.02,.10,h)*step(.30,.20,h);d+=.0060*crease(h*44-z*12+1.5*w)*step(.02,-.10,l)*step(.03,.08,h)*step(.34,.22,h);d+=.0045*crease((h*.5-l)*34+w)*step(.33,.37,h)*step(.02,.06,z)*exp(-((abs(l)-.10)**2)/.0016);d+=.0035*sin(a*6+h*9+2*w)*step(.16,.02,h);
 for(const k of ['L','R'])d=smin(d,sleeve(p,ARMS[k]),.034);return d+cloth(p,.7);};
const tee=p=>{const b=B(p);return smax(smax(tee0(p),b[1]-teeLine(b)-.003-1.3*max(0,abs(b[0])-.080),.005),HEM(b)-b[1],.006);};
const collar=p=>{const b=B(p),x=b[0]/.0590,z=(b[2]+.010)/.0570,q=hypot(x,z),r=hypot(b[0],b[2]+.010)*(1-1/max(q,.2)),y=b[1]-teeLine(b)+.001;return hypot((r+y*.35)*1.3,y*.58)-.0062;};
const teeBones=p=>{const h=B(p)[1],u=upOf(p,ARMS.L),r=upOf(p,ARMS.R);return two('still','chest',step(.06,.26,h)*(1-step(.1,.8,r)*step(.3,.2,hypot(...sub(p,ARMS.R.s))))*(1-step(.25,1,u)*(hypot(...sub(p,ARMS.L.s))<.25?1:0)));};
// ---- Dark jeans, and socks.
const calf=(l,t)=>lerp(l.k,l.a,t),legAt=(p,l)=>{const w=noise(p[0]*9,p[1]*9,p[2]*9),d=sub(l.k,l.h),t=dot(sub(p,l.h),d)/dot(d,d),e=sub(l.a,l.k),v=dot(sub(p,l.k),e)/dot(e,e),g=hypot(...sub(p,l.k));let o=smin(cone(p,l.h,l.k,.0730,.0505),cone(p,l.k,calf(l,.97),.0490,.0370),.035);o=smin(o,cone(p,calf(l,.18),calf(l,.5),.0490,.0445),.04);
 o+=.0080*crease(t*17+1.3*w)*step(.24,.02,t)*step(-.1,.02,p[2])+.0070*crease(v*26+1.2*w)*exp(-((g-.05)**2)/.0016)*step(.03,-.03,p[2]-l.k[2])+.0055*crease(v*24+1.6*w)*step(.70,.84,v)+.0030*crease(v*13+p[1]*20+1.6*w)*step(.1,.3,v)+.0028*sin(t*24+p[1]*26+2*w)*step(.2,.4,t);return smax(o-.002,(v-.90)*SHIN,.005);};
const jeans=p=>{const b=B(p),seat=smax(smin(TORSO(b),egg(b,[0,-.045,-.050],[.140,.095,.088]),.04)-.002,b[1]-.055,.01);return smin(smin(legAt(p,LEGS.R),legAt(p,LEGS.L),.012),seat,.045)+cloth(p,.6);};
const legUv=p=>{const near=k=>{const l=LEGS[k];return min(cone(p,l.h,l.k,.09,.06),cone(p,l.k,l.a,.06,.046));},k=near('L')<near('R')?'L':'R',l=LEGS[k],low=cone(p,l.k,l.a,.06,.046)<cone(p,l.h,l.k,.09,.06),[a,b]=low?[l.k,l.a]:[l.h,l.k],d=unit(sub(b,a)),x=dot(sub(p,a),d),r=sub(p,add(a,d,x)),f=unit(add([0,0,1],d,-d[2])),s=cross(d,f);return [atan2(dot(r,s),dot(r,f))*.060,x+(low?THIGH:0)];};
const FOOT=(()=>{const o={};for(const k of ['R','L']){const l=LEGS[k],up=unit(sub(l.k,l.a)),f=unit(add([.15,k==='L'?-.10:.02,1],up,-dot([.15,k==='L'?-.10:.02,1],up))),z=unit(add(f.map(n=>n*.62),up,-.78)),y=unit(add(up.map(n=>n*.62),f,.78));o[k]={a:l.a,x:cross(y,z),y,z};}return o;})();
const inFoot=(p,k)=>{const o=FOOT[k],r=sub(p,o.a);return [dot(r,o.x)/.90,dot(r,o.y)/.90+.072,dot(r,o.z)/.90];};
const sockOf=(p,k)=>{const q=inFoot(p,k),e=[q[0]*.86,q[1],q[2]];let d=smin(cone(p,calf(LEGS[k],.80),LEGS[k].a,.0345,.0330)/.9,egg(q,[0,.036,-.034],[.034,.040,.036]),.02);d=smin(d,cone(e,[0,.062,.008],[.002,.038,.095],.037,.0305),.025);d=smin(d,egg(q,[0,.028,.128],[.043,.025,.056]),.03);d+=.0022*crease((q[1]*.8+q[2])*70+2*noise(q[0]*20,q[1]*20,q[2]*20))*exp(-((q[1]-.085)**2+(q[2]-.035)**2)/.0016);return d*.9+.0006*noise(p[0]*60,p[1]*60,p[2]*60);};
const sock=p=>min(sockOf(p,'R'),sockOf(p,'L')),nearFoot=p=>sockOf(p,'R')<sockOf(p,'L')?'R':'L';
// ---- What her hair falls on.
const bed=p=>p[1]-cushion(p[0],p[2]);
const hairShell=q=>{const y=q[1],top=step(14,20,y);return smin(mass(q)-mix(.35,.85,top),egg(q,[0,9.5,-3.4],[6.6,6,6.0])-.2,1.5);};
// Where it starts, by the angle round the head from the front.
const hairline=a=>a<.80?mix(17.4,17.0,step(.2,.8,a)):a<1.25?mix(17.0,8.5,step(.78,1.16,a)):mix(8.5,3.2,step(1.25,1.9,a));
const box=(pts,m)=>[[0,1,2].map(i=>min(...pts.map(p=>p[i]))-m),[0,1,2].map(i=>max(...pts.map(p=>p[i]))+m)],headBox=(lo,hi)=>box([0,1,2,3,4,5,6,7].map(n=>W([n&1?hi[0]:lo[0],n&2?hi[1]:lo[1],n&4?hi[2]:lo[2]])),0);

part('head',()=>{solid(skin,headBox([-7.6,-6.5,-9.5],[7.6,22,10.4]),ONLY?.0032:.0026,{kind:KIND.face,bones:headBones,uv:p=>artAt(H(p)),keep:p=>{const q=H(p),b=B(p);return !(q[1]>15.5&&q[2]<-2)&&!(q[1]>6&&q[2]<-5)&&(q[1]>2||b[1]>TALL-.075);}});});
// ---- Steel: the hoop round the right nostril, the horseshoe through the septum with its two balls, the bar at the outer end of the left eyebrow.
part('steel',()=>{const on=()=>two('head','head',0),tube=(pts,r,n=14)=>wire(pts.map(W),r*CM,KIND.steel,on,n,6),bead=(q,r)=>{const c=W(q),top=[];for(let i=0;i<=8;i++){const g=i/8*PI,k=max(.03,sin(g));top.push({p:add(c,HEAD.U,cos(g)*r*CM),out:HEAD.F,w:k*r*CM,t:k*r*CM});}sweep(top,8,{kind:KIND.steel,bones:on});};
 const surf=(x,y,o=0)=>{let z=11;while(z>0&&face([x,y,z])>0)z-=.02;return [x,y,z+o];};
 {const c=[-1.62,7.42,7.95],r=.50,side=unit([1,0,.42]),pts=[];for(let i=0;i<=16;i++){const g=mix(.30,2*PI-.62,i/16)+.25;pts.push(add(add(c,side,cos(g)*r),[0,1,0],sin(g)*r));}tube(pts,.062,24);}
 {const z=surf(.35,7.6)[2]-.10;tube([[-.12,7.45,z-.2],[-.34,7.25,z],[-.47,6.98,z+.10],[-.44,6.72,z+.10]],.062,8);tube([[.12,7.45,z-.2],[.34,7.25,z],[.47,6.98,z+.10],[.44,6.72,z+.10]],.062,8);bead([-.44,6.66,z+.10],.145);bead([.44,6.66,z+.10],.145);}
 {const a=surf(4.50,13.10,.07),b=surf(4.72,11.98,.07);bead(a,.155);bead(b,.155);tube([a,[a[0],a[1]-.12,a[2]-.12],[a[0],a[1]-.2,a[2]-.3]],.05,3);tube([b,[b[0],b[1]+.12,b[2]-.12],[b[0],b[1]+.2,b[2]-.3]],.05,3);}});
part('body',()=>{tell('head');
 solid(tee,[[-.66,.33,-.20],[.10,.90,.21]],.0100,{kind:KIND.tee,bones:teeBones,uv:p=>{const b=B(p);return [atan2(b[0],b[2])*.15,b[1]];}});
 solid(collar,box([P([-.09,TALL-.06,-.09]),P([.09,TALL-.06,.09]),P([-.09,TALL+.03,-.09]),P([.09,TALL+.03,.09])],.01),.0046,{kind:KIND.rib,bones:p=>two('chest','head',0),uv:p=>{const b=B(p);return [atan2(b[0],b[2]+.01)*.066,b[1]];}});
 solid(jeans,[[-.10,.32,-.23],[.78,.78,.36]],.0104,{kind:KIND.jeans,bones:()=>two('still','still',0),uv:legUv,keep:p=>p[0]>-.055});
 solid(sock,box([LEGS.R.a,LEGS.L.a,...['R','L'].flatMap(k=>[add(FOOT[k].a,FOOT[k].z,.17),add(FOOT[k].a,FOOT[k].z,-.06)])],.075),.0066,{kind:KIND.sock,bones:()=>two('still','still',0),uv:p=>{const q=inFoot(p,nearFoot(p));return [q[0],q[2]+q[1]*.9];}});
 for(const k of ['R','L']){const a=ARMS[k],pts=[lerp(a.s,a.e,.4),a.e,a.w,...HANDS[k].all.map(f=>f.pts[3])];solid(p=>armSkin(p,k),box(pts,.062),.0044,{keep:p=>upOf(p,a)>.40||cone(p,lerp(a.e,a.w,.3),a.w,.05,.05)<0||min(palm(p,HANDS[k]),fingers(p,HANDS[k]))<.02,kind:KIND.skin,bones:p=>armBones(p,k),uv:p=>fingerUv(p,k)});}
 // The labyrinth pendant on its black cord has slid to the side she lies on.
 {const b0=()=>two('chest','chest',0),clear=p=>{const f=p=>min(tee(p),collar(p),neck(p));for(let i=0;i<6;i++)p=add(p,grad(f,p,.003),max(0,.0016-f(p)));return p;},skip=()=>two('chest','chest',0),on=(l,h,o)=>{let z=.3;while(z>-.05&&min(tee(P([l,h,z])),collar(P([l,h,z])),neck(P([l,h,z])))>0)z-=.0005;return P([l,h,z+o]);},L0=-.050,H0=TALL-.118;
  for(const s of [1,-1])wire(curve([P([s*.030,TALL+.012,-.062]),P([s*.0535,TALL+.006,-.020]),...[.046,.036,.024,.012,0].map(x=>on(mix(L0,s*.044,x/.046),mix(H0+.017,TALL-.004,(x/.046)**1.2),.0018))],26).map(clear),.0013,KIND.cord,b0,52,5);
  const from=V.length,c=on(L0,H0,.0022),n=grad(tee,c,.012),u=unit(add([.35,.9,0],n,-dot([.35,.9,0],n)));sweep([[-.001,1],[.0016,1],[.0026,.94],[.0026,.02]].map(([d,k])=>({p:add(c,n,d),out:u,w:.0165*k,t:.0165*k})),20,{kind:KIND.pendant,bones:b0,uv:(a,v)=>{const r=[1,1,.94,.02][Math.round(v*3)],g=a*PI*2;return [cos(g)*r,sin(g)*r];}});for(const v of V.slice(from))if(hypot(...v.uv)<.97)v.n=n;
  wire([on(L0,H0+.0155,.003),on(L0,H0+.020,.0035)],.0024,KIND.steel,b0,3,6);}
});
// ---- Hair: straight, glossy, layered, past the shoulders, falling sideways because she lies. Locks are laid over the skull from the part and then drop, sliding off whatever is in their way.
part('hair',()=>{const DOWN=headwise([0,-1,0]),shell=p=>hairShell(H(p))*CM;
 const cap=p=>{const q=H(p),a=atan2(abs(q[0]),q[2]);return smax(hairShell(q)-.10*noise(q[0]*.9,q[1]*.5,q[2]*.9)+.16*crease(a*9+noise(q[1]*.3,a*3,2)),(hairline(a)-q[1])*.8,.5)*CM;};
 solid(cap,headBox([-8.6,2.5,-11],[8.6,24,9]),.0070,{kind:KIND.hair,bones:()=>two('head','head',0),uv:p=>{const q=H(p);return [-3.7-atan2(q[0],q[2])*1.1,clamp((22-q[1])/50)];}});
 const things=[p=>face(H(p))*CM,neck,p=>body(B(p))-.008,p=>armSkin(p,'R'),p=>sleeve(p,ARMS.R),p=>sleeve(p,ARMS.L),bed],block=p=>{let d=1;for(const f of things)d=min(d,f(p));return d;};
 const push=(p,r,f=block)=>{for(let i=0;i<5;i++){const d=f(p)-r;if(d>=0)break;p=add(p,grad(f,p,.002),-d);}return p;};
 const out=(q,f)=>grad(p=>f(p),q,.05),onto=(q,f)=>{for(let i=0;i<8;i++)q=add(q,out(q,f),-f(q));return q;};
 let id=0;const ribbon=(pts,w,t,{hang=0,loose=.5,far=0}={})=>{for(let j=0;j<3;j++)pts=pts.map((p,i)=>i&&i<pts.length-1?p.map((x,k)=>x*.5+(pts[i-1][k]+pts[i+1][k])*.25):p);const n=pts.length,me=(id++%5)*1.5+A(0,.4);sweep(pts.map((p,i)=>{const k=i/(n-1),a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],dir=unit(sub(b,a));let o=grad(k<.3?shell:block,p,.004);o=unit(add(o,dir,-dot(o,dir)));const slim=min(1,.55+k*3)*(1-step(.55,1,k)*.93);return {p,out:o,w:w*slim,t:t*slim};}),6,{kind:KIND.hair,bones:(p,k)=>two('head','still',far*step(loose,1,k)),uv:(u,k)=>[me+u,far?k*pts.length*.022/.42:.05+k*.35],hang:(p,k)=>hang*k*k});};
 // root: on the scalp, in centimetres; long: metres; back: how much it is swept behind her; lift: how far it lies over the cap.
 const fall=(root,long,w,t,{back=0,lift=.1,hang=.2,fore=0}={})=>{const ds=.022,n=Math.round(long/ds);let q=onto(root,q=>hairShell(q)-lift),v=unit([q[0]*.8+(q[0]>0?.4:-.4),-.3,-.1-back*.4]),p=W(q);const pts=[p];
  for(let i=1;i<=n;i++){q=H(p);const free=step(9.5,4.5,q[1]),side=q[0]>0?1:-1,g=unit([mix(.10*side,DOWN[0]*(q[0]>0?.75:1),free)+(q[1]>17?side*.8:0),mix(-1,DOWN[1],free),-back*(.35+.5*free)+fore*free]);v=unit(add(v.map(x=>x*.45),g,.55));p=add(p,way(v),ds);
   if(H(p)[1]>5)p=push(p,CM*lift,shell);p=push(p,t*.9+.001+lift*CM*.35);const l=sub(p,pts.at(-1));p=add(pts.at(-1),unit(l),ds);v=unit(headwise(l));pts.push(p);}
  ribbon(pts,w,t,{hang,loose:.35,far:1});return pts;};
 // The under layer, all round the back and sides, long.
 for(let i=0;i<46;i++){const a=mix(1.15,PI,((i>>1)+.5)/23)*(i%2?1:-1)+A(-.05,.05),y=A(11,15);fall([sin(a)*7.2,y,cos(a)*8.2-1],A(.27,.34),A(.0100,.0135),A(.0036,.0050),{back:.15,lift:.05});}
 // The upper layer, from the part down the middle.
 for(let i=0;i<84;i++){const s=i%2?1:-1,z=mix(4.2,-9.6,((i>>1)+A(.2,.8))/42),x=s*A(.15,.7),y=21.4-.06*(z+1)**2;fall([x,y,z],A(.33,.44)*mix(.92,1,step(4,-4,z)),A(.0095,.0140),A(.0032,.0046),{back:s>0?.45:.12,lift:A(.15,.5)});}
 // Shorter layers round the face: back over the ear on the upper side, hanging free on the other.
 for(let i=0;i<22;i++){const s=i%2?1:-1,k=(i>>1)/10,a=mix(s>0?1.0:.86,1.35,k);fall([sin(a)*6.9*s,A(15,17.5),cos(a)*8],mix(.17,.27,k)*A(.92,1.08),A(.0060,.0095),A(.0024,.0034),{back:s>0?mix(.28,.5,k):.0,fore:s>0?0:.10,lift:A(.25,.55),hang:.45});}
 // Her bangs: straight and wispy, a little apart in the middle, down to the eyebrows, longer at the sides. They lean to the side she lies on, and leave the bar in her eyebrow free.
 const BANGS=64;for(let i=0;i<BANGS;i++){const s=mix(-1,1,(i+.5)/BANGS)+A(-.012,.012),x=s*6.1,a=abs(x),gap=exp(-((x/.9)**2)),long=step(x>0?5.7:4.3,x>0?6.1:5.9,a),lean=-.75*(1-long)*(x>3?.3:1)+.85*Math.sign(x)*exp(-a/1.3);let end=mix(12.7,11.9,step(1,4,a))+A(-.5,1.1)+(i%5?1.5*gap*A(.2,1):-.3);end=mix(end,x>0?9.2:7.6,long);if(x>3.0&&x<5.8)end=max(end,13.55+A(0,.5));
  const ex=x*1.03+lean+(x>5.3?.75:0)+A(-.22,.22),rows=[[x*.30,21.6-a*.05,1.6,.25],[x*.62,20.6-a*.10,4.2,.60],[x*.86,mix(18.6,17.6,a/6),6.3,.78],[mix(x,ex,.35),mix(17.2,end,.45),7.2,.62],[mix(x,ex,.75),mix(17.2,end,.78),7.2,.46],[ex,end,7.2,.24]];
  const pts=curve(rows.map(([X,Y,Z,o],j)=>onto([X,Y,Z],q=>(j<2?hairShell(q)-o+.25:mass(q)-o))),9).map(W);ribbon(pts,(i%3?A(.0012,.0026):A(.0026,.0042))*(1-.35*gap),A(.0008,.0014),{hang:.55});}
 // A few locks close behind her upper cheek, so no neck shows between the jaw and the hair.
 for(let i=0;i<9;i++){const a=mix(1.28,1.75,(i+.5)/9);fall([sin(a)*6.9,A(11,13.5),cos(a)*7.6-.4],A(.22,.30),A(.0075,.0105),A(.0026,.0036),{back:mix(.05,.22,i/8),lift:.04,hang:.3});}
 // Single hairs that stand off.
 for(let i=0;i<12;i++){const s=i%2?1:-1,z=A(-7,4);fall([s*A(.4,2.5),21,z],A(.20,.36),.0007,.0006,{back:s>0?.5:.0,lift:A(.55,.9),hang:.9});}
});
// How open each point is, felt along its own direction among all the soft shapes and the cushion.
{tell('hair');solids.push([bed,[-1,.2,-1],[1,.44,1]]);const far=(p,lo,hi)=>hypot(...[0,1,2].map(i=>max(lo[i]-p[i],p[i]-hi[i],0))),all=p=>{let d=1;for(const [f,lo,hi] of solids){const o=far(p,lo,hi);if(o<d)d=min(d,o>.05?o:f(p));}return d;};
 for(const v of V){let o=0;for(const [h,k] of [[.008,.9],[.02,.8],[.045,.6],[.09,.4]])o+=k*max(0,h-all(add(v.p,v.n,h)))/h;v.ao=clamp(1-o*.42,v.kind===KIND.hair?.35:v.kind===KIND.tee||v.kind===KIND.jeans?.3:v.kind===KIND.steel?.6:.18,1);}tell('shade');}
const coarse=big=>coarser(v=>big*({[KIND.face]:.0085,[KIND.hair]:.010,[KIND.skin]:.0095,[KIND.tee]:.019,[KIND.jeans]:.021,[KIND.sock]:.015,[KIND.rib]:.012,[KIND.steel]:.0016,[KIND.cord]:.006,[KIND.pendant]:.004}[v.kind])),FAR=coarse(1),TINY=coarse(1.75);
order('far',FAR);order('tiny',TINY);
settle(slimmer(ONLY?.00005:.0005,v=>[.0042,v.kind===KIND.face||v.kind>=KIND.steel?.5:v.kind===KIND.hair?.3:.8]),FAR,TINY);
write(new URL('raia.bin',OUT),FAR,TINY,undefined,[4,4]);
