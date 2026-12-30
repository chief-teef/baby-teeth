// The bathtub room and the hallway to it, after the author's picture: walls of swirled glass tiles, cut from the picture itself (bath-tiles.webp, scripts/room/bath-tiles.mjs).
// Its measures, and what stops you there, are in bath-way.js.
import {HALF,DOOR,BATHZ} from './shaders.js';
import {BATH,HALLWAY,TILE,TUB,CATS,TEETH} from './bath-way.js';
import {GLOSS} from './floor.js';
import {createCats} from './bath-cats.js';
import {createSwim,SWELL,WAKE} from './bath-swim.js';
import {createKinds,joined} from './kinds.js';
import {createBake,samplers,UNITS} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=BATHZ,UNIT=21,IN=HALLWAY.x0,MID=[(TUB.x0+TUB.x1)/2,Z];
// How far a place on the floor plan is from the water's edge, and from the outside of the tub.
const EDGES=`float edge_(vec2 p,vec2 a,vec2 b,float r){vec2 q=abs(p-(a+b)*.5)-(b-a)*.5+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}float wetAt(vec2 p){return edge_(p,vec2(${f(TUB.in0)},${f(Z-TUB.wet)}),vec2(${f(TUB.in1)},${f(Z+TUB.wet)}),.55);}float tubAt(vec2 p){return edge_(p,vec2(${f(TUB.x0)},${f(Z-TUB.half)}),vec2(${f(TUB.x1+1)},${f(Z+TUB.half)}),.7);}`;
const THROUGH=`float away=0.;if(eye.x<${f(HALF)}){vec3 g=eye+(at-eye)*(${f(HALF)}-eye.x)/(at.x-eye.x);if(at.x>${f(HALF+.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}))discard;away=fogged(length(g-eye));}`;
// The web of light that ripples through water. u: metres. Its lines gather and part with time, and stand still when time does.
const RIPPLE=`float ripple(vec2 u,float t){vec2 p=mod(u*4.2,6.28318)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x*.005/sin(i.x+s),p.y*.005/cos(i.y+s)));}c=1.17-pow(c*.25,1.4);c*=c;return min(1.5,c*c*c);}`;
// It repeats every meter and a half, so one square of it is worked out each frame (RIPPLES) and read from there: on the walls, in the water, and the wide one below that.
const RIPPLES='vec2 u=uv*6.28318/4.2;o=vec4(vec3(ripple(u,time*.55+3.),ripple(u,time*.6),ripple(u,time*.42+9.))/1.5,1);',WEB='uniform sampler2D rippleS;vec3 web_(vec2 u){return textureLod(rippleS,u*4.2/6.28318,0.).rgb*1.5;}';
// What a polished tile mirrors in direction v (in the hallway you can see on into the room): the colors of the other tiles run together, the bright water, and two rows of lamps overhead, which show only in the shine. All of it a little blurred, as the author wants it.
// spread: how much v fans out within one point of the screen. A lamp smaller than that is drawn wider and dimmer, or it would flash on and off as you walk.
const MIRRORED=`vec3 mirrored(vec3 p,vec3 v,bool hall,float spread,float soft){v+=vec3(lessThan(abs(v),vec3(1e-3)))*2e-3;vec3 lo=vec3(${f(BATH.x0)},0,${f(Z-BATH.half)}),hi=vec3(${f(BATH.x1)},${f(BATH.h)},${f(Z+BATH.half)}),t;
  if(hall){vec3 a=vec3(${f(HALLWAY.x0)},0,${f(Z-HALLWAY.half)}),b=vec3(${f(HALLWAY.x1)},${f(HALLWAY.h)},${f(Z+HALLWAY.half)});t=max((mix(a,b,step(0.,v))-p)/v,0.);if(v.x>0.&&t.x<min(t.y,t.z)){p+=v*t.x;hall=false;}else{lo=a;hi=b;}}
  t=max((mix(lo,hi,step(0.,v))-p)/v,0.);float hit=min(t.x,min(t.y,t.z));vec3 h=p+v*hit;bool flat_=hit==t.y;
 vec2 g=(flat_?h.xz-lo.xz:hit==t.x?h.zy-vec2(${f(Z)},0):h.xy-lo.xy)/${f(TILE)};vec4 m=textureLod(lawnS,g*.021+(hit==t.x?.3:flat_?.6:v.z>0.?.1:.8),2.);
 vec3 c=mix(mix(vec3(.09,.10,.52),vec3(.05,.62,.74),smoothstep(.42,.62,m.r)),vec3(.34,.22,.72),smoothstep(.48,.66,m.g)*.7)*(flat_?.45:1.);
 float down=(${f(TUB.water)}-p.y)/v.y;if(down>0.&&down<hit){vec2 w=p.xz+v.xz*down;c=mix(c,mix(vec3(.25,.22,1.),vec3(.1,.85,.95),.5+.5*sin(w.x*1.9+w.y*2.7+time*.5)),smoothstep(.45,-.45,wetAt(w)));}
 if(flat_&&v.y>0.){vec2 a=abs(vec2(fract((h.x-lo.x)/2.4)-.5,abs(h.z-${f(Z)})-(hall?0.:2.)));if(hall)a.y*=1.5;float wide=soft+min(4.,spread*hit),less=1./(1.+wide*1.1);c+=vec3(2.7,3.,3.2)*less*(1.-.6*less*smoothstep(.2,.5,a.x))*smoothstep(1.+wide,.05-wide*.5,a.y)+vec3(.25,.55,.8)*less*smoothstep(1.9+wide,.3-wide*.3,a.y);}
 return c;}`;
