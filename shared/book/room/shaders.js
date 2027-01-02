// The room's measures and everything its light is made of: the shader text for walls, desk and toys. grass.js has the lawn's own,
// and light.js makes the small pictures of shade these read: lawnS (the lawn's looks), windS (gusts and drifting shade), toyS (the desk top).
import {DJ} from './dj-rig.js';
import {FAIRY} from './fairy-parts.js';
import {COUCH} from './couch-rig.js';
import {PLUSH} from './plush-rig.js';
import {TABLE,DARREN} from './darren-rig.js';
export const HALF=6.5,TALL=5,EYE=1.65,DESK={x:0,z:4,w:1.7,d:1,h:.76},FOV=64*Math.PI/180;
// The chair: how far its middle stands to the side of the desk's and out from its front edge, how far it is turned (0 faces away from the desk),
// how much room it takes up all around, how high its seat and its back are, and where the back stands behind the middle.
export const CHAIR={x:1.02,out:.5,turn:-1.02,r:.42,seat:.5,h:1.24,back:-.27};
// The mirror on the end wall: its middle, half its width, where the glass starts, and where its round top begins. From MIRROR.half above that it ends.
export const MIRROR={x:0,half:.62,low:.16,arch:1.72};
// The doorway in the right-hand wall: its middle, half its width, its height, and how thick the wall is there. What lies behind it is castle.js. Straight across, in the left-hand wall, is one just like it, to bubble.js.
export const DOOR={z:11,half:1.2,h:2.9,deep:.25};
// The middle of the third doorway, the same size, in the right-hand wall past the DJ: the bathtub room (bath.js).
export const BATHZ=30;
// And of the fourth, in the left-hand wall past Darren and clear of the dark room: the mermaid room (mermaid.js).
export const MERZ=52;
// The fifth, in the right-hand wall again, past the bathtub room: the bedroom (bed.js). All behind that wall from BEDFROM on is its.
export const BEDZ=44,BEDFROM=38;
// The sixth, past the bedroom: the bunny woman's room with the glowing crosses (cross.js). All behind that wall from CROSSFROM on is its.
export const CROSSZ=60,CROSSFROM=52;
// The seventh, in the left-hand wall past the mermaid: the star pool room (star.js). All behind that wall from POOLFROM on is its.
export const POOLZ=66,POOLFROM=61;
// The eighth, past the star pool: straight outside, to the car wash (car-wash.js). All behind that wall from WASHFROM on is its.
export const WASHZ=84,WASHFROM=69.5;
// One light: high on the left, a little behind the desk, where the painted sky is brightest. SLOPE is how far a shadow falls for each meter of height.
export const SUN=(v=>v.map(n=>n/Math.hypot(...v)))([-.6,.7,-.42]),SLOPE=[SUN[0]/SUN[1],SUN[2]/SUN[1]],LAWN=32,WIND=128;
const f=n=>n.toFixed(4),v3=a=>`vec3(${a.map(f)})`,v2=a=>`vec2(${a.map(f)})`,RUN=Math.hypot(...SLOPE);
export const COMMON=`uniform vec3 eye;uniform vec2 size;uniform float time,grainT;uniform highp sampler2D grainS;uniform sampler2D lawnS,windS;uniform vec2 deskHalf;uniform vec4 who,perch,pet;uniform vec3 filmA,filmB,filmC;
const vec3 SUN=${v3(SUN)};const vec2 SLOPE=${v2(SLOPE)},DESK=${v2([DESK.x,DESK.z])};const vec4 DJT=vec4(${[DJ.x+.36,DJ.z+.035,.6,.62].map(f)}),COUCHT=vec4(${[COUCH.x+.14,COUCH.z+.06,COUCH.deep-.02,COUCH.wide-.14].map(f)}),STASHT=vec4(${[TABLE.x,TABLE.z,TABLE.rx,TABLE.rz].map(f)}),SOCKST=vec4(${[DARREN.x+.44,DARREN.z,.08,.15].map(f)});
// The room stays bright around you; further on the light gives out, to a murky teal and then a dim slate, never black.
float fogged(float d){return 1.-exp(-max(0.,d-9.)/27.);}vec3 gloom(float f){return mix(vec3(.38,.48,.49),vec3(.225,.235,.3),smoothstep(.45,.97,f));}
vec3 turf(float k){return k<.33?mix(vec3(.25,.07,.27),vec3(.46,.13,.46),max(k,0.)/.33):k<.66?mix(vec3(.46,.13,.46),vec3(.68,.28,.64),(k-.33)/.33):mix(vec3(.68,.28,.64),vec3(.9,.48,.86),min(1.,(k-.66)/.34));}
vec3 grassHaze(vec3 c,float d){float f=fogged(d);return mix(mix(c,vec3(.29,.12,.31),min(1.,f*1.1)),gloom(f),smoothstep(.5,1.,f));}
vec3 grade(vec3 c){c=min(c,1.);return mix(c,c*c*(3.-2.*c),.28);}
// x: gust, y: how much light the drifting shade lets through. Both ride the same wind.
vec2 wind(vec2 p){vec2 w=textureLod(windS,vec2(p.x-time*1.75,p.y+time*.35)/${f(WIND)},0.).rg;return vec2(w.x,mix(.76,1.,smoothstep(.2,.68,w.y)));}
// perch: where the chair is right now and the cosine and sine of its turn (chair.js moves it). The chair's middle, a direction as the chair sees it (z is where it faces), and how much light gets past its seat and its back to a point.
vec2 chairAt(){return perch.xy;}
vec2 seated(vec2 d){return vec2(d.x*perch.z-d.y*perch.w,d.x*perch.w+d.y*perch.z);}
float perched(vec3 p){vec2 q=seated(p.xz-chairAt()),LEAN=seated(SUN.xz);if(abs(LEAN.y)<.02)LEAN.y=.02;float h=${f(CHAIR.seat-.09)}-p.y,t=(${f(CHAIR.back-.03)}-q.y)/LEAN.y,a=0.,b=0.;
 if(h>0.){vec2 s=vec2(.02+.16*h),k=smoothstep(-s,s,vec2(.37,.3)-abs(q+LEAN*h/SUN.y));a=k.x*k.y;}
 if(t>.12){vec2 s=vec2(.02+.1*t),k=smoothstep(-s,s,vec2(.31,.4)-abs(vec2(q.x+LEAN.x*t,p.y+SUN.y*t-.84)));b=k.x*k.y*smoothstep(.12,.24,t);}
 return 1.-.92*max(a,b);}
// How much of the light gets past the desk to a point below its top: the board first, then the four legs. Shadows soften with distance.
float past(vec3 p){float h=${f(DESK.h-.02)}-p.y;if(h<=0.)return 1.;vec2 q=p.xz-DESK,c=q+SLOPE*h,s=vec2(.02+.17*h),k=smoothstep(-s,s,deskHalf-abs(c));
 vec4 x=vec4(-1,1,-1,1)*(deskHalf.x-.09)-q.x,z=vec4(-1,-1,1,1)*(deskHalf.y-.09)-q.y,a=x*${f(SLOPE[0]/RUN)}+z*${f(SLOPE[1]/RUN)},b=abs(x*${f(SLOPE[1]/RUN)}-z*${f(SLOPE[0]/RUN)}),w=.012+.11*max(a,0.),l=(1.-smoothstep(.045-w,.045+w,b))*smoothstep(-.04,.04,a)*step(a,vec4(h*${f(RUN)}));
 return perched(p)*(1.-max(k.x*k.y,.85*max(max(l.x,l.y),max(l.z,l.w))));}
// The desk and the chair also hide the sky from the grass right beneath them, and so do the person and Otis (pet: where he is, and how much of him is there).
// Darren's flower table: 1 at the edge of its petals, less within, a lot where it is far.
const vec2 PETAL[5]=vec2[5](${TABLE.petals.map(v2).join()});
float petals(vec2 p){float d=9.;vec2 q=p-STASHT.xy;if(dot(q,q)<2.)for(int i=0;i<5;i++){q=(p-PETAL[i])/STASHT.zw;d=min(d,dot(q,q));}return d;}
float under(vec2 p){float b=petals(p),y=max(length(p-${v2([FAIRY.x,FAIRY.z])})-.58,0.);vec2 c=max(abs(p-COUCHT.xy)-COUCHT.zw,0.),a=max(abs(p-SOCKST.xy)-SOCKST.zw,0.),j=max(abs(p-DJT.xy)-DJT.zw,0.),d=max(abs(p-DESK)-deskHalf+.2,0.),w=p-who.xy,s=p-chairAt(),v=(p-${v2([PLUSH.x,PLUSH.z])})*${v2([1/PLUSH.deep,1/PLUSH.wide])};return (1.-.55*smoothstep(1.5,.5,dot(v,v)))*(1.-.5*exp(-y*y*10.))*(1.-.5*exp(-dot(j,j)*9.))*(1.-.62*exp(-dot(c,c)*11.))*(1.-.52*smoothstep(2.3,.35,b))*(1.-.3*exp(-b*30.))*(1.-.4*exp(-dot(a,a)*70.))*(1.-.5*exp(-dot(d,d)*9.))*(1.-.5*exp(-dot(s,s)*7.))*(1.-.4*who.z*exp(-dot(w,w)*8.))*(1.-.45*pet.z*exp(-dot(p-pet.xy,p-pet.xy)*14.));}
// The shadow the person throws over the lawn: long, and softer towards the head. who: where they stand, and how much of them is there.
float thrown(vec2 p){vec2 d=p-who.xy,S=SLOPE*1.5;float t=clamp(-dot(d,S)/dot(S,S),0.,1.);return 1.-.6*who.z*(1.-smoothstep(.04,.3+.2*t,length(d+S*t)));}
// The light that spills out of the doorways: pink on the right, pale on the left, blue from the bathtub room, white from the bedroom, pink from the crosses, cyan from the mermaid's deep blue from the star pool and pink from the car wash.
vec3 spill(vec3 p){vec2 w=max(abs(vec2(p.z-${f(DOOR.z)},p.y-${f(DOOR.h/2)}))-${v2([DOOR.half,DOOR.h/2])},0.),b=vec2(max(abs(p.z-(p.x>0.?p.z>${f(CROSSFROM)}?${f(CROSSZ)}:p.z>${f(BEDFROM)}?${f(BEDZ)}:${f(BATHZ)}:p.z>${f(WASHFROM)}?${f(WASHZ)}:p.z>${f(POOLFROM)}?${f(POOLZ)}:${f(MERZ)}))-${f(DOOR.half)},0.),w.y);float x=${HALF}-abs(p.x);return (p.x>0.?vec3(.17,.01,.19):vec3(.15,.11,.13))*exp(-(dot(w,w)*1.6+x*x*.35))+(p.x>0.?p.z>${f(CROSSFROM)}?vec3(.20,.03,.17):p.z>${f(BEDFROM)}?vec3(.15,.14,.17):vec3(.01,.09,.21):p.z>${f(WASHFROM)}?vec3(.20,.07,.19):p.z>${f(POOLFROM)}?vec3(.03,.06,.24):vec3(.0,.16,.20))*exp(-(dot(b,b)*1.6+x*x*.35));}
vec3 grain(vec3 c,float a){// No grain in the small picture for shiny floors: blown up there it crawls over them in blotches.
 if(grainT<0.)return c;
 // First the room's own finish (LOOKS in glow.js; all zero at the desk), then the grain, so grain is never colored or deepened.
 c=max(c,0.);float l=min(1.,dot(c,vec3(.3,.55,.15)));vec3 m=min(c,1.);c+=(m*m*(3.-2.*m)-m)*filmA.x;c=max(vec3(0),c+(c-l)*filmA.y);c+=filmB*(1.-l)*(1.-l)+filmC*l*l;vec2 v=gl_FragCoord.xy/size-.5;c*=1.-filmA.z*smoothstep(.12,.62,dot(v,v)*1.25);
 vec4 n=texelFetch(grainS,ivec2(floor(gl_FragCoord.xy*900./size.y)+grainT*vec2(17.,31.))&255,0);return c+(n.a*2.-1.)*a+(n.rgb-.5)*.035;}`;
