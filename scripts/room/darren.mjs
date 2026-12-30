// Models Darren, who sits on the torn couch, after the author's photos of him. Writes shared/book/room/darren.bin and darren.webp (its paint is darren-paint.mjs).
// Run: node scripts/room/darren.mjs [log]. He is sculpted sitting upright, feet flat, his fists closed round something upright, in his own measures (facing +z, +x to his left),
// and stays in them: the bones turn him into the room. Measures: darren-rig.js. Tools: sculpt.mjs.
import {hairline} from './darren-paint.mjs';
import {V,T,solids,part,tell,solid,sweep,curve,coarser,slimmer,settle,order,write,grad,hypot,min,max,abs,sin,cos,PI,exp,sqrt,floor,atan2,clamp,mix,step,add,sub,dot,cross,unit,lerp,A,noise,smin,smax,ball,egg,cone,stack} from './sculpt.mjs';
import {BONES,KIND,JOINTS,ARM,MOUTH,UPPER} from '../../shared/book/room/darren-rig.js';import {FACE,MORE} from '../../shared/book/room/darren-paint.js';
const OUT=new URL('../../shared/book/room/',import.meta.url);
const bone=n=>BONES.indexOf(n),two=(a,b,t)=>[[bone(a),1-t],[bone(b),t],[0,0],[0,0]],only=n=>()=>two(n,n,0),flip=([x,y,z])=>[-x,y,z];
const crease=t=>(1-abs(sin(t)))**2.6;

// ---- The head, in centimetres from the chin (a little smaller than real ones).
const CM=.01074,HEAD=[0,1.053,.034],H=p=>[(p[0]-HEAD[0])/CM,(p[1]-HEAD[1])/CM,(p[2]-HEAD[2])/CM],W=p=>[HEAD[0]+p[0]*CM,HEAD[1]+p[1]*CM,HEAD[2]+p[2]*CM];
const LIPS=(MOUTH[1]-HEAD[1])/CM,WIDE=1.98,slit=x=>LIPS-.05*exp(-((x/.45)**2))+.07*exp(-(((abs(x)-.95)/.6)**2))+.022*x*x+.035*x+.20*step(.6,2.1,x);
const skull=q=>egg(q,[0,14.4,-1.3],[7.15,8.2,8.9]);
// A long oval: full cheeks, a broad jaw with soft corners, a round chin.
const mass=q=>{const m=[abs(q[0]),q[1],q[2]];let d=skull(q);d=smin(d,egg(q,[0,9.6,.9],[6.5,8.4,7.0]),2.6);d=smin(d,egg(q,[0,6.1,1.4],[5.75,5.3,5.9]),2.4);d=smin(d,egg(m,[3.1,4.8,.8],[2.0,2.5,3.1]),2.6);return smin(d,egg(q,[0,1.80,4.1],[2.95,1.85,2.75]),2.4);};
function face(q){const m=[abs(q[0]),q[1],q[2]];let d=mass(q);d=smin(d,egg(m,[3.7,9.0,4.1],[2.3,1.5,2.4]),2.2);
 // Heavy straight brow bones, close over the eyes.
 d=smin(d,egg(m,[2.7,12.6,5.7],[2.7,.95,1.5]),1.9);
 d=smax(d,-egg(m,[3.15,10.95,9.2],[2.2,1.25,2.5]),1.3);d=smin(d,egg(m,[3.15,10.95,5.8],[1.85,1.3,1.6]),.35);d=smin(d,egg(m,[3.05,11.8,6.35],[2.0,.58,1.15]),.7);
 // A straight nose with a round tip.
 let n=cone(q,[0,12.2,6.9],[0,9.2,8.7],.56,.76);n=smin(n,egg(q,[0,8.15,9.1],[1.15,1.05,1.12]),.9);n=smin(n,egg(m,[1.14,7.85,7.8],[.80,.70,1.0]),.7);n=smax(n,-egg(m,[.60,7.3,8.3],[.36,.27,.5]),.25);d=smin(d,n,1.1);
 // Lips: the upper one thin, the lower one fuller; between them a crease.
 let l=smin(egg(m,[.62,4.86,7.15],[.92,.27,.72]),egg(m,[1.25,4.70,6.85],[.92,.23,.66]),.45);l=smin(l,egg(q,[0,3.86,7.1],[1.25,.46,.84]),.16);l=smin(l,egg(m,[.95,3.95,6.85],[.92,.38,.74]),.35);d=smin(d,l,.6);return smax(d,-egg([q[0],q[1]-slit(q[0])+LIPS,q[2]],[0,LIPS,8.55],[1.65,.09,.8]),.16);}
