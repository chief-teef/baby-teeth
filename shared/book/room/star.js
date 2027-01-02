// The star pool room and the hallway to it, after the author's picture: navy walls with green light along their tops, a blue carpet, a night ceiling with gold stars on strings, a glitching back wall,
// and an inflated star full of black and blue water with two rubber ducks. The glitch wall, the bottle's label and the handwriting are cut from the picture itself (star.webp), the ducks
// are a model (star.bin); both files come from scripts/room/star.mjs. The rest is made here. Its measures, and what stops you there, are in star-way.js.
import {HALF,DOOR,POOLZ} from './shaders.js';
import {ROOM,WAY,POOL,BOTTLE,CANDLES,FLAME,BUNCH,rim as outside,inPool} from './star-way.js';
import {createKinds,joined} from './kinds.js';
import {UNITS,SOFT2} from './bake.js';
import {unpacked} from './mermaid-pool.js';
import {soak} from './star-sit.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),v3=a=>`vec3(${a.map(f)})`,Z=POOLZ,UNIT=29,IN=WAY.x0,TAU=Math.PI*2,X0=ROOM.x0,X1=ROOM.x1;
// Seen from the endless room, only what the doorway shows, and the haze of the way there.
const THROUGH=`float away=0.;if(eye.x>${f(-HALF)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(at.x<${f(-HALF-.001)}&&(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)}))discard;away=fogged(length(g-eye));}`,
 PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);',END='o=vec4(grain(mix(c,gloom(away),away),.05),1);';
// The glitch wall at q (0 to 1 across, from the left, and down). Now and then some of its strips slide aside for a moment, softly.
const SCREEN=`uniform sampler2D artT;uniform float tick;vec2 slid(vec2 q){float n=0.;for(int i=0;i<2;i++){float rows=i==0?9.:23.,b=floor(q.y*rows),k=tick*(i==0?.16:.27)+b*.37,s=fract(k);vec4 h=texelFetch(grainS,ivec2(int(b)*7+i*91,int(floor(k)))&255,0);
 n+=step(.72,h.x)*(h.y-.5)*(i==0?.16:.09)*smoothstep(0.,.10,s)*smoothstep(.62,.40,s);}q.x=1.-abs(1.-abs(q.x+n));return clamp(q,.004,.996);}
vec3 art_(vec2 q){return textureLod(artT,q*vec2(.75,.66667),0.).rgb;}vec3 screen(vec2 q){return art_(slid(q));}`;
// The wall with its words glitching too. Each piece of the sentence, and PLAY, has its own clock: for about a second it tears into slices, its colors come apart, it hops up or down, and sometimes it drops out for a blink; then it stands readable again. Between those moments only a stray slice twitches. on: 1 over the words, 0 elsewhere.
const WORDS=`vec3 words(vec2 q){float say=smoothstep(.385,.415,q.y)*smoothstep(.625,.595,q.y),play=smoothstep(.13,.165,q.y)*smoothstep(.44,.41,q.y)*smoothstep(.48,.44,q.x),on=max(say,play);q=slid(q);if(on<=0.)return art_(q);
 float id=play>say?9.:floor(q.x*5.+.12*sin(floor(q.y*31.)*2.4)),k=tick*.36+id*.381,s=fract(k);vec4 h=texelFetch(grainS,ivec2(int(id)*17+5,int(floor(k))*3)&255,0);float burst=step(.38,h.x)*smoothstep(0.,.03,s)*smoothstep(.36,.30,s),beat=floor(tick*8.);
 float row=floor(q.y*74.);vec4 a=texelFetch(grainS,ivec2(int(row)*5+31,int(beat)*7+int(id))&255,0),b=texelFetch(grainS,ivec2(int(floor(q.y*21.))*11,int(floor(tick*3.))*5+90)&255,0);
 float torn=burst*(step(.55,a.x)*(a.y-.5)*.085+(b.y-.5)*.035)*(play>say?.55:1.)+step(.93,b.x)*(b.z-.5)*.05,hop=burst*step(.45,h.y)*(h.z-.5)*.10*step(.10,s)*step(s,.30),apart=.0022+burst*(.007+.012*a.z);
 vec2 g=clamp(q+vec2(torn,hop)*on,.004,.996),d=vec2(apart*on,0.);vec3 c=vec3(art_(g+d).r,art_(g).g,art_(g-d).b);
 // Dropped out: only the wall's own murk from beside the words, with a few slices of them left.
 float gone=on*burst*step(.5,h.w)*smoothstep(.13,.15,s)*smoothstep(.25,.23,s)*step(.22,a.w);return mix(c,art_(play>say?vec2(q.x+.47,q.y):vec2(q.x,.392))*.8,gone*.9);}`;
// The static on it, drawn like the specks in the author's picture: little dabs of ink and bright color, each changing at its own moment, so the wall crawls but never flashes as a whole. It gathers in the picture's own speckled strips, in bands that wander down and in torn blocks, and keeps off the words. m: metres across and down, far: how far off.
const STATIC=`vec3 static_(vec3 c,vec2 q,vec2 m,float far){float y1=fract(tick*.043),y2=fract(.55-tick*.027),b=.07+.50*smoothstep(.60,.66,q.y)*smoothstep(.86,.80,q.y)+.10*smoothstep(.84,.90,q.y);b+=.42*exp(-pow((q.y-y1*1.2+.1)/.045,2.))+.30*exp(-pow((q.y-y2*1.2+.1)/.028,2.));
 vec2 t=floor(vec2(q.x*5.,q.y*17.));float held=tick*.55+t.y*.31+t.x*.17;vec4 h=texelFetch(grainS,ivec2(t*vec2(13.,29.)+floor(held)*vec2(7.,3.))&255,0);b+=.40*step(.86,h.x)*smoothstep(0.,.12,fract(held))*smoothstep(1.,.88,fract(held));
 b*=1.-.80*smoothstep(.40,.44,q.y)*smoothstep(.61,.57,q.y);b*=1.-.82*smoothstep(.15,.19,q.y)*smoothstep(.44,.40,q.y)*smoothstep(.46,.42,q.x);
 for(int i=0;i<2;i++){vec2 size=i==0?vec2(.092,.038):vec2(.046,.021),g=m/size;float row=floor(g.y);g.x+=texelFetch(grainS,ivec2(int(row)*5+i*63,17)&255,0).x*9.;vec2 id=floor(g),p=fract(g)-.5;vec4 a=texelFetch(grainS,ivec2(id)+i*ivec2(41,97)&255,0);
  float k=floor(tick*7.+a.w*7.);vec4 d=texelFetch(grainS,ivec2(id+vec2(k*37.,k*11.)+float(i)*50.)&255,0);p-=vec2(d.z-.5,a.y-.5)*.24;p.x+=p.y*(a.z-.5)*.9;float w=min(.5,far*.0013/size.y),r=length(p/vec2(.30+.20*a.x,.26+.18*d.z));
  vec3 ink=d.y<.34?vec3(.01,.01,.05):d.y<.50?vec3(.10,.95,1.):d.y<.63?vec3(.12,1.,.38):d.y<.75?vec3(1.,.16,.86):d.y<.87?vec3(.10,.16,1.):vec3(1.,.98,1.);c=mix(c,ink,step(d.x,b)*smoothstep(1.+w*1.6,1.-w*1.6,r)*.88);}
 // Fine snow, the lines of the tube, and a slow soft bar of light rolling down.
 float n=texelFetch(grainS,ivec2(floor(m*110.)+floor(tick*14.)*vec2(83.,47.))&255,0).y;c+=(n-.5)*(.10+.22*b)*clamp(1.5-far*.10,.3,1.);c*=1.10+.13*exp(-pow((q.y-fract(tick*.09)*1.4+.2)/.10,2.));c*=1.-.30*smoothstep(9.,2.5,far)*(.5+.5*cos(m.y*224.4));return max(c,0.);}`;
