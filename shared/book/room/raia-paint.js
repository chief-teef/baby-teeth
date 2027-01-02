// How Raia on the flower bed is painted, in the same ink and airbrush as Darren (darren-paint.js) and the DJ, and her ink outline. Shapes: scripts/room/raia.mjs, face art: raia-paint.mjs.
// mood: x eyelids closed 0-1, y stir (how much loose hair moves, 0 when still), z eyes to her left 1 or right -1, w eyes up 1 or down -1 (her lids follow). feed: how far the pictures on her phone have moved, how bright its screen is, how far her lips are pursed, the light in her pen's end. lamp: where her phone is in the room.
// Hair and fur (STRANDS) are flat strips cut into strands here: q.x is which pattern (whole part) and the way across, q.y down the strand, tone.y how thin it is, nor the way it runs.
import {BONES,KIND,FACE,EYES,HEAD,CM,toHead} from './raia-rig.js';
import {SOFT2} from './bake.js';
// A direction of hers, and a place, in the room.
const dir=([x,y,z])=>`vec3(${[-z,y,x].map(n=>n.toFixed(4))})`,spot=p=>`vec3(${p.map(n=>n.toFixed(4))})`,MID=toHead([0,11,-1]);
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),K=Object.fromEntries(Object.entries(KIND).map(([k,n])=>[k,String(n)]));
export const RAIASHADER=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec2 a;layout(location=5) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}];uniform vec4 own[3];
#define mood own[0]
#define feed own[1]
#define lamp own[2].xyz
const float ink=0.;out vec3 at,nor,rest;out vec2 q,tone;flat out int kind;
void main(){vec3 p=v*(32767./16000.);kind=int(more.x*255.+.5);q=a*(32767./4000.);rest=p;tone=vec2(more.z,more.w*1.25);
 // Loose ends stir in the breeze.
 p+=more.y*mood.y*vec3(.0060,.0015,.0050)*sin(time*vec3(1.3,1.7,1.1)+p.zxx*23.+p.y*9.);
 // Her lips close round the pen, and when she breathes out.
 if(kind==${K.face}&&feed.z>0.){vec3 m=p-${spot(toHead([0,4.45,7]))};float k=feed.z*exp(-dot(m,m)*7500.);p+=k*(${spot(HEAD.F.map(n=>n*.0026))}-${spot(HEAD.L)}*dot(m,${spot(HEAD.L)})*.30);}
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<2;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));vec3 r=at-eye;float far=length(r);
 if(ink>0.){float fat=clamp(far*tanF.y/size.y*2.5,.0008,.02)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28);if(kind>=${K.steel})fat=min(fat,kind==${K.steel}?.00012:.0005);at+=nor*fat;r=at-eye;}
 float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);if(ink>0.&&(kind==${K.hair}||kind==${K.fur}||kind==${K.screen}))gl_Position=vec4(2,2,2,1);}`,
`in vec3 at,nor,rest;in vec2 q,tone;flat in int kind;out vec4 o;uniform sampler2D faceT;uniform vec4 own[3];
#define mood own[0]
#define feed own[1]
#define lamp own[2].xyz
const bool STRANDS=false;
${SOFT2}
float thin(float d,float wide){float aa=fwidth(d)+1e-6;return (1.-smoothstep(wide-aa*.5,wide+aa,abs(d)))*min(1.,wide/aa*1.6);}
void main(){float far=length(at-eye),away=fogged(far);
 vec3 n=normalize(nor),e=normalize(eye-at),base=vec3(.5),shadow=vec3(.42,.2,.44),extra=vec3(0);float gloss=0.,hard=40.,line=0.,wrap=1.,sheen=0.,shade_=tone.x,lift=0.;vec2 tx=q/6.,dx=dFdx(tx),dy=dFdy(tx);
 if(kind<=${K.face}){vec3 plain=vec3(.935,.755,.690);base=plain;gloss=.10;hard=20.;shadow=vec3(.96,.86,.87);sheen=.22;
  if(kind==${K.face}){vec2 g=vec2(tx.x*${f(FACE.wide*2)}-${f(FACE.wide)},${f(FACE.top)}-tx.y*${f(FACE.top-FACE.low)});lift=smoothstep(-.3,1.3,g.y)*smoothstep(8.5,5.,abs(g.x));vec3 c=textureGrad(faceT,tx,dx,dy).rgb;base=mix(plain,(c*c*.55+c*.45)*vec3(1.007,1.052,1.069),smoothstep(${f(FACE.wide)},${f(FACE.wide-1.4)},abs(g.x))*smoothstep(${f(FACE.low)},${f(FACE.low+1.5)},g.y));
   // Her eyes: large, grey-green with a dark rim, long dark lashes above and below.
   float s=g.x<0.?-1.:1.;vec2 m=vec2(g.x*s-${f(EYES.u)},g.y-${f(EYES.y)})/${f(EYES.size)};if(abs(m.x)<2.3&&abs(m.y)<1.7){float aa=max(length(dx),length(dy))*${f(22/EYES.size)};m.y-=.05*m.x;float k=max(0.,1.-m.x*m.x/2.56),lo=-.62*k*(1.15-.15*k)+.02,down=max(0.,-mood.w),hi=mix(.51*k*(1.35-.35*k)+.03-.42*down*k,lo+.03,mood.x),in_=smoothstep(-aa,aa,min(hi-m.y,m.y-lo))*smoothstep(1.66,1.58,abs(m.x));
    vec2 i=vec2(m.x*s-mood.z*.50,m.y-.06-mood.w*.36);float d=length(i),a=atan(i.y,i.x);vec3 ball=mix(vec3(.86,.76,.76),vec3(.96,.945,.94),smoothstep(1.6,.7,abs(m.x)));
    vec3 iris=mix(vec3(.60,.70,.63),vec3(.33,.43,.42),smoothstep(.25,.66,d));iris=mix(iris,vec3(.62,.56,.38),smoothstep(.46,.28,d)*.55);iris*=.84+.22*sin(a*17.+sin(a*7.)*2.);iris=mix(iris,vec3(.09,.12,.14),smoothstep(.56,.70,d));iris*=mix(1.18,.72,smoothstep(-.5,.5,i.y));
    ball=mix(ball,iris,smoothstep(.70+aa,.70-aa,d));ball=mix(ball,vec3(.015,.010,.016),smoothstep(.31+aa,.31-aa,d));ball*=mix(.55,1.,smoothstep(-.02,.34,hi-m.y));ball=mix(ball,vec3(1),max(smoothstep(.15+aa,.15-aa,length(i-vec2(.24,.26))),.6*smoothstep(.07+aa,.07-aa,length(i+vec2(.24,.26)))));
    base=mix(base,ball,in_);float t=clamp((m.x+1.6)/3.2,0.,1.),w=mix(.045,.115,t)+.03*k;line=(1.-smoothstep(w-aa,w+aa,abs(m.y-hi-.04)))*smoothstep(1.76,1.56,abs(m.x))*min(1.,w/aa);line=max(line,.42*(1.-smoothstep(.02,.02+aa*1.5,abs(m.y-lo+.02)))*smoothstep(1.66,1.4,abs(m.x))*min(1.,.04/aa));
    // Lashes: each leans outwards more the further out it grows.
    float up=m.y-hi-.05,fan=m.x-up*(.20+.55*m.x/1.6)*mix(1.,.5,mood.x),cell=floor(fan*6.2),h1=fract(sin(cell*12.99)*437.5),tall=mix(.18,.46,smoothstep(-1.5,1.3,m.x))*(.6+.5*h1)*mix(1.,-.55,step(.55,mood.x));if(mood.x<.55){float y=up/tall;line=max(line,step(0.,up)*step(y,1.)*(1.-smoothstep(.0,.03+aa,abs(fract(fan*6.2)-.5)/6.2-.034*(1.-y)))*smoothstep(1.75,1.5,abs(m.x))*min(1.,.05/aa+.15));}
    float dn=lo-.03-m.y;fan=m.x-dn*.75*m.x/1.6;cell=floor(fan*4.6);h1=fract(sin(cell*7.13+3.)*437.5);float y=dn/(.17+.13*h1);line=max(line,.75*step(0.,dn)*step(y,1.)*(1.-smoothstep(.0,.025+aa,abs(fract(fan*4.6)-.5)/4.6-.020*(1.-y)))*smoothstep(-1.2,-.7,m.x)*smoothstep(1.6,1.4,m.x)*min(1.,.04/aa+.1));}}
  // Hands: q is the way across a finger and down it from its tip, in centimetres; nails and the creases over the knuckles.
  else if(q.y<7.){float aa=fwidth(q.y)+1e-5,x=q.x*q.x,m=length((q-vec2(0.,.66))/vec2(.42,.56)),w=fwidth(m)+1e-5,in_=smoothstep(1.+w,1.-w,m);base=mix(base,vec3(.97,.76,.74),in_);gloss+=.25*in_;line=.55*(1.-smoothstep(.06,.06+w,abs(m-1.)))*min(1.,.12/w)*smoothstep(.1,.5,q.y);
   float across=smoothstep(.38,.12,x);for(int i=0;i<2;i++){float c=q.y-(i==0?2.15:4.5)-.16*x;line=max(line,.25*across*(1.-smoothstep(.03,.03+aa,min(abs(c-.10),abs(c+.12))))*min(1.,.07/aa));}base=mix(base,vec3(.92,.60,.56),.25*across*smoothstep(.7,.0,abs(q.y-4.5)));}}
 else if(kind==${K.hair}||kind==${K.fur}){bool fur=kind==${K.fur};float v=q.y,N=fur?9.:17.,u=fract(q.x),id=floor(q.x),c=STRANDS?u*N+.35*sin(v*5.+id*3.+u*9.):q.x*(fur?420.:24.),w_=fwidth(c),cell=floor(c),h=fract(sin(cell*12.99+id*78.2)*437.5),h2=fract(h*57.3),a=abs(fract(c)-.5)*2.;vec3 T=n;
  if(STRANDS){vec3 flat_=normalize(cross(dFdx(at),dFdy(at)));if(dot(flat_,e)<0.)flat_=-flat_;float edge=abs(u*2.-1.),end=1.-(fur?.45:.34)*h-.22*edge*edge,wide=smoothstep(0.,fur?.75:.42,end-v)*mix(1.25,.62,tone.y);if(!fur)wide*=smoothstep(-.01,.035,v-.07*h2);if(h2<tone.y*.72)wide*=smoothstep(.34,.08,v);
   if(mix(a,.5,smoothstep(.4,1.,w_))>wide)discard;
   // One soft shape for all of it: round the middle of her head, and round the line down from there.
   vec3 m=rest-${spot(MID)};m.y=rest.y-clamp(rest.y,${f(MID[1]-.30)},${f(MID[1])});n=fur?flat_:normalize(vec3(-m.z,m.y,m.x));n=normalize(n-T*dot(n,T));}
  else if(!fur){vec3 up=${dir(HEAD.U)};T=normalize(n*dot(up,n)-up);}
  if(fur){// Magenta to wine red, with charcoal and a few pale tips.
   base=mix(vec3(.36,.015,.115),vec3(.72,.055,.275),h);base=mix(base,vec3(.085,.030,.055),step(h2,.34)*smoothstep(.25,.65,v));base=mix(base,vec3(.84,.50,.62),step(.86,h2)*smoothstep(.45,.9,v));base*=mix(.45,1.1,STRANDS?smoothstep(0.,.5,v):.15)*mix(.55,1.,smoothstep(.3,.8,shade_));shadow=vec3(.50,.22,.42);sheen=.4;}
  else{// Blue-violet: a soft body of many close shades, more purple towards the ends, lilac strands in between.
   float calm=smoothstep(1.2,.3,w_);base=mix(vec3(.190,.150,.590),vec3(.345,.290,.830),mix(.5,h,.35+.65*calm));base=mix(base,vec3(.420,.235,.760),.65*smoothstep(.40,1.,v));base=mix(base,vec3(.62,.55,.94),.50*mix(.18,step(.82,h2),calm));base*=mix(1.06,.86,a*calm)*mix(.40,1.,smoothstep(.25,.9,shade_));shadow=vec3(.40,.30,.62);sheen=.25;wrap=1.15;}
  // Light runs along a strand: a narrow lilac band and a wide cool one, a little higher or lower on every strand.
  vec3 t1=normalize(T+n*(.10+.20*(h-.5))),t2=normalize(T-n*(.14+.22*(h2-.5)));float d1=dot(t1,normalize(e+SUN)),d2=dot(t2,normalize(e+vec3(-.45,.75,.3))),s1=pow(sqrt(max(0.,1.-d1*d1)),60.)*smoothstep(-.25,.5,dot(n,SUN)),s2=pow(sqrt(max(0.,1.-d2*d2)),18.)*smoothstep(-.3,.6,dot(n,normalize(vec3(-.45,.75,.3))));
  extra=(fur?vec3(.62,.25,.40)*s1*.25+vec3(.40,.12,.25)*s2*.14:vec3(.66,.62,1.)*s1*.50+vec3(.34,.33,.86)*s2*.26)*(.45+.8*h)*smoothstep(.2,.85,shade_);}
 else if(kind==${K.hoodie}||kind==${K.rib}||kind==${K.shorts}){base=mix(vec3(.066,.062,.078),vec3(.104,.096,.122),soft_(rest.xy*9.+rest.z*5.));base*=.9+.2*soft_(rest.xz*420.+rest.y*300.);shadow=vec3(.34,.26,.46);sheen=.55;wrap=1.1;
  if(kind==${K.rib}){float g=q.x/.0042,w=fwidth(g);base*=mix(.9,.62+.55*abs(sin(g*3.1416)),smoothstep(.7,.25,w));}
  else if(kind==${K.hoodie}){vec2 m=vec2(abs(q.x),q.y-.075);float side=m.x-.088+.030*smoothstep(-.01,.055,m.y);line=.55*thin(max(side,abs(m.y)-.055),.0007);}}
 else if(kind==${K.tights}){// Black net over skin: a fine mesh with spider webs in it, no two the same.
  vec2 p=vec2(q.x>1.?q.x-2.:q.x,q.y)+.004*(vec2(soft_(q*45.),soft_(q.yx*45.+7.))-.5);vec2 g=vec2(p.x+p.y*.8,p.x-p.y*.8)/.0088,d=.5-abs(fract(g)-.5);float net=max(thin(d.x,.055),thin(d.y,.055))*.8;
  for(int i=0;i<2;i++){vec2 k=p/.084+float(i)*.5,cell=floor(k),j=fract(sin(vec2(dot(cell,vec2(12.9,78.2)),dot(cell,vec2(39.3,11.1)))+float(i)*5.)*437.5),r=(k-cell-.5-(j-.5)*.4);float l=length(r),t=atan(r.y,r.x)+j.x*6.,spoke=abs(fract(t*9./6.2832)-.5),ring=abs(fract(l*(1.-.16*cos(t*9.))*6.5)-.5),in_=smoothstep(.56,.50,l);net=max(net,in_*max(thin((.5-spoke)*l*.70,.0095),thin(.5-ring,.085)));}
  base=mix(vec3(.935,.755,.690)*.90,vec3(.030,.024,.032),net*.95);shadow=vec3(.80,.66,.72);gloss=.05;sheen=.2;}
 else if(kind==${K.cord}||kind==${K.sole}){base=vec3(.040,.034,.042);sheen=.3;gloss=.15;}
 else if(kind==${K.phone}){// An iPhone: soft lilac back, steel-like rim, the square with its three cameras in the corner.
  base=vec3(.74,.66,.86);gloss=.45;hard=60.;shadow=vec3(.55,.48,.70);vec2 m=q-vec2(-1.62,5.52);float aa=fwidth(q.x)+1e-4,box=length(max(abs(m)-1.0,0.))-.62;line=.5*(1.-smoothstep(.03,.03+aa,abs(box)))*min(1.,.06/aa);base=mix(base,base*.90,smoothstep(aa,-aa,box));
  for(int i=0;i<3;i++){vec2 o=m-(i==0?vec2(.70,.72):i==1?vec2(.70,-.72):vec2(-.72,0.));float l=length(o);base=mix(base,vec3(.55,.50,.62),smoothstep(.64+aa,.64-aa,l));base=mix(base,vec3(.030,.030,.050),smoothstep(.52+aa,.52-aa,l));base=mix(base,vec3(.35,.38,.62),smoothstep(.16+aa,.16-aa,length(o-vec2(-.15,.17))));}
  float fl=length(m-vec2(-.72,1.0));base=mix(base,vec3(1.,.95,.82),smoothstep(.20+aa,.20-aa,fl));}
 else if(kind==${K.screen}){// Pictures going by: each a small head, a square of colors, two lines of words.
  vec2 m=vec2(-q.x,q.y);float y=-m.y+feed.x*6.4+40.,k=floor(y/6.4),t=fract(y/6.4)*6.4;vec3 h=fract(sin(vec3(k*12.9,k*78.2+1.,k*37.7+2.))*437.5),c=vec3(.045,.040,.060);
  c=mix(c,.45+.5*h.zxy,smoothstep(.34,.28,length(vec2(m.x+2.6,t-.5))));c=mix(c,vec3(.62),step(abs(t-.5),.09)*step(-2.,m.x)*step(m.x,-.6+h.x));
  if(t>1.&&t<5.&&abs(m.x)<3.15){vec2 p=vec2(m.x,t-3.);c=mix(.25+.65*h,.2+.7*h.yzx,smoothstep(-2.,2.,p.y+sin(p.x*1.3+h.x*6.)));c=mix(c,.35+.65*h.zxy,smoothstep(.06,-.06,length(p-vec2(h.y*2.-1.,h.z-.5))-.7-.5*h.x));}
  c=mix(c,vec3(.55),step(abs(t-5.4),.07)*step(-2.9,m.x)*step(m.x,1.5*h.y)+step(abs(t-5.8),.07)*step(-2.9,m.x)*step(m.x,-1.+2.*h.z));c*=1.-smoothstep(.02,-.02,length(max(abs(m-vec2(0,6.35))-vec2(.62,.0),0.))-.17);
  o=vec4(mix(c*feed.y,gloom(away),away),1);return;}
 else if(kind==${K.pen}){// Her pen: clear and ice-blue stones of many sizes, a steel-blue ring, golden oil in a clear tank with a gold ring, a steel-blue collar, a clear pinkish mouthpiece.
  float s=q.y+5.3,aa=fwidth(s)+1e-4,g=q.x,front=abs(dot(n,e)),edge=1.-front;vec3 r=reflect(-e,n);float band=smoothstep(.2,.8,r.y*.5+.5+.2*sin(r.x*6.+r.z*4.));gloss=.9;hard=55.;shadow=vec3(.62,.60,.74);
  if(s<6.98){vec2 u=vec2(g*1.9099,s/.30),c0=floor(u),who=vec2(0),off=vec2(0);float best=9.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=c0+vec2(i,j),w=vec2(mod(c.x,12.),c.y),h=fract(sin(vec2(dot(w,vec2(12.9,78.2)),dot(w,vec2(39.3,11.1))))*437.5),o=u-c-.5-(h-.5)*.50;float d=length(o)/(.40+.30*h.x);if(d<best){best=d;who=h;off=o;}}
   float facet=floor(atan(off.y,off.x)*.95493+who.y*6.),f1=fract(sin(facet*3.7+who.x*91.+floor(dot(e,vec3(9.,7.,8.)))*1.3)*437.5);vec3 gem=mix(vec3(.80,.90,.95),vec3(.30,.68,.84),smoothstep(.35,.9,who.y))*mix(.42,1.25,best<.45?.55+.45*who.x:f1);
   gem=mix(gem,vec3(.16,.30,.40),smoothstep(.82,1.08,best))+1.1*smoothstep(.93,1.,f1)*step(best,.9);base=mix(gem,vec3(.60,.78,.86)*mix(.8,1.15,band),smoothstep(.25,.9,fwidth(u.y)));if(s<.10)base=vec3(.30,.50,.62)*mix(.6,1.3,band);
   extra=vec3(.25,.75,1.)*feed.w*smoothstep(.55,.0,s)*1.3;}
  else if(s<7.53||(s>8.72&&s<9.17))base=mix(vec3(.24,.42,.52),vec3(.72,.88,.95),band);
  else if(s<7.86)base=mix(vec3(.50,.34,.09),vec3(1.,.84,.42),band);
  else if(s<8.72){base=mix(vec3(.90,.60,.16),vec3(.98,.90,.80),smoothstep(8.30-aa,8.30+aa,s+.04*sin(g*2.)));base=mix(base,vec3(.42,.36,.36),.55*smoothstep(.93,.985,front));base=mix(base,base*.62+.1,smoothstep(.55,.95,edge));}
  else{base=mix(vec3(.97,.84,.87),vec3(.78,.60,.68),smoothstep(.3,.9,edge));base=mix(base,vec3(.66,.52,.60),.5*smoothstep(.95,.99,front));base=mix(base,vec3(1),.5*band*smoothstep(.2,.6,edge));}
  line=.55*thin(min(min(abs(s-6.98),abs(s-7.53)),min(abs(s-7.86),min(abs(s-8.72),abs(s-9.17)))),.020);}
 else{vec3 r=reflect(-e,n);float up=r.y*.5+.5;base=mix(vec3(.30,.30,.36),vec3(.90,.91,.95),smoothstep(.25,.75,up+.15*sin(r.x*7.)));gloss=1.;hard=50.;shadow=vec3(.6,.55,.66);}
 // The endless room's light on a body, as in dj.js.
 float face_=max(0.,dot(n,e)),s=dot(n,SUN);/* Her face stays soft and clear down to the edge of the chin; the shadow belongs under the jaw. */shade_=mix(shade_,1.,.65*lift);s=mix(s,max(s,.10+.35*face_),.75*lift);vec3 r=reflect(-e,n);float sun=smoothstep(-.18*wrap,.62,s)*mix(.35,1.,shade_)*wind(at.xz).y,dim=smoothstep(.12,.85,shade_);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*sun+vec3(.26,.24,.25)*face_*face_;float turn=smoothstep(-.55,.35,s);vec3 l=day*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;if(kind<=1||kind==${K.tights})l*=mix(vec3(1.18,1.32,1.22),vec3(1),sun);
 vec3 c=base*l;float rim=pow(1.-face_,3.);c+=(r.y>0.?mix(vec3(.21,.3,.31),vec3(.42,.6,.62),r.y):mix(vec3(.17,.24,.25),vec3(.35,.14,.35),min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*shade_;c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,SUN)),hard)*(.3+.7*shade_)*(sun+.2)*.8;
 if(kind>=${K.hoodie}&&kind<=${K.shorts}){float lit=smoothstep(-.25,.75,s)*mix(.45,1.,sun);c*=mix(vec3(.95,.86,1.1),vec3(1.42,1.22,1.3),lit)*mix(.5,1.,dim);}
 // Black on black: a soft pale violet edge lifts her off the velvet.
 if(kind>=${K.hoodie}&&kind<=${K.shorts})c+=vec3(.30,.25,.42)*pow(1.-face_,2.3)*(.35+.65*smoothstep(-.3,.7,n.y))*mix(.3,1.,dim);
 // Her hand is less glaring than her face, and her neck lies in the shade of her hair.
 if(kind==${K.skin})c*=.88;if(kind<=${K.face}){vec3 h=(rest-${spot(HEAD.O)})/${CM};c*=mix(vec3(1),vec3(.62,.50,.66),smoothstep(1.2,3.8,dot(h,${spot(HEAD.L)}))*smoothstep(4.5,2.,dot(h,${spot(HEAD.U)}))*smoothstep(5.,2.5,dot(h,${spot(HEAD.F)})));}
 c+=sheen*rim*vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4))*(base+.15)*shade_*1.6+extra;
 if(STRANDS&&kind==${K.hair})c=max(c,vec3(.10,.078,.31));/* single strands in the shade stay blue, not black lines on her neck */
 // The phone lights her face a little.
 if(kind<=${K.face}){vec3 to=lamp-at;float l=length(to);c+=base*vec3(.34,.44,.66)*feed.y*max(0.,dot(n,to/l))*smoothstep(.55,.12,l)*.42;}
 c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.035,.085,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`];
export const STRANDED=[RAIASHADER[0],RAIASHADER[1].replace('STRANDS=false','STRANDS=true')];
export const INKED=[RAIASHADER[0].replace('const float ink=0.;','const float ink=1.;'),`in vec3 at;flat in int kind;out vec4 o;void main(){float away=fogged(length(at-eye));o=vec4(mix(vec3(.035,.012,.04),gloom(away),away),1);}`];
