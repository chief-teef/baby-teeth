// Models Raia, a friend of the author, lying on her side on the velvet flower bed, after the author's photos of her (docs/raia-plan.md). Writes shared/book/room/raia.bin and raia.webp (raia-paint.mjs).
// Her hair and the fur of her boots are flat strips the shader cuts into strands (the last part, 'strips'; n holds the way the strand runs, shade how thin it is).
// Run: node scripts/room/raia.mjs [log]. She is sculpted in the pose she lies in; only her chest and head move (raia.js). Measures: raia-rig.js. Tools: sculpt.mjs.
import './raia-paint.mjs';
import {V,T,solids,part as part_,tell,solid,sweep,curve,wire,coarser,slimmer,settle,order,write,grad,hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,atan2,clamp,mix,step,add,sub,dot,cross,unit,lerp,A,noise,smin,smax,ball,egg,cone,stack} from './sculpt.mjs';
import {BONES,KIND,UPPER,FORE,THIGH,SHIN,CM,HEAD,FACE,PHONE,PEN,THUMB,ARM,bend,onPhone,cushion,ofHead as H,toHead as W} from '../../shared/book/room/raia-rig.js';
// ONLY=head (or head,steel) builds just those parts, in a few seconds, for looking at while working.
const ONLY=process.env.ONLY?.split(','),part=(n,f)=>{if(!ONLY||ONLY.includes(n))part_(n,f);};
const OUT=new URL('../../shared/book/room/',import.meta.url),bone=n=>BONES.indexOf(n),two=(a,b,t)=>[[bone(a),1-t],[bone(b),t],[0,0],[0,0]];
const crease=t=>(1-abs(sin(t)))**2.6,way=q=>[0,1,2].map(i=>HEAD.L[i]*q[0]+HEAD.U[i]*q[1]+HEAD.F[i]*q[2]),headwise=v=>[dot(v,HEAD.L),dot(v,HEAD.U),dot(v,HEAD.F)];

// ---- The line of her back: level at the hips, rising to the neck. Into her body's own place: l to her left (up), h from the hips to the neck, z ahead.
// From the hip joint to the neck .45, thigh .36, shin .32: the author's own character (person-rig.js) made 5'0".
const SPINE=(()=>{const P=[-.062,.526],N=[-.475,.645],l=.43,m0=[-l,-.02],m1=[-l*.90,l*.44],rows=[];const at=t=>{const a=2*t**3-3*t*t+1,b=t**3-2*t*t+t,c=-2*t**3+3*t*t,d=t**3-t*t;return [0,1].map(i=>a*P[i]+b*m0[i]+c*N[i]+d*m1[i]);};let h=0,was=P;for(let i=0;i<=80;i++){const p=at(i/80),q=at(min(1,i/80+.002)),r=at(max(0,i/80-.002)),n=hypot(q[0]-r[0],q[1]-r[1]);h+=hypot(p[0]-was[0],p[1]-was[1]);was=p;rows.push({p,h,u:[(q[0]-r[0])/n,(q[1]-r[1])/n]});}return rows;})();
const TALL=SPINE.at(-1).h;
// Between two steps of the line both are mixed, or the skin of her neck gets ripples.
const B=p=>{let i=0,d=9;for(let j=0;j<SPINE.length;j++){const r=SPINE[j],e=(p[0]-r.p[0])**2+(p[1]-r.p[1])**2;if(e<d){d=e;i=j;}}const by=r=>{const x=p[0]-r.p[0],y=p[1]-r.p[1],[a,b]=r.u;return [x*b-y*a,r.h+x*a+y*b,p[2]];},q=by(SPINE[i]),o=SPINE[i+(q[1]>SPINE[i].h?1:-1)];return o?lerp(q,by(o),clamp(abs(q[1]-SPINE[i].h)/abs(o.h-SPINE[i].h))):q;};
const P=([l,h,z])=>{let r=SPINE[0];for(const s of SPINE)if(s.h<=h)r=s;const [a,b]=r.u,k=h-r.h;return [r.p[0]+l*b+k*a,r.p[1]-l*a+k*b,z];};
console.log('hips to neck',TALL.toFixed(3),'her whole length along the bones',(hypot(...sub(W([0,21.3,-1]),[-.475,.645,0]))+.45+THIGH+SHIN+.065).toFixed(3));
// ---- Where her limbs are. Two bones between two points, bent towards `pole`.
const ARMS={R:{s:P([-.132,TALL-.078,-.030]),w:W([-8.3,-1.3,2.2])},L:{s:ARM.s,w:ARM.w,e:ARM.e}};if(hypot(...sub(ARM.s,P([.120,TALL-.082,.012])))>.0005)console.log('ARM.s in raia-rig.js is not at her shoulder',P([.120,TALL-.082,.012]));
{// Her right elbow sinks a little into the cushion: turn the arm until it is that high.
 const r=ARMS.R;let best=9;for(let g=0;g<628;g++){const e=bend(r.s,r.w,UPPER,FORE,[cos(g/100),-1.2,sin(g/100)]),o=abs(e[1]-cushion(e[0],e[2])-.022)+(e[0]>r.w[0]+.02?.5:0)+(e[2]<r.w[2]?.5:0);if(o<best){best=o;r.e=e;}}console.log('right elbow',r.e.map(n=>n.toFixed(3)).join(),'off by',best.toFixed(3),'arm',hypot(...sub(r.w,r.e)).toFixed(3));}
