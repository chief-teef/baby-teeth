// The statue of the author's fairy, who kneels and carries a molar on her hands (their drawing: ../../../art/fairy-tooth-statue.webp). Writes shared/book/room/fairy.bin and fairy.webp.
// node scripts/room/fairy.mjs [look]   look: only pictures of her from four sides beside the drawing, in test-results/room-fairy/look.png, nothing written.
// Everything is placed by the drawing's own dots: P(x, y, z) is the dot x, y, in metres from the top of her plinth, z towards you. The outlines of the wings are cut out of
// the drawing, and its colors lie on them (fairy.webp, with what her body hides filled in).
import {curve,V,T,PARTS,part,solid,smin,smax,ball,egg,cone,noise,clamp,mix,step,add,sub,dot,cross,unit,lerp,hypot,min,max,abs,sin,cos,PI,floor,sqrt,slimmer,packed} from './sculpt.mjs';
import {CROP,DOT,MID,GROUND,PLINTH,KIND} from '../../shared/book/room/fairy-parts.js';
import sharp from 'sharp';import {fileURLToPath} from 'node:url';import fs from 'node:fs';
const here=p=>fileURLToPath(new URL(p,import.meta.url)),look=process.argv.includes('look'),ART=here('../../../art/fairy-tooth-statue.webp');
const P=(x,y,z=0)=>[(x-MID)/DOT,(GROUND-y)/DOT,z],R=(...r)=>r;
// ---- The wings: cut out of the drawing.
const {data,info:{width:W,height:H}}=await sharp(ART).ensureAlpha().raw().toBuffer({resolveWithObject:true}),[X0,Y0,CW,CH]=CROP;
const within=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;},along=(l,x)=>{let i=0;while(i<l.length-2&&x>l[i+1][0])i++;const [a,b]=l[i],[c,d]=l[i+1];return mix(b,d,clamp((x-a)/(c-a)));};
const SPLIT=[[500,1454],[530,1463],[655,1452],[765,1470],[880,1444],[1000,1447]],HID=[[[622,1276],[652,1302],[700,1360],[765,1400],[765,1480],[655,1470],[615,1458]],[[628,1440],[690,1405],[765,1392],[765,1510],[690,1590],[600,1688],[585,1660],[600,1600]],[[864,1268],[836,1300],[800,1370],[765,1400],[765,1480],[880,1446],[905,1440]],[[884,1428],[830,1402],[765,1392],[765,1520],[856,1606],[890,1560]]];
const drawn=(x,y)=>{if(x<0||y<1056||x>=W||y>1700)return false;if(x>(y<1440?663:694)&&x<(y<1440?835:851))return false;const i=(y*W+x)*4,[r,g,b,a]=data.subarray(i,i+4);return a>128&&!(x>600&&x<900&&(g>205&&g-b>60||g>170&&b<125))&&!(x>800&&y>1625&&x<868+(y-1625)*1.1);};
// How far every dot is from the nearest one that is set, and which that is.
function nearest(set){const n=CW*CH,d=new Float64Array(n),of=new Int32Array(n),F=1e12;for(let i=0;i<n;i++){d[i]=set[i]?0:F;of[i]=i;}
 const line=(m,at)=>{const f=new Float64Array(m),o=new Int32Array(m),v=new Int32Array(m),z=new Float64Array(m+1);for(let q=0;q<m;q++){f[q]=d[at(q)];o[q]=of[at(q)];}let k=0;v[0]=0;z[0]=-F;z[1]=F;for(let q=1;q<m;q++){let s;do{const r=v[k];s=(f[q]+q*q-f[r]-r*r)/(2*q-2*r);}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=F;}k=0;for(let q=0;q<m;q++){while(z[k+1]<q)k++;const i=at(q);d[i]=(q-v[k])**2+f[v[k]];of[i]=o[v[k]];}};
 for(let x=0;x<CW;x++)line(CH,q=>q*CW+x);for(let y=0;y<CH;y++)line(CW,q=>y*CW+q);return {d,of};}