// What the screen sheds on the things beside it, d metres off.
const SHED='vec3 shed(float d){return mix(vec3(.10,.52,.60),vec3(.62,.20,.42),.5+.5*sin(tick*.8))*(.94+.06*sin(tick*5.3))*exp(-max(0.,d)*1.25);}';
const STARLINE=`float ring_(float a){return ${f(POOL.mid)}+${f(POOL.wave)}*cos(5.*a);}float outside(vec2 p){vec2 q=vec2(${f(POOL.x)},${f(POOL.z)})-p;float r=length(q),a=atan(q.y,q.x);return (r-ring_(a))/length(vec2(1.,${f(5*POOL.wave)}*sin(5.*a)/max(r,.5)));}`;
// The green light that comes down from the ceiling's edges, d metres from the edge: pale and bright right in the corner, then a long soft fall.
const GREEN='vec3 green(float d){d=max(d,0.);return vec3(.34,.62,.24)*.50*exp(-d*d/.05)+vec3(.27,.68,.15)*exp(-d*1.8)+vec3(.05,.17,.05)*.7*exp(-d*.75);}';
// The light of the candle flames at p on something that faces m. It wavers a little (tick stands still in calm mode).
const FIRE=`const vec3 FL[${CANDLES.length}]=vec3[](${CANDLES.map(c=>v3([c.x,c.h+FLAME,c.z])).join(',')});vec3 fire(vec3 p,vec3 m){float s=0.;for(int i=0;i<${CANDLES.length};i++){vec3 l=FL[i]-p;float q=dot(l,l),k=float(i);s+=max(0.,.22+.78*dot(m,l)*inversesqrt(q))*(.9+.06*sin(tick*7.3+k*2.1)+.05*sin(tick*11.7+k*4.3))/(q*1.5+q*q*.9+.10);}return vec3(1.,.46,.13)*s;}`;
// a: what it is. 0 the plain walls, 1 the carpet, 2 the ceilings, 3 the back wall, 4 the wall with the writing, 5 the water.
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;flat out int kind;
void main(){at=v;nor=n;kind=int(a+.5);vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor;flat in int kind;out vec4 o;uniform vec4 feet,duck[2],drops[6];uniform vec2 lifts;${SCREEN}${WORDS}${STATIC}${SHED}${SOFT2}${STARLINE}${FIRE}${GREEN}
void main(){${THROUGH}vec3 c;float far=length(at-eye);
 if(kind==1){// The carpet: thick bright blue pile, dark along the walls and around the pool. The look goes down between the tufts, layer by layer, until it meets one; they lean this way and that, and lie flat under your feet and round the pool.
  bool room=at.x<${f(X0)};float d=room?outside(at.xz):9.,m=soft_(at.xz*1.3),sharp=clamp(1.42-far*.15,0.,1.);vec2 u=at.xz-feet.xy,x=at.xz-feet.zw,lean=vec2(soft_(at.xz*3.1),soft_(at.xz*3.1+41.))-.5,bend=at.xz+.055*vec2(soft_(at.xz*8.3+9.),soft_(at.xz*8.3+70.)),e=(at.xz-eye.xz)/max(.22*far,eye.y-at.y);
  float flat_=min(.75,.7*smoothstep(.42,.16,d)+who.z*.7*(exp(-dot(u,u)*70.)+exp(-dot(x,x)*70.))),n=.56;
  if(sharp>0.){float deep=1.,j=texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).a;vec2 t=vec2(0);vec4 a=vec4(.5);
   for(int i=0;i<7;i++){float l=(float(i)+j)/7.;vec2 q=(bend+(e-lean*2.)*l*.065)*31.;q.x+=.5*mod(floor(q.y),2.);vec2 k=floor(q);a=texelFetch(grainS,ivec2(k)&255,0);t=q-k-.5-(a.xy-.5)*.50;if(1.-l<(.58+.50*a.z)*(1.-2.7*dot(t,t))*(1.-flat_*.6)){deep=l;break;}}
   float hair=texelFetch(grainS,ivec2(floor((at.xz+e*deep*.065)*300.))&255,0).r;n=mix(n,(1.10-.98*deep)*(.80+.22*a.w)+dot(t,vec2(.34,-.26))+(hair-.5)*.44*clamp(1.6-far*.35,.25,1.),sharp);}
  n=max(0.,n*(1.16+.42*(lean.x+lean.y))+(m-.5)*.12);c=mix(vec3(.012,.018,.17),vec3(.30,.41,1.),n);float w=(room?${f(ROOM.half)}:at.x>${f(IN)}?${f(DOOR.half)}:${f(WAY.half)})-abs(at.z-${f(Z)});if(room)w=min(min(w,at.x-${f(X1)}),length(vec2(max(0.,${f(WAY.half)}-abs(at.z-${f(Z)})),${f(X0)}-at.x)));
  c*=mix(.30,1.,smoothstep(-.05,.75,w));if(!room)c*=mix(.72,1.,smoothstep(0.,1.,(${f(IN)}-at.x)/${f(IN-X0)}));else c+=fire(at,vec3(0,1,0))*vec3(.15,.17,.20)*(.5+n)+shed(at.x-${f(X1)})*.34*(.4+n);
  if(room){c*=1.-.86*smoothstep(.62,.12,d);vec2 q=(at.xz-vec2(${f(BOTTLE.x)},${f(BOTTLE.z)}))/.42;c*=1.-vec3(.80,.62,.30)*exp(-dot(q,q));}
  vec2 m0=at.xz-who.xy;c*=1.-who.z*min(.8,.4*exp(-dot(m0,m0)*9.)+.5*lifts.x*exp(-dot(u,u)*60.)+.5*lifts.y*exp(-dot(x,x)*60.));m0=at.xz-pet.xy;c*=1.-.5*pet.z*exp(-dot(m0,m0)*22.);}
 else if(kind==2){// The night: small blue-white sparks, each a cross pulled sideways, some of them torn.
  c=mix(vec3(.002,.002,.008),vec3(.012,.012,.10),smoothstep(.35,.8,soft_(at.xz*.7))*.6+.4*smoothstep(${f(X0-3)},${f(X1)},at.x));
  for(int i=0;i<2;i++){vec2 s=at.zx*(i==0?vec2(1.9,2.6):vec2(3.3,4.3))+float(i)*7.3,k=floor(s);vec4 h=texelFetch(grainS,ivec2(k)*3+i*50&255,0);if(h.x<.46)continue;vec2 q=(s-k-.25-.5*h.yz)/(i==0?vec2(1.9,2.6):vec2(3.3,4.3));q.y*=clamp(abs(at.y-eye.y)/far*1.7,.14,1.);q.x+=h.w>.5?.03*sign(q.y)*step(.004,abs(q.y)):0.;
   float w=max(.0035,far*.0011),b=exp(-abs(q.y)/w-abs(q.x)/(w*4.))+.9*exp(-abs(q.x)/w-abs(q.y)/(w*3.4))+.35*exp(-dot(q,q)/(w*w*22.)),t=.72+.28*sin(tick*(.7+h.y)+h.z*40.);c+=b*t*min(1.,.0035/w+.35)*mix(vec3(.12,.30,1.),vec3(.75,.92,1.),h.w*h.w)*(i==0?1.2:.7);}
  {float w=(at.x<${f(X0)}?${f(ROOM.half)}:${f(WAY.half)})-abs(at.z-${f(Z)});c+=green(w*(at.x<${f(X0)}?1.7:2.4))*.80;}}
 else if(kind==3){vec2 q=vec2((${f(Z+ROOM.half)}-at.z)/${f(ROOM.half*2)},1.-at.y/${f(ROOM.h)});vec2 m=q*vec2(${f(ROOM.half*2)},${f(ROOM.h)}),z=abs(m-vec2(${f(ROOM.half)},${f(ROOM.h/2)}))-vec2(${f(ROOM.half-.07-.20)},${f(ROOM.h/2-.07-.20)});float e=length(max(z,0.))+min(max(z.x,z.y),0.)-.20;/* e: metres outside the glass, which has round corners */
  if(e<.01)c=static_(words(q),q,m,far)*mix(.45,1.,smoothstep(0.,-.16,e));c=mix(c,vec3(.010,.010,.030)+vec3(.10,.12,.26)*exp(-pow((e-.028)/.008,2.)),smoothstep(-.006,.006,e));}
 else if(kind==5){// The water: black, with blue drawn through it. Rings run out from your steps and from the ducks.
  vec2 g=vec2(0),p=at.xz;float d=outside(p);for(int i=0;i<6;i++){float t=tick-drops[i].z;if(drops[i].w<=0.||t<0.||t>3.2)continue;vec2 q=p-drops[i].xy;float r=length(q),k=r-t*.62,w=exp(-k*k*60.)*exp(-t*1.3)*drops[i].w;g+=q/max(r,.02)*sin(k*42.)*w;}
  for(int i=0;i<2;i++){vec2 q=p-duck[i].xy;float r=length(q);g+=q/max(r,.05)*sin(r*46.-tick*3.2)*exp(-r*7.)*.16;}
  g+=.10*(vec2(soft_(p*5.+vec2(tick*.13,0)),soft_(p*5.+vec2(9.,tick*.11)))-.5);
  vec2 s=p*1.5+g*.10+tick*vec2(.018,-.012);float a=soft_(s*1.3),b=soft_(s*1.1+vec2(5.2,1.3)),n=soft_(s*1.7+3.4*vec2(a,b)),l=soft_(s*3.1+2.6*vec2(n,a));
  c=mix(vec3(.002,.003,.012),vec3(.010,.055,.52),smoothstep(.42,.66,n));c=mix(c,vec3(.05,.24,1.),smoothstep(.56,.74,n)*smoothstep(.35,.7,l)*.85);c=mix(c,vec3(.0,.0,.006),.8*smoothstep(.55,.72,a)*smoothstep(.6,.45,l));
  vec3 e=normalize(at-eye),m=normalize(vec3(-g.x*.32,1.,-g.y*.32)),r=reflect(e,m);float fres=.05+.75*pow(1.-max(0.,-dot(e,m)),4.);r.y=abs(r.y);
  // What it mirrors: the glitch wall, or else the night with a glint of gold.
  if(r.x<-.05){vec3 h=at+r*((${f(X1)}-at.x)/r.x);if(h.y<${f(ROOM.h)}&&abs(h.z-${f(Z)})<${f(ROOM.half)})c+=screen(vec2((${f(Z+ROOM.half)}-h.z)/${f(ROOM.half*2)},1.-h.y/${f(ROOM.h)}))*fres;}
  for(int i=0;i<${CANDLES.length};i++){float k=max(0.,dot(r,normalize(FL[i]-at)));c+=vec3(1.,.55,.16)*(pow(k,900.)*1.3+pow(k,60.)*.05);}c+=vec3(.75,.85,1.)*pow(max(0.,dot(r,normalize(vec3(-.35,.9,.2)))),220.)*.9+vec3(.10,.26,.9)*smoothstep(.05,.30,length(g))*.35;c*=mix(.25,1.,smoothstep(-.12,-.34,d));}
 else{// Navy, with fine grain and green light from above.
  bool room=at.x<${f(X0+.01)};float top=(at.x>${f(IN-.01)}?${f(DOOR.h)}:room?${f(ROOM.h)}:${f(WAY.h)})-at.y,n=texelFetch(grainS,ivec2(floor((at.xy+at.zy)*130.))&255,0).b,m=soft_(vec2(at.x+at.z,at.y)*.8),side=abs(nor.z);
  c=vec3(.030,.022,.215)*(.72+.42*m)+(n-.5)*vec3(.030,.028,.11)*clamp(1.5-far*.2,.15,1.);c*=mix(.62,1.,smoothstep(0.,1.1,at.y));
  c+=green(top*(room?1.:1.5))*(.05+.95*side)*(.86+.28*m)*(.93+.14*n);if(room)c+=fire(at,nor)*vec3(.15,.20,.16)+shed(at.x-${f(X1)})*.20*side;
  if(kind==4){vec2 q=vec2((${f(X0-4+1.8)}-at.x)/3.6,(${f(2.5+.9)}-at.y)/1.8);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 uv=vec2(q.x,(768.+q.y*384.)/1152.),e=vec2(max(1.,far*.6)/1024.,0.);vec3 t=textureLod(artT,uv,0.).rgb;
    float w=fwidth(t.r)+.10,k=smoothstep(.5-w,.5+w,t.r),s=texelFetch(grainS,ivec2(floor(at.xy*vec2(170.)))&255,0).g,b=.93+.07*sin(tick*.6);c=mix(c,vec3(.46,.05,.95),min(1.,t.g*1.15)*b*.80);c=mix(c,mix(vec3(.55,.20,.95),vec3(.66,.72,1.),smoothstep(.25,.75,s*.6+t.b*.55)),k*b);}}}
 ${END}}`];
// What stands, hangs and floats. v: where (turning and floating things: from their own middle), c.w: which. p: see each.
// 0 the pool's tube (p: its color below, and how far to the nearest seam), 1 the gold stars (p: where they hang, how they are turned), 2 plain, with a shine of p.x, 3 the balloons (p: its own place on a ball of size 1, and which), 4 candles (p: how far up and how far round the stripes are, 1 where there are any, 1 for the wick), 5 the label on the bottle, 8 its clear plastic (drawn last, over what is behind it), 6 the ducks (p.w: which).
const GOODS=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in vec4 p;uniform vec3 R,U,D;uniform vec2 tanF;uniform float tick;uniform vec4 duck[2];out vec3 at,nor,loc,warm;out vec4 col,more;flat out int kind;${FIRE}
vec3 round_(vec3 a,float t){return vec3(a.x*cos(t)-a.z*sin(t),a.y,a.x*sin(t)+a.z*cos(t));}
void main(){kind=int(c.w+.5);at=v;nor=n;loc=v;col=c;more=p;
 if(kind==1){float t=p.w+.55*sin(tick*.33+p.w*9.)+.12*sin(tick*.9+p.x);at=round_(v,t)+p.xyz;nor=round_(n,t);}
 else if(kind==3){at+=vec3(.022*sin(tick*.47),.035*sin(tick*.8),.030*sin(tick*.39+1.));loc=p.xyz;}
 else if(kind==2&&p.y>.5)at+=vec3(.022*sin(tick*.47),.035*sin(tick*.8),.030*sin(tick*.39+1.))*p.z;
 else if(kind==6){vec4 d=duck[int(p.w+.5)];vec3 q=v;float a=.07*sin(tick*1.3+d.w),b=.05*sin(tick*1.05+d.w*2.);q=vec3(q.x-q.y*a,q.y+q.x*a+q.z*b,q.z-q.y*b);at=round_(q,d.z)+vec3(d.x,${f(POOL.water)}+.008*sin(tick*1.6+d.w),d.y);nor=round_(n,d.z);}
 warm=fire(at,normalize(nor));
 vec3 r=at-eye;${PLACE}}`,
