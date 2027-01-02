// The first room off the endless one: a doorway in the right-hand wall, a hall, and the bounce house behind a hole in the floor.
// Everything follows the author's picture: glitched teal and purple walls, a purple floor under a net of neon, a flat teal ceiling.
import {HALF,TALL,DOOR} from './shaders.js';
import {UNDER,isBelow,clearBelow} from './below.js';
import {isBounce,clearBounce} from './bounce.js';
import {clearDj} from './dj-rig.js';
import {clearDarren} from './darren-rig.js';
import {clearBung} from './bung-rig.js';
import {clearCouch,COUCH} from './couch-rig.js';
import {clearPlush} from './plush-rig.js';
import {SOAPZONES,clearSoap} from './bubble.js';
import {GLOSS} from './floor.js';
import {createKinds,joined} from './kinds.js';
import {createBake,UNITS} from './bake.js';
import {BATHZONES,clearBath} from './bath-way.js';
import {BEDZONES,clearBed} from './bed-way.js';
import {CROSSZONES,clearCross} from './cross-way.js';
import {STARZONES,isStar,clearStar} from './star-way.js';
import {WASHZONES,isWash,clearWash} from './car-wash-way.js';
import {MERZONES,clearMermaid,isMermaid} from './mermaid-way.js';
import {createBunny,clearBunny,BUNNYAT,BUNNYSHADE} from './bunny.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=DOOR.z,IN=HALF+DOOR.deep;
// Metres. The hall and the room run away from the doorway along x, with the doorway's middle as their middle.
export const HALL={x0:IN,x1:IN+12,half:1.7,h:3.7},ROOM={x0:IN+12,x1:IN+27,half:4,h:6.6},HOLE={x:25.2,a:.85,b:1.25,deep:2.6},CASTLE={x:30.4,hx:2.1,hz:2.6};
// Where you can stand: boxes that overlap where one leads into the next (x from, to, z from, to). Then what is in the way.
const ZONES=[[-HALF+.7,HALF-.7,.8,Infinity],[HALF-.8,IN+.4,Z-DOOR.half+.3,Z+DOOR.half-.3],[IN+.35,HALL.x1+.45,Z-HALL.half+.35,Z+HALL.half-.35],[ROOM.x0+.35,ROOM.x1-.35,Z-ROOM.half+.35,Z+ROOM.half-.35],UNDER,...SOAPZONES,...BATHZONES,...BEDZONES,...CROSSZONES,...MERZONES,...STARZONES,...WASHZONES];
export const BOX={x:CASTLE.x,z:Z,bx:CASTLE.hx+.3,bz:CASTLE.hz+.3},PIT={x:HOLE.x,z:Z,a:HOLE.a+.2,b:HOLE.b+.2},GATE={x:CASTLE.x-1.5,z:Z};
// The nearest place to x, z where you can stand.
export function within(x,z){let best=null,least=Infinity;for(const [a,b,c,d] of ZONES){const X=Math.max(a,Math.min(b,x)),Y=Math.max(c,Math.min(d,z)),far=(X-x)**2+(Y-z)**2;if(far<least){least=far;best=[X,Y];}}return best;}
// Is there room for the camera here? A hand's width from every wall, over the grass, and outside the bounce house.
export function open(x,y,z){const m=.2,w=Math.abs(z-Z);if(isBounce(x))return clearBounce(x,y,z);if(isBelow(x))return clearBelow(x,y,z);if(x<-HALF-.01)return isWash(x,z)?clearWash(x,y,z):isStar(x,z)?clearStar(x,y,z):isMermaid(x,z)?clearMermaid(x,y,z):clearSoap(x,y,z);if(y<.22||!clearDj(x,y,z)||!clearCouch(x,y,z)||!clearPlush(x,y,z)||!clearDarren(x,y,z)||!clearBung(x,y,z))return false;
 return clearBath(x,y,z)||clearBed(x,y,z)||clearCross(x,y,z)||clearMermaid(x,y,z)||clearStar(x,y,z)||clearWash(x,y,z)||Math.abs(x)<HALF-m&&z>m&&y<TALL-m&&y>.5||x<-HALF+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x>HALF-m-.05&&x<IN+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x>HALL.x0+m&&x<HALL.x1+m+.05&&w<HALL.half-m&&y<HALL.h-m||x>ROOM.x0+m&&x<ROOM.x1-m&&w<ROOM.half-m&&y<ROOM.h-m&&!(Math.abs(x-CASTLE.x)<CASTLE.hx+.3&&w<CASTLE.hz+.3&&y<4.8)&&clearBunny(x,y,z);}
// The room's floor is blown up too: it sinks a little under your feet (poke: where, how deep) and swells around them, but never at the walls.
const VERTEX=`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 poke;out vec3 at,nor;out vec2 q;flat out int kind;
void main(){at=v;nor=n;q=a.yz;kind=int(a.x+.5);vec3 p=v;if(v.y>-.001&&(kind==1||kind==4)&&v.x>${f(ROOM.x0+.01)}){float d=length(v.xz-poke.xy);p.y+=poke.z*(.3*exp(-(d-1.25)*(d-1.25)*4.)-exp(-d*d*1.7))*smoothstep(0.,.6,min(min(v.x-${f(ROOM.x0)},${f(ROOM.x1)}-v.x),${f(ROOM.half)}-abs(v.z-${f(Z)})));}vec3 r=p-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`;
// Seen from the endless room, only what shows through the doorway counts, and it sinks into the same distance.
const THROUGH=`float away=0.;if(eye.x<${f(HALF)}){vec3 g=eye+(at-eye)*(${f(HALF)}-eye.x)/(at.x-eye.x);if(at.x>${f(HALF+.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}))discard;away=fogged(length(g-eye));}`;
// The strip of lamp colors: metres along it (from, how many), how many rows, the first tube across the floor, and the most a color reaches.
const ALONG=[HALF,ROOM.x1-HALF+.5],FIRST=Math.floor(IN-ROOM.x0)-1,ACROSS=ROOM.x1-ROOM.x0-FIRST+2,ROWS=7+ACROSS+9,BRIGHT=1.25;
const BEAT='float beat(float along){return .86+.14*sin(along*1.3-time*1.9)+.1*sin(along*.37+time*.8);}';
const LAMPS=`vec3 neon(vec4 n){vec3 c=mix(vec3(1,.03,.93),vec3(.03,.85,.97),smoothstep(.46,.54,n.r));c=mix(c,vec3(.2,.3,.96),smoothstep(.62,.7,n.a));return mix(c,vec3(.97,.9,.96),smoothstep(.6,.67,n.g));}${BEAT}`,
 LIT=`float x=uv.x*${f(ALONG[1])},r=floor(gl_FragCoord.y);vec3 c;
 if(r<7.){float row=r+1.,along=x+${f(ALONG[0])};c=neon(textureLod(lawnS,vec2(along*.031+row*.27,row*.19+.33),0.))*beat(along+row*5.);}
 else if(r<${f(7+ACROSS)}){float k=r-${f(7-FIRST)},z=x-4.;c=neon(textureLod(lawnS,vec2(z*.055+k*.137,k*.291+.13),0.))*beat(z*1.4+k*2.);}
 else{float m=r-${f(ROWS-5)},X=x+${f(FIRST)};c=neon(textureLod(lawnS,vec2(X*.055+m*.173+.4,m*.317+.57),0.))*beat(X*1.4+m*2.);}
 o=vec4(c/${f(BRIGHT)},1);`;