const seen=new Uint8Array(CW*CH),wing=[0,1,2,3].map(()=>new Uint8Array(CW*CH));
for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const X=x+X0,Y=y+Y0,i=y*CW+x,k=(X>MID?2:0)+(Y>along(SPLIT,X)?1:0);if(drawn(X,Y))seen[i]=wing[k][i]=1;HID.forEach((p,j)=>{if(within(X,Y,p))wing[j][i]=1;});}
// The glow of her arm eats little bites and holes into their edges: closed up again.
for(const w of wing){const R2=22*22,wide=nearest(w).d.map(n=>n<=R2?0:1),back=nearest(wide).d;for(let i=0;i<w.length;i++)if(back[i]>R2)w[i]=1;}
const EDGE=wing.map(w=>{const a=nearest(w).d,b=nearest(w.map(n=>1-n)).d;return Float32Array.from(a,(n,i)=>(sqrt(n)-sqrt(b[i]))/DOT);});
const edge=(k,p)=>{const x=clamp(p[0]*DOT+MID-X0,0,CW-1.01),y=clamp(GROUND-p[1]*DOT-Y0,0,CH-1.01),i=floor(x),j=floor(y),u=x-i,v=y-j,E=EDGE[k],o=j*CW+i,far=hypot(p[0]*DOT+MID-X0-x,GROUND-p[1]*DOT-Y0-y)/DOT;return mix(mix(E[o],E[o+1],u),mix(E[o+CW],E[o+CW+1],u),v)+far;};
// They sweep back from her spine, the upper pair more; each is hollowed a little.
const THICK=.0085,sheet=(k,x,y)=>{const a=abs(x+.0),up=k%2===0,o=max(0,a-.05);return (up?-.088:-.112)-(up?.40:.26)*o-.16*o*o+(up?-.10*(y-.6)*step(.05,.3,a):.10*(y-.45)*step(.05,.3,a))+.018*sin(o*9);};
const WING=[0,1,2,3].map(k=>p=>{const d=edge(k,p)+THICK,z=(abs(p[2]-sheet(k,p[0],p[1])))*.9;return hypot(max(d,0),z)-THICK;});
// ---- Her head, built looking straight ahead and then bowed and turned.
const AT=P(730,1322,.052),FWD=unit([-.70,-.50,.50]),SIDE=unit(cross([.10,1,.0],FWD)),UP=cross(FWD,SIDE),head=p=>{const q=sub(p,AT);return [dot(q,SIDE),dot(q,UP),dot(q,FWD)];},place=q=>[0,1,2].map(i=>AT[i]+SIDE[i]*q[0]+UP[i]*q[1]+FWD[i]*q[2]);
function face(q){const [x,y,z]=q,m=[abs(x),y,z];let d=egg(q,[0,.022,-.012],[.061,.070,.074]);d=smin(d,egg(q,[0,-.014,.010],[.051,.066,.056]),.03);d=smin(d,egg(q,[0,-.066,.036],[.017,.013,.015]),.028);d=smin(d,egg(m,[.026,-.020,.034],[.023,.024,.021]),.03);
 d=smax(d,-egg(m,[.0215,.003,.0765],[.016,.010,.0155]),.018);d=smin(d,egg(m,[.0215,-.0005,.0500],[.0138,.0098,.0112]),.005);// eyes, lowered: a smooth lid and nothing else
 d=smin(d,cone(q,[0,.012,.0600],[0,-.0185,.0725],.0044,.0060),.013);d=smin(d,egg(m,[.0058,-.0205,.0665],[.0048,.0042,.0058]),.006);// a small nose
 d=smin(d,egg(m,[.0045,-.0362,.0600],[.0092,.0040,.0062]),.005);return smin(d,egg(q,[0,-.0434,.0590],[.0102,.0048,.0068]),.005);}
