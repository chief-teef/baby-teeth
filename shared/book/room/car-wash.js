// The car wash, after the author's picture: you step through the doorway straight outside. Wet concrete with oil on it, suds, bubbles, a pale building with neon letters, heaped clouds and
// fish swimming in a sky of stars and soft colors. Its measures are in car-wash-way.js, the fish in car-wash-fish.js, the clouds in car-wash-sky.js, the letters in car-wash-sign.js, its picture (car-wash.webp) comes from scripts/room/car-wash.mjs.
import {HALF,DOOR,WASHZ} from './shaders.js';
import {BOOK,place,outside,HOUSE,DEN,parted,BANK,PUFFS,SIDE} from './car-wash-way.js';
import {LINES,WIDE,SPAN,FAR} from './car-wash-sign.js';
import {core,clouds,FAR as AWAY,NEAR,RIM,createHeap} from './car-wash-sky.js';
import {FISH,model,swimmers} from './car-wash-fish.js';
import {LYING,dead,under} from './car-wash-dead.js';
import {GLOSS} from './floor.js';
// fairy.js, frames.js and raia.js keep their pictures on this unit too, so each binds its own before it draws.
const UNIT=30,f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=WASHZ,IN=HALF+DOOR.deep,B=HOUSE,S=B.sign,BAY=B.bay;
// out_: how far out from the wall a point is, how far to the right, and how high.
const VIEW=`uniform vec3 R,U,D;uniform vec2 tanF;vec4 seen(vec3 p){vec3 r=p-eye;float z=dot(r,D);return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}vec3 world(vec3 p){return vec3(${f(-IN)}-p.x,p.y,${f(Z)}-p.z);}`,
 // Seen from the endless room, only what the doorway shows, and the haze of the way there.
 THROUGH=`float away=0.;if(eye.x>${f(-HALF)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(at.x<${f(-HALF-.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}||g.y<0.))discard;away=fogged(length(g-eye));}`,
 // Behind the doorway's plane, out here: not in the opening, where the endless room shows.
 BEHIND=`if(at.x>${f(-HALF)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(eye.x>${f(-HALF)}||abs(g.z-${f(Z)})<${f(DOOR.half)}&&g.y<${f(DOOR.h)})discard;}`,
 END='o=vec4(grain(mix(c,gloom(away),away),.045),1);',
 FILM='vec3 film(float t){return .5+.5*cos(6.2832*(t+vec3(.0,.36,.66)));}',
 // The neon's light at a place on or before the front of the building: w, across and up.
 SIGN=`float tube(vec2 w){vec2 q=(w-vec2(0,${f(S.y)}))/${f(S.big)};vec2 k=abs(q)/vec2(${SPAN.map(f).join()});if(max(k.x,k.y)>.99)return ${f(FAR*S.big)};float r=textureLod(wash,vec2(q.x/${f(SPAN[0])}*.5+.5,(${f(BOOK.sign)}-q.y/${f(SPAN[1])}*63.)/${f(BOOK.h)}),0.).r;return r*r*${f(FAR*S.big)};}
// How far from the sign as a whole, for the light that reaches further than the map of distances.
float sign_(vec2 w){return length(max(abs(w-vec2(0,${f(S.y)}))-vec2(${f((WIDE/2-.1)*S.big)},${f(.38*S.big)}),0.));}`;
// The sky: the picture's own colors (two small pictures in car-wash.webp: the colors, and how thick the dust lies), laid around in six pieces, every other one mirrored. Black above.
const SKY=['layout(location=0) in vec2 v;void main(){gl_Position=vec4(v,.99999,1);}',`out vec4 o;uniform sampler2D wash;uniform vec3 R,U,D;uniform vec2 tanF;
// Specks: much is how many of the cells hold one; they are never thinner than the screen can show. Crosses: small stars with four points.
vec2 cell(vec3 d){vec3 a=abs(d);return a.y>.72?d.xz/a.y+9.:a.x>a.z?d.zy/a.x:d.xy/a.z+4.;}
vec3 tint(float h){return mix(vec3(1.,.68,.84),vec3(1.,.95,.98),h);}
vec3 specks(vec2 p,float k,float much,float px){p*=k;vec4 h=texelFetch(grainS,ivec2(floor(p))&255,0);vec2 q=fract(p)-.16-.68*h.xy;float s=max(.07+.09*h.z*h.z,px*k*.85);return step(1.-much,h.w)*smoothstep(s,s*.3,length(q))*(.45+.55*h.z)*tint(h.x);}
vec3 crosses(vec2 p,float k,float much,float px){p*=k;vec4 h=texelFetch(grainS,ivec2(floor(p))+91&255,0);vec2 q=fract(p)-.5-.3*(h.xy-.5);float a=(h.z-.5)*1.4,s=.16+.26*h.y*h.y;q=abs(mat2(cos(a),sin(a),-sin(a),cos(a))*q)/s;float r=sqrt(q.x)+sqrt(q.y);return step(1.-much,h.w)*(smoothstep(1.05,.75,r)+.5*exp(-dot(q,q)*9.))*(.75+.25*sin(time*(1.+h.x)+h.y*40.))*tint(h.z);}
void main(){vec2 q=gl_FragCoord.xy/size*2.-1.;vec3 d=normalize(D+R*q.x*tanF.x+U*q.y*tanF.y),at=eye+d*190.;${THROUGH}
 // From the endless room it is never on this side of the wall, nor over the lawn before the doorway: it would hide them.
 if(eye.x>${f(-HALF)}&&d.x>=0.)discard;
 // Looking back through the doorway: that is the endless room's.
 if(eye.x<${f(-HALF)}&&d.x>0.){vec3 g=eye+d*(${f(-HALF)}-eye.x)/d.x;if(abs(g.z-${f(Z)})<${f(DOOR.half)}&&g.y<${f(DOOR.h)})discard;}
 float up=asin(clamp(d.y,-1.,1.)),px=2.*tanF.y/size.y;vec4 m=textureLod(lawnS,d.xz*.16+d.y*.12+time*.0004,2.),n=textureLod(lawnS,d.zy*.21+d.x*.17+vec2(.3,-time*.0005),2.);
 // Where in the picture this is; its colors run a little, as wet paint does.
 float round=atan(-d.z,-d.x)*.95493+.5+(m.r-.5)*.16,k=floor(round),x=round-k,y=(.53-up)/.44+(n.r-.5)*.26;if(mod(k,2.)>.5)x=1.-x;vec2 w=clamp(vec2(x,y),vec2(.006,.01),vec2(.994,.99))*vec2(128,64);
 vec3 c=textureLod(wash,(vec2(760,${BOOK.sky})+w)/vec2(1024,${BOOK.h}),0.).rgb;float thick=textureLod(wash,(vec2(892,${BOOK.sky})+w)/vec2(1024,${BOOK.h}),0.).r,high=smoothstep(.10,-.10,y);
 c=mix(c,vec3(.006,.002,.006),high);c*=c*.35+.82;c=mix(c,vec3(.03,.008,.03),smoothstep(.07,-.02,up));
 // The dust lies in drifts: thick where the picture has it, in long swirls, and hardly any between.
 float a=textureLod(lawnS,d.xz*.33+d.y*.5+(m.rg-.5)*.35,1.).r,b=textureLod(lawnS,d.zy*.9+d.x*.6+(n.rg-.5)*.5,0.).r,swirl=smoothstep(.13,.0,abs(a-.5+.25*(b-.5))),drift=smoothstep(.44,.70,a*.6+b*.4+.22*swirl);
 float dust=clamp(mix(.12+1.25*sqrt(thick),.62,high)*(.05+1.4*drift)+.22*swirl*(1.-.4*high),0.,1.)*smoothstep(.05,.22,up);vec2 p=cell(d);
 vec3 s=specks(p,112.,dust*.80,px)+specks(mat2(.80,.60,-.60,.80)*p+3.7,131.,dust*.80,px)*.85+specks(mat2(.39,.92,-.92,.39)*p+7.1,83.,dust*dust*.6+.01,px)+crosses(p,46.,.02+.30*dust*dust,px)+crosses(p+1.3,21.,.03+.10*dust,px);c+=s*(1.-.55*c)*smoothstep(.05,.2,up);
 ${END.replace('.045','.05')}}`];