// The colors that run through the tubes, from the picture LAMPS makes of them every frame: first the seven along the walls, then the floor's, across and lengthwise.
const TUBES=`uniform sampler2D lampS;
vec3 lamp(float along,float row){return textureLod(lampS,vec2((along-${f(ALONG[0])})/${f(ALONG[1])},(row-.5)/${f(ROWS)}),0.).rgb*${f(BRIGHT)};}
vec3 across(float z,float k){return textureLod(lampS,vec2((z+4.)/${f(ALONG[1])},(k+${f(7.5-FIRST)})/${f(ROWS)}),0.).rgb*${f(BRIGHT)};}
vec3 lengthwise(float x,float m){return textureLod(lampS,vec2((x-${f(FIRST)})/${f(ALONG[1])},(m+${f(ROWS-4.5)})/${f(ROWS)}),0.).rgb*${f(BRIGHT)};}`;
const SHELL=[VERTEX,`in vec3 at,nor;in vec2 q;flat in int kind;out vec4 o;uniform vec4 poke,feet;uniform vec2 lifts;uniform vec3 R,D;uniform sampler2D sideT,glitchS;${GLOSS}
// A neon tube at distance d: white-hot inside, its color around it, and a wide soft light on whatever is near. beat runs slowly along it.
${BEAT}
vec3 tube(vec3 c,vec3 k,float d,float w){d=max(d,0.);float aa=fwidth(d)+1e-4;c+=k*.6*exp(-d*10.)+mix(k,vec3(.55,.2,.95),.8)*.46*exp(-d*1.6);return mix(c,k*.45+.62,(1.-smoothstep(w*.6,w+aa*1.3,d))*min(1.,w*2.5/aa));}
${TUBES}
${BUNNYSHADE}
float wire(float d,float aa){float e=max(aa,.02);return (1.-smoothstep(e*.55,e*1.45,d))*min(1.,.03/aa);}
void main(){${THROUGH}
 float s=clamp((at.x-${f(IN)})/27.,0.,1.),far=length(at-eye),y=at.y;bool hall=at.x+nor.x*.01<${f(HALL.x1)};float H=hall?${f(HALL.h)}:${f(ROOM.h)},W=hall?${f(HALL.half)}:${f(ROOM.half)},side=at.z-${f(Z)};vec3 c;
 if(kind==0){float h=y/H;bool end=abs(nor.x)>.5;vec2 t=end?vec2(at.z/16.+.31,y/6.6):vec2(at.x/16.+(nor.z>0.?.07:.52),y/6.6);vec4 g=texture(glitchS,t),m=textureLod(lawnS,vec2(end?at.z:at.x,y*1.4)/46.+(nor.z>0.?.2:.6),1.);
  vec3 left=mix(mix(vec3(.24,.14,.31),vec3(.1,.37,.27),smoothstep(.55,1.05,h+(m.r-.5)*.8)),mix(vec3(.24,.2,.5),vec3(.16,.3,.45),smoothstep(.1,.6,h)),smoothstep(.15,.95,s+(m.a-.5)*.7)),
   right=mix(mix(vec3(.13,.36,.36),vec3(.0,.39,.47),smoothstep(.05,.5,h)),mix(vec3(.14,.27,.52),vec3(.03,.4,.5),smoothstep(.15,.7,h)),smoothstep(.2,1.,s+(m.a-.5)*.6));
  c=end?mix(left,right,smoothstep(-W,W,side+(m.r-.5)*3.)):nor.z>0.?left:right;
  // The noise gathers towards the far end of each stretch, as in the picture.
  float deep=hall?smoothstep(${f(HALL.x0-2)},${f(HALL.x1)},at.x):smoothstep(${f(ROOM.x0-3)},${f(ROOM.x1-3)},at.x);c=mix(c,g.rgb,min(1.,g.a*(end?1.45:mix(.55,1.15,deep))));
  vec3 e=vec3(W-abs(side),H-y,end?9.:min(abs(at.x-(hall?${f(HALL.x0)}:${f(ROOM.x0)})),hall?9.:${f(ROOM.x1)}-at.x));if(end)e.x=W-abs(side);else e.x=9.;c*=1.-.2*exp(-e.x*2.2)-.22*exp(-e.z*2.2);
  c*=.6;float go=end?at.z:at.x,row=end?3.:nor.z>0.?1.:2.;c=tube(c,lamp(go,row),y,.028);c=tube(c,lamp(go,row+4.),H-y,.028);
  if(nor.x>.5){vec2 o=hall?vec2(${f(DOOR.half)},${f(DOOR.h)}):vec2(${f(HALL.half)},${f(HALL.h)}),g=vec2(abs(side)-o.x,y-o.y);c=tube(c,hall?vec3(1,.05,.9):vec3(.05,.85,1),max(g.x,g.y),.03);}
  if(!hall)c=tube(c,vec3(.62,.15,1)*beat(y),end?W-abs(side):${f(ROOM.x1)}-at.x,.028);}
 else if(kind==1){vec2 g=vec2(at.x-${f(ROOM.x0)},side);float u=fract(g.y),a=g.x-.68*u*(1.-u),k=floor(a+.5),v=fract(a),m=floor(g.y+.5),b=g.y-m-sign(m)*.36*v*(1.-v);
  vec4 soft=textureLod(lawnS,at.xz*.05,0.);
  c=mix(vec3(.46,.03,.45),vec3(.43,.13,.66),smoothstep(1.2,7.,far+(soft.r-.5)*3.));
  // Each cell swells a little, and the ones by the bounce house hold a pink smoke.
  c*=.88+.5*u*(1.-u)+.2*v;vec2 r=max(abs(vec2(at.x-${f(CASTLE.x)},side))-vec2(${f(CASTLE.hx-.35)},${f(CASTLE.hz-.35)}),0.);float ring=length(r);
  c=mix(c,mix(vec3(.75,.36,.68),vec3(.66,.5,.6),soft.a),exp(-max(ring-.4,0.)*.75)*smoothstep(.15,.65,soft.g+.35*u*(1.-u)));
  float d1=abs(a-k),d2=abs(b),aa=max(fwidth(a),1e-4),ab=max(fwidth(g.y),1e-4);vec3 A=across(g.y,k),B=lengthwise(g.x,m);float wa=wire(d1,aa),wb=wire(d2,ab);
  c*=.62;if(!hall){float d=length(at.xz-poke.xy);c*=1.-poke.z*4.*exp(-d*d*2.2)+poke.z*3.*exp(-(d-1.1)*(d-1.1)*6.);}c+=A*exp(-d1*16.)*.62+B*exp(-d2*16.)*.62+mix(A,vec3(.75,.2,.95),.65)*exp(-d1*4.6)*.27+mix(B,vec3(.75,.2,.95),.65)*exp(-d2*4.6)*.27;
  // Blown-up vinyl shines: each cell bends what it shows a little its own way.
  if(sheen>0.){float flat_=1.-abs(at.y-eye.y)/far;vec3 g=gloss(vec2(v-.5,u-.5)*.032/(1.+far*.12),R,D,.7);c=mix(c,g*1.12+c*.12,sheen*mix(.34,.72,flat_*flat_));}
  c=mix(c,B*1.15+.12,wb);c=mix(c,A*1.15+.12,wa);c+=vec3(.6)*max(wa*(1.-smoothstep(0.,.024,d1)),wb*(1.-smoothstep(0.,.024,d2)));
  c*=1.-.6*exp(-max(ring-.12,0.)*4.5);if(!hall)c*=bunnyShade(at.xz);{vec2 a=at.xz-feet.xy,b=at.xz-feet.zw,w=at.xz-who.xy;c*=1.-who.z*min(.85,.42*exp(-dot(w,w)*7.)+.7*lifts.x*exp(-dot(a,a)*60.)+.7*lifts.y*exp(-dot(b,b)*60.));}if(at.x>${f(IN)})c=tube(c,lamp(at.x,side<0.?1.:2.),W-abs(side),.028);if(!hall){c=tube(c,lamp(at.z,3.),${f(ROOM.x1)}-at.x,.028);vec2 o=(at.xz-vec2(${f(HOLE.x)},${f(Z)}))/vec2(${f(HOLE.a)},${f(HOLE.b)});float l=length(o);c=tube(c,mix(vec3(1,.04,.85),vec3(.1,.9,1),smoothstep(-.6,.6,o.y+.3*sin(time*.6)))*beat(o.y*2.),(l-1.)*l/max(.01,length(o/vec2(${f(HOLE.a)},${f(HOLE.b)}))),.03);}}
 else if(kind==2){float m=textureLod(lawnS,at.xz/60.,0.).r;c=mix(vec3(.05,.27,.37),vec3(0.,.38,.45),smoothstep(.2,1.,abs(side)/W+(m-.5)));c=mix(c,vec3(.08,.4,.33),smoothstep(.75,1.2,abs(side)/W)*(1.-s)*.7);c*=.58;c=tube(c,lamp(at.x,side<0.?5.:6.),W-abs(side),.028);if(!hall)c=tube(c,lamp(at.z,7.),${f(ROOM.x1)}-at.x,.028);}
 else if(kind==3){float into=at.x-${f(HALF)};c=texture(sideT,vec2(at.z/26.+.43+sign(side)*into/26.,(5.-y)/5.)).rgb*(nor.y<-.5?.6:.74)*mix(vec3(1),vec3(.86,.62,.88),exp(-y*1.5));c+=vec3(.3,.04,.32)*smoothstep(0.,.25,into)*.5;}
 // Down the hole: torn color hanging from the rim, then purple, then nothing much.
 else if(kind==4){float down=-y,t=q.x*30.,i=floor(t),w=1.-abs(fract(t)*2.-1.),n=fract(sin(mod(i,30.)*91.7)*4375.5),l=.07+(.12+.5*n*n)*pow(w,.75)+.13*textureLod(lawnS,vec2(q.x,.3),0.).r,st=floor(q.x*420.),e=fract(sin(st*12.98)*4375.5);
  c=mix(vec3(.35,.09,.6),vec3(.13,.02,.26),smoothstep(0.,${f(HOLE.deep)},down));float r=textureLod(lawnS,vec2(q.x*.8,.71),0.).a;vec3 p=mix(vec3(.93,.28,.68),vec3(.93,.86,.84),smoothstep(.35,.62,r));p=mix(p,vec3(.1,.86,.62),smoothstep(.6,.72,r));p=mix(p,vec3(1,.05,.95),step(.8,e)*.7)*(.72+.4*e);
  float aa=fwidth(down)+.004;c=mix(c,p,1.-smoothstep(l-aa,l+aa,down));c+=p*exp(-abs(down-l)*9.)*.35;c+=vec3(.9,.1,.8)*exp(-down*2.4)*.3;}
 else c=vec3(.13,.02,.26);
 c=mix(c,gloom(away),away);o=vec4(grain(c,.05),1);}`];