// The few lines drawn on it: the lid's edge, a curve that hangs; a thin brow; the mouth, its corners a little up.
const lashes=q=>{const a=abs(q[0]);if(q[2]<.02)return 0;const line=(d,w)=>1-step(w*.5,w*1.5,abs(d)),e=a-.0215;return max(.9*line(q[1]+.0068-e*e*34,.0011)*(1-step(.0105,.0135,abs(e))),.40*line(q[1]-.0195+e*e*20,.0012)*(1-step(.009,.0145,abs(e))),.65*line(q[1]+.0399-q[0]*q[0]*14,.0008)*(1-step(.007,.0115,a)));};
// A limb or root that only ever rises: points [x, y, z, radius], smooth in between.
const column=pts=>{const c=curve(pts,240),lo=c[0][1],hi=c[240][1];return p=>{const y=clamp(p[1],lo,hi);let a=0,b=240;while(b-a>1){const m=a+b>>1;if(c[m][1]>y)b=m;else a=m;}const q=lerp(c[a],c[b],clamp((y-c[a][1])/(c[b][1]-c[a][1]||1)));return (hypot(p[0]-q[0],p[2]-q[2],p[1]-y)-q[3])*.93;};};
// ---- Hands: flat on their backs under the middle of the tooth (seen from the side), at its left and right edge, fingers outwards. s: -1 the drawing's left.
const HANDS=[{w:P(672,1086,.012),a:unit([-.84,.36,.04]),s:-1},{w:P(806,1088,.012),a:unit([.85,.36,.04]),s:1}].map(h=>{const b=unit(sub([0,.24,.97],h.a.map(n=>n*dot(h.a,[0,.24,.97]))));return {...h,b,n:cross(h.a,b).map(n=>n*(cross(h.a,b)[1]>0?1:-1))};});
// Every joint lies against the tooth instead of in it.
const rest=(p,r)=>{const e=.002;for(let k=0;k<8;k++){const d=r*.85-tooth(p);if(d<.0003)break;const g=unit([0,1,2].map(i=>tooth(p.map((n,j)=>n+(i===j?e:0)))-tooth(p.map((n,j)=>n-(i===j?e:0)))));p=add(p,g,d);}return p;};
const hand=({w,a,b,n})=>{const at=(l,c,u=0)=>add(add(add(w,a,l),b,c),n,u),F=[[-.027,.048,.0096],[-.0095,.057,.0102],[.0085,.056,.0102],[.0255,.047,.0096]].map(([c,l,r])=>[at(.056,c),at(.056+l*.55,c*1.22,-.002),at(.056+l,c*1.40,.007),r]),palm=[at(.034,-.012),at(.034,.012),at(.056,-.017),at(.056,.017)];
 const thumb=[at(.016,.018),at(.040,.040,.004),at(.063,.047,.010)];let laid=false;
 return p=>{if(!laid){laid=true;for(const f of F)for(let i=0;i<3;i++)f[i]=rest(f[i],f[3]);palm.forEach((q,i)=>{palm[i]=rest(q,i<2?.0165:.0125);});thumb.forEach((q,i)=>{thumb[i]=rest(q,.0095);});}
  let d=smin(cone(p,w,at(.03,0),.0185,.018),min(cone(p,palm[0],palm[1],.0165,.0165),cone(p,palm[2],palm[3],.0125,.0125)),.022);if(d>.09)return d;for(const [i,j,k,r] of F)d=smin(d,min(cone(p,i,j,r*1.06,r),cone(p,j,k,r,r*.82)),.007);return smin(d,min(cone(p,thumb[0],thumb[1],.0105,.0092),cone(p,thumb[1],thumb[2],.0092,.0072)),.010);};};
const hands=HANDS.map(hand);
// ---- Feet: on their toes. heel, ball, the way the toes point (x, z), and on which side the big toe is.
const foot=(ankle,heel,sole,dir,big)=>{const D=unit([dir[0],0,dir[1]]),S=[D[2],0,-D[0]],at=(f,s,y)=>add(add([sole[0],y,sole[2]],D,f),S,s),toes=[0,1,2,3,4].map(i=>{const s=big*(.030-i*.0155),long=[.046,.050,.045,.037,.028][i],r=[.0145,.0105,.0100,.0095,.0090][i];return [at(-.004,s*.92,.021),at(long*.6,s*1.12,.0185),at(long,s*1.16,.0105),r];});
 return p=>{let d=cone(p,ankle,heel,.029,.027);d=smin(d,cone(p,ankle,at(-.01,0,.034),.029,.021),.03);d=smin(d,cone(p,heel,at(-.006,0,.027),.023,.020),.03);d=smin(d,cone(p,at(-.004,-.021,.021),at(-.004,.021,.021),.0185,.0185),.022);if(d>.09)return d;for(const [a,b,c,r] of toes)d=smin(d,min(cone(p,a,b,r,r*.94),cone(p,b,c,r*.94,r)),.0065);return d;};};
