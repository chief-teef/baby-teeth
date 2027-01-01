// Sculpts the fish-headed woman's body for the bubble room, from outlines traced in the author's picture: node scripts/room/girl.mjs
// Writes shared/book/room/girl.bin: one closed skin for trunk, hips and legs, and her two socks. Points are the picture's own (see girl.js: X, Y); z and widths are metres.
import {writeFileSync} from 'node:fs';
import {X,Y,M,px,py,suit,tube,TRUNK} from '../../shared/book/room/girl-lines.js';
// [down, front, back, sideways middle, half as thick]. The thighs are fuller than in the picture, to match her seat (the author's wish): they run on from it and narrow only towards the knee.
const NEAR=[[646,372,412,.085,.012],[651,350,430,.088,.040],[665,317,455,.092,.062],[685,295,475,.096,.080],[710,284,488,.099,.093],[735,280,497,.102,.101],[760,278,504,.104,.107],[785,275,510,.106,.111],[815,271,514,.107,.114],[850,268,512,.108,.116],[880,268,506,.109,.119],[905,270,503,.110,.119],[935,275,500,.108,.116],[965,282,494,.105,.111],[1000,293,482,.100,.102],[1045,311,463,.094,.088],[1080,325,449,.090,.077],[1130,335,433,.085,.066],[1180,339,418,.078,.056],[1230,340,405,.072,.046]],
 FAR=[[650,385,415,-.085,.012],[656,358,436,-.088,.040],[670,327,462,-.092,.062],[690,304,484,-.096,.080],[715,292,498,-.099,.093],[740,288,508,-.102,.101],[770,287,515,-.104,.107],[800,285,519,-.106,.112],[830,283,519,-.107,.115],[855,282,515,-.108,.117],[875,282,510,-.109,.118],[900,285,502,-.108,.118],[930,292,493,-.105,.115],[960,301,484,-.100,.109],[990,313,476,-.092,.101],[1015,324,471,-.083,.093],[1040,337,468,-.072,.085],[1075,360,471,-.053,.075],[1105,380,476,-.038,.067],[1135,398,483,-.025,.060],[1165,412,492,-.014,.055],[1195,424,502,-.004,.050],[1250,440,510,.010,.042]],
 SOCK=[[1110,330,434,.085,.069],[1137,331,434,.084,.069],[1155,331,433,.082,.068],[1175,331,425,.080,.064],[1200,332,415,.077,.059],[1225,333,410,.074,.055],[1250,335,407,.072,.053],[1275,334,406,.070,.052],[1295,325,408,.069,.052],[1315,306,410,.068,.053],[1335,283,413,.068,.054],[1352,266,416,.068,.055],[1366,260,419,.068,.054],[1376,264,419,.068,.049],[1381,285,405,.068,.036]],
 SOCK2=[[1170,430,503,-.008,.053],[1192,428,505,-.004,.054],[1215,430,510,.000,.053],[1240,436,512,.006,.050],[1265,441,516,.010,.048],[1290,434,521,.012,.047],[1310,418,526,.013,.048],[1335,413,532,.014,.050],[1352,416,531,.014,.050],[1364,424,522,.014,.046],[1370,436,500,.014,.034]],
 // The seat: [across, down, sideways, half long, half high, half thick]. High, round and well out behind, as in the shape the author asked for; the small of the back is in TRUNK.
 SEAT=[[467,757,.098,94,122,.113],[466,764,-.098,94,122,.113]];