// Where the walls are sewn, from the middle (0) to a corner (1). The front keeps its middle whole for the door.
const SEAMS=[.42,.71,1],INNER=.14;
// puff: how much it breathes, squash, lean. poke: where you push, how deep, and its own clock.
const SOFT=`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 puff,poke;out vec3 at,pos,nor;out vec2 q;flat out int kind;
void main(){at=v;nor=n;q=a.yz;kind=int(a.x+.5);vec3 p=v;vec2 mid=vec2(${f(CASTLE.x)},${f(Z)});float h=v.y,t=poke.w,b=puff.x*sin(t*3.3)*.024+puff.y;
 p.xz+=(v.xz-mid)*-.55*b;p.y*=1.+b;p+=n*puff.x*.022*sin(t*4.1+v.y*2.6+v.x*2.+v.z*2.7);
 vec2 sway=puff.zw*h+puff.x*.016*h*vec2(sin(t*2.1+v.z*.8),sin(t*1.7+v.x*.8+1.));sway+=(puff.x*.075*vec2(sin(t*4.3+v.z*2.3),cos(t*3.9+v.z*1.7))+puff.zw*1.6)*max(0.,h-2.7);p.xz+=sway*smoothstep(.2,1.4,h);
 // It gives way where you lean on it.
 vec3 g=vec3(v.xz-poke.xy,v.y-1.);p.xz+=normalize(mid-poke.xy+1e-4)*poke.z*.34*exp(-dot(g.xy,g.xy)*1.5-g.z*g.z*.9)*smoothstep(.0,.35,h);p.y=max(p.y,0.);
 pos=p;vec3 r=p-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`;
