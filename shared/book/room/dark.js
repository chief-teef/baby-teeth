// The room behind the EXIT door: blackness full of pink static, without corners you could see, and in it only the author's plastic table and chairs
// (after their drawing: pale pink where the light falls, plum and charcoal where it doesn't). Measures and places are in exit.js.
import {EXIT,END,DARK,SET,TABLE} from './exit.js';
import {DEN,DENSET,HOUSE,place} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),mix=(a,b,t)=>a+(b-a)*t;
const VIEW='uniform vec3 R,U,D;uniform vec2 tanF;vec4 seen(vec3 p){vec3 r=p-eye;float z=dot(r,D);return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}';
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;${VIEW}out vec3 at;flat out vec3 nor;void main(){at=v;nor=n;gl_Position=seen(v);}`,
`in vec3 at;flat in vec3 nor;out vec4 o;uniform sampler2D soapS;uniform vec4 feet;uniform vec2 lifts;
// Where the chairs are right now, and the cosine and sine of their turn.
uniform vec4 CHAIR[4];
// Where the table and the doorway are, and how the light from the doorway narrows along x and z.
uniform vec4 spot_;uniform vec2 thin_;
float spot(vec2 p,float k){return exp(-dot(p,p)*k);}
void main(){vec2 p=abs(nor.x)>.5?at.zy:abs(nor.y)>.5?at.xz:at.xy,w=fwidth(p);float far=length(at-eye);
 // Squares of static, a few picture points large however far away; where one size gives way to the next the two are mixed square by square.
 float l=max(0.,log2(max(sqrt(w.x*w.y),.4*max(w.x,w.y))*2.2/.007+1e-4)),k=floor(l);vec2 jump=grainT*vec2(13.,29.);if(texelFetch(grainS,ivec2(floor(p/(.014*exp2(k))))+7&255,0).b<l-k)k+=1.;
 vec4 n=texelFetch(grainS,ivec2(floor(p/(.007*exp2(k)))+jump+k*31.)&255,0),big=texture(soapS,p/5.1+vec2(time*.012,-time*.02)),slow=texture(soapS,p/2.3-time*.008);
 float thick=.72+.55*smoothstep(.25,.75,big.g);vec3 c=mix(vec3(.085,.022,.070),vec3(.275,.085,.225),n.r*n.r);
 c+=vec3(.62,.17,.48)*smoothstep(1.-.27*thick,1.02,n.g)*(.5+.5*n.b);c+=vec3(.42,.20,.36)*step(.982,n.b)*thick;
 // Faint red threads that wander through it.
 float line=abs(slow.a-.5+.08*(big.g-.5));c+=vec3(.42,.03,.2)*(1.-smoothstep(.004,.02,line))*step(.55,big.r)*.4*n.g;
 // Further off it sinks into black.
 c*=mix(1.,.38,smoothstep(3.,20.,far));
 // The small room is too near for that: there its corners and the far walls sink away from the table, in uneven drifts.
 if(thin_.x<1.2){vec3 d=(at-vec3(spot_.x,1.,spot_.y))*vec3(1,.9,1);c*=mix(1.15,.16,smoothstep(1.5,4.1,length(d)+2.6*(big.b-.5)+1.2*(slow.g-.5)));}
 if(nor.y>.5){vec2 q=at.xz-spot_.xy;float r=length(q);c+=vec3(.20,.09,.17)*(exp(-r*r*.33)+.5*exp(-r*r*.06))*(.35+.9*n.r);
  if(r<2.4){float s=1.-.62*spot(q,2.6);for(int i=0;i<4;i++){vec2 d=at.xz-CHAIR[i].xy;d=vec2(d.x*CHAIR[i].z-d.y*CHAIR[i].w,d.x*CHAIR[i].w+d.y*CHAIR[i].z);s*=1.-.6*spot(d,9.);vec2 g=vec2(abs(d.x)-.28,d.y);s*=1.-.75*max(spot(g-vec2(.02,.28),420.),spot(g-vec2(-.025,-.335),420.));}
   vec2 t=abs(vec2(q.x+q.y,q.y-q.x))*.7071;t=t.x>t.y?t:t.yx;s*=1.-.75*spot(t-vec2(.43,0),360.);c*=s;}
  vec2 a=at.xz-feet.xy,b=at.xz-feet.zw,u=at.xz-who.xy;c*=1.-who.z*min(.85,.5*spot(u,5.)+.6*lifts.x*spot(a,60.)+.6*lifts.y*spot(b,60.));}
 // What little light comes in through the doorway.
 {vec3 d=at-vec3(spot_.z,nor.y>.5?0.:1.1,spot_.w);d.xz*=thin_;float near=exp(-dot(d,d)*.55);c+=(nor.y>.5?vec3(.20,.20,.27):vec3(.12,.07,.10))*near*(.5+.7*n.r);}
 o=vec4(grain(c,.02),1);}`];
// place: where a piece stands and the cosine and sine of its turn. a: how much light reaches it, then across and along the seat (along is -1 off the seat).
const PLASTIC=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;${VIEW}uniform vec4 foot4;out vec3 at,nor,q;void main(){vec4 k=foot4;at=vec3(v.x*k.z+v.z*k.w+k.x,v.y,v.z*k.z-v.x*k.w+k.y);nor=vec3(n.x*k.z+n.z*k.w,n.y,n.z*k.z-n.x*k.w);q=a;gl_Position=seen(at);}`,
`in vec3 at,nor,q;out vec4 o;uniform sampler2D soapS;uniform vec3 sun_;
void main(){vec3 n=normalize(nor),e=normalize(eye-at),L=normalize(sun_);if(dot(n,e)<0.)n=-n;
 // Soft patches as from a wide airbrush keep the shade from being even.
 vec4 m=texture(soapS,at.xy*.23+at.zx*.31);float lit=(dot(n,L)*.86+.07)*q.x+(m.g-.5)*.22;
 vec3 deep=mix(vec3(.270,.145,.245),vec3(.285,.245,.275),smoothstep(.4,.62,m.a+.35*(n.x*-.6+n.z*.4))),c=mix(deep,vec3(.60,.345,.555),smoothstep(.17,.46,lit));c=mix(c,vec3(.99,.745,.935),smoothstep(.45,.63,lit));
 // Grooves in the seat, fanning out towards the front.
 if(q.z>=0.){float g=abs(fract(q.y*4.5)-.5),w=fwidth(q.y*4.5)+1e-3,on=smoothstep(.16,.24,q.z)*smoothstep(.9,.8,q.z)*step(abs(q.y),.8);c=mix(c,c*vec3(.50,.42,.52),(1.-smoothstep(.07,.07+w+.05,g))*on*min(1.,.25/w));}
 // Smooth plastic: a wide soft shine, and an edge that takes on the static's pink.
 float rim=pow(1.-max(0.,dot(n,e)),3.);c+=vec3(1.,.93,1.)*(.10*pow(max(0.,dot(reflect(-e,n),L)),22.)*q.x)+vec3(.15,.04,.12)*rim;c*=mix(.82,1.,smoothstep(0.,.35,at.y));
 vec4 s=texelFetch(grainS,ivec2(gl_FragCoord.xy*900./size.y+grainT*vec2(13.,29.))&255,0);c*=mix(1.,.62,smoothstep(5.,24.,length(at-eye)));o=vec4(grain(c+vec3(.10,.02,.07)*(s.g-.5),.035),1);}`];
