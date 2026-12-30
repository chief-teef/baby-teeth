// Bung Bung, Darren's cat, sitting on the torn couch like a person: node scripts/room/bung.mjs
// Modelled the way Otis and the bath cats are (bath-cats.mjs): their head, a soft body, and at every point how long the fur is, which way it lies and
// how far it is into the grey. bung.js paints her. In the couch's measures (couch-top.mjs), so she lies on the cloth as it is. Writes shared/book/room/bung.bin.
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';
import {V,T,solid,curve,egg,smin,smax,clamp,mix,step,add,sub,dot,cross,unit,hypot,min,max,abs,exp,bead} from './sculpt.mjs';
import {HEAD,EYES as E,CLOTH as C,from,to} from '../../shared/book/room/bung-rig.js';
import {seat} from './couch-top.mjs';
// The same as in sculpt.mjs, without making new lists on the way.
const cone=(p,a,b,ra,rb)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=p[0]-a[0],v=p[1]-a[1],w=p[2]-a[2],t=clamp((u*x+v*y+w*z)/(x*x+y*y+z*z));return hypot(u-x*t,v-y*t,w-z*t)-ra-(rb-ra)*t;};
const none=()=>[],K=HEAD.size;let coarse=0;
// Her head, in Otis's own measures.
function face(p){const m=[abs(p[0]),p[1],p[2]];let d=egg(p,[0,.372,.262],[.0585,.054,.06]);d=smin(d,egg(m,[.0345,.342,.270],[.0350,.035,.039]),.03);d=smin(d,egg(p,[0,.332,.285],[.04,.027,.038]),.025);
 d=smin(d,cone(p,[0,.385,.3],[0,.352,.335],.021,.0115),.022);d=smin(d,egg(m,[.0112,.3365,.331],[.0162,.0125,.0155]),.014);d=smin(d,egg(p,[0,.3215,.326],[.0125,.0095,.013]),.012);
 d=smax(d,-(hypot(m[0]-E.x,m[1]-E.y,m[2]-E.z-.012)-E.r-.0035),.012);return smin(d,egg(m,[E.x+.001,E.y+E.r+.006,.296],[.018,.004,.010]),.014);}
function ear(p){const m=[abs(p[0]),p[1],p[2]],a=[.038,.396,.262],b=[.058,.474,.255],c=clamp(dot(sub(m,a),sub(b,a))/dot(sub(b,a),sub(b,a))),q=sub(m,add(a,sub(b,a),c)),w=mix(.036,max(.006,coarse*.6),c**1.15),t=max(.0085,coarse*.95)*(1-.45*c);const d=(hypot(q[0]/w,q[1]/w,q[2]/t)-1)*t*.8;return coarse?d:smax(d,-egg(m,[.047,.426,.283],[.027,.048,.0205]),.004);}
const headAt=p=>{const q=from(p);return min(smin(face(q),ear(q),.006))*K;};
// Every part: its shape, which way its fur lies, how long that is, and how far into the grey it is (metres, below zero is white).
const at=(x,h,z)=>[x,C+h,z];
// A foot: its middle, the way the toes point, the way its back faces.
function foot(c,f,u,[a,b,w]){f=unit(f);u=unit(sub(u,f.map(x=>x*dot(u,f))));const s=cross(f,u);return {c,f,u,s,size:[a,b,w],d(p){const r=sub(p,c),q=[dot(r,f),dot(r,u),dot(r,s)];let d=egg(q,[0,0,0],[a,b,w]);for(const z of [-.75,-.26,.26,.75])d=smin(d,egg(q,[a*(.93-.35*z*z),-b*.12,z*w],[a*.40,b*.74,w*.31]),.0045);return d;}};}
const FEET={armR:foot(at(-.242,.017,-.045),[-1,-.10,.35],[0,1,0],[.027,.017,.020]),armL:foot(at(.120,.158,.074),[.45,-.30,.85],[0,1,.35],[.029,.0165,.020]),
 legR:foot(at(-.198,.042,.212),[-1,.34,.20],[.18,-.50,-.85],[.037,.019,.0255]),legL:foot(at(.270,.042,.178),[1,.36,.28],[-.20,-.50,-.85],[.037,.019,.0255])};