const HOUSE=[SOFT,`in vec3 at,pos,nor;in vec2 q;flat in int kind;out vec4 o;
float blob(vec2 p,vec2 c,vec2 s){p=(p-c)/s;p*=p;return 1.-smoothstep(.12,1.25,p.x*p.x+p.y*p.y+p.x*p.y*1.3+(p.x+p.y)*.22);}
void main(){${THROUGH.replaceAll('at.x','pos.x').replaceAll('at-eye','pos-eye')}
 vec3 n=normalize(nor),e=normalize(eye-pos);float sewn=9.,along=0.,flatter=0.;bool front=at.x<${f(CASTLE.x-1.499)};vec2 flat_=normalize(e.xz);
 // Painted with an airbrush: the light keeps to the left of whatever you look at, and edges melt into a darker tone.
 float k=dot(n.xz,vec2(flat_.y,-flat_.x)),face=max(0.,dot(n,e)),edge=1.-smoothstep(.0,.5,face);vec3 c;
 if(kind==0){c=mix(vec3(.3,.1,.58),vec3(.47,.21,.76),smoothstep(-.9,.5,n.y+.5*face));
  float i=floor(q.x+.5),side=mod(i,3.);bool corner=side<.5;float p=blob(vec2(q.x-i,q.y),vec2(0.,-.08),corner?vec2(.24,.62):vec2(.54,.55)),core=blob(vec2(q.x-i,q.y),vec2(0.,-.08),corner?vec2(.15,.4):vec2(.45,.36));
  c=mix(c,corner?vec3(.79,.36,.68):vec3(.93,.22,.84),p*.95);c=mix(c,corner?vec3(.87,.55,.68):vec3(.91,.48,.87),core*.85);c=mix(c,vec3(.27,.14,.56),edge*.55);c*=1.-.45*smoothstep(.16,0.,at.y);sewn=abs(fract(q.x)-.5)*1.35;along=q.y*.8;}
 else if(kind==1){vec2 m=q;c=mix(vec3(.2,.34,.63),vec3(.24,.42,.68),smoothstep(-.9,.9,m.x));c=mix(c,vec3(.13,.28,.5),smoothstep(1.55,1.95,m.y));c=mix(c,vec3(.36,.38,.66),blob(m,vec2(-.62,1.1),vec2(.3,.75))*.7);
  c=mix(c,vec3(.6,.58,.66),blob(m,vec2(-.42,1.42),vec2(.36,.17))*.8);c=mix(c,vec3(.5,.66,.68),blob(m,vec2(.4,1.42),vec2(.36,.17))*.85);c=mix(c,vec3(.8,.78,.74),blob(m,vec2(-.74,.48),vec2(.15,.27))*.95);c=mix(c,vec3(.78,.64,.72),blob(m,vec2(.74,.45),vec2(.16,.25))*.9);
  float u=abs(q.x);sewn=min(min(abs(u-${f(SEAMS[0])}),abs(u-${f(SEAMS[1])})),abs(1.-u));if(!front)sewn=min(sewn,abs(u-${f(INNER)}));sewn*=1.7;along=at.y;
  // The door is a spiral with pieces of it knocked out of place. It only faces the hall. It turns like a drain: the lines run inwards,
  // a brighter ring is swallowed every few seconds, the edge wavers, and other pieces get knocked loose.
  if(front){vec2 d=vec2(at.z-${f(Z)},at.y-1.38);float r=length(d),w=max(fwidth(d.x),fwidth(d.y))+1e-4,out_=d.y>0.?r:max(abs(d.x),r*.86),inside=1.-smoothstep(.72-w,.72+w,out_);flatter=1.-smoothstep(.72,.8,out_);c*=1.-.35*(1.-smoothstep(.7,.95,out_));
   if(inside>0.){vec2 cell=floor(d*vec2(17.,34.));vec4 z=texelFetch(grainS,ivec2(cell+floor(time*2.)*vec2(37.,61.)+vec2(90.,120.))&255,0);float torn=step(.78,z.r)*step(.1,r),a=atan(d.y,d.x)/6.28318,sway=.16*sin(a*18.85+time*1.7)*smoothstep(.05,.5,r)+.3*sin(time*.9-r*5.),t=r/.092-a+time*.75+sway+torn*(z.g-.5)*.9,fw=max(length(vec2(dFdx(r),dFdy(r)))/.092+.16*w/max(r,.02),.001),l=abs(fract(t)-.5)*2.,line=smoothstep(.56-fw,.56+fw,l);
    line=mix(line,.42,smoothstep(.6,1.6,fw));vec3 lit=mix(vec3(.83,.76,.88),vec3(.86,.5,.86),step(.62,z.b)*.75);vec3 dark=mix(vec3(.23,.27,.58),vec3(.34,.24,.6),z.a);float wave=pow(.5+.5*sin(r*7.+time*2.1),6.);vec3 swirl=mix(dark,lit,line);swirl=mix(swirl,swirl*vec3(1.2,.95,1.3)+vec3(.12,.0,.16),wave);swirl*=mix(.4,1.,smoothstep(.0,.3,r+.04*sin(time*1.3)));c=mix(c,swirl,inside);}}
  c*=1.-.45*exp(-max(at.y-.86,0.)*5.);c*=1.-.5*exp(-max(2.44-at.y,0.)*6.)*(1.-flatter);}
 else if(kind==2){c=mix(vec3(.13,.42,.8),vec3(.24,.68,.97),smoothstep(-.05,.75,1.-abs(k+.15)*1.6));c=mix(c,vec3(.45,.8,.98),smoothstep(.75,1.,1.-abs(k+.3)*2.)*.5);c*=1.-.5*exp(-max(at.y-.84,0.)*4.);c=mix(c,vec3(.12,.3,.55),smoothstep(2.35,2.62,at.y)*.6);sewn=abs(fract(at.y/.535)-.5)*.535;along=q.x*1.1;}
 else if(kind==6){c=mix(vec3(.12,.36,.66),vec3(.22,.6,.88),smoothstep(-.8,.7,n.y+.4*face));c*=1.-.3*smoothstep(.45,1.,q.y)-.25*smoothstep(-.3,-1.,q.y);sewn=abs(fract(q.x)-.5)*.85;along=q.y*.35;}
 else{vec3 low=kind==3?vec3(.8,.3,.74):kind==4?vec3(.27,.66,.8):vec3(.17,.3,.56),mid=kind==3?vec3(.9,.47,.86):kind==4?vec3(.5,.84,.92):vec3(.25,.4,.66),hi=kind==5?vec3(.42,.55,.77):vec3(.94,.92,.96);float h=q.y;
  c=mix(low,mid,smoothstep(-.9,.55,.4-k+h*.4));
  // One white stripe from the tip to a soft end above the base, and a paler patch low on the other side.
  float w=.3-.12*h;c=mix(c,hi,(1.-smoothstep(w*.45,w,abs(k+.42-.18*h)))*smoothstep(.02,.2,h));c=mix(c,mix(mid,hi,.5),blob(vec2(k,h),vec2(.38,.26),vec2(.26,.2))*.8);sewn=q.y<-.05?9.:abs(fract(q.x*8.)-.5)*.42*max(.03,1.-h);along=h*1.3;if(kind==3)c=mix(c,vec3(.66,.47,.82),blob(vec2(k,h),vec2(.18,.56),vec2(.24,.13))*.75);
  c=mix(c,low*.8,smoothstep(.12,-.06,h)*.75);c=mix(c,low,edge*.55);}
 vec3 dye=c;
 // Blown-up vinyl: a pulled-in seam with two rows of stitches, creases running off it, a woven back showing through, and a wet shine.
 float m1=textureLod(lawnS,vec2(along*.13+float(kind)*.21,q.x*.23+.1),0.).r,m2=textureLod(lawnS,vec2(q.x*.4+along*.2,along*.3+.6),0.).g,ripple=along*27.+m1*16.,calm_=1.-smoothstep(.7,2.4,fwidth(ripple));
 float high=(-.011*exp(-sewn*sewn*2600.)+.0038*exp(-sewn*7.)*sin(ripple)*calm_+.045*(m1-.5)+.012*(m2-.5))*(1.-flatter);
 vec3 dx=dFdx(pos),dy=dFdy(pos),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 b=normalize(abs(det)*n-sign(det)*(dFdx(high)*r1+dFdy(high)*r2)+n*1e-9);
 vec3 L=normalize(vec3(-.55,.75,-.3)),r=reflect(-e,b);float lit=dot(b,L)-dot(n,L);c*=clamp(1.+lit*1.15,.5,1.5)*(.9+.16*b.y);c*=1.-.42*exp(-sewn*sewn*1800.)-.13*exp(-sewn*14.);
 float px=fwidth(sewn),dash=step(.42,fract(along*52.))*(1.-smoothstep(.3,.9,fwidth(along*52.)));c=mix(c,c*1.25+.13,dash*(1.-smoothstep(.0025,.0025+px+.001,abs(sewn-.021)))*.8*(1.-flatter));
 vec2 wv=vec2(q.x*(kind==0?1.35:1.7),along)*330.;float weave=1.-smoothstep(.5,1.4,max(fwidth(wv.x),fwidth(wv.y)));c*=1.+.05*weave*sin(wv.x)*sin(wv.y);
 float rim_=pow(1.-max(0.,dot(b,e)),4.),shine=smoothstep(.8,.99,dot(r,L))*.42+pow(max(0.,dot(r,L)),9.)*.22+smoothstep(.86,.98,dot(r,normalize(vec3(-.6,.35,.7))))*.2;
 vec3 round_=r.y>0.?mix(vec3(.1,.42,.5),vec3(.2,.6,.68),r.y):mix(vec3(.3,.2,.6),vec3(.95,.12,.85),min(1.,-r.y*1.4));c=mix(c,round_,(.07+.5*rim_)*(1.-.6*flatter));c+=vec3(1.,.97,1.)*shine*(1.-.75*flatter);
 // The room's neon on it: pink from the floor, blue from one wall, violet from the other. The spiral gives light of its own.
 vec3 own=c;c*=.86;float low=exp(-max(at.y,0.)*.55);c+=vec3(1.,.06,.8)*(.5-.5*b.y)*(.12+.75*low)*.42+vec3(.02,.7,1.)*pow(max(0.,b.z),1.5)*.3+vec3(.55,.1,1.)*pow(max(0.,-b.z),1.5)*.36;c+=(vec3(1.,.1,.85)*pow(max(0.,-r.y),3.)+vec3(.1,.85,1.)*smoothstep(.8,.97,abs(r.z)))*.28*(1.-flatter);
 if(kind==0)c=mix(c,max(c,dye*1.1),smoothstep(.55,.85,dye.r)*.9);else if(kind>2&&kind<6)c=mix(c,own*1.08,.45);
 if(front&&kind==1){float d=length(vec2(at.z-${f(Z)},max(at.y-1.38,0.)));c+=vec3(.85,.25,1.)*exp(-max(d-.72,0.)*(4.5-.9*sin(time*2.1)))*(.38+.1*sin(time*2.1))*(1.-flatter);c=mix(c,own*own*1.55+vec3(.1,.0,.16),flatter);}
 c=mix(c,gloom(away),away);o=vec4(grain(c,.04),1);}`];