console.log('left elbow',ARMS.L.e.map(n=>n.toFixed(3)).join(),'cushion',cushion(ARMS.L.e[0],ARMS.L.e[2]).toFixed(3));
const LEGS=(()=>{const hipR=[-.042,.455,-.045],hipL=[-.042,.597,-.045],ground=(x,z,r)=>cushion(x,z)+r,leg=(h,kx,kz,ky,ax,az,ay)=>{const k=add(h,unit(sub([kx,ky,kz],h)),THIGH),a=add(k,unit(sub([ax,ay,az],k)),SHIN);return {h,k,a};};return {R:leg(hipR,.290,.085,ground(.290,.085,.045),.60,-.075,ground(.59,-.07,.070)),L:leg(hipL,.200,.245,ground(.200,.245,.060),.465,.125,ground(.46,.12,.125))};})();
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
const TORSO=stack([[-.14,.132,.092,-.012],[-.07,.152,.106,-.014],[0,.153,.107,-.012],[.05,.136,.098,-.008],[.112,.115,.086,-.002],[.170,.118,.086,.001],[.240,.130,.090,0],[.305,.142,.088,-.006],[TALL-.07,.140,.078,-.010],[TALL-.030,.098,.060,-.012],[TALL+.030,.024,.026,-.010]]);
const bust=b=>{const m=[abs(b[0]+.008),b[1],b[2]];return egg(m,[.062,.268,.050],[.062,.070,.054]);};
const body=b=>smin(TORSO(b),bust(b),.05);
const neck=p=>{const b=B(p);return smin(cone(p,P([0,TALL-.03,-.014]),W([0,4.0,-1.6]),.0425,.0405),max(TORSO(b)+.004,TALL-.11-b[1]),.055);};
const skin=p=>smin(face(H(p))*CM,neck(p),.007);
const round=q=>atan2(q[0],q[2]+2.2)*10.2,artAt=q=>[clamp(round(q)/FACE.wide/2+.5)*6,q[2]<-2.5?6:clamp((FACE.top-q[1])/(FACE.top-FACE.low))*6];
const headBones=p=>two('chest','head',step(-3.5,3.0,H(p)[1]));
// ---- Arms and hands. A hand: w its wrist, d where it points, n where the palm faces, s the thumb's side; bend: how far each joint of the four fingers closes.
const HAND=(k,w,d,n,s,bends,spread,thumb,hold)=>{d=unit(d);n=unit(add(n,d,-dot(n,d)));s=unit(add(add(s,d,-dot(s,d)),n,-dot(s,n)));const B0=[.0255,.0085,-.0090,-.0250],A0=[.080,.083,.079,.072],LEN=[[.036,.022,.017],[.040,.025,.018],[.037,.023,.018],[.029,.018,.016]],RAD=[.0078,.0080,.0077,.0068],all=[];
 for(let i=0;i<4;i++){let p=add(add(w,d,A0[i]),s,B0[i]),g=0;const pts=[p],backs=[];for(let j=0;j<3;j++){const to=g=>unit(add(add(d.map(x=>x*cos(g)),n,sin(g)),s,spread*(1.5-i)));if(hold){const free=g=>{for(let t=.15;t<=1;t+=.17)if(hold(add(p,to(g),LEN[i][j]*t))<RAD[i]*.9)return false;return true;};let o=j?-.1:-.35;while(o<1.5&&free(g+o+.03))o+=.03;g+=o;}else g+=bends[i][j];const v=to(g);p=add(p,v,LEN[i][j]);pts.push(p);backs.push(unit(add(d.map(x=>x*sin(g)),n,-cos(g))));}all.push({pts,backs,r:RAD[i]});}
 {let p=add(add(add(w,d,.020),s,.018),n,.006);const pts=[p];if(hold){pts.length=0;pts.push(...thumb);}else for(const [v,l] of thumb){p=add(p,unit(add(add(d.map(x=>x*v[0]),s,v[1]),n,v[2])),l);pts.push(p);}const b=unit(add(s,n,-.8));all.push({pts,backs:[b,b,b],r:.0092,thumb:true});}return {w,d,n,s,all};};
const phone=p=>{const r=sub(p,PHONE.c),[a,b,c]=[PHONE.x,PHONE.y,PHONE.n].map((v,i)=>abs(dot(r,v))-PHONE.half[i]+.003);return hypot(max(a,0),max(b,0),max(c,0))+min(0,max(a,b,c))-.003;};
const HANDS={R:HAND('R',ARMS.R.w,way([.13,1,-.42]),way([1,0,.05]),way([0,0,-1]),[[.05,.28,.25],[.04,.30,.25],[.06,.34,.28],[.10,.42,.30]],.09,[[[.62,.70,.25],.038],[[.85,.42,.25],.029],[[.92,.25,.28],.023]]),
 L:HAND('L',ARM.w,ARM.d,ARM.n,ARM.t,[],.06,THUMB.map(onPhone),p=>phone(p))};
const fingers=(p,h)=>{let d=1;for(const {pts:[a,b,c,e],r} of h.all){const f=min(cone(p,a,b,r*1.08,r*.97),cone(p,b,c,r*.97,r*.90),cone(p,c,e,r*.90,r*.74));d=smin(d,f,.0035);}return d;};
const palm=(p,h)=>{let d=1;for(let i=0;i<4;i++){const k=h.all[i].pts[0];d=smin(d,cone(p,add(add(h.w,h.d,.006),h.s,(1.5-i)*.007),k,.0150,.0102),.011);}const t=h.all[4].pts;return smin(d,cone(p,t[0],t[1],.0145,.0108),.014);};
const armSkin=(p,k)=>{const a=ARMS[k],fl=lerp(a.e,a.w,.25);let d=smin(cone(p,a.s,a.e,.0375,.0315),cone(p,a.e,a.w,.0310,.0205),.03);d=smin(d,cone(p,fl,lerp(a.e,a.w,.5),.0310,.0265),.03);return smin(d,smin(palm(p,HANDS[k]),fingers(p,HANDS[k]),.006),.016);};
// Along the nearest finger: round it (0 on its back), and down it from the tip, in centimetres.
const fingerUv=(p,k)=>{let best=.02,uv=[8,8];for(const {pts,backs,r} of HANDS[k].all){let down=0;for(let i=2;i>=0;i--){const a=pts[i],b=pts[i+1],d=sub(b,a),l=hypot(...d),t=clamp(dot(sub(p,a),d)/l/l),c=add(a,d,t),e=hypot(...sub(p,c))-r;if(e<best&&(i||t>.35)){best=e;const f=unit(d),back=unit(add(backs[i],f,-dot(backs[i],f))),side=cross(back,f),o=sub(p,c),s=dot(o,side),w=dot(o,back);uv=[atan2(s,w)*r*100,(down+(1-t)*l+(i===2&&t>=1?-dot(sub(p,b),f):0)+r*.8)*100+8*step(0,-.7,w/max(hypot(s,w),1e-5))];}down+=l;}}return best<.006?uv:[8,8];};
const upOf=(p,a)=>dot(sub(p,a.s),unit(sub(a.e,a.s)))/UPPER,armBones=(p,k)=>{if(k!=='L')return two('still','still',0);const a=ARMS.L,h=HANDS.L,t=h.all[4].pts,d=sub(t[2],t[1]),v=unit(sub(a.w,a.e)),out=dot(sub(p,a.w),unit(add(v,h.d)));
 // Her thumb, then the finger that is nearest, then the wrist, the forearm from its end to its beginning, the elbow and the shoulder.
 if(cone(p,t[1],t[3],.011,.011)<.003||cone(p,t[2],t[3],.010,.010)<.004)return two('hand','thumb',step(-.006,.010,dot(sub(p,t[1]),unit(d))));
 if(out>.02){let i=0,o=9;for(let j=0;j<4;j++){const [x,y,z,e]=h.all[j].pts,g=min(cone(p,x,y,.008,.008),cone(p,y,z,.008,.008),cone(p,z,e,.007,.006));if(g<o){o=g;i=j;}}const [x,y,z]=h.all[i].pts,f=unit(sub(y,x)),tip=step(-.006,.006,dot(sub(p,y),unit(add(f,unit(sub(z,y))))));return tip>0?two('f'+i,'t'+i,tip):two('hand','f'+i,step(-.012,.008,dot(sub(p,x),unit(add(h.d,f)))));}
 if(out>-.022)return two('fore3','hand',step(-.022,.012,out));
 const x=dot(sub(p,a.e),v),m=dot(sub(p,a.e),unit(add(unit(sub(a.e,a.s)),v)));if(m<.05)return m>-.05?two('arm','fore0',step(-.05,.05,m)):two('arm','arm',0);
 const q=clamp((x-.060)/.125)*3,i=min(2,floor(q));return two('fore'+i,'fore'+(i+1),step(0,1,q-i));};