const chain=(p,pts)=>{let d=9,way=[0,-1,0];for(let i=1;i<pts.length;i++){const e=cone(p,pts[i-1][0],pts[i][0],pts[i-1][1],pts[i][1]);if(e<d){way=unit(sub(pts[i][0],pts[i-1][0]));}d=d===9?e:smin(d,e,.012);}return {d,way};};
const TAIL=curve([at(.03,.05,-.10),at(.14,.040,-.135),at(.245,.033,-.105),at(.302,.032,-.030),at(.315,.032,.055),at(.300,.034,.105)],18),tailR=i=>mix(.029,.0235,i/(TAIL.length-1));
const LIMB={armR:[[at(-.048,.300,-.14),.034],[at(-.128,.150,-.090),.0245],[at(-.225,.022,-.050),.0185]],armL:[[at(.048,.300,-.128),.035],[at(.108,.212,-.060),.025],[at(.104,.176,.030),.0185],[at(.112,.164,.058),.0160]],
 legR:[[at(-.048,.064,-.02),.056],[at(-.124,.054,.095),.037],[at(-.122,.030,.190),.0235],[at(-.175,.034,.208),.0195]],legL:[[at(.050,.064,-.02),.055],[at(.170,.122,.080),.032],[at(.205,.030,.158),.0225],[at(.250,.034,.174),.0195]]};
const grow=n=>p=>{const c=chain(p,LIMB[n]);return {d:smin(c.d,FEET[n].d(p),.010),way:c.way};};
const PARTS={
 body:p=>{let d=cone(p,at(.0,.100,-.065),at(-.008,.300,-.172),.090,.064);d=smin(d,cone(p,at(-.008,.300,-.172),at(-.018,.398,-.150),.062,.046),.05);d=smin(d,egg(p,at(.002,.095,-.035),[.096,.092,.080]),.05);d=smin(d,egg(p,at(-.006,.300,-.128),[.060,.074,.056]),.05);return {d,way:unit([p[0]*2.2,-1,.25])};},
 armR:grow('armR'),armL:grow('armL'),legR:grow('legR'),legL:grow('legL'),
 tail:p=>{let d=9,k=1;for(let i=1;i<TAIL.length;i++){const e=cone(p,TAIL[i-1],TAIL[i],tailR(i-1),tailR(i));if(e<d){d=e;k=i;}}return {d,way:unit(sub(TAIL[k],TAIL[k-1])),k:k/(TAIL.length-1)};}};
const ROUND={body:.03,armR:.03,armL:.016,legR:.022,legL:.022,tail:.014};
// A ball round every part: one that cannot reach a point is not worked out there.
const BALLS={body:[at(0,.20,-.08),.27]};for(const n in LIMB){const pts=[...LIMB[n].map(([c,r])=>[c,r]),[FEET[n].c,.045]],c=[0,1,2].map(i=>(min(...pts.map(q=>q[0][i]))+max(...pts.map(q=>q[0][i])))/2);BALLS[n]=[c,max(...pts.map(([q,r])=>hypot(...sub(q,c))+r))];}
{const c=[0,1,2].map(i=>(min(...TAIL.map(q=>q[i]))+max(...TAIL.map(q=>q[i])))/2);BALLS.tail=[c,max(...TAIL.map(q=>hypot(...sub(q,c))))+.03];}
const ORDER=Object.keys(PARTS).map(n=>[BALLS[n][0][0],BALLS[n][0][1],BALLS[n][0][2],BALLS[n][1],PARTS[n],ROUND[n]]);
function body(p){let d=9;for(const [x,y,z,r,g,k] of ORDER)if(hypot(p[0]-x,p[1]-y,p[2]-z)-r<d+k)d=smin(d,g(p).d,k);return d;}
const f=p=>{const b=body(p);return hypot(p[0]-HEAD.at[0],p[1]-HEAD.at[1],p[2]-HEAD.at[2])-.19>b+.022?b:smin(headAt(p),b,.022);};
// Below zero white, above it grey: her back from the neck down, the flanks, the rump, the thighs and the tail. Front legs, chest, belly and feet stay white.
const toes=(p,n)=>hypot(...sub(p,FEET[n].c)),GREY={
 body:p=>{const h=p[1]-C,side=abs(p[0]);return max(mix(mix(-.020,-.058,step(.05,.17,h)),-.158,step(.15,.30,h))+(p[0]<0?.030*step(.16,.09,h):0)-p[2],(.066-h)*1.4,mix(-.04,side-.080,step(.15,.10,h)));},
 armR:()=>-.04,armL:()=>-.04,legR:p=>min(.03,toes(p,'legR')-.066,(-p[0]-.045)+(.085-(p[1]-C))*.8),
 legL:p=>min(.03,toes(p,'legL')-.066,dot(sub(p,at(.150,.128,.075)),unit([.62,-.72,.18]))),tail:()=>.04};