// Shapes are made of bands: rows of [middle, half of the wide side, half of the thin side], rounded off at the corners.
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const curve=(p,t)=>{const n=p.length-1,x=Math.max(0,Math.min(n-1e-6,t*n)),i=Math.floor(x),u=x-i,g=k=>p[Math.max(0,Math.min(n,k))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))));};
// keys: [x, y, z, wide side's direction x, y, z, half wide, half thin].
function band(out,keys,steps,shade,round=false){const N=12,rows=[];for(let i=0;i<=steps;i++){const t=i/steps,k=curve(keys,t),e=.004,go=unit(sub(curve(keys,Math.min(1,t+e)).slice(0,3),curve(keys,Math.max(0,t-e)).slice(0,3))),c=k.slice(0,3);let a=k.slice(3,6);a=unit(add(a,go,-dot(a,go)));const b=cross(go,a),ring=[];
  for(let j=0;j<N;j++){const w=(j+.5)/N*Math.PI*2,C=Math.cos(w),S=Math.sin(w),x=Math.sign(C)*Math.abs(C)**.55,y=Math.sign(S)*Math.abs(S)**.55;ring.push([add(add(c,a,x*k[6]),b,y*k[7]),unit(add(a.map(v=>v*Math.sign(C)*Math.abs(C)**1.45/k[6]),b,Math.sign(S)*Math.abs(S)**1.45/k[7]))]);}rows.push([ring,c,go]);}
 const put=([p,n])=>out.push(...p,...n,shade(p),0,-1);for(let i=0;i<steps;i++)for(let j=0;j<N;j++){const J=(j+1)%N,A=rows[i][0],B=rows[i+1][0];for(const q of [A[j],A[J],B[J],A[j],B[J],B[j]])put(q);}
 if(!round)for(const [r,s] of [[rows[0],-1],[rows[steps],1]])for(let j=0;j<N;j++){const n=r[2].map(v=>v*s);put([r[1],n]);put([r[0][j][0],n]);put([r[0][(j+1)%N][0],n]);}}