// ---- Her black hoodie, big and loose: on the upper side it lies on her and shows her waist, below and in front it hangs. Sleeves long, over the wrists.
const cloth=(p,s=1)=>{const w=noise(p[0]*7,p[1]*5,p[2]*7);return .0030*s*noise(p[0]*13+w,p[1]*9,p[2]*13)+.0012*s*noise(p[0]*31,p[1]*23+w*2,p[2]*31);};
const along=(p,a)=>{const u=sub(a.e,a.s),v=sub(a.w,a.e),s=clamp(dot(sub(p,a.s),u)/dot(u,u)),t=clamp(dot(sub(p,a.e),v)/dot(v,v)),c=add(a.s,u,s),e=add(a.e,v,t),low=hypot(...sub(p,e))<hypot(...sub(p,c));return low?{x:UPPER+t*FORE,c:e,u:unit(v)}:{x:s*UPPER,c,u:unit(u)};};
const WRIST=UPPER+FORE-.018,sleeve=(p,a)=>{const {x,c,u}=along(p,a),r=sub(p,c),g=atan2(dot(r,cross(u,[.3,.2,.93])),r[1]),w=noise(p[0]*12,p[1]*12,p[2]*12),near=step(WRIST,WRIST-.055,x);let d=smin(cone(p,a.s,add(a.e,[0,-.004,0]),.0530,.0530),cone(p,add(a.e,[0,-.004,0]),lerp(a.e,a.w,.90),.0530,.0480),.03)+.016*(1-near);
 // Folds: round the bend of the elbow, and heaped up above the cuff.
 d+=.0070*crease(x*24+g*.9+1.5*w)*exp(-(((x-UPPER)/.085)**2))+.0060*crease(x*62+g*.7+1.8*w)*step(WRIST-.13,WRIST-.05,x)*near+.0045*crease(x*19-g*.8+1.6*w)*step(.03,.10,x)*step(UPPER,UPPER-.10,x);return smax(d,x-WRIST-.002,.008);};
const HEM=-.052,loose=b=>{const [l,h,z]=b,o=clamp(l/.13,-1,1),waist=exp(-(((h-.110)/.075)**2));return .0105+.0110*step(.5,-.8,o)+.0070*step(.0,.08,z)*step(.34,.20,h)+waist*(.004+.018*step(.3,-.9,o))+.0060*exp(-(((h-HEM-.035)/.030)**2));};
const hoodie0=p=>{const b=B(p),[l,h,z]=b,w=noise(p[0]*5,p[1]*4,p[2]*5),a=atan2(l,z);let d=body(b)-loose(b);const s=h*.75+l*.55;
 d+=.0085*crease(s*25+1.3*w)*step(-.02,.05,z)*step(.00,.08,h)*step(.33,.22,h)+.0070*crease(h*36-z*10+1.6*w)*step(.04,-.08,l)*step(.00,.06,h)*step(.34,.22,h)+.0050*crease((h*.5-l)*30+w)*step(.31,.36,h)*step(.02,.06,z)*exp(-((abs(l)-.10)**2)/.0016)+.0050*crease(a*3.4+h*6+1.4*w)*step(.10,-.03,h);
 d=smin(d,sleeve(p,ARMS.R),.034);return smin(d,hypot(...sub(p,ARMS.L.s))-.050,.042)+cloth(p);};
// Her left arm moves, so its sleeve is a shape of its own. It begins as a ball round her shoulder joint, just over a smaller round on the hoodie: however the arm turns, the shoulder keeps its shape and the seam lies where an armhole does.
const sleeveL=p=>{const a=ARMS.L,{x,c,u}=along(p,a),r=sub(p,c),g=atan2(dot(r,cross(u,[.3,.2,.93])),r[1]),w=noise(p[0]*12,p[1]*12,p[2]*12),near=step(WRIST,WRIST-.055,x);let d=smin(cone(p,a.s,a.e,.0570,.0470),cone(p,a.e,lerp(a.e,a.w,.90),.0470,.0460),.014)+.014*(1-near);
 d+=.0060*crease(x*24+g*.9+1.5*w)*exp(-(((x-UPPER)/.085)**2))+.0060*crease(x*62+g*.7+1.8*w)*step(WRIST-.13,WRIST-.05,x)*near+.0045*crease(x*19-g*.8+1.6*w)*step(.04,.10,x)*step(UPPER,UPPER-.10,x);return smax(d,x-WRIST-.002,.008)+cloth(p);};
// The hood lies in a soft heap behind her neck and comes round to the front, where its two edges meet.
const hood=p=>{const b=B(p),l=b[0]+.010,z=b[2]+.016,a=atan2(l,z),back=.5-.5*cos(a),w=noise(p[0]*14,p[1]*14,p[2]*14),y=TALL-.050+.058*step(.05,.75,back),ring=hypot(hypot(l/1.06,z)-.0655-.010*back,(b[1]-y)*.80)-mix(.0150,.0270,step(.15,.9,back)),bag=egg(b,[-.018,TALL-.075,-.108],[.088,.082,.034]);
 return smin(ring+.0045*crease(a*4+b[1]*40+1.5*w)*back,bag+.0060*crease(b[0]*22+b[1]*26+2*w),.022);};