const neck=p=>smin(cone(p,[0,.97,-.022],[0,1.13,-.006],.0605,.0565),stack([[.93,.13,.062],[.99,.092,.060],[1.026,.069,.060],[1.06,.059,.057],[1.22,.03,.03]])(p),.025);
const EAR=[6.75,10.1,-1.0],ear=q=>{const a=abs(q[0])-EAR[0]-.38*(-.9-q[2]),e=[a,q[1]-EAR[1],q[2]-EAR[2]+.12*(q[1]-EAR[1])];let d=egg(e,[.1,.3,0],[.66,2.6,1.6]);d=smax(d,-egg(e,[.80,.40,.25],[.72,1.85,.98]),.2);d=smin(d,egg(e,[.30,.35,-.30],[.34,1.05,.26]),.2);return smin(d,egg(e,[-.05,-2.05,.45],[.5,.8,.7]),.4);};
const headSkin=p=>{const q=H(p);return smin(smin(face(q),ear(q),.45)*CM,neck(p),.016);};
// Where a point lies in the face art: round the head, and up it.
const round=q=>atan2(q[0],q[2]+2.2)*10.2,artAt=q=>[clamp(round(q)/FACE.wide/2+.5)*6,q[2]<-2.5?6:clamp((FACE.top-q[1])/(FACE.top-FACE.low))*6];
// The chin's own bone: all of what is below the lips; past the corners of the mouth the skin stretches, up to the hinge by the ear.
const chin=(q,side=0)=>{const x=abs(q[0]),out=max(0,x-WIDE+max(0,6-q[2])*.35),c=mix(slit(min(x,3)),7.4,step(6.4,-1,q[2])*step(0,3,out)),g=sqrt(max(0,1-(x/WIDE)**2))*step(5,6.5,q[2]),t=c-q[1],k=(.5-.5*g)*(1-step(0,1.5+.9*step(0,2.6,out),abs(t)));return ((side||t)>0?1-k:k)*step(-1.6,2.6,q[2]);};
const headBones=(p,q=H(p),k=chin(q))=>{const t=step(1.014,1.082,p[1]+(p[2]+.007)*.3);k*=step(.96,1,t);return k>.004?two('head','jaw',k):two('chest','head',t);};

// ---- Clothes and body.
const cloth=(p,s=1)=>{const w=noise(p[0]*7,p[1]*5,p[2]*7);return .0035*s*noise(p[0]*13+w,p[1]*9,p[2]*13)+.0016*s*noise(p[0]*31,p[1]*23+w*2,p[2]*31);};
// An average, solid build: broad shoulders, the chest a little ahead of a flat stomach, the waist narrower than the ribs.
const TORSO=stack([[.40,.189,.146,-.016],[.47,.184,.139,-.014],[.54,.171,.122,-.009],[.61,.161,.108,-.004],[.68,.163,.107,-.001],[.77,.174,.115,.003],[.86,.187,.122,.005],[.925,.191,.115,0],[.974,.186,.105,-.005],[1.002,.160,.094,-.007],[1.022,.121,.085,-.007],[1.040,.088,.077,-.006],[1.058,.073,.070,-.006]]);
const S=JOINTS.shoulder,ARMS={L:{s:S,e:ARM.elbow,w:ARM.wrist,f:ARM.fist},R:{s:flip(S),e:flip(ARM.elbow),w:flip(ARM.wrist),f:flip(ARM.fist)}};
const upOf=(p,a)=>dot(sub(p,a.s),unit(sub(a.e,a.s)))/UPPER;
// Sleeves pushed up to the elbow, in rolls that get closer towards their end.
const SLEEVE=.262,sleeve=(p,a)=>{const u=unit(sub(a.e,a.s)),x=dot(sub(p,a.s),u),k=step(.10,.24,x),g=atan2(p[2]-a.s[2]-u[2]*x,(p[0]-a.s[0]-u[0]*x)*(a.s[0]>0?1:-1));let d=cone(p,add(a.s,[-a.s[0]*.16,-.016,0]),add(a.s,u,SLEEVE+.03),.057,.0585);
 const w=1.5*noise(p[0]*13,p[1]*11,p[2]*13)+.7*sin(g+x*9);d+=(.0085*k+.0025)*(1-abs(sin(x*mix(28,54,k)+w)))**1.5-.0048*k-.003*sin(g*3+x*20)*step(.02,.1,x)+.010*step(SLEEVE-.028,SLEEVE-.016,x);return smax(d,x-SLEEVE,.007);};