// The walls' noise, painted once by the graphics chip: thin streaks, specks, and blocks of wrong color in drifts. 16 m by 6.6 m, joins up sideways.
const GLITCH=['layout(location=0) in vec2 v;void main(){gl_Position=vec4(v,0,1);}',`out vec4 o;
float r1(ivec2 p,int s){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*2246822519u;h=(h^(h>>13))*1274126177u;h=(h^(h>>16))*2654435769u;return float((h^(h>>15))&65535u)/65535.;}
float run(float u,int n,int row,int s){u*=float(n);int i=int(u);float t=u-float(i);t=t*t*(3.-2.*t);return mix(r1(ivec2(i,row),s),r1(ivec2((i+1)%n,row),s),t);}
float drift(vec2 p,int n,int s){p.x*=float(n);ivec2 i=ivec2(p);vec2 t=fract(p);t=t*t*(3.-2.*t);int X=(i.x+1)%n;return mix(mix(r1(i,s),r1(ivec2(X,i.y),s),t.x),mix(r1(i+ivec2(0,1),s),r1(ivec2(X,i.y+1),s),t.x),t.y);}
void main(){ivec2 P=ivec2(gl_FragCoord.xy);vec2 q=gl_FragCoord.xy/vec2(2048,1024);float h=q.y;int row=P.y;
 float where=drift(vec2(q.x,h*5.),9,1)*.6+drift(vec2(q.x,h*13.),22,2)*.4,rows=drift(vec2(0.,h*60.),1,3);
 float line=run(q.x,18+int(r1(ivec2(row,0),4)*50.),row,5),fine=run(q.x,240,row,6),st=smoothstep(.45,1.,line)*(.4+.6*fine)*(.25+.75*r1(ivec2(row,1),7));
 vec3 c=mix(vec3(.45,.68,.76),vec3(.82,.86,.92),r1(ivec2(row,2),8));float a=st*(.2+.7*smoothstep(.4,.7,where)+.25*rows);
 // Blocks, each a few rows high, thickest from knee height to above your head.
 int by=row/3,wide=4<<int(r1(ivec2(by,1),17)*3.9);ivec2 b=ivec2((P.x+int(r1(ivec2(by,0),9)*2048.))%2048/wide,by);float band=smoothstep(.0,.12,h)*(1.-smoothstep(.5,.74,h)),z=r1(b,10),mass=drift(vec2(q.x,h*9.),13,11)*.65+drift(vec2(q.x,h*26.),40,12)*.35,on=step(1.-smoothstep(.44,.72,mass)*.85*band,z),hue=drift(vec2(q.x,h*7.),11,13)+(r1(b,14)-.5)*.5;
 vec3 k=hue<.3?vec3(.2,.72,.62):hue<.42?vec3(.3,.42,.85):hue<.55?vec3(.86,.86,.92):hue<.68?vec3(.73,.82,.16):hue<.8?vec3(.12,.66,.4):vec3(.78,.42,.74);float ka=on*(.3+.65*r1(b,15))*(row%3==2?.2:1.)*(.6+.4*fine);
 c=mix(c,k,ka/max(ka+a*(1.-ka),.001));a=ka+a*(1.-ka);
 if(r1(ivec2(P.x/4,row),16)>.9972){c=vec3(.78,.88,.95);a=max(a,.6);}
 o=vec4(c,min(a,.95));}`];