function chair(){const out=[],free=()=>1,low=p=>mix(.62,.95,Math.min(1,Math.abs(p[0])/.3))*(p[1]<.36?.92:1);
 // One long band: up a front leg, back along the arm, over the top and down again on the other side.
 const half=[[-.10,.852,-.327, -.3,.95,0, .042,.014],[0,.865,-.330, 0,1,0, .042,.014],[.10,.852,-.327, .3,.95,0, .042,.014],[.19,.805,-.315, .72,.69,0, .042,.014],[.247,.727,-.288, .95,.3,0, .040,.014],[.272,.655,-.235, 1,-.1,.1, .037,.014],[.286,.622,-.14, 1,-.1,0, .036,.013],[.295,.617,-.02, 1,0,0, .037,.013],[.297,.622,.10, 1,0,0, .038,.013],[.295,.612,.19, 1,0,0, .039,.014],[.292,.555,.237, 1,0,0, .040,.016],[.291,.44,.25, 1,0,0, .040,.018],[.297,.22,.265, 1,0,0, .034,.018],[.306,0,.282, 1,0,0, .025,.016]];
 // The wide side must not flip over at the top, so each side is its own band, meeting in the middle.
 for(const s of [1,-1])band(out,half.map(([x,y,z,a,b,c,w,t])=>[x*s,y,z,a*s,b,c,w,t]),56,free,false);
 // The side of each front leg, so that it is an angle and not a board.
 for(const s of [1,-1]){band(out,[[.318*s,.585,.205,0,0,1,.028,.009],[.319*s,.44,.226,0,0,1,.034,.009],[.321*s,.22,.245,0,0,1,.027,.009],[.323*s,0,.267,0,0,1,.020,.009]],10,free);
  // Back legs, slanting out and back, angled too.
  band(out,[[.20*s,.43,-.205,1,0,0,.040,.014],[.222*s,.30,-.243,1,0,0,.034,.013],[.243*s,.14,-.293,1,0,0,.027,.012],[.258*s,0,-.338,1,0,0,.022,.012]],10,low);band(out,[[.236*s,.42,-.17,0,0,1,.045,.009],[.25*s,.30,-.216,0,0,1,.034,.009],[.266*s,.14,-.272,0,0,1,.026,.009],[.277*s,0,-.32,0,0,1,.020,.009]],10,free);}
 // The back's slats fan out from the seat to the top.
 const top=x=>{let best=half[0],near=9;for(let i=0;i<=200;i++){const p=curve(half,.077+i/200*.3),d=Math.abs(p[0]-Math.abs(x));if(d<near){near=d;best=p;}}return best;};
 for(let i=-3;i<=3;i++){const t=i/3,wide=Math.abs(i)===3?.027:.018,x=.238*t,p=top(x);band(out,[[.172*t,.405,-.200,1,0,0,wide*1.1,.008],[.180*t,.50,-.222,1,0,0,wide,.007],[mix(.18,.238,.62)*t,mix(.5,p[1],.55),-.268,1,0,0,wide,.007],[x,p[1],p[2]+.002,1,0,0,wide*.95,.007]],12,free);}
 // The solid foot of the back.
 band(out,[[-.19,.445,-.208,0,1,-.2,.036,.008],[0,.447,-.222,0,1,-.2,.036,.008],[.19,.445,-.208,0,1,-.2,.036,.008]],12,free);
 // The seat: a shallow dish whose front edge rolls down.
 {const I=22,J=18,at=(u,v)=>{const w=mix(.200,.274,Math.min(1,v*1.25)),r=Math.max(0,(v-.84)/.16);return [u*w,.432-.021*(1-u**4)*Math.sin(Math.PI*Math.min(1,v*1.08))+.008*(1-v)**3-.030*r*r,mix(-.212,.232,v)+.018*(1-u*u)*v];},put=(u,v)=>{const e=.004,p=at(u,v),n=unit(cross(sub(at(u,v+e),at(u,v-e)),sub(at(u+e,v),at(u-e,v))));out.push(...p,...n,mix(.58,.84,v),u,Math.max(0,v));};
  for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=i/I*2-1,b=(i+1)/I*2-1,c=j/J,d=(j+1)/J;for(const [u,v] of [[a,c],[b,c],[b,d],[a,c],[b,d],[a,d]])put(u,v);}
  const edge=[];for(let i=0;i<=6;i++)edge.push([-1,i/6]);for(let i=1;i<6;i++)edge.push([i/3-1,1]);for(let i=6;i>=0;i--)edge.push([1,i/6]);band(out,edge.map(([u,v])=>{const p=at(u,v),arch=v>=1?.012*(1-u*u):0;return [p[0],p[1]-.024+arch*.5,p[2],0,1,0,.029-arch,.007];}),60,p=>.9);}
 return out;}