// The body of the shirt ends in a short stub; the sleeve itself is a shape of its own that comes out of it, so an arm can lift off his side.
const shoulder=(p,a)=>{const u=upOf(p,a);return smax(sleeve(p,a)+.005*step(.22,.36,u),(u-.42)*UPPER,.03);},sleeveOut=(p,a)=>{const u=upOf(p,a);return max(sleeve(p,a)+.004*(1-step(.14,.32,u))+cloth(p,.4),(.10-u)*UPPER);};
const pit=p=>exp(-((abs(p[0])-.19)**2+(p[1]-.86)**2)/.005);
// The neck hole, lower in front.
const neckline=p=>1.047-.033*step(-.05,.08,p[2]);
const HEM=p=>{const a=abs(atan2(p[0],p[2]));return mix(.540,.470,step(.55,1.5,a))-.035*step(1.7,2.7,a)+.004*sin(a*7);};
const shirt0=p=>{const y=p[1],a=atan2(p[0],p[2]),w=noise(p[0]*4,y*2.6,p[2]*4),hang=1-step(.60,.92,y),front=step(-.02,.10,p[2]);let d=TORSO(p);
 d+=hang*(.0042*sin(a*5+2.6*w+y*4)+.003*sin(a*9-y*7+3*w));
 // Loose cloth, straight down: a few long soft pulls from the shoulders, a small fold or two at the waist, nothing that rounds out.
 const f=y+.16*p[0]+.012*w;d+=front*(.0045*exp(-(((f-.70)/.010)**2))*step(.02,.09,p[0])+.0045*exp(-(((y-.20*p[0]-.625+.012*w)/.009)**2))*step(.05,-.05,p[0]));
 d+=.0035*sin((abs(p[0])*.9+y)*40+2.4*w)*step(.03,.1,p[2])*step(.74,.82,y)*(1-step(.90,.95,y));
 for(const k of ['L','R'])d=smin(d,shoulder(p,ARMS[k]),.040);return d+.0045*crease((y+abs(p[0])*1.4)*38+1.5*noise(p[0]*10,y*10,p[2]*10))*pit(p)+cloth(p,.7);};
// The strip with the buttons lies a little proud of the rest.
const placket=p=>p[2]>.02?.0022*step(.0185,.0155,abs(p[0]))*step(.862,.866,p[1]):0;
const shirt=p=>{const d=shirt0(p)-placket(p);return smax(smax(d,p[1]-neckline(p)-.003,.005),HEM(p)-p[1],.006);};
const collar=p=>{const x=p[0]/.0805,z=(p[2]+.004)/.0770,q=hypot(x,z),r=hypot(p[0],p[2]+.004)*(1-1/max(q,.2)),y=p[1]-neckline(p)+.001;return hypot((r+y*.35)*1.3,y*.58)-.0066;};
const LEG=s=>[JOINTS.thigh,JOINTS.knee,JOINTS.ankle].map(([x,y,z])=>[x*s,y,z]),LEGS={1:LEG(1),[-1]:LEG(-1)};
const HEMLEG=.108,legSide=p=>p[0]>0?1:-1;
const leg=(p,s)=>{const [h,k,a]=LEGS[s],y=p[1],z=p[2],w=noise(p[0]*9,y*9,z*9),lap=[h[0]+.004*s,h[1]-.004,h[2]];let d=smin(cone(p,lap,k,.081,.064),cone(p,k,[a[0],.07,a[2]+.004],.062,.057),.035);
 // Behind the knee and in the lap the denim bunches; over the ankle it stacks up.
 const t=clamp((z-h[2])/k[2]);d+=.0085*crease(z*30-y*12*1+1.2*w)*exp(-(((z-.045)/.05)**2))*step(.42,.52,y);d+=.009*crease((z+y)*34+1.2*w)*exp(-(hypot(z-.335,y-.415)**2)/.0022);d+=.0036*sin(z*34+p[0]*20*s+2.4*w)*step(.1,.2,t)*step(.95,.75,t)*step(.48,.44,y);
 d+=.010*crease(y*42+1.1*sin(atan2(p[0]-a[0],z-a[2])*2+s)+1.3*w)*step(.10,.125,y)*(1-step(.19,.27,y))+.005*crease(y*24+atan2(p[0]-a[0],z-a[2])+1.6*w)*step(.25,.3,y)*(1-step(.36,.41,y));return smax(d-.002,HEMLEG-y,.005);};