// a: which side it is. 0 walls, 1 floor, 2 ceiling, 3 the doorway's own sides.
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;flat out int kind;
void main(){at=v;nor=n;kind=int(a+.5);vec3 r=v-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,nor;flat in int kind;out vec4 o;uniform vec4 feet;uniform vec2 lifts;uniform vec3 R,D;uniform sampler2D sideT;uniform highp sampler2DArray tileA;${GLOSS}${EDGES}${WEB}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
${MIRRORED}
void main(){${THROUGH}
 vec3 e=normalize(eye-at);float far=length(at-eye),side=at.z-${f(Z)};bool hall=at.x+nor.x*.01<${f(BATH.x0)};vec3 c;
 if(kind==3){float into=at.x-${f(HALF)};c=texture(sideT,vec2(at.z/26.+.43+sign(side)*into/26.,(5.-at.y)/5.)).rgb*(nor.y<-.5?.6:.74)*mix(vec3(1),vec3(.86,.62,.88),exp(-at.y*1.5));c+=vec3(.02,.12,.3)*smoothstep(0.,.25,into);}
 else{bool end=abs(nor.x)>.5;vec3 X=end?vec3(0,0,1):vec3(1,0,0),Y=kind==0?vec3(0,1,0):vec3(0,0,1);
  vec2 p=vec2(end?side:at.x-${f(BATH.x0)},kind==0?at.y:side)/${f(TILE)},cell=floor(p),q=p-cell-.5,dx=dFdx(p),dy=dFdy(p);float key=float(kind)*37.+(end?floor(nor.x+.5)*11.+20.:floor(nor.z+.5)*7.+90.),a=hash(cell+key),b=hash(cell.yx+key+5.3),aa=max(length(fwidth(p))*.7,1e-4);
  // A rounded square: d below zero inside it. Where tiles are only a few dots wide the gaps blur away.
  vec2 k=abs(q)-.27;float d=length(max(k,0.))+min(max(k.x,k.y),0.)-.2,on=1.-smoothstep(-aa,aa,d),thin=smoothstep(.5,.12,aa);
  // Every tile is one of the author's sixteen, turned and flipped its own way. On the floor and overhead mostly the dull purple ones.
  float pick=floor(a*16.);if(kind>0&&b>.3)pick=a<.25?1.:a<.5?4.:a<.75?7.:10.;mat2 T=mat2(b<.5?1.:-1.,0,0,fract(b*7.)<.5?1.:-1.);if(fract(b*13.)<.5)T=mat2(0,T[0][0],T[1][1],0);
  c=textureGrad(tileA,vec3(T*q*.94+.5,pick),T*dx*.94,T*dy*.94).rgb;c*=.82+.36*fract(a*31.);
  // Its edge is bevelled: light catches it above and it darkens below.
  vec2 lean=q*smoothstep(-.12,0.,d)*2.2;vec3 n=normalize(nor+(X*lean.x+Y*lean.y)*thin),h=normalize(e+normalize((hall?vec3(${f((HALLWAY.x0+HALLWAY.x1)/2)},${f(HALLWAY.h+.6)},${f(Z)}):vec3(${f(BATH.x0+5)},${f(BATH.h+.6)},${f(Z)}))-at));
  float edge=smoothstep(-.1,-.02,d)*thin;c*=1.-.45*edge*(.5-.5*n.y);c+=vec3(.5,.75,.95)*pow(max(0.,dot(n,h)),42.)*.55+c*edge*max(0.,n.y)*.5;
  // Navy between them, hot pink where four corners meet.
  vec2 z=.5-abs(q);vec2 at_=floor(p+.5);float pink=(1.-smoothstep(.1,.17+aa,z.x+z.y))*step(.3,hash(at_+key+71.));vec3 gap=mix(vec3(.055,.045,.19),vec3(1.,.1,.72),pink);c=mix(gap,c,mix(.86,on,thin));
  // Polished glass: each tile is a little domed and set a hair askew, so every one catches the room and the lamps its own way.
  // The floor is nearly flat, so the lamps glide over it as one long soft shine: domed like the walls, every tile flashed by itself as you ran.
  float round_=kind==1?.07:.30,skew=kind==1?.012:.07,rim_=(kind==1?.14:.55)*smoothstep(.16,.03,aa);vec3 dome=normalize(nor+(X*(q.x*round_+(a-.5)*skew)+Y*(q.y*round_+(b-.5)*skew)+(X*lean.x+Y*lean.y)*rim_)*thin),v=reflect(-e,dome);v+=nor*max(0.,.03-dot(v,nor));float skim=1.-max(0.,dot(dome,e));skim*=skim;
  if(kind==1)c*=.72;c=mix(c,c*c*1.15,.8*on);c+=(mirrored(at,v,hall,aa*(round_*2.+rim_*3.),kind==1?.7:0.)*(.5+.6*skim)-c*.6*skim)*mix(.8,on,thin);
  if(kind==1){if(sheen>0.){float flat_=1.-abs(at.y-eye.y)/far;c=mix(c,gloss(lean*.012,R,D,2.4)*1.05+c*.12,sheen*on*mix(.55,.9,flat_*flat_));}
   vec2 u=at.xz-feet.xy,w=at.xz-feet.zw,m=at.xz-who.xy;c*=1.-who.z*min(.85,.42*exp(-dot(m,m)*7.)+.7*lifts.x*exp(-dot(u,u)*60.)+.7*lifts.y*exp(-dot(w,w)*60.));}
  if(kind==2)c*=.5;
  // The tub's shade on the floor, and the light its water throws on what stands round it, wandering slowly overhead.
  float past=max(0.,tubAt(at.xz));if(kind==1)c*=1.-.72*exp(-past*7.)-.2*exp(-past*1.5);
  float rip=textureLod(lawnS,at.xz*.09+vec2(time*.006,-time*.004),1.).r;c+=(c+.02)*mix(vec3(.45,.12,.8),vec3(.05,.6,.7),smoothstep(.3,.7,rip))*(kind==2?1.6*smoothstep(.35,.75,rip):.9*exp(-abs(at.y-.8)*1.2))*exp(-past*.9);
  // And the ripples it sends up the walls and over the ceiling.
  float cast_=exp(-past*.55)*(kind==0?exp(-max(0.,at.y-.7)*.42):kind==2?.8:.35);if(cast_>.03)c+=(c*.8+.05)*mix(vec3(.45,.55,1.),vec3(.25,1.,.95),rip)*web_(p*${f(TILE*.62)}+rip*.25).r*cast_*1.5;
  // Shade gathers where two sides meet.
  vec3 g=vec3(end?9.:hall?at.x-${f(HALLWAY.x0)}:min(at.x-${f(BATH.x0)},${f(BATH.x1)}-at.x),kind==0?min(at.y,(hall?${f(HALLWAY.h)}:${f(BATH.h)})-at.y):9.,kind==0&&!end?9.:(hall?${f(HALLWAY.half)}:${f(BATH.half)})-abs(side));g=exp(-g*2.4);c*=(1.-.3*g.x)*(1.-.34*g.y)*(1.-.3*g.z);}
 c=mix(c,gloom(away),away);o=vec4(grain(c,kind==1?.04:.075),1);}`];
// The tub, its water, the cats and teeth, and the rings around them. Colors are the picture's.
const PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
const TUBS=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;void main(){at=v;nor=n;vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor;out vec4 o;uniform vec4 swim,go_;uniform highp sampler2DArray tileA;${EDGES}${WEB}float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){${THROUGH}vec3 e=normalize(eye-at),n=normalize(nor),c;float w=wetAt(at.xz);
 if(at.y<${f(TUB.water+.003)}&&w<.02){// Water: airbrushed clouds of color, pale along the sides. The two cats in it swim (bath-swim.js): the color twists round each as it passes, and the surface lifts around it, most behind it. The whole tub swells slowly.
  vec2 lift=vec2(0),w_=at.xz;float deep=0.;w_.x-=${f(BATH.x0-IN)};for(int i=0;i<2;i++){float k=float(i);vec2 g=at.xz-(i==0?swim.xy:swim.zw),way=i==0?go_.xy:go_.zw;float l=length(g),near_=exp(-l*l*1.1),turn=(k*2.-1.)*2.3*exp(-l*l*.8);
   w_+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*g-g;lift+=g*near_*.20+g/(l+.1)*sin(l*${f(WAKE.close)}-time*${f(WAKE.fast)})*(.045+.22*max(0.,-dot(g,way)/(l+.1)))*exp(-l*${f(WAKE.fade)});deep+=near_;}
  lift-=(${SWELL.map(([a,x,z,w,q])=>`vec2(${f(x)},${f(z)})*${f(a*2.6)}*cos(dot(at.xz,vec2(${f(x)},${f(z)}))-time*${f(w)}+${f(q)})`).join('+')});
  vec2 p=w_*.088;float t=time*.0016;vec4 a=textureLod(lawnS,p*.8+vec2(t,-t*.7),3.),b=textureLod(lawnS,p*1.7+(a.rg-.5)*.30+vec2(-t*.8,t)+.31,3.),d=textureLod(lawnS,p*1.3+(b.gr-.5)*.34+vec2(t*.6,t*1.1)+.67,2.5);
  float A=b.r*.65+d.g*.35,B=d.r*.6+a.g*.4,C=b.g*.5+d.r*.5;
  c=mix(vec3(.16,.17,.88),vec3(.40,.26,.90),smoothstep(.35,.65,A));c=mix(c,vec3(.02,.50,.56),smoothstep(.47,.62,B));c=mix(c,vec3(.93,.14,.80),smoothstep(.505,.635,C)*.95);c=mix(c,vec3(.30,.46,.84),smoothstep(.56,.74,a.r)*.55);
  c=mix(c,vec3(.60,.50,.93),exp(w*2.1)*(.55+.6*a.g));
  vec4 u=textureLod(lawnS,at.xz*.10+vec2(time*.0035,time*.0022),2.),y=textureLod(lawnS,at.zx*.13-vec2(time*.0028,-time*.003),2.);vec3 m=normalize(vec3((u.r-y.g)*.10+lift.x,1.,(u.g-y.r)*.10+lift.y));
  c*=1.-.22*min(1.,deep);c+=vec3(.16,.22,.34)*clamp(dot(lift,vec2(-.7,.5))*4.,-.25,.6);
  // Light ripples through it, a little below the surface: it slides under the waves as you move, and bends round whoever swims.
  vec2 under=at.xz-e.xz/max(e.y,.3)*.28+m.xz*.9;float web=web_(under).g,wide_=web_(under.yx*.53+.37).b;c*=.86;c+=(mix(vec3(.25,.85,1.),vec3(1.,.75,1.),smoothstep(.45,.65,C))*.75+c*.5)*(web*.95+wide_*.5)*(1.-.5*min(1.,deep));
  // The tiled walls lie in it upside down, as in any still water.
  vec3 v=reflect(-e,m);v.y=max(v.y,.02);float tx=((v.x>0.?${f(BATH.x1)}:${f(BATH.x0)})-at.x)/(abs(v.x)<1e-3?1e-3:v.x),tz=(${f(Z)}+sign(v.z)*${f(BATH.half)}-at.z)/(abs(v.z)<1e-3?1e-3:v.z),ty=(${f(BATH.h)}-at.y)/v.y,hit=min(min(tx,tz),ty);vec3 h=at+v*hit;
  vec2 g=(hit==ty?h.xz-vec2(${f(BATH.x0)},${f(Z)}):hit==tx?vec2(h.z-${f(Z)},h.y):vec2(h.x-${f(BATH.x0)},h.y))/${f(TILE)},cell=floor(g),l=abs(g-cell-.5);vec3 tile=textureLod(tileA,vec3(g-cell,floor(hash(cell+(hit==tx?3.:hit==ty?17.:v.z>0.?41.:73.))*16.)),3.5).rgb*smoothstep(.52,.38,max(l.x,l.y))*(hit==ty?.4:1.);
  float seen=1.-max(0.,dot(m,e));c=mix(c,tile,.07+.5*seen*seen*seen);c+=vec3(.5,.7,.9)*pow(max(0.,dot(m,normalize(e+normalize(vec3(${f(BATH.x0+5)},${f(BATH.h+.6)},${f(Z)})-at)))),90.)*.5;c*=1.-.35*exp(w*9.);}
 else{float far=length(at-eye),fine=1.-smoothstep(3.,11.,far),s=hash(floor(at.xz*85.)+floor(at.y*85.)*17.),m=textureLod(lawnS,vec2(at.x+at.y,at.z-at.y)*.21,1.).r;
  c=mix(vec3(.80,.69,.60),vec3(.70,.45,.43),smoothstep(.35,.7,m)*.55+(s-.5)*.55*fine);
  c=mix(c,vec3(.90,.42,.52)*(.9+.2*(s-.5)*fine),smoothstep(.25,.10,w+(m-.5)*.12)*step(.6,at.y));c=mix(c,vec3(.62,.52,.92),smoothstep(.012,-.012,w));
  c*=.50+.44*max(0.,n.y)+.12*max(0.,-n.x);c*=mix(.42,1.,smoothstep(0.,.42,at.y));c+=vec3(.10,.03,.17)*(1.-max(0.,n.y))+vec3(.5,.6,.7)*pow(max(0.,dot(n,normalize(e+vec3(-.3,.9,0.)))),40.)*.16;
  // Shade under the two dry cats.
  vec2 k=at.xz-vec2(${f(CATS.black.x+.24)},${f(CATS.black.z+.4)}),l=at.xz-vec2(${f(CATS.grey.x+.24)},${f(CATS.grey.z+.4)});c*=1.-.6*(exp(-dot(k*k,vec2(9.,2.6)))+exp(-dot(l*l,vec2(9.,2.6))))*step(.7,at.y);}
 c=mix(c,gloom(away),away);o=vec4(grain(c,.085),1);}`];