// The building and every tube. what: 0 pale wall, 1 blue trim, 2 inside the bay, 3 green tube light, 4 hanging strip, 5 neon letter, 6 the pink line, 7 an inked edge, 8 the curtain of strips before the small static room.
const BUILD=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec2 k;${VIEW}out vec3 at,nor,own;flat out int what;out float s;
// Who walks here and the camera, both out from the wall and across: the strips make way for them, and along the line between (parted in car-wash-way.js). n.y is a strip's own middle.
uniform vec4 gap;
void main(){own=v;what=int(k.x);s=k.y;nor=vec3(-n.x,n.y,-n.z);vec3 p=v;
 if(what==4||what==8){float w=s*s*(what==4?.10:.035),m=n.y;p.x+=w*sin(time*.8+m*3.1+v.x);p.z+=w*.5*sin(time*.6+m*(what==4?5.:1.5));
  float l=gap.z-gap.x;vec2 c=mix(gap.xy,gap.zw,clamp((v.x-gap.x)/(abs(l)<.001?.001:l),0.,1.));float on=(what==4?1.-smoothstep(.35,1.3,abs(c.x-v.x)):(1.-smoothstep(.12,.52,abs(c.x-${f(DEN.u0)})))*smoothstep(${f(B.u+.1)},${f(B.u+.45)},gap.z))*.92*sqrt(s),d=m-c.y;p.z+=(d<0.?-1.:1.)*sqrt(d*d+on*on)-d;p.x+=on*.12*sin(m*40.);
  nor=vec3(1.,(v.z-m)/(what==4?.125:.17),0.);}
 at=world(p);gl_Position=seen(at);}`,
`in vec3 at,nor,own;flat in int what;in float s;out vec4 o;uniform sampler2D wash;uniform float flick;${SIGN}
void main(){${THROUGH}vec3 n=normalize(nor),e=normalize(eye-at),c;float face=max(0.,dot(n,e)),m=textureLod(lawnS,own.zy*.11+own.x*.13,0.).r,g=texture(lawnS,own.zy*.9+own.x*.7).a;
 if(what==0){
  // Wet pale plaster: faint seams on the front, drips from the top, suds' light from below.
  bool front=n.x>.5;c=vec3(.70,.69,.65)*(.84+.11*m+.07*g);float drip=textureLod(lawnS,vec2(own.z*.55+own.x*.55,own.y*.025),0.).r;c*=1.-.07*smoothstep(.45,.75,drip)*smoothstep(1.,5.5,own.y);
  vec2 seam=abs(fract(vec2(own.z+own.x,own.y)/vec2(1.25,1.4)+.5)-.5);if(front)c*=1.-.16*smoothstep(.012,.0,min(seam.x*1.25,seam.y*1.4));c*=.78+.22*smoothstep(0.,.9,own.y);
  c*=mix(vec3(.80,.74,.84),vec3(1.02,1.,.98),n.x*.5+.5);c+=vec3(.20,.06,.17)*exp(-own.y*.9);
  if(front){float d=tube(own.zy),l=own.y-${f(B.line)};float w=sign_(own.zy);vec3 skin=c;c*=vec3(.40,.38,.46)*mix(1.,.20,exp(-d*2.6));
   // The plaster is dark but for the neon: mint close to the letters, violet round that, teal far over the wall; pink up and down from the line.
   c+=skin*(flick*(vec3(.0,1.25,.86)*exp(-d*12.)*1.05+vec3(.0,.62,.56)*exp(-d*4.)*.42+vec3(.50,.04,.95)*exp(-abs(d-.30)*7.)*.42+(1.-exp(-d*2.2))*(vec3(.02,1.,.80)*exp(-w*1.3)*.62+vec3(.06,.80,.70)*exp(-w*.40)*.34)));c=mix(c,vec3(.80,.02,.24),.9*smoothstep(.19,.10,abs(l)));c+=vec3(1.,.02,.34)*exp(-abs(l)*6.)*.75+skin*vec3(1.5,.05,.60)*(exp(-abs(l)*1.5)*.50+exp(-abs(l)*.5)*.16);
   c+=vec3(.08,.36,.10)*exp(-(own.z+${f(B.half)})*.9)+vec3(.40,.02,.34)*exp(-(${f(B.half)}-own.z)*1.1);}
  else c=c*.5+(own.z<0.?vec3(.16,.62,.18):vec3(.66,.06,.58))*exp(-(own.x-${f(B.u)})*.22)*(.35+.65*exp(-own.y*.16));
  }
 else if(what==1){c=vec3(.17,.20,.46)*(.7+.5*max(0.,n.y)+.3*g)+vec3(.25,.45,.8)*pow(1.-face,3.)*.6;c+=vec3(1.,.08,.5)*exp(-abs(own.y-${f(B.line)})*1.6)*.55;}
 else if(what==2){
  // Dark tiles, green from the lights, wet.
  vec2 t=abs(n.y)>.5?own.xz:abs(n.x)>.5?own.zy:own.xy;vec2 j=abs(fract(t/.42)-.5);float line=smoothstep(.46,.49,max(j.x,j.y));c=vec3(.030,.026,.050)*(.8+.7*m)*(1.-.5*line);float lamp=0.;for(int i=0;i<2;i++){vec3 w=own-vec3(${f(B.u+.9)}+float(i)*1.4,${f(BAY.h-.12)},0);w.z=max(0.,abs(w.z)-2.);lamp+=max(.15,dot(vec3(n.x,n.y,-n.z)*vec3(-1,1,1),-normalize(w)))/(1.+dot(w,w)*1.5);}
  c+=vec3(.26,.62,.42)*lamp*(.35+.35*g)*(1.-.4*line)+vec3(.25,.05,.20)*exp(-own.y*1.3)*.5;}
 else if(what==3){c=mix(vec3(.30,.90,.52),vec3(.76,1.,.84),smoothstep(.3,1.,face));}
 else if(what==4||what==8){float x=nor.y,round=sqrt(max(0.,1.-x*x*.96)),fold=.5+.5*sin(own.z*19.+own.x*60.),g2=texture(lawnS,vec2(own.z*1.7+own.x*9.,own.y*.10)).r;
  if(what==8&&eye.x<${f(-IN-DEN.u0)}){
   // From inside they are made of the same static as the walls.
   vec4 h=texelFetch(grainS,ivec2(floor(own.zy/(.004*exp2(max(0.,floor(log2(max(fwidth(own.y),fwidth(own.z))*550.+1e-4)+.5)))))+grainT*vec2(13.,29.))&255,0);c=mix(vec3(.085,.022,.070),vec3(.30,.095,.245),h.r*h.r)+vec3(.62,.17,.48)*smoothstep(.74,1.02,h.g)*(.5+.5*h.b);c*=(.30+.95*round*round)*(.65+.5*g2);c+=vec3(.30,.10,.24)*pow(round,18.)*.22;}
  else{
   // Wet dark red plastic, rounded, a long shine down each, green from the lamps above and the static's pink creeping out below.
   c=mix(vec3(.060,.006,.022),vec3(.40,.040,.095),round*(.35+.75*g2))*(.55+.45*fold);c+=vec3(.95,.62,.78)*pow(max(0.,1.-abs(x+.38)*1.6),9.)*(.12+.35*g2)+vec3(.20,.62,.40)*smoothstep(${f(BAY.h-1.7)},${f(BAY.h)},own.y)*round*.38+vec3(.80,.10,.50)*exp(-own.y*2.1)*(.16+.34*round*g2);}
  c*=mix(.35,1.,smoothstep(1.,.86,abs(x)));}
 else if(what==5){c=mix(mix(vec3(.80,.14,.95),mix(vec3(.16,.98,.42),vec3(.06,.90,.74),.5+.5*sin(own.z*1.7+own.y*2.)),smoothstep(.22,.50,face)),vec3(.62,1.,.86),smoothstep(.62,.96,face))*flick*1.15;}
 else if(what==6)c=mix(vec3(1.,.0,.30),vec3(1.,.80,.90),smoothstep(.55,.95,face));
 else c=vec3(.10,.07,.11);
 if(what<3||what==7)c=grade(c);${END}}`];
// Suds: every lump a ball, roughened, full of tiny bubbles up close, with the ink where it turns away.
const FOAM=[`layout(location=0) in vec3 v;layout(location=1) in vec4 a;layout(location=2) in float b;${VIEW}out vec3 at,nor,own;flat out vec2 kind;void main(){vec3 p=v;float k=b*40.;p*=1.+.10*sin(v.x*5.+k)*sin(v.y*6.+k*1.7)*sin(v.z*5.5+k*.6);float live=1.+.015*sin(time*.7+k);p.y*=.9;own=p*a.w+b*7.;at=world(vec3(a.x,a.z,a.y)+p*a.w*live);nor=vec3(-v.x,v.y,-v.z);kind=vec2(b,a.w);gl_Position=seen(at);}`,
`in vec3 at,nor,own;flat in vec2 kind;out vec4 o;${FILM}
void main(){${THROUGH}if(at.y<-.01)discard;vec3 n=normalize(nor),e=normalize(eye-at);float far=length(at-eye),face=dot(n,e),near=smoothstep(9.,3.,far);vec3 c;float glint=0.;
 // Little bubbles pressed together: their rims catch the light, their middles are clear.
 float cells=.5;vec3 hue=vec3(0);if(near>.0){vec3 an=abs(n);vec2 p=(an.y>.6?own.xz:an.x>an.z?own.zy:own.xy)*23.;vec2 i=floor(p),q=p-i;float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 w=vec2(x,y);vec4 h=texelFetch(grainS,ivec2(i+w)&255,0);vec2 r=w+.15+.7*h.xy-q;float d=dot(r,r)*(.6+.9*h.z);if(d<a){b=a;a=d;id=i+w;}else b=min(b,d);}float rim=smoothstep(.16,.0,sqrt(b)-sqrt(a)),r=texelFetch(grainS,ivec2(id)&255,0).b;cells=rim;glint=smoothstep(.022,.006,a)*step(.3,r);hue=film(r*1.7+a*1.2+face*.6);}
 // Every lump is a heap of smaller ones: soft domes, and the drawing's ink along their brows.
 float brow=0.,deep=0.;if(kind.y>.09){vec3 m=vec3(-n.x,n.y,-n.z),an=abs(m);int way=an.y>.62?0:an.x>an.z?1:2;vec2 p=(way==0?own.xz:way==1?own.zy:own.xy)*6.2;vec2 i=floor(p),q=p-i,to=vec2(0);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 w=vec2(x,y);vec2 r=w+.12+.76*texelFetch(grainS,ivec2(i+w)+77&255,0).xy-q;float d=dot(r,r);if(d<a){b=a;a=d;to=-r;}else b=min(b,d);}
  float gap=sqrt(b)-sqrt(a);deep=smoothstep(.30,.0,gap);m+=(way==0?vec3(to.x,0,to.y):way==1?vec3(0,to.y,to.x):vec3(to.x,to.y,0))*.95;m=normalize(m);n=vec3(-m.x,m.y,-m.z);brow=smoothstep(.11,.03,gap)*(way==0?.0:smoothstep(.05,.3,to.y))*smoothstep(.1,.3,face);}
 float lit=.5+.5*dot(n,normalize(vec3(.35,.85,.35))),sky_=.5+.5*n.y,rose=textureLod(lawnS,at.xz*.16+at.y*.21,1.).r;c=mix(vec3(.58,.34,.66),vec3(.93,.60,.86),smoothstep(.15,.55,lit));c=mix(c,vec3(1.,.88,.94),smoothstep(.48,.86,lit+.10*(kind.x-.5)-.22*(rose-.5)));c=mix(c,vec3(.94,.52,.88),smoothstep(.50,.66,rose)*.42);c=mix(c,vec3(.84,.50,.84),.26*deep);
 c=mix(c,mix(vec3(.84,.45,.78),vec3(.62,.50,.86),fract(kind.x*7.)),.30*step(.55,fract(kind.x*13.)));c*=.70+.30*smoothstep(-.02,.36,at.y+.12*sky_);
 // The neon falls on it, and oil colors run through the small puffs.
 vec2 w=vec2(${f(-IN)}-at.x,${f(Z)}-at.z);{float by=exp(-abs(w.x-${f(B.u-.6)})*.24)*exp(-max(0.,abs(w.y)-4.)*.28);c*=mix(vec3(1),vec3(.66,.60,.76),by);c+=(vec3(.03,.70,.56)*(.15+.85*max(0.,dot(n,normalize(vec3(-.45,.85,0)))))+vec3(.85,.02,.42)*max(0.,.25-.75*n.x)*.55)*by*.80;}
 c=mix(c,c*(.55+.9*film(kind.x*3.+face*1.3+n.y)),kind.y<.13?.26:.14);
 c=mix(c,c*(.84+.24*cells)+(hue-.4)*.13*(1.-cells)+glint*.5+cells*.05,near);
 // The drawing's ink, where a lump ends.
 float ink=smoothstep(.32,.14,face)*smoothstep(.05,.5,n.y);c=mix(c,vec3(.17,.07,.18),max(ink*.62*smoothstep(.06,.16,kind.y),brow*.20*smoothstep(26.,8.,far)));${END}}`];
// Wet concrete: grit, worn joints, cracks, puddles of uneven depth, and oil on the water in every color. sheen: see floor.js.
// The tooth in the picture, line by line.
const TOOTH=[[262,345,215,350],[215,350,170,315],[170,315,115,260],[115,260,95,200],[95,200,95,150],[95,150,125,105],[125,105,190,93],[190,93,290,105],[290,105,360,155],[360,155,358,135],[358,135,430,108],[430,108,500,88],[500,88,570,90],[570,90,612,130],[612,130,610,200],[610,200,580,250],[580,250,555,300],[555,300,553,400],[553,400,540,480],[540,480,500,590],[500,590,430,710],[155,335,180,420],[180,420,230,530],[230,530,318,625],[345,455,330,540],[330,540,340,620],[340,620,325,650],[425,340,390,390],[390,390,425,455],[425,455,435,560],[435,560,428,660]].map(([a,b,c,d])=>[a/680-.52,b/740-.54,c/680-.52,d/740-.54]);
const GROUND=[`layout(location=0) in vec2 v;${VIEW}out vec3 at;void main(){at=world(vec3(v.x,0,v.y));gl_Position=seen(at);}`,
`in vec3 at;out vec4 o;uniform sampler2D wash;uniform float flick;${GLOSS}${FILM}${SIGN}const vec4 TEETH[${TOOTH.length}]=vec4[${TOOTH.length}](${TOOTH.map(l=>`vec4(${l.map(f).join()})`).join()});
void main(){if(sheen<0.)discard;${THROUGH}${BEHIND}vec2 p=vec2(${f(-IN)}-at.x,${f(Z)}-at.z);if(p.x>${f(DEN.u0)}&&p.x<${f(DEN.u1)}&&abs(p.y)<${f(DEN.half)})discard;vec3 r=eye-at;float far=length(r);vec3 e=r/far;float near=smoothstep(26.,4.,far),close=smoothstep(7.,1.5,far);
 vec4 a=texture(lawnS,p*.045),b=texture(lawnS,p*.21+.37),g=texture(lawnS,p*1.3+.11);vec2 d=vec2(texture(lawnS,(p+vec2(.10,0))*.21+.37).r-b.r,texture(lawnS,(p+vec2(0,.10))*.21+.37).r-b.r);
 // How deep the water stands: dry ridges, damp flats, puddles.
 float low=a.r*.62+b.r*.38,pool=smoothstep(.41,.50,low),damp=smoothstep(.20,.42,low);
 vec4 s=texelFetch(grainS,ivec2(floor(p*70.))&255,0);float grit=mix(.5,s.a,close),stone=mix(.5,g.a,near);
 vec2 j=abs(fract(p/3.2+.5)-.5)*3.2;float joint=smoothstep(.028,.010,min(j.x,j.y)+(b.a-.5)*.03),crack=smoothstep(.016,.004,abs(b.r-.47+.10*(g.r-.5)))*smoothstep(.45,.6,a.a)*near;
 vec3 c=mix(vec3(.20,.14,.18),vec3(.060,.034,.060),damp)*(.62+.50*stone+.40*(grit-.5));c*=1.-.62*max(joint,crack*.8);
 // Little flecks of color all over, as in the picture.
 if(far<46.)for(int i=0;i<2;i++){float big=i==0?1.:.47;mat2 T=i==0?mat2(.96,.28,-.28,.96):mat2(.8,-.6,.6,.8);vec2 q=T*p*vec2(5.2,3.9)*big+float(i)*31.;vec4 h=texelFetch(grainS,ivec2(floor(q))&255,0);vec2 w=fract(q)-.34-.32*h.xy;float r=.16+.15*h.w,k=smoothstep(r,r*.25,length(w*vec2(1.25,.9)))*step(i==0?.45:.62,h.z)*smoothstep(46.,14.,far);c+=k*(i==0?.30:.20)*(1.-.75*pool)*mix(vec3(.66,.52,.60),film(h.w*2.3+h.x),.62);}
 // The ground leans a little everywhere, and water evens it out.
 vec2 tilt=-d*mix(1.5,.22,pool)+(vec2(grit,s.r)-.5)*.10*(1.-pool)*close+pool*.010*vec2(sin(p.x*5.+time*.9+a.r*9.),sin(p.y*6.-time*.8+a.g*9.));vec3 n=normalize(vec3(-tilt.x,1.,-tilt.y));float face=max(.0,dot(n,e)),fres=.05+.95*pow(1.-face,4.);
 // The light from the bay and the sign, drawn out towards you in streaks of violet, pink and blue.
 float fan=p.y/(3.2+max(0.,${f(B.u)}-p.x)*.30),along=clamp((${f(B.u)}-p.x)/${f(B.u)},0.,1.4),wob=fan+(b.r-.5)*.5+(a.g-.5)*.25;vec3 streak=vec3(0);if(p.x<${f(B.u+.5)}){wob=fan+(b.r-.5)*.16+(a.g-.5)*.22;float ray=.5+.5*sin(wob*11.+sin(wob*5.)*2.);streak=mix(vec3(.74,.56,.70),mix(vec3(.34,.28,.84),vec3(.90,.34,.62),smoothstep(-.5,.7,sin(wob*6.+1.))),.25+.6*along);streak=mix(streak,vec3(.74,.42,.84),.35*ray)*(.28+.72*ray)*smoothstep(1.0,.25,abs(fan))*smoothstep(1.5,.75,along)*(.62+.4*damp);}
 // Oil on water: bands of color by how thick the film is there and how flat you look at it.
 vec4 w_=texture(lawnS,p*.027+(b.rg-.5)*.016+vec2(.2,time*.0003));float flow=w_.r*3.0+a.r*1.1+a.g*.5+b.r*.10+.10*sin(time*.11+a.a*9.),thick=flow*(.75+.55*sqrt(max(0.,1.-(1.-face*face)*.56)));vec3 oil=film(thick);oil=max(vec3(0),mix(vec3(dot(oil,vec3(.33))),oil,1.15))*vec3(1.,.86,1.08);oil*=.35+.65*oil;float slick=smoothstep(.42,.56,w_.a*.40+a.a*.24+b.g*.14+low*.24)*damp;
 // What stands over it, mirrored: the real thing when there is time for it, else the colors of the sky.
 vec3 sky=mix(vec3(.50,.40,.52),vec3(.34,.52,.56),smoothstep(.1,.6,1.-face+a.g*.3))*.75;if(sheen>0.)sky=mix(sky,gloss(tilt*.55,normalize(cross(vec3(0,1,0),-e)),-e,mix(3.,.6,pool)),sheen);
 float shine=mix(.30,.85,damp)*mix(.70,1.15,pool);c+=streak*.50;c=mix(c,sky*(.80+.70*oil*slick),clamp(shine*(fres*1.35+.20),0.,.94));
 c+=oil*slick*(.30+.35*fres)*(.65+.35*pool);
 // The sign stands on its head in the water.
 if(p.x<${f(B.u-.2)}&&far<24.&&pool>.02){vec3 m=reflect(-e,normalize(vec3(-tilt.x*.5,1.,-tilt.y*.5)));if(m.x<-.05){float k=(${f(B.u)}-p.x)/-m.x;vec2 w=vec2(p.y-m.z*k,m.y*k);float d=tube(w),l=abs(w.y-${f(B.line)}),in_=step(abs(w.x),${f(B.half)});c+=(flick*(vec3(.20,1.15,.88)*exp(-d*5.)+vec3(.30,.10,.60)*exp(-d*1.8)*.45)+vec3(1.1,.04,.38)*exp(-l*3.)*in_)*(.30+.70*pool)*(.45+fres)*1.15;}}
 // Pale light off the suds, and the faint tooth somebody drew in the wet.
 c+=vec3(.42,.26,.36)*exp(-max(0.,${f(B.u-1.9)}-p.x)*.75)*smoothstep(12.5,8.,abs(p.y-2.))*.5;
 {vec2 q=vec2((p.y-3.75)/1.9,(4.6-p.x)/2.7);if(max(abs(q.x),abs(q.y))<.56){float d=9.;for(int i=0;i<TEETH.length();i++){vec4 l=TEETH[i];vec2 v=l.zw-l.xy,r=q-l.xy;d=min(d,length((r-v*clamp(dot(r,v)/dot(v,v),0.,1.))*vec2(1.9,2.7)));}c+=vec3(.92,.66,.74)*smoothstep(.030,.008,d)*(.13+.20*a.g);}}
 // The pink line and the letters light the ground before the front.
 float front=exp(-abs(p.x-${f(B.u-.4)})*.24)*exp(-max(0.,abs(p.y)-4.5)*.35);c+=front*(vec3(.62,.02,.34)*(.5+.5*a.g)+flick*vec3(.02,.46,.38)*(.4+.9*b.g))*.50;
 // Glitter of wet grit.
 c+=step(.985,s.b)*close*pow(max(0.,sin(s.g*50.+dot(p,vec2(7,5))+e.x*30.+e.z*24.)),6.)*.5;
 // The dark at the edges; the horizon is black.
 float off=length(p-vec2(9,0));c*=1.-.45*smoothstep(7.,20.,off);c=mix(c,vec3(.03,.008,.03),smoothstep(22.,75.,off));
 // Shade under who stands here.
 c*=1.-.5*who.z*exp(-dot(at.xz-who.xy,at.xz-who.xy)*7.);c*=1.-.5*pet.z*exp(-dot(at.xz-pet.xy,at.xz-pet.xy)*16.);c=grade(max(c,0.));${END}}`];
// Light in the air around the sign and both sides of the building. Laid over everything as light. Each is a flat card, so whatever one cuts through gets a hard edge:
// those at the sides stand just behind the front, where only the corner meets them, and end above the ground.
const HALO=[`layout(location=0) in vec2 v;${VIEW}out vec2 q;out vec3 at;flat out int k;void main(){k=gl_InstanceID;q=v;vec3 m=k==0?vec3(${f(B.u-.35)},${f(S.y)},0):k==1?vec3(${f(B.u+.03)},3.,${f(-B.half)}):vec3(${f(B.u+.03)},2.4,${f(B.half)});vec2 s=k==0?vec2(${f(SPAN[0]*S.big+1.6)},${f(SPAN[1]*S.big+1.3)}):vec2(3.8,5.);at=world(m+vec3(0,v.y*s.y,v.x*s.x));gl_Position=seen(at);}`,
`in vec2 q;in vec3 at;flat in int k;out vec4 o;uniform sampler2D wash;uniform float flick;${SIGN}void main(){${THROUGH}vec3 c;if(k==0){vec2 w=vec2(${f(Z)}-at.z,at.y);float d=tube(w);c=flick*(vec3(.02,.95,.72)*exp(-d*9.)*.20+vec3(.06,.50,.48)*exp(-sign_(w)*1.2)*(1.-exp(-d*2.5))*.20)*smoothstep(1.,.55,abs(q.x))*smoothstep(1.,.45,abs(q.y));}else{float l=dot(q,q);c=(k==1?vec3(.22,.85,.22):vec3(.85,.04,.72))*.50*smoothstep(1.,0.,l)*exp(-l*2.2)*smoothstep(.05,2.2,at.y);}o=vec4(c*(1.-away),0);}`];
// Bubbles everywhere: the first few big, all others tiny, of every size. Where each is comes from its number and the time alone; there are always more of them around you.
const BIG=14,MANY=8600,FIZZ=[`layout(location=0) in vec2 v;${VIEW}out vec2 q;out vec3 at;flat out vec4 k;
vec4 rnd(float i,float s){vec4 h=fract(vec4(i)*vec4(.1031,.1030,.0973,.1099)+s*vec4(.37,.71,.13,.59));h+=dot(h,h.wzxy+33.33);return fract((h.xxyz+h.yzzw)*h.zywx);}
// The air they all drift on: a slow breeze to the right that comes and goes, and eddies that carry neighbours along together.
vec2 eddy(vec2 p,float h,float t){return vec2(sin(p.y*.55+t*.43+h*.7)+.5*sin(p.y*1.3-t*.71+p.x*.8),cos(p.x*.50-t*.37+h*.9)+.5*cos(p.x*1.2+t*.63-p.y*.7));}
void main(){q=v;float i=float(gl_InstanceID)+1.,t=time;vec4 a=rnd(i,0.),b=rnd(i,1.);bool big=i<${f(BIG+.5)};vec2 me=vec2(${f(-IN)}-eye.x,${f(Z)}-eye.z),gust=vec2(.5*sin(t*.11)+.22*sin(t*.29+1.),.17*t+.9*sin(t*.13)+.3*sin(t*.37));vec3 p;float s,life,grow=1.;vec2 bend=vec2(0);
 // life: how far on its way up it is. It starts small and slow near the ground; at the end of its way it pops. Where it wraps round it is not there to see.
 if(big){s=.13+.42*a.w*a.w;life=fract(a.y+t*(.024+.016*b.x)*(1.25-.5*a.w));p=vec3(1.3+13.2*a.x,.25+s+7.*pow(life,1.25),0);p.z=mod(18.*a.z+gust.y*.8,18.)-9.;grow=smoothstep(0.,.07,life)*smoothstep(1.,.985,life)*smoothstep(9.,8.2,abs(p.z));p.xz+=.55*eddy(p.xz,p.y,t)+.18*vec2(sin(t*.83+b.y*40.),cos(t*.71+b.z*40.));p.x+=gust.x*.5;p.y+=.10*sin(t*.9+b.w*40.);
  // Soft as it is, it wobbles as it goes.
  bend=vec2(sin(t*1.9+b.y*30.),cos(t*1.55+b.z*30.))*(.03+.025*sin(t*.31+b.x*20.));}
 else{s=mix(.008,.070,pow(b.w,4.));float low=step(.42,b.y),high=low>.5?2.3:7.;life=fract(a.y+t*mix(.16,.34,b.x)/high);p=vec3(a.x*20.+gust.x,.02+high*pow(life,1.35),a.z*22.+gust.y*(.8+.4*a.w));float on=.5*(1.-.5*low)+.1;vec2 g=p.xz-gust,e=1.3*vec2(sin(g.y*.55+t*.43+p.y*.7),cos(g.x*.50-t*.37+p.y*.9));p.xz+=on*e+(.05+.07*b.x)*vec2(sin(t*(1.1+.9*b.x)+b.z*40.),cos(t*(1.+.9*b.y)+a.w*40.));p.y+=.05*sin(t*(1.3+b.z)+a.x*40.);
  p.x+=20.*floor((me.x-p.x)/20.+.5);p.z+=22.*floor((me.y-p.z)/22.+.5);grow=smoothstep(1.,.95,life)*smoothstep(10.,9.,abs(p.x-me.x))*smoothstep(11.,10.,abs(p.z-me.y));bend=vec2(sin(t*3.1+b.y*30.),cos(t*2.7+b.z*30.))*.035;}
 s*=mix(.6,1.,grow);
 float ok=grow*smoothstep(.1,.5,p.x)*(1.-smoothstep(${f(SIDE+1)},${f(SIDE+2.5)},abs(p.z)));if(p.x>${f(B.u-.1-.5)}){ok*=step(abs(p.z),${f(BAY.half-.1)})*step(p.y,${f(BAY.h-.1)})*step(p.x,${f(B.u+BAY.deep-.3)});}
 at=world(p);float z=dot(at-eye,D);if(z<.2||ok<.02){gl_Position=vec4(2,2,2,1);return;}
 float least=z*tanF.y/size.y*1.7,w=max(s,least);ok*=min(1.,s*s/(least*least)*2.4)*smoothstep(.3,.9,z-s);float pop=big?0.:smoothstep(.0,.15,p.y);k=vec4(a.x+b.y,ok*(big?1.:mix(.5,1.,pop)),s/least,b.z);
 at+=(R*(v.x*(1.+bend.x)+v.y*bend.y)+U*(v.y*(1.-bend.x)+v.x*bend.y))*w;gl_Position=seen(at);}`,
`in vec2 q;in vec3 at;flat in vec4 k;out vec4 o;${FILM}
void main(){${THROUGH}float l=dot(q,q);if(l>1.)discard;float z=sqrt(1.-l),rim=1.-z,small=smoothstep(7.,2.5,k.z);vec3 c=film(k.x+rim*1.5+.5*q.y+.18*sin(q.x*3.+time*.5+k.w*9.));c=mix(c,vec3(1.,.66,.86),.28);
 // The bright sky at its top left, and once more, small, at the bottom.
 float h=smoothstep(.20,.05,length((q-vec2(-.42,.50))*vec2(1.,1.5))),g=smoothstep(.11,.03,length(q-vec2(.44,-.46)));float a=.06+.95*pow(rim,1.5)+.10*smoothstep(.3,1.,c.g);a=mix(a,.30+.62*smoothstep(.25,.75,l)*smoothstep(1.,.8,l),small);a*=smoothstep(1.,.86,l)*.9+.1*small;vec3 w=c*a+vec3(1.,.96,1.)*(h*.85+g*.5)*(1.-small*.5);a=min(1.,a*.72+h*.7+g*.4);
 w=mix(w,gloom(away)*a,away);o=vec4(grain(w,0.),a)*k.y;}`];
// A list of corners: position, facing, kind, and a number of its own.
function building(){const d=[],quad=(p,n,k,s=[0,0,0,0])=>{for(const i of [0,1,2,0,2,3])d.push(...p[i],...n,k,s[i]);},
 box=([a,b,c],[A,BB,C],k,skip='')=>{const P=(u,y,v)=>[u,y,v];if(!skip.includes('f'))quad([P(a,b,c),P(a,b,C),P(a,BB,C),P(a,BB,c)],[-1,0,0],k);if(!skip.includes('b'))quad([P(A,b,c),P(A,b,C),P(A,BB,C),P(A,BB,c)],[1,0,0],k);if(!skip.includes('l'))quad([P(a,b,c),P(A,b,c),P(A,BB,c),P(a,BB,c)],[0,0,-1],k);if(!skip.includes('r'))quad([P(a,b,C),P(A,b,C),P(A,BB,C),P(a,BB,C)],[0,0,1],k);if(!skip.includes('t'))quad([P(a,BB,c),P(a,BB,C),P(A,BB,C),P(A,BB,c)],[0,1,0],k);if(!skip.includes('d'))quad([P(a,b,c),P(a,b,C),P(A,b,C),P(A,b,c)],[0,-1,0],k);},
 rod=(a,b,r,k,n=6)=>{const t=b.map((x,i)=>x-a[i]),l=Math.hypot(...t)||1,e=t.map(x=>x/l),q=Math.abs(e[0])<.9?[1,0,0]:[0,1,0],x=[e[1]*q[2]-e[2]*q[1],e[2]*q[0]-e[0]*q[2],e[0]*q[1]-e[1]*q[0]],m=Math.hypot(...x),X=x.map(c=>c/m),Y=[e[1]*X[2]-e[2]*X[1],e[2]*X[0]-e[0]*X[2],e[0]*X[1]-e[1]*X[0]],at=i=>{const w=Math.PI*2*i/n;return X.map((c,j)=>c*Math.cos(w)+Y[j]*Math.sin(w));};
  for(let i=0;i<n;i++){const A=at(i),C=at(i+1),p=[[a,A],[b,A],[b,C],[a,C]];for(const j of [0,1,2,0,2,3])d.push(...p[j][0].map((c,m)=>c+p[j][1][m]*r),...p[j][1],k,0);}};
 const u=B.u,w=B.half,h=B.h,y=BAY.half,t=BAY.h,e=.035;
 // The front around the bay, the other sides, the parapet's top standing out a little.
 quad([[u,0,-w],[u,0,-y],[u,h,-y],[u,h,-w]],[-1,0,0],0);quad([[u,0,y],[u,0,w],[u,h,w],[u,h,y]],[-1,0,0],0);quad([[u,t,-y],[u,t,y],[u,h,y],[u,h,-y]],[-1,0,0],0);box([u,0,-w],[u+B.deep,h,w],0,'fd');box([u-.10,h-.10,-w-.08],[u+.25,h+.06,w+.08],0);
 // Ledges at both sides, and along under the sign; the bay's frame.
 for(const s of [-1,1]){const a=s*(w-.15),b=s*(w+.85);box([u-.35,B.line-.32,Math.min(a,b)],[u+1.6,B.line-.16,Math.max(a,b)],1);box([u-.2,B.line-.62,Math.min(a,b*.975)],[u+1.3,B.line-.32,Math.max(a,b*.975)],1);}
 for(const s of [-1,1])box([u-.09,0,s>0?y:-y-.16],[u+.12,t+.16,s>0?y+.16:-y],1);box([u-.09,t,-y],[u+.12,t+.16,y],1);box([u-.06,B.line-.16,-w],[u,B.line+.16,w],0);
 rod([u-.11,B.line,-w],[u-.11,B.line,w],.075,6,10);
 // The bay.
 const E=u+BAY.deep;quad([[u,0,-y],[E,0,-y],[E,t,-y],[u,t,-y]],[0,0,1],2);quad([[u,0,y],[E,0,y],[E,t,y],[u,t,y]],[0,0,-1],2);quad([[u,t,-y],[u,t,y],[E,t,y],[E,t,-y]],[0,-1,0],2);
 for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){const a=u+.9+i*1.4,z=j*1.6;box([a-.07,t-.07,z-.72],[a+.07,t,z+.72],1);rod([a,t-.12,z-.7],[a,t-.12,z+.7],.034,3);}
 // Hanging strips, in rows, each in three pieces so that it sways.
 for(const a of [.55,1.65])for(let z=-1.95;z<1.96;z+=.3){const c=u+a+.05*Math.sin(z*17),o=.125,low=.35+.18*Math.abs(Math.sin(z*5+a));for(let k=0;k<3;k++){const A=t-.1-(t-.1-low)*k/3,C=t-.1-(t-.1-low)*(k+1)/3;quad([[c,A,z-o],[c+.03,A,z+o],[c+.03,C,z+o],[c,C,z-o]],[-1,z,0],4,[k/3,k/3,(k+1)/3,(k+1)/3]);}}
 // The drawing's ink along the edges.
 for(const s of [-1,1]){rod([u,0,s*w],[u,h,s*w],e*.5,7,4);rod([u-.1,h+.06,s*(w+.08)],[u+B.deep,h+.06,s*(w+.08)],e*.5,7,4);}rod([u-.1,h+.06,-w-.08],[u-.1,h+.06,w+.08],e*.5,7,4);rod([u-.1,h-.1,-w-.08],[u-.1,h-.1,w+.08],e*.35,7,4);
 // The letters, a hand before the wall.
 for(const l of LINES)l.forEach((p,i)=>{const q=l[(i+1)%l.length],at=([a,b])=>[u-.13,S.y+b*S.big,a*S.big];rod(at(p),at(q),.036,5,8);});
 // Last, so that it can be drawn alone: the curtain, two rows of strips to the floor, each lying over the gaps of the other.
 const from=d.length/8;for(const [a,off] of [[.10,0],[.05,.15]])for(let z=-2.55+off;z<2.7;z+=.3)for(let k=0;k<7;k++){const A=t*(1-k/7),C=t*(1-(k+1)/7),c=E-a;quad([[c,A,z-.17],[c,A,z+.17],[c,C,z+.17],[c,C,z-.17]],[-1,z,0],8,[k/7,k/7,(k+1)/7,(k+1)/7]);}
 return {data:d,from};}
// A ball, seen from outside.
function ball(n,m){const d=[],at=(i,j)=>{const a=Math.PI*i/n-Math.PI/2,b=Math.PI*2*j/m;return [Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];};for(let i=1;i<n;i++)for(let j=0;j<m;j++){const A=at(i,j),C=at(i,j+1),E=at(i+1,j+1),F=at(i+1,j);d.push(...A,...E,...C);if(i<n-1)d.push(...A,...F,...E);}return d;}
export function createCarWash({gl,program,fill}){const [sky,middle,cloud,swim,lie,dark,build,foam,ground,halo,fizz]=[SKY,core(VIEW,THROUGH,BEHIND),clouds(VIEW,THROUGH),swimmers(VIEW,THROUGH),dead(VIEW,THROUGH),under(VIEW,THROUGH),BUILD,FOAM,GROUND,HALO,FIZZ].map(p=>program(...p));let picture=null;
 const list=(d,sizes,more)=>{const vao=gl.createVertexArray(),n=sizes.reduce((a,b)=>a+b);gl.bindVertexArray(vao);fill(d);let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,n*4,o*4);o+=s;});
  if(more){const {from,data,sizes:z}=more,k=z.reduce((a,b)=>a+b);fill(data);o=0;z.forEach((s,i)=>{const l=from+i;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,k*4,o*4);gl.vertexAttribDivisor(l,1);o+=s;});}gl.bindVertexArray(null);return {vao,n:d.length/n,many:more?more.data.length/more.sizes.reduce((a,b)=>a+b):1};};
 const flat=[-1,-1,1,-1,-1,1,1,1],full=list(flat,[2]),away=createHeap(gl,AWAY),near=createHeap(gl,NEAR),hem=createHeap(gl,RIM),land=list([-45,-90,140,-90,-45,90,140,90],[2]),built=building(),house=list(built.data,[3,3,2]);
 // Froth gets fewer corners than the lumps. From the lawn all of it does.
 const lumps=[...PUFFS,...BANK],suds=[[6,10,l=>l[3]>.09],[4,6,l=>l[3]<=.09],[4,6,()=>true]].map(([n,m,some])=>list(ball(n,m),[3],{from:1,data:lumps.filter(some).flatMap(([u,v,y,r,k])=>[u,v,y,r,k]),sizes:[4,1]}));
 const fish=model(),school=list(fish.data,[3,3,4],{from:3,data:FISH.flat(),sizes:[4,4,4]}),shoal=(from,n)=>{gl.bindVertexArray(school.vao);gl.drawArraysInstanced(gl.TRIANGLES,from,n,school.many);};
 const washed=list(fish.data,[3,3,4],{from:3,data:LYING.flat(),sizes:[4,4]}),spots=list(flat,[2],{from:1,data:LYING.flatMap(l=>l.slice(0,4)),sizes:[4]}),lying=(from,n)=>{gl.bindVertexArray(washed.vao);gl.drawArraysInstanced(gl.TRIANGLES,from,n,washed.many);};
 const edge=gl.createVertexArray();gl.bindVertexArray(edge);{const a=.5,h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(-HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);}
 // A plane around the doorway, for depth alone: the endless room is drawn last, in a box a little larger than its opening.
 const shut=gl.createVertexArray();gl.bindVertexArray(shut);{const h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-40,-h,-1,30],[h,40,-1,30],[-h,h,T,30]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(-HALF-.01,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);}
 const strip=(m,n=m.many)=>{gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);},solid=m=>{gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.many);},
  // The neon hums: almost steady, with a small dip now and then.
  flick=(p,t)=>{const k=Math.sin(t*1.7)*Math.sin(t*.61+1)>.93?.10:0;gl.uniform1f(p.u.flick,1-k*(.5+.5*Math.sin(t*37))-.02*Math.sin(t*9));},
  art=p=>gl.uniform1i(p.u.wash,UNIT),mid=place(B.u+4,0),shore=place(7.6,0),gate=place(DEN.u0,0),
  // Is the curtain open, so that the small room behind it and the bay see each other?
  open=({you,eye,inView})=>{const [k,v]=parted(DEN.u0,outside(you.x,you.z),outside(eye[0],eye[2]));return k>.001&&[.6,1.6,2.6,3.4].some(y=>inView(gate.x,y,Z-v,1));},behind=eye=>outside(eye[0],eye[2])[0]>DEN.u0,
  part=(you,eye,shut)=>gl.uniform4f(build.u.gap,...shut?[-99,0,-99,0]:[...outside(you.x,you.z),...outside(eye[0],eye[2])]),distant=eye=>eye[0]>-HALF&&Math.abs(eye[2]-Z)>45;
 return {open,rim(){gl.bindVertexArray(edge);gl.drawArrays(gl.TRIANGLES,0,18);},
  async load({got,url}){const i=await createImageBitmap(await (await got(url)).blob(),{premultiplyAlpha:'premultiply'});picture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,picture);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);},
  // Nearest first, with the clouds' solid middles for depth; then the fish, whole and round, the sky, the clouds, and the fins over it. The puffs at the edge of the doorway come after the endless room (over), for they hang into its opening. From far down the endless room haze hides all but the building and the sky.
  // From the small room behind the curtain only the curtain itself, unless somebody is just going through.
  draw(a){const {set,inView,eye,you,t,sheen=0}=a;if(!picture)return;const far=distant(eye),inner=behind(eye),both=sheen>=0&&!far&&open(a);gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,picture);if(inner){a.soap.den(a);if(!both){if([-2.4,-1.6,-.8,0,.8,1.6,2.4].some(v=>[.5,1.5,2.5,3.4].some(y=>inView(gate.x,y,gate.z+v,.72)))){set(build);art(build);flick(build,t);part(you,eye);gl.bindVertexArray(house.vao);gl.drawArrays(gl.TRIANGLES,built.from,house.n-built.from);}return;}}
   if(!far){set(foam);gl.enable(gl.CULL_FACE);if(eye[0]>-HALF||sheen<0)solid(suds[2]);else{solid(suds[0]);solid(suds[1]);}gl.disable(gl.CULL_FACE);}
   set(build);art(build);flick(build,t);part(you,eye,sheen<0||far);solid(house);if(both&&!inner)a.soap.den(a);
   if(!far){gl.colorMask(false,false,false,false);set(middle);away.sort(eye);away.draw();if(eye[0]<-HALF){near.sort(eye);near.draw();}gl.colorMask(true,true,true,true);}
   if(sheen>=0&&!far){set(ground);art(ground);gl.uniform1i(ground.u.floorS,17);gl.uniform1f(ground.u.sheen,sheen);flick(ground,t);strip(land);}
   if(!far){set(swim);art(swim);gl.enable(gl.CULL_FACE);shoal(0,fish.body);gl.disable(gl.CULL_FACE);}
   const corpses=sheen>=0&&!far&&inView(shore.x,.1,shore.z,11);if(corpses){set(lie);art(lie);gl.enable(gl.CULL_FACE);lying(0,fish.body);gl.disable(gl.CULL_FACE);}
   set(sky);art(sky);strip(full);if(far)return;
   gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(corpses){set(dark);strip(spots);set(lie);lying(fish.body,fish.fins);}set(cloud);art(cloud);away.draw();
   if(eye[0]<-HALF){set(cloud);art(cloud);near.draw();if(sheen<0){hem.sort(eye);hem.draw();}}
   // Their fins let what is behind them through. The wet ground shows none: too blurred to tell.
   if(sheen>=0){set(swim);shoal(fish.body,fish.fins);}
   if(inView(mid.x,3.5,mid.z,11)){gl.blendFunc(gl.ONE,gl.ONE);set(halo);art(halo);flick(halo,t);strip(full,3);}
   gl.depthMask(true);gl.disable(gl.BLEND);if(eye[0]<-IN&&sheen>=0){gl.colorMask(false,false,false,false);set(middle);gl.bindVertexArray(shut);gl.vertexAttrib4f(3,0,0,0,9);gl.drawArrays(gl.TRIANGLES,0,18);gl.colorMask(true,true,true,true);}},
  // few: on a picture that is small or seen from afar.
  over({set,eye},few=false){if(!picture||distant(eye))return;gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,picture);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(eye[0]<-HALF){hem.sort(eye);set(cloud);art(cloud);hem.draw();}set(fizz);strip(full,few?MANY>>1:MANY);gl.depthMask(true);gl.disable(gl.BLEND);}};}
