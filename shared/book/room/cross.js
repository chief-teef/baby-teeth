// The bunny woman's room and the hallway to it, after the author's picture: scratched pink and violet walls, black grass, a window on a starry night behind sheer curtains that stir, and three glowing crosses.
// The white scratches are cut from the picture itself (scratch.webp, scripts/room/crosses.mjs); the colors under them are mixed here. Its measures, and what stops you there, are in cross-way.js.
import {HALF,DOOR,CROSSZ} from './shaders.js';
import {ROOM,WAY,CROSSES,FACE,PANE,HER} from './cross-way.js';
import {createKinds,joined} from './kinds.js';
import {samplers} from './bake.js';
import {createHer,HERSHADE} from './cross-her.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=CROSSZ,UNIT=29,SIDEPX=[4096,788],IN=WAY.x0,SIDE=[-FACE[1],FACE[0]],BLADES=36000,HALLS=4500;
// Seen from the endless room, only what the doorway shows, and the haze of the way there.
export const THROUGH=`float away=0.;if(eye.x<${f(HALF)}){vec3 g=eye+(at-eye)*(${f(HALF)}-eye.x)/(at.x-eye.x);if(at.x>${f(HALF+.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}))discard;away=fogged(length(g-eye));}`;
export const PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
// The light of the crosses at a point: pink from the big one, magenta and blue from the small ones. high: how far up each still shines.
// The room itself is nearly black (DIM): what you see in it, the crosses light. The light falls off with the square of the distance, so it blazes around them and dies before the far walls.
const HUES=[[1,.42,.90],[1,.10,.72],[.12,.20,1]],HIGH=[2.7,1.0,1.0],MUCH=[3.3,2.4,4.6],REACH=[.80,3.2,3.2],DIM='vec3(.014,.011,.024)';
export const CROSSLIGHT=`vec3 crossLight(vec3 p){vec3 l=vec3(0);${CROSSES.map((c,i)=>`{vec3 w=vec3(p.xz-vec2(${f(c.x)},${f(c.z)}),max(0.,p.y-${f(HIGH[i])}));l+=vec3(${HUES[i].map(f)})*${f(MUCH[i])}/(1.+${f(REACH[i])}*dot(w,w));}`).join('')}return l;}`;
// a: what it is. 0 the side walls, 1 the ground, 2 the ceilings, 3 the back wall with its window.
// The scratches lie in the free fourth channel of the side wall's picture, four times next to each other (merge below): so they take no room of their own on the chip. Every other copy above and below is mirrored.
const SCRATCH='uniform sampler2D scratchT;float scratch(vec2 p){return texture(scratchT,vec2(p.x*.25,1.-abs(mod(p.y,2.)-1.))).a;}',MERGE=['out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(q*2.-1.,0.,1.);}','in vec2 q;out vec4 o;uniform sampler2D scratchT;void main(){o=vec4(texture(scratchT,vec2(q.x*4.,q.y)).r);}'];
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;flat out int kind;
void main(){at=v;nor=n;kind=int(a+.5);vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor;flat in int kind;out vec4 o;uniform vec4 feet;uniform vec2 lifts;${SCRATCH}${CROSSLIGHT}${HERSHADE}
float soft(vec2 p){return textureLod(lawnS,p,2.5).r;}
vec3 night(vec2 q,vec2 px){// q: 0 to 1 over the window, from its foot on the left as you face it.
 vec2 m=q*vec2(${f(PANE[1]-PANE[0])},${f(PANE[3]-PANE[2])});vec3 c=mix(vec3(.30,.30,.34),vec3(.17,.17,.20),smoothstep(.0,.65,q.y));
 // Stars: at most one to a cell, a few of them brighter.
 vec2 s=m*17.,k=floor(s);vec4 h=texelFetch(grainS,ivec2(k)&255,0);float r=length(s-k-.25-.5*h.xy)/17.,w=max(px.x,.0035);c+=vec3(.85,.85,.95)*step(.45,h.z)*(.25+.75*h.w*h.w)*smoothstep(w*1.5,0.,r)*min(1.,.0035/px.x+.25);
 return c;}
void main(){${THROUGH}vec3 c;vec3 l=crossLight(at);
 if(kind==1){// Between the blades: black earth with a breath of purple.
  float n=soft(at.xz*.31),m=textureLod(lawnS,at.xz*.9,1.).r;c=vec3(.030,.014,.042)+vec3(.085,.022,.105)*smoothstep(.42,.8,n)*m;c=c*.35+l*(.06+.42*m*m);c*=1.-.80*herShade(at.xz);
  vec2 m0=at.xz-who.xy,u=at.xz-feet.xy,w=at.xz-feet.zw;c*=1.-who.z*min(.8,.4*exp(-dot(m0,m0)*9.)+.5*lifts.x*exp(-dot(u,u)*60.)+.5*lifts.y*exp(-dot(w,w)*60.));}
 else if(kind==2){vec2 q=at.x>${f(ROOM.x0)}?(at.xz-vec2(${f((ROOM.x0+ROOM.x1)/2)},${f(Z)}))/vec2(3.6,3.1):vec2((at.x-${f((WAY.x0+WAY.x1)/2)})/4.,(at.z-${f(Z)})/1.4);float n=soft(at.xz*.055+.3)*.7+soft(at.xz*.13)*.3;
  c=mix(vec3(.125,.115,.27),vec3(.40,.50,.56),smoothstep(1.05,.1,length(q)+(n-.5)*1.1)*.85);c=c*(${DIM}*1.6+l*.9)+l*.05;}
 else{bool room=at.x>${f(ROOM.x0-.01)},end=abs(nor.x)>.5;float u=end?at.z:at.x,top=room?${f(ROOM.h)}:${f(WAY.h)},lo=end?${f(Z)}-(room?${f(ROOM.half)}:${f(WAY.half)}):room?${f(ROOM.x0)}:${f(IN)},hi=end?2.*${f(Z)}-lo:room?${f(ROOM.x1)}:${f(WAY.x1)};
  float edge=min(u-lo,hi-u),n=soft(vec2(u*.043+(end?.4:.0)+step(at.z,${f(Z)})*.27,at.y*.012)),m=soft(vec2(u*.12+.6,at.y*.05)),deep=smoothstep(1.7,.05,edge+(n-.5)*1.5);
  // Pink in the middle, here and there magenta, then violet and blue towards the edges and under the ceiling.
  c=mix(vec3(.94,.50,.70),vec3(.80,.27,.57),smoothstep(.40,.66,n));c=mix(c,vec3(.66,.42,.70),.55*smoothstep(.5,.75,m));c=mix(c,vec3(.43,.29,.60),smoothstep(0.,.75,deep));c=mix(c,vec3(.25,.29,.52),smoothstep(.62,1.,deep));c=mix(c,vec3(.35,.24,.55),.55*smoothstep(.55,0.,top-at.y));
  float s=scratch(vec2(u*.25+(end?.37:0.)+step(at.z,${f(Z)})*.45,1.-at.y/3.62)),where=.16+1.15*smoothstep(.38,.68,soft(vec2(u*.11+.13,at.y*.022+.4))*.75+.25*soft(vec2(u*.4,at.y*.1)));
  c=mix(c,mix(vec3(.90,.74,.97),vec3(1.,.97,1.),s),smoothstep(.09,.42,s*where*1.28));
  // Scratches the other way, in violet.
  c=mix(c,c*vec3(.62,.56,.86),.55*smoothstep(.35,.7,scratch(vec2(u*.31+.71,.93-at.y*.21)))*smoothstep(.5,.2,s));
  if(at.y<.17){c=mix(vec3(.40,.44,.58),vec3(.62,.67,.80),smoothstep(.02,.16,at.y)+.3*(m-.5));c*=1.-.35*smoothstep(.010,.0,abs(at.y-.163));}
  c*=mix(.62,1.,smoothstep(-.1,.75,at.y))*mix(.72,1.,smoothstep(0.,.4,edge))*mix(.80,1.,smoothstep(0.,.5,top-at.y));c=c*(${DIM}+l*1.15);c/=1.+.28*c;
  if(kind==3){vec2 q=(at.zy-vec2(${f(PANE[0])},${f(PANE[2])}))/vec2(${f(PANE[1]-PANE[0])},${f(PANE[3]-PANE[2])}),w=vec2(${f(PANE[1]-PANE[0])},${f(PANE[3]-PANE[2])}),m2=q*w,px=max(fwidth(at.zy),1e-4),b=max(-m2,m2-w);float out_=max(b.x,b.y);
   // A soft violet shade on the wall around it.
   c*=mix(vec3(1),vec3(.62,.52,.78),.75*exp(-max(out_,0.)*7.));
   if(out_<.004){/* the sky lies far behind the glass */vec3 r=at-eye;vec2 far_=r.zy/max(r.x,.2)*1.2;c=night(q+far_/w,px*1.6);c=c*c*1.5+l*.03;c+=vec3(.03,.025,.045)*smoothstep(.10,.0,-out_);}}}
 o=vec4(grain(mix(c,gloom(away),away),.045),1);}`];
// How far a point is from the outline of a cross, below zero inside. p: metres from its middle, and height.
const RIM=CROSSES.map((c,i)=>`const vec2 C${i}[${c.half.length}]=vec2[${c.half.length}](${c.half.map(p=>`vec2(${p.map(f)})`)});float rim${i}(vec2 p){p.x=abs(p.x);float d=9.,s=1.;for(int i=1;i<${c.half.length};i++){vec2 a=C${i}[i-1],e=C${i}[i]-a,w=p-a,b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));if((a.y>p.y)!=(a.y+e.y>p.y)&&p.x<a.x+(p.y-a.y)*e.x/e.y)s=-s;}return s*sqrt(d);}`).join('\n');
const SLABS=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;out vec2 q;flat out int kind;void main(){at=v;nor=n;q=a.xy;kind=int(a.z+.5);vec3 r=v-eye;${PLACE}}`,
// kind: 0 to 2 the faces of the crosses, 3 to 5 their rims, 6 the brass curtain rod, 7 the window frame.
`in vec3 at,nor;in vec2 q;flat in int kind;out vec4 o;${SCRATCH}${CROSSLIGHT}${RIM}
float rough(vec2 p){return textureLod(lawnS,p,1.).r*.65+textureLod(lawnS,p*2.7+.4,0.).r*.35;}
// Broken stone: how far from the nearest crack (0 on it), and a number of its own for each piece.
vec2 broken(vec2 p){p+=(textureLod(lawnS,p*.21,1.).rg-.5)*.7;ivec2 k=ivec2(floor(p));vec2 g=fract(p);float a=9.,b=9.,own=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec4 h=texelFetch(grainS,(k+ivec2(x,y))&255,0);vec2 w=vec2(x,y)+h.xy-g;float d=dot(w,w);if(d<a){b=a;a=d;own=h.z;}else b=min(b,d);}return vec2(sqrt(b)-sqrt(a),own);}
void main(){${THROUGH}vec3 c;float s=0.;
 if(kind==6){vec3 n=normalize(nor),e=normalize(eye-at);c=mix(vec3(.22,.13,.07),vec3(.80,.66,.38),smoothstep(-.5,.9,dot(n,normalize(vec3(-.5,.7,-.3)))))+pow(max(0.,dot(reflect(-e,n),normalize(vec3(-.5,.7,-.3)))),24.)*vec3(1.,.95,.8);c*=${DIM}*2.+crossLight(at)*1.3;}
 else if(kind==7){vec3 n=normalize(nor);c=vec3(.66,.62,.74)*(.62+.30*n.y-.16*n.x+.10*n.z);c*=${DIM}*1.6+crossLight(at)*1.1;}
 // The rim is rough hewn and burns from within: nearly white where it faces you, deeper in color where it turns away, with chips and cracks that glow darker. q: along the outline, and across it.
 else if(kind>2){vec3 cut_=normalize(cross(dFdx(at),dFdy(at)));float k=mix(abs(dot(normalize(nor),normalize(eye-at))),abs(dot(cut_,normalize(eye-at))),.75),face_=.5+.5*dot(cut_*sign(dot(cut_,eye-at)),normalize(vec3(-.5,.75,-.45)));k=smoothstep(.12,.92,k)*(.45+.55*smoothstep(.0,.6,abs(dot(normalize(nor).xz,vec2(${FACE.map(f)})))));c=kind==3?mix(vec3(.90,.26,.86),vec3(1.,.88,1.),k):kind==4?mix(vec3(.98,.16,.88),vec3(1.,.72,1.),k):mix(vec3(.24,.22,.95),mix(vec3(.60,.70,1.),vec3(.93,.86,1.),smoothstep(.7,1.,k)),k);
  float size=kind==3?1.:2.1,a=rough(q*vec2(.9,1.6)*size),b=rough(q.yx*vec2(1.1,2.3)*size+.37),chip=smoothstep(.60,.74,a),crack=smoothstep(.045,.0,abs(b-.5))*smoothstep(.40,.55,a);
  c*=1.-.62*chip*vec3(.45,1.,.55);c*=1.-.60*crack*vec3(.5,1.,.6);if(kind>3)c*=1.3;c*=mix(vec3(.62,.34,.66),vec3(1.12),smoothstep(.30,.85,face_))*(.88+.35*b);}
 // The scratched middle, set back between the rims, which throw their light on it.
 else{s=scratch(vec2(q.x*.9+q.y*.03+float(kind)*.3,q.y*.29+.2));float t=textureLod(lawnS,q*vec2(2.3,.35),1.).r,d,big=kind==0?1.:2.2,v1=rough(q*vec2(.6,.45)*big+.61);vec2 st=broken(q*vec2(13.,7.5)*big+float(kind)*17.);float vein=smoothstep(.16*(.35+v1),.02,st.x)*smoothstep(.30,.56,v1),pit=(.35+.75*st.y)*smoothstep(.0,.22,st.x);
  if(kind==0){d=-rim0(q);if(d<${f(CROSSES[0].rim*.5)})discard;d-=${f(CROSSES[0].rim)};vec3 core=mix(vec3(.040,.014,.042),vec3(.150,.075,.150),smoothstep(2.2,1.2,q.y)*(.35+.65*t));core=mix(core,core*1.5+.022,.6*smoothstep(.3,.8,s));c=core*(.35+.9*pit)+vec3(1.,.34,.92)*(exp(-max(d,0.)*30.)*(.45+.75*pit)+vein*.95);}
  else if(kind==1){d=-rim1(q);if(d<${f(CROSSES[1].rim*.5)})discard;d-=${f(CROSSES[1].rim)};vec3 core=mix(vec3(.17,.0,.18),vec3(.80,.02,.80),smoothstep(.28,.75,t*.65+s*.55));c=core*(.45+.8*pit)+vec3(1.,.22,.90)*(exp(-max(d,0.)*90.)*.7+vein*.8);}
  else{d=-rim2(q);if(d<${f(CROSSES[2].rim*.5)})discard;d-=${f(CROSSES[2].rim)};vec3 core=mix(vec3(.10,.055,.52),vec3(.17,.10,.74),t);core=mix(core,vec3(.62,.08,.66),.75*smoothstep(.52,.85,s));c=core*(.45+.8*pit)+vec3(.45,.45,1.)*(exp(-max(d,0.)*90.)*.7+vein*.8);}}
 // The grass takes their feet.
 if(kind<6)c*=smoothstep(-.02,.16,at.y);o=vec4(grain(mix(c,gloom(away),away),.03),1);}`];