function shell(){const d=[],quad=(kind,n,p,q=[[0,0],[0,0],[0,0],[0,0]])=>{for(const i of [0,1,2,0,2,3])d.push(...p[i],...n,kind,...q[i]);};
 const across=(kind,x,z0,z1,y0,y1,n)=>quad(kind,[n,0,0],[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]]),along=(kind,z,x0,x1,y0,y1,n)=>quad(kind,[0,0,n],[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]),level=(kind,y,x0,x1,z0,z1,n)=>quad(kind,[0,n,0],[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]);
 const D=DOOR.half,L=HALL.half,W=ROOM.half,e=.01;
 for(const s of [-1,1]){along(3,Z+s*D,HALF,IN+e,0,DOOR.h,-s);along(0,Z+s*L,HALL.x0,HALL.x1+e,0,HALL.h,-s);along(0,Z+s*W,ROOM.x0,ROOM.x1,0,ROOM.h,-s);across(0,HALL.x0,Z+Math.min(s*D,s*(L+e)),Z+Math.max(s*D,s*(L+e)),0,HALL.h,1);across(0,ROOM.x0,Z+Math.min(s*L,s*(W+e)),Z+Math.max(s*L,s*(W+e)),0,ROOM.h,1);}
 level(3,DOOR.h,HALF,IN+e,Z-D,Z+D,-1);across(0,HALL.x0,Z-D,Z+D,DOOR.h,HALL.h,1);across(0,ROOM.x0,Z-L,Z+L,HALL.h,ROOM.h,1);across(0,ROOM.x1,Z-W-e,Z+W+e,0,ROOM.h,-1);
 level(1,0,HALF,IN+e,Z-D,Z+D,1);level(1,0,HALL.x0,HALL.x1+e,Z-L,Z+L,1);level(2,HALL.h,HALL.x0,HALL.x1+e,Z-L,Z+L,-1);level(2,ROOM.h,ROOM.x0,ROOM.x1,Z-W,Z+W,-1);
 // The floor runs from the hole's rim out to the walls, corners included.
 const reach=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.min(((c>0?ROOM.x1:ROOM.x0)-HOLE.x)/(c||1e-9),W/Math.max(1e-9,Math.abs(s)));},angles=Array.from({length:96},(_,i)=>i/96*Math.PI*2);for(const x of [ROOM.x0,ROOM.x1])for(const z of [-W,W])angles.push((Math.atan2(z,x-HOLE.x)+Math.PI*2)%(Math.PI*2));angles.sort((a,b)=>a-b);
 angles.forEach((a,i)=>{const b=i+1<angles.length?angles[i+1]:Math.PI*2,out=t=>{const r=reach(t);return [HOLE.x+Math.cos(t)*r,0,Z+Math.sin(t)*r];},rim=(t,y=0)=>{const c=Math.cos(t),s=Math.sin(t),r=1/Math.hypot(c/HOLE.a,s/HOLE.b);return [HOLE.x+c*r,y,Z+s*r];},A=a/Math.PI/2,B=b/Math.PI/2;
  const at=(t,k)=>{const i=rim(t),o=out(t);return i.map((n,j)=>n+(o[j]-n)*k);},N=22;for(let k=0;k<N;k++){const g=(k/N)**1.25,h=((k+1)/N)**1.25;quad(1,[0,1,0],[at(a,g),at(b,g),at(b,h),at(a,h)]);}quad(4,[0,0,0],[rim(a),rim(b),rim(b,-HOLE.deep),rim(a,-HOLE.deep)],[[A,0],[B,0],[B,1],[A,1]]);quad(5,[0,1,0],[[HOLE.x,-HOLE.deep,Z],rim(a,-HOLE.deep),rim(b,-HOLE.deep),rim(b,-HOLE.deep)]);});return d;}