function table(){const out=[],{r:R,h}=TABLE,S=72,line=[[0,h],[R-.05,h],[R-.018,h-.003],[R-.004,h-.012],[R,h-.026],[R-.002,h-.052],[R-.012,h-.056],[R-.018,h-.03],[0,h-.03]],n=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];return i<2?[0,1]:i>6?[0,-1]:unit([-(b[1]-a[1]),b[0]-a[0],0]).slice(0,2);});
 for(let i=0;i<line.length-1;i++)for(let j=0;j<S;j++){const at=(k,s)=>{const a=s/S*Math.PI*2,[r,y]=line[k],[p,q]=n[k];out.push(r*Math.sin(a),y,r*Math.cos(a),p*Math.sin(a),q,p*Math.cos(a),k>6?.35:1.04,0,-1);};for(const [k,s] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]])at(k,s);}
 const under=p=>mix(1,.58,Math.max(0,Math.min(1,(p[1]-.38)/.28)));for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,s=Math.sin(a),c=Math.cos(a),leg=(r,y,w,out_)=>out_?[s*(r+.004),y,c*(r+.004),c,0,-s,w,.011]:[s*(r-w*.8),y,c*(r-w*.8),s,0,c,w*.8,.010];for(const o of [true,false])band(out,[leg(.385,h-.032,.066,o),leg(.392,.56,.052,o),leg(.41,.28,.040,o),leg(.432,0,.029,o)],14,under);}
 return out;}
