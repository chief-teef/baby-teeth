// The hot pink see-through coffin pool, the mermaid who looks up at you from its rim, the wet cloth around her, the hands that reach out of the flood, the lily pads and the pale grass; mermaid.js draws them. Her shape and the hands: scripts/room/mermaid.mjs.
// The pool's own places: u along from its near end, y the room's height, v across. Everything that moves is worked out from the clock alone, and where the clock stands in calm mode (4 s) her tail rests, risen as in the author's picture.
import {HALF,DOOR,MERZ} from './shaders.js';
import {POOL,STIR,DRAG,CORNERS,SIDES,WATER,STEPS,GRAVES,HANDS,PADS,HEAD,fromPool,offPool} from './mermaid-way.js';
import {MIST,HASH,THROUGH} from './mermaid-parts.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),IN=HALF+DOOR.deep,VIEW='uniform vec3 R,U,D;uniform vec2 tanF;',PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
const OUT=`vec3 out_(vec3 p){return vec3(${f(POOL.x)}+p.x*${f(POOL.ax)}-p.z*${f(POOL.az)},p.y-${f(POOL.sunk)},${f(POOL.z)}+p.x*${f(POOL.az)}+p.z*${f(POOL.ax)});}vec3 turned(vec3 p){return vec3(p.x*${f(POOL.ax)}-p.z*${f(POOL.az)},p.y,p.x*${f(POOL.az)}+p.z*${f(POOL.ax)});}`;
// ---- Her tail. Joints: over the far rim, at the root of the fin, and soft in the fin itself: [where, how soft].
const LONG=POOL.long,JOINTS=[[LONG-.68,.32],[LONG,.17],[LONG+.54,.42]],LEVEL=.60,LOOP=6.5,DIP=3.15,FLICK=3.86,REST=[25,50,-10],LOW=[17,-76,-26],HIGH=[33,66,20];
const ease=(a,b,t)=>(t=Math.min(1,Math.max(0,(t-a)/(b-a))),t*t*(3-2*t));
// What the clock makes of it: the three bends (radians), and how long ago the fin went in and flicked (below zero: not yet).
export function tailAt(t){const q=((t-4)%LOOP+LOOP)%LOOP,down=ease(2.1,3.25,q),up=ease(3.72,4.02,q),back=ease(4.02,4.75,q),sway=Math.sin(q/LOOP*Math.PI*4)*(1-down+back)*2.2;
 return {bend:REST.map((r,i)=>{const late=ease(3.72+i*.05,4.02+i*.09,q),a=r+(LOW[i]-r)*down,b=a+(HIGH[i]-a)*late;return (b+(r-b)*back+sway*(i+1)*.5+Math.exp(-Math.max(0,q-4.3)*2.6)*Math.sin((q-4.3)*9)*(q>4.3?1:0)*4*(i+1)*(1-ease(5.6,6.4,q)))*Math.PI/180;}),dipped:q>DIP?q-DIP:-1,flicked:q>FLICK?q-FLICK:-1};}