const feet=[foot(P(656,1868,.150),P(660,1874,.108),P(650,0,.222),[-.10,1],1),foot(P(764,1866,.030),P(768,1868,-.012),P(757,0,.098),[-.02,1],-1)];
// ---- Her body.
const KNEE=P(806,1700,.215),KNEE2=P(866,1842,.125);
const ARMS=[[697,683,HANDS[0].w],[846,797,HANDS[1].w]].map(([x,e,w],i)=>column([[...P(x,1408,-.034),.040],[...P(mix(x,e,.55),1310,-.026),.0385],[...P(e,1222,-.008),.0325],[...P(mix(e,i?801:676,.4),1170,.002),.0325],[...w,.0205]]));
function flesh(p){
 let d=egg(p,P(784,1480,-.012),R(.116,.138,.080));d=smin(d,cone(p,P(706,1418,-.028),P(846,1408,-.028),.043,.043),.05);d=smin(d,egg(p,P(774,1590,-.004),R(.093,.140,.072)),.05);
 d=smin(d,egg(p,P(768,1660,-.018),R(.122,.090,.090)),.05);d=smin(d,smin(egg(p,P(690,1692,-.030),R(.108,.106,.104)),egg(p,P(808,1690,-.035),R(.092,.104,.100)),.085),.045);
 d=smin(d,min(egg(p,P(726,1500,.036),R(.050,.056,.042)),egg(p,P(822,1488,.036),R(.050,.056,.042))),.036);
 // Spine, shoulder blades, collar bones.
 d=smax(d,-cone(p,P(772,1420,-.120),P(772,1600,-.108),.018,.012),.045);d=smin(d,min(cone(p,P(766,1424,.022),P(706,1410,.012),.006,.007),cone(p,P(778,1424,.022),P(842,1402,.012),.006,.007)),.020);
 // Arms, straight up.
 for(const m of ARMS)d=smin(d,m(p),.045);for(const h of hands)d=smin(d,h(p),.014);
 // Neck.
 d=smin(d,cone(p,place([0,-.040,-.030]),P(766,1420,-.022),.034,.037),.030);
 // The leg that crosses over: thigh to the right, shin back to the left, foot in front.
 let a=cone(p,P(700,1690,.015),KNEE,.086,.0565);let s=smin(cone(p,add(KNEE,[0,-.014,-.006]),P(733,1788,.160),.050,.0525),cone(p,P(733,1788,.160),P(657,1866,.148),.0525,.0275),.03);a=smin(a,s,.030);a=smin(a,feet[0](p),.018);
 // The leg she kneels on: knee out and down to the right, shin back under her.
 let b=cone(p,P(812,1690,-.02),KNEE2,.094,.070);b=smin(b,egg(p,P(864,1796,.095),R(.074,.090,.074)),.03);b=smin(b,smin(cone(p,add(KNEE2,[0,-.012,-.01]),P(812,1858,.072),.052,.046),cone(p,P(812,1858,.072),P(764,1866,.030),.046,.029),.02),.016);b=smin(b,feet[1](p),.016);
 d=smin(d,a,.018);return smin(d,b,.015);}
const body=p=>{const q=head(p),far=hypot(...q);let d=flesh(p);if(far<.2)d=smin(d,face(q),.012);return d;};
// ---- Hair: smooth over the crown, parted by fine grooves, down her back between the wings.
const TAIL=[place([0,-.012,-.050]),P(752,1405,-.082),P(764,1490,-.112),P(766,1560,-.106)];
function hair(p){const q=head(p),[x,y,z]=q;let d=egg(q,[0,.022,-.016],[.0665,.0755,.0785]);d=smin(d,egg(q,[0,-.036,-.040],[.063,.066,.050]),.03);
 // Parted on one side; from there the strands fall over both temples and are drawn back. The face is left free under a slanting hairline.
 const line=z*.80-(y-.034)*.62-.026-x*.10-max(0,abs(x)-.03)*.35,o=x-.014,g=Math.atan2(z+.016,y+.03)-abs(o)*7,n=g*13+noise(x*16,y*12,z*12)*.9,top=step(-.03,.03,y);
 const calm=step(.012,.040,hypot(y+.03,z+.016));d+=-.0042+.0036*(1-abs(sin(n)))*step(.002,.016,abs(o))*calm+.0010*(1-abs(sin(n*2.3+1)))*calm+.0045*Math.exp(-o*o/.0000105)*top;d=smax(d,line,.005);
 let t=9;for(let i=0;i<3;i++){const r=[.050,.062,.052,.012],a=TAIL[i],b=TAIL[i+1],k=clamp(dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a))),c=lerp(a,b,k),o=sub(p,c),w=mix(r[i],r[i+1],k);t=smin(t,hypot(o[0],o[1]*.6,o[2]*1.75)-w,.03);}
 return smin(d,t*.75+.0034*(1-abs(sin(p[0]*150+noise(p[0]*12,p[1]*7,3)*1.6))),.02);}
