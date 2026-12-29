// The woman with the fish head, who stands beside the EXIT door in the bubble room as in the author's picture. Her head is the drawing itself (fish.webp);
// trunk, hips, legs and socks are one body sculpted from outlines traced in the picture (girl.bin, scripts/room/girl.mjs), and her resting arm and socks wear the drawing's own color and lines.
// She stays where she is, breathes, and waves without stopping.
import {EXIT,END} from './exit.js';
import {M,X,Y,px,py,SUIT,PIECES,K,TRUNK,tube} from './girl-lines.js';
// Where she stands, which way she is turned (0: along +x, across the door), and how much room she takes up. HAND, below, is the room her waving hand takes up.
export const GIRL={x:EXIT.x-1.02,z:END-1,r:.42,h:2.05,turn:.62};
// From her own measures (x towards her back, z towards you when you see her as in the picture) to the room. She is turned so that the side in the picture meets you as you walk in.
const C=Math.cos(GIRL.turn),S=Math.sin(GIRL.turn);
export const place=(x,z)=>[GIRL.x-x*C+z*S,GIRL.z-x*S-z*C],HAND=(([x,z])=>({x,z,r:.18}))(place(-.60,-.16));
// Where the head's middle is in her own measures (x towards her back, y up), and how long it is: 489 of the picture's points, which are 423 dots in fish.webp.
export const HEAD={x:X(266),y:Y(255),long:489/M};
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
// The waving arm: shoulder, elbow, wrist, and the way the palm looks (towards the hall you come from). The shader turns it around elbow and wrist.
const SHOULDER=[X(366),Y(408),-.138],ELBOW=add(SHOULDER,unit([-.97,.10,-.10]),.31),UP=unit([-.80,.60,.0]),WRIST=add(ELBOW,UP,.26),PALM=(()=>{const n=[-.30,0,.95];return unit(add(n,UP,-dot(n,UP)));})();
// A smooth body through slices: [down, front, back, sideways middle, half its thickness sideways]. kind says what it is made of; u runs around, v is the height (or how far along the waving arm).
// put: places slices that are not measured in the picture: [along, across from, across to, middle, half thickness] to [point, how far along].
function body(out,kind,rows,I=28,fine=5,put=null){const P=rows.map(([y,a,b,z,w])=>put?[y,(a+b)/2,(b-a)/2,z,w]:[Y(y),(X(a)+X(b))/2,(X(b)-X(a))/2,z,w]),at=t=>{const k=Math.min(P.length-2,Math.floor(t)),f=t-k,p=[P[Math.max(0,k-1)],P[k],P[k+1],P[Math.min(P.length-1,k+2)]];return p[0].map((_,i)=>{const [a,b,c,d]=p.map(q=>q[i]),v=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));return i===2||i===4?Math.max(.0008,v):v;});};
 const J=(P.length-1)*fine,g=[],mid=[],far=[];for(let j=0;j<=J;j++){const [y,x,rx,z,rz]=at(j/fine),place=(u,v)=>put?put(y,u,v):[u,y,v];mid.push(place(x,z));for(let i=0;i<=I;i++){const a=i/I*Math.PI*2,p=place(x+Math.cos(a)*rx,z+Math.sin(a)*rz);g.push(p);far.push(put?p[3]:p[1]);}}
 const W=I+1,n=(j,i)=>{const p=g[j*W+(i+1)%I],q=g[j*W+(i-1+I)%I],r=g[Math.min(J,j+1)*W+i],s=g[Math.max(0,j-1)*W+i],c=unit(cross([0,1,2].map(k=>p[k]-q[k]),[0,1,2].map(k=>r[k]-s[k])));return dot(c,[0,1,2].map(k=>g[j*W+i][k]-mid[j][k]))<0?c.map(v=>-v):c;};
 for(let j=0;j<J;j++)for(let i=0;i<I;i++)for(const [J_,I_] of [[j,i],[j,i+1],[j+1,i+1],[j,i],[j+1,i+1],[j+1,i]])out.push(...g[J_*W+I_].slice(0,3),...n(J_,I_),kind,I_/I,far[J_*W+I_]);}