const BEASTS=[`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=3) in vec4 spot;layout(location=4) in vec3 ride;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;out float w,wet_;flat out int kind;
void main(){kind=int(v.w*32767.+.5);vec3 p=v.xyz*7.99976;nor=n.xyz;w=n.w;
 if(spot.w>0.){float c=cos(spot.z),s=sin(spot.z),a=ride.x,b=ride.y;/* turned, then leaning with the slope of the water: x over y, z over y */mat3 M=mat3(1,-a,0,a,1,b,0,-b,1)*mat3(c,0,-s,0,1,0,s,0,c);p=M*p*spot.w+vec3(spot.x,${f(TUB.water)}+ride.z,spot.y);nor=M*nor;}
 else{p+=vec3(${f(MID[0])},0,${f(MID[1])});}
 wet_=spot.w>0.?1.:0.;at=p;vec3 r=p-eye;${PLACE}}`,
`in vec3 at,nor;in float w,wet_;flat in int kind;out vec4 o;
void main(){${THROUGH}vec3 e=normalize(eye-at),n=normalize(nor),c;float facing=max(0.,dot(n,e));
 c=vec3(.70,.69,.74)*mix(.55,1.,smoothstep(.15,.8,w));
 // Metal: what it would mirror, dark tub below, bright tiles around, the lamp above.
 if(kind>6&&kind<10){vec3 v=reflect(-e,n);float s=v.y+.12*sin(v.z*5.+v.x*4.);c=mix(vec3(.50,.36,.46),vec3(.10,.09,.24),smoothstep(-.6,-.05,s));c=mix(c,vec3(.34,.62,.86),smoothstep(-.02,.22,s));c=mix(c,vec3(.80,.84,.95),smoothstep(.35,.62,s));c=mix(c,vec3(.40,.36,.62),smoothstep(.7,.95,s));if(kind>7)c=mix(kind==8?vec3(1.,.12,.55):vec3(.05,.62,1.),c,.18);}
 float up=at.y-${f(TUB.water)},light=.74+.30*n.y+.10*max(0.,-n.x);c*=light;c*=mix(kind==6?.55:.72,1.,smoothstep(0.,.42,facing));
 // Violet and teal come up off the water, strongest just above it, and what is in the water fades into it.
 float near_=exp(-max(0.,up)*3.2);c+=mix(vec3(.20,.07,.36),vec3(.0,.22,.30),.5+.5*sin(at.z*2.3+at.x*1.7+time*.4))*near_*(.6-.4*n.y)*.75;c=mix(c,vec3(.10,.42,.62),wet_*.6*smoothstep(.055,-.005,up));
 c+=vec3(.35,.5,.6)*pow(max(0.,dot(n,normalize(e+vec3(-.4,.9,.1)))),kind==6?50.:14.)*(kind==6?.35:.10);
 c=mix(c,gloom(away),away);o=vec4(grain(c,.09),1);}`];