const jeans=p=>smin(smin(leg(p,1),leg(p,-1),.018),egg(p,[0,.485,-.015],[.146,.098,.110]),.035)+cloth(p,.7);
// Round a leg from its top or front, and down it from the hip: where seams, wear and stitches lie.
const legUv=p=>{const s=legSide(p),[h,k,a]=LEGS[s],bent=step(-.03,.05,(p[2]-k[2])*.7071-(p[1]-k[1])*.7071+.02)*step(k[1]+.03,k[1]-.06,p[1]);const t=clamp((p[2]-h[2])/(k[2]-h[2])),x=(p[0]-mix(h[0],k[0],t))*s,up=p[1]-mix(h[1],k[1],t),f=p[2]-k[2],g=atan2(x,mix(up,f,bent)),v=mix(p[2],.403+max(0,k[1]-p[1]),bent);return [g*.067,v];};
// ---- Feet in socks, flat on the ground, toes turned out a little.
const foot=(p,s)=>{const a=.14,x=p[0]*s-JOINTS.ankle[0],z=p[2]-JOINTS.ankle[2],c=cos(a),n=sin(a);return [x*c-z*n,p[1],x*n+z*c];};
const sock=p=>{const q=foot(p,legSide(p)),e=[q[0]*.86,q[1],q[2]];let d=smin(cone(e,[0,.17,-.004],[0,.075,-.004],.040,.037),egg(q,[0,.036,-.034],[.034,.040,.036]),.02);d=smin(d,cone(e,[0,.062,.008],[.002,.038,.095],.037,.0305),.025);d=smin(d,egg(q,[.004,.028,.128],[.045,.026,.056]),.03);d=smin(d,egg(q,[-.012,.026,.160],[.022,.021,.030]),.018);d+=.0022*crease((q[1]*.8+q[2])*70+2*noise(q[0]*20,q[1]*20,q[2]*20))*exp(-((q[1]-.085)**2+(q[2]-.035)**2)/.0016);return smax(d,.004-q[1],.012)+.0007*noise(p[0]*60,p[1]*60,p[2]*60);};
// ---- Hands, closed. In the fist's own frame: x out from the palm, y up along what it holds, z ahead; metres from the fist's middle.
const OUTWARD=unit(ARM.out),AHEAD=[-OUTWARD[2],0,OUTWARD[0]],inFist=(p,k)=>{const r=sub(k==='L'?p:flip(p),ARM.fist);return [dot(r,OUTWARD),r[1],dot(r,AHEAD)];};
const WR=inFist(ARM.wrist,'L'),CURL={L:[[.0356,.0044],[.0205,.0385],[-.0085,.0345],[-.0290,.0175]],R:[[.0356,.0044],[.0205,.0370],[-.0050,.0280],[-.0185,.0085]]};
const ROWS=[[.0268,.0093,.97],[.0088,.0096,1.03],[-.0092,.0092,.98],[-.0262,.0081,.85]];
const FINGERS=k=>{const [m,...c]=CURL[k],l=ROWS.map(([y,r,s],i)=>({r,pts:[[m[0]-(i===3?.003:0),y,m[1]-(i===3?.004:0)],...c.map(([x,z],j)=>[x*(x<0?mix(1,s,.5):1),y*(1-.05*j),mix(m[1],z,s)])]}));
 l.push(k==='L'?{r:.0105,thumb:true,pts:[[.020,.018,-.056],[-.004,.036,-.036],[-.0275,.0435,-.013],[-.0335,.0465,.013]]}:{r:.0105,thumb:true,pts:[[.020,.018,-.056],[.000,.032,-.043],[-.0165,.046,-.027],[-.0125,.0535,-.0055]]});return l;};
const HAND={L:FINGERS('L'),R:FINGERS('R')};
const fingers=(q,F)=>{let d=1;for(const {pts:[a,b,c,e],r} of F){const f=min(cone(q,a,b,r*1.10,r*.98),ball(q,b,r*1.04),cone(q,b,c,r*.97,r*.93),ball(q,c,r*.97),cone(q,c,e,r*.92,r*.80));d=smin(d,f,.0034);}return d;};
const palm=(q,k)=>{const F=HAND[k];let d=1;for(let i=0;i<4;i++){const m=F[i].pts[0];d=smin(d,cone(q,[WR[0]+.001,m[1]*.55+WR[1]*.4,WR[2]+.012],[m[0]-.0005,m[1],m[2]-.003],.0165,.0118),.010);}d=smin(d,egg(q,[.026,.014,-.046],[.015,.020,.027]),.012);if(k==='R')d=smin(d,egg(q,[.024,-.004,-.014],[.0125,.030,.022]),.010);
 // Four soft knuckles on the back of the hand.
 for(let i=0;i<4;i++){const m=F[i].pts[0];d=smin(d,ball(q,[m[0]+.0045,m[1],m[2]],.0086),.006);}return d;};