// The opening for her neck must not cut the sleeve of the arm her head rests on: from just past the elbow that sleeve is added again.
const foreR=p=>{const a=ARMS.R,x=along(p,a).x;return smax(sleeve(p,a)+cloth(p),UPPER+.03-x,.010);};
const hoodie=p=>{const b=B(p);return smin(smin(smax(smax(hoodie0(p),b[1]-TALL+.018-1.3*max(0,abs(b[0])-.080),.006),HEM-b[1],.010),foreR(p),.012),hood(p),.007);};
const hoodieBones=p=>{const b=B(p),h=b[1],r=upOf(p,ARMS.R);return two('still','chest',step(.06,.26,h)*(1-step(.1,.8,r)*step(.3,.2,hypot(...sub(p,ARMS.R.s)))));};
const band=p=>{const b=B(p);return smax(body(b)-.0125-.004*step(.5,-.8,b[0]/.13),abs(b[1]-HEM+.018)-.026,.006)+.3*cloth(p);};
// The left cuff follows her bent wrist: a round end, cut across half way the bend, open round the hand.
const cuffL=p=>{const a=ARMS.L,v=unit(sub(a.w,a.e)),h=HANDS.L.d,m=unit(add(v,h)),x=dot(sub(p,a.w),m),tube=smin(cone(p,add(a.w,v,-.050),a.w,.0345,.0325),cone(p,a.w,add(a.w,h,.030),.0325,.0325),.006);return smax(smax(smax(tube,x-.010,.004),-.030-dot(sub(p,a.w),v),.005),-max(armSkin(p,'L')-.0028,-.004-x),.002);};
const cuff=(p,a)=>{if(a===ARMS.L)return cuffL(p);const v=unit(sub(a.w,a.e)),x=dot(sub(p,a.e),v);return smax(cone(p,add(a.e,v,FORE-.05),add(a.e,v,FORE+.03),.0345,.0305),abs(x-FORE-.003)-.024,.005);};
// ---- Her legs: slim, in net tights. Black shorts just below the hem.
const calf=(l,t)=>lerp(l.k,l.a,t),legAt=(p,l)=>{let o=smin(cone(p,l.h,l.k,.0720,.0490),cone(p,l.k,l.a,.0455,.0350),.035);o=smin(o,cone(p,add(calf(l,.16),[0,0,-.006]),add(calf(l,.42),[0,0,-.006]),.0450,.0440),.04);return o;};
const legs=p=>smin(legAt(p,LEGS.R),legAt(p,LEGS.L),.006),thighAt=(p,l)=>{const d=sub(l.k,l.h);return dot(sub(p,l.h),d)/dot(d,d);};
const SHORT=.42,shorts=p=>{const b=B(p),w=noise(p[0]*9,p[1]*9,p[2]*9),seat=smax(smin(TORSO(b),egg(b,[0,-.045,-.050],[.140,.095,.088]),.04)-.005,b[1]-.02,.01),leg=l=>{const t=thighAt(p,l);return smax(cone(p,l.h,l.k,.0790,.0640)+.0060*crease(t*13+b[0]*12+1.5*w)*step(-.1,.08,t),(t-SHORT)*THIGH,.004);};return smin(smin(leg(LEGS.R),leg(LEGS.L),.012),seat,.045)+cloth(p,.6);};
const legUv=p=>{const near=k=>{const l=LEGS[k];return min(cone(p,l.h,l.k,.09,.06),cone(p,l.k,l.a,.06,.046));},k=near('L')<near('R')?'L':'R',l=LEGS[k],low=cone(p,l.k,l.a,.06,.046)<cone(p,l.h,l.k,.09,.06),[a,b]=low?[l.k,l.a]:[l.h,l.k],d=unit(sub(b,a)),x=dot(sub(p,a),d),r=sub(p,add(a,d,x)),f=unit(add([0,0,1],d,-d[2])),s=cross(d,f);return [atan2(dot(r,s),dot(r,f))*.060+(k==='L'?2:0),x+(low?THIGH:0)];};
// ---- Her boots, after the author's picture: a round furry shaft to the calf, a furry foot, a thin flat black sole 25 cm long. In a boot: x across, y up from the ground, z to the toe, in metres.
const BOOT=(()=>{const o={};for(const k of ['R','L']){const l=LEGS[k],up=unit(sub(l.k,l.a)),g=[.10,k==='L'?-.06:.02,1],f=unit(add(g,up,-dot(g,up))),z=unit(add(f.map(n=>n*.93),up,-.37)),y=unit(add(up.map(n=>n*.93),f,.37));o[k]={a:l.a,x:cross(y,z),y,z,up};}return o;})();
const inBoot=(p,k)=>{const o=BOOT[k],r=sub(p,o.a);return [dot(r,o.x),dot(r,o.y)+.070,dot(r,o.z)];},ofBoot=(q,k)=>{const o=BOOT[k];return add(add(add(o.a,o.x,q[0]),o.y,q[1]-.070),o.z,q[2]);};
const SHAFT=.190,bootCore=(p,k)=>{const q=inBoot(p,k),o=BOOT[k],t=dot(sub(p,o.a),o.up);let d=smax(cone(p,add(o.a,o.up,-.02),add(o.a,o.up,SHAFT+.03),.0590,.0630),t-SHAFT,.012);d=smin(d,cone(q,[0,.040,-.030],[0,.034,.105],.0480,.0440),.030);d=smin(d,egg(q,[0,.030,.115],[.047,.040,.056]),.02);return smax(d,.004-q[1],.004);};
const sole=(p,k)=>{const q=inBoot(p,k),m=[q[0],q[2]];const a=clamp((m[1]+.030)/.145);return smax(hypot(m[0],m[1]+.030-.145*a)-mix(.0470,.0500,step(.2,.9,a)),abs(q[1]+.001)-.0065,.003);};
// ---- What her hair falls on.
const bed=p=>p[1]-cushion(p[0],p[2]);
const hairShell=q=>{const y=q[1],top=step(14,20,y);return smin(mass(q)-mix(.16,.42,top),egg(q,[0,9.5,-3.4],[6.4,6,5.9]),1.5);};
// Where it starts, by the angle round the head from the front.
const hairline=a=>a<.80?mix(17.4,17.0,step(.2,.8,a)):a<1.25?mix(17.0,8.5,step(.78,1.10,a)):mix(8.5,3.2,step(1.25,1.9,a));
const box=(pts,m)=>[[0,1,2].map(i=>min(...pts.map(p=>p[i]))-m),[0,1,2].map(i=>max(...pts.map(p=>p[i]))+m)],headBox=(lo,hi)=>box([0,1,2,3,4,5,6,7].map(n=>W([n&1?hi[0]:lo[0],n&2?hi[1]:lo[1],n&4?hi[2]:lo[2]])),0);