// ---- The molar, upside down: chewing side on her hands, three roots up.
const ROOTS=[[[650,720,.01,.100],[612,600,.035,.086],[570,490,.040,.066],[546,405,.026,.040],[540,332,.004,.009]],[[757,710,-.05,.110],[758,570,-.062,.092],[766,470,-.062,.066],[764,370,-.055,.038],[738,280,-.044,.010]],[[846,720,.03,.090],[868,590,.045,.068],[889,490,.046,.051],[892,430,.040,.035],[892,382,.030,.009]]].map(l=>column(l.map(([x,y,z,r])=>[...P(x,y,z),r])));
function tooth(p){const y=p[1],box=(c,h,r)=>{const a=abs(p[0]-c[0])-h[0]+r,b=abs(p[1]-c[1])-h[1]+r,e=abs(p[2]-c[2])-h[2]+r;return hypot(max(a,0),max(b,0),max(e,0))+min(max(a,b,e),0)-r;};
 let d=box(P(742,862,0),[.222,.215,.170],.120);d=smin(d,egg(p,P(745,905,0),R(.200,.200,.208)),.06);d=smin(d,egg(p,P(628,930,.0),R(.122,.180,.165)),.05);d=smin(d,egg(p,P(862,945,.0),R(.118,.165,.165)),.05);
 for(const [x,z] of [[640,.085],[640,-.085],[852,.085],[852,-.085]])d=smin(d,egg(p,P(x,985,z),R(.088,.098,.080)),.045);
 // The dip between the cusps, both ways, and the shallow one up its front.
 d=smax(d,-cone(p,P(746,1072,-.4),P(746,1072,.4),.052,.052),.05);d=smax(d,-cone(p,P(500,1068,0),P(1000,1068,0),.036,.036),.05);d=smax(d,-egg(p,P(748,900,.245),R(.055,.20,.052)),.06);
 let r=9;for(const l of ROOTS)r=smin(r,l(p),.040);d=smin(d,r,.050);
 // The neck, where the root begins.
 return d+.005*step(.028,0,abs(y-P(0,700)[1]-.012*cos(p[0]*22)));}