const FUR={body:p=>mix(.0125,.0155,step(.20,.33,p[1]-C)),armR:()=>.0110,armL:()=>.0105,legR:()=>.0140,legL:()=>.0140,tail:()=>.0185};
const headFur=q=>{let l=.0120;l=mix(l,mix(.0052,.0018,step(.31,.335,q[2])),step(.27,.325,q[2]));l=max(l,0.0125*step(.034,.056,abs(q[0]))*step(.305,.275,q[2])*step(.385,.35,q[1]));l=mix(l,.0024,step(.408,.428,q[1]));if(q[1]>.398&&q[1]<.428&&q[2]>.27)l=max(l,.009*step(.428,.408,q[1]));return l;};
const bare=p=>exp(-(((p[0]-.022)/.040)**2+((p[1]-C-.112)/.034)**2))*step(-.02,.02,p[2]);
const parts=[];
for(const [lod,h] of (process.argv[2]==='quick'?[.0095]:[.0074,.0118,.0180]).entries()){coarse=lod?h/K:0;const start=T.length,first=V.length;
 solid(f,[[-.31,C-.035,-.30],[.36,C+.62,.27]],h,{kind:0,bones:none,keep:p=>p[1]>C-.024-(lod?h*.5:0)});
 for(let i=first;i<V.length;i++){const v=V[i],p=v.p,q=from(p),b=body(p);v.hw=step(-.011,.011,b-headAt(p));
  let all=0,way=[0,0,0],fur=0,grey=0,tip=0;for(const n in PARTS){const e=PARTS[n](p),w=exp(-max(0,e.d-b)/.007);all+=w;way=add(way,e.way,w);fur+=w*FUR[n](p);grey+=w*clamp(GREY[n](p),-.04,.04);if(n==='tail')tip+=w*step(.45,1,e.k);}
  fur/=all;let near=9;for(const n in FEET)near=min(near,toes(p,n));fur*=mix(.24,1,step(.030,.075,near))*mix(1,.88,bare(p));
  let ao=1;for(const d of [.015,.035,.07])ao-=clamp(d-f(add(p,v.n,d)),0,d)/d*.3;ao*=mix(.55,1,step(-.01,.05,p[1]-(p[1]>C+.07?C:max(C-.01,seat(p[0],p[2])))+max(0,v.n[1])*.03));
  Object.assign(v,{ao:clamp(ao,.1),way:unit(way),fur:mix(fur,headFur(q),v.hw)/.022,grey:grey/all/.04,tip:tip/all});}
 const skin=T.length,own={way:[0,0,0],fur:0,grey:0,tip:0,ao:1},put=(i0,kind)=>{for(let i=i0;i<V.length;i++){const v=V[i],n=sub(to(add(v.p,v.n)),to(v.p));v.p=to(v.p);v.n=unit(n);v.hw??=1;v.kind=kind;for(const k in own)v[k]=own[k];}};
 for(const s of [1,-1]){const i=V.length;bead([E.x*s,E.y,E.z],E.r,1,none,lod?6:14);put(i,1);}
 {const i=V.length;bead([0,.3485,.3495],.0062,2,none,lod?4:8);for(let j=i;j<V.length;j++){const v=V[j];v.p=[v.p[0]*.94,.3485+(v.p[1]-.3485)*.78,.3495+(v.p[2]-.3495)*.75];}put(i,2);}
 // Lashes at the outer corner of each eye.
 if(!lod)for(const s of [1,-1])for(let i=0;i<4;i++){const start=V.length,g=.62+i*.27,a=[s*(E.x+E.r*Math.sin(g)*.90),E.y+E.r*Math.cos(g)*.62+.0015,E.z+.0095-.0022*(3-i)*0-.004*Math.sin(g)],d=unit([s*(.55+.18*i),.62-.20*i,.30]);for(let k=0;k<=4;k++){const t=k/4,p=add(add(a,d,(.0125+.0012*i)*t),[0,.0045*t*t,0]),w=.00115*(1-.85*t),e=V.length;for(const y of [1,-1])V.push({p:add(p,[s*y*w*.5,y*w,0]),n:unit([s*.2,.3,.9]),hw:t});if(k)T.push([e-2,e-1,e],[e-1,e+1,e],[e-2,e,e-1],[e-1,e,e+1]);}put(start,5);}
 // The soles of her back feet: one broad pad and four small ones.
 if(lod<2)for(const n of ['legR','legL']){const {c,f,u,s,size:[a,b,w]}=FEET[n];for(const [x,z,r,l] of [[-.02,0,.0125,1.0],[.72,-.72,.0066,1.2],[1.02,-.27,.0070,1.2],[1.02,.27,.0070,1.2],[.72,.72,.0066,1.2]]){const i=V.length,m=add(add(add(c,f,x*a),s,z*w),u,-b*(x>0?.72:.90));bead([0,0,0],r,4,none,lod?4:8);
  for(let j=i;j<V.length;j++){const v=V[j],q=v.p,k=v.n,e=[l,.52,x<0?1.22:1];v.p=add(add(add(m,f,q[0]*e[0]),u,q[1]*e[1]),s,q[2]*e[2]);v.n=unit(add(add(f.map(t=>t*k[0]/e[0]),u,k[1]/e[1]),s,k[2]/e[2]));v.hw=0;v.kind=4;Object.assign(v,own);}}}
 // Whiskers, and a few long hairs over the eyes: flat ribbons, each seen from both sides.
 if(!lod)for(const s of [1,-1])for(let i=0;i<11;i++){const brow=i>8,start=V.length,row=i%3,far=i/3|0,a=brow?[s*(.024+.004*row),.394,.306]:[s*(.017+.0035*far),.3415-row*.004,.340-far*.0045],l=brow?.036+.006*row:.062+.011*(i*7%4),d=unit(brow?[s*(.30+.45*row),.95,.12]:[s,.10-.2*row+.05*far,.28-.3*far]);
  for(let k=0;k<=6;k++){const t=k/6,p=add(add(a,d,l*t),[brow?s*.010*t*t:0,-.018*t*t,-.018*t*t]),w=(brow?.0005:.0007)*(1-.8*t),e=V.length;for(const y of [1,-1])V.push({p:add(p,brow?[y*w,0,0]:[0,y*w,0]),n:unit([s*.2,.7,.6]),hw:t});if(k)T.push([e-2,e-1,e],[e-1,e+1,e],[e-2,e,e-1],[e-1,e,e+1]);}put(start,3);}
 parts.push(start*3,skin*3,T.length*3);}