`in vec3 at,nor,loc,warm;in vec4 col,more;flat in int kind;out vec4 o;uniform sampler2D artT;uniform float tick;${SHED}
void main(){${THROUGH}vec3 n=normalize(nor),e=normalize(eye-at);if(dot(n,e)<0.&&kind!=6&&kind!=7)n=-n;float ne=max(0.,dot(n,e)),edge=pow(1.-ne,3.);vec3 c=col.rgb,h=normalize(e+normalize(vec3(.45,.85,.2)));float s=max(0.,dot(n,h));
 if(kind==0){float k=smoothstep(-.75,.75,n.y);c=mix(more.rgb,c,k);c*=mix(.45,1.,smoothstep(.0,.16,at.y));c+=c*.25*max(0.,n.x)+vec3(1.)*(.55*pow(s,46.)+.16*pow(s,9.));c+=c*edge*.35;c*=1.-.45*smoothstep(.012,.002,more.w);}
 else if(kind==1){vec3 q=loc*230.;vec4 g=texelFetch(grainS,ivec2(floor(q.yz+q.x*3.))&255,0),g2=texelFetch(grainS,ivec2(floor((loc.zy+loc.x*2.)*90.)+77.)&255,0);float lit=.32+.55*max(0.,dot(n,normalize(vec3(.6,.5,.35))))+.5*pow(s,14.);
  c=mix(vec3(.30,.17,.01),vec3(.98,.70,.10),lit)*(.55+.75*g.r);c+=vec3(.35,.12,.0)*g2.g*.35;float w=fract(g.g+dot(e,vec3(3.1,2.3,4.7))*(1.+g.b)+tick*(.05+.08*g.a));c+=vec3(1.,.86,.42)*step(.93,g.r)*smoothstep(.86,1.,w)*1.6+vec3(1.,.9,.6)*step(.965,g2.r)*smoothstep(.80,1.,fract(w*3.))*.8;c+=vec3(.85,.80,.35)*col.r*.38;}
 else if(kind==2)c=c*(.55+.45*n.y*.5+.35*ne)+more.x*(pow(s,40.)+.2*edge);
 else if(kind==3){// Thin stretched rubber: light comes through it, most where you look along it; thicker and darker at the neck. A long soft window of light on its shoulder, a small one low on the other side.
  float up=dot(n,normalize(vec3(.50,.72,.42))),neck=smoothstep(-.70,-1.16,loc.y);vec3 deep=c*c*.55+c*.10;c=mix(deep,c,clamp(.30+.52*up+.55*edge+.12*ne,0.,1.));c=mix(c,deep*.8,neck*.75);
  vec3 x=normalize(cross(vec3(0,1,0),e)),y=cross(e,x);vec2 w=vec2(dot(n,x),dot(n,y))-vec2(-.36,.44);w=vec2(w.x*.80+w.y*.60,w.y*.80-w.x*.60)/vec2(.21,.105);float shine=exp(-dot(w,w)*dot(w,w));w=(vec2(dot(n,x),dot(n,y))-vec2(.50,-.50))/vec2(.20,.13);
  c+=(vec3(1.)-c*.4)*(.80*shine+.16*exp(-dot(w,w)))*(1.-neck)+(col.rgb*.45+vec3(.05,.08,.22))*edge;}
 else if(kind==4){if(more.z>.5){float t=abs(fract(more.x+more.y)-.5)*2.,w=fwidth(more.x)+fwidth(more.y)+.04;c=mix(vec3(.86,.83,.88),c,smoothstep(.5-w,.5+w,t));c*=.62+.38*smoothstep(.0,.35,abs(t-.5));}
  // Round wax: lit from the room's side, dark where it turns away, and glowing through from its own flame.
  float k=dot(n,normalize(vec3(.62,.25,.74))),deep=smoothstep(.62,0.,1.40-at.y);c*=(.16+.62*smoothstep(-.55,1.,k))*mix(.40,1.,smoothstep(.0,.8,at.y))*(1.-more.w)+vec3(1.,.55,.24)*deep*deep*(.55+.55*ne);c+=vec3(.85,.88,1.)*(.40*pow(s,60.)+.10*pow(s,10.))*(1.-more.w)+vec3(.10,.14,.50)*edge*.5;}
 else if(kind==5){// The label: the author's own lettering, its ink made crisp. From behind, through the plastic, plain paper.
  vec2 u=clamp(more.xy,.004,.996);vec3 t=textureLod(artT,vec2(.75+.25*u.x,u.y*352./1152.),0.).rgb;float l=t.g,k=smoothstep(.38,.62,l);c=mix(u.x>.76&&u.y<.13?vec3(.62,.05,.16):vec3(.05,.03,.16),vec3(.60,.42,.98),dot(nor,e)<0.?.8:k);c*=.66+.40*ne;c+=vec3(.5,.6,1.)*.10*pow(s,14.);c*=1.-.35*smoothstep(.03,.0,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));}
 else if(kind==8){// Clear blue plastic: thicker, so deeper blue, where you look along it and at the bottom; two long windows of light down one side, as the author drew them.
  float body=smoothstep(.93,.80,at.y),a=.20+.62*pow(1.-ne,1.7)+.30*smoothstep(.07,.015,at.y)+.10*smoothstep(.80,.92,at.y);c=mix(vec3(.05,.24,.80),vec3(.16,.50,1.),edge)*(.55+.45*smoothstep(.0,.9,at.y))+shed(at.x-${f(X1)})*.22;c*=a;
  if(dot(nor,e)>0.){float x=dot(n,normalize(vec3(-e.z,0.,e.x)));c+=vec3(.38,.74,1.)*((smoothstep(-.74,-.68,x)*smoothstep(-.44,-.50,x)*.46+smoothstep(-.36,-.33,x)*smoothstep(-.26,-.29,x)*.34)*smoothstep(.03,.07,at.y)*body+.9*pow(s,70.)+.10*pow(s,8.));}
  c+=.30*warm*(a+.1);a=min(a,.94);o=vec4(mix(c,gloom(away)*a,away),a);return;}
 else if(kind==6){c=vec3(1.,.77,.05);c=mix(vec3(.80,.42,.01),c,smoothstep(-.7,.5,n.y));float b=smoothstep(.121,.127,loc.x-.35*max(0.,loc.y-.178)-.25*max(0.,.142-loc.y));c=mix(c,vec3(1.,.36,.16)*(.7+.4*max(0.,n.y)),b);
  vec3 q=vec3(loc.xy,abs(loc.z))-vec3(.112,.192,.045);float i=length(q);c=mix(c,vec3(.02,.015,.02),smoothstep(.0145,.0120,i));c+=vec3(1.)*smoothstep(.0050,.0030,length(q-vec3(.006,.004,.004)));c*=.72+.36*ne;c+=vec3(1.,.95,.8)*(.6*pow(s,60.)+.12*pow(s,8.))+vec3(.02,.05,.30)*smoothstep(.05,-.01,loc.y);}
 c+=(kind==4?.10:kind==1?.30:.22)*warm*(c+.03);
 ${END}}`];