// girl.bin: how many points, how many triangles in each list (suit, skin, near sock, far sock), the points, the triangles. Unpacked to [place, direction, kind, across, down].
// kinds: 0 her resting arm, 1 trunk and legs, 2 and 5 socks, 3 the waving arm. z is towards you when you see her as in the picture; her weight is on that hip.
export function girlBody(bin){const v=new DataView(bin),n=v.getUint32(0,true),count=[1,2,3,4].map(i=>v.getUint32(i*4,true)),tri=20+n*10,d=[];let t=tri;
 count.forEach((c,l)=>{for(let i=0;i<c*3;i++,t+=2){const p=20+v.getUint16(t,true)*10;for(let k=0;k<3;k++)d.push(v.getInt16(p+k*2,true)/1e4);for(let k=0;k<3;k++)d.push(v.getInt8(p+6+k)/127);d.push([1,1,2,5][l],0,d[d.length-6]);}if(!l)WATER=d.length/9;});
 // The near arm hangs down, the hand resting against the front of the leg.
 body(d,0,[[353,361,363,.122,.001],[355,346,380,.125,.026],[362,331,396,.130,.043],[375,317,407,.138,.054],[395,306,418,.147,.060],[420,300,426,.155,.061],[442,298,428,.161,.059],[460,306,426,.169,.055],[475,322,417,.171,.051],[490,332,411,.174,.048],[520,334,411,.182,.046],[560,338,415,.194,.044],[600,350,421,.206,.043],[625,350,419,.213,.042],[660,339,404,.222,.040],[700,325,389,.231,.036],[740,310,364,.238,.031],[765,304,350,.241,.027],[785,300,348,.243,.025]],26);
 body(d,0,[[775,304,347,.244,.02],[790,298,351,.244,.023],[812,290,350,.244,.022],[832,289,347,.242,.018],[846,297,343,.241,.01]],20,4);
 for(const [x,y,l] of [[298,828,30],[311,832,38],[325,831,37]])body(d,0,[[y-12,x-5,x+5,.242,.006],[y-6,x-8,x+8,.242,.0115],[y+l*.45,x-7.8,x+8,.239,.0112],[y+l*.85,x-6,x+7.5,.235,.0098],[y+l,x-2,x+4,.234,.003]],10,3);
 body(d,0,[[772,336,347,.236,.006],[790,337,352,.236,.012],[815,339,352,.234,.0115],[845,336,349,.232,.0105],[861,339,346,.231,.003]],10,3);
 // The other arm is up. Along it 0 is the shoulder, .3 the elbow, .55 the wrist; the bend is rounded.
 const A=.31,B=.57,out=unit(add(ELBOW,SHOULDER,-1)),soft=.07,bend=s=>{const t=Math.max(0,Math.min(1,(s-A+soft)/(2*soft)));return t*t*(3-2*t);};
 const line=[SHOULDER],step=.005,way=s=>unit(add(out.map(v=>v*(1-bend(s))),UP,bend(s)));for(let s=0;s<.6;s+=step)line.push(add(line.at(-1),way(s+step/2),step));
 const slip=add(WRIST,line[Math.round(B/step)],-1),spine=s=>{const k=Math.max(0,Math.min(line.length-2,Math.floor(s/step))),p=add(line[k],way(s),s-k*step);return add(p,slip,bend(s));};
 const arm=(s,u,v)=>{const T=way(s),W=unit(cross(PALM,T)),N=cross(T,W),p=add(add(spine(s),W,u),N,v),r=Math.max(0,Math.min(1,(s-B+.02)/.05));return [...p,bend(s)+r];};
 body(d,3,[[-.052,-.001,.001,0,.001],[-.049,-.022,.022,0,.021],[-.035,-.046,.046,0,.045],[0,-.060,.060,0,.058],[.05,-.058,.058,0,.056],[.13,-.050,.050,0,.049],[.21,-.044,.044,0,.044],[.28,-.042,.043,0,.042],[.34,-.045,.044,0,.043],[.40,-.043,.042,0,.040],[.47,-.035,.035,0,.031],[.53,-.028,.028,0,.022],[.565,-.027,.027,0,.020]],26,5,arm);
 body(d,3,[[.54,-.02,.02,0,.014],[.56,-.029,.029,0,.019],[.59,-.038,.036,0,.019],[.625,-.041,.039,0,.017],[.645,-.038,.037,0,.013],[.652,-.028,.028,0,.006]],20,4,arm);
 // Fingers, a little spread; side 1 is the way the thumb points: towards her head.
 const side=cross(PALM,UP)[2]>0?1:-1,finger=(s,u,lean,l,r,v=0)=>body(d,3,[[0,-r*.7,r*.7,0,r*.7],[.012,-r,r,0,r],[l*.55,-r*.94,r*.94,-.002,r*.94],[l*.86,-r*.8,r*.8,0,r*.78],[l,-r*.25,r*.25,.001,r*.25]],10,3,(k,a,b)=>arm(s+k*Math.cos(lean)-a*Math.sin(lean),side*(u+k*Math.sin(lean)+a*Math.cos(lean)),b+v));
 finger(.632,.029,.13,.080,.0098);finger(.636,.0095,.03,.090,.0100);finger(.634,-.010,-.07,.083,.0097);finger(.628,-.029,-.19,.066,.0088);finger(.572,.026,.72,.074,.0112,.004);
 // How far her arms are outside her trunk: what would be inside it is left away, since the suit is see-through.
 const trunk=tube(TRUNK);for(let i=0;i<d.length;i+=9)if(d[i+6]===0||d[i+6]===3)d[i+7]=trunk(d[i],py(d[i+1]),d[i+2]);
 return new Float32Array(d);}