const hand=(q,k)=>smax(smin(palm(q,k),fingers(q,HAND[k]),.0055),-(hypot(q[0],q[2])-ARM.held[k]),.003);
const armSkin=(p,k)=>{const a=ARMS[k],o=k==='L'?1:-1,q=inFist(p,k),fl=lerp(a.e,a.w,.26);let d=smin(cone(p,add(a.s,[-a.s[0]*.16,-.018,0]),a.e,.041,.041),cone(p,a.e,a.w,.0420,.0265),.03);d=smin(d,egg(p,add(fl,[.004*o,.004,0]),[.0415,.043,.052]),.03);d=smin(d,ball(p,add(a.e,[.006*o,-.010,-.012]),.031),.02);d=smin(d,cone(p,lerp(a.e,a.w,.8),a.w,.030,.0275),.02);return smin(d,hand(q,k),.016);};
// Along the nearest finger: round it (0 on its back; the inside, where the two ways round meet, is left out), and down it from the tip, in centimetres.
const fingerUv=(p,k)=>{const q=inFist(p,k);let best=.02,uv=[8,8];for(const {pts,r,thumb} of HAND[k]){let down=0;for(let i=2;i>=0;i--){const a=pts[i],b=pts[i+1],d=sub(b,a),l=hypot(...d),t=clamp(dot(sub(q,a),d)/l/l),c=add(a,d,t),e=hypot(...sub(q,c))-r;if(e<best&&(i||t>.35)){best=e;const f=unit(d),mid=thumb?unit(k==='L'?[-1,.5,-.2]:[-.35,1,-.5]):[0,1,0],side=thumb?unit(cross(mid,f)):[0,1,0];let back=cross(f,side);if(!thumb&&dot(back,[a[0]+b[0],0,a[2]+b[2]])<0||thumb&&dot(back,mid)<0)back=back.map(n=>-n);const o=sub(q,c),s=dot(o,side),w=dot(o,back);uv=[atan2(s,w)*r*100,(down+(1-t)*l+(i===2&&t>=1?-dot(sub(q,b),f):0)+r*.8)*100+8*step(0,-.7,w/max(hypot(s,w),1e-5))];}down+=l;}}return best<.006?uv:[8,8];};

const armBones=(p,k)=>{const a=ARMS[k],u=upOf(p,a),v=unit(sub(a.w,a.e)),x=dot(sub(p,a.e),v),bi=dot(sub(p,a.e),unit(add(v,unit(sub(a.e,a.s)))));if(u<.45)return two('chest','arm'+k,step(-.05,.22,u));if(x<.10)return two('arm'+k,'fore'+k,step(-.042,.042,bi));
 const q=inFist(p,k),h=step(WR[2]-.032,WR[2]+.022,q[2]);if(q[2]<WR[2]+.024)return two('fore'+k,'hand'+k,h);
 // The fingers open round their knuckles; the thumb stays with the hand.
 let f=1,t=1;HAND[k].forEach(({pts:[a,b,c,e],r},i)=>{const d=min(cone(q,a,b,r,r),cone(q,b,c,r,r),cone(q,c,e,r,r));if(i<4)f=min(f,d);else t=min(t,d);});const m=HAND[k][0].pts[0];return two('hand'+k,'grip'+k,(t<f?0:1)*max(step(m[2]-.009,m[2]+.010,q[2]),q[0]<.004?1:0));};
const shirtBones=p=>{const k=p[0]>0?'L':'R',a=ARMS[k],u=upOf(p,a),own=step(-.014,.030,TORSO(p)-shoulder(p,a))*step(.15,.21,abs(p[0]));if(own>0&&u>-.05&&p[1]>.62){const w=step(-.02,.32,u)*own;if(w>0)return two('chest','arm'+k,w);}return two('hips','chest',step(.535,.735,p[1]-(p[2])*.10));};
const legBones=p=>{const s=legSide(p),n=s>0?'L':'R',[h,k,a]=LEGS[s],b=(p[2]-k[2])*.7071-(p[1]-k[1])*.7071;if(p[2]<.2&&p[1]>.36)return two('hips','thigh'+n,step(-.03,.13,p[2])*step(.0,.05,abs(p[0])));if(p[1]>.2)return two('thigh'+n,'shin'+n,step(-.05,.05,b));return two('shin'+n,'foot'+n,step(.13,.09,p[1])*.5);};