// The glow in the air around each cross: a quad in its plane, and one across it for when you stand beside it (kind 3 to 5), laid over everything behind them. q: metres from its middle, and height.
const HALO=[SLABS[0].replaceAll('kind','side_'),`in vec3 at,nor;in vec2 q;flat in int side_;out vec4 o;${RIM}
void main(){${THROUGH}int kind=side_%3;float d;if(side_>2){vec2 b=vec2(abs(q.x),q.y)-(kind==0?vec2(${[CROSSES[0].thick/2,CROSSES[0].half[0][1]].map(f)}):kind==1?vec2(${[CROSSES[1].thick/2,CROSSES[1].half[0][1]].map(f)}):vec2(${[CROSSES[2].thick/2,CROSSES[2].half[0][1]].map(f)}));d=length(max(b,0.))+min(max(b.x,b.y),0.);}else d=kind==0?rim0(q):kind==1?rim1(q):rim2(q);if(d<0.)discard;float w=kind==0?.95:.55,k=max(0.,1.-d/w),g=k*k*(.50*exp(-d*(kind==0?3.2:6.))+.75*exp(-d*(kind==0?26.:44.)))*(kind==0?1.:1.55);g*=smoothstep(-.02,.22,at.y)*(1.-away)*(.97+.03*sin(time*1.3+float(kind)*2.));float turn=abs(dot(normalize(nor.xz),normalize(eye.xz-at.xz)));g*=side_>2?smoothstep(.72,.98,turn):smoothstep(.05,.6,turn);
 vec3 c=kind==0?vec3(1.,.42,.98):kind==1?vec3(1.,.22,.95):mix(vec3(.40,.50,1.),vec3(.22,.28,1.),smoothstep(.0,.10,d));o=vec4(c*g,g*.55);}`];