function house(){const d=[],X=CASTLE.x;
 // A sheet of points, each {p,n,q}, smooth all over.
 const sheet=(kind,I,J,at)=>{const g=[];for(let j=0;j<=J;j++)for(let i=0;i<=I;i++)g.push(at(i/I,j/J));for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=j*(I+1)+i;for(const k of [a,a+1,a+I+2,a,a+I+2,a+I+1])d.push(...g[k].p,...g[k].n,kind,...g[k].q);}};
 // Normals taken from the shape itself, turned to the side n points to.
 const shaped=(at,wrap)=>(s,v)=>{const o=at(s,v),e=.002,S=wrap?[s-e+1,s+e+1]:[Math.max(0,s-e),Math.min(1,s+e)],V=[Math.max(0,v-e),Math.min(1,v+e)],a=at(S[0],v).p,b=at(S[1],v).p,c=at(s,V[0]).p,d=at(s,V[1]).p,A=b.map((k,i)=>k-a[i]),B=d.map((k,i)=>k-c[i]),n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=Math.hypot(...n)||1,g=Math.sign(n[0]*o.n[0]+n[1]*o.n[1]+n[2]*o.n[2])||1;return {...o,n:n.map(k=>k/l*g)};};
 // The tube around the foot: a rounded oblong, swept by a fat ring. q.x counts three pink patches to a side.
 const around=(rx,rz,c)=>t=>{const s=Math.floor(t*4)%4,u=(t*4-Math.floor(t*4))*2-1,half=s%2?rx:rz,deep=s%2?rz:rx,line=half-c,arc=c*Math.PI/4,all=line+arc,m=u*all;let a,b,na,nb;if(Math.abs(m)<=line){a=m;b=deep;na=0;nb=1;}else{const g=(Math.abs(m)-line)/c,sg=Math.sign(m);a=sg*(line+Math.sin(g)*c);b=deep-c+Math.cos(g)*c;na=sg*Math.sin(g);nb=Math.cos(g);}
   // Side 0 faces the hall (-x); each next side is a quarter turn on.
   return [[-b,a,-nb,na],[a,b,na,nb],[b,-a,nb,-na],[-a,-b,-na,-nb]][s];};
 {const T=.5,path=around(CASTLE.hx-T,CASTLE.hz-T,.75);
  sheet(0,288,26,shaped((t,v)=>{const [a,b,na,nb]=path(t%1),g=v*Math.PI*2,out=Math.cos(g),up=Math.sin(g),k=Math.abs((t*12)%1-.5)*1.35,fat=1.03-.13*Math.exp(-k*9);return {p:[X+a+na*out*T*fat,.47+up*.47*fat,Z+b+nb*out*T*fat],n:[na*out,up,nb*out],q:[t*12,up]};},true));}
 // The walls bulge a little, like anything full of air. q: across from -1 to 1, and height above the tube.
 const bx=1.5,bz=1.85,y0=.55,y1=2.62;for(const [ax,az,half,deep] of [[-1,0,bz,bx],[1,0,bz,bx],[0,-1,bx,bz],[0,1,bx,bz]])sheet(1,100,24,shaped((s,v)=>{const u=s*2-1,w=v*2-1,U=Math.abs(u),cuts=[ax<0?-SEAMS[0]:INNER,...SEAMS],i=U<cuts[0]?-1:cuts.findIndex((c,i)=>U>=c&&U<=(cuts[i+1]??1.01)),from=i<0?-cuts[0]:cuts[i],to=i<0?cuts[0]:cuts[i+1]??1.01,k=Math.sin(Math.PI*Math.max(0,Math.min(1,(U-from)/(to-from)))),door=ax<0&&U<SEAMS[0],out=deep+.06*(1-u*u)*(1-w*w)+(door?.03:.1)*Math.pow(Math.max(0,k),door?.4:.55)*Math.pow(Math.max(0,1-w**8),.5),tu=0,tv=0,l=1,a=u*half;return {p:[X+ax*out+(az?a:0),y0+(y1-y0)*v,Z+az*out+(ax?a:0)],n:[(ax+(az?tu:0))/l,tv/l,(az+(ax?tu:0))/l],q:[ax<0||az>0?u:-u,v*2]};}));
 sheet(5,1,1,(s,v)=>({p:[X+(s*2-1)*bx,y1-.02,Z+(v*2-1)*bz],n:[0,1,0],q:[0,-.1]}));
 // A fat rim runs around the top of the walls; the cones are pressed down into it.
 {const T=.21,path=around(bx+.03,bz+.03,.3);sheet(6,224,18,shaped((t,v)=>{const [a,b,na,nb]=path(t%1),g=v*Math.PI*2,out=Math.cos(g),up=Math.sin(g),k=Math.abs((t*16)%1-.5)*.85,fat=1.03-.16*Math.exp(-k*12);return {p:[X+a+na*out*T*fat,2.6+up*T*fat,Z+b+nb*out*T*fat],n:[na*out,up,nb*out],q:[t*16,up]};},true));}
 const turned=(kind,x,z,y,I,profile,lean=[0,0])=>{const P=profile,J=P.length-1;sheet(kind,I,J,(s,v)=>{const j=Math.round(v*J),[r,h]=P[j],[r0,h0]=P[Math.max(0,j-1)],[r1,h1]=P[Math.min(J,j+1)],a=s*Math.PI*2,pinch=kind===2?1:1-.075*Math.exp(-Math.abs((s*8)%1-.5)*9),nr=h1-h0,ny=r0-r1,l=Math.hypot(nr,ny)||1,top=P[J][1];return {p:[X+x+Math.cos(a)*r*pinch+lean[0]*h,y+h,Z+z+Math.sin(a)*r*pinch+lean[1]*h],n:[Math.cos(a)*nr/l,ny/l,Math.sin(a)*nr/l],q:[s,h/top]};});};
 for(const x of [-1,1])for(const z of [-1,1])turned(2,x*bx,z*bz,.5,18,Array.from({length:49},(_,i)=>{const h=i/48*2.2;return [.205-.045*Math.exp(-Math.abs((((h+.5)/.535)%1)-.5)*7),h];}));
 const cone=(R,H)=>[...Array.from({length:8},(_,i)=>{const g=i/7*Math.PI/2;return [Math.max(.004,R*Math.sin(g)),.07-.27*Math.cos(g)];}),...Array.from({length:10},(_,i)=>{const t=(i+1)/10;return [Math.max(.004,R*(1-t)*(1+.16*t)),.07+(H-.07)*t];})],top=2.74;
 for(const [kind,x,z,R,H,lx=0,lz=0] of [[3,-1.12,0,.68,1.8],[4,-1.22,1.08,.47,1.34],[4,-1.22,-1.08,.47,1.34],...[-1,1].flatMap(z=>[[3,-bx,z*bz,.35,1.15],[3,bx,z*bz,.35,1.15],[5,-.55,z*1.58,.42,1.3],[4,.45,z*1.58,.42,1.2],[4,1.25,z*1.02,.46,1.3]]),[3,1.22,0,.5,1.45]])turned(kind,x,z,top,64,cone(R,H),[lx,lz]);
 return d;}