// The flames, each on a card that turns to you: the bright drop itself and the glow in the air around it. q: metres from the foot of the flame.
const CARD=.44,FLAMES=[`layout(location=0) in vec2 v;layout(location=1) in vec4 c;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;out vec2 q;flat out float own;
void main(){own=c.w;q=v*${f(CARD)}+vec2(0.,.09);at=c.xyz+normalize(vec3(R.x,0.,R.z))*q.x+vec3(0.,q.y,0.);vec3 r=at-eye;${PLACE}}`,
`in vec3 at;in vec2 q;flat in float own;out vec4 o;uniform float tick;
void main(){${THROUGH}float t=tick+own*7.7,y=q.y/(.215+.018*sin(t*6.1)+.010*sin(t*13.)),x=q.x-(.016*sin(t*3.7)+.008*sin(t*9.1+1.))*max(0.,y)*max(0.,y),r=length(vec2(q.x,(q.y-.09)*.8)),e=smoothstep(${f(CARD)},.12,r);
 float glow=(.40*exp(-r*r*70.)+.20*exp(-r*7.5))*e*(.92+.08*sin(t*7.3)),w=.074*sqrt(clamp(y+.03,0.,1.))*pow(clamp(1.-y,0.,1.),.85)*1.35,d=abs(x)/max(w,.001),px=fwidth(q.x)/max(w,.004),a=y>-.03&&y<1.?smoothstep(1.+px,.80-px,d):0.;
 vec3 c=mix(vec3(1.,.40,.05),vec3(1.,.74,.22),smoothstep(1.,.45,d+y*.25));c=mix(c,vec3(1.,.97,.80),smoothstep(.85,.10,d+abs(y-.34)*1.1));c=mix(vec3(.10,.22,.95),c,smoothstep(-.02,.20,y+.10*(1.-d)));a*=mix(.55,1.,smoothstep(.0,.16,y));
 o=vec4((c*a+vec3(1.,.56,.17)*glow*(1.-a*.7))*(1.-away),a*(1.-away));}`];