// Placed in the room: she faces +x, so her drawing's right is the room's -x. line: 0 herself, 1 the soft dusky line around her, which is a slightly larger copy seen from the inside.
const patch=(f,P)=>`drawn(vec2(${P.to.map(f)}),vec2(${P.box.slice(0,2).map(f)}))`,vec=(f,p)=>`vec3(${p.map(f).join()})`;
export const GIRLSHADER=(VIEW,THROUGH,f)=>[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;${VIEW}uniform float line;out vec3 at,nor,rest;out float near,off;flat out int kind;
vec3 round_(vec3 p,vec3 k,float w){float c=cos(w),s=sin(w);return p*c+cross(k,p)*s+k*dot(k,p)*(1.-c);}
void main(){rest=v;near=n.z;off=a.y;kind=int(a.x+.5);vec3 p=v,m=n;float h=smoothstep(.1,1.4,v.y);
 // The wave: the lower arm swings around the elbow, and the hand follows a moment later.
 if(kind==3){const vec3 K=${vec(f,PALM)},E=${vec(f,ELBOW)},H=${vec(f,WRIST)};float up=min(a.z,1.),hand=max(a.z-1.,0.),w=(.28*sin(time*5.4)-.13)*up,g=(.26*sin(time*5.4-.75))*hand;p=H+round_(p-H,K,g);p=E+round_(p-E,K,w);m=round_(m,K,g+w);h=1.;}
 // She breathes, and her weight goes a little from one leg to the other.
 p.x+=h*(.006*sin(time*.55)+.003*sin(time*.23+1.));p.z+=h*.007*sin(time*.41);if(kind==1)p+=n*.0035*sin(time*1.25)*smoothstep(1.,1.3,v.y);
 const float C=${f(C)},S=${f(S)};at=vec3(${f(GIRL.x)}-p.x*C+p.z*S,p.y,${f(GIRL.z)}-p.x*S-p.z*C);nor=vec3(-m.x*C+m.z*S,m.y,-m.x*S-m.z*C);at+=nor*line*clamp(distance(at,eye)*tanF.y*2./size.y*1.1,.0025,.012);gl_Position=seen(at);}`,
`in vec3 at,nor,rest;in float near,off;flat in int kind;out vec4 o;uniform sampler2D soapS,fishT;uniform float line;${SUIT(f)}
// The drawing's own dots for a piece of her: to: its corner in fish.webp, box: its corner in the picture.
vec3 drawn(vec2 to,vec2 box){return texture(fishT,(to+(vec2(rest.x*${f(M)}+380.,down(rest.y))-box)*${f(K)})/vec2(1024,1480)).rgb;}
void main(){${THROUGH}
 // Her skin stops where the water begins: there is no body under it.
 float hem=kind==1?cut(rest):-1.,cover=clamp((.0035-hem)/(fwidth(hem)+1e-5)+.5,0.,1.);if(cover<.02)discard;
 if((kind==0||kind==3)&&off<0.)discard;
 vec3 n=normalize(nor),e=normalize(eye-at),c;float to=dot(n,e);bool sock=kind==2||kind==5;if(line>.5){if(to>-.02||(kind==1||!sock&&rest.y>1.2)&&to<-.4)discard;c=sock?vec3(.70,.60,.70):vec3(.55,.33,.37);o=vec4(grain(mix(c,gloom(away),away),.05),1);return;}
 if(to<0.){if(!sock)discard;n=-n;to=-to;}
 // Flat, dusty skin as in the drawing, with a soft dusky edge; the drawing itself where it faces the way it was drawn.
 vec4 m=texture(soapS,vec2(rest.x+rest.z*.35,rest.y)*vec2(1.3,1.1)+rest.z*.4);float own=smoothstep(.55,.92,near),up=nor.y*.5+.5;
 if(!sock){c=mix(vec3(.925,.635,.630),vec3(.905,.605,.605),m.g);if(kind==0)c=mix(c,${patch(f,PIECES.arm)},own);
  c*=.985+.07*smoothstep(-.6,.8,nor.y);float edge=pow(1.-to,2.2);c=mix(c,c*vec3(.62,.50,.56),edge*.8*(kind==0?1.-own*.6:1.));if(kind!=1&&rest.y>1.2)c=mix(c,c*vec3(.70,.55,.62),(1.-smoothstep(.0,.012,off))*.7);}
 else{own=smoothstep(.1,.5,abs(near));c=vec3(.955,.915,.955);vec3 p=kind==2?${patch(f,PIECES.sock)}:${patch(f,PIECES.sock2)};c=mix(c,p*1.02,own);
  c*=.90+.12*smoothstep(-.7,.6,nor.y);c=mix(c,c*vec3(.74,.64,.78),pow(1.-to,2.4)*.75);c=mix(c,c*vec3(.80,.72,.84),smoothstep(.035,.0,rest.y)*.6);}
 c=mix(c,vec3(.60,.37,.43),smoothstep(-.0045,-.0015,hem)*.9);c=mix(c,c*vec3(.86,.76,.80),smoothstep(-.022,-.004,hem)*.6);// The hem: one clean line, with a little shade below it.
 if(kind==1){float gap=(rest.z-.005)/.0035;c=mix(c,vec3(.60,.37,.43),exp(-gap*gap)*.75*smoothstep(.62,.72,rest.y)*smoothstep(.002,-.012,hem));}// Where her thighs meet.
 c=mix(c,gloom(away),away);o=vec4(grain(c,.065),cover);}`];

// The swimsuit is water: no body under it, the room shows through, a little hazy, in the drawing's faint soap colors. Little bubbles rise inside (the author wants no fish in it). line: 2 its far side, 3 its near side.
export const WATERSHADER=(VIEW,THROUGH,f)=>[GIRLSHADER(VIEW,THROUGH,f)[0].replace('at+=nor*line','at+=0.*nor*line'),
`in vec3 at,nor,rest;in float near;flat in int kind;out vec4 o;uniform sampler2D soapS;uniform float line;${SUIT(f)}
void main(){${THROUGH}
 float leg=cut(rest),la=fwidth(leg)+1e-4;vec3 n=normalize(nor),e=normalize(eye-at);float to=dot(n,e);if(leg<.0035-la||(line<2.5?to>0.:to<=0.))discard;n*=sign(to);
 vec2 w=vec2(rest.x+rest.z*.6,rest.y);vec4 m=texture(soapS,w*.9+vec2(.013,-.021)*time),k=texture(soapS,w*1.7+vec2(-.017,-.012)*time+(m.ga-.5)*.3);
 n=normalize(n+vec3(m.g-.5,k.a-.5,k.g-.5)*.35);float face_=max(0.,dot(n,e)),rim=pow(1.-face_,2.6),net=pow(1.-min(1.,abs(k.g-m.a)*3.4),8.)*(1.-.85*smoothstep(-.02,.06,rest.x));
 // Pale straw and sage above, pink and lilac over the seat, as painted.
 vec3 c=mix(vec3(.85,.84,.74),vec3(.76,.84,.79),smoothstep(.35,.7,m.g));c=mix(c,vec3(.90,.74,.84),smoothstep(.45,.75,k.a)*.7);c=mix(c,vec3(.93,.78,.87),smoothstep(1.16,.95,rest.y)*.6);c=mix(c,.80+.20*cos(6.2832*(m.g*.9+rest.y*.8+rim*.5+vec3(0.,.33,.67))),.25+.35*rim);
 float a=.30+.16*m.a+.34*rim+.30*net*.5;c=mix(c,vec3(1),net*.55);
 if(line>2.5){vec3 L=normalize(vec3(.35,.8,-.55)),r=reflect(-e,n);float shine=pow(max(0.,dot(r,L)),40.)*.5;c=mix(c,vec3(1),shine);a=max(a,shine);}else a*=.6;
 // Quite milky low at the back and between the legs.
 float back=smoothstep(.0,.08,rest.x)*(1.-.75*abs(near));if(line>2.5)a=max(a,.66*back);a=mix(a,.97-.22*abs(near),smoothstep(1.22,1.02,rest.y)*smoothstep(-.02,.07,rest.x));a=mix(a,line>2.5?.86:a*.4,smoothstep(1.20,1.02,rest.y)*smoothstep(.06,-.03,rest.x));if(line<2.5&&rest.y<1.2)a*=.45;
 // Along the leg line a narrow pale band, right up to the line drawn on her skin.
 if(line>2.5){float band=smoothstep(.0125,.009,leg);c=mix(c,vec3(1.,.93,.97),band*.38);a=max(a,band*.80);}a=min(a,.97)*clamp((leg-.0035)/la+.5,0.,1.);
 o=vec4(grain(c,.07),1.)*a*(1.-away);}`];
// How many of girlBody()'s first corners are the water.
export let WATER=0;
// The little bubbles in the water: [x, y, z, size] in the room, at a time. They rise, sway and fade at both ends.
const AIR=Array.from({length:80},(_,i)=>{const r=k=>{const s=Math.sin((i+1)*k)*43758.5453;return s-Math.floor(s);};return {a:Math.sqrt(r(12.98))*.78,b:r(78.23)*6.283,p:r(37.7),r:.006+.017*r(93.9)**2.2,long:7+9*r(51.3),id:r(17.1)*7};});
const INNER=[[850,340,440,.06],[800,300,490,.13],[700,290,450,.135],[610,280,412,.105],[540,265,418,.115],[470,255,425,.135],[400,290,410,.115]].map(([y,a,b,w])=>[Y(y),(X(a)+X(b))/2,(X(b)-X(a))/2,w]);
export const inWater=t=>AIR.map(b=>{const u=((t/b.long+b.p)%1+1)%1,y=INNER[0][0]+.05+(INNER.at(-1)[0]-INNER[0][0]-.05)*u,k=Math.max(0,INNER.findIndex(r=>r[0]>=y)-1),A=INNER[k],B=INNER[k+1],s=(y-A[0])/(B[0]-A[0]),[,mx,rx,rz]=A.map((v,i)=>v+(B[i]-v)*s),w=b.b+.35*Math.sin(t*.9+b.p*9),e=Math.min(1,u*9,(1-u)*9);
 const [X_,Z_]=place(mx+Math.cos(w)*b.a*rx,Math.sin(w)*b.a*rz);return [X_,y,Z_,b.r*Math.max(.02,e),b.id,1];});