const smin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*h*k/6;};
const ball=([a,d,z,l,h,w])=>{const c=[X(a),z],r=[l/M,h/M,w];return (x,e,Z)=>{const p=[(x-c[0])/r[0],(e-d)/h,(Z-c[1])/r[2]],q=Math.hypot(...p),g=Math.hypot(p[0]/r[0],p[1]/r[1],p[2]/r[2])/Math.max(q,1e-6);return q<.05?-Math.min(...r):(q-1)/g;};};
const T=tube(TRUNK),N=tube(NEAR),F=tube(FAR),S=tube(SOCK),S2=tube(SOCK2),B1=ball(SEAT[0]),B2=ball(SEAT[1]);
const body=(x,d,z)=>{const t=T(x,d,z),n=smin(N(x,d,z),B1(x,d,z),.035),f=smin(F(x,d,z),B2(x,d,z),.035);return smin(smin(t,n,.05),smin(t,f,.05),.03);};
// The socks' slanted tops, as drawn, and a few soft folds.
const fold=(x,d,z,s)=>.0032*Math.sin(d*.115+Math.sin(x*22+s)*1.4+z*18+s)*Math.max(0,1-Math.max(0,d-1180-s*40)/170);
const sock=(x,d,z)=>Math.max(S(x,d,z)-fold(x,d,z,0),(1139+(px(x)-331)*.155-d)/M),sock2=(x,d,z)=>Math.max(S2(x,d,z)-fold(x,d,z,1),(1229-(px(x)-432)*.49-d)/M);
// Surface nets: a point in every small cube the skin passes through, then pulled exactly onto it.
function net(f,[x0,x1,y0,y1,z0,z1],s){const nx=Math.ceil((x1-x0)/s),ny=Math.ceil((y1-y0)/s),nz=Math.ceil((z1-z0)/s),W=nx+1,H=ny+1,D=nz+1,g=new Float32Array(W*H*D),at=(i,j,k)=>(k*H+j)*W+i,F=(x,y,z)=>f(x,py(y),z);
 for(let j=0;j<H;j++)for(let k=0;k<D;k++)for(let i=0;i<W;i++)g[at(i,j,k)]=F(x0+i*s,y0+j*s,z0+k*s);
 const id=new Int32Array(W*H*D).fill(-1),P=[],Q=[],e=.002,grad=p=>[0,1,2].map(a=>{const q=[...p],r=[...p];q[a]+=e;r[a]-=e;return (F(...q)-F(...r))/(2*e);});
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let c=[0,0,0],n=0;const v=[];for(let q=0;q<8;q++)v.push(g[at(i+(q&1),j+(q>>1&1),k+(q>>2))]);for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b)&&(v[a]<0)!==(v[a|b]<0)){const t=v[a]/(v[a]-v[a|b]),o=[a&1,a>>1&1,a>>2];o[b===1?0:b===2?1:2]+=t;c=c.map((u,m)=>u+o[m]);n++;}if(!n)continue;let p=[x0+(i+c[0]/n)*s,y0+(j+c[1]/n)*s,z0+(k+c[2]/n)*s],m;for(let r=0;r<4;r++){m=grad(p);const l=m[0]**2+m[1]**2+m[2]**2||1,d=Math.max(-.004,Math.min(.004,F(...p)/l));p=p.map((u,a)=>u-m[a]*d);}m=grad(p);const l=Math.hypot(...m)||1;id[at(i,j,k)]=P.length;P.push([...p,...m.map(u=>u/l)]);}
 const quad=(a,b,c,d,turn)=>{if(Math.min(a,b,c,d)<0)return;Q.push(turn?[a,c,b]:[a,b,c],turn?[a,d,c]:[a,c,d]);};
 for(let k=1;k<nz;k++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const o=g[at(i,j,k)]<0;if(o!==g[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],!o);if(o!==g[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],!o);if(o!==g[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],!o);}
 return {P,Q};}
const box=(a,b,d0,d1,z)=>[X(a),X(b),Y(d1),Y(d0),-z,z],parts=[net(body,box(225,600,322,1250,.26),.0125),net(sock,box(245,450,1120,1390,.16),.011),net(sock2,box(400,545,1175,1390,.12),.011)];
// The body's triangles come in two lists that share the seam: the water of the suit first, then skin.
const {P,Q}=parts[0],wet=P.map(p=>suit(p[0],py(p[1]),p[2])),lists=[Q.filter(t=>t.some(i=>wet[i]>-.004)),Q.filter(t=>t.some(i=>wet[i]<.004)),parts[1].Q,parts[2].Q];
const all=[...parts[0].P,...parts[1].P,...parts[2].P],o1=parts[0].P.length,o2=o1+parts[1].P.length;lists[2]=lists[2].map(t=>t.map(i=>i+o1));lists[3]=lists[3].map(t=>t.map(i=>i+o2));
// Head: points, then how many triangles in each list. A point is three 16-bit places (a tenth of a millimetre) and three bytes of direction and one spare.
const n=lists.map(l=>l.length),head=new Uint32Array([all.length,...n]),pts=Buffer.alloc(all.length*10);all.forEach((p,i)=>{for(let k=0;k<3;k++){pts.writeInt16LE(Math.round(p[k]*1e4),i*10+k*2);pts.writeInt8(Math.round(p[3+k]*127),i*10+6+k);}});
writeFileSync(new URL('../../shared/book/room/girl.bin',import.meta.url),Buffer.concat([Buffer.from(head.buffer),pts,Buffer.from(Uint16Array.from(lists.flat(2)).buffer)]));console.log('points',all.length,'triangles',n);