// Broken rings around everything that floats: a pale line with a glow of cyan, or only the cyan.
const RINGS=[`layout(location=0) in vec2 v;layout(location=1) in vec3 spot;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;out vec2 q;flat out vec2 k;void main(){k=vec2(spot.z,(spot.x-${f(BATH.x0-IN)})*7.3+spot.y*3.1);q=v*(spot.z*2.25+.07);at=vec3(spot.x+q.x,${f(TUB.water+.006)},spot.y+q.y);vec3 r=at-eye;${PLACE}}`,
`in vec3 at;in vec2 q;flat in vec2 k;out vec4 o;${EDGES}void main(){if(wetAt(at.xz)>-.01)discard;${THROUGH}float d=length(q),g=atan(q.y,q.x),aa=fwidth(d);vec3 c=vec3(0);float a=.5*smoothstep(k.x*1.25,k.x*.9,d);
 for(int i=0;i<3;i++){float j=float(i),s=k.y+j*2.4,r=k.x*(1.13+.38*j)+.012+.003*sin(time*.4+s)+.012*sin(g*2.+s*1.3),l=abs(d-r),on=smoothstep(-.05,.3,sin(g*(1.+mod(j,2.))+s+time*.012*(1.-j))+.55-.3*j);
  float blue=smoothstep(.036+aa,.010,l)*on*(.8-.16*j),pale=smoothstep(.0125+aa*.6,.007,l)*on*step(.28,fract(s*1.7))*smoothstep(-.7,.1,sin(g+s*2.));
  c=c*(1.-blue)+vec3(.0,.90,.93)*blue;a=a+blue-a*blue;c=c*(1.-pale)+vec3(.74,.69,.76)*pale;a=a+pale-a*pale;}
 float k_=(1.-away);o=vec4(c*k_,a*k_);}`];