part('head',()=>{solid(skin,headBox([-7.6,-6.5,-9.5],[7.6,22,10.4]),ONLY?.0032:.0026,{kind:KIND.face,bones:headBones,uv:p=>artAt(H(p)),keep:p=>{const q=H(p),b=B(p);return !(q[1]>15.5&&q[2]<-2)&&!(q[1]>6&&q[2]<-5)&&(q[1]>2||b[1]>TALL-.075);}});});
// ---- Steel, all of it running into her skin: the hoop through the wing of the right nostril (a whole ring, half of it inside), the horseshoe whose ends come out of the nostrils, the bar at the outer end of the left eyebrow.
part('steel',()=>{const on=()=>two('head','head',0),tube=(pts,r,n=14)=>wire(pts.map(W),r*CM,KIND.steel,on,n,7),bead=(q,r)=>{const c=W(q),top=[];for(let i=0;i<=8;i++){const g=i/8*PI,k=max(.03,sin(g));top.push({p:add(c,HEAD.U,cos(g)*r*CM),out:HEAD.F,w:k*r*CM,t:k*r*CM});}sweep(top,10,{kind:KIND.steel,bones:on});};
 // The skin at a place of the face art: u round the head, y up.
 const surf=(u,y,o=0)=>{const g=u/10.2,at=r=>[sin(g)*r,y,cos(g)*r-2.2];let r=14;while(r>0&&face(at(r))>0)r-=.01;const p=at(r),n=grad(face,p,.02);return add(p,n,o);};
 {const c=[-1.43,7.52,7.62],r=.50,side=unit([1,0,.50]),up=unit([.10,1,.22]),pts=[];for(let i=0;i<=28;i++){const g=i/28*2*PI;pts.push(add(add(c,side,cos(g)*r),up,sin(g)*r));}let was=face(pts.at(-2));for(const p of pts){const d=face(p);if((d<0)!==(was<0))console.log('hoop meets skin at',round(p).toFixed(2),p[1].toFixed(2));was=d;}tube(pts,.046,44);}
 for(const s of [1,-1]){let z=10;while(face([.45*s,6.60,z])>0)z-=.01;const b=[.45*s,6.60,z+.13];tube([[.16*s,7.62,7.95],[.34*s,7.42,8.02],[.47*s,7.05,mix(8.05,b[2],.6)],b],.048,10);bead(b,.115);}
 for(const [u,y] of [[5.25,13.02],[5.42,11.98]]){bead(surf(u,y,.055),.135);}});