// Light on the lawn: the sky's cool light, less of it deep down, and the lamp's warm light where it reaches.
export const LAWNLIGHT=`vec3 lit(vec3 c,float sky,float sun){return c*(vec3(.6,.56,.68)*sky+vec3(1.18,1.02,.86)*sun);}`;
export const WALLS=['layout(location=0) in vec3 v;uniform vec3 R,U,D;uniform vec2 tanF;uniform float layer;void main(){vec3 r=v-eye;float z=dot(r,D);gl_Position=layer<.5?vec4(v.xy,1,1):vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}',LAWNLIGHT+`out vec4 o;uniform vec3 R,U,D;uniform vec2 tanF;uniform sampler2D endT,sideT,ceilT;
void main(){vec2 q=gl_FragCoord.xy/size*2.-1.;vec3 d=D+R*q.x*tanF.x+U*q.y*tanF.y;float big=1e5,tx=abs(d.x)<1e-5?big:((d.x>0.?${HALF}:-${HALF})-eye.x)/d.x,ty=d.y>1e-5?(${TALL}.-eye.y)/d.y:d.y<-1e-5?-eye.y/d.y:big,tz=d.z<-1e-5?-eye.z/d.z:big,t=min(tx,min(ty,tz));vec3 p=eye+d*min(t,4000.);float far=length(d)*t;vec3 c;
 // The ground between the blades: as dark as their roots up close, and the lawn's own middle color where blades are too small to draw.
 if(t==ty&&d.y<0.){float lod=max(0.,log2(far*far*.012+.01)),away=smoothstep(5.,34.,far);vec4 m=textureLod(lawnS,p.xz/${f(LAWN)},lod);float s=wind(p.xz).y*thrown(p.xz);
  c=grassHaze(grade(lit(turf(.2+m.r*.6),mix(.72,.92,away)*under(p.xz),mix(.2,.62,away)*s*(.7+.6*m.b)))+spill(p),far);}
 else{vec2 e=vec2((p.x+${HALF})/13.,(${TALL}.-p.y)/${TALL}.),s=vec2(p.z/26.+(d.x>0.?.43:0.),e.y),l=vec2(p.z/26.+.2,e.x),lx=dFdx(l),ly=dFdy(l),ex=dFdx(e),ey=dFdy(e);
  c=t==tz?textureGrad(endT,e,ex,ey).rgb:t==tx?textureGrad(sideT,s,vec2(lx.x,ex.y),vec2(ly.x,ey.y)).rgb:textureGrad(ceilT,l,lx,ly).rgb;
  // Shade gathers where two sides meet; the grass keeps light off the walls' feet and throws its purple back up at them.
  vec4 n=vec4(${HALF}-abs(p.x),p.z,${TALL}.-p.y,p.y);if(t==tx)n.x=9.;else if(t==tz)n.y=9.;else n.z=9.;n=exp(-n*vec4(1.3,1.3,1.5,1.5));
  vec3 g=p-vec3(-4.4,5.,.9);float glow=1./(1.+dot(g,g)*.075),face=t==tx?(d.x>0.?1.03:.87):t==tz?.93:.96;
  c*=(face-.03+.27*glow)*(1.-.24*n.x)*(1.-.24*n.y)*(1.-.22*n.z)*mix(vec3(1),vec3(.86,.62,.88),n.w)*(1.-.35*n.w*n.w*n.w*n.w);c+=vec3(.15,.13,.07)*glow*glow;
  // The mirror's frame shades the wall around it.
  if(t==tz){vec2 m=vec2(abs(p.x-${f(MIRROR.x)}),p.y-${f(MIRROR.arch)});float d=m.y>0.?length(m)-${f(MIRROR.half)}:max(m.x-${f(MIRROR.half)},${f(MIRROR.low-MIRROR.arch)}-m.y);c*=1.-.42*exp(-max(d-.05,0.)*15.);}
  float f=fogged(far);c=mix(grade(c)+(t==tx?spill(p):vec3(0)),gloom(f),f);}
 o=vec4(grain(c,.075),1);}`];
