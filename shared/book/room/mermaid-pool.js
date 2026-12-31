// The hot pink see-through coffin pool, the mermaid who looks up at you from its rim, the wet cloth around her, the hands that reach out of the flood, the lily pads and the pale grass; mermaid.js draws them. Her shape and the hands: scripts/room/mermaid.mjs.
// The pool's own places: u along from its near end, y the room's height, v across. Everything that moves is worked out from the clock alone, and where the clock stands in calm mode (4 s) her tail rests, risen as in the author's picture.
import {HALF,DOOR,MERZ} from './shaders.js';
import {POOL,CORNERS,SIDES,WATER,STEPS,GRAVES,HANDS,PADS,HEAD,fromPool,offPool} from './mermaid-way.js';
import {MIST,HASH,THROUGH} from './mermaid-parts.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),IN=HALF+DOOR.deep,VIEW='uniform vec3 R,U,D;uniform vec2 tanF;',PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
const OUT=`vec3 out_(vec3 p){return vec3(${f(POOL.x)}+p.x*${f(POOL.ax)}-p.z*${f(POOL.az)},p.y-${f(POOL.sunk)},${f(POOL.z)}+p.x*${f(POOL.az)}+p.z*${f(POOL.ax)});}vec3 turned(vec3 p){return vec3(p.x*${f(POOL.ax)}-p.z*${f(POOL.az)},p.y,p.x*${f(POOL.az)}+p.z*${f(POOL.ax)});}`;
// ---- Her tail. Joints: over the far rim, at the root of the fin, and soft in the fin itself: [where, how soft].
const JOINTS=[[4.12,.32],[4.80,.17],[5.34,.42]],LEVEL=.60,LOOP=6.5,DIP=3.15,FLICK=3.86,REST=[25,50,-10],LOW=[17,-76,-26],HIGH=[33,66,20];
const ease=(a,b,t)=>(t=Math.min(1,Math.max(0,(t-a)/(b-a))),t*t*(3-2*t));
// What the clock makes of it: the three bends (radians), and how long ago the fin went in and flicked (below zero: not yet).
export function tailAt(t){const q=((t-4)%LOOP+LOOP)%LOOP,down=ease(2.1,3.25,q),up=ease(3.72,4.02,q),back=ease(4.02,4.75,q),sway=Math.sin(q/LOOP*Math.PI*4)*(1-down+back)*2.2;
 return {bend:REST.map((r,i)=>{const late=ease(3.72+i*.05,4.02+i*.09,q),a=r+(LOW[i]-r)*down,b=a+(HIGH[i]-a)*late;return (b+(r-b)*back+sway*(i+1)*.5+Math.exp(-Math.max(0,q-4.3)*2.6)*Math.sin((q-4.3)*9)*(q>4.3?1:0)*4*(i+1)*(1-ease(5.6,6.4,q)))*Math.PI/180;}),dipped:q>DIP?q-DIP:-1,flicked:q>FLICK?q-FLICK:-1};}