export function createBath({gl,program,fill}){const shell=createKinds({gl,program},SHELL,[[0],[1],[2],[3]],{rippleS:UNITS.rippleS,tileA:UNIT,sideT:1}),web=createBake({gl,program},{unit:UNITS.rippleS,kind:gl.RGB10_A2,w:512,wrap:true,head:RIPPLE,body:RIPPLES}),tub=program(...TUBS),beast=program(...BEASTS),ring=program(...RINGS),cats=createCats({gl,program,through:THROUGH});let herd=null,when=null;const pond=createSwim(),rides=new Float32Array(TEETH.length*7),rings=new Float32Array((TEETH.length+2)*3);
 const quads=(()=>{const d=[],quad=(kind,n,[a,b,c,e])=>{for(const p of [a,b,c,a,c,e])d.push(...p,...n,kind);},{x0,x1,half:W,h:H}=BATH,{half:w,h:L}=HALLWAY,A=Z-W,B=Z+W,h=DOOR.half,T=DOOR.h;
  quad(0,[0,0,1],[[x0,0,A],[x1,0,A],[x1,H,A],[x0,H,A]]);quad(0,[0,0,-1],[[x0,0,B],[x1,0,B],[x1,H,B],[x0,H,B]]);quad(0,[-1,0,0],[[x1,0,A],[x1,0,B],[x1,H,B],[x1,H,A]]);
  // The two walls you see when you turn round, each with its opening: the room's into the hallway, and the hallway's with the doorway.
  for(const [x,o,top,wide,high] of [[x0,w,L,W,H],[IN,h,T,w,L]])for(const [a,b,y] of [[-wide,-o,0],[o,wide,0],[-o,o,top]])quad(0,[1,0,0],[[x,y,Z+a],[x,y,Z+b],[x,high,Z+b],[x,high,Z+a]]);
  for(const s of [-1,1])quad(0,[0,0,-s],[[IN,0,Z+s*w],[x0,0,Z+s*w],[x0,L,Z+s*w],[IN,L,Z+s*w]]);quad(1,[0,1,0],[[IN,0,Z-w],[x0,0,Z-w],[x0,0,Z+w],[IN,0,Z+w]]);quad(2,[0,-1,0],[[IN,L,Z-w],[x0,L,Z-w],[x0,L,Z+w],[IN,L,Z+w]]);
  quad(1,[0,1,0],[[x0,0,A],[x1,0,A],[x1,0,B],[x0,0,B]]);quad(2,[0,-1,0],[[x0,H,A],[x1,H,A],[x1,H,B],[x0,H,B]]);
  quad(1,[0,1,0],[[HALF,0,Z-h],[IN,0,Z-h],[IN,0,Z+h],[HALF,0,Z+h]]);quad(3,[0,-1,0],[[HALF,T,Z-h],[IN,T,Z-h],[IN,T,Z+h],[HALF,T,Z+h]]);for(const s of [-1,1])quad(3,[0,0,-s],[[HALF,0,Z+s*h],[IN,0,Z+s*h],[IN,T,Z+s*h],[HALF,T,Z+s*h]]);return d;})();
 const room=gl.createVertexArray();{const {data,ix}=joined(quads,7);gl.bindVertexArray(room);fill(data);[[0,3,0],[1,3,12],[2,1,24]].forEach(([i,n,at])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,at);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,shell.sort(ix,i=>data[i*7+6]),gl.STATIC_DRAW);gl.bindVertexArray(null);}
 // The tub: outlines from its foot up the outside, over the rim and down to the water, joined into one skin; then the water.
 const vessel=(()=>{const N=7,loop=(x0,x1,w,r0,r1,y)=>[[x1-r1,w-r1,r1,0],[x0+r0,w-r0,r0,1],[x0+r0,r0-w,r0,2],[x1-r1,r1-w,r1,3]].flatMap(([x,z,r,q])=>Array.from({length:N+1},(_,i)=>{const g=(q+i/N)*Math.PI/2;return [x+Math.cos(g)*r,y,Z+z+Math.sin(g)*r];})),{x0,x1,half:W,h:H,in0,in1,wet}=TUB,out=(d,y)=>loop(x0+d,x1+.03,W-d,.7-d*.5,.04,y),inn=(d,y)=>loop(in0+d,in1-d,wet-d,.55-d,.55-d,y);
  const L=[out(.17,0),out(.15,.05),out(.09,.22),out(.03,.45),out(.0,.62),out(-.01,.70),out(.005,.755),out(.035,.787),out(.08,H),inn(-.08,H),inn(-.035,.79),inn(-.008,.765),inn(0,.73),inn(.03,TUB.water-.08)],M=L[0].length,nor=L.map(l=>l.map(()=>[0,0,0])),tri=[];
  for(let i=0;i<L.length-1;i++)for(let j=0;j<M;j++){const k=(j+1)%M;for(const t of [[[i,j],[i+1,j],[i,k]],[[i,k],[i+1,j],[i+1,k]]]){const [a,b,c]=t.map(([x,y])=>L[x][y]),u=b.map((n,x)=>n-a[x]),v=c.map((n,x)=>n-a[x]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n);if(l<1e-9)continue;for(const [x,y] of t)n.forEach((m,q)=>nor[x][y][q]+=m/Math.sqrt(l));tri.push(t);}}
  const d=[];for(const t of tri)for(const [x,y] of t){const n=nor[x][y],l=Math.hypot(...n);d.push(...L[x][y],...n.map(m=>m/l));}
  const y=TUB.water,a=in0-.01,b=in1+.01,A=Z-wet-.01,B=Z+wet+.01;for(const p of [[a,A],[a,B],[b,B],[a,A],[b,B],[b,A]])d.push(p[0],y,p[1],0,1,0);return d;})();
 const bowl=gl.createVertexArray();gl.bindVertexArray(bowl);fill(vessel);for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}
 const turned=(c,x,z)=>[c.x-(z*Math.cos(c.turn)-x*Math.sin(c.turn)),c.z+x*Math.cos(c.turn)+z*Math.sin(c.turn)];
 const pool=gl.createVertexArray();gl.bindVertexArray(pool);fill([-1,-1,1,-1,-1,1,1,1]);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const rung=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rung);gl.bufferData(gl.ARRAY_BUFFER,rings.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(1,1);
 // The strip of wall around the doorway, as at the other two.
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 return {rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},
  async load({got,url,cats:herdUrl}){const beasts=(async()=>{const raw=await new Response((await got(herdUrl)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,t,metal,split,...parts]=new Uint32Array(raw,0,40),u=new Uint8Array(raw,160);let o=0;const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return a;};
    const cols=Array.from({length:10},()=>row(n)),ix=row(t),all=new Uint16Array(n*10);cols.forEach((c,k)=>{for(let i=0;i<n;i++)all[i*10+k]=c[i];});const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);
    const make=many=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[0,4,0],[1,4,8],[2,2,16]].forEach(([i,c,at])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.SHORT,true,20,at);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);if(many){gl.bindBuffer(gl.ARRAY_BUFFER,many);[[3,4,0],[4,3,16]].forEach(([i,c,at])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,28,at);gl.vertexAttribDivisor(i,1);});}return a;};
    const cat=make(null);cats.ready(cat,parts);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);const ridden=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,ridden);gl.bufferData(gl.ARRAY_BUFFER,rides.byteLength,gl.DYNAMIC_DRAW);const tooth=make(ridden);gl.bindVertexArray(null);
    herd={cat,tooth,ridden,metal,split,rest:t-split};})();const S=256,blob=await (await got(url)).blob(),tiles=await Promise.all(Array.from({length:16},(_,i)=>createImageBitmap(blob,i%4*S,(i>>2)*S,S,S)));gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,S,S,16);
   tiles.forEach((t,i)=>{gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,t);t.close();});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,8);await beasts;},
  draw(about){const {set,sheen=0,t=0}=about;
   // Where everything in the water is now, once for each moment, however often the room is drawn in it.
   if(when!==t){when=t;web.paint(u=>gl.uniform1f(u.time,t));pond.step(t);pond.teeth.forEach((o,i)=>{rides.set([o.x,o.z,o.turn,o.wide,o.leanX,o.leanZ,o.lift],i*7);rings.set([o.x,o.z,o.wide*.5],i*3);});pond.cats.forEach((c,i)=>rings.set([...turned(c,0,-.02),.325],(TEETH.length+i)*3));
   gl.bindBuffer(gl.ARRAY_BUFFER,rung);gl.bufferSubData(gl.ARRAY_BUFFER,0,rings);if(herd){gl.bindBuffer(gl.ARRAY_BUFFER,herd.ridden);gl.bufferSubData(gl.ARRAY_BUFFER,0,rides);}}const [A,B]=pond.cats,way=c=>{const l=Math.max(.12,Math.hypot(c.vx,c.vz));return [c.vx/l,c.vz/l];};
   if(herd){cats.draw({...about,pond});set(beast);gl.bindVertexArray(herd.cat);gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib3f(4,0,0,0);gl.drawElements(gl.TRIANGLES,herd.split-herd.metal,gl.UNSIGNED_SHORT,herd.metal*2);gl.bindVertexArray(herd.tooth);gl.drawElementsInstanced(gl.TRIANGLES,herd.rest,gl.UNSIGNED_SHORT,herd.split*2,TEETH.length);}
   set(tub);samplers(gl,tub,{tileA:UNIT,rippleS:UNITS.rippleS});gl.uniform4f(tub.u.swim,A.x,A.z,B.x,B.z);gl.uniform4f(tub.u.go_,...way(A),...way(B));gl.bindVertexArray(bowl);gl.drawArrays(gl.TRIANGLES,0,vessel.length/6);
   gl.bindVertexArray(room);shell.draw(set,u=>gl.uniform1f(u.sheen,sheen),k=>sheen>=0||k!==1);
   if(sheen>=0){set(ring);gl.bindVertexArray(pool);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,rings.length/3);gl.depthMask(true);gl.disable(gl.BLEND);}}};}