// The walls, with the doorway left open in the one you come through.
function shell(){const d=[],quad=(n,p)=>{for(const i of [0,1,2,0,2,3])d.push(...p[i],...n);},{x0,x1,z0,z1,h}=DARK,a=EXIT.x-EXIT.half,b=EXIT.x+EXIT.half,T=EXIT.h;
 for(const [y,n] of [[0,1],[h,-1]])quad([0,n,0],[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]);for(const [x,n] of [[x0,1],[x1,-1]])quad([n,0,0],[[x,0,z0],[x,0,z1],[x,h,z1],[x,h,z0]]);quad([0,0,-1],[[x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1]]);
 for(const [p,q,y] of [[x0,a,0],[b,x1,0],[a,b,T]])quad([0,0,1],[[p,y,z0],[q,y,z0],[q,h,z0],[p,h,z0]]);
 // The doorway itself.
 for(const [x,n] of [[a,1],[b,-1]])quad([n,0,0],[[x,0,END],[x,0,z0],[x,T,z0],[x,T,END]]);for(const [y,n] of [[.001,1],[T,-1]])quad([0,n,0],[[a,y,END],[b,y,END],[b,y,z0],[a,y,z0]]);return d;}
// The small one behind the car wash: you come in from +x, where the strips hang.
function small(){const d=[],quad=(n,p)=>{for(const i of [0,1,2,0,2,3])d.push(...p[i],...n);},{x:x0,z:z0}=place(DEN.u1,DEN.half),{x:x1,z:z1}=place(DEN.u0,-DEN.half),{h}=DEN,Z=(z0+z1)/2,b=HOUSE.bay.half;
 for(const [y,n] of [[0,1],[h,-1]])quad([0,n,0],[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]);for(const [z,n] of [[z0,1],[z1,-1]])quad([0,0,n],[[x0,0,z],[x1,0,z],[x1,h,z],[x0,h,z]]);
 for(const [x,n,a,c] of [[x0,1,z0,z1],[x1,-1,z0,Z-b],[x1,-1,Z+b,z1]])quad([n,0,0],[[x,0,a],[x,0,c],[x,h,c],[x,h,a]]);return d;}
// Both rooms: the table and chairs, where the doorway is, and where the light comes from (over the right shoulder of whoever comes in).
const gate=place(DEN.u0,0),BIG={...SET,spot:[TABLE.x,TABLE.z,EXIT.x,DARK.z0],thin:[1.5,1],sun:[.74,.72,.20]},SMALL={...DENSET,spot:[DENSET.TABLE.x,DENSET.TABLE.z,gate.x,gate.z],thin:[1,.5],sun:[-.20,.72,.74]};
export function createDark({gl,program,vao}){const walls=program(...SHELL),plastic=program(...PLASTIC),rooms=new Map([[BIG,vao(shell(),[3,3],6)],[SMALL,vao(small(),[3,3],6)]]),seat=vao(chair(),[3,3,3],9),board=vao(table(),[3,3,3],9),spots=new Float32Array(16);
 const draw=({set,inView},it)=>{const {TABLE,CHAIRS}=it;
  set(plastic);gl.uniform3f(plastic.u.sun_,...it.sun);gl.uniform1i(plastic.u.soapS,13);if(inView(TABLE.x,.4,TABLE.z,.7)){gl.uniform4f(plastic.u.foot4,TABLE.x,TABLE.z,1,0);board.paint();}
  for(const c of CHAIRS)if(inView(c.x,.45,c.z,.62)){gl.uniform4f(plastic.u.foot4,c.x,c.z,Math.cos(c.turn),Math.sin(c.turn));seat.paint();}
  set(walls);CHAIRS.forEach((c,i)=>spots.set([c.x,c.z,Math.cos(c.turn),Math.sin(c.turn)],i*4));gl.uniform4fv(walls.u.CHAIR,spots);gl.uniform1i(walls.u.soapS,13);gl.uniform4f(walls.u.spot_,...it.spot);gl.uniform2f(walls.u.thin_,...it.thin);rooms.get(it).paint();};
 return {draw:a=>draw(a,BIG),den:a=>draw(a,SMALL)};}