export const SPLASH=fromPool(5.12,0);
const LAMPS=`vec3 lamps(vec3 n,vec3 p){float low=exp(-max(0.,p.y-(${f(WATER)}))*.55);return vec3(.36,.36,.52)*(.6+.4*n.y)+vec3(.62,.70,.78)*max(0.,dot(n,normalize(vec3(.45,.80,.30))))+vec3(.16,.62,.66)*low*(.6-.4*n.y);}`;
// Her face, painted onto its shape in mermaid-head.mjs (the opening of her eyes: EYE there). k: the place as her head has it (across, up, out). Her eyes follow yours as far as eyes can, and now and then they slowly close; never while the clock stands (4 s).
const V3=v=>`vec3(${v.map(f).join()})`,WORLD=(a,b,c)=>{const v=HEAD.x.map((n,i)=>n*a+HEAD.y[i]*b+HEAD.z[i]*c),l=Math.hypot(...v);return V3([v[0]*POOL.ax-v[2]*POOL.az,v[1],v[0]*POOL.az+v[2]*POOL.ax].map(n=>n/l));};
const FACE=`const vec3 KEY=${WORLD(.42,.62,.66)},FILL=${WORLD(-.75,-.45,.48)};vec3 inHead(vec3 p){vec3 d=p-${V3(HEAD.at)};return vec3(dot(d,${V3(HEAD.x)}),dot(d,${V3(HEAD.y)}),dot(d,${V3(HEAD.z)}));}
float dot_(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
// Soft light from up beside her: it wraps round, goes through her skin where it turns to shadow, and the water lights her from below.
vec3 soft_(vec3 n,float open_){float w=clamp((dot(n,KEY)+.42)/1.42,0.,1.),b=(w-.40)/.20;w=w*w*(3.-2.*w);return (mix(vec3(.24,.25,.46),vec3(1.12,1.10,1.13),w)+vec3(.17,.02,.10)*exp(-b*b)+vec3(.06,.26,.34)*max(0.,dot(n,FILL)))*mix(.34,1.,smoothstep(.06,.72,open_));}
vec3 face_(vec3 c,vec3 k,vec3 look,float px,out float wet_,out float lit_){wet_=0.;lit_=1.;float x=abs(k.x),m=k.x<0.?-1.:1.,y=k.y;const vec3 INK=vec3(.045,.025,.075);vec2 p=vec2(x,y);
 // A flush high on her cheeks, over her nose and on her chin; violet in the hollows round her eyes.
 c=mix(c,vec3(.84,.42,.58),.50*dot_(p-vec2(.066,-.056),vec2(.027,.019))+.20*dot_(p-vec2(.0,-.053),vec2(.014,.010))+.13*dot_(p-vec2(.0,-.146),vec2(.018,.010)));
 c=mix(c,vec3(.33,.20,.47),.58*dot_(p-vec2(.0500,-.0070),vec2(.031,.0125))+.34*dot_(p-vec2(.0480,-.0335),vec2(.027,.0070))+.26*dot_(p-vec2(.0175,-.010),vec2(.0075,.017)));
 c=mix(c,vec3(.74,.36,.52),.30*dot_(p-vec2(.066,-.0195),vec2(.013,.010)));
 // Shade under her cheekbones and along her jaw, so the round of her face shows.
 c*=1.-.20*dot_(p-vec2(.092,-.078),vec2(.022,.026))-.16*smoothstep(-.125,-.160,y);c*=1.+.10*dot_(p-vec2(.0,-.040),vec2(.0035,.030));
 // The side of her nose, softly; what lies under its tip; nostrils.
 c*=1.-.15*dot_(p-vec2(.0110,-.040),vec2(.0040,.020))-.20*dot_(p-vec2(.0,-.0715),vec2(.012,.0040));c=mix(c,INK,.85*smoothstep(1.15+px*300.,.35,length((p-vec2(.0060,-.0668))/vec2(.0034,.0017))));
 // Her eyes. low, high: the edges of her lids.
 float u=(x-.0500)/.0345,arch=max(0.,1.-u*u),mid=-.0200+.0052*u,beat=mod(time,5.6)-1.2,shut=smoothstep(0.,.24,beat)*(1.-smoothstep(.36,.76,beat)),low=mid-.0098*pow(arch,.80),open=mid+.0094*pow(arch,.62),high=mix(open,low+.0005,shut);
 float in_=smoothstep(-px,px,y-low)*smoothstep(-px,px,high-y)*step(abs(u),1.);
 vec3 ball_=mix(vec3(.46,.46,.62),vec3(.84,.88,.95),smoothstep(1.02,.25,abs(u)));ball_=mix(ball_,vec3(.78,.40,.52),smoothstep(-.78,-.98,u)*.8);
 vec2 iris=vec2(x-.0500-m*look.x,y+.0193-look.y);float l=length(iris)*.89,g=atan(iris.y,iris.x*m),ray=.5+.5*sin(g*29.+sin(g*7.)*2.4);
 vec3 hue=mix(vec3(.80,1.,.93),vec3(.22,.60,.70),smoothstep(.0040,.0122,l+ray*.0030));hue=mix(hue,vec3(.10,.13,.34),smoothstep(.0100,.0136,l)*.90);hue=mix(hue,vec3(.01,.01,.03),smoothstep(.0066+px,.0050,l));hue*=.78+.62*smoothstep(.004,-.011,iris.y)*smoothstep(.0050,.0068,l);
 ball_=mix(ball_,hue,smoothstep(.0142+px,.0130,l));ball_*=mix(.34,1.,smoothstep(-.0005,.0075,high-y));
 vec2 spark=vec2(k.x-m*.0500-look.x,y+.0193-look.y);ball_=mix(ball_,vec3(1.),smoothstep(.0031+px,.0021,length(spark-vec2(.0046,.0042)))+.55*smoothstep(.0017+px,.0007,length(spark-vec2(-.0050,-.0052))));
 c=mix(c,ball_,in_);lit_=1.-in_*.86;
 // The wet rim of her lower lid; a lash line that grows to the outside and is drawn out a little; the fold; lashes, long and fine.
 float o=smoothstep(-1.,1.05,u),end_=smoothstep(1.34,1.10,u)*smoothstep(-1.03,-.90,u),top_=u>1.?mid+(u-1.)*.012:high;
 c=mix(c,vec3(.86,.58,.68),.55*smoothstep(.0011+px,.0002,abs(y-low+.0007))*smoothstep(1.,.85,abs(u)));c=mix(c,vec3(.17,.06,.20),.50*smoothstep(.0012+px,.0002,abs(y-low+.0019))*smoothstep(1.05,.8,abs(u))*mix(.25,1.,o));
 float line=.0017+.0030*o;c=mix(c,INK,.96*smoothstep(line+px,line*.35,abs(y-top_-line*.35))*end_);
 float fold=open+.0062*sqrt(arch);c=mix(c,vec3(.20,.09,.30),.62*smoothstep(.0016+px,.0001,abs(y-fold))*smoothstep(1.,.72,abs(u)));c=mix(c,vec3(.90,.84,.98),.10*(1.-shut)*smoothstep(.0024,.0,abs(y-mix(high,fold,.52)))*smoothstep(.75,.1,abs(u-.05)));
 float near_=smoothstep(.0016,.0006,px),up_=y-top_,q=(x-.0500-up_*(.10+1.15*u))/.0345,comb=abs(fract(q*13.)-.5),far_=.0030+.0085*smoothstep(-.8,.85,q);if(shut<.5&&up_>0.)c=mix(c,INK,.97*near_*smoothstep(.27*(1.-up_/far_)+.02,.0,comb)*step(up_,far_)*smoothstep(-.92,-.7,q)*smoothstep(1.12,1.0,q));
 // Soft brows, lifted a little toward her nose, each made of fine hairs.
 float b=clamp((x-.0165)/.072,0.,1.),brow=.0215+.0100*sin(b*2.35)-.0095*b*b*b,fat=mix(.0032,.0009,pow(b,1.3)),h_=abs(y-brow),hair_=.5+.5*sin((k.x*m*1.0-(y-brow)*1.5)*1500.);c=mix(c,vec3(.17,.045,.17),.84*smoothstep(fat+.0012+px,fat*.30,h_)*smoothstep(.0,.16,(x-.0145)/.072)*smoothstep(1.02,.80,(x-.0165)/.072)*mix(1.,.62+.38*hair_,near_));
 // Full lips, barely parted: a soft bow, deep where they part, blurred at the edge, wet.
 float v=x/.0272,e=max(0.,1.-v*v),meet=-.0994+4.2*x*x,gap=.0003*pow(e,3.),up=meet+.0112*pow(e,1.05)-.0020*exp(-x*x/.000012)+.0012*exp(-pow((x-.0070)/.0042,2.)),down=meet-.0138*pow(e,.66),lips=smoothstep(-.0016-px,.0016,up-y)*smoothstep(-.0018-px,.0018,y-down)*step(v,1.);
 vec3 rose=mix(vec3(.62,.11,.31),vec3(.88,.32,.49),smoothstep(meet+.002,meet-.0085,y));rose=mix(rose,vec3(.52,.10,.28),.6*smoothstep(.006,.0,abs(y-meet)));rose*=.94+.06*sin(k.x*900.)*near_;c=mix(c,rose,lips*.88);
 c=mix(c,vec3(.13,.012,.07),.80*smoothstep(gap+.0006+px,gap*.6,abs(y-meet))*smoothstep(1.04,.86,v));
 c=mix(c,vec3(1.,.86,.92),lips*(.62*dot_(vec2(k.x-.003,y+.1066),vec2(.0070,.0015))+.28*dot_(vec2(x-.0070,y+.0922),vec2(.0040,.0010))));wet_=lips*.30;
 c*=1.-.16*dot_(p-vec2(0.,-.1232),vec2(.016,.0040));return c;}
// Tiny drops of water on her skin: lit on one side, dark on the other.
float dew_(vec2 p,float px){vec2 q=p*105.,i=floor(q);float s=hash(i+7.),r=.10+.16*hash(i+31.);vec2 d=fract(q)-.5-.25*(vec2(hash(i+3.),hash(i+5.))*2.-1.);return s>.13||px>.0016?0.:smoothstep(r*.45,.0,length(d-r*vec2(.32,.38)))*1.2+.16*smoothstep(r,r*.7,length(d))*dot(d,vec2(-1.))/r;}`;
// kind: 0 her skin and the tail, 2 the tail's fin, 3 her ears, 4 the reaching hands, 5 her face, 6 the cloth, 7 her hair (a ribbon of it; is: how open, how far across; lock: how far down, which one).
const HER=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 a;${VIEW}uniform vec3 bends;out vec3 at,nor,own;out vec2 is,lock;${OUT}
void hinge(inout vec3 p,inout vec3 m,float j,float g){float c=cos(g),s=sin(g);vec2 d=p.xy-vec2(j,${f(LEVEL)});p.xy=vec2(j,${f(LEVEL)})+vec2(d.x*c-d.y*s,d.x*s+d.y*c);m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c);}
void main(){own=v;is=a.xy;lock=a.zw;vec3 p=v,m=n;if(kind==7){float g=time*.75+v.x*5.+v.y*6.+v.z*4.;p+=vec3(sin(g),.4*sin(g*1.3+1.),cos(g*.8+2.))*.004*smoothstep(.30,1.,a.z);}
 // The silk's long end lies on the water: it rises and falls with the waves that pass under it, never below the surface, and drifts to and fro, more toward its hem.
 if(kind==6&&a.z>0.){float l=a.z,A=.034*smoothstep(.06,.40,l),g=v.x*6.+v.z*2.2+time*1.25,k=v.x*3.1-v.z*7.+time*.95;p.y+=A*(.5+.32*sin(g)+.18*sin(k));m=normalize(m+vec3(-A*(1.92*cos(g)+.56*cos(k)),0.,-A*(.70*cos(g)-1.26*cos(k)))*2.2*smoothstep(.1,.4,l));float d=l*l;p.x+=d*(.075*sin(time*.47+v.z*1.6)+.03*sin(time*.83+v.z*3.+v.x*2.));p.z+=d*(.055*sin(time*.39+v.x*1.9)+.02*sin(time*.9+v.x*4.));}if(HERS&&v.x>3.7){float side=1.+.35*abs(v.z)*step(4.9,v.x);${[2,1,0].map(i=>`hinge(p,m,${f(JOINTS[i][0])},bends[${i}]*smoothstep(${f(JOINTS[i][0]-JOINTS[i][1])},${f(JOINTS[i][0]+JOINTS[i][1])},v.x)${i===2?'*side':''});`).join('')}}
 at=HERS?out_(p):v;nor=HERS?turned(m):n;vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor,own;in vec2 is,lock;out vec4 o;${MIST}${HASH}${LAMPS}${FACE}
void main(){${THROUGH}float far=length(at-eye),open_=is.x;vec3 e=(eye-at)/far,n=normalize(nor);if(dot(n,e)<0.&&(kind==2||kind==3))n=-n;float flat_=1.;vec3 c,lamp=lamps(n,at),glow_=vec3(0);float edge=1.-max(0.,dot(n,e)),shine=0.;vec4 g=textureLod(lawnS,own.xz*.35+own.y*.3,log2(1.+far*.4)),h=textureLod(lawnS,own.zy*1.3+own.x*.8,log2(1.+far));
 if(kind==0||kind==5){float tail=smoothstep(1.42,1.95,own.x+(g.r-.5)*.5);
  // The same pale blue all over as her face, a little deeper and cooler down her arms and back, faintly clouded.
  c=mix(vec3(.32,.45,.58),vec3(.50,.61,.73),g.g)*(.86+.28*h.r);c=mix(c,vec3(.46,.33,.64),smoothstep(.48,.70,h.b)*.40);vec3 k=inHead(own);float px=max(length(fwidth(k))*.6,.0002),pale=smoothstep(.56,.17,length(k));c=mix(c,vec3(.63,.72,.79)*(.95+.10*g.g),pale*.92);
  if(kind==5){vec3 q=inHead(vec3((eye.x-(${f(POOL.x)}))*${f(POOL.ax)}+(eye.z-(${f(POOL.z)}))*${f(POOL.az)},eye.y+${f(POOL.sunk)},(eye.z-(${f(POOL.z)}))*${f(POOL.ax)}-(eye.x-(${f(POOL.x)}))*${f(POOL.az)}));vec3 to=normalize(q-vec3(0.,-.004,.12));float seen=smoothstep(-.1,.45,to.z);if(k.z>.03)c=face_(c,k,vec3(clamp(to.x*.020,-.0085,.0085),clamp(to.y*.015,-.0030,.0035),0.)*seen,px,shine,flat_);}
  // Her scalp under the hair, fine at its edge; only on her head, not on the hand beside it.
  if(dot(k,k)<.055){float line=max(k.y-.108+4.6*k.x*k.x,min(.030-k.z,k.y+.10)),w=.5+.5*sin(k.x*(k.y>.05?700.:0.)+k.z*600.);c=mix(c,vec3(.085,.010,.060),smoothstep(-.004,.012,line+w*.006));}
  // Pale mint scales, some of them pink.
  vec2 q=vec2(own.x*10.5,atan(own.z,own.y-.40+.25)*mix(3.6,2.2,smoothstep(2.4,4.2,own.x)));float row=floor(q.x);q.y=q.y*2.4+.5*mod(row,2.);vec2 cell=vec2(row,floor(q.y));q=fract(vec2(q.x,q.y));float arc=length(vec2(1.-q.x,(q.y-.5)*1.25)),key=hash(cell+3.);vec3 s=mix(vec3(.60,.88,.82),vec3(.92,1.,.96),g.b);s=mix(s,vec3(.96,.42,.78),smoothstep(.35,.75,key+(g.r-.5))*.75*smoothstep(1.,.35,arc));s*=1.-.40*smoothstep(.10,.0,abs(arc-.88))/(1.+far*.12);s=mix(s,vec3(.98,.30,.80),smoothstep(3.9,5.0,own.x)*.8);c=mix(c,s,tail);if(kind==0)shine=.09+.6*tail;else shine=.05+shine;float skin_=1.-tail;lamp=mix(lamp*1.22,soft_(n,open_),max(pale,skin_));
  // On her arms and back: pink from the pool under them, a rim of cyan from the water, and over it all a sheen like the inside of a shell.
  {float arm=skin_*(1.-pale),k_=edge*edge;lamp=mix(lamp,lamp*lamp*vec3(.70,.74,.80)+vec3(.05,.05,.12),arm)+arm*vec3(.80,.05,.46)*pow(max(0.,.62-n.y*.62),2.)*.80;glow_+=arm*(k_*open_*mix(vec3(.10,.52,.62),vec3(.62,.16,.60),.5+.5*sin(n.x*2.6+n.y*4.2+g.r*3.))*.42+vec3(.80,.86,1.)*(.08*pow(max(0.,dot(n,normalize(e+KEY))),12.)+.26*pow(max(0.,dot(n,normalize(e+KEY))),70.))*open_);}if(pale>.0){float lie_=dot(n,normalize(e+KEY));c+=pale*open_*flat_*(vec3(.80,.86,1.)*(.13*pow(max(0.,lie_),14.)+.30*pow(max(0.,lie_),90.))+(kind==5?dew_(k.xy,px)*smoothstep(.02,.06,k.z)*(1.-shine*2.)*vec3(.75,.85,.95)*.55:vec3(0)));}open_=mix(open_,1.,max(pale,skin_*.8));
  if(is.y>.0)c=mix(c,vec3(.05,.06,.10),smoothstep(.35,.65,is.y));}
 else if(kind==4){c=mix(vec3(.25,.20,.22),vec3(.50,.42,.41),g.g*.6+h.g*.5);c*=.8+.4*h.b;c=mix(c,vec3(.05,.03,.06),smoothstep(.35,.65,is.y));c=mix(c,vec3(.10,.42,.50),.55*smoothstep(.30,.0,at.y-(${f(WATER)})));shine=.12;}
 else if(kind==7){// Many fine strands side by side: they part and end one by one toward the tip. nor: the way they run. Wet: dark, with a narrow shine along them.
  vec3 t=normalize(nor);float s=lock.x,key=lock.y,x=is.y*20.+key*57.+(.10+.9*s)*sin(is.y*7.+s*5.+key*40.),id=floor(x),fr=fract(x)-.5,w=fwidth(is.y)*20.,one=hash(vec2(id,floor(key*255.+.5))),two=hash(vec2(id+9.,floor(key*255.+.5))),far_=smoothstep(.35,1.3,w);
  float half_=.5*(1.-smoothstep(.22,1.,s)*(.06+.34*one))*smoothstep(0.,.24,mix(.80,1.04,two)-s),wide_=.5*(1.-.35*smoothstep(.22,1.,s))*smoothstep(1.,.95,s),fw=fwidth(is.y)*.6,cover=mix(1.-2.*half_<w*1.6?1.:smoothstep(half_+w*.5,half_-w*.5,abs(fr)),smoothstep(wide_+fw,wide_-fw,abs(is.y-.5)),far_);
if(cover<.5)discard;
  float top_=1.-4.*fr*fr*(1.-far_);vec4 v=textureLod(lawnS,vec2(is.y*.35+key,s*.10+key*.7),1.);vec3 L=KEY;float tl=dot(t,L),dif=sqrt(max(0.,1.-tl*tl)),shift=(mix(one,.5,far_)-.5)*.22+(v.r-.5)*.35;
  // A lock is round: it turns away at both its edges, and is made of three thinner ones that wind about each other, with dark between them. N: the way that round shape looks here.
  vec3 X=dFdx(at),Y=dFdy(at),G=normalize(cross(X,Y));G*=sign(dot(G,e));vec3 B=cross(t,G);B*=sign(dot(X,B)*dFdx(is.y)+dot(Y,B)*dFdy(is.y));float r1=is.y*2.-1.,r2=fract(is.y*3.+.45*sin(s*8.+key*40.))*2.-1.,r=clamp(r1*.70+r2*.45,-.96,.96),gap=1.-r2*r2;vec3 N=normalize(G*sqrt(1.-r*r)+B*r);
  // Plum, near black, at her head and in the layers below; magenta along it; brighter toward the tips. Violet where the light leaves it.
  float lit=clamp(dot(N,L)*.62+.38,0.,1.),lay_=smoothstep(.45,1.,open_);lit*=lit*(3.-2.*lit);
  c=mix(vec3(.050,.004,.050),vec3(.40,.014,.215),smoothstep(.0,.42,s+(two-.5)*.18));c=mix(c,vec3(.74,.050,.40),smoothstep(.40,1.,s+(one-.5)*.35)*.75);c*=(.45+.55*top_)*mix(mix(.45,1.15,two),.8,far_);c=mix(c,vec3(.16,.03,.42),smoothstep(.45,.75,v.g)*.35);
  c*=mix(vec3(.17,.10,.42),vec3(1.62,1.30,1.35),lit)*(.55+.45*dif)*mix(.42,1.,smoothstep(.0,.55,gap))*mix(.16,1.,lay_)*mix(.30,1.,smoothstep(1.02,.70,abs(r1)));
  c+=(vec3(.34,.012,.20)*max(0.,-N.y+.15)*.42+vec3(.05,.24,.38)*pow(max(0.,dot(N,FILL)),2.)*.40)*mix(.25,1.,lay_)*(.4+.6*top_);
  vec3 h1=normalize(e+L),h2=normalize(e+FILL);float a=dot(t,h1)+shift,b=dot(t,h1)+shift+.16,d=dot(t,h2)-shift;a=pow(max(0.,1.-a*a),190.);b=pow(max(0.,1.-b*b),38.);d=pow(max(0.,1.-d*d),70.);
  c+=lay_*(.35+.65*top_)*(.12+1.15*lit)*(vec3(1.,.74,.90)*a*(.25+.75*one)*.85+vec3(.80,.07,.46)*b*.32+vec3(.10,.50,.62)*d*.26*two);flat_=0.;}
 else if(kind==2){vec2 q=vec2(own.x-4.72,abs(own.z));float fan=atan(q.y,q.x),reach_=length(q),ray=abs(fract(fan*13.+(g.r-.5)*.5)-.5);c=mix(vec3(1.,.40,.84),vec3(.96,.04,.72),smoothstep(.05,.65,reach_));c=mix(c,vec3(.55,.0,.50),smoothstep(.16,.04,ray)*.65*smoothstep(.12,.4,reach_));c=mix(c,vec3(1.,.72,.94),smoothstep(.40,.48,ray)*.55);c=mix(c,vec3(1.,.80,.95),smoothstep(.45,.0,reach_)*.5);glow_=vec3(.42,.03,.30)*(.6+.4*c.r);shine=.5;}
 else{float rib=smoothstep(.25,.9,is.y),outer=lock.x;c=mix(vec3(.07,.13,.24),vec3(.16,.34,.46),outer+(g.g-.5)*.6);c=mix(c,vec3(.52,.34,.66),smoothstep(.72,1.,outer)*.55);c=mix(c,vec3(.52,.68,.78),rib*.75);shine=.35+.3*rib;}
 c*=mix(vec3(1.05),lamp*(kind==0||kind==5?1.:1.22)*mix(.16,1.,smoothstep(.10,.85,open_)),flat_);
 // The lit water beside her, and the wet shine; the fin glows by itself, as drawn.
 c+=glow_;
 c+=vec3(.30,.62,.58)*edge*edge*edge*.45*open_*(kind==4?.35:kind==7?.0:kind==5?.35:1.)+vec3(.85,.95,1.)*shine*pow(max(0.,dot(n,normalize(e+vec3(.45,.9,.30)))),38.);
 if(HERS&&own.x<4.6&&own.y<.62&&kind==0){float deep=clamp((.60-own.y)*1.9,0.,.6);c=mix(c,vec3(.70,.95,.90),deep);}
 c=mix(c,BLACK,mist_(at)*.85);c=mix(c,gloom(away),away);o=vec4(grain(c,kind==5?.035:.05),1);}`];
// The cloth: thin, wet, see-through; violet and blue, brightest where a fold turns away from you, with hard glints along the folds. is: how high up a fold, how far from the hem.
const CLOTH=`in vec3 at,nor,own;in vec2 is;out vec4 o;${MIST}${LAMPS}void main(){${THROUGH}float far=length(at-eye);vec3 e=(eye-at)/far,n=normalize(nor);vec4 g=textureLod(lawnS,vec2(own.x*.95+own.z*.22,own.z*.16-own.y*.16),log2(1.+far*.5)),h=textureLod(lawnS,vec2(own.x*2.3-own.z*.5,own.z*.33-own.y*.30)+g.rg*.12,log2(1.+far));
 n=normalize(n+vec3(g.r-.5+(h.r-.5)*.8,0.,g.b-.5+(h.b-.5)*.6)*.85);if(dot(n,e)<0.)n=-n;float edge=1.-dot(n,e),fold=is.x;edge*=edge;
 vec3 c=mix(vec3(.13,.16,.62),vec3(.44,.16,.74),smoothstep(.38,.62,g.g));c=mix(c,vec3(.12,.55,.88),smoothstep(.48,.70,h.g)*.60);c=mix(c*.55,c*1.25,smoothstep(.05,.8,fold));c*=lamps(n,at)*1.7;
 vec3 v=reflect(-e,n);float a=pow(max(0.,dot(v,normalize(vec3(.40,.80,.42)))),26.),b=pow(max(0.,dot(v,normalize(vec3(.75,.50,-.30)))),30.),d=pow(max(0.,dot(v,normalize(vec3(.10,.55,.85)))),34.),ridge=smoothstep(.62,.92,fold+(h.r-.5)*.5);
 vec3 glint=vec3(.86,.93,1.)*a*1.25+vec3(.45,.80,1.)*b+vec3(.86,.52,1.)*d+vec3(.52,.62,1.)*ridge*.34;c+=glint;float hem=smoothstep(.10,.03,is.y);c+=vec3(.40,.42,.85)*hem*.5;
 float solid=clamp(.40+.42*edge+.20*fold+dot(glint,vec3(.33))*.8+hem*.22,0.,.95)*smoothstep(0.,.03,is.y);if(solid<.02)discard;c=mix(c,BLACK,mist_(at)*.8);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),solid);}`;
// The water in the pool. sheet 0: its lit inside, walls and floor; 1: its surface, seen through. q: along and across.
const COLORS=`vec3 brew(vec2 q,float side,out float lines){vec2 g=q-vec2(2.5,0.);float l=length(g),turn=1.3*exp(-l*l*.30)*sin(time*.05+.7)+.5*sin(time*.031);vec2 w=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*g;float t=time*.0045,wide=.0012+.004*length(eye.xz-vec2(${f(POOL.x)},${f(POOL.z)}))*.25;
 vec4 a=textureLod(lawnS,w*.10+vec2(t,-t),2.),b=textureLod(lawnS,w*vec2(.09,.24)+(a.rg-.5)*.25-vec2(t*1.3,t*.4)+.4,1.5),d=textureLod(lawnS,w*.21+(b.gr-.5)*.22+t+.17,1.5);
 vec3 c=mix(vec3(.50,.88,.84),vec3(.90,1.,.95),smoothstep(.36,.60,a.r*.5+b.g*.5));c=mix(c,vec3(.98,.80,.93),smoothstep(.56,.70,d.g)*.5);
 // Blue and violet along its edges, and oil colors toward the far end.
 float rim_=smoothstep(.62,.04,side+(b.r-.5)*.5);c=mix(c,mix(vec3(.10,.34,.98),vec3(.46,.22,.98),smoothstep(.40,.60,d.r)),rim_*.78);
 float oil=smoothstep(2.3,4.1,q.x+(a.g-.5)*2.4);vec3 film=.5+.5*cos(6.2832*(b.r*2.6+d.g*1.2+vec3(.0,.36,.68)));film=mix(film,film*film,.5)*vec3(1.05,.85,1.15)+vec3(.02,.05,.22);c=mix(c,film,oil*.72);
 float n=textureLod(lawnS,w*.17+(b.rg-.5)*.22-t*1.4,1.).r,m=textureLod(lawnS,w.yx*.14+(d.gb-.5)*.25+t,1.).g;lines=max(smoothstep(.030+wide,.004,abs(n-.5)),.8*smoothstep(.026+wide,.004,abs(m-.52)));return mix(c,vec3(1.,1.,.98),lines*.72);}`;
const EDGE=`float side_(vec2 q){return -(${SIDES.map(([a,b,c])=>`dot(q,vec2(${f(a)},${f(b)}))-${f(c)}`).reduce((s,t)=>`max(${s},${t})`)});}`;
const BREW=[`layout(location=0) in vec4 v;${VIEW}out vec3 at;out vec3 q;out float top;${OUT}void main(){q=v.xyz;top=v.w;at=out_(v.xyz);vec3 r=at-eye;${PLACE}}`,
`in vec3 at,q;in float top;out vec4 o;${MIST}${COLORS}${EDGE}void main(){${THROUGH}float lines,far=length(at-eye);vec3 e=(eye-at)/far;
 if(top<.5){vec3 c=brew(q.xz+vec2(q.y*.6),.7,lines);c*=mix(vec3(.42,.60,.78),vec3(1.05),smoothstep(-.15,.60,q.y));c=mix(c,BLACK,mist_(at)*.6);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),1);return;}
 float side=side_(q.xz)-.30;vec4 u=textureLod(lawnS,q.xz*.34+time*vec2(.022,.009),1.5),w=textureLod(lawnS,q.zx*.80-time*vec2(.021,.034),1.5);vec3 m=normalize(vec3((u.r-u.b)*.34+(w.r-w.g)*.26,1.,(u.g-u.b)*.34+(w.b-w.g)*.26)),c=brew(q.xz+m.xz*.42,side,lines);float seen=1.-max(0.,dot(m,e));seen*=seen;
 vec3 v=reflect(-e,m);vec4 k_=textureLod(lawnS,v.xz/(abs(v.y)+.45)*.18,1.5);c=mix(c*.86,mix(vec3(.16,.14,.62),vec3(.98,.86,1.),smoothstep(.50,.68,k_.r)),.14+seen*.50);c+=vec3(1.)*pow(max(0.,dot(m,normalize(e+vec3(.5,.9,.3)))),200.)*1.1;c=mix(c,vec3(1.,.55,.85),smoothstep(.10,.0,side)*.6);
 float solid=clamp(.52+.30*lines+.35*seen+.25*smoothstep(.5,.05,side)+.18*smoothstep(3.,4.2,q.x),0.,.95);c=mix(c,BLACK,mist_(at)*.6);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),solid);}`];
// The plastic: four fat tubes, blown up hard. round: along the pool's edge in metres, around the tube (0 outward, a quarter up), and which tube.
const PLASTIC=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;${VIEW}out vec3 at,nor,on;${OUT}void main(){on=a;at=out_(v);nor=turned(n);vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor,on;out vec4 o;uniform float inside;${MIST}
void main(){${THROUGH}float far=length(at-eye);vec3 e=(eye-at)/far,n=normalize(nor);if(inside>.5)n=-n;float s=on.x,g=on.y,k=on.z;
 // Small puckers along the welds, and soft dents, so its shine breaks up.
 float weld=smoothstep(.72,1.,abs(sin(g))),puck=sin(s*46.+sin(s*7.+k)*3.)*weld;vec4 d=textureLod(lawnS,vec2(s*.16+k*.37,g*.035+k*.2),2.),q=textureLod(lawnS,vec2(s*.055+k*.21,g*.05+.3),2.);
 n=normalize(n+vec3(d.r-.5,d.g-.5,d.b-.5)*.55+vec3(.0,puck*.10,.0));float facing=max(0.,dot(n,e)),edge=1.-facing;edge*=edge;
 vec3 HOT=vec3(1.,.055,.56),PLUM=vec3(.27,.0,.23),PALE=vec3(1.,.66,.88);
 vec3 c=mix(HOT,vec3(1.,.20,.70),smoothstep(.35,.65,q.g));
 // Pale where the light lies on it, plum where the tubes press together, in long brushed streaks.
 float up=sin(g),lit=smoothstep(.10,.75,up+(q.r-.5)*1.1)*smoothstep(1.02,.80,up);c=mix(c,PALE,lit*.62);float press=smoothstep(.62,.98,abs(up+(d.g-.5)*.45))*(k<.5?step(up,0.):1.);c=mix(c,PLUM,press*.80);float streak=smoothstep(.56,.66,q.b)*smoothstep(.55,.1,abs(up+.25));c=mix(c,PLUM,streak*.62);
 c=mix(c,vec3(.98,.03,.62),edge*.7);
 // The cyan flood from below, and hard white glints.
 c+=vec3(.02,.30,.42)*max(0.,-n.y)*.55;vec3 v=reflect(-e,n);float glint=pow(max(0.,dot(v,normalize(vec3(.30,.86,.42)))),46.)+.55*pow(max(0.,dot(v,normalize(vec3(.72,.62,-.30)))),70.),band=smoothstep(.020,.004,abs(up-.66-(d.r-.5)*.22))*smoothstep(.47,.57,q.g);float white=clamp(glint*1.3+band*.75,0.,1.);
 float a=mix(.44,.93,edge);a=max(a,press*.82);a=max(a,streak*.66);a+=lit*.12;if(inside>.5){a*=.60;white*=.35;c*=.85;}c=mix(c,vec3(1.,.97,1.),white);a=max(a,white*.95);
 float dark=mist_(at)*.6;c=mix(c,BLACK,dark);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),clamp(a,0.,.97));}`];