// tools: gl and the helpers from room.js.
export function createCastle({gl,program,fill,linked}){const outside=createKinds({gl,program},SHELL,[[3],[0],[1],[2],[4,5]],{lampS:UNITS.lampS}),castle=createKinds({gl,program},HOUSE,[[3,4,5],[6],[2],[1],[0]]),noise=program(...GLITCH),lamps=createBake({gl,program},{unit:UNITS.lampS,w:2048,h:ROWS,head:LAMPS,body:LIT}),bunny=createBunny({gl,program,through:THROUGH,lamps:TUBES,enter:ROOM.x0,gate:GATE});let lit=null;
 const mesh=(kinds,d)=>{const vao=gl.createVertexArray(),{data,ix}=joined(d,9);gl.bindVertexArray(vao);fill(data);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,kinds.sort(ix,i=>data[i*9+6]),gl.STATIC_DRAW);gl.bindVertexArray(null);return vao;},room=mesh(outside,shell()),thing=mesh(castle,house());
 // The endless room's wall right around the doorway. It is drawn as a real edge, so the opening has clean sides.
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,x=HALF,D=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-D-a,-D,-.05,T+a],[D,D+a,-.05,T+a],[-D,D,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(x,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 // How it moves: it breathes when you are near, gives where you touch it, and swings itself to rest again.
 let near=0,clock=0,touched=false,quick=0;const spring=()=>({x:0,v:0}),floor=spring(),foot=[0,0],dip=spring(),squash=spring(),leanX=spring(),leanZ=spring(),at=[CASTLE.x-3,Z],pull=(s,to,k,drag,dt)=>{s.v+=((to-s.x)*k-s.v*drag)*dt;s.x+=s.v*dt;};
 return {sink:()=>floor.x,load:bunny.load,
  // How high the floor is anywhere: the same swelling and sinking as in VERTEX.
  floorAt(x,z){if(x<=ROOM.x0+.01)return 0;const d=Math.hypot(x-foot[0],z-foot[1]),e=Math.max(0,Math.min(1,Math.min(x-ROOM.x0,ROOM.x1-x,ROOM.half-Math.abs(z-Z))/.6));return floor.x*(.3*Math.exp(-(d-1.25)*(d-1.25)*4)-Math.exp(-d*d*1.7))*e*e*(3-2*e);},moves:()=>({floor:floor.x,near,dip:dip.x,squash:squash.x,lean:[leanX.x,leanZ.x],bunny:bunny.act.busy()?1:0}),bunny:()=>({...bunny.act.now,...BUNNYAT}),
  step(dt,you,still){if(still){near=0;bunny.act.reset();for(const s of [floor,dip,squash,leanX,leanZ])s.x=s.v=0;return;}
   bunny.act.step(dt,you);const dx=you.x-CASTLE.x,dz=you.z-Z,far=Math.hypot(Math.max(0,Math.abs(dx)-BOX.bx),Math.max(0,Math.abs(dz)-BOX.bz)),touch=far<.03;near+=(Math.max(0,Math.min(1,(2.9-far)/2.1))-near)*(1-Math.exp(-dt*2.2));if(near<.001&&!touch)near=0;
   if(touch){at[0]=CASTLE.x+Math.max(-CASTLE.hx+.2,Math.min(CASTLE.hx-.2,dx));at[1]=Z+Math.max(-CASTLE.hz+.2,Math.min(CASTLE.hz-.2,dz));if(!touched){const l=Math.hypot(dx,dz)||1,k=.35+quick*.3;squash.v-=.42*k;leanX.v-=dx/l*.3*k;leanZ.v-=dz/l*.3*k;}}
   // Your weight, and a little more with each step.
   const on=you.x>ROOM.x1?0:Math.max(0,Math.min(1,(you.x-ROOM.x0+.1)/.8)),load=on*(.05+.06*(you.push||0));foot[0]=you.x;foot[1]=you.z;
   touched=touch;if(!touch)quick=Math.hypot(you.vx,you.vz);clock+=dt;for(let i=0;i<4;i++){const h=dt/4;pull(floor,load,130,6,h);pull(dip,touch?1:0,85,5,h);pull(squash,0,150,2.4,h);pull(leanX,0,62,1.7,h);pull(leanZ,0,62,1.7,h);}},
  rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},
  async paint(quad){await linked(noise);const W=2048,H=1024,map=gl.createTexture(),fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,12,gl.RGBA8,W,H);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(noise);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.generateMipmap(gl.TEXTURE_2D);},
  // sheen: see floor.js.
  draw({set,inView,eye,t=0,sheen=0,tall}){if(lit!==t){lit=t;lamps.paint(u=>gl.uniform1f(u.time,t));}
   bunny.draw({set,inView,eye,tall,sheen,y:this.floorAt(BUNNYAT.x,BUNNYAT.z)});
   if(inView(CASTLE.x,2.2,Z,3.9)){const more=u=>{gl.uniform4f(u.puff,near,squash.x,leanX.x,leanZ.x);gl.uniform4f(u.poke,at[0],at[1],dip.x,clock);};gl.bindVertexArray(thing);if(eye[0]>HALF)castle.before(set,more);castle.draw(set,more);}
   // The floor's own small reflection is painted without the floor and what lies under it.
   gl.bindVertexArray(room);outside.draw(set,u=>{gl.uniform4f(u.poke,foot[0],foot[1],floor.x,0);gl.uniform1i(u.sideT,1);gl.uniform1f(u.sheen,sheen);bunny.shade(u);},k=>sheen>=0||k!==1&&k<4);}};}