// The curtains: two sheer cloths gathered on the rod, which a breeze lifts off the window although it is closed. Each copy is one strip from top to hem; t: 0 to 1 downwards, s: across its cloth.
const ROD=.15,STRIPS=52,ROWS=26,CURTAIN=[`uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;out vec2 st;
vec3 cloth_(float side,float s,float t){float half_=${f((PANE[1]-PANE[0])/2+.09)},in_=side>.5?1.-s:s,ph=side*2.4,low=t*sqrt(t);
 // Gusts come and go, and run down the cloth as waves.
 float gust=.55+.45*sin(time*.37+ph)*sin(time*.23+1.),wave=sin(time*1.15-t*3.4+s*2.2+ph)*.055+sin(time*1.9-t*5.5-s*3.+ph)*.018;
 float fold=sin(s*47.+1.3*sin(s*11.+ph)+.8*t*sin(s*7.+ph)+low*.7*sin(time*.6+s*4.))*mix(.014,.034,t)+sin(s*21.+ph+t)*.010*t;
 // The loose inner edge lifts the most, and opens a little towards the hem.
 float lift=low*gust*(.12+.10*in_*in_+wave*(.8+.7*in_));
 float z=${f(PANE[0]-.09)}+side*half_+s*half_+(side*2.-1.)*low*in_*(.05+.05*gust)+low*gust*.030*sin(time*.8-t*2.+ph);
 return vec3(${f(ROOM.x1-ROD)}-fold-max(lift,-.02),mix(${f(PANE[3]+.105)},${f(PANE[2]-.24)}+.25*lift+.012*sin(s*19.+ph),t),z);}
void main(){int i=gl_InstanceID;float side=float(i/${STRIPS}),s=float(i%${STRIPS}+(gl_VertexID&1))/${STRIPS}.,t=float(gl_VertexID>>1)/${ROWS}.;st=vec2(s,t);at=cloth_(side,s,t);nor=cross(cloth_(side,s,t+.01)-at,cloth_(side,s+.004,t)-at);vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor;in vec2 st;out vec4 o;${CROSSLIGHT}
void main(){${THROUGH}vec3 n=normalize(nor),e=normalize(eye-at);float turn=abs(dot(n,e));
 // Sheer: the more cloth you look through, the whiter it is, so every fold draws its own line. Doubled at the hems and where it is gathered.
 float hem=max(smoothstep(.962,.968,st.y),max(smoothstep(.035,.02,st.y),max(smoothstep(.022,.016,st.x),smoothstep(.978,.984,st.x)))),a=1.-pow(mix(.72,.50,hem),1./max(turn,.16));
 float thread=textureLod(lawnS,at.zy*vec2(3.1,.35),1.).r;a*=.86+.28*thread;
 vec3 c=mix(vec3(.50,.44,.66),vec3(.98,.95,1.),smoothstep(-.6,.9,dot(n*sign(dot(n,e)),normalize(vec3(-.6,.45,-.5)))))*1.;c=c*(${DIM}*2.6+crossLight(at)*1.25);a=clamp(a,0.,.92)*(1.-away);o=vec4(c*a,a);}`];