export const SPLASH=fromPool(LONG+.32,0);
const LAMPS=`vec3 lamps(vec3 n,vec3 p){float low=exp(-max(0.,p.y-(${f(WATER)}))*.55);return vec3(.36,.36,.52)*(.6+.4*n.y)+vec3(.62,.70,.78)*max(0.,dot(n,normalize(vec3(.45,.80,.30))))+vec3(.16,.62,.66)*low*(.6-.4*n.y);}`;
// Her face, painted onto its shape in mermaid-head.mjs (the opening of her eyes: EYE there). k: the place as her head has it (across, up, out). Her eyes follow yours as far as eyes can, and now and then they slowly close; never while the clock stands (4 s).
const V3=v=>`vec3(${v.map(f).join()})`,WORLD=(a,b,c)=>{const v=HEAD.x.map((n,i)=>n*a+HEAD.y[i]*b+HEAD.z[i]*c),l=Math.hypot(...v);return V3([v[0]*POOL.ax-v[2]*POOL.az,v[1],v[0]*POOL.az+v[2]*POOL.ax].map(n=>n/l));};
const FACE=`// Her tail's colors, round and round: blue, light blue, mint, pale violet.
// The colors of her scales, one running into the next: rose, peach, butter, mint, sky, periwinkle, lavender, orchid.
const vec3 FOIL[8]=vec3[8](vec3(.86,.55,.66),vec3(.90,.65,.55),vec3(.96,.84,.67),vec3(.62,.93,.79),vec3(.42,.73,.96),vec3(.36,.46,.87),vec3(.76,.70,.95),vec3(.74,.42,.80));vec3 foil_(float t){t=fract(t)*8.;int i=int(t);return mix(FOIL[i&7],FOIL[(i+1)&7],smoothstep(.2,.8,fract(t)));}
vec3 ir(float t){t=fract(t)*4.;const vec3 A=vec3(.29,.40,.83),B=vec3(.42,.73,.96),C=vec3(.68,.95,.78),D=vec3(.76,.70,.95);return t<1.?mix(A,B,t):t<2.?mix(B,C,t-1.):t<3.?mix(C,D,t-2.):mix(D,A,t-3.);}
const vec3 KEY=${WORLD(.42,.62,.66)},FILL=${WORLD(-.75,-.45,.48)};vec3 inHead(vec3 p){vec3 d=p-${V3(HEAD.at)};return vec3(dot(d,${V3(HEAD.x)}),dot(d,${V3(HEAD.y)}),dot(d,${V3(HEAD.z)}));}
float dot_(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
// Soft light from up beside her: it wraps round, goes through her skin where it turns to shadow, and the water lights her from below.
vec3 soft_(vec3 n,float open_){float w=clamp((dot(n,KEY)+.42)/1.42,0.,1.),b=(w-.40)/.20;w=w*w*(3.-2.*w);return (mix(vec3(.24,.25,.46),vec3(1.12,1.10,1.13),w)+vec3(.17,.02,.10)*exp(-b*b)+vec3(.06,.26,.34)*max(0.,dot(n,FILL)))*mix(.34,1.,smoothstep(.06,.72,open_));}
// The outline of one scale that stands by itself: a shell, narrow at its root, with round corners and a scalloped rim, wholly inside its own place in the row (1.45 to either side). Above 0 inside.
float smin_(float a,float b){float h=max(.30-abs(a-b),0.)/.30;return min(a,b)-h*h*.075;}
float shell_(vec2 p){float y=abs(p.y),d=length(p);return smin_(1.80-.06*abs(sin(p.y/max(d,.05)*9.))-d,smin_(p.x*.781-(y-.50)*.625,1.46-y));}
vec3 face_(vec3 c,vec3 k,vec3 look,float px,out float wet_,out float lit_){wet_=0.;lit_=1.;float x=abs(k.x),m=k.x<0.?-1.:1.,y=k.y;const vec3 INK=vec3(.060,.070,.066);vec2 p=vec2(x,y);
 // A flush high on her cheeks, over her nose and on her chin; violet in the hollows round her eyes.
 c=mix(c,vec3(.86,.58,.52),.50*dot_(p-vec2(.066,-.056),vec2(.027,.019))+.20*dot_(p-vec2(.0,-.053),vec2(.014,.010))+.13*dot_(p-vec2(.0,-.146),vec2(.018,.010)));
 c=mix(c,vec3(.36,.22,.52),.62*dot_(p-vec2(.0500,-.0070),vec2(.031,.0125))+.34*dot_(p-vec2(.0480,-.0335),vec2(.027,.0070))+.26*dot_(p-vec2(.0175,-.010),vec2(.0075,.017)));
 c=mix(c,vec3(.69,.50,.54),.30*dot_(p-vec2(.066,-.0195),vec2(.013,.010)));
 // Shade under her cheekbones and along her jaw, so the round of her face shows.
 c*=1.-.20*dot_(p-vec2(.092,-.078),vec2(.022,.026))-.16*smoothstep(-.125,-.160,y);c*=1.+.10*dot_(p-vec2(.0,-.040),vec2(.0035,.030));
 // The side of her nose, softly; what lies under its tip; nostrils.
 c*=1.-.15*dot_(p-vec2(.0110,-.040),vec2(.0040,.020))-.20*dot_(p-vec2(.0,-.0715),vec2(.012,.0040));c=mix(c,INK,.85*smoothstep(1.15+px*300.,.35,length((p-vec2(.0060,-.0668))/vec2(.0034,.0017))));
 // Her eyes. low, high: the edges of her lids.
 float u=(x-.0500)/.0345,arch=max(0.,1.-u*u),mid=-.0200+.0092*u,beat=mod(time,4.7),twice=mod(time,14.1)-.40,shut=max(smoothstep(0.,.08,beat)*(1.-smoothstep(.13,.30,beat)),smoothstep(0.,.08,twice)*(1.-smoothstep(.13,.30,twice))),low=mid-.0082*pow(arch,.80),open=mid+.0062*pow(arch,.62),high=mix(open,low+.0005,shut);
 float in_=smoothstep(-px,px,y-low)*smoothstep(-px,px,high-y)*step(abs(u),1.);
 vec3 ball_=mix(vec3(.46,.46,.62),vec3(.84,.88,.95),smoothstep(1.02,.25,abs(u)));ball_=mix(ball_,vec3(.75,.50,.50),smoothstep(-.78,-.98,u)*.8);
 vec2 iris=vec2(x-.0500-m*look.x,y+.0193-look.y);float l=length(iris)*.89,g=atan(iris.y,iris.x*m),ray=.5+.5*sin(g*29.+sin(g*7.)*2.4);
 vec3 hue=mix(vec3(.72,1.,.84),vec3(.30,.74,.62),smoothstep(.0040,.0122,l+ray*.0030));hue=mix(hue,vec3(.10,.13,.12),smoothstep(.0100,.0136,l)*.90);hue=mix(hue,vec3(.01,.01,.03),smoothstep(.0066+px,.0050,l));hue*=.78+.62*smoothstep(.004,-.011,iris.y)*smoothstep(.0050,.0068,l);
 ball_=mix(ball_,hue,smoothstep(.0142+px,.0130,l));ball_*=mix(.34,1.,smoothstep(-.0005,.0075,high-y));
 vec2 spark=vec2(k.x-m*.0500-look.x,y+.0193-look.y);ball_=mix(ball_,vec3(1.),smoothstep(.0031+px,.0021,length(spark-vec2(.0046,.0042)))+.55*smoothstep(.0017+px,.0007,length(spark-vec2(-.0050,-.0052))));
 c=mix(c,ball_,in_);lit_=1.-in_*.86;
 // The wet rim of her lower lid; a lash line that grows to the outside and is drawn out a little; the fold; lashes, long and fine.
 float o=smoothstep(-1.,1.05,u),end_=smoothstep(1.34,1.10,u)*smoothstep(-1.03,-.90,u),top_=u>1.?mid+(u-1.)*.012:high;
 c=mix(c,vec3(.86,.62,.58),.55*smoothstep(.0011+px,.0002,abs(y-low+.0007))*smoothstep(1.,.85,abs(u)));c=mix(c,vec3(.19,.16,.22),.50*smoothstep(.0012+px,.0002,abs(y-low+.0019))*smoothstep(1.05,.8,abs(u))*mix(.25,1.,o));
 float line=.0017+.0030*o;c=mix(c,INK,.96*smoothstep(line+px,line*.35,abs(y-top_-line*.35))*end_);
 float fold=open+.0062*sqrt(arch);c=mix(c,vec3(.20,.09,.30),.62*smoothstep(.0016+px,.0001,abs(y-fold))*smoothstep(1.,.72,abs(u)));c=mix(c,vec3(.90,.84,.98),.10*(1.-shut)*smoothstep(.0024,.0,abs(y-mix(high,fold,.52)))*smoothstep(.75,.1,abs(u-.05)));
 float near_=smoothstep(.0016,.0006,px),up_=y-top_,q=(x-.0500-up_*(.10+1.15*u))/.0345,comb=abs(fract(q*13.)-.5),far_=.0030+.0085*smoothstep(-.8,.85,q);if(shut<.5&&up_>0.)c=mix(c,INK,.97*near_*smoothstep(.27*(1.-up_/far_)+.02,.0,comb)*step(up_,far_)*smoothstep(-.92,-.7,q)*smoothstep(1.12,1.0,q));
 // Brows low at her nose and arched high to the outside, each made of fine hairs.
 float b=clamp((x-.0165)/.072,0.,1.),brow=.0070+.0315*sin(b*1.75)-.0120*b*b*b,fat=mix(.0037,.0009,pow(b,1.3)),h_=abs(y-brow),hair_=.5+.5*sin((k.x*m*1.0-(y-brow)*1.5)*1500.);c=mix(c,vec3(.13,.07,.27),.84*smoothstep(fat+.0012+px,fat*.30,h_)*smoothstep(.0,.16,(x-.0145)/.072)*smoothstep(1.02,.80,(x-.0165)/.072)*mix(1.,.62+.38*hair_,near_));
 // Full lips in a wicked smile (as in mermaid-head.mjs): wide, the corners drawn far up into a crease, one higher, the tip of one small fang there. Deep where they part, blurred at the edge, wet.
 float v=x/.0385,e=max(0.,1.-v*v),meet=-.1010+11.*x*x+.11*k.x,gap=.0008*pow(e,3.),up=meet+.0098*pow(e,1.05)-.0020*exp(-x*x/.000012)+.0012*exp(-pow((x-.0070)/.0042,2.)),down=meet-.0132*pow(e,.66),lips=smoothstep(-.0016-px,.0016,up-y)*smoothstep(-.0018-px,.0018,y-down)*step(v,1.);
 vec3 rose=mix(vec3(.56,.22,.24),vec3(.78,.42,.39),smoothstep(meet+.002,meet-.0085,y));rose=mix(rose,vec3(.40,.13,.17),.6*smoothstep(.006,.0,abs(y-meet)));rose*=.94+.06*sin(k.x*900.)*near_;c=mix(c,rose,lips*.88);
 c=mix(c,vec3(.12,.04,.06),.85*smoothstep(gap+.0006+px,gap*.6,abs(y-meet))*smoothstep(1.24,.98,v));
 {float end=-.0847+.0042*m,t=(meet-y)/.0068;vec2 r=vec2(x-.0448-(y-end)*.35,y-end-.0035);c=mix(c,vec3(.24,.13,.30),.62*dot_(r,vec2(.0026,.0095)));
 if(k.x>0.)c=mix(c,vec3(.95,.93,.88),smoothstep(.0004+px,-.0004,abs(x-.0185)-.0030*(1.-t))*step(-.05,t)*step(t,1.));}
 c=mix(c,vec3(.98,.88,.76),lips*(.62*dot_(vec2(k.x-.003,y+.1066),vec2(.0070,.0015))+.28*dot_(vec2(x-.0070,y+.0922),vec2(.0040,.0010))));wet_=lips*.30;
 c*=1.-.16*dot_(p-vec2(0.,-.1232),vec2(.016,.0040));return c;}
// Tiny drops of water on her skin: lit on one side, dark on the other.
float dew_(vec2 p,float px){vec2 q=p*105.,i=floor(q);float s=hash(i+7.),r=.10+.16*hash(i+31.);vec2 d=fract(q)-.5-.25*(vec2(hash(i+3.),hash(i+5.))*2.-1.);return s>.13||px>.0016?0.:smoothstep(r*.45,.0,length(d-r*vec2(.32,.38)))*1.2+.16*smoothstep(r,r*.7,length(d))*dot(d,vec2(-1.))/r;}`;
// kind: 0 her skin and the tail, 2 the tail's fin, 3 her ears, 4 the reaching hands, 5 her face, 6 the cloth, 7 her hair (a ribbon of it; is: how open, how far across; lock: how far down, which one).
const HER=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 a;${VIEW}uniform vec3 bends;uniform vec4 wrist;out vec3 at,nor,own;out vec2 is,lock;${OUT}
const vec2 STIR=vec2(${f(STIR[0])},${f(STIR[1])}),DRAG=vec2(${f(DRAG[0])},${f(DRAG[1])});
void hinge(inout vec3 p,inout vec3 m,float j,float g){float c=cos(g),s=sin(g);vec2 d=p.xy-vec2(j,${f(LEVEL)});p.xy=vec2(j,${f(LEVEL)})+vec2(d.x*c-d.y*s,d.x*s+d.y*c);m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c);}
void main(){own=v;is=a.xy;lock=a.zw;vec3 p=v,m=n;if(kind==7){float g=time*.75+v.x*5.+v.y*6.+v.z*4.;p+=vec3(sin(g),.4*sin(g*1.3+1.),cos(g*.8+2.))*.004*smoothstep(.30,1.,a.z);
  // Where it lies on the water, in the pool (.6) or on the flood (.09), waves run along it as fast as the water under it runs (STIR, DRAG in mermaid-way.js), wider toward its ends.
  float low=smoothstep(.16,.03,abs(v.y-.13)),w=(smoothstep(.14,.03,abs(v.y-.63))+low)*smoothstep(.30,.95,a.z);vec2 s=v.xz-time*mix(STIR,DRAG,low);float g1=dot(s,mix(vec2(-14.,-7.),vec2(-5.6,3.4),low))+a.w*1.2,g2=dot(s,mix(vec2(-9.,-15.),vec2(-8.5,-2.),low))+a.w*2.;p.xz+=w*mix(.030,.050,low)*vec2(.45*sin(g1)+.35*sin(g2+1.),sin(g1+.8)+.4*sin(g2));p.y+=w*.006*sin(g2);}
 // The reaching hands (their points: rig in scripts/room/mermaid.mjs). a: which finger, a nail or not and how open, then the way the point goes as its finger slowly curls; every finger in its own time, so they drift out of step. The wrist turns a little and the arm sways, more the higher over the water. All of it rests where the clock stands (4 s).
 if(kind==4){float b=floor(a.x*255.+.5),fi=floor(b/32.),rest_=b-fi*32.,T=time-4.,hk=fract(wrist.x*.37+wrist.y*.61);is=vec2(mod(rest_,16.)/15.,step(16.,rest_));
  if(fi>.5){vec3 d=(a.yzw*255.-128.)*${f(.2/127)};p+=vec3(d.x*wrist.z+d.z*wrist.w,d.y*length(wrist.zw),d.z*wrist.z-d.x*wrist.w)*(.5-.5*cos(T*6.2832/(5.6+fi*.75+hk*1.2)));}
  float up=smoothstep(-.1,.5,p.y-(${f(WATER)})),g=.22*sin(T*(.47+hk*.21))*up,c=cos(g),s=sin(g);vec2 r_=p.xz-wrist.xy;p.xz=wrist.xy+vec2(r_.x*c-r_.y*s,r_.x*s+r_.y*c)+up*up*.035*vec2(sin(T*(.37+hk*.1)),sin(T*(.29+hk*.13)));m.xz=vec2(m.x*c-m.z*s,m.x*s+m.z*c);}
 // The silk's long ends lie on the water on both sides: they rise and fall with the waves that pass under them, never below the surface, and stream with the current, more toward their hems. Every wave in them runs as fast as the water does (DRAG).
 if(kind==6&&a.z>0.){float l=a.z,A=.012*smoothstep(.06,.25,l),o=abs(v.z),pace=length(DRAG),run=o-time*pace;vec2 s=v.xz-time*DRAG;float g=dot(s,vec2(-6.9,-.5)),k=dot(s,vec2(-2.6,3.4));p.y+=A*(.5+.32*sin(g)+.18*sin(k));m=normalize(m+vec3(A*(2.21*cos(g)+.47*cos(k)),0.,A*(.16*cos(g)-.61*cos(k)))*2.2*smoothstep(.08,.25,l));float d=l*l;p.x+=d*(.15*sin(run*2.6)+.07*sin(run*4.7+v.x*2.))+l*.03*sin(run*7.);p.z+=d*(.06*sin(dot(s,vec2(-3.2,.6)))+.025*sin(dot(s,vec2(-5.5,1.))));}if(HERS&&kind!=7&&v.x>${f(LONG-1.05)}){float side=1.+.35*abs(v.z)*step(${f(LONG+.1)},v.x);${[2,1,0].map(i=>`hinge(p,m,${f(JOINTS[i][0])},bends[${i}]*smoothstep(${f(JOINTS[i][0]-JOINTS[i][1])},${f(JOINTS[i][0]+JOINTS[i][1])},v.x)${i===2?'*side':''});`).join('')}}
 at=HERS?out_(p):p;nor=HERS?turned(m):m;vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor,own;in vec2 is,lock;out vec4 o;${MIST}${HASH}${LAMPS}${FACE}
void main(){${THROUGH}float far=length(at-eye),open_=is.x;vec3 e=(eye-at)/far,n=normalize(nor);if(dot(n,e)<0.&&(kind==2||kind==3))n=-n;float flat_=1.;vec3 c,lamp=lamps(n,at),glow_=vec3(0);float edge=1.-max(0.,dot(n,e)),shine=0.;vec4 g=textureLod(lawnS,own.xz*.35+own.y*.3,log2(1.+far*.4)),h=textureLod(lawnS,own.zy*1.3+own.x*.8,log2(1.+far));
 if(kind==0||kind==5){float tail=smoothstep(1.28,1.60,own.x+(g.r-.5)*.25);
  // Pale lavender grey all over as her face, cooler and steel blue down her arms and back, clouded with dusty mauve.
  c=mix(vec3(.42,.55,.60),vec3(.53,.55,.66),g.g)*(.86+.28*h.r);c=mix(c,vec3(.56,.42,.56),smoothstep(.48,.70,h.b)*.45);vec3 k=inHead(own);float px=max(length(fwidth(k))*.6,.0002),pale=smoothstep(.56,.17,length(k));c=mix(c,vec3(.68,.70,.83)*(.95+.10*g.g),pale*.92);
  if(kind==5){vec3 q=inHead(vec3((eye.x-(${f(POOL.x)}))*${f(POOL.ax)}+(eye.z-(${f(POOL.z)}))*${f(POOL.az)},eye.y+${f(POOL.sunk)},(eye.z-(${f(POOL.z)}))*${f(POOL.ax)}-(eye.x-(${f(POOL.x)}))*${f(POOL.az)}));vec3 to=normalize(q-vec3(0.,-.004,.12));float seen=smoothstep(-.1,.45,to.z);if(k.z>.03)c=face_(c,k,vec3(clamp(to.x*.020,-.0085,.0085),clamp(to.y*.015,-.0030,.0035),0.)*seen,px,shine,flat_);}
  // Her scalp under the hair, fine at its edge; only on her head, not on the hand beside it.
  if(dot(k,k)<.055){float line=max(k.y-.108+4.6*k.x*k.x,min(.030-k.z,k.y+.10)),w=.5+.5*sin(k.x*(k.y>.05?700.:0.)+k.z*600.);c=mix(c,vec3(.060,.025,.150),smoothstep(-.004,.012,line+w*.006));}
  // Scales: fans like seashells of crinkled foil (the author's picture: art/mermaid-r3/6-scales.webp), in rows, each lying over the roots of the row behind it, its scalloped free edge toward the fin. p1: the place on the fan that lies on top, from its root; p0: on the one under it; both in rows. Fine ridges run out from the root and tilt the light; far away they fade out. Every fan has a color of its own, which turns with the angle it is seen at. Largest at her hips, smaller at her waist and toward the fin.
  if(tail>0.){float down=max(own.x-1.25,0.),tight=exp(-down*4.),qx=down*(22.+4.5*down)-2.*tight,ang=atan(own.z,own.y-mix(.30,.58,smoothstep(1.8,3.1,own.x)))*mix(3.7,1.5,smoothstep(1.7,3.2,own.x)),row=floor(qx),a1=ang+.5*mod(row+1.,2.),a0=ang+.5*mod(row,2.);
  vec2 p1=vec2(qx-row+1.,(fract(a1)-.5)*2.9),p0=vec2(qx-row,(fract(a0)-.5)*2.9);float d1=length(p1),pix=fwidth(qx),edge1=1.76-.055*abs(sin(p1.y/d1*17.))-d1,top=step(0.,edge1);
  vec2 l=mix(p0,p1,top),cell=vec2(row-top,floor(top>.5?a1:a0));float d=max(length(l),.05),ph=l.y/d*34.,key=hash(cell+3.),key2=hash(cell+11.),fine_=smoothstep(2.6,1.1,34.*pix/d),fade=smoothstep(.75,.25,pix),ridge=cos(ph)*fine_;
  vec3 AX=vec3(${f(POOL.ax)},0.,${f(POOL.az)}),T_=normalize(cross(AX,n)),nn=normalize(n+fade*(((key-.5)*.42+(l.x-1.1)*.30)*AX+((key2-.5)*.42+l.y*.16)*T_)+(sin(ph)*fine_*.80+(h.g-.5)*.5*fade)*(l.x*T_-l.y*AX)/d),H_=normalize(e+vec3(.45,.80,.30));float ndv=max(0.,dot(nn,e)),nh=max(0.,dot(nn,H_)),rim_=top*smoothstep(.17,.03,edge1)*fade,under=(1.-top)*smoothstep(-.30,.0,edge1)*fade;
  // film: how far round the rainbow the light has gone in the thin film over the scales. It runs on with the angle, over the whole tail (edge) and in every fan (ndv), so the colors slide along as you walk by.
  float film=ndv*.85+edge*.75+own.x*.22;vec3 s=foil_(key*.7+film+(g.b-.5)*.3);s=mix(s,foil_(key*.7+film*1.35+.18),.40-.36*ridge);s=mix(mix(s,s*s,.72),vec3(.92,.70,.86),.05);vec3 oil=.5+.5*cos(6.2832*(film*1.5+key*.35+vec3(.0,.36,.68)));
  s*=(1.-.60*under)*(.86+.26*ridge)*(1.+.30*rim_)*(.80+.50*max(0.,dot(nn,normalize(vec3(.45,.80,.30)))));
  float sp=nh*nh;sp*=sp;sp*=sp;float sheen=sp;sp*=sp;sp*=sp;float tw=pow(max(0.,sin(time*2.3+key*60.)),24.)*step(.6,key2)*smoothstep(.30,.0,length(l-vec2(1.45,0.)))*fade;
  glow_+=tail*open_*(1.-.7*under)*(mix(vec3(1.,.97,.93),oil*1.3,.45)*(sp*.46+rim_*.16*(.3+sheen))+oil*(sheen*.52+.36*edge*edge+.10)+vec3(.95,.93,1.)*tw*1.2);c=mix(c,s,tail);}
  // Scale patches on her forearms: the tail's ridged foil fans, coarser ridges so they show at this size, standing up off the skin with a shadow beside them, on the side that shows, whole ones only, fewer and fewer toward the patch's edge. The two lines run from elbow to wrist (LIMBS in scripts/room/mermaid.mjs). s: metres down the arm, a: how far round it.
  if(kind==0&&own.x<.52&&own.y>.70){const vec3 A0=vec3(.225,.856,-.500),A1=vec3(.045,.872,.130),B0=vec3(.395,.822,.470),B1=vec3(.290,.862,-.170);vec3 da=A1-A0,db=B1-B0;float ta=clamp(dot(own-A0,da)/dot(da,da),0.,1.),tb=clamp(dot(own-B0,db)/dot(db,db),0.,1.);vec3 qa=own-A0-da*ta,qb=own-B0-db*tb;bool one=dot(qa,qa)<dot(qb,qb);
   vec3 q=one?qa:qb,ax=normalize(one?da:db),up_=normalize(vec3(-.62,.78,0.)-ax*dot(vec3(-.62,.78,0.),ax)),sd=cross(ax,up_);float t=one?ta:tb,a=atan(dot(q,sd),dot(q,up_)),qx=t*38.,row=floor(qx),a1=a*.95+.5*mod(row+1.,2.),a0=a*.95+.5*mod(row,2.),far_=(one?.45:.40),pix=px*72.;
   if(dot(q,q)<.0072){vec2 p1=vec2(qx-row+1.,(fract(a1)-.5)*2.9),p0=vec2(qx-row,(fract(a0)-.5)*2.9),c1=vec2(row-1.,floor(a1)),c0=vec2(row,floor(a0));float side_=one?0.:40.;
    #define KEPT(c_,o_) step(length(vec2(((c_).x/38.-far_)/.34,((c_).y+.5-o_)/.95/1.25))+(hash((c_)+side_+5.)-.5)*.55,.86)
    float o1=.5*mod(row+1.,2.),o0=.5*mod(row,2.),e1=shell_(p1),e0=shell_(p0),h1=KEPT(c1,o1),h0=KEPT(c0,o0),k1=step(0.,e1)*h1,over_=(1.-k1)*h1;vec2 cn=c0+vec2(0.,p0.y<0.?-1.:1.);
    // Between two neighbors under a third there is no gap: there they meet, as on the tail.
    float k0=h0*max(step(0.,e0),over_*KEPT(cn,o0)),on=max(k1,k0);
    if(on>.0){vec2 l=mix(p0,p1,k1),cell=mix(c0,c1,k1)+side_;float d=max(length(l),.05),key=hash(cell+3.),key2=hash(cell+11.),fade=smoothstep(.9,.3,pix),ph=l.y/d*18.,fine_=smoothstep(3.4,1.5,18.*pix/d)*smoothstep(.15,.6,d),ridge=cos(ph)*fine_,lip=mix(e0,e1,k1),rim_=smoothstep(.24,.05,lip)*fade,under=over_*smoothstep(-.50,.0,e1)*fade;
     vec4 cr=textureLod(lawnS,vec2(t*3.1,a*.21)+key,0.);vec3 nn=normalize(n+fade*(((key-.5)*.50+(l.x-1.)*.42)*ax+((key2-.5)*.50+l.y*.24)*sd)+(sin(ph)*fine_*1.05+(cr.g-.5)*1.1*fade)*(l.x*sd-l.y*ax)/d+(cr.r-.5)*.9*fade*ax),H_=normalize(e+KEY);
     float ndv=max(0.,dot(nn,e)),nh=max(0.,dot(nn,H_)),sp=nh*nh;sp*=sp;sp*=sp;float sheen=sp;sp*=sp;sp*=sp;float film=mix(max(0.,dot(normalize(n+fade*((key-.5)*.50*ax+(key2-.5)*.50*sd)),e)),ndv,.18)*.85+edge*.75+t*.6;
     vec3 f_=foil_(key*.7+film+(g.b-.5)*.3);f_=mix(f_,foil_(key*.7+film*1.35+.18),.30-.26*ridge);f_=mix(f_,f_*f_*1.12,.85);vec3 oil=.5+.5*cos(6.2832*(film*1.5+key*.35+vec3(.0,.36,.68)));
     f_*=(1.-.62*under)*(.92+.34*ridge)*(.84+.40*cr.b)*(1.+.30*rim_)*(.70+.55*max(0.,dot(nn,KEY)))*(1.-.55*smoothstep(.09,.0,lip)*fade);glow_+=open_*(1.-.8*under)*(mix(vec3(1.,.97,.93),oil*1.3,.45)*(sp*.50+rim_*.14*(.3+sheen))+oil*(sheen*.30+.28*edge*edge+.04));c=f_;tail=1.;}
    else{c*=1.-.62*max(over_*smoothstep(-.40,.0,e1),h0*smoothstep(-.40,.0,e0));glow_+=dew_(vec2(t*.65,a*.045),px)*open_*vec3(.75,.85,.95)*.5;}}}
  if(kind==0)shine=.09+.25*tail;else shine=.05+shine;float skin_=1.-tail;lamp=mix(lamp*1.22,soft_(n,open_),max(pale,skin_));
  // The room's blue light would swallow the rose, peach and butter of the scales: on them it is nearly white, and never too much.
  {float w_=dot(lamp,vec3(.34));lamp=mix(lamp,vec3(1.06,.98,1.)*w_/(1.+.28*w_*w_),tail*.78);}
  if(skin_>0.){// On her arms and back: pink from the pool under them, a rim of cyan from the water, and over it all a sheen like the inside of a shell.
  float arm=skin_*(1.-pale),k_=edge*edge;lamp=mix(lamp,lamp*lamp*vec3(.70,.74,.80)+vec3(.05,.05,.12),arm)+arm*vec3(.80,.05,.46)*pow(max(0.,.62-n.y*.62),2.)*.80;glow_+=arm*(k_*open_*mix(vec3(.10,.52,.62),vec3(.62,.16,.60),.5+.5*sin(n.x*2.6+n.y*4.2+g.r*3.))*.42+vec3(.80,.86,1.)*(.08*pow(max(0.,dot(n,normalize(e+KEY))),12.)+.26*pow(max(0.,dot(n,normalize(e+KEY))),70.))*open_);if(pale>.0){float lie_=dot(n,normalize(e+KEY));c+=pale*open_*flat_*(vec3(.80,.86,1.)*(.13*pow(max(0.,lie_),14.)+.30*pow(max(0.,lie_),90.))+(kind==5?dew_(k.xy,px)*smoothstep(.02,.06,k.z)*(1.-shine*2.)*vec3(.75,.85,.95)*.55:vec3(0)));}
  // Slick, dewy skin: a wide satin light where the lamp beside her falls, and over it a film of water that throws the room back: small wet lights that break up, a bright strip from above, pink from the pool below, all stronger toward the edge. Her own color is a little deeper under it, as wet skin is, or the lights would not show. All of it is light that falls on her: her shadows stay dark.
  {vec3 w_=normalize(n+vec3(h.r-.5,g.g-.5,h.b-.5)*.16),R_=reflect(-e,w_);float only=skin_*mix(1.,flat_,pale)*open_,s_=max(0.,dot(w_,normalize(e+KEY))),lit=smoothstep(-.25,.75,dot(n,KEY)),s2=s_*s_,s4=s2*s2,s8=s4*s4,s16=s8*s8,s64=s16*s16;s64*=s64;c*=1.-.15*skin_*flat_;
  float fr=.10+.90*k_*edge,strip=smoothstep(.50,.66,R_.y)*smoothstep(.98,.80,R_.y),two=pow(max(0.,dot(w_,normalize(e+FILL))),40.);
  glow_+=only*(vec3(1.,.74,.84)*s4*.19*lit+vec3(1.,.94,.97)*(s16*.26+s64*.75)+vec3(.45,.85,1.)*two*.30+fr*(vec3(.92,.90,1.)*strip*.85+vec3(1.,.22,.62)*smoothstep(.1,-.6,R_.y)*.55)+mix(vec3(1.,.56,.74),vec3(.66,.70,1.),.5+.5*n.y)*k_*(.12+.32*lit));}}open_=mix(open_,1.,max(pale,skin_*.8));
  if(is.y>.0)c=mix(c,vec3(.11,.125,.12),smoothstep(.35,.65,is.y));}
 else if(kind==4){c=mix(vec3(.25,.20,.22),vec3(.50,.42,.41),g.g*.6+h.g*.5);c*=.8+.4*h.b;c=mix(c,vec3(.05,.03,.06),smoothstep(.35,.65,is.y));c=mix(c,vec3(.10,.42,.50),.55*smoothstep(.30,.0,at.y-(${f(WATER)})));shine=.12;}
 else if(kind==7){// Her long wet hair. A lock is sixteen fine hairs side by side: they lie close at her head, part further down, and end one by one, those at the lock's edges first, so no lock has a hard edge or a blunt end. A hair is never thinner than a point of the picture, and gaps too fine to draw are closed, so it never breaks into dots; from afar five broad hairs stand for the sixteen. nor: the way the hairs run.
  vec3 t=normalize(nor);float s=lock.x,key=lock.y,kid=floor(key*255.+.5),u=is.y,rim_=abs(u*2.-1.),rim3=rim_*rim_*rim_,x=u*16.+key*57.+(.2+1.2*s)*sin(u*5.+s*6.+key*40.),id=floor(x),fr=fract(x)-.5,w=fwidth(u)*16.,one=hash(vec2(id,kid)),two=hash(vec2(id+9.,kid)),far_=smoothstep(.75,1.25,w);
  float parted=smoothstep(.25,.80,s),tuft=.5+.5*sin(u*19.+key*40.+s*4.),half_=.5*mix(1.,.50+.40*two,parted)*smoothstep(0.,.22,mix(.62,1.05,one)-.30*rim3-s),x5=u*5.+key*31.+(.2+.5*s)*sin(u*4.+s*6.+key*40.),h5=.5*mix(1.,.62+.36*hash(vec2(floor(x5),kid+5.)),parted)*smoothstep(0.,.22,mix(.70,1.05,hash(vec2(floor(x5),kid+7.)))-.30*rim3-s);
  // (A loose single hair, key 1, is all there.)
  if(kid<254.5&&(w<1.?half_<.02||abs(fr)>mix(max(half_,w*.5),.51,smoothstep(.18,.42,w)*(1.-.7*rim3)):h5<.02||abs(fract(x5)-.5)>max(h5,w*.156)))discard;
  if(kid>254.5){fr=u-.5;far_=0.;}float top_=1.-4.*fr*fr*(1.-far_);vec3 L=KEY;float tl=dot(t,L),dif=sqrt(max(0.,1.-tl*tl)),shift=(mix(one,.5,far_)-.5)*.22+(tuft-.5)*.22;
  // Each hair is round, and so is each tuft of them. N: the way that looks here.
  vec3 X=dFdx(at),Y=dFdy(at),G=normalize(cross(X,Y));G*=sign(dot(G,e));G=normalize(G+1.4*normalize(e-t*dot(e,t)));vec3 B=cross(t,G);B*=sign(dot(X,B)*dFdx(u)+dot(Y,B)*dFdy(u));float r=clamp(fr*1.5*(1.-far_)+(tuft-.5)*.9,-.94,.94);vec3 N=normalize(G*sqrt(1.-r*r)+B*r);
  // Deep violet at her head and in the layers below; purple along it; orchid toward the tips. Through it run light blue locks and tufts, some of their hairs paler.
  float lit=clamp(dot(N,L)*.62+.38,0.,1.),lay_=smoothstep(.45,1.,open_),blue=smoothstep(.03,.14,s)*max(step(.80,hash(vec2(kid,5.))),step(.80,hash(vec2(floor(x*.25),kid+3.))));lit*=lit*(3.-2.*lit);
  c=mix(vec3(.24,.09,.52),vec3(.55,.25,.95),smoothstep(.0,.20,s+(two-.5)*.18));c=mix(c,vec3(.74,.29,.78),smoothstep(.35,1.,s+(one-.5)*.35)*.80);c=mix(c,mix(vec3(.38,.68,.97),vec3(.74,.91,1.),one*one)*1.5,blue*.96);c*=(.45+.55*top_)*mix(mix(.45,1.15,two),.8,far_);
  c*=mix(vec3(.34,.30,.56),vec3(1.42,1.34,1.55),lit)*(.55+.45*dif)*mix(.60,1.,tuft)*mix(.50,1.,lay_);
  c+=blue*(.35+.65*top_)*vec3(.09,.19,.30)*mix(.3,1.,lay_);c+=(vec3(.30,.06,.34)*max(0.,-N.y+.15)*.36+vec3(.05,.24,.38)*pow(max(0.,dot(N,FILL)),2.)*.40)*mix(.25,1.,lay_)*(.4+.6*top_);
  vec3 h1=normalize(e+L),h2=normalize(e+FILL);float a=dot(t,h1)+shift,b=dot(t,h1)+shift+.16,d=dot(t,h2)-shift;a=pow(max(0.,1.-a*a),190.);b=pow(max(0.,1.-b*b),38.);d=pow(max(0.,1.-d*d),70.);
  c+=lay_*(.35+.65*top_)*(.12+1.15*lit)*(vec3(.84,.92,1.)*a*(.25+.75*one)*.85+mix(vec3(.74,.29,.78),vec3(.50,.80,1.),blue)*b*.34+vec3(.42,.73,.96)*d*.30*two);flat_=0.;}
 else if(kind==2){// Violet into orchid, with dark and mint rays; its trailing edge and tips pale gold, so it stands off from the pink pool. is.y: how near that edge.
  vec2 q=vec2(own.x-${f(LONG-.08)},abs(own.z));float fan=atan(q.y,q.x),reach_=length(q),ray=abs(fract(fan*13.+(g.r-.5)*.5)-.5);c=mix(vec3(.28,.15,.74),vec3(.62,.21,.68),smoothstep(.05,.70,reach_));c=mix(c,vec3(.17,.07,.42),smoothstep(.16,.04,ray)*.65*smoothstep(.12,.4,reach_));c=mix(c,vec3(.52,.80,.74),smoothstep(.40,.48,ray)*.32);c=mix(c,vec3(.36,.46,.88),smoothstep(.45,.0,reach_)*.6);c=mix(c,ir(edge*1.3+reach_*.6),.30*edge);c=mix(c,vec3(.96,.84,.67),smoothstep(.50,1.,is.y)*.60);c*=.86;glow_=vec3(.09,.04,.20)*(.6+.4*c.b)+vec3(.12,.10,.06)*smoothstep(.6,1.,is.y);shine=.8;}
 else{float rib=smoothstep(.25,.9,is.y),outer=lock.x;c=mix(vec3(.08,.11,.30),vec3(.24,.38,.74),outer+(g.g-.5)*.6);c=mix(c,vec3(.66,.60,.86),smoothstep(.72,1.,outer)*.60);c=mix(c,vec3(.52,.76,.68),rib*.75);shine=.35+.3*rib;}
 c*=mix(vec3(1.05),lamp*(kind==0||kind==5?1.:1.22)*mix(.16,1.,smoothstep(.10,.85,open_)),flat_);
 // The lit water beside her, and the wet shine; the fin glows by itself, as drawn.
 c+=glow_;
 c+=vec3(.30,.62,.58)*edge*edge*edge*.45*open_*(kind==4?.35:kind==7?.0:kind==5?.35:1.)+vec3(.85,.95,1.)*shine*pow(max(0.,dot(n,normalize(e+vec3(.45,.9,.30)))),38.);
 if(HERS&&own.x<${f(LONG-.2)}&&own.y<.62&&kind==0){float deep=clamp((.60-own.y)*1.9,0.,.38);c=mix(c,vec3(.70,.95,.90),deep);}
 if(kind==4)c=mix(c,BLACK,mist_(at)*.85);c=mix(c,gloom(away),away);o=vec4(grain(c,kind==5?.035:.05),1);}`];
// The silk: smooth and heavy, in wide soft folds; the light lies on it in long bright lines, as on satin, and its colors are those of the inside of a shell: they change with the way you look at it. is: how high up a fold, how far from the hem; lock.x: how freely it floats.
const CLOTH=`in vec3 at,nor,own;in vec2 is,lock;out vec4 o;const vec3 AX=vec3(${f(POOL.ax)},0.,${f(POOL.az)});${MIST}${LAMPS}void main(){${THROUGH}float far=length(at-eye);vec3 e=(eye-at)/far,n=normalize(nor);vec4 g=textureLod(lawnS,vec2(own.x*.21+own.z*.05,own.z*.07-own.y*.07)+time*.003,2.+log2(1.+far*.3));
 n=normalize(n+vec3(g.r-.5,0.,g.b-.5)*.12);if(dot(n,e)<0.)n=-n;float edge=1.-dot(n,e),fold=is.x;
 // Its threads run along the pool, across the folds.
 vec3 T=normalize(AX-n*dot(n,AX)),h1=normalize(e+normalize(vec3(.40,.80,.42))),h2=normalize(e+normalize(vec3(-.55,.60,-.35)));float t1=dot(T,h1),t2=dot(T,h2),a=1.-t1*t1,b=1.-t2*t2,wide=a*a;wide*=wide;a=pow(a,60.)*smoothstep(-.1,.5,dot(n,h1));b=pow(b,36.)*smoothstep(-.1,.5,dot(n,h2));
 vec3 hue=.5+.5*cos(6.2832*(edge*1.25+fold*.30+g.g*.8+dot(n,vec3(.37,.11,.29))+vec3(.0,.33,.67)));
 vec3 c=mix(vec3(.36,.26,.84),vec3(.84,.36,.84),smoothstep(.36,.64,g.g+(fold-.5)*.3));c=mix(c,hue*vec3(.92,.84,1.)+vec3(.08,.10,.24),.40+.30*edge);float lies=smoothstep(.05,.16,lock.x);c*=mix(mix(.50,.42,lies),mix(1.12,1.35,lies),smoothstep(.0,mix(.9,.62,lies),fold))*lamps(n,at)*mix(1.35,1.45,lies);
 vec3 glint=vec3(.95,.95,1.)*a*.9+mix(vec3(.55,.85,1.),hue,.5)*b*.7+(hue*.7+.3)*wide*.17;glint*=1.-lies*(.66-.36*fold);c+=glint;float hem=smoothstep(.10,.03,is.y);c+=vec3(.50,.45,.90)*hem*.3;
 float solid=clamp(.58+.30*edge*edge+dot(glint,vec3(.33))*.7-.14*lock.x+.27*lies,0.,.96)*smoothstep(0.,.03,is.y);if(solid<.02)discard;c=mix(c,gloom(away),away);o=vec4(grain(c,.04),solid);}`;
// (The pool, its water, its plastic, the silk and she herself lie further from the walls than the black mist ever reaches, so none of them looks for it.)
// The water in the pool. sheet 0: its lit inside, walls and floor; 1: its surface, seen through. q: along and across.
const COLORS=`vec3 brew(vec2 q,float side,out float lines){vec2 g=q-vec2(${f(POOL.long/2)},0.);float l=length(g),turn=1.3*exp(-l*l*.30)*sin(time*.05+.7)+.5*sin(time*.031);vec2 w=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*g;float t=time*.0045,wide=.0012+.004*length(eye.xz-vec2(${f(POOL.x)},${f(POOL.z)}))*.25;
 vec4 a=textureLod(lawnS,w*.10+vec2(t,-t),2.),b=textureLod(lawnS,w*vec2(.09,.24)+(a.rg-.5)*.25-vec2(t*1.3,t*.4)+.4,1.5),d=textureLod(lawnS,w*.21+(b.gr-.5)*.22+t+.17,1.5);
 vec3 c=mix(vec3(.50,.88,.84),vec3(.90,1.,.95),smoothstep(.36,.60,a.r*.5+b.g*.5));c=mix(c,vec3(.98,.80,.93),smoothstep(.56,.70,d.g)*.5);
 // Blue and violet along its edges, and oil colors toward the far end.
 float rim_=smoothstep(.62,.04,side+(b.r-.5)*.5);c=mix(c,mix(vec3(.10,.34,.98),vec3(.46,.22,.98),smoothstep(.40,.60,d.r)),rim_*.78);
 float oil=smoothstep(${f(POOL.long*.48)},${f(POOL.long*.855)},q.x+(a.g-.5)*2.4);vec3 film=.5+.5*cos(6.2832*(b.r*2.6+d.g*1.2+vec3(.0,.36,.68)));film=mix(film,film*film,.5)*vec3(1.05,.85,1.15)+vec3(.02,.05,.22);c=mix(c,film,oil*.72);
 float n=textureLod(lawnS,w*.17+(b.rg-.5)*.22-t*1.4,1.).r,m=textureLod(lawnS,w.yx*.14+(d.gb-.5)*.25+t,1.).g;lines=max(smoothstep(.030+wide,.004,abs(n-.5)),.8*smoothstep(.026+wide,.004,abs(m-.52)));return mix(c,vec3(1.,1.,.98),lines*.42);}`;
const EDGE=`float side_(vec2 q){return -(${SIDES.map(([a,b,c])=>`dot(q,vec2(${f(a)},${f(b)}))-${f(c)}`).reduce((s,t)=>`max(${s},${t})`)});}`;
const BREW=[`layout(location=0) in vec4 v;${VIEW}out vec3 at;out vec3 q;out float top;${OUT}void main(){q=v.xyz;top=v.w;at=out_(v.xyz);vec3 r=at-eye;${PLACE}}`,
`in vec3 at,q;in float top;out vec4 o;${MIST}${COLORS}${EDGE}void main(){${THROUGH}float lines,far=length(at-eye);vec3 e=(eye-at)/far;
 if(top<.5){vec3 c=brew(q.xz+vec2(q.y*.6),.7,lines);c*=mix(vec3(.42,.60,.78),vec3(1.05),smoothstep(-.15,.60,q.y));c=mix(c,gloom(away),away);o=vec4(grain(c,.05),1);return;}
 float side=side_(q.xz)-.30;vec4 u=textureLod(lawnS,(q.xz-time*vec2(${f(STIR[0])},${f(STIR[1])}))*.34,1.5),w=textureLod(lawnS,q.zx*.80-time*vec2(.038,.060),1.5);vec3 m=normalize(vec3((u.r-u.b)*.38+(w.r-w.g)*.32,1.,(u.g-u.b)*.38+(w.b-w.g)*.32)),c=brew(q.xz+m.xz*.70,side,lines);float seen=1.-max(0.,dot(m,e));seen*=seen;
 vec3 v=reflect(-e,m);vec4 k_=textureLod(lawnS,v.xz/(abs(v.y)+.45)*.18,1.5);c=mix(c*(.86-.22*seen),mix(vec3(.16,.14,.62),vec3(.98,.86,1.),smoothstep(.50,.68,k_.r)),.14+seen*.58);float s1=max(0.,dot(m,normalize(e+vec3(.5,.9,.3))));s1*=s1;s1*=s1;s1*=s1;c+=vec3(1.)*(pow(s1,25.)*1.1+smoothstep(.58,.70,(u.g+w.r)*.5)*s1*s1*1.3);c=mix(c,vec3(1.,.55,.85),smoothstep(.10,.0,side)*.6);
 float solid=clamp(.52+.30*lines+.35*seen+.25*smoothstep(.5,.05,side)+.18*smoothstep(3.,4.2,q.x),0.,.95);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),solid);}`];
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
 c=mix(c,gloom(away),away);o=vec4(grain(c,.05),clamp(a,0.,.97));}`];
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
 bool drip=i>${f(N*.78)};vec3 go=drip?vec3(.2*(b-.5),.1,.2*(d-.5)):vec3(-.55+1.7*b,2.3+2.9*c*c+.7*d,(d-.5)*2.4+(a-.5)*.8),from=drip?vec3(${f(LONG+.2)}-.25*b,1.55-.5*c,(d-.5)*1.05):vec3(${f(LONG+.25)}+.12*b,${f(WATER+POOL.sunk)},(d-.5)*1.0);if(drip)late=ago-.30-1.5*a;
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
 const ring=(inset,soft,cuts=1)=>{const n=6,sides=CORNERS.map((p,i)=>{const q=CORNERS[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[1]-p[1])/l,-(q[0]-p[0])/l];}),sign=Math.sign(sides[0][0]*(CORNERS[0][0]-POOL.long/2)+sides[0][1]*CORNERS[0][1]);sides.forEach(s=>{s[0]*=sign;s[1]*=sign;});const out=[];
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
 const none=gl.createVertexArray(),MIDDLE=fromPool(POOL.long/2,0),HIGH=.8,HAIR_=fromPool(.3,0);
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
   if(body){gl.bindVertexArray(body.a);const l=near(MIDDLE[0],HIGH,MIDDLE[1],125),hair=near(HAIR_[0],HIGH,HAIR_[1],190);let was=-1;for(const {kind,h,lists} of body.parts){if(kind===6||(h?!inView(h.x,.25,h.z,.7):!pool))continue;if(kind!==was){set(her[kind]);if(kind!==4)gl.uniform3f(her[kind].u.bends,...now.bend);was=kind;}if(h)gl.uniform4f(her[4].u.wrist,h.x,h.z,Math.cos(h.yaw)*h.size,Math.sin(h.yaw)*h.size);const [from,n]=lists[h?near(h.x,.3,h.z,190):kind===7?hair:l];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from);}}
   if(pool){set(brew);gl.bindVertexArray(soup.a);gl.drawArrays(gl.TRIANGLES,0,soup.inner);}
   if(eye[0]<-IN+1){set(green);gl.bindVertexArray(plants.a);gl.drawArrays(gl.TRIANGLES,0,plants.n);}},
  // What is seen through, back to front; blending is on.
  clear({set,inView,now,eye,tall}){if(!seen(inView))return;const wrap=k=>{if(!body)return;set(cloth);gl.uniform3f(cloth.u.bends,0,0,0);gl.bindVertexArray(body.a);const [from,n]=body.parts[k].lists[tall/Math.max(.5,Math.hypot(eye[0]-MIDDLE[0],eye[1]-HIGH,eye[2]-MIDDLE[1]))>125?0:1];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from);};set(brew);gl.bindVertexArray(soup.a);gl.drawArrays(gl.TRIANGLES,soup.inner,soup.top);wrap(names.indexOf('cloth'));
   set(plastic);gl.bindVertexArray(skins);gl.enable(gl.CULL_FACE);const n=tubes.length/9;gl.depthMask(false);gl.cullFace(gl.FRONT);gl.uniform1f(plastic.u.inside,1);gl.drawArrays(gl.TRIANGLES,0,n);gl.cullFace(gl.BACK);gl.depthMask(true);
   // Only the nearest front of the plastic shows: first how far off it is, then its color.
   gl.colorMask(false,false,false,false);gl.uniform1f(plastic.u.inside,0);gl.drawArrays(gl.TRIANGLES,0,n);gl.colorMask(true,true,true,true);gl.drawArrays(gl.TRIANGLES,0,n);gl.disable(gl.CULL_FACE);wrap(names.indexOf('hem'));
   if(now.flicked>=0&&now.flicked<2.4){gl.depthMask(false);set(drops);gl.uniform1f(drops.u.ago,now.flicked);gl.bindVertexArray(none);gl.drawArraysInstanced(gl.TRIANGLES,0,6,N);gl.depthMask(true);}}};}