part('head',()=>{
 // The grid is laid so that the line between the lips falls between two rows of it, however it curves.
 const h=.0041,lo=[-.105,0,-.115],hi=[.105,1.312,.152],rows=Math.round((MOUTH[1]-.985)/h),M=MOUTH[1];lo[1]=M-rows*h;
 const bent=p=>{const x=(p[0]-HEAD[0])/CM;return [p[0],p[1]+(slit(clamp(x,-3,3))-LIPS)*CM*exp(-(((p[1]-M)/.013)**2)),p[2]];},from=V.length,first=T.length,row=[],skin=p=>headSkin(bent(p));
 solid(skin,[lo,hi],h,{keep:p=>{const q=H(p);if(p[1]<=.99||q[1]>15.5&&q[2]<-3)return false;row.push(floor((p[1]-lo[1])/h+1e-6)-rows);return true;},kind:KIND.face,bones:()=>0});
 const at=i=>H(V[i].p),lip=i=>{const q=at(i),r=row[i-from];return q[2]>4.5&&abs(q[0])<WIDE&&(r===0||r===-1);};
 for(let i=from;i<V.length;i++){const v=V[i];if(lip(i)){v.p[1]=M;for(let n=0;n<6;n++){const e=skin(v.p),g=(skin([v.p[0],M,v.p[2]+.0005])-skin([v.p[0],M,v.p[2]-.0005]))/.001;v.p[2]-=clamp(e/max(g,.3),-.002,.002);}}}
 const isLip=Array.from({length:V.length-from},(_,i)=>lip(i+from)),cut=t=>t.every(i=>isLip[i-from])&&t.some(i=>row[i-from]===0)&&t.some(i=>row[i-from]===-1);
 const gone=[],stay=[];for(const t of T.splice(first))(cut(t)?gone:stay).push(t);T.push(...stay);
 for(let i=from;i<V.length;i++){const v=V[i];v.p=bent(v.p);v.n=grad(headSkin,v.p,isLip[i-from]?.0022:.0012);const q=H(v.p),r=row[i-from];v.uv=artAt(q);v.b=headBones(v.p,q,chin(q,isLip[i-from]?r===0?-1:1:0));if(q[2]>4&&r<0)v.of+=1000;}
 // Inside: each lip rolls in, and a dark hollow behind it goes with its own half of the face.
 const edge=new Map();for(const [a,b,c] of gone)for(const [i,j] of [[a,b],[b,c],[c,a]]){const k=i<j?i+'_'+j:j+'_'+i;edge.has(k)?edge.delete(k):edge.set(k,[i,j]);}
 const RINGS=[[.30,.10,.96,0],[.95,.42,.90,.55],[2.9,1.25,.70,1]],deep=new Map(),inner=i=>{if(!deep.has(i)){const v=V[i],q=at(i),up=row[i-from]>=0?1:-1;deep.set(i,RINGS.map(([z,y,x,dark],j)=>{V.push({p:W([q[0]*x,q[1]+y*up,q[2]-z]),n:unit([-q[0]*.12,-up,.35]),b:v.b,uv:j?[0,dark]:v.uv,kind:j?MORE.mouth:KIND.face,hang:0,shade:1,of:5000+up,dim:j});return V.length-1;}));}return deep.get(i);};
 V.push({p:W([0,LIPS,3.6]),n:[0,0,1],b:two('head','jaw',.5),uv:[0,1],kind:MORE.mouth,hang:0,shade:1,of:5000,dim:3});const end=V.length-1;
 for(const [a,b] of edge.values()){const p=[a,...inner(a)],q=[b,...inner(b)];for(let j=0;j<3;j++)T.push([q[j],p[j],p[j+1]],[q[j],p[j+1],q[j+1]]);T.push([q[3],p[3],end]);}
 // The upper teeth.
 {const N=12,base=V.length;for(let i=0;i<=N;i++){const x=mix(-1.75,1.75,i/N),z=6.55-.26*x*x;for(const y of [.42,-.44])V.push({p:W([x,LIPS+y+.04*x*x,z]),n:unit([x*.5,0,1]),b:two('head','head',0),uv:[x/1.75,y],kind:MORE.tooth,hang:0,shade:1,of:5002,dim:1});}for(let i=0;i<N;i++){const a=base+i*2;T.push([a,a+1,a+2],[a+1,a+3,a+2]);}}
});
// ---- Hair: thick and short, square over the forehead, brushed ahead and up; close at the sides, running down into the beard.
const lineAt=hairline;
part('hair',()=>{const on=only('head'),shell=q=>{const y=q[1],top=step(14.5,19,y),front=step(-2,5,q[2]),edge=step(-.2,2.2,y-hairline(atan2(abs(q[0]),q[2])));return smin(mass(q)-mix(.17,mix(.26,1.0+.45*front,top),edge),egg(q,[0,8.6,-3.6],[6.4,5,5.4])-.2,1.5);};
 const cap=p=>{const q=H(p),a=atan2(abs(q[0]),q[2]);let d=shell(q)-.30*noise(q[0]*.9,q[1]*.9,q[2]*.9)-.22*noise(q[0]*2.1,q[1]*1.4,q[2]*2.1);return smax(d,(lineAt(a)+.45*noise(q[0]*1.1,3,q[2]*.6)+.18*noise(q[0]*3.4,8,2)-q[1])*.8,.5)*CM;};
 solid(cap,[W([-9.4,3,-11.8]),W([9.4,25.4,10])],.0070,{kind:KIND.hair,bones:on,uv:p=>{const q=H(p);return [atan2(q[0],q[2]),q[1]/12];}});
 const lock=(o,n,lean,l,w,k=.42,kind=KIND.hair,b=on,m=6,rise=.62)=>{const mid=add(add(o,n,l*rise*.75),lean,l*.30),e=add(add(o,n,l*rise),lean,l*.92),c=curve([add(o,n,-.45),mid,e],m-1);sweep(c.map((q,j)=>({p:W(q),out:n,w:CM*max(.03,w*(1-j/(m-1))**.7),t:CM*max(.03,w*k/.7*(1-j/(m-1))**.7)})),5,{kind,bones:typeof b==='function'?b:()=>b,uv:(u,v)=>[o[0]+u,1.5+v*.2]});};
 const out=(q,f=shell)=>{const e=.05;return unit([0,1,2].map(i=>{const a=[...q],b=[...q];a[i]+=e;b[i]-=e;return f(a)-f(b);}));},on_=(q,f=shell)=>{for(let i=0;i<8;i++)q=add(q,out(q,f),-f(q));return q;};
 // The top: short thick locks, ahead and up, a little to his left.
 for(let i=0;i<240;i++){const g=i*2.39996,r=sqrt((i+.5)/240)*7.4,o=on_([cos(g)*r*.92,22-r*.45,sin(g)*r*1.08-.6]),a=atan2(abs(o[0]),o[2]);if(o[1]<lineAt(a)+.35)continue;const n=out(o),f=step(-3,5,o[2]);lock(o,n,unit([.3+A(-.9,.9),mix(-.35,.30,f)+A(-.25,.25),1]),A(.9,1.5)*mix(.9,1.05,f),A(.28,.52),.55,KIND.hair,on,5,mix(.12,.18,f));}
 // The front edge stands up off the forehead in uneven clumps.
 for(let i=0;i<34;i++){const x=mix(-5.4,5.4,i/33)+A(-.15,.15),o=on_([x,hairline(abs(x)/7.2)+A(.7,1.7),7]);const n=unit(add(out(o),[0,1.3,0]));lock(o,n,unit([.35+A(-.6,.6),A(.4,1.1),.6]),A(.9,1.4),A(.24,.40),.55,KIND.hair,on,5,.24);}
 for(let i=0;i<44;i++){const x=mix(-5.6,5.6,i/43)+A(-.1,.1),o=on_([x,hairline(abs(x)/7.2)+A(.0,.9),7]),n=out(o);lock(o,n,unit([.25+A(-.6,.6),1,.10]),A(.8,1.5),A(.20,.36),.42,KIND.hair,on,5,A(.22,.5));}
 // Sides and back: close, downwards.
 for(let i=0;i<150;i++){const a=A(.95,3.1)*(i%2?1:-1),y=A(5,17),o=on_([sin(a)*7.4,y,cos(a)*8-1]),b=atan2(abs(o[0]),o[2]);if(o[1]<lineAt(b)+(abs(a)>2?1.3:.5))continue;lock(o,out(o),unit([sin(a)*.1,-1,abs(a)<1.5?.35:-.25]),A(.6,1.0),A(.24,.38),.42,KIND.hair,on,5,.16);}
 // Beard: short tufts along jaw and chin, so its outline is ragged; on the chin's own bone.
 for(let i=0;i<200;i++){const a=A(-1.25,1.25),k=abs(a),y=mix(A(-.5,2.0),A(1.0,4.6),step(.35,1.2,k)),o=on_([sin(a)*6.2,y,2.2+cos(a)*4.6],face);if(o[2]<-.5||o[1]>LIPS-1.5&&k<.45)continue;if(k>.62&&(i%3||o[1]>2.8))continue;const n=out(o,face);lock(o,n,unit([sin(a)*.5+A(-.35,.35),-.95,.25*cos(a)]),A(.24,.46)*mix(1.1,.7,step(.4,1.2,k)),A(.07,.14),.6,KIND.beard,headBones(W(o)),4);}
});
const SLEEVES=[];// and the arms in them
part('body',()=>{tell('head');
 solid(shirt,[[-.36,.38,-.20],[.36,1.085,.26]],.0106,{kind:KIND.shirt,bones:shirtBones,uv:p=>[clamp(atan2(p[0],p[2]+.02)*.18,-1,1),p[1]-.8*max(0,abs(p[0])-.06)*step(.86,.97,p[1])]});
 for(const k of ['L','R']){const a=ARMS[k],u=unit(sub(a.e,a.s)),o=k==='L'?1:-1;solid(p=>sleeveOut(p,a),[[min(a.s[0],a.e[0])-.08,.60,-.09],[max(a.s[0],a.e[0])+.08,1.08,.19]],.0085,{kind:KIND.shirt,bones:p=>two('chest','arm'+k,step(-.02,.32,upOf(p,a))),keep:p=>upOf(p,a)>.13,uv:p=>{const x=upOf(p,a)*UPPER,r=sub(p,add(a.s,u,x));return [3+atan2(r[2],r[0]*o)*.064,SLEEVE-x];}});SLEEVES.push(solids.at(-1));}
 solid(collar,[[-.11,.975,-.11],[.11,1.08,.105]],.0048,{kind:KIND.rib,bones:p=>two('chest','head',.12*step(1.02,1.05,p[1])),uv:p=>[atan2(p[0],p[2]+.012)*.082,p[1]]});
 for(const y of [.984,.950,.900]){let z=.3;while(z>0&&shirt([0,y,z])>0)z-=.0005;const n=grad(shirt,[0,y,z],.006),r=.0062,b=shirtBones([0,y,z]);sweep([[-.001,1],[.0022,1],[.0032,.86],[.0030,.70],[.0026,.02]].map(([d,k])=>({p:add([0,y,z],n,d),out:[0,1,0],w:r*k,t:r*k})),14,{kind:KIND.button,bones:()=>b,uv:(u,v)=>[u,[1,1,.86,.70,.02][Math.round(v*4)]]});}
 solid(jeans,[[-.25,.09,-.18],[.25,.61,.49]],.0106,{kind:KIND.jeans,bones:legBones,uv:legUv,keep:p=>!(p[1]>.575&&p[2]<.12)});
 solid(sock,[[-.26,-.002,.31],[.26,.17,.61]],.0068,{kind:KIND.sock,bones:p=>two('shin'+(p[0]>0?'L':'R'),'foot'+(p[0]>0?'L':'R'),step(.12,.07,p[1])),uv:p=>{const q=foot(p,legSide(p));return [q[0],q[1]>.05||q[2]<.09?q[2]+q[1]*.9:-q[2]];}});
 for(const k of ['R','L']){const a=ARMS[k],pts=[a.s,a.e,a.w,a.f],lo=[0,1,2].map(i=>min(...pts.map(p=>p[i]))-.075),hi=[0,1,2].map(i=>max(...pts.map(p=>p[i]))+.075);solid(p=>armSkin(p,k),[lo,hi],.0045,{keep:p=>upOf(p,a)>.80,kind:KIND.skin,bones:p=>armBones(p,k),uv:p=>fingerUv(p,k)});SLEEVES.push(solids.at(-1));}
});
// How open each point is, felt along its own direction among all the soft shapes.
{tell('hands');const far=(p,lo,hi)=>hypot(...[0,1,2].map(i=>max(lo[i]-p[i],p[i]-hi[i],0))),all=(p,bare)=>{let d=1;for(const s of solids){const [f,lo,hi]=s;/* his side must not stay dark when the arm lifts */if(bare&&SLEEVES.includes(s))continue;const o=far(p,lo,hi);if(o<d)d=min(d,o>.05?o:f(p));}return d;};
 for(const v of V){if(v.dim){v.ao=[1,.7,.4,.3][v.dim];continue;}let o=0;const side=v.kind===KIND.shirt&&v.uv[0]<2;for(const [h,k] of [[.008,.9],[.02,.8],[.045,.6],[.09,.4]])o+=k*max(0,h-all(add(v.p,v.n,h),side))/h;v.ao=clamp(1-o*.42,v.kind===KIND.shirt?v.uv[0]>2?.5:.45:v.kind===KIND.jeans?.3:.16,1);}tell('shade');}
const coarse=big=>coarser(v=>v.dim?0:big*(v.kind===KIND.face?.009:v.kind===KIND.hair||v.kind===KIND.beard?.012:v.kind===KIND.skin?.0095:[KIND.shirt,KIND.jeans].includes(v.kind)?.021:v.kind===KIND.sock?.015:v.kind===KIND.rib?.012:v.kind===KIND.button?.005:0)),FAR=coarse(1),TINY=coarse(1.75);
order('far',FAR);order('tiny',TINY);
// The finest list without the triangles that change nothing you can see beside him: under half a millimetre, no pattern or fold moved.
settle(slimmer(.0005,v=>[.0042,v.kind===KIND.face||v.kind>10?.5:v.kind===KIND.hair||v.kind===KIND.beard?.3:.8]),FAR,TINY);
write(new URL('darren.bin',OUT),FAR,TINY,undefined,[4,4]);