// ---- What she kneels on.
const rock=p=>{const n=.016*noise(p[0]*11,p[1]*11,p[2]*11)+.006*noise(p[0]*29,p[1]*29,p[2]*29);let d=egg(p,[-.02,.02,-.075],[.195,.240,.150]);d=smin(d,egg(p,[.135,-.012,.075],[.105,.085,.105]),.05);return max(d*.9+n,-p[1]-.004);};
// ---- Meshes. Face and hands are finer; there both meshes lie on the very same surface and run a little over each other.
const all=p=>min(body(p),hair(p),tooth(p),rock(p),p[1]),one=()=>[[0,1]],inkOf=p=>{const q=head(p);return hypot(...q)<.12?1-lashes(q):1;};
const FINE=[[[-.150,.665,-.075],[.060,.935,.165]],[[-.265,1.040,-.075],[-.060,1.215,.105]],[[.010,1.035,-.075],[.205,1.205,.105]],[[-.215,-.012,.08],[.075,.115,.305]]],COARSE=1,inBox=(p,[lo,hi],m)=>p.every((n,i)=>n>lo[i]+m&&n<hi[i]-m);
part('all',()=>{const BIG=.0078*COARSE;
 solid(body,[[-.27,-.012,-.18],[.235,1.23,.32]],BIG,{kind:KIND.skin,bones:one,shade:inkOf,keep:p=>!FINE.some(b=>inBox(p,b,BIG*1.6))});for(const [i,b] of FINE.entries())solid(body,b,[.0024,.0030,.0044,.0044,.0044][i]*COARSE,{kind:KIND.skin,bones:one,shade:inkOf});
 solid(hair,[[-.16,.45,-.21],[.10,.95,.17]],.0042*COARSE,{kind:KIND.hair,bones:one});solid(tooth,[[-.37,1.08,-.25],[.27,2.13,.24]],.0100*COARSE,{kind:KIND.tooth,bones:one});
 WING.forEach((w,k)=>{const E=EDGE[k];let a=9,b=-9,c=9,d=-9;for(let i=0;i<E.length;i++)if(E[i]<0){const x=(i%CW+X0-MID)/DOT,y=(GROUND-Y0-floor(i/CW))/DOT;a=min(a,x);b=max(b,x);c=min(c,y);d=max(d,y);}solid(w,[[a-.02,c-.02,-.46],[b+.02,d+.02,-.05]],.0056*COARSE,{kind:k%2?KIND.lower:KIND.upper,bones:one});});
 solid(rock,[[-.26,-.012,-.27],[.28,.27,.22]],.016,{kind:KIND.rock,bones:one});
 // The plinth is turned on a lathe: rows of how far out, how high, from its top down.
 const rows=PLINTH.rows,N=56;rows.forEach(([a,y],i)=>{const n=abs(rows[i-1]?.[0]-a)+abs(rows[i-1]?.[1]-y)<1e-6;void n;});const base=[];for(let i=0;i<rows.length-1;i++){const [a,y,smooth]=rows[i],[b,w]=rows[i+1],nn=(A,B)=>unit([-(B[1]-A[1]),B[0]-A[0],0]),mine=nn(rows[i],rows[i+1]),top=smooth&&i?unit(add(mine,nn(rows[i-1],rows[i]))):mine,low=rows[i+1][2]&&i<rows.length-2?unit(add(mine,nn(rows[i+1],rows[i+2]))):mine,at=V.length;for(let k=0;k<=N;k++){const g=k/N*PI*2,c=cos(g),s=sin(g);for(const [r,h,m] of [[a,y,top],[b,w,low]])V.push({p:[c*r+PLINTH.x,h,s*r+PLINTH.z],n:[c*m[0],m[1],s*m[0]],b:one(),uv:[0,0],kind:KIND.plinth,hang:0,shade:1,of:99,ao:1});}
  for(let k=0;k<N;k++){const o=at+k*2;for(const t of [[o,o+2,o+1],[o+1,o+2,o+3]]){const [p,q,r]=t.map(n=>V[n]);if(p.p.every((n,j)=>abs(n-q.p[j])<1e-9)||q.p.every((n,j)=>abs(n-r.p[j])<1e-9)||p.p.every((n,j)=>abs(n-r.p[j])<1e-9))continue;T.push(dot(cross(sub(q.p,p.p),sub(r.p,p.p)),p.n)<0?[t[0],t[2],t[1]]:t);}}}
});
// How open each point is: how fast everything around it falls away in front of it.
for(const v of V){const thin=v.kind===KIND.upper||v.kind===KIND.lower,at=k=>clamp(all(v.p.map((n,j)=>n+v.n[j]*k))/k);if(v.kind===KIND.plinth){v.ao=v.p[1]>-.001?clamp(.35+.65*at(.05)*.5+.65*at(.12)*.5):1;continue;}v.ao=thin?clamp(.45+.55*at(.09)):clamp(.06+.24*at(.012)+.34*at(.045)+.36*at(.13));}
console.log(V.length,'points',T.length,'triangles');
// ---- Pictures of her beside the drawing.
if(look){const S=520,Hh=1200,NEAR=process.argv.includes('near'),PX=NEAR?1900:455,LOW=NEAR?.44:0,views=NEAR?[[0],[-.35],[-.95],[.5]]:[[0],[.75],[-1.2],[PI]],img=Buffer.alloc(S*Hh*3*views.length,90),L=unit([-.45,.65,.62]),COL={[KIND.skin]:[[112,176,88],[196,250,160]],[KIND.hair]:[[52,120,66],[112,190,104]],[KIND.tooth]:[240,235,205],[KIND.rock]:[70,95,80],[KIND.plinth]:[60,85,75]};
 views.forEach(([yaw],n)=>{const Z=new Float32Array(S*Hh).fill(-9),c=cos(yaw),s=sin(yaw),Q=V.map(v=>[((v.p[0]+(NEAR?.02:0))*c-(v.p[2]-(NEAR?.03:0))*s)*PX+S/2,Hh-60-(v.p[1]-LOW)*PX,v.p[0]*s+v.p[2]*c]),Lw=[L[0]*c+L[2]*s,L[1],-L[0]*s+L[2]*c];for(const t of T){const [a,b,d]=t.map(i=>Q[i]),A=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(abs(A)<1e-9)continue;for(let y=max(0,Math.ceil(min(a[1],b[1],d[1])));y<=min(Hh-1,max(a[1],b[1],d[1]));y++)for(let x=max(0,Math.ceil(min(a[0],b[0],d[0])));x<=min(S-1,max(a[0],b[0],d[0]));x++){const u=((b[0]-x)*(d[1]-y)-(b[1]-y)*(d[0]-x))/A,v=((d[0]-x)*(a[1]-y)-(d[1]-y)*(a[0]-x))/A,w=1-u-v;if(u<-1e-6||v<-1e-6||w<-1e-6)continue;const z=a[2]*u+b[2]*v+d[2]*w,i=y*S+x;if(z<=Z[i])continue;Z[i]=z;const g=t.map(i=>V[i]),nn=unit([0,1,2].map(k=>g[0].n[k]*u+g[1].n[k]*v+g[2].n[k]*w)),ao=g[0].ao*u+g[1].ao*v+g[2].ao*w,ink=g[0].shade*u+g[1].shade*v+g[2].shade*w;let col=COL[g[0].kind];if(!col){const o=((Math.round(GROUND-(g[0].p[1]*u+g[1].p[1]*v+g[2].p[1]*w)*DOT))*W+Math.round((g[0].p[0]*u+g[1].p[0]*v+g[2].p[0]*w)*DOT+MID))*4;col=[...data.subarray(o,o+3)];}
   const l=(.38+.72*max(0,dot(nn,Lw)))*(.35+.65*ao)*(.25+.75*ink),o=(y*S*views.length+x+n*S)*3;const two=Array.isArray(col[0]),lit=clamp((.30+.75*max(0,dot(nn,Lw)))*(.45+.6*ao)),rim=two&&g[0].kind===KIND.skin?(1-clamp(-nn[0]*0+nn[0]*s+nn[2]*c))**3*.7:0;for(let k=0;k<3;k++)img[o+k]=two?clamp(mix(mix(col[0][k],col[1][k],lit),[104,226,84][k],rim)*(.35+.65*ink),0,255):clamp(col[k]*l,0,255);}}});
 if(NEAR){await sharp(img,{raw:{width:S*views.length,height:Hh,channels:3}}).png().toFile(here('../../test-results/room-fairy/near.png'));process.exit();}
 const all4=await sharp(img,{raw:{width:S*views.length,height:Hh,channels:3}}).png().toBuffer(),k=PX/DOT,draw=await sharp(ART).flatten({background:{r:90,g:90,b:90}}).resize(Math.round(W*k)).extract({left:Math.round(MID*k-S/2)<0?0:Math.round(MID*k-S/2),top:0,width:S,height:Math.round(H*k)}).png().toBuffer();
 fs.mkdirSync(here('../../test-results/room-fairy'),{recursive:true});await sharp({create:{width:S*5,height:Hh,channels:3,background:{r:90,g:90,b:90}}}).composite([{input:draw,left:0,top:Math.round(Hh-60-GROUND*k)},{input:all4,left:S,top:0}]).png().toFile(here('../../test-results/room-fairy/look.png'));process.exit();}
// ---- The wings' colors, with what her body hides filled in from the nearest dots of the wing.
{const clean=nearest(seen.map(n=>1-n)).d.map(n=>n>25?1:0),{d,of}=nearest(clean),rgb=Buffer.alloc(CW*CH*3);for(let i=0;i<CW*CH;i++){const j=seen[i]&&d[i]<40?i:of[i],o=((floor(j/CW)+Y0)*W+j%CW+X0)*4;for(let k=0;k<3;k++)rgb[i*3+k]=data[o+k];}
 const raw={raw:{width:CW,height:CH,channels:3}},soft=await sharp(rgb,raw).blur(9).raw().toBuffer();for(let i=0;i<CW*CH;i++){const k=step(4,30,sqrt(d[i])-3);for(let c=0;c<3;c++)rgb[i*3+c]=mix(rgb[i*3+c],soft[i*3+c],k);}
 await sharp(rgb,raw).webp({quality:84}).toFile(here('../../shared/book/room/fairy.webp'));}
const lists=[slimmer(.0016,()=>[.0075,0]),slimmer(.0065,()=>[.010,0])];
packed(new URL('../../shared/book/room/fairy.bin',import.meta.url),lists,12000,v=>[v.ao*255,v.shade*255,v.kind]);