// Which shapes belong to the arm that moves: they shade the rest of her only a little, or she keeps a black patch where the arm has been.
const MOVES=new Set();
part('body',()=>{tell('head');
 solid(hoodie,[[-.80,.33,-.22],[.10,.95,.30]],.0106,{kind:KIND.hoodie,bones:hoodieBones,uv:p=>{const b=B(p);return [atan2(b[0],b[2])*.15,b[1]];}});
 solid(sleeveL,box([ARMS.L.s,ARMS.L.e,ARMS.L.w],.085),.0092,{kind:KIND.hoodie,bones:p=>armBones(p,'L'),uv:()=>[.5,.5]});MOVES.add(solids.length-1);
 solid(band,[[-.14,.33,-.20],[.10,.76,.20]],.0080,{kind:KIND.rib,bones:()=>two('still','still',0),uv:p=>{const b=B(p);return [atan2(b[0],b[2])*.15,b[1]];}});
 for(const k of ['R','L']){const a=ARMS[k],v=unit(sub(a.w,a.e)),e=unit(cross(v,[.3,.2,.93])),f=cross(v,e);solid(p=>cuff(p,a),box([a.w,add(a.w,v,-.03),add(a.w,v,.03)],.045),.0052,{kind:KIND.rib,bones:p=>armBones(p,k),uv:p=>{const r=sub(p,a.w);return [atan2(dot(r,e),dot(r,f))*.033,dot(r,v)];}});if(k==='L')MOVES.add(solids.length-1);}
 solid(shorts,[[-.14,.30,-.23],[.34,.76,.36]],.0115,{kind:KIND.shorts,bones:()=>two('still','still',0),uv:legUv,keep:p=>p[0]>-.095});
 solid(legs,box([LEGS.R.k,LEGS.L.k,lerp(LEGS.R.h,LEGS.R.k,.3),lerp(LEGS.L.h,LEGS.L.k,.3),calf(LEGS.R,.6),calf(LEGS.L,.6)],.085),.0096,{kind:KIND.tights,bones:()=>two('still','still',0),uv:legUv,keep:p=>['L','R'].every(k=>thighAt(p,LEGS[k])>.28||hypot(...sub(p,LEGS[k].k))<.15)&&['L','R'].every(k=>hypot(...sub(p,LEGS[k].a))>.12)});
 for(const k of ['R','L']){const o=BOOT[k],b=box([ofBoot([0,0,-.08],k),ofBoot([0,0,.17],k),ofBoot([0,.08,.17],k),add(o.a,o.up,SHAFT)],.075);
  solid(p=>bootCore(p,k),b,.0130,{kind:KIND.fur,bones:()=>two('still','still',0),uv:p=>{const q=inBoot(p,k);return [atan2(q[0],q[2])*.06,q[1]];}});
  solid(p=>sole(p,k),box([ofBoot([0,0,-.08],k),ofBoot([0,0,.17],k)],.055),.0062,{kind:KIND.sole,bones:()=>two('still','still',0)});}
 for(const k of ['R','L']){const a=ARMS[k],pts=[lerp(a.e,a.w,.8),a.w,...HANDS[k].all.flatMap(f=>f.pts)];solid(p=>armSkin(p,k),box(pts,.022),.0040,{keep:p=>dot(sub(p,a.e),unit(sub(a.w,a.e)))>FORE*.86||min(palm(p,HANDS[k]),fingers(p,HANDS[k]))<.006,kind:KIND.skin,bones:p=>armBones(p,k),uv:p=>fingerUv(p,k)});if(k==='L')MOVES.add(solids.length-1);}
 // Her weed pen, lower end first. uv: the way round it, and how far along, in centimetres from its middle. The stones, rings, oil and mouthpiece are painted (raia-paint.js).
 {const from=V.length,rows=[[0,.05],[0,.38],[.06,.50],[.22,.57],[2.4,.575],[4.7,.575],[6.9,.57],[7.0,.51],[7.5,.51],[7.56,.49],[8.7,.49],[8.74,.52],[9.15,.52],[9.2,.48],[10.1,.45],[10.5,.40],[10.6,.33],[10.6,.05]];
  sweep(rows.map(([x,r],i)=>({p:add(PEN.c,PEN.t,(x-5.3)/100+i*1e-7),out:PEN.n,w:r/100,t:(x>9.3?r*mix(1,.62,(x-9.3)/1.3):r)/100})),20,{kind:KIND.pen,bones:()=>two('pen','pen',0)});rows.forEach(([x],i)=>{for(let j=0;j<=20;j++)V[from+i*21+j].uv=[j/20*2*PI-PI,x-5.3];});}
 // Her phone: a plain case, and the screen on the side she looks at. uv: across and up, in centimetres.
 {const b=()=>two('phone','phone',0),[hw,hh,ht]=PHONE.half,shape=g=>(abs(cos(g))**7+abs(sin(g))**7)**(-1/7),slab=(rows,kind)=>{const from=V.length;/* never two rows at the very same height: a row without a direction falls in on itself */sweep(rows.map(([z,k],i)=>({p:add(PHONE.c,PHONE.n,z+i*4e-6),out:PHONE.y,w:hw*k,t:hh*k})),48,{kind,bones:b,shape});rows.forEach(([z,k,nz],i)=>{for(let j=0;j<=48;j++){const v=V[from+i*49+j],r=sub(v.p,PHONE.c),x=dot(r,PHONE.x),y=dot(r,PHONE.y);v.uv=z>0&&kind===KIND.phone?[0,-3]:[x*100,y*100];v.n=unit(add(v.n.map(n=>n*sqrt(1-nz*nz)),PHONE.n,nz));}});};
  slab([[-ht,.02,-1],[-ht,.955,-1],[-ht*.75,.99,-.6],[0,1,0],[ht*.8,.995,.5],[ht,.97,1],[ht,.002,1]],KIND.phone);slab([[ht+.0003,.93,1],[ht+.0003,.002,1]],KIND.screen);}
 // The two strings of the hood, hanging to the side she lies on.
 {const b0=()=>two('chest','chest',0),clear=p=>{for(let i=0;i<6;i++)p=add(p,grad(hoodie,p,.003),max(0,.0018-hoodie(p)));return p;},on=(l,h)=>{let z=.3;while(z>-.05&&hoodie(P([l,h,z]))>0)z-=.0005;return P([l,h,z+.0018]);};
  for(const [l,k] of [[.022,.125],[-.024,.105]]){const pts=[0,.2,.45,.7,1].map(t=>on(l-.035*t*t-.006*t,TALL-.052-k*t));wire(curve(pts,20).map(clear),.0017,KIND.cord,b0,30,5);const a=clear(pts.at(-1)),c=clear(add(a,unit(sub(pts[4],pts[3])),.014));wire([a,c],.0022,KIND.steel,b0,3,6);}}
});
// ---- Hair and fur as flat strips: three points across. kind, id 0-15 (which pattern of strands), thin 0-1 (gaps between the strands), dark (lower layers).
const STRIPS=[];
const strip=(pts,half,{kind,out,thin=0,dark=1,hang=()=>0,bones,v=k=>k,round=.085,slim=()=>1})=>{const L=pts.length,base=V.length,id=STRIPS.length*7%16-8;STRIPS.push([base,L]);
 pts.forEach((p,i)=>{const k=i/(L-1),d=unit(sub(pts[min(L-1,i+1)],pts[max(0,i-1)]));let o=out(p,i);o=unit(add(o,d,-dot(o,d)));const s=cross(o,d),w=half*slim(k);for(const j of [-1,0,1]){const at=add(add(p,s,j*w),o,-j*j*w*w/2/round);V.push({p:at,n:d,soft:unit(add(o,s,j*w/round)),b:bones(k),uv:[id+.01+.49*(j+1),v(k)],kind,hang:hang(k),shade:thin,dark,ao:1});}});
 for(let i=0;i<L-1;i++)for(const k of [0,1]){const a=base+i*3+k,b=a+3;T.push([a,a+1,b],[a+1,b+1,b]);}};
part('cap',()=>{const cap=p=>{const q=H(p),a=atan2(abs(q[0]),q[2]);return smax(hairShell(q)+.05*crease(a*9+noise(q[1]*.3,a*3,2)),(hairline(a)-q[1])*.8,.5)*CM;};
 solid(cap,headBox([-8.4,2.5,-11],[8.4,24,9]),.0070,{kind:KIND.hair,bones:()=>two('head','head',0),uv:p=>{const q=H(p);return [atan2(q[0],q[2])*2.2,clamp((22-q[1])/50)];}});});
