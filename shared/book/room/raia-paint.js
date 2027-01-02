// How Raia on the flower bed is painted, in the same ink and airbrush as Darren (darren-paint.js) and the DJ, and her ink outline. Shapes: scripts/room/raia.mjs, face art: raia-paint.mjs.
// mood: x eyelids closed 0-1, y stir (how much loose hair moves, 0 when still), z eyes to her left 1 or right -1, w eyes up 1 or down -1.
import {BONES,KIND,FACE,EYES} from './raia-rig.js';
import {SOFT2} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),K=Object.fromEntries(Object.entries(KIND).map(([k,n])=>[k,String(n)]));
export const RAIASHADER=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec2 a;layout(location=5) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}],mood;const float ink=0.;out vec3 at,nor,rest;out vec2 q,tone;flat out int kind;
void main(){vec3 p=v*(32767./16000.);kind=int(more.x*255.+.5);q=a*(32767./4000.);rest=p;tone=vec2(more.z,more.w*1.25);
 // Loose ends stir in the breeze.
 p+=more.y*mood.y*vec3(.0060,.0015,.0050)*sin(time*vec3(1.3,1.7,1.1)+p.zxx*23.+p.y*9.);
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<2;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));vec3 r=at-eye;float far=length(r);
 if(ink>0.){float fat=clamp(far*tanF.y/size.y*2.5,.0008,.02)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28);if(kind==${K.hair})fat*=.45;if(kind>=${K.steel})fat=min(fat,.0005);at+=nor*fat;r=at-eye;}
 float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}`,
`in vec3 at,nor,rest;in vec2 q,tone;flat in int kind;out vec4 o;uniform sampler2D faceT;uniform vec4 mood;
${SOFT2}
float thin(float d,float wide){float aa=fwidth(d)+1e-6;return (1.-smoothstep(wide-aa*.5,wide+aa,abs(d)))*min(1.,wide/aa*1.6);}
void main(){float far=length(at-eye),away=fogged(far);
 vec3 n=normalize(nor),e=normalize(eye-at),base=vec3(.5),shadow=vec3(.42,.2,.44),extra=vec3(0);float gloss=0.,hard=40.,line=0.,wrap=1.,sheen=0.,shade_=tone.x,lift=0.;vec2 tx=q/6.,dx=dFdx(tx),dy=dFdy(tx);
 if(kind<=${K.face}){vec3 plain=vec3(.935,.755,.690);base=plain;gloss=.10;hard=20.;shadow=vec3(.96,.86,.87);sheen=.22;
  if(kind==${K.face}){vec2 g=vec2(tx.x*${f(FACE.wide*2)}-${f(FACE.wide)},${f(FACE.top)}-tx.y*${f(FACE.top-FACE.low)});lift=smoothstep(-.3,1.3,g.y)*smoothstep(8.5,5.,abs(g.x));vec3 c=textureGrad(faceT,tx,dx,dy).rgb;base=mix(plain,(c*c*.55+c*.45)*vec3(1.007,1.052,1.069),smoothstep(${f(FACE.wide)},${f(FACE.wide-1.4)},abs(g.x))*smoothstep(${f(FACE.low)},${f(FACE.low+1.5)},g.y));
   // Her eyes: large, grey-green with a dark rim, long dark lashes above and below.
   float s=g.x<0.?-1.:1.;vec2 m=vec2(g.x*s-${f(EYES.u)},g.y-${f(EYES.y)})/${f(EYES.size)};if(abs(m.x)<2.3&&abs(m.y)<1.7){float aa=max(length(dx),length(dy))*${f(22/EYES.size)};m.y-=.05*m.x;float k=max(0.,1.-m.x*m.x/2.56),lo=-.62*k*(1.15-.15*k)+.02,hi=mix(.51*k*(1.35-.35*k)+.03,lo+.03,mood.x),in_=smoothstep(-aa,aa,min(hi-m.y,m.y-lo))*smoothstep(1.66,1.58,abs(m.x));
    vec2 i=vec2(m.x*s-mood.z*.50,m.y-.06-mood.w*.28);float d=length(i),a=atan(i.y,i.x);vec3 ball=mix(vec3(.86,.76,.76),vec3(.96,.945,.94),smoothstep(1.6,.7,abs(m.x)));
    vec3 iris=mix(vec3(.60,.70,.63),vec3(.33,.43,.42),smoothstep(.25,.66,d));iris=mix(iris,vec3(.62,.56,.38),smoothstep(.46,.28,d)*.55);iris*=.84+.22*sin(a*17.+sin(a*7.)*2.);iris=mix(iris,vec3(.09,.12,.14),smoothstep(.56,.70,d));iris*=mix(1.18,.72,smoothstep(-.5,.5,i.y));
    ball=mix(ball,iris,smoothstep(.70+aa,.70-aa,d));ball=mix(ball,vec3(.015,.010,.016),smoothstep(.31+aa,.31-aa,d));ball*=mix(.55,1.,smoothstep(-.02,.34,hi-m.y));ball=mix(ball,vec3(1),max(smoothstep(.15+aa,.15-aa,length(i-vec2(.24,.26))),.6*smoothstep(.07+aa,.07-aa,length(i+vec2(.24,.26)))));
    base=mix(base,ball,in_);float t=clamp((m.x+1.6)/3.2,0.,1.),w=mix(.045,.115,t)+.03*k;line=(1.-smoothstep(w-aa,w+aa,abs(m.y-hi-.04)))*smoothstep(1.76,1.56,abs(m.x))*min(1.,w/aa);line=max(line,.42*(1.-smoothstep(.02,.02+aa*1.5,abs(m.y-lo+.02)))*smoothstep(1.66,1.4,abs(m.x))*min(1.,.04/aa));
    // Lashes: each leans outwards more the further out it grows.
    float up=m.y-hi-.05,fan=m.x-up*(.20+.55*m.x/1.6)*mix(1.,.5,mood.x),cell=floor(fan*6.2),h1=fract(sin(cell*12.99)*437.5),tall=mix(.18,.46,smoothstep(-1.5,1.3,m.x))*(.6+.5*h1)*mix(1.,-.55,step(.55,mood.x));if(mood.x<.55){float y=up/tall;line=max(line,step(0.,up)*step(y,1.)*(1.-smoothstep(.0,.03+aa,abs(fract(fan*6.2)-.5)/6.2-.034*(1.-y)))*smoothstep(1.75,1.5,abs(m.x))*min(1.,.05/aa+.15));}
    float dn=lo-.03-m.y;fan=m.x-dn*.75*m.x/1.6;cell=floor(fan*4.6);h1=fract(sin(cell*7.13+3.)*437.5);float y=dn/(.17+.13*h1);line=max(line,.75*step(0.,dn)*step(y,1.)*(1.-smoothstep(.0,.025+aa,abs(fract(fan*4.6)-.5)/4.6-.020*(1.-y)))*smoothstep(-1.2,-.7,m.x)*smoothstep(1.6,1.4,m.x)*min(1.,.04/aa+.1));}}
  // Hands: q is the way across a finger and down it from its tip, in centimetres; nails and the creases over the knuckles.
  else if(q.y<7.){float aa=fwidth(q.y)+1e-5,x=q.x*q.x,m=length((q-vec2(0.,.66))/vec2(.42,.56)),w=fwidth(m)+1e-5,in_=smoothstep(1.+w,1.-w,m);base=mix(base,vec3(.97,.76,.74),in_);gloss+=.25*in_;line=.55*(1.-smoothstep(.06,.06+w,abs(m-1.)))*min(1.,.12/w)*smoothstep(.1,.5,q.y);
   float across=smoothstep(.38,.12,x);for(int i=0;i<2;i++){float c=q.y-(i==0?2.15:4.5)-.16*x;line=max(line,.25*across*(1.-smoothstep(.03,.03+aa,min(abs(c-.10),abs(c+.12))))*min(1.,.07/aa));}base=mix(base,vec3(.92,.60,.56),.25*across*smoothstep(.7,.0,abs(q.y-4.5)));}}
 else if(kind==${K.hair}){// Blue-violet: near navy in the depths, more purple towards the ends, pale lilac glints, a cool blue sheen where the light runs along it.
  float id=q.x<0.?0.:floor(q.x/1.5),s=soft_(vec2(q.x*26.,q.y*7.+id*3.)),fine=soft_(vec2(q.x*95.,q.y*5.+id)),t=clamp(q.y,0.,1.);base=mix(vec3(.235,.195,.640),vec3(.370,.205,.665),smoothstep(.30,.95,t+(s-.5)*.5));base=mix(base,vec3(.215,.255,.730),.50*smoothstep(.45,.8,soft_(vec2(q.x*5.+id*7.,3.)))*(1.-.6*t));
  base*=mix(.42,1.16,smoothstep(.22,.72,s*.65+fine*.35));base=mix(base,vec3(.62,.54,.90),.42*smoothstep(.70,.90,fine)*smoothstep(.35,.7,s));base*=mix(.50,1.,smoothstep(.35,.85,shade_));
  // The light lies across the locks in soft bands, broken up strand by strand.
  float band=q.y*9.+(s-.5)*1.5+id*.35;vec3 h1=normalize(e+SUN+n*.3),h2=normalize(e+vec3(-.45,.75,.3));float sp=pow(max(0.,dot(n,h1)),9.)*(.45+.55*sin(band)),cool=pow(max(0.,dot(n,h2)),5.);extra=(vec3(.50,.52,.92)*max(sp,0.)*.60+vec3(.30,.36,.80)*cool*.16)*shade_*(.25+1.1*smoothstep(.35,.85,fine));
  sheen=.35;shadow=vec3(.34,.24,.52);wrap=1.1;}
 else if(kind==${K.tee}||kind==${K.rib}){base=mix(vec3(.082,.076,.098),vec3(.122,.112,.145),soft_(rest.xy*9.+rest.z*5.));base*=.9+.2*soft_(rest.xz*420.+rest.y*300.);shadow=vec3(.34,.26,.46);sheen=.50;wrap=1.1;
  if(kind==${K.rib}){float g=q.x/.0042,w=fwidth(g);base*=mix(.9,.70+.42*abs(sin(g*3.1416)),smoothstep(.7,.25,w));}else line=.5*thin(q.y+.013-.016*sin(q.x/.15*2.+.6)-.006*sin(q.x/.15*7.),.0006);}
 else if(kind==${K.jeans}){float cloud=soft_(vec2(q.x*16.,q.y*7.)+rest.x),grit=soft_(vec2(q.x*160.,q.y*28.));base=mix(vec3(.070,.085,.145),vec3(.110,.140,.225),cloud);base*=mix(.86,1.16,grit);float worn=smoothstep(.055,.0,abs(q.x))*smoothstep(.06,.20,q.y)*smoothstep(.56,.36,q.y);base=mix(base,vec3(.24,.30,.43),worn*.50*(.55+.45*cloud));shadow=vec3(.30,.24,.46);sheen=.30;wrap=1.05;
  float seam=abs(abs(q.x)-.094);line=.6*thin(seam,.0009);base=mix(base,vec3(.42,.28,.16),.65*thin(seam-.0045,.00055)*step(.35,fract(q.y/.0085)));float hem=q.y-.664;base=mix(base,vec3(.42,.28,.16),.7*thin(hem,.0006)*step(.35,fract(q.x/.0085)));}
 else if(kind==${K.sock}){base=mix(vec3(.80,.77,.80),vec3(.90,.87,.88),soft_(q*60.));float r=q.x/.0042;base*=mix(1.,.86+.2*abs(sin(r*3.1416)),smoothstep(.6,.2,fwidth(r))*.7);shadow=vec3(.55,.45,.66);sheen=.2;}
 else if(kind==${K.cord}){base=vec3(.045,.035,.045);sheen=.3;gloss=.15;}
 else{vec3 r=reflect(-e,n);float up=r.y*.5+.5;base=mix(vec3(.30,.30,.36),vec3(.90,.91,.95),smoothstep(.25,.75,up+.15*sin(r.x*7.)));gloss=1.;hard=50.;shadow=vec3(.6,.55,.66);
  // The labyrinth on her pendant: seven rings with a way in.
  if(kind==${K.pendant}){float d=length(q),a=atan(q.x,-q.y),rings=d*7.6,w=fwidth(rings),cut=smoothstep(.26+w,.26-w,abs(fract(rings)-.5))*step(.14,d)*step(d,.90);cut*=1.-step(abs(a),.16/max(d,.15))*step(.3,d);cut=max(cut,smoothstep(.03+w*.1,.03,abs(q.x))*step(q.y,-.1)*step(d,.9));base=mix(vec3(.72,.72,.74),vec3(.13,.12,.15),cut*clamp(1.4-w,.25,1.));gloss=.6*(1.-cut);}}
 // The endless room's light on a body, as in dj.js.
 float face_=max(0.,dot(n,e)),s=dot(n,SUN);/* Her face stays soft and clear down to the edge of the chin; the shadow belongs under the jaw. */shade_=mix(shade_,1.,.65*lift);s=mix(s,max(s,.10+.35*face_),.75*lift);vec3 r=reflect(-e,n);float sun=smoothstep(-.18*wrap,.62,s)*mix(.35,1.,shade_)*wind(at.xz).y,dim=smoothstep(.12,.85,shade_);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*sun+vec3(.26,.24,.25)*face_*face_;float turn=smoothstep(-.55,.35,s);vec3 l=day*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;if(kind<=1)l*=mix(vec3(1.18,1.32,1.22),vec3(1),sun);
 vec3 c=base*l;float rim=pow(1.-face_,3.);c+=(r.y>0.?mix(vec3(.21,.3,.31),vec3(.42,.6,.62),r.y):mix(vec3(.17,.24,.25),vec3(.35,.14,.35),min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*shade_;c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,SUN)),hard)*(.3+.7*shade_)*(sun+.2)*.8;
 if(kind>=${K.tee}&&kind<=${K.jeans}){float lit=smoothstep(-.25,.75,s)*mix(.45,1.,sun);c*=mix(vec3(.95,.86,1.1),vec3(1.42,1.22,1.3),lit)*mix(.5,1.,dim);}
 c+=sheen*rim*vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4))*(base+.15)*shade_*1.6+extra;
 c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.035,.085,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`];
export const INKED=[RAIASHADER[0].replace('const float ink=0.;','const float ink=1.;'),`in vec3 at;flat in int kind;out vec4 o;void main(){float away=fogged(length(at-eye));o=vec4(mix(kind==${K.hair}?vec3(.050,.025,.120):vec3(.035,.012,.04),gloom(away),away),1);}`];