export const WOOD=[`layout(location=0) in vec3 v;layout(location=1) in vec4 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform float flat_;out vec4 q;out vec3 at;out float far;void main(){q=a;at=v;vec3 p=v;if(p.y>${DESK.h})p.y=${DESK.h}+(p.y-${DESK.h})*flat_;vec3 r=p-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
 `in vec4 q;in vec3 at;in float far;out vec4 o;uniform sampler2D deskT,woodT,toyS;uniform float up;
void main(){bool wood=q.w>1.5;vec4 t=wood?vec4(texture(woodT,q.xy).rgb,1):texture(deskT,q.xy);vec3 n=normalize(cross(dFdx(at),dFdy(at))),e=normalize(eye-at);if(dot(n,e)<0.)n=-n;if(t.a<.02)discard;float f=fogged(far);vec3 c=t.rgb/t.a*q.z;
 // Lit only once you are up: the lamp, the sky, and purple from the grass below. toyS holds the toys' shadows and how much sky they hide.
 vec3 l=vec3(.5,.55,.6)*(.75+.25*n.y);float sun=max(0.,dot(n,SUN));vec2 s=vec2(0);if(at.y<${f(DESK.h-.045)}){sun*=past(at);l*=mix(.6,1.,smoothstep(.1,.6,at.y));}else if(at.y<${f(DESK.h+.004)}&&n.y>.5)s=textureLod(toyS,(at.xz-DESK)/deskHalf*.49+.5,0.).rg;
 l=l*(1.-.8*s.g)+vec3(1.02,.92,.78)*sun*(1.-s.r)+vec3(.42,.17,.42)*max(0.,.6-n.y)*(1.-smoothstep(.2,1.,at.y));l*=wood?1.62:.86;if(wood){c+=up*vec3(.2,.23,.2)*(.25+t.g*2.)*pow(max(0.,dot(reflect(-e,n),normalize(SUN+vec3(0,-.25,-.25)))),7.)*(1.-s.r)*(1.-.7*s.g);}
 c=mix(c,grade(c*l),up);o=vec4(grain(mix(c,gloom(f),f),.045*up)*t.a,t.a);}`];
const PLACE=`uniform vec3 R,U,D,foot;uniform vec2 tanF,pivot;uniform float lie,turn_,flat_,wide,drop;out float far;
vec3 around(vec3 v){float L=sin(lie),K=cos(lie),w=v.z*flat_;return vec3(v.x,v.y*K+w*L,w*K-v.y*L);}vec3 spun(vec3 p){float C=cos(turn_),S=sin(turn_);return vec3(p.x*C-p.z*S,p.y,p.x*S+p.z*C);}
vec3 stand(vec3 v){vec3 p=around(v)*wide;p.y-=drop;p.x-=pivot.x;p.z-=pivot.y;return spun(p)+foot;}
vec3 set(vec3 v){vec3 s=stand(v),r=s-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);return s;}`;
export const TOY=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in uvec4 c;${PLACE}flat out uvec4 cols;out vec3 q,side;
void main(){q.z=set(v).y-${f(DESK.h)};cols=c;int k=gl_VertexID&3;q.xy=vec2(k==1||k==2?2.:0.,k>1?2.:0.);side=spun(around(n));}`,
`flat in uvec4 cols;in vec3 q,side;out vec4 o;uniform vec3 foot;uniform float up,pass,card;vec3 un(uint c){return vec3(float(c&255u),float(c>>8&255u),float(c>>16&255u))/255.;}
void main(){vec3 ray=eye-foot;float far=length(ray),f=fogged(far);vec3 n=normalize(side),e=ray/far;
 // Glass: nearly clear face on, milky at the edge, with a bright window and a thin glint in it.
 if(pass>.5){if(!gl_FrontFacing)n=-n;float g=abs(dot(n,e)),m=clamp(card+(1.-g)*(1.-g)*.8+.75*pow(max(0.,dot(n,normalize(SUN+e*.9))),60.),0.,.95)*(gl_FrontFacing?1.:.45);vec3 c=mix(vec3(.5,.62,.57),vec3(.86,.95,.91),smoothstep(.1,.75,g)*.6+.4*max(0.,n.y));c=mix(c,vec3(1),smoothstep(.55,.95,m));o=vec4(mix(c,gloom(f),f),1)*m*up;return;}
 uvec2 h=q.y<1.?cols.xy:cols.zw;vec3 near=un(q.x<1.?h.x:h.y),all=(un(cols.x)+un(cols.y)+un(cols.z)+un(cols.w))*.25;vec2 w=fwidth(q.xy);vec3 c=mix(near,all,smoothstep(.5,1.1,max(w.x,w.y)));
 // The lamp from its side, the sky from above, the desk's warm brown from below, and darker close to the wood.
 float s=dot(n,SUN),face=abs(dot(n,e));vec3 l=mix(vec3(.46,.37,.41),vec3(.6,.68,.73),.5+.5*n.y)*(1.-.42*exp(-max(q.z,0.)*45.))+vec3(.54,.49,.41)*smoothstep(-.25,1.,s);
 // A soft dark edge stands in for the drawings' outline, and the light catches the edge that faces it.
 l*=1.-.3*(1.-smoothstep(.08,.34,face));l+=vec3(.3,.32,.29)*(1.-smoothstep(.1,.5,face))*max(0.,s);
 c=mix(c,grade(c*l),up);o=vec4(grain(mix(c,gloom(f),f),.04*up),1);}`];
export const CARD=[`layout(location=0) in vec4 v;${PLACE}out vec2 q;uniform vec4 span4;void main(){q=v.zw;set(vec3(v.xy,0));}`,`in vec2 q;in float far;out vec4 o;uniform sampler2D deskT;uniform float up;void main(){vec4 t=texture(deskT,q);if(t.a<.02)discard;o=t*up;}`];
// Presses everything on the desk flat along one ray of light, onto a map of the desk top.
export const CAST=[`layout(location=0) in vec3 v;${PLACE}uniform vec2 slope;void main(){far=0.;vec3 p=stand(v);gl_Position=vec4((p.xz-slope*max(0.,p.y-${f(DESK.h)})-DESK)/deskHalf*.98,0,1);}`,'out vec4 o;void main(){o=vec4(1./16.);}'];