part('strips',()=>{const DOWN=headwise([0,-1,0]),shell=p=>hairShell(H(p))*CM,MID=W([0,11,-1]),outward=p=>unit(sub(p,[MID[0],clamp(p[1],MID[1]-.30,MID[1]),MID[2]]));
 const things=[p=>face(H(p))*CM,neck,hoodie,p=>armSkin(p,'R'),p=>cuff(p,ARMS.R),bed],block=p=>{let d=1;for(const f of things)d=min(d,f(p));return d;};
 const push=(p,r,f=block)=>{for(let i=0;i<4;i++){const d=f(p)-r;if(d>=0)break;p=add(p,grad(f,p,.002),-d);}return p;};
 const onto=(q,f)=>{for(let i=0;i<8;i++)q=add(q,grad(f,q,.05),-f(q));return q;},smooth=(pts,n)=>{for(let j=0;j<n;j++)pts=pts.map((p,i)=>i&&i<pts.length-1?p.map((x,k)=>x*.5+(pts[i-1][k]+pts[i+1][k])*.25):p);return pts;};
 const even=(pts,n)=>curve(pts,n),lock=(pts,half,{thin=0,dark=1,hang=.2,free=1,n=13}={})=>strip(even(pts,n),half,{kind:KIND.hair,out:outward,thin,dark,hang:k=>hang*k*k,bones:k=>two('head','still',free*step(.35,1,k)),slim:k=>mix(.62,1,step(0,.22,k))*mix(1,.72,step(.6,1,k))});
 // root: on the scalp, in centimetres; long: metres; back: how much it is swept behind her; lift: how far it lies over the cap.
 const fall=(root,long,half,{back=0,lift=.1,fore=0,mid=0,...more}={})=>{const ds=.022,n=Math.round(long/ds);let q=onto(root,q=>hairShell(q)-lift),v=unit([q[0]*.8+(mid?0:q[0]>0?.4:-.4),-.3,-.1-back*.4]),p=W(q);const pts=[p];
  for(let i=1;i<=n;i++){q=H(p);const free=step(9.5,4.5,q[1]),side=mid?clamp(q[0]/mid,-1,1):q[0]>0?1:-1,g=unit([mix(.10*side,DOWN[0]*(mid?mix(1,.75,step(-mid,mid,q[0])):q[0]>0?.75:1),free)+(q[1]>17?side*.8:0),mix(-1,DOWN[1],free),-back*(.35+.5*free)+fore*free]);v=unit(add(v.map(x=>x*.45),g,.55));p=add(p,way(v),ds);
   if(H(p)[1]>5)p=push(p,CM*lift,shell);p=push(p,.0025+lift*CM*.5);const l=sub(p,pts.at(-1));p=add(pts.at(-1),unit(l),ds);v=unit(headwise(l));pts.push(p);}
  lock(smooth(pts,5).map((p,i)=>i?push(p,.0015+lift*CM*.3):p),half,more);};
 // The under layer, all round the back and sides, long and darker.
 for(let i=0;i<56;i++){const a=mix(1.12,PI,((i>>1)+.5)/28)*(i%2?1:-1)+A(-.05,.05),y=A(11,15);fall([sin(a)*7.2,y,cos(a)*8.2-1],A(.26,.34),A(.0105,.0140),{back:.15,lift:.05,dark:.62});}
 // The upper layer, from the part down the middle.
 for(let i=0;i<104;i++){const s=i%2?1:-1,z=mix(4.4,-9.6,((i>>1)+A(.2,.8))/52),x=s*A(.08,.5),y=21.4-.06*(z+1)**2;fall([x,y,z],A(.31,.43)*mix(.90,1,step(4,-4,z)),A(.0100,.0145),{back:s>0?.42:.12,lift:A(.10,.38),dark:A(.86,1),thin:A(0,.25)});}
 // Shorter layers round the face: they cover the temples and run along the edge of the cheek.
 for(let i=0;i<30;i++){const s=i%2?1:-1,k=(i>>1)/14,a=mix(s>0?.90:.84,1.36,k);fall([sin(a)*6.9*s,A(15,17.8),cos(a)*8],mix(.16,.28,k)*A(.92,1.08),A(.0070,.0105),{back:s>0?mix(.12,.45,k):0,fore:s>0?0:.06,lift:A(.10,.35),hang:.4,thin:A(.15,.5)});}
 // Close behind her upper cheek, so nothing bare shows between the jaw and the hair.
 for(let i=0;i<14;i++){const a=mix(1.08,1.75,(i+.5)/14);fall([sin(a)*6.9,A(11,14),cos(a)*7.6-.4],A(.20,.30),A(.0085,.0115),{back:mix(.02,.22,i/13),lift:.05,hang:.3,dark:.78});}
 // Loose strands over everything: mostly gaps.
 for(let i=0;i<34;i++){const s=i%2?1:-1,z=A(-8,4);fall([s*A(.3,1.5),21,z],A(.22,.42),A(.010,.016),{back:s>0?A(.2,.5):A(0,.15),lift:A(.35,.75),hang:.7,thin:1});}
 // Her bangs: straight and wispy, a little apart in the middle, down to the eyebrows, longer at the sides. They leave the steel in her eyebrow free.
 for(const [count,thin,o] of [[26,.30,0],[22,.72,.14]])for(let i=0;i<count;i++){const s=mix(-1,1,(i+.5)/count)+A(-.012,.012),x=s*6.3,a=abs(x),gap=exp(-((x/.9)**2)),long=step(x>0?5.5:4.5,6.2,a),lean=-.55*(1-long)*(x>3?.3:1)+.75*Math.sign(x)*exp(-a/1.3);let end=mix(12.3,11.4,step(1,4,a))+A(-.5,.7)+1.2*gap*A(.2,1);end=mix(end,x>0?8.6:7.2,long);if(x>3.3&&x<5.9)end=max(end,13.1+A(0,.4));
  const ex=x*1.03+lean+(x>5.3?.75:0)+A(-.2,.2),rows=[[x*.30,21.6-a*.05,1.6,.05],[x*.62,20.6-a*.10,4.2,.34],[x*.86,mix(18.6,17.6,a/6),6.3,.50],[mix(x,ex,.35),mix(17.2,end,.45),7.2,.46],[mix(x,ex,.75),mix(17.2,end,.78),7.2,.34],[ex,end,7.2,.20]];
  lock(rows.map(([X,Y,Z,l],j)=>onto([X,Y,Z],q=>(j<2?hairShell(q)-l+.2-o:mass(q)-l-o))).map(W),A(.0062,.0088),{thin,hang:.35,free:0,n:9,dark:o?1:.85});}
 tell('hair');
 // The fur: tufts all over each boot, lying down the shaft and towards the toe, longer and every way round the turned-over top.
 for(const k of ['R','L']){const o=BOOT[k],core=p=>bootCore(p,k),still=()=>two('still','still',0),near=new Map(),GAP=.0165,key=p=>p.map(n=>floor(n/GAP)),free=p=>{const [a,b,c]=key(p);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let m=-1;m<2;m++)for(const q of near.get([a+i,b+j,c+m].join())||[])if(hypot(...sub(p,q))<GAP)return false;const s=[a,b,c].join();near.has(s)||near.set(s,[]);near.get(s).push(p);return true;};
  const tuft=(p,n,dir,long,lift,half,dark)=>{const d=unit(add(dir,n,-dot(dir,n))),pts=[];for(let i=0;i<4;i++){const s=i/3;let q=add(add(p,d,long*s),n,.002+long*(lift*s-lift*.75*s*s));const c=core(q)-.003-.012*s*(1-s);if(c<0)q=add(q,grad(core,q,.004),-c);const u=bed(q)-.004;if(u<0)q=[q[0],q[1]-u,q[2]];pts.push(q);}strip(pts,half,{kind:KIND.fur,out:()=>n,bones:still,thin:A(.1,.5),dark,round:.06,hang:k=>.10*k*k});};
  for(let i=0;i<9000;i++){let p=ofBoot([A(-.075,.075),A(0,.30),A(-.13,.18)],k);const d=core(p);if(abs(d)>.05)continue;for(let j=0;j<4;j++)p=add(p,grad(core,p,.003),-core(p));const q=inBoot(p,k);if(q[1]<.007||abs(core(p))>.002)continue;const t=dot(sub(p,o.a),o.up);if(t>SHAFT-.004||!free(p))continue;const n=grad(core,p,.006),fore=step(.02,.09,q[2])*step(.11,.07,q[1]),w=A(-.35,.35);
   tuft(p,n,add(add(add(o.up.map(x=>-x*(1-.75*fore)),o.z,.95*fore-.12*(1-fore)),o.y,-.35*fore),o.x,w),A(.040,.056),A(.35,.6),A(.0100,.0135),A(.8,1));}
  for(let i=0;i<78;i++){const g=i/78*2*PI*3+A(-.1,.1),r=i%3,e=unit(add(o.x.map(x=>x*cos(g)),unit(cross(o.up,o.x)),sin(g))),p=add(add(o.a,o.up,SHAFT-.006-.010*(r===2?1:0)),e,.058);
   if(r===2)tuft(p,e,add(o.up.map(x=>-x),o.x,A(-.4,.4)),A(.050,.064),.95,.0135,1);else{const d=unit(add(add(o.up,e,r?1.1:.35),o.x,A(-.3,.3))),pts=[0,1,2,3].map(j=>add(add(p,d,.050*j/3),o.up,-.016*(j/3)**2*(r?2:.6)));strip(pts,.0125,{kind:KIND.fur,out:()=>unit(add(e,o.up,-.3)),bones:still,thin:.35,dark:1,round:.06,hang:k=>.15*k*k});}}}
 // Down the middle of the back, where the hair of both sides parts over her neck: made last, so everything above keeps its own chance numbers.
 for(let i=0;i<68;i++){const t=(i+.5)/68*2-1,k=.5+.5*t*(.55+.45*t*t),x=mix(-5,7,k)+A(-.15,.15),y=A(12,18);fall([x,y,-9.5],A(.31,.41),A(.0110,.0150),{mid:5,back:mix(.10,.46,k),lift:A(.05,.22)+.1*k,dark:A(.78,.95),thin:A(0,.12)});}
});
// How open each point is, felt along its own direction among all the soft shapes and the cushion. Strips feel along the way their flat side faces, not along the strand.
{tell('fur');solids.push([bed,[-1,.2,-1],[1,.44,1]]);const far=(p,lo,hi)=>hypot(...[0,1,2].map(i=>max(lo[i]-p[i],p[i]-hi[i],0))),all=(p,but)=>{let d=1;for(const [i,[f,lo,hi]] of solids.entries()){if(but&&MOVES.has(i))continue;const o=far(p,lo,hi);if(o<d)d=min(d,o>.05?o:f(p));}return d;};
 for(const v of V){let o=0;const n=v.soft||v.n,p=v.soft?add(v.p,n,.004):v.p,own=v.b[0][0]>=bone('arm')||v.b[1][0]>=bone('arm')&&v.b[1][1]>.5,near=v.kind===KIND.hoodie&&!own;for(const [h,k] of [[.008,.9],[.02,.8],[.045,.6],[.09,.4]]){const q=add(p,n,h);o+=k*max(0,h-(near?.9*all(q,true)+.1*all(q):all(q)))/h;}v.ao=clamp(1-o*.42,({[KIND.hair]:.62,[KIND.hoodie]:.3,[KIND.shorts]:.3,[KIND.tights]:.3,[KIND.fur]:.4,[KIND.steel]:.6,[KIND.screen]:1,[KIND.pen]:.85})[v.kind]??.18,1);/* her left sleeve turns its dark side to the light as she reaches */if(own&&v.kind===KIND.hoodie)v.ao=mix(v.ao,1,.72);v.ao*=v.dark??1;}tell('shade');}