// The black grass. root: x, z, height, turn; tone. Five corners a blade.
const GRASS=[`layout(location=0) in vec4 root;layout(location=1) in float tone;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;out vec3 c;${CROSSLIGHT}${HERSHADE}
void main(){int i=gl_VertexID;float t=i==4?1.:i>1?.55:0.,side=i==4?0.:(i&1)==0?-1.:1.,h=root.z;vec2 off=root.xy-who.xy;h*=1.-.75*who.z*exp(-dot(off,off)*16.);off=root.xy-pet.xy;h*=1.-.6*pet.z*exp(-dot(off,off)*40.);
 vec3 flat_=vec3(cos(root.w),0.,sin(root.w)),lean=vec3(-flat_.z,0.,flat_.x)*(.25+.55*tone);float sway=sin(time*.9+root.x*1.3+root.y*.9)*.07+sin(time*1.7+root.y*2.1)*.03;vec3 r0=vec3(root.x,0.,root.y)-eye;float far=length(r0);
 at=vec3(root.x,0.,root.y)+flat_*side*max(.0045,far*.0011)*(1.-t*.55)+vec3(0,h*t*(1.-.12*tone),0)+(lean*h*t*t)+vec3(sway,0.,sway*.6)*h*t*t;
 vec3 l=crossLight(vec3(at.x,at.y,at.z));c=mix(vec3(.018,.008,.028),mix(vec3(.056,.024,.080),vec3(.27,.075,.33),tone*tone),t)*.22+l*(.03+.62*t*(.35+.65*tone));c*=1.-.65*herShade(root.xy);vec3 r=at-eye;${PLACE}}`,
`in vec3 at,c;out vec4 o;void main(){${THROUGH}o=vec4(grain(mix(c,gloom(away),away),.03),1);}`];
export function createCross({gl,program,fill}){const shell=createKinds({gl,program},SHELL,[[0,1,2,3]],{scratchT:1},false),slab=createKinds({gl,program},SLABS,[[0,1,2,3,4,5,6,7]],{scratchT:1},false),halo=program(...HALO),curtain=program(...CURTAIN),merging=program(...MERGE),grass=program(...GRASS),her=createHer({gl,program,through:THROUGH,place:PLACE,light:CROSSLIGHT});let ready=false,art=null;
 const {x0,x1,half:W,h:H}=ROOM,{half:w,h:L}=WAY,A=Z-W,B=Z+W,h=DOOR.half,T=DOOR.h;
 const walls=(()=>{const d=[],quad=(kind,n,[a,b,c,e])=>{for(const p of [a,b,c,a,c,e])d.push(...p,...n,kind);};
  quad(0,[0,0,1],[[x0,0,A],[x1,0,A],[x1,H,A],[x0,H,A]]);quad(0,[0,0,-1],[[x0,0,B],[x1,0,B],[x1,H,B],[x0,H,B]]);quad(3,[-1,0,0],[[x1,0,A],[x1,0,B],[x1,H,B],[x1,H,A]]);
  for(const [x,o,top,wide,high] of [[x0,w,L,W,H],[IN,h,T,w,L]])for(const [a,b,y] of [[-wide,-o,0],[o,wide,0],[-o,o,top]])quad(0,[1,0,0],[[x,y,Z+a],[x,y,Z+b],[x,high,Z+b],[x,high,Z+a]]);
  for(const s of [-1,1])quad(0,[0,0,-s],[[IN,0,Z+s*w],[x0,0,Z+s*w],[x0,L,Z+s*w],[IN,L,Z+s*w]]);quad(1,[0,1,0],[[HALF,0,Z-h],[IN,0,Z-h],[IN,0,Z+h],[HALF,0,Z+h]]);quad(1,[0,1,0],[[IN,0,Z-w],[x0,0,Z-w],[x0,0,Z+w],[IN,0,Z+w]]);quad(1,[0,1,0],[[x0,0,A],[x1,0,A],[x1,0,B],[x0,0,B]]);
  quad(2,[0,-1,0],[[IN,L,Z-w],[x0,L,Z-w],[x0,L,Z+w],[IN,L,Z+w]]);quad(2,[0,-1,0],[[x0,H,A],[x1,H,A],[x1,H,B],[x0,H,B]]);
  quad(0,[0,-1,0],[[HALF,T,Z-h],[IN,T,Z-h],[IN,T,Z+h],[HALF,T,Z+h]]);for(const s of [-1,1])quad(0,[0,0,-s],[[HALF,0,Z+s*h],[IN,0,Z+s*h],[IN,T,Z+s*h],[HALF,T,Z+s*h]]);return d;})();
 // The crosses: a dark middle on each side, set back (the shader cuts out its outline), and around it a rim with a rounded front and back that stands out.
 const point=(c,u,y,deep)=>[c.x+SIDE[0]*u+FACE[0]*deep,y,c.z+SIDE[1]*u+FACE[1]*deep],slabs=[],air=[];
 CROSSES.forEach((c,k)=>{const wide=Math.max(...c.half.map(p=>p[0])),top=c.half[0][1],t=c.thick/2,put=(d,ps,n,qs,kind)=>{for(const i of [0,1,2,0,2,3])d.push(...ps[i],...n,...qs[i],kind);},box=(u,y)=>[[-u,-.1],[u,-.1],[u,y],[-u,y]];
  for(const s of [-1,1]){const q=box(wide,top);put(slabs,q.map(([u,y])=>point(c,u,y,s*c.back)),[FACE[0]*s,0,FACE[1]*s],q,k);}
  // The whole outline, and at each corner the way in: that far along it for every metre from the edges.
  // Rough hewn: cut into short pieces, each corner knocked in or out a little, now and then a chip (never deeper than the middle reaches, .5 of the rim).
  const rough=(i,j)=>{let t=Math.imul(i*7919+j*104729+k*1299709+17,0x9E3779B1);t=Math.imul(t^t>>>15,0x85EBCA6B);return((t^t>>>13)>>>0)/4294967296;};
  const kind=k+3,plain=[...c.half,...c.half.filter(p=>p[0]).reverse().map(([u,y])=>[-u,y])],line=plain.flatMap((p,i)=>{const r=plain[(i+1)%plain.length],l=Math.hypot(r[0]-p[0],r[1]-p[1]),n=Math.max(1,Math.round(l/(k?.055:.085))),o=[(p[1]-r[1])/l,(r[0]-p[0])/l];return Array.from({length:n},(_,j)=>{const a=(j+(j?(rough(i,j)-.5)*.6:0))/n,h=rough(i+50,j),d=(h>.86?-.42:(h/.86-.5)*.5)*c.rim;return [p[0]+(r[0]-p[0])*a+o[0]*d,p[1]+(r[1]-p[1])*a+o[1]*d];});}),N=line.length,out=line.map((p,i)=>{const r=line[(i+1)%N],l=Math.hypot(r[0]-p[0],r[1]-p[1]);return [(p[1]-r[1])/l,(r[0]-p[0])/l];}),way=line.map((_,i)=>{const m=out[(i+N-1)%N],n=out[i],d=1+m[0]*n[0]+m[1]*n[1];return [-(m[0]+n[0])/d,-(m[1]+n[1])/d];});
  // Across the rim, from its back to its front: how far in, how deep, and which way it faces (outwards, forwards).
  const b=c.rim/2,front=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI;front.push([b-b*Math.cos(a),t-b+b*Math.sin(a),Math.cos(a),Math.sin(a)]);}front.push([c.rim,c.back-.004,-1,0]);const across=[...front.map(([i,d,o,n])=>[i,-d,o,-n]).reverse(),...front];
  for(let i=0;i<N;i++){const j=(i+1)%N,at=(k,[inn,deep],m)=>point(c,line[k][0]+way[k][0]*inn,line[k][1]+way[k][1]*inn,deep*(1+(rough(k,m+200)-.5)*.16)),nor=([,,o,n],k,m)=>{const a=o+(rough(k,m+300)-.5)*.7,b=n+(rough(k,m+400)-.5)*.7;return [SIDE[0]*out[k][0]*a+FACE[0]*b,out[k][1]*a,SIDE[1]*out[k][0]*a+FACE[1]*b];};
   for(let m=1;m<across.length;m++){for(const [e,g] of [[i,m-1],[j,m-1],[j,m],[i,m-1],[j,m],[i,m]])slabs.push(...at(e,across[g],g),...nor(across[g],e,g),line[e][0]+line[e][1],line[e][1]*.6-line[e][0]+g*.045,kind);}}
  const e=k?.55:.95,q=box(wide+e,top+e);put(air,q.map(([u,y])=>point(c,u,y,0)),[FACE[0],0,FACE[1]],q,k);const v=box(t+e,top+e);put(air,v.map(([u,y])=>point(c,0,y,u)),[SIDE[0],0,SIDE[1]],v,k+3);});
 for(const z of [PANE[0]-.12,PANE[1]+.12]){const r=.055,S=12,p=(i,j)=>{const a=i/S*Math.PI,b=j/S*Math.PI*2,n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return [x1-ROD+n[0]*r,PANE[3]+.09+n[1]*r,z+n[2]*r,...n,0,0,6];};for(let i=0;i<S;i++)for(let j=0;j<S;j++)for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])slabs.push(...p(a,b));}
 // The rod between the balls, then the window's frame: bars that stand out from the wall, and a sill.
 for(let j=0;j<8;j++){const p=(j,z)=>{const a=j/4*Math.PI,n=[Math.cos(a),Math.sin(a),0];return [x1-ROD+n[0]*.014,PANE[3]+.09+n[1]*.014,z,...n,0,0,6];},[a,b]=[PANE[0]-.12,PANE[1]+.12];for(const [k,z] of [[j,a],[j+1,a],[j+1,b],[j,a],[j+1,b],[j,b]])slabs.push(...p(k,z));}
 {const bar=(z0,z1,y0,y1,out)=>{const X=x1-out;for(const [n,ps] of [[[-1,0,0],[[X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0]]],[[0,1,0],[[X,y1,z0],[X,y1,z1],[x1,y1,z1],[x1,y1,z0]]],[[0,-1,0],[[X,y0,z0],[X,y0,z1],[x1,y0,z1],[x1,y0,z0]]],[[0,0,-1],[[X,y0,z0],[X,y1,z0],[x1,y1,z0],[x1,y0,z0]]],[[0,0,1],[[X,y0,z1],[X,y1,z1],[x1,y1,z1],[x1,y0,z1]]]])for(const i of [0,1,2,0,2,3])slabs.push(...ps[i],...n,0,0,7);},[a,b,lo,hi]=PANE,m=(a+b)/2,t=(hi-lo)/3;
  bar(a-.06,a+.012,lo,hi+.06,.055);bar(b-.012,b+.06,lo,hi+.06,.055);bar(a,b,hi-.012,hi+.06,.055);bar(a-.10,b+.10,lo-.045,lo+.012,.085);bar(m-.014,m+.014,lo,hi,.03);for(const y of [lo+t,lo+2*t])bar(a,b,y-.014,y+.014,.028);}
 const list=(d,size,parts,order=ix=>ix)=>{const vao=gl.createVertexArray(),{data,ix}=joined(d,size);gl.bindVertexArray(vao);fill(data);let at=0;parts.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,size*4,at*4);at+=n;});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order(ix,data),gl.STATIC_DRAW);gl.bindVertexArray(null);return {vao,n:ix.length};};
 const room=list(walls,7,[3,3,1],(ix,d)=>shell.sort(ix,i=>d[i*7+6])),hard=slabs.length/9,solid=list([...slabs,...air],9,[3,3,3],(ix)=>new Uint32Array([...slab.sort(ix.slice(0,hard),()=>0),...ix.slice(hard)]));
 // The blades: thick along the walls and tall there, low in the middle; the hallway's first, then the room's in no order, so that any number of them is an even lawn.
 const lawn=gl.createVertexArray();let many=0;{let seed=60;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},d=[];
  for(let i=0;i<BLADES;i++){const hall=i<HALLS,near=rnd()<(hall?.30:.20),half=hall?w:W,a=hall?HALF+.05:x0,b=hall?x0:x1;let x=a+rnd()*(b-a),z=(rnd()*2-1)*half;if(near){const e=rnd()**1.7*.38;if(!hall&&rnd()<.5)x=rnd()<.25?x0+e:x1-e;else z=(rnd()<.5?-1:1)*(half-e);}
   if(x<IN)z*=h/w;const e=Math.min(hall?9:Math.min(x1-x,Math.abs(z)<w?9:x-x0),half-Math.abs(z)),clump=.5+.5*Math.sin(x*2.3+Math.sin(z*1.7)*1.6)*Math.sin(z*2.9+x*.8),tall=(hall?.045+.075*rnd():.085+(.08+.13*clump)*rnd())*(1+2.1*Math.exp(-e*7)*rnd()*1.5);
   // None grows through her chair's foot or her shoes, and around the shoes it stays low.
   const p=x-HER.x,q=Z+z-HER.z,left=p*HER.face[1]-q*HER.face[0],on=p*HER.face[0]+q*HER.face[1]+.15,shoe=Math.hypot(left,(on-.61)*.8),low=1-.62*Math.exp(-((shoe/.26)**4));if(Math.hypot(left,on+.03)<.225||Math.abs(left)<.105&&on>.47&&on<.75)continue;const by=Math.min(...CROSSES.map(c=>Math.hypot(x-c.x,Z+z-c.z)-c.half.at(-1)[0]));d.push(x,Z+z,low*tall*(x<IN?.6:1)*(1+1.3*Math.exp(-Math.max(by,0)*6)),rnd()*Math.PI*2,rnd());}
  many=d.length/5;gl.bindVertexArray(lawn);fill(d);for(const [i,n,at] of [[0,4,0],[1,1,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,at);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);}
 // The strip of wall around the doorway, as at the others.
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 const shown=inView=>inView(ROOM.x1-1.1,1.5,Z+2.3,2.5);
 return {rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},
  step(dt,you,still){her.step(dt,you,still);},her:her.now,
  async load({got,url,her:model}){await her.load({got,url:model});const t=await createImageBitmap(await (await got(url)).blob());art=gl.createTexture();gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,art);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,t.width,t.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RED,gl.UNSIGNED_BYTE,t);t.close();gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);},
  // Once the side wall's picture is there: the scratches go into its fourth channel, and their own picture is let go.
  merge(){gl.activeTexture(gl.TEXTURE1);const wall=gl.getParameter(gl.TEXTURE_BINDING_2D),to=gl.createFramebuffer(),was=gl.getParameter(gl.FRAMEBUFFER_BINDING),view=gl.getParameter(gl.VIEWPORT);
   gl.bindFramebuffer(gl.FRAMEBUFFER,to);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,wall,0);gl.viewport(0,0,...SIDEPX);gl.colorMask(false,false,false,true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindVertexArray(null);
   gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,art);gl.useProgram(merging);gl.uniform1i(merging.u.scratchT,UNIT);gl.drawArrays(gl.TRIANGLES,0,3);gl.colorMask(true,true,true,true);gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,was);gl.viewport(...view);gl.deleteFramebuffer(to);gl.deleteTexture(art);art=null;
   gl.activeTexture(gl.TEXTURE1);gl.generateMipmap(gl.TEXTURE_2D);ready=true;},
  draw({set,inView,eye,tall}){if(!ready)return;her.draw({set,inView,eye,tall});if(shown(inView)){gl.bindVertexArray(solid.vao);slab.draw(set,()=>{});}
   gl.bindVertexArray(room.vao);shell.draw(set,()=>{});/* black blades on black ground: from far off nobody sees them */if(eye[0]>HALF-7){set(grass);gl.bindVertexArray(lawn);/* fewer of them from outside, all once you are in */gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,5,Math.min(many,Math.round(12500+(many-12500)*Math.max(0,Math.min(1,(eye[0]-HALF)/(ROOM.x0-HALF))))));}},
  // What is seen through comes after everything solid.
  over({set,inView}){if(!ready||!shown(inView))return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(inView(ROOM.x1-.2,1.95,(PANE[0]+PANE[1])/2,1.6)){set(curtain);gl.bindVertexArray(null);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*ROWS+2,2*STRIPS);}set(halo);gl.bindVertexArray(solid.vao);gl.drawElements(gl.TRIANGLES,solid.n-hard,gl.UNSIGNED_INT,hard*4);gl.depthMask(true);gl.disable(gl.BLEND);}};}