// Lily pads and grass. a: 0 a pad (how far out, which way round, key), 1 grass (how high up the blade, key, how light); n: a pad's normal, or which way a blade is wide.
const GREEN=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 a;${VIEW}out vec3 at,nor;out vec4 is;void main(){at=v;nor=n;is=a;if(a.x>.5){float far=length(v-eye);at+=n*max(.0062,far*.00115)*(1.-a.y*.8);at.xz+=vec2(sin(time*.7+a.z*40.),cos(time*.55+a.z*31.))*.022*a.y*a.y;}vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor;in vec4 is;out vec4 o;${MIST}void main(){${THROUGH}vec3 c;float far=length(at-eye);
 if(is.x>.5){c=mix(vec3(.30,.55,.85),mix(vec3(.80,.62,1.),vec3(1.,.93,1.),is.w),smoothstep(.1,.75,is.y));c=mix(c,vec3(1.,.55,.92),step(.62,fract(is.z*7.))*.35);c*=.62+.5*is.y;}
 else{vec3 e=(eye-at)/far;vec4 g=textureLod(lawnS,at.xz*.45+is.w,log2(1.+far*.3)),h=textureLod(lawnS,vec2(is.z*.6,is.y*.12+is.w),1.);c=mix(vec3(.22,.05,.44),vec3(.62,.13,.68),smoothstep(.35,.65,g.r));c=mix(c,vec3(.98,.42,.86),smoothstep(.45,.75,h.g+is.y*.22)*.75);c=mix(c,vec3(.13,.14,.62),smoothstep(.55,.72,g.b)*.65);
  float ray=abs(fract(is.z*2.5465+(g.g-.5)*.12*is.y)-.5),w=.03/(is.y+.08)*.35;c=mix(c,vec3(.12,.02,.30),smoothstep(w+.05,w*.4,ray)*.75*smoothstep(1.02,.75,is.y));c=mix(c,vec3(1.,.72,.96),smoothstep(.90,.985,is.y)*.8);c*=.80+.35*max(0.,dot(normalize(nor),normalize(e+vec3(.3,.8,.3))));}
 c=mix(c,BLACK,mist_(at)*.9);c=mix(c,gloom(away),away);o=vec4(grain(c,.06),1);}`];
// What the fin throws up: every drop's whole flight from its number and the time since the flick.
const N=110,DROPS=[`${VIEW}uniform float ago;out vec2 on;out float hue;${HASH}${OUT}void main(){float i=float(gl_InstanceID),a=hash(vec2(i,1.)),b=hash(vec2(i,2.)),c=hash(vec2(i,3.)),d=hash(vec2(i,4.)),late=ago-a*.16;hue=d;vec2 k=vec2(gl_VertexID==1||gl_VertexID>3?1.:-1.,gl_VertexID==2||gl_VertexID>=4&&gl_VertexID!=4?1.:-1.);if(gl_VertexID==3)k=vec2(-1,1);if(gl_VertexID==4)k=vec2(1,-1);on=k;
 // Most fly up and out over the flood; the last of them drip from the fin as it swings back.
 bool drip=i>${f(N*.78)};vec3 go=drip?vec3(.2*(b-.5),.1,.2*(d-.5)):vec3(-.55+1.7*b,2.3+2.9*c*c+.7*d,(d-.5)*2.4+(a-.5)*.8),from=drip?vec3(5.0-.25*b,1.55-.5*c,(d-.5)*1.05):vec3(5.05+.12*b,${f(WATER+POOL.sunk)},(d-.5)*1.0);if(drip)late=ago-.30-1.5*a;
 vec3 p=from+go*late-vec3(0,late*late*3.9,0),v=go-vec3(0,late*7.8,0);if(late<0.||p.y<${f(WATER+POOL.sunk-.02)}||ago<0.){gl_Position=vec4(2,2,2,1);return;}
 vec3 r=out_(p)-eye;float far=length(r),big=max((.006+.014*c*c)*(drip?.8:1.),far*.0014);vec3 w=turned(v);vec2 l=vec2(dot(w,R),dot(w,U));float m=length(l);l=m>.01?l/m:vec2(0,1);r+=(R*l.x+U*l.y)*k.y*big*(1.+m*.32)+(R*l.y-U*l.x)*k.x*big;${PLACE}}`,
`in vec2 on;in float hue;out vec4 o;void main(){float d=length(on),away=0.;if(d>1.)discard;vec3 c=mix(vec3(.45,.92,1.),vec3(.98,.80,1.),step(.6,hue));c=mix(c,vec3(1.),smoothstep(.62,.15,length(on-vec2(-.25,.3))));o=vec4(c,smoothstep(1.,.65,d)*.92);}`];
// A packed file of scripts/room (packed() in sculpt.mjs): columns of numbers, two lists of triangles and where each part begins in them.
export async function unpacked(got,url,more){const raw=await new Response((await got(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,a,b,k]=new Uint32Array(raw,0,4),at=new Uint32Array(raw,16,k*4),u=new Uint8Array(raw,16+k*16);let o=0;const row=m=>{const r=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)r[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return r;},cols=c=>Array.from({length:c},()=>new Int16Array(row(n).buffer));
 return {P:cols(3),N:cols(3),more:cols(more),lists:[row(a),row(b)],k,span:(l,j)=>at.subarray((l*k+j)*2,(l*k+j)*2+2),
  // The points a part uses lie together: the first, and how many.
  points(j){let lo=65535,hi=0;for(const l of [0,1]){const [s,c]=this.span(l,j);for(let i=s;i<s+c;i++){const v=this.lists[l][i];if(v<lo)lo=v;if(v>hi)hi=v;}}return [lo,hi-lo+1];}};}
export function createPool({gl,program,fill}){const own=(k,[v,s])=>{const top=`const int kind=${k};const bool HERS=${k!==4};`;return program(top+v,top+s);},her=[0,1,2,3,4,5,6,7].map(k=>k===6||k===1?null:own(k,HER)),cloth=own(6,[HER[0],CLOTH]),brew=program(...BREW),plastic=program(...PLASTIC),green=program(...GREEN),drops=program(...DROPS);let body=null;
 const vao=(data,list,B)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);fill(data);let at=0;list.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,B*4,at*4);at+=n;});gl.bindVertexArray(null);return a;};
 // The edge drawn in by some way, its corners rounded: points with the way they look out and how far along they are.
 const ring=(inset,soft,cuts=1)=>{const n=6,sides=CORNERS.map((p,i)=>{const q=CORNERS[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[1]-p[1])/l,-(q[0]-p[0])/l];}),sign=Math.sign(sides[0][0]*(CORNERS[0][0]-2.4)+sides[0][1]*CORNERS[0][1]);sides.forEach(s=>{s[0]*=sign;s[1]*=sign;});const out=[];
  CORNERS.forEach((p,i)=>{const a=sides[(i+5)%n],b=sides[i],k=(inset+soft)/(1+a[0]*b[0]+a[1]*b[1]),c=[p[0]-(a[0]+b[0])*k,p[1]-(a[1]+b[1])*k],g=Math.atan2(a[1],a[0]);let h=Math.atan2(b[1],b[0])-g;if(h>Math.PI)h-=2*Math.PI;if(h<-Math.PI)h+=2*Math.PI;for(let j=0;j<=5;j++){const w=g+h*j/5;out.push([c[0]+Math.cos(w)*soft,c[1]+Math.sin(w)*soft,Math.cos(w),Math.sin(w)]);}});
  const all=[];out.forEach((p,i)=>{const q=out[(i+1)%out.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=l>.5?Math.ceil(l/.5)*cuts:1;for(let j=0;j<m;j++)all.push(p.map((a,k)=>k<2?a+(q[k]-a)*j/m:a));});let s=0;return all.map((p,i)=>{if(i)s+=Math.hypot(p[0]-all[i-1][0],p[1]-all[i-1][1]);return [...p,s];});};
 const tubes=(()=>{const d=[],A=16,mid=.172,rows=[.612,.285,-.045,-.375];rows.forEach((y,k)=>{const line=ring(mid,.13),n=line.length,last=line[n-1],total=last[4]+Math.hypot(line[0][0]-last[0],line[0][1]-last[1]),r=.170;
   const p=(i,j)=>{const [u,v,a,b,s]=line[i%n],g=j/A*Math.PI*2-Math.PI/2,c=Math.cos(g),h=Math.sin(g);return [u+a*c*r,y+h*r,v+b*c*r,a*c,h,b*c,i===n?total:s,g,k];};
   for(let i=0;i<n;i++)for(let j=0;j<A;j++)for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])d.push(...p(i+a,j+b));});return d;})();
 // Triangles must turn the same way as their normals point.
 for(let i=0;i<tubes.length;i+=27){const P=k=>tubes.slice(i+k*9,i+k*9+6),[a,b,c]=[P(0),P(1),P(2)],u=b.map((n,k)=>n-a[k]),w=c.map((n,k)=>n-a[k]),x=(u[1]*w[2]-u[2]*w[1])*(a[3]+b[3]+c[3])+(u[2]*w[0]-u[0]*w[2])*(a[4]+b[4]+c[4])+(u[0]*w[1]-u[1]*w[0])*(a[5]+b[5]+c[5]);if(x<0)for(let k=0;k<9;k++)[tubes[i+9+k],tubes[i+18+k]]=[tubes[i+18+k],tubes[i+9+k]];}
 const skins=vao(tubes,[3,3,3],9),soup=(()=>{const wall=ring(.33,.05),d=[],m=[2.6,0],n=wall.length;let lid=0;for(let i=0;i<n;i++){const a=wall[i],b=wall[(i+1)%n];for(const [p,y] of [[a,-.2],[b,-.2],[b,.6],[a,-.2],[b,.6],[a,.6]])d.push(p[0],y,p[1],0);for(const p of [m,a,b])d.push(p[0],.10,p[1],0);}const inner=d.length/4;for(let i=0;i<n;i++)for(const p of [m,wall[i],wall[(i+1)%n]])d.push(p[0],POOL.water,p[1],1);return {a:vao(d,[4],4),inner,top:n*3};})();
 // Lily pads with a notch and a curled edge, and tufts of thin grass at the pool's foot, by stones and by graves.
 const plants=(()=>{let seed=5;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},d=[];
  for(const [i,{x,z,r,turn}] of PADS.entries()){const A=26,R=[0,.55,.90,1],Y=[.016,.012,.016,.045],p=(k,j)=>{const g=turn+.20+(k/A)*(Math.PI*2-.40),w=r*R[j]*(1+.04*Math.sin(g*3+i)+.02*Math.sin(g*7+i*2)),slope=j>1?.45:0;return [x+Math.cos(g)*w,WATER+Y[j]+(j>1?.012*Math.sin(g*5+i):0),z+Math.sin(g)*w,-Math.cos(g)*slope,1,-Math.sin(g)*slope,0,R[j],g,i*.13];};for(let k=0;k<A;k++)for(let j=0;j<3;j++)for(const [a,b] of j?[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]:[[0,0],[1,1],[0,1]])d.push(...p(k+a,j+b));}
  const tuft=(x,z,n,high,wide)=>{for(let i=0;i<n;i++){const g=rnd()*Math.PI*2,q=rnd()*wide,h=high*(.45+.75*rnd()),lean=.15+.45*rnd(),key=rnd(),w=rnd(),X=x+Math.cos(g)*q,Z=z+Math.sin(g)*q,s=[Math.sin(g+.6),0,-Math.cos(g+.6)],P=[0,.38,.72,1].map(t=>[X+Math.cos(g)*lean*h*t*t,WATER-.05+(h+.05)*t,Z+Math.sin(g)*lean*h*t*t,t]);for(let j=0;j<3;j++){const a=P[j],b=P[j+1],v=(p,m)=>d.push(p[0],p[1],p[2],...s.map(n=>n*m),1,p[3],key,w);v(a,-1);v(a,1);v(b,1);if(j<2){v(a,-1);v(b,1);v(b,-1);}}}};
  for(const [u,v] of ring(-.07,.2,2).filter((_,i)=>i%2===0))if(rnd()<.85){const [x,z]=fromPool(u+(rnd()-.5)*.2,v+(rnd()-.5)*.2);if(offPool(x,z)>.02)tuft(x,z,5+Math.floor(rnd()*5),.24,.09);}
  for(const s of STEPS.filter((s,i)=>i%2))for(const m of [0,1]){const g=rnd()*6.28;tuft(s.x+Math.cos(g)*s.r*1.08,s.z+Math.sin(g)*s.r*1.08,5,.17,.07);}
  for(const g of GRAVES)for(let i=0;i<2;i++){const c=(rnd()-.5)*.8*g.size,s=.30*g.size;tuft(g.x+Math.sin(g.yaw)*s+Math.cos(g.yaw)*c,g.z+Math.cos(g.yaw)*s-Math.sin(g.yaw)*c,6,.26,.10);}
  return {a:vao(d,[3,3,4],10),n:d.length/10};})();
 const none=gl.createVertexArray(),MIDDLE=fromPool(2.5,0),HIGH=.8;
 // One list of points: hers as the pool has them, and each reaching hand in its own place.
 const names=['body','face','hand','hand2','fin','ear','locks','cloth','hem'],kinds=[0,5,0,0,2,3,7,6,6];
 async function load({got,url}){const m=await unpacked(got,url,4),B=20,put=[...names.map((_,j)=>({j,kind:kinds[j]})),...HANDS.map(h=>({j:names.length+h.shape,kind:4,h}))],spans=Array.from({length:m.k},(_,j)=>m.points(j)),all=new ArrayBuffer(put.reduce((s,p)=>s+spans[p.j][1],0)*B),F=new Float32Array(all),I=new Int8Array(all),C=new Uint8Array(all),ix=[];let base=0;
  const parts=put.map(({j,kind,h})=>{const [first,count]=spans[j],c=h?Math.cos(h.yaw):1,s=h?Math.sin(h.yaw):0;for(let q=0;q<count;q++){const v=first+q,w=base+q,p=m.P.map(a=>a[v]/5000),n=m.N.map(a=>a[v]);if(h){const [x,y,z]=p.map(n=>n*h.size);p[0]=h.x+x*c+z*s;p[1]=WATER+y;p[2]=h.z+z*c-x*s;const [a,,b]=n;n[0]=a*c+b*s;n[2]=b*c-a*s;}p.forEach((a,k)=>F[w*5+k]=a);n.forEach((a,k)=>I[w*B+12+k]=Math.round(a));m.more.forEach((a,k)=>C[w*B+16+k]=a[v]);}
   const lists=[0,1].map(l=>{const [from,n]=m.span(l,j),at=ix.length;for(let t=from;t<from+n;t++)ix.push(m.lists[l][t]-first+base);return [at*4,n];});base+=count;return {kind,h,lists};});
  const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[3,gl.FLOAT,false,0],[3,gl.BYTE,true,12],[4,gl.UNSIGNED_BYTE,true,16]].forEach(([c,type,whole,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,type,whole,B,from);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);body={a,parts};}
 const seen=inView=>inView(MIDDLE[0],.55,MIDDLE[1],3.3);
 return {load,
  // What is not seen through; before the flood. now: tailAt().
  solid({set,eye,inView,tall,now}){const near=(x,y,z,k)=>eye[0]<-IN&&tall/Math.max(.5,Math.hypot(eye[0]-x,eye[1]-y,eye[2]-z))>k?0:1,pool=seen(inView);
   if(body){gl.bindVertexArray(body.a);const l=near(MIDDLE[0],HIGH,MIDDLE[1],125);let was=-1;for(const {kind,h,lists} of body.parts){if(kind===6||(h?!inView(h.x,.25,h.z,.7):!pool))continue;if(kind!==was){set(her[kind]);if(kind!==4)gl.uniform3f(her[kind].u.bends,...now.bend);was=kind;}const [from,n]=lists[h?near(h.x,.3,h.z,190):l];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from);}}
   if(pool){set(brew);gl.bindVertexArray(soup.a);gl.drawArrays(gl.TRIANGLES,0,soup.inner);}
   if(eye[0]<-IN+1){set(green);gl.bindVertexArray(plants.a);gl.drawArrays(gl.TRIANGLES,0,plants.n);}},
  // What is seen through, back to front; blending is on.
  clear({set,inView,now,eye,tall}){if(!seen(inView))return;const wrap=k=>{if(!body)return;set(cloth);gl.uniform3f(cloth.u.bends,0,0,0);gl.bindVertexArray(body.a);const [from,n]=body.parts[k].lists[tall/Math.max(.5,Math.hypot(eye[0]-MIDDLE[0],eye[1]-HIGH,eye[2]-MIDDLE[1]))>125?0:1];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from);};set(brew);gl.bindVertexArray(soup.a);gl.drawArrays(gl.TRIANGLES,soup.inner,soup.top);wrap(names.indexOf('cloth'));
   set(plastic);gl.bindVertexArray(skins);gl.enable(gl.CULL_FACE);const n=tubes.length/9;gl.depthMask(false);gl.cullFace(gl.FRONT);gl.uniform1f(plastic.u.inside,1);gl.drawArrays(gl.TRIANGLES,0,n);gl.cullFace(gl.BACK);gl.depthMask(true);
   // Only the nearest front of the plastic shows: first how far off it is, then its color.
   gl.colorMask(false,false,false,false);gl.uniform1f(plastic.u.inside,0);gl.drawArrays(gl.TRIANGLES,0,n);gl.colorMask(true,true,true,true);gl.drawArrays(gl.TRIANGLES,0,n);gl.disable(gl.CULL_FACE);wrap(names.indexOf('hem'));
   if(now.flicked>=0&&now.flicked<2.4){gl.depthMask(false);set(drops);gl.uniform1f(drops.u.ago,now.flicked);gl.bindVertexArray(none);gl.drawArraysInstanced(gl.TRIANGLES,0,6,N);gl.depthMask(true);}}};}