// The strips go thinner by steps along them, never by neighbours, which would knot them together.
const CELL={[KIND.face]:.0085,[KIND.hair]:.012,[KIND.skin]:.0095,[KIND.hoodie]:.019,[KIND.rib]:.014,[KIND.shorts]:.021,[KIND.tights]:.019,[KIND.fur]:.030,[KIND.sole]:.016,[KIND.steel]:.0016,[KIND.cord]:.006,[KIND.phone]:.010,[KIND.screen]:.010,[KIND.pen]:.0045};
const thinned=(o,every)=>{const last=o.parts.at(-1);if(last[0]!=='strips')return o;o.ix.length=last[1];for(const [b,L] of STRIPS){const on=[];for(let i=0;i<L-1;i+=every)on.push(i);on.push(L-1);for(let j=0;j<on.length-1;j++){const p=b+on[j]*3,q=b+on[j+1]*3;if(every===1)for(const k of [0,1])o.ix.push(p+k,p+k+1,q+k,p+k+1,q+k+1,q+k);else o.ix.push(p,p+2,q,p+2,q+2,q);}}last[2]=o.ix.length-last[1];return o;};
const coarse=(big,every)=>thinned(coarser(v=>v.soft?0:big*CELL[v.kind]),every),FAR=coarse(1.15,2),TINY=coarse(1.95,4);
order('far',FAR);order('tiny',TINY);
settle(thinned(slimmer(ONLY?.00005:.0008,v=>{/* soft cloth may be built of fewer pieces than her face and hands */const fine=[KIND.hoodie,KIND.rib,KIND.shorts,KIND.tights,KIND.fur,KIND.sole].includes(v.kind)?.5:1.6;return [.0042*fine,(v.kind===KIND.face||v.kind>=KIND.steel?.5:v.kind===KIND.hair?.3:.8)*fine];}),1),FAR,TINY);
write(new URL('raia.bin',OUT),FAR,TINY,undefined,[4,4,5]);