// ---- Write it: a line of numbers per kind of number, each as the step from the one before, low bytes first.
const n=V.length,ix=T.flat(),cols=[];if(n>65535)throw Error('Too many points');
const col=(wide,f,m=65535)=>{for(let k=0;k<wide;k++)cols.push([V.map(v=>Math.round(f(v)[k])&m),m]);},// step: finer than this is not seen, and coarser numbers pack smaller.
 s8=(x,step=1)=>clamp(Math.round(clamp(x,-1,1)*127/step)*step,-127,127);
col(3,v=>v.p.map(x=>v.kind?x*32000:Math.round(x*8000)*4));col(1,v=>[v.kind]);col(4,v=>[...v.n.map(x=>s8(x,2)),s8(v.ao,4)],255);col(4,v=>[...v.way.map(x=>s8(x,12)),s8(v.fur,3)],255);col(4,v=>[s8(v.hw,4),s8(v.grey,3),s8(v.tip,4),0],255);cols.push([ix,65535]);
const top=[n,ix.length,...parts],out=cols.flatMap(([a,m])=>{let was=0;const lo=Buffer.alloc(a.length),hi=Buffer.alloc(a.length);a.forEach((x,i)=>{const d=x-was&m;was=x;lo[i]=d&255;hi[i]=d>>8;});return m>255?[lo,hi]:[lo];}),head=Buffer.alloc(top.length*4);top.forEach((x,i)=>head.writeUInt32LE(x,i*4));
const file=gzipSync(Buffer.concat([head,...out]),{level:9});writeFileSync(new URL('../../shared/book/room/bung.bin',import.meta.url),file);
const box=[0,1,2].map(i=>[min,max].map(m=>V.reduce((a,v)=>m(a,v.p[i]),m===min?9:-9).toFixed(3)));console.log(n,'points; faces',[0,1,2].map(l=>(parts[l*3+2]-parts[l*3])/3).join('/'),'; box',JSON.stringify(box),'; bytes',file.length);