export function createStar({gl,program,fill}){const shell=createKinds({gl,program},SHELL,[[3],[4],[0],[5],[1],[2]],{artT:UNIT,softS:UNITS.softS},false),goods=createKinds({gl,program},GOODS,[[0],[1],[3],[2,4,5],[6],[8]],{artT:UNIT},false),flames=program(...FLAMES);let picture=null,things=null,ready=false;
 // From the room's own directions (in, up, to the right) to where that is.
 const W=([u,y,v])=>[X0-u,y,Z-v],D=([a,b,c])=>[-a,b,-c];
 const walls=(()=>{const d=[],quad=(kind,n,[a,b,c,e])=>{for(const p of [a,b,c,a,c,e])d.push(...p,...n,kind);},{half:B,h:H}=ROOM,{half:w,h:L}=WAY,h=DOOR.half,T=DOOR.h;
  quad(4,[0,0,-1],[[X0,0,Z+B],[X1,0,Z+B],[X1,H,Z+B],[X0,H,Z+B]]);quad(0,[0,0,1],[[X0,0,Z-B],[X1,0,Z-B],[X1,H,Z-B],[X0,H,Z-B]]);quad(3,[1,0,0],[[X1,0,Z-B],[X1,0,Z+B],[X1,H,Z+B],[X1,H,Z-B]]);
  for(const [x,o,top,wide,high] of [[X0,w,L,B,H],[IN,h,T,w,L]])for(const [a,b,y] of [[-wide,-o,0],[o,wide,0],[-o,o,top]]){/* a little under one another, so no gap shows between them */const e=y?.02:0;quad(0,[-1,0,0],[[x,y,Z+a-e],[x,y,Z+b+e],[x,high,Z+b+e],[x,high,Z+a-e]]);}
  for(const s of [-1,1]){quad(0,[0,0,-s],[[IN,0,Z+s*w],[X0,0,Z+s*w],[X0,L,Z+s*w],[IN,L,Z+s*w]]);quad(0,[0,0,-s],[[-HALF,0,Z+s*h],[IN,0,Z+s*h],[IN,T,Z+s*h],[-HALF,T,Z+s*h]]);}
  for(const [a,b,o,y] of [[-HALF,IN,h,T],[IN,X0,w,L],[X0,X1,B,H]]){quad(1,[0,1,0],[[a,0,Z-o],[b,0,Z-o],[b,0,Z+o],[a,0,Z+o]]);quad(2,[0,-1,0],[[a,y,Z-o],[b,y,Z-o],[b,y,Z+o],[a,y,Z+o]]);}
  const n=100,p=i=>{const a=i/n*TAU,r=POOL.mid+POOL.wave*Math.cos(5*a)-.02;return [POOL.x-Math.cos(a)*r,POOL.water,POOL.z-Math.sin(a)*r];};for(let i=0;i<n;i++)for(const q of [[POOL.x,POOL.water,POOL.z],p(i),p(i+1)])d.push(...q,0,1,0,5);return d;})();
 const list=(d,size,parts,order)=>{const vao=gl.createVertexArray(),{data,ix}=joined(d,size);gl.bindVertexArray(vao);fill(data);let at=0;parts.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,size*4,at*4);at+=n;});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order(ix,data),gl.STATIC_DRAW);gl.bindVertexArray(null);return vao;};
 const room=list(walls,7,[3,3,1],(ix,d)=>shell.sort(ix,i=>d[i*7+6]));
 // Everything made here, as a list of corners. grid: a sheet of a by b little squares, at(i, j) gives a corner.
 function goodsList(model){const d=[],grid=(a,b,at)=>{const all=[];for(let i=0;i<=a;i++)for(let j=0;j<=b;j++)all.push(at(i/a,j/b));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const k=i*(b+1)+j;for(const q of [k,k+b+1,k+b+2,k,k+b+2,k+1])d.push(...all[q]);}};
  // Turned on a lathe around x, z: rows of [height, half width].
  const lathe=(x,z,rows,round,look)=>grid(rows.length-1,round,(i,j)=>{const k=Math.round(i*(rows.length-1)),[y,r]=rows[k],a=j*TAU,b=rows[Math.max(0,k-1)],c=rows[Math.min(rows.length-1,k+1)],l=Math.hypot(c[0]-b[0],c[1]-b[1])||1,m=(c[0]-b[0])/l,up=-(c[1]-b[1])/l;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r,Math.cos(a)*m,up,Math.sin(a)*m,...look(y,a,k)];});
  // The pool: five arms, from the seam at one inner corner to the next.
  [[[1,.94,.13],[.72,.50,.01]],[[1,.27,.05],[.62,.05,.02]],[[1,.22,.66],[.70,.02,.36]],[[.34,.88,1],[.03,.17,.86]],[[.22,.88,.20],[.05,.42,.08]]].forEach(([hi,lo],k)=>grid(34,16,(i,j)=>{const a=(k-.5+i)*TAU/5,g=j*TAU,r=POOL.mid+POOL.wave*Math.cos(5*a),dr=-5*POOL.wave*Math.sin(5*a),l=Math.hypot(r,dr),
   // which way the tube runs, and straight across it, outwards.
   out=[(r*Math.cos(a)+dr*Math.sin(a))/l,(r*Math.sin(a)-dr*Math.cos(a))/l],c=Math.cos(g),s=Math.sin(g),t=POOL.tube;return [POOL.x-(Math.cos(a)*r+out[0]*c*t),t*.90+s*t*.92,POOL.z-(Math.sin(a)*r+out[1]*c*t),-out[0]*c,s,-out[1]*c,...hi,0,...lo,Math.min(i,1-i)*TAU/5*l];}));
  // The gold stars, both sides alike, with a raised edge; and their strings.
  for(const [u,v,y,R,turn] of [[3.1,-1.55,4.05,.40,.18],[5.2,-1.5,3.72,.38,-.15],[4.5,.05,4.02,.38,.1],[4.9,1.35,4.06,.36,-.2],[7.1,-.85,4.15,.33,.3],[1.5,.75,4.1,.38,-.3],[2.2,-.35,4.3,.32,.5]]){const [x,,z]=W([u,0,v]),out=i=>{const a=i*TAU/10,r=(i%2?.46:1)*R;return [Math.cos(a)*r,Math.sin(a)*r];};
   for(const s of [-1,1])for(let i=0;i<10;i++){const rows=[[1.02,.0],[.99,.030],[.90,.042],[.80,.018],[0,.050]].map(([k,h])=>[i,i+1].map(j=>{const [y,w]=out(j);return [s*h,y*k,w*k];}));for(let k=0;k<4;k++)for(const t of [[rows[k][0],rows[k][1],rows[k+1][1]],[rows[k][0],rows[k+1][1],rows[k+1][0]]]){const [a,b,c]=t,p=b.map((n,q)=>n-a[q]),q=c.map((n,q)=>n-a[q]),n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=Math.hypot(...n);if(l<1e-9)continue;const g=Math.sign(n[0]*s||1)/l;for(const e of t)d.push(...e,...n.map(m=>m*g),k<2?.6:0,0,0,1,x,y,z,turn);}}
   grid(1,4,(i,j)=>{const a=j*TAU;return [x+Math.cos(a)*.004,y+R*.96+(ROOM.h-y-R*.96)*i,z+Math.sin(a)*.004,Math.cos(a),0,Math.sin(a),.30,.32,.55,2,0,0,0,0];});}
  // The balloons: whole and round, narrowing to a neck, with a rolled knot under it. rows: from the knot up, [height, half width].
  for(const [i,[a,y,b,r,c]] of [[-.262,.515,.01,.31,[1,.36,.68]],[.375,.446,.026,.35,[.95,.03,.07]],[-.586,-.049,.164,.3,[.08,.12,.85]],[-.003,.066,-.382,.31,[.66,.16,.86]],[-.203,-.506,-.075,.31,[1,.3,.04]],[.425,-.359,-.064,.35,[1,.8,.05]],[.004,-.045,.309,.29,[.24,.74,.12]]].entries()){const h=r*1.14,Y=BUNCH.y+y,X=BUNCH.x+a*.45+b*.9,Q=BUNCH.z-a*.86+b*.45,low=h*1.22,rows=[[-low-.058,.004],[-low-.060,.026],[-low-.050,.031],[-low-.040,.026],[-low-.022,.012],[-low-.004,.015]];
   for(let k=1;k<=26;k++){const q=Math.PI*(1-k/26),e=Math.max(0,-Math.cos(q));rows.push([Math.cos(q)*(e?low:h),Math.max(.001,r*Math.sin(q)*(1-.20*e**1.5))+(k===1?.004:0)]);}
   lathe(X,Q,rows.map(([v,w])=>[Y+v,w]),32,(v,g,k)=>[...c,3,rows[k][1]*Math.cos(g)/r,rows[k][0]/h,rows[k][1]*Math.sin(g)/r,i]);
   // Its ribbon, down to where they are tied together, and on.
   const from=[X,Y-low-.03,Q],tie=[BUNCH.x,BUNCH.y-1.30,BUNCH.z+.05],end=[BUNCH.x+a*.30,BUNCH.y-1.95-.25*Math.abs(a),BUNCH.z-a*.22+b*.3];
   // Thin round string, softly curling below the knot.
   grid(44,5,(i,j)=>{const t=i*2,k=Math.min(1,t),m=Math.max(0,t-1),g=j*TAU,w=.020*Math.sin(Math.PI*k)*Math.sin(a*9)+.035*m*Math.sin(m*8+a*11),l=.035*m*Math.cos(m*7+b*30)-.035*m*Math.cos(b*30),q=from.map((n,e)=>n+(tie[e]-n)*k+(end[e]-tie[e])*m);return [q[0]+w+Math.cos(g)*.0055,q[1],q[2]+l+Math.sin(g)*.0055,Math.cos(g),.1,Math.sin(g),.52,.42,.44,2,.1,1,1-i,0];});}
  // The candles: round twisted wax, the colored stripe standing out as a ridge; white wax that ran down from the top, a melted hollow, a wick. All are lit (FLAMES).
  [[.80,.10,.16],[.42,.62,.10],[.05,.50,.60],[.74,.16,.52],[.70,.05,.42],[.42,.62,.10],[.05,.50,.60]].forEach((c,k)=>{const {x,z,h,r}=CANDLES[k],white=[.92,.88,.90],A=.13,turns=5.2;
   grid(84,22,(i,j)=>{const a=j*TAU,g=(i*h*turns+j*2)*TAU,q=1+A*Math.cos(g),up=A*r*turns*TAU*Math.sin(g),by=2*A*Math.sin(g)/q,n=[Math.cos(a)-by*Math.sin(a),up,Math.sin(a)+by*Math.cos(a)],l=Math.hypot(...n);return [x+Math.cos(a)*r*q,i*h,z+Math.sin(a)*r*q,...n.map(m=>m/l),...c,4,i*h*turns,j*2,1,0];});
   const run=a=>.06+.13*Math.max(0,Math.sin(a*2+k*1.7))**3+.09*Math.max(0,Math.sin(a*3+k*2.9))**4;grid(9,32,(i,j)=>{const a=j*TAU,l=run(a),s=Math.min(1,i*2.6),o=r*1.02+.020*Math.sqrt(1-(1-s)**2),lean=1-s;return [x+Math.cos(a)*o,h+.02-l*(1-i),z+Math.sin(a)*o,Math.cos(a)*(1-lean*.6),-lean*.8,Math.sin(a)*(1-lean*.6),...white,4,0,0,0,0];});
   lathe(x,z,[[h+.02,r*1.02+.020],[h+.038,r*1.12],[h+.044,r*.98],[h+.036,r*.80],[h+.024,r*.5],[h+.022,.001]],24,()=>[...white,4,0,0,0,0]);lathe(x,z,[[h+.02,.007],[h+.085,.006],[h+.09,.001]],8,()=>[.05,.03,.03,4,0,0,0,1]);});
  // The bottle of stargazing, its label towards you, and what fell out of it.
  {const {x,z,r}=BOTTLE,face=Math.atan2(-.35,1),PINK=[1,.12,.85],BLUE=[.08,.10,1],T=.012,clear=()=>[0,0,0,8,0,0,0,0];
  // The plastic: a round foot, straight sides, a soft shoulder and a neck; and its inner side, which gives it its thickness.
  const arc=(cx,cy,R,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cy+R*Math.sin(t),cx+R*Math.cos(t)];}),q=Math.PI/2,side=t=>[[t,.001],...arc(r-.05,.05,.05-t,-q,0,5),...arc(r-.10,.74,.10-t,0,q*.80,8),...arc(r*.62+.055,.90,.055+t,-q*1.05,-q*2,5).map(([y,w])=>[Math.max(y,.80),w]),[.93,r*.62-t]];
  lathe(x,z,side(0),48,clear);lathe(x,z,side(T),32,clear);
  // The cap: a skirt with grip ridges, a loose ring under it, a rounded edge, and a sunk top with a raised ring.
  const N=34,R=r*.84,A=.030,blue=[.07,.17,.62];grid(4,N*4,(i,j)=>{const a=j*TAU,k=[0,.12,.5,.88,1][Math.round(i*4)],deep=k===0||k===1?.3:1,w=A*deep,g=R*(1+w*Math.cos(N*a)),by=-R*w*N*Math.sin(N*a),l=Math.hypot(g,by),m=.62+.38*(.5+.5*Math.cos(N*a));return [x+Math.cos(a)*g,.925+.125*k,z+Math.sin(a)*g,(g*Math.cos(a)+by*Math.sin(a))/l,0,(g*Math.sin(a)-by*Math.cos(a))/l,...blue.map(c=>c*m),2,.38,0,0,0];});
  const top=()=>[...blue,2,.38,0,0,0];lathe(x,z,[[.925,r*.60],[.925,R]],48,top);lathe(x,z,[[1.05,R*1.01],...arc(R-.028,1.062,.030,0,q,5),[1.090,R*.80],[1.080,R*.77],[1.080,R*.46],[1.086,R*.44],[1.086,R*.38],[1.080,R*.36],[1.080,.001]],48,top);lathe(x,z,[[.900,r*.63],[.898,r*.76],[.914,r*.76],[.916,r*.63]],40,top);
  grid(40,1,(i,j)=>{const a=face-1.02+2.04*(1-i),q=r+.003;return [x+Math.cos(a)*q,.13+.56*j,z+Math.sin(a)*q,Math.cos(a),0,Math.sin(a),0,0,0,5,i,1-j,1,0];});
  // A capsule, half pink and half blue. p: its middle, A: which way it lies.
  const pill=(p,A,L,w,n,m)=>{const l=Math.hypot(...A),d=A.map(k=>k/l),o=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],b=[d[1]*o[2]-d[2]*o[1],d[2]*o[0]-d[0]*o[2],d[0]*o[1]-d[1]*o[0]],h=Math.hypot(...b),B=b.map(k=>k/h),C=[d[1]*B[2]-d[2]*B[1],d[2]*B[0]-d[0]*B[2],d[0]*B[1]-d[1]*B[0]];
   for(const s of [-1,1])grid(n,m,(i,j)=>{const t=Math.max(0,(i*(n)-1)/(n-1)),g=j*TAU,u=w*(s<0?1.05:1),cs=Math.cos(t*q),sn=Math.sin(t*q),along=i===0?0:L-w,e=[0,1,2].map(k=>s*d[k]*sn+(B[k]*Math.cos(g)+C[k]*Math.sin(g))*cs);return [...p.map((k,c)=>k+s*d[c]*along+e[c]*u),...e,...s<0?PINK:BLUE,2,.5,0,0,0];});};
  for(const [u,v,t] of [[7.05,-1.42,.3],[6.72,-1.62,-.5],[6.86,-1.12,1.2]])pill(W([u,.034,v]),[Math.cos(t),0,Math.sin(t)],.080,.033,6,14);
  // And the ones still in it, heaped to just over the label. Those right behind the label are left out: nobody sees them.
  let seed=7;const any=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let k=0;k<10;k++)for(let i=0;i<8;i++){const a=(i+k*.5+any()*.35)*TAU/8,off=Math.abs(Math.atan2(Math.sin(a-face),Math.cos(a-face))),t=(any()-.5)*2.2,far=.182-any()*.01;if(k<8&&off<.64)continue;pill([x+Math.cos(a)*far,.055+k*.073+any()*.015,z+Math.sin(a)*far],[-Math.sin(a)*Math.cos(t),Math.sin(t)*.8,Math.cos(a)*Math.cos(t)],.070,.031,4,8);}
  for(let i=0;i<4;i++){const a=i*TAU/4+.4;pill([x+Math.cos(a)*.075,.735+any()*.03,z+Math.sin(a)*.075],[Math.cos(a*2.3),.25*any(),Math.sin(a*2.3)],.070,.031,4,8);}}
  // The models: two ducks.
  const own=(part,put)=>{const [from,many]=model.span(0,part);for(let i=from;i<from+many;i++){const k=model.lists[0][i],p=[0,1,2].map(a=>model.P[a][k]/16000),n=[0,1,2].map(a=>model.N[a][k]/127);d.push(...put(p,n));}};
  for(const k of [0,1])own(0,(p,n)=>[...p,...n,0,0,0,6,0,0,0,k]);
  return d;}
 const edge=gl.createVertexArray();gl.bindVertexArray(edge);{const a=.5,h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(-HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);}
 // The five flames, two triangles each.
 const cards=gl.createVertexArray();gl.bindVertexArray(cards);fill(CANDLES.flatMap((c,i)=>[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].flatMap(q=>[...q,c.x,c.h+.055,c.z,i])));for(const [i,n,o] of [[0,2,0],[1,4,8]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,o);}gl.bindVertexArray(null);
 // The ducks: where, which way they look, and how they sway. The left one looks to the right, the right one to the left. home: where they drift back to.
 const HOME=[[POOL.x+.05,POOL.z+.27,-Math.PI/2+.12],[POOL.x-.06,POOL.z-.27,Math.PI/2-.10]],now={tick:20,ducks:HOME.map(([x,z,yaw],i)=>({x,z,yaw,vx:0,vz:0,way:i*2.4+.5})),drops:Array.from({length:6},()=>[0,0,-99,0]),next:0,last:null,near:0,sunk:false};
 // Which place beside them a duck takes: the two sort themselves by which is further to that side, so they never cross over the legs.
 const LINE=Array.from({length:120},(_,i)=>{const a=i*Math.PI/60,l=POOL.mid+POOL.wave*Math.cos(5*a);return [POOL.x-l*Math.cos(a),POOL.z-l*Math.sin(a)];}),/* how far a duck is from the middle of the tube, measured truly */toLine=(x,z)=>{let d=9;for(const [a,b] of LINE)d=Math.min(d,Math.hypot(a-x,b-z));return d;};
 const bed=i=>{const [a,b]=soak.now.beds,side=k=>(k.x-b.x)*(a.x-b.x)+(k.z-b.z)*(a.z-b.z),mine=side(now.ducks[i]),other=side(now.ducks[1-i]),half=((a.x-b.x)**2+(a.z-b.z)**2)/2,/* both on one side of the legs: the one further back goes round */on=k=>(k.x-soak.now.hips.x)*(soak.now.feet.x-soak.now.hips.x)+(k.z-soak.now.hips.z)*(soak.now.feet.z-soak.now.hips.z);if((mine-half)*(other-half)>0){const back=on(now.ducks[i])<on(now.ducks[1-i])||on(now.ducks[i])===on(now.ducks[1-i])&&!i;return mine>half===back?1:0;}return mine>other||mine===other&&!i?0:1;};
 // Where duck i goes while someone sits: to its bed, or first round behind their back when their legs are in between.
 const berth=i=>{const {beds,hips}=soak.now,b=beds[bed(i)],k=now.ducks[i],m={x:(beds[0].x+beds[1].x)/2,z:(beds[0].z+beds[1].z)/2},l=Math.hypot(b.x-m.x,b.z-m.z),x=(b.x-m.x)/l,z=(b.z-m.z)/l;if((k.x-m.x)*x+(k.z-m.z)*z>.08)return b;const fx=(m.x-hips.x)/.38,fz=(m.z-hips.z)/.38;return {x:hips.x-fx*.42+x*.28,z:hips.z-fz*.42+z*.28};};
 const flatDucks=new Float32Array(8),flatDrops=new Float32Array(24),splash=(x,z,much)=>{now.drops[now.next]=[x,z,now.tick,much];now.next=(now.next+1)%6;};
 const more=u=>{if(u.tick)gl.uniform1f(u.tick,now.tick);if(u.duck)gl.uniform4fv(u.duck,flatDucks);if(u.drops)gl.uniform4fv(u.drops,flatDrops);};
 const pack=()=>{now.ducks.forEach((k,i)=>flatDucks.set([k.x,k.z,k.yaw,k.way],i*4));now.drops.forEach((k,i)=>flatDrops.set(k,i*4));};pack();soak.ducks=now.ducks;let wet_=0,lap=0;
 return {now,rim(){gl.bindVertexArray(edge);gl.drawArrays(gl.TRIANGLES,0,18);},
  async load({got,url,model}){const [t,m]=await Promise.all([got(url).then(r=>r.blob()).then(b=>createImageBitmap(b)),unpacked(got,model,1)]);picture=t;const d=goodsList(m);things=list(d,14,[3,3,4,4],(ix,a)=>goods.sort(ix,i=>a[i*14+9]));},
  // Once the crosses' scratches have moved elsewhere (cross.js merge), their place on the chip is free for this room's picture.
  hang(){gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGB8,picture.width,picture.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGB,gl.UNSIGNED_BYTE,picture);picture.close();picture=null;for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,n);ready=true;},
  // you: where the visitor stands. In calm mode nothing moves by itself, and the ducks lie where they were painted.
  step(dt,you,still){if(still){now.ducks.forEach((k,i)=>{[k.x,k.z,k.yaw]=HOME[i];k.vx=k.vz=0;if(soak.now){const b=soak.now.beds[bed(i)];k.x=b.x;k.z=b.z;}});for(const k of now.drops)k[3]=0;now.last=null;pack();return;}
   now.tick+=dt;const s=soak.now;now.near+=((s?s.k:0)-now.near)*(1-Math.exp(-dt*1.2));/* a big ring as they sink into the water */if(!!s&&s.k>.7!==now.sunk){now.sunk=!now.sunk;splash(s.hips.x,s.hips.z,1.6);}else if(!s)now.sunk=false;const wet=inPool(you.x,you.z);if(!wet)now.last=null;else if(!now.last||Math.hypot(you.x-now.last[0],you.z-now.last[1])>.28){splash(you.x,you.z,now.last?.75:1.15);now.last=[you.x,you.z];}
   /* Otis: a ring as he lands, and small ones while he is in */const cat=soak.cat;if(!cat)wet_=0;else if(cat.splash!==wet_){wet_=cat.splash;lap=0;splash(cat.x,cat.z,1.3);}else if(cat.wet&&(lap+=dt)>3.4){lap=0;splash(cat.x,cat.z,.4);}
   now.ducks.forEach((k,i)=>{const [hx,hz,yaw]=HOME[i],t=now.tick*.21+i*2.6,b=s&&berth(i),to=[(b?b.x:hx)+(b?.03:.10)*Math.sin(t),(b?b.z:hz)+(b?.03:.07)*Math.sin(t*1.37+1)],pull=b?.8:.35;let ax=(to[0]-k.x)*pull,az=(to[1]-k.z)*pull;
    const push=(x,z,far,much)=>{const p=k.x-x,q=k.z-z,l=Math.hypot(p,q)||.01;if(l<far){ax+=p/l*(far-l)*much;az+=q/l*(far-l)*much;}};if(s){/* clear of the body and the legs */const p=s.feet.x-s.hips.x,q=s.feet.z-s.hips.z,l=Math.max(0,Math.min(1,((k.x-s.hips.x)*p+(k.z-s.hips.z)*q)/(p*p+q*q||1)));push(s.hips.x+p*l,s.hips.z+q*l,.38,14);}else if(wet)push(you.x,you.z,.62,9);const o=now.ducks[1-i];push(o.x,o.z,.40,5);if(cat)push(cat.x,cat.z,cat.wet?.36:.52,20);
    k.vx=(k.vx+ax*dt)*Math.exp(-dt*1.1);k.vz=(k.vz+az*dt)*Math.exp(-dt*1.1);k.x+=k.vx*dt;k.z+=k.vz*dt;if(cat?.wet){/* nor into Otis */const p=k.x-cat.x,q=k.z-cat.z,l=Math.hypot(p,q)||.01,o=.28-l;if(o>0){k.x+=p/l*o;k.z+=q/l*o;}}
    {/* nor into the other duck */const p=k.x-o.x,q=k.z-o.z,l=Math.hypot(p,q)||.01,c=.27-l;if(c>0){const into=Math.min(0,(k.vx*p+k.vz*q)/l);k.x+=p/l*c;k.z+=q/l*c;k.vx-=p/l*into;k.vz-=q/l*into;}}
    // Never through the tube: back towards the middle. Along it a duck slides on, else it sticks behind the back of who sits there.
    for(let n=0;n<4;n++){const over=POOL.tube+.11-toLine(k.x,k.z);if(over<=0)break;const p=POOL.x-k.x,q=POOL.z-k.z,l=Math.hypot(p,q)||1;k.x+=p/l*over;k.z+=q/l*over;const into=Math.min(0,(k.vx*p+k.vz*q)/l);k.vx-=p/l*into;k.vz-=q/l*into;}
    const own=yaw+.35*Math.sin(now.tick*.17+i*1.9)+(k.x-hx)*.8*(1-now.near);/* beside someone they look up at them */const to_=Math.atan2(you.z-k.z,you.x-k.x)+.25*Math.sin(now.tick*.3+i*2);k.yaw=own+Math.atan2(Math.sin(to_-own),Math.cos(to_-own))*now.near;});pack();},
  draw({set,inView}){if(!ready)return;const pool=inView(POOL.x,.2,POOL.z,1.6),seen={0:pool,1:inView(X0-4,4.1,Z,3.6),3:inView(BUNCH.x,BUNCH.y,BUNCH.z,1.2),2:inView(X0-4,ROOM.h/2,Z,5.4),6:pool,8:false},/* the walls only the room has: the screen, the writing, the water */walls={3:inView(X1,ROOM.h/2,Z,3.7),4:inView(X0-4,ROOM.h/2,Z+ROOM.half,4.8),5:pool};
   gl.bindVertexArray(things);goods.draw(set,more,k=>seen[k]);gl.bindVertexArray(room);shell.draw(set,more,k=>walls[k]??true);gl.bindVertexArray(null);},
  // The flames shine over everything behind them, so they come last.
  over({set,inView}){if(!ready)return;
   // The bottle's plastic, its far side first.
   if(inView(BOTTLE.x,.5,BOTTLE.z,.7)){gl.bindVertexArray(things);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);for(const face of [gl.FRONT,gl.BACK]){gl.cullFace(face);goods.draw(set,more,k=>k===8);}gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);}
   if(!inView(CANDLES[3].x,1.5,CANDLES[3].z,3.9))return;set(flames);more(flames.u);gl.bindVertexArray(cards);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,CANDLES.length*6);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};}
