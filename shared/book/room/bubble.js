// The second room off the endless one, across from the bounce house: a tiled hall and room after the author's picture, with a glittering floor,
// a path of glowing stars from the hallway to the door marked EXIT, fish lying on the floor, bubbles in the air, and one special fish floating in the biggest bubble.
// Everything lies at negative x. The fish are the author's own drawings (fish.webp, scripts/room/fish.mjs). Through the exit is the dark room (dark.js).
import {HALF,DOOR} from './shaders.js';
import {IN,HALL,ROOM,EXIT,END,DARK,isDark,clearDark} from './exit.js';
import {createDark} from './dark.js';
import {GLOSS} from './floor.js';import {BENT} from './bend.js';
import {createKinds,joined} from './kinds.js';
import {GIRL,HEAD,GIRLSHADER,WATERSHADER,WATER,girlBody,inWater,place} from './girl.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=DOOR.z;
export const isSoap=x=>x<-HALF;
// Where you can stand, and where the camera fits.
export const SOAPZONES=[[-IN-.4,-HALF+.8,Z-DOOR.half+.3,Z+DOOR.half-.3],[HALL.x1-.45,-IN-.35,Z-HALL.half+.35,Z+HALL.half-.35],[ROOM.x1+.35,ROOM.x0-.35,Z-ROOM.half+.35,END-.35],[EXIT.x-EXIT.half+.27,EXIT.x+EXIT.half-.27,END-.4,DARK.z0+.4],[DARK.x0+.35,DARK.x1-.35,DARK.z0+.35,DARK.z1-.35]];
export function clearSoap(x,y,z){const m=.2,w=Math.abs(z-Z);if(z>END-m-.05&&(z>END+.3||Math.abs(x-EXIT.x)<EXIT.half-m))return clearDark(x,y,z);if(y<.22||y<GIRL.h+.1&&Math.hypot(x-GIRL.x,z-GIRL.z)<GIRL.r)return false;return x>-IN-m-.05&&w<DOOR.half-m&&y<DOOR.h-m||x<HALL.x0-m&&x>HALL.x1-m-.05&&w<HALL.half-m&&y<HALL.h-m||x<ROOM.x0-m&&x>ROOM.x1+m&&w<ROOM.half-m&&y<ROOM.h-m;}
// Where each fish is in fish.webp (left, top, width, height), and how thick it is for its length.
const FISH={herring:[8,8,616,234,.085],long:[8,330,687,139,.05],short:[8,560,403,181,.1],disc:[440,540,526,425,.12],girl:[8,1030,423,403,.24],tail:[712,8,300,360,.035]};
// The special fish's tail grows out of the end of its body: where its corner is on the body's drawing. Both hang from the middle of the two together (SHIFT).
const TAIL=[468,26],SHIFT=.2;
// kind, x, z, length, turn. All of them lie clear of the way to the exit.
const LYING=[['herring',-17.6,Z-1.75,0.92,.35],['long',-18.7,Z+2.7,0.73,-.5],['short',-20.6,Z-.95,0.47,1.9],['long',-22.4,Z-3.1,0.83,2.7],['herring',-25.3,Z+.7,0.83,-2.2],['short',-16.7,Z+3.9,0.50,.9],['short',-19.4,Z-3.9,0.45,-.7],['long',-26.1,Z-2.1,0.68,1.2],['short',-21.4,Z+4.1,0.52,3.4],['herring',-24.2,Z-4.2,0.87,.1],['short',-26.4,Z+3.6,0.42,-1.2],['long',-12.4,Z-.95,0.59,.25]];
const VIEW='uniform vec3 R,U,D;uniform vec2 tanF;vec4 seen(vec3 p){vec3 r=p-eye;float z=dot(r,D);return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}';
// From the endless room only what shows through the doorway counts.
const THROUGH=`float away=0.;if(eye.x>${f(-HALF)}){if(at.x<${f(-HALF-.001)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(abs(g.z-${f(Z)})>${f(DOOR.half+.12)}||g.y>${f(DOOR.h+.12)})discard;away=fogged(length(g-eye));}}`;
const STEP=.7167;// one tile
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;${VIEW}out vec3 at,nor;out vec2 q;flat out int kind;void main(){at=v;nor=n;q=a.yz;kind=int(a.x+.5);gl_Position=seen(v);}`,
`in vec3 at,nor;in vec2 q;flat in int kind;out vec4 o;uniform sampler2D sideT,soapS;uniform vec4 feet;uniform vec2 lifts;uniform vec3 R,D;${GLOSS}
// Glitter: grains in a net of cells. The net grows with distance, so grains stay about as large on the screen and never boil.
float glit(vec2 p,float cell,vec3 e,float k){vec2 g=p/cell,i=floor(g);vec4 h=texelFetch(grainS,ivec2(i+k*37.)&255,0);float d=length(g-i-.25-.5*h.rg),r=.1+.26*h.b*h.b,tw=.5+.5*sin(h.r*90.+dot(e,vec3(h.g-.5,h.a,h.b-.5))*70.+time*(.5+h.g));return step(.34,h.a)*(1.-smoothstep(r*.55,r,d))*(.35+.9*tw*tw*tw);}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
void main(){${THROUGH}
 vec3 ray=at-eye,c;float far=length(ray),side=at.z-${f(Z)};vec3 e=ray/far;bool hall=at.x+nor.x*.01>${f(HALL.x1)};float H=hall?${f(HALL.h)}:${f(ROOM.h)},W=hall?${f(HALL.half)}:${f(ROOM.half)};
 if(kind==0){bool end=abs(nor.x)>.5,left=nor.z<-.5;float along=end?at.z:at.x;vec2 g=vec2(along,at.y)/${STEP},w=fwidth(g)+1e-4;vec4 n=texture(soapS,g*vec2(.21,.36)+(left?vec2(0):vec2(.37,.21))),big=texture(soapS,g/23.+.13);
  vec2 d=.5-abs(fract(g)-.5);float line=min(d.x,d.y),dim=1.-smoothstep(.35,1.1,max(w.x,w.y));
  // The exit's wall: pale pink tiles, each with a dusky smudge of ripples in it. The others: ripples all over, under thin pale lines.
  vec2 m=(fract(g)-.5)*vec2(1.,1.12);float smudge=smoothstep(.5,.12,length(m)+(big.g-.5)*.2);
  vec3 A=mix(vec3(.90,.70,.69),vec3(.69,.47,.49),smudge*(.5+.4*n.r));A=mix(A,vec3(.5,.30,.35),smudge*n.r*.55);
  vec3 B=mix(vec3(.80,.57,.57),vec3(.60,.38,.42),n.r*.8);B=mix(B,vec3(.85,.62,.60),(big.g-.4)*.5);
  c=left?A:B;c=mix(c,c*vec3(1.06,.93,.97),big.g);
  vec2 l=(left?vec2(.022):vec2(.011,.013)),t=(1.-smoothstep(l,l+w*1.2+.012,d))*min(vec2(1),l*1.6/w+.25);float lit=left?.92:.35+.6*smoothstep(.25,.7,texture(soapS,g.yx/9.+.4).g);
  c+=vec3(.30,.20,.19)*exp(-line*(left?11.:17.))*(left?.75:.4)*dim;c=mix(c,vec3(1.,.9,.88),max(t.x,t.y)*lit);
  // Shade where walls meet, and the floor's blue light on their feet.
  float x0=hall?9.:min(at.x-${f(ROOM.x1)},${f(ROOM.x0)}-at.x),corner=end?W-abs(side):x0;c*=1.-.24*exp(-corner*2.4)-.13*exp(-(H-at.y)*2.6);c=mix(c,vec3(.55,.80,.92),.34*exp(-at.y*2.3));c+=vec3(.08,.10,.06)*exp(-(H-at.y)*1.6);
  if(left&&!hall){vec2 s=vec2(${f(EXIT.x)}-at.x,at.y-${f(EXIT.h)});float out_=max(abs(s.x)-${f(EXIT.half+.15)},s.y-.15);c*=1.-.35*exp(-max(out_,0.)*9.);
   // EXIT, by hand: thick, soft, not quite straight.
   s-=vec2(-.02,.5);if(max(abs(s.x)-.9,abs(s.y)-.6)<0.){s.y+=s.x*.07;float d=9.;vec2 p=s+vec2(.49,0);d=min(d,seg(p,vec2(-.1,-.19),vec2(-.11,.2)));d=min(d,seg(p,vec2(-.11,.2),vec2(.1,.185)));d=min(d,seg(p,vec2(-.1,.02),vec2(.07,.01)));d=min(d,seg(p,vec2(-.1,-.19),vec2(.11,-.185)));
    p=s+vec2(.13,0);d=min(d,min(seg(p,vec2(-.12,-.18),vec2(.13,.18)),seg(p,vec2(-.12,.18),vec2(.12,-.2))));p=s-vec2(.17,0);d=min(d,seg(p,vec2(0,-.2),vec2(.01,.19)));p=s-vec2(.47,0);d=min(d,min(seg(p,vec2(-.15,.18),vec2(.16,.19)),seg(p,vec2(0,.18),vec2(-.01,-.21))));
    float hum=.93+.05*sin(time*7.)*sin(time*2.3)+.03*sin(time*1.1),aa=fwidth(d);d-=.036;c+=vec3(.12,.5,.14)*exp(-max(d,0.)*7.)*.55*hum;c=mix(c,vec3(.45,1.,.45)*hum,exp(-max(d,0.)*34.)*.85);c=mix(c,vec3(.88,1.,.82)*hum,1.-smoothstep(-.014-aa,.004+aa,d));}}}
 else if(kind==1){vec4 n=texture(soapS,at.xz/13.),m=texture(soapS,at.zx/5.3+.3);float edge=hall?W-abs(side):min(W-abs(side),min(at.x-${f(ROOM.x1)},${f(ROOM.x0)}-at.x+(abs(side)<${f(HALL.half)}?2.:0.)));edge=max(edge,0.)+(m.g-.5)*.7;
  c=mix(vec3(.50,.76,.99),vec3(.47,.93,1.),smoothstep(.35,.65,n.g));c=mix(c,vec3(.62,.93,.80),smoothstep(1.9,.35,edge)*.8);c=mix(c,vec3(.80,.98,.62),smoothstep(.55,.8,m.g)*smoothstep(2.6,.6,edge)*.5);c=mix(c,vec3(.41,.60,.62),smoothstep(.75,-.1,edge)*.75);c=mix(c,vec3(.55,.64,.88),smoothstep(.58,.8,n.a)*.45);
  // A shine that takes on the walls' pink when you look along the floor.
  float shine=pow(1.-abs(e.y),4.);c=mix(c,vec3(.86,.68,.74),shine*.42*(1.-max(sheen,0.)));
  if(sheen>0.){float low=1.-abs(e.y);vec3 g=gloss((vec2(n.r,m.r)-.5)*.022,R,D,.8);c=mix(c,c*g*vec3(1.05,1.12,1.2)+g*vec3(.34,.42,.5),sheen*mix(.3,.72,low*low));}
  vec2 wx=fwidth(at.xz);float w=max(sqrt(wx.x*wx.y),.35*max(wx.x,wx.y))*3.7,l=max(0.,log2(w/.013+1e-4)),k=floor(l),t=l-k,s0=.013*exp2(k),speck=mix(glit(at.xz,s0,e,k),glit(at.xz,s0*2.,e,k+1.),t);vec2 turned=vec2(at.x*.8-at.z*.6,at.x*.6+at.z*.8);
  float coarse=glit(turned,max(.05,s0*2.6),e,5.)*step(.45,m.r+m.b*.5),dust=texture(soapS,at.xz*1.9).b;c*=.93+.14*dust;c=mix(c,vec3(.42,.80,.93),.3*step(.62,texelFetch(grainS,ivec2(floor(turned/s0/1.3))&255,0).b)*(1.-t*.5));
  c=mix(c,vec3(1.),min(1.,speck*(.62+.35*m.a)));c=mix(c,vec3(1.,.98,1.),min(1.,coarse*.8));c+=vec3(.35,.4,.45)*pow(coarse,3.);
  vec2 a=at.xz-feet.xy,b=at.xz-feet.zw,u=at.xz-who.xy;c*=1.-who.z*min(vec3(.8),vec3(.95,.88,.68)*(.42*exp(-dot(u,u)*5.)+.6*lifts.x*exp(-dot(a,a)*60.)+.6*lifts.y*exp(-dot(b,b)*60.)));}
 else if(kind==2){vec4 n=texture(soapS,at.xz/11.+.2),m=texture(soapS,at.zx/4.1);c=mix(vec3(.94,.97,.93),vec3(.79,.93,.66),smoothstep(.42,.75,n.g*.7+m.g*.3));c=mix(c,vec3(1.),smoothstep(.5,.75,n.a)*.6);c*=1.-.12*exp(-(W-abs(side))*2.);}
 else if(kind==3){float into=${f(-HALF)}-at.x;c=texture(sideT,vec2(at.z/26.+sign(side)*into/26.,(5.-at.y)/5.)).rgb*(nor.y<-.5?.6:.74);c+=vec3(.22,.14,.17)*smoothstep(0.,.25,into);}
 // The exit's frame: smooth and shiny, white where it catches the light.
 else if(kind==4){float h=q.x,b=smoothstep(.0,.16,h)*smoothstep(.5,.3,h);c=mix(vec3(.66,.43,.47),vec3(.93,.76,.77),smoothstep(1.,.45,h));c=mix(c,vec3(1.,.97,.96),b);c=mix(c,vec3(.55,.33,.38),smoothstep(.62,.7,h)*smoothstep(.86,.74,h)*.7);c*=nor.z<-.5?1.:.8;c+=.09*sin(q.y*2.1+eye.x*1.4+eye.z)*b;}
 // Behind it: nothing but dark plum static, with a pink scribble here and there.
 else{vec2 p=vec2(abs(nor.x)>.5?at.z:at.x,abs(nor.y)>.5?at.z:at.y);float into=clamp((at.z-${f(END)})/${f(EXIT.deep)},0.,1.),px=max(fwidth(p.x),fwidth(p.y)),cell=max(.006,px*1.3);vec4 n=texelFetch(grainS,ivec2(floor(p/cell)+grainT*vec2(13.,29.))&255,0);vec4 m=texture(soapS,p/2.3+vec2(0,time*.01));
  c=mix(vec3(.40,.17,.30),vec3(.24,.07,.19),smoothstep(.0,2.2,at.y+(m.g-.5)));c*=.55+.9*n.r;c+=vec3(.45,.2,.42)*step(.93,n.g)*.8;float line=abs(m.a-.5+.08*(m.g-.5));c+=vec3(.75,.08,.35)*(1.-smoothstep(.004,.02,line))*step(.55,m.r)*.6;if(kind==6)c*=mix(1.15,.8,into);}
 c=mix(c,gloom(away),away);o=vec4(grain(c,.055),1);}`];
// The soft lights along the path, as they fall on a body (lamps.js): where, how far along the path, and the color, a little paler than the stars'.
const TINTS=[[1,.62,.34],[1,.2,.86],[.55,.36,1],[1,.8,.2],[.32,.74,1],[1,.34,.62]];
// Flat things on the floor: shadows, soft light and stars. spot: where and how large; look: kind, color, its place along the path, its turn.
const MARK=[`layout(location=0) in vec2 v;layout(location=1) in vec4 spot;layout(location=2) in vec4 look;${VIEW}out vec3 at;out vec2 q;flat out vec4 k;void main(){q=v;k=look;float C=cos(look.w),S=sin(look.w);vec2 p=v*spot.zw;at=vec3(spot.x+p.x*C-p.y*S,.004+.0015*look.x,spot.y+p.x*S+p.y*C);gl_Position=seen(at);}`,
`in vec3 at;in vec2 q;flat in vec4 k;out vec4 o;
float star(vec2 p,float r,float rf){const vec2 a=vec2(.809016994,-.587785252),b=vec2(-a.x,a.y);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=r;vec2 s=rf*vec2(-a.y,a.x)-vec2(0,1);float h=clamp(dot(p,s)/dot(s,s),0.,r);return length(p-s*h)*sign(p.y*s.x-p.x*s.y);}
void main(){${THROUGH}
 if(k.x<.5){float a=exp(-dot(q,q)*3.2)*.5*(1.-smoothstep(.8,1.,length(q)));o=vec4(vec3(.24,.27,.60)*a,a)*(1.-away);return;}
 // The light runs along the path towards the exit.
 float beat=.84+.2*sin(time*1.5-k.z*16.)+.08*sin(time*.7+k.z*90.);
 vec3 c=k.y<.5?vec3(1.,.66,.36):k.y<1.5?vec3(1.,.2,.92):k.y<2.5?vec3(.60,.38,1.):k.y<3.5?vec3(1.,.86,.10):k.y<4.5?vec3(.40,.78,1.):vec3(1.,.34,.66);
 if(k.x<1.5){float a=exp(-dot(q,q)*3.)*(1.-smoothstep(.7,1.,length(q)))*.8*beat;o=vec4(mix(c,vec3(1.),.72)*a,a*.8)*(1.-away);return;}
 vec2 p=q*3.3;p+=.045*sin(p.yx*4.+k.z*50.);float d=star(p,1.,k.x>3.5?.52:.46),aa=fwidth(d)+1e-4,glow=(exp(-max(d,0.)*4.2)*.75+exp(-max(d,0.)*1.5)*.5)*(1.-smoothstep(.55,1.,length(q))),fill,line;
 if(k.x<2.5){line=1.-smoothstep(.045,.06+aa,abs(d+.03));fill=.55;}// an outline, its color inside
 else if(k.x<3.5){line=(1.-smoothstep(-.02,aa,d))*smoothstep(.0,aa+.03,star(p,.36,.5));fill=.9;}// white, with a small star left open
 else{line=1.-smoothstep(-.02,aa,d);fill=1.;}
 float a=min(1.,glow*beat);vec3 l=mix(c,vec3(1.),.22*a)*a;a*=.82;float in_=(1.-smoothstep(0.,aa,d))*fill*.7;l=mix(l,mix(c,vec3(1),.35),in_);a=mix(a,1.,in_);l=mix(l,vec3(1.),line*(.86+.14*beat));a=mix(a,1.,line*(.86+.14*beat));o=vec4(l,a)*(1.-away);}`];
// A fish. foot: its middle, turn_: which way it lies, wide: its length, lie: 0 on the floor, 1 swimming in its bubble. v: along it, down it, thickness (minus: its far side).
const SCALES=[`layout(location=0) in vec3 v;layout(location=1) in vec2 a;${VIEW}uniform sampler2D fishT;uniform vec3 foot;uniform float turn_,wide,lie;out vec3 at;out vec2 q;flat out float side,thick;
void main(){q=a;side=sign(v.z);thick=abs(v.z);float C=cos(turn_),S=sin(turn_),h=max(0.,textureLod(fishT,a,0.).a-.25)*1.333*v.z;vec3 p;if(lie<.5)p=vec3(v.x*C-v.y*S,h,v.x*S+v.y*C)*wide+vec3(0,.006,0);else{float w=lie<1.5?max(0.,v.x+.7):0.,tail=sin(time*1.5-w*2.6)*.085*w*w;p=vec3(v.x,-v.y,(lie<1.5?h:h*mix(.42,1.,smoothstep(-.52,-.12,v.x)))+tail)*wide;p=vec3(p.x*C-p.z*S,p.y,p.x*S+p.z*C);}at=p+foot;gl_Position=seen(at);}`,
`in vec3 at;in vec2 q;flat in float side,thick;out vec4 o;uniform sampler2D fishT;uniform float turn_,lie;
void main(){${THROUGH}
 vec4 t=texture(fishT,q);float a=t.a,w=fwidth(a)+1e-4,cover=clamp((a-.125)/w+.5,0.,1.);if(cover<.02)discard;const vec2 E=5./vec2(1024,1480);
 vec2 g=vec2(textureLod(fishT,q+vec2(E.x,0),0.).a-textureLod(fishT,q-vec2(E.x,0),0.).a,textureLod(fishT,q+vec2(0,E.y),0.).a-textureLod(fishT,q-vec2(0,E.y),0.).a)*thick*48.;float C=cos(turn_),S=sin(turn_);vec3 n;
 if(lie<.5)n=vec3(-g.x*C+g.y*S,1.,-g.x*S-g.y*C);else{n=vec3(-g.x,g.y,side);n=vec3(n.x*C-n.z*S,n.y,n.x*S+n.z*C);}n=normalize(n);
 vec3 e=normalize(eye-at),L=normalize(vec3(.25,.85,-.3)),r=reflect(-e,n),c=pow(t.rgb,lie<.5?vec3(1.12,1.26,1.1):lie<1.5?vec3(1.25,1.5,1.45):vec3(.94,.92,.92));float lit=dot(n,L);c*=lie<.5?mix(vec3(.60,.52,.78),vec3(1.06,1.02,1.03),smoothstep(-.4,.9,lit)):mix(vec3(.80,.70,.86),vec3(1.14,1.10,1.08)*(lie>1.5?.93:1.),smoothstep(-.75,.6,lit));
 // Wet: a hard light on it, and a thin film of color where it turns away.
 float rim=pow(1.-max(0.,dot(n,e)),3.);c=mix(c,.7+.3*cos(6.28*(rim*.9+at.x*.7+vec3(.0,.33,.62))),rim*(lie<.5?.55:.3));c+=vec3(1.,.95,1.)*(pow(max(0.,dot(r,L)),42.)*.5+pow(max(0.,dot(r,L)),7.)*.1)*(lie>1.5?.35:1.);
 if(lie<.5)c*=.72+.28*smoothstep(.0,.03,at.y);c=mix(c,gloom(away),away);o=vec4(grain(c,.05),cover);}`];
// Bubbles are drawn as discs that face you. spot: middle and size; look: which one it is, and how much of it is there.
const SOAP=[`layout(location=0) in vec2 v;layout(location=1) in vec4 spot;layout(location=2) in vec2 look;${VIEW}out vec3 at;out vec2 q;flat out vec2 k;flat out float dot_;
void main(){q=v*1.12;k=look;vec3 f=spot.xyz-eye;float d=length(f);f/=max(d,1e-4);vec3 x=normalize(cross(f,vec3(0,1,0))+vec3(1e-5,0,0)),y=cross(x,f);dot_=d*tanF.y*2./size.y/spot.w;float w=.022*sin(time*2.1+look.x*9.)+.012*sin(time*3.7+look.x*23.),l=look.x*5.+time*.2,cl=cos(l),sl=sin(l);vec2 b=q*mat2(cl,-sl,sl,cl);b*=vec2(1.+w,1.-w);b=b*mat2(cl,sl,-sl,cl);at=spot.xyz+(x*b.x+y*b.y)*spot.w;gl_Position=seen(at);}`,
`in vec3 at;in vec2 q;flat in vec2 k;flat in float dot_;out vec4 o;uniform sampler2D soapS;${BENT}
vec3 film(float t){return .76+.27*cos(6.2832*(t+vec3(.0,.36,.66)));}
void main(){float r=length(q);if(r>1.12)discard;${THROUGH}
 float z=sqrt(max(0.,1.-r*r)),slow=time*.021;vec2 p=q/(1.05+z)*.2;float A=k.x*2.4+time*.05,C=cos(A),S=sin(A);p=mat2(C,-S,S,C)*p;vec4 n=texture(soapS,p+k.x*vec2(.37,.71)+vec2(slow,-slow*.6)),m=texture(soapS,p*1.5+(n.ga-.5)*.22+k.x*.53+vec2(-slow,slow));
 // Soap runs in bands: thick below, thin above, stirred by itself.
 float t=m.g*1.15+n.a*.5+r*r*.8-q.y*.2+k.x*.31;vec3 c=film(t);float milk=smoothstep(.35,.75,n.g),rim=smoothstep(.62,.99,r);
 c=mix(c,vec3(1.,.95,.98),(.22+.45*milk)*(1.-rim));c=mix(c,mix(vec3(1.,.55,.95),vec3(.62,.42,1.),smoothstep(-.7,.7,q.x*.8-q.y*.5+(n.r-.5))),rim*.62);
 float whole=k.x==0.?.6:1.,a=(.2+.24*milk*(1.-rim*.5)+.24*smoothstep(.45,.8,m.g))*whole+.6*rim*rim;
 // Two windows of light: one high on the near side, its double low on the far side.
 vec2 h=q-vec2(-.42,.5);h=vec2(h.x*.77+h.y*.64,h.y*.77-h.x*.64);float shine=exp(-(h.x*h.x*16.+h.y*h.y*70.))*.85;h=q-vec2(.44,-.52);h=vec2(h.x*.77+h.y*.64,h.y*.77-h.x*.64);shine+=exp(-(h.x*h.x*13.+h.y*h.y*90.))*.45;c=mix(c,vec3(1.),shine);a=max(a,shine);
 float aa=max(dot_*1.2,.012),edge=1.-smoothstep(1.-aa,1.+aa*.3,r),halo=exp(-max(r-1.,0.)*30.)*.3*(1.-smoothstep(1.04,1.12,r));vec3 g=vec3(.93,.62,1.);
 o=mix(vec4(g*halo,halo),vec4(c,1.)*min(a,.93),edge)*k.y*(1.-away);
 // The view through it, bent; the film is thinner then, so you see it. Below 0: only the view, for the special one, whose fish comes between the two.
 if(bend!=0.){if(bend<0.)o=vec4(0);else o*=mix(1.,.72,bend*edge*(1.-shine));float w=abs(bend)*edge*k.y*(1.-away)*(1.-o.a);o+=vec4(bent(q,r,dot_,(n.ga-.5)*.16)*w,w);}}`];
// Smooth noise for all of this, painted once; joins up on every side. r: ripples, g: clouds, b: dust, a: other clouds.
const NOISE=['layout(location=0) in vec2 v;void main(){gl_Position=vec4(v,0,1);}',`out vec4 o;
float r1(ivec2 p,int s){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*2246822519u;h=(h^(h>>13))*1274126177u;h=(h^(h>>16))*2654435769u;return float((h^(h>>15))&65535u)/65535.;}
float at(vec2 p,ivec2 n,int s){p=fract(p)*vec2(n);ivec2 i=ivec2(p),j=(i+1)%n;vec2 t=fract(p);t=t*t*t*(t*(t*6.-15.)+10.);return mix(mix(r1(i,s),r1(ivec2(j.x,i.y),s),t.x),mix(r1(ivec2(i.x,j.y),s),r1(j,s),t.x),t.y);}
float cloud(vec2 p,int n,int s){return at(p,ivec2(n),s)*.5+at(p,ivec2(n*2),s+1)*.27+at(p,ivec2(n*4),s+2)*.15+at(p,ivec2(n*9),s+3)*.08;}
void main(){vec2 p=gl_FragCoord.xy/1024.;float bend=at(p,ivec2(9,7),1)*.05+at(p,ivec2(22,17),2)*.018;vec2 w=p+vec2(0,bend);float a=at(w,ivec2(15,62),3),b=at(w,ivec2(31,120),4),c=at(p,ivec2(12,16),5);
 float r=smoothstep(.42,.8,a*.62+b*.38+(c-.5)*.35);o=vec4(r,smoothstep(.2,.8,cloud(p+.03*at(p,ivec2(5),9),4,10)),at(p,ivec2(256),20)*.6+r1(ivec2(gl_FragCoord.xy),21)*.4,smoothstep(.2,.8,cloud(p,5,30)));}`];
function shell(){const d=[],quad=(kind,n,p,q=[[0,0],[0,0],[0,0],[0,0]])=>{for(const i of [0,1,2,0,2,3])d.push(...p[i],...n,kind,...q[i]);};
 const across=(kind,x,z0,z1,y0,y1,n)=>quad(kind,[n,0,0],[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]]),along=(kind,z,x0,x1,y0,y1,n)=>quad(kind,[0,0,n],[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]),level=(kind,y,x0,x1,z0,z1,n)=>quad(kind,[0,n,0],[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]);
 const D=DOOR.half,L=HALL.half,W=ROOM.half,e=.01,X=EXIT.x,h=EXIT.half,T=EXIT.h;
 for(const s of [-1,1]){along(3,Z+s*D,-HALF,-IN-e,0,DOOR.h,-s);along(0,Z+s*L,HALL.x0,HALL.x1-e,0,HALL.h,-s);across(0,HALL.x0,Z+s*D,Z+s*(L+e),0,HALL.h,-1);across(0,ROOM.x0,Z+s*L,Z+s*(W+e),0,ROOM.h,-1);}
 level(3,DOOR.h,-HALF,-IN-e,Z-D,Z+D,-1);across(0,HALL.x0,Z-D,Z+D,DOOR.h,HALL.h,-1);across(0,ROOM.x0,Z-L,Z+L,HALL.h,ROOM.h,-1);across(0,ROOM.x1,Z-W-e,Z+W+e,0,ROOM.h,1);along(0,Z-W,ROOM.x0,ROOM.x1,0,ROOM.h,1);
 along(0,END,ROOM.x0,X+h,0,ROOM.h,-1);along(0,END,X-h,ROOM.x1,0,ROOM.h,-1);along(0,END,X-h,X+h,T,ROOM.h,-1);
 level(1,0,-HALF,-IN-e,Z-D,Z+D,1);level(1,0,HALL.x0,HALL.x1-e,Z-L,Z+L,1);level(1,0,ROOM.x0,ROOM.x1,Z-W,Z+W,1);level(2,HALL.h,HALL.x0,HALL.x1-e,Z-L,Z+L,-1);level(2,ROOM.h,ROOM.x0,ROOM.x1,Z-W,Z+W,-1);
 // Its frame, mitred: q.x runs from the opening outwards.
 {const w=.15,o=END-.07;for(const s of [-1,1]){const a=X+s*h,b=X+s*(h+w);quad(4,[0,0,-1],[[a,0,o],[b,0,o],[b,T+w,o],[a,T,o]],[[0,0],[1,0],[1,T],[0,T]]);quad(4,[-s,0,0],[[a,0,o],[a,0,END],[a,T,END],[a,T,o]],[[0,0],[.1,0],[.1,T],[0,T]]);quad(4,[s,0,0],[[b,0,o],[b,0,END],[b,T+w,END],[b,T+w,o]],[[1,0],[.9,0],[.9,T],[1,T]]);}
  quad(4,[0,0,-1],[[X-h,T,o],[X+h,T,o],[X+h+w,T+w,o],[X-h-w,T+w,o]],[[0,0],[0,2],[1,2],[1,0]]);quad(4,[0,1,0],[[X-h-w,T+w,o],[X+h+w,T+w,o],[X+h+w,T+w,END],[X-h-w,T+w,END]],[[1,0],[1,2],[.9,2],[.9,0]]);quad(4,[0,-1,0],[[X-h,T,o],[X+h,T,o],[X+h,T,END],[X-h,T,END]],[[0,0],[0,2],[.1,2],[.1,0]]);}
 return d;}
let seed=11;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},A=(a,b)=>a+(b-a)*rnd();
// The path: from the end of the hall in a slow bend to the exit.
const PATH=[[ROOM.x0-.1,Z],[ROOM.x0-3.6,Z-.9],[EXIT.x+1.2,Z+.2],[EXIT.x,END-.25]],way=t=>{const u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return [0,1].map(i=>PATH.reduce((s,p,j)=>s+p[i]*k[j],0));};
// The path before that: from the endless hallway through the doorway and down the hall. Its light runs on into the room's (their places along the path meet at 0).
function hall(d){const from=-HALF-.12,to=ROOM.x0+.05,long=from-to,pace=t=>-(1-t)*long/13.5,sway=x=>Z+.28*Math.sin((x-to)*.75);
 for(let i=0;i<11;i++){const t=(i+.6)/11,x=from-t*long;d.push(x,sway(x),A(.95,1.2),A(.95,1.2),1,i%6,pace(t),0);}
 const put=[];for(let i=0,tries=0;i<84&&tries<5000;tries++){const t=rnd(),X=from-t*long,wide=X>-IN-.3?.75:.98,Y=sway(X)+(rnd()+rnd()-1)*wide,big=i<18,r=big?A(.14,.23):i<48?A(.075,.125):A(.035,.06),kind=big?(i%4?2:3):i<48?(i%3?3:2):4;if(Math.abs(Y-Z)>(X>-IN-.3?DOOR.half:HALL.half)-.12-r||X>from-r||put.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]+r)*1.12))continue;put.push([X,Y,r]);d.push(X,Y,r*3.3,r*3.3,kind,kind===4?(i%2?0:4):[1,0,3,2,4,1,5,2][i%8],pace(t),A(0,6.28));i++;}}
function marks(){const d=[];for(const [n,x,z,l,a] of LYING){const F=FISH[n],h=l*F[3]/F[2];d.push(x+.02,z+.03,l*.62,h*.85,0,0,0,a);}
 d.push(GIRL.x-.03,GIRL.z+.03,.52,.36,0,0,0,0,GIRL.x,GIRL.z,.27,.2,0,0,0,0);
 for(let i=0;i<15;i++){const t=(i+.5)/15,[x,z]=way(t);d.push(x+A(-.2,.2),z+A(-.2,.2),A(1.05,1.5),A(1.05,1.5),1,i%6,t,0);}
 const put=[];for(let i=0,tries=0;i<120&&tries<6000;tries++){const t=rnd(),[x,z]=way(t),X=x+(rnd()+rnd()-1)*1.1,Y=z+(rnd()+rnd()-1)*.8,big=i<24,r=big?A(.16,.27):i<66?A(.08,.13):A(.035,.06),kind=big?(i%4?2:3):i<66?(i%3?3:2):4;if(Y>END-.3||X>ROOM.x0-.1||put.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]+r)*1.12))continue;put.push([X,Y,r]);d.push(X,Y,r*3.3,r*3.3,kind,kind===4?(i%2?0:4):[1,0,3,2,4,1,5,2][i%8],t,A(0,6.28));i++;} hall(d);
 return d;}
export const HALOS=[...Array.from({length:11},(_,i)=>{const from=-HALF-.12,to=ROOM.x0+.05,long=from-to,t=(i+.6)/11,x=from-t*long;return {x,z:Z+.28*Math.sin((x-to)*.75),t:-(1-t)*long/13.5,c:TINTS[i%6]};}),...Array.from({length:15},(_,i)=>{const t=(i+.5)/15,[x,z]=way(t);return {x,z,t,c:TINTS[i%6]};})];
// A net over the drawing, one for each side that can be seen. Its outermost points are pulled in onto the outline, so the two sides meet without a gap. alpha(x, y): the drawing's thickness there.
function fish(n,alpha){const [x,y,w,h,thick]=FISH[n],I=n==='girl'?72:44,J=n==='girl'?64:n==='disc'||n==='tail'?36:18,d=[],e=4,at=(i,j)=>[x-e+i/I*(w+e*2),y-e+j/J*(h+e*2)],inside=(X,Y)=>alpha(X,Y)>.2,net=[];
 for(let j=0;j<=J;j++)for(let i=0;i<=I;i++){const p=at(i,j);if(inside(...p)){net.push(p);continue;}let X=0,Y=0,c=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=at(i+a,j+b);if(inside(...q)){X+=q[0];Y+=q[1];c++;}}if(!c||!inside(X/c,Y/c)){net.push(c?p:null);continue;}let o=p,q=[X/c,Y/c];for(let k=0;k<9;k++){const m=[(o[0]+q[0])/2,(o[1]+q[1])/2];if(inside(...m))q=m;else o=m;}net.push(o);}
 for(const s of n==='disc'||n==='girl'||n==='tail'?[1,-1]:[1])for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=j*(I+1)+i;for(const t of [[a,a+1,a+I+2],[a,a+I+2,a+I+1]])if(t.every(k=>net[k]))for(const k of t){const [X,Y]=net[k],[,,W,H]=FISH.disc;if(n==='tail')d.push((X-x+TAIL[0])/W-.5-SHIFT,(Y-y+TAIL[1]-H/2)/W,s*thick,X/1024,Y/1480);else d.push((X-x)/w-.5-(n==='disc'?SHIFT:0),((Y-y)/h-.5)*h/w,s*thick,X/1024,Y/1480);}}return d;}
// How each bubble goes: [size, how it moves, then its own numbers]. The first is the special one.
const SPECIAL=.72,BUBBLES=(()=>{const l=[{r:SPECIAL,how:0,x:-20.6,y:1.5,z:Z-1.7,a:.7,b:.14,c:.6}];const sizes=[.44,.4,.36,.33,.3,.28,.27,.25,.23,.21,.19,.17,.15,.13,...Array.from({length:22},()=>A(.03,.1))];
 sizes.forEach((r,i)=>l.push(i%2?{r,how:1,x:A(ROOM.x1+1,ROOM.x0-1),z:A(Z-ROOM.half+1,END-1),a:A(.25,.8),b:0,c:A(.25,.8),long:A(22,46)}:{r,how:0,x:A(ROOM.x1+1.2,ROOM.x0-1.2),y:A(.9,3.5),z:A(Z-ROOM.half+1.2,END-1.2),a:A(.4,1.2),b:A(.15,.45),c:A(.4,1.2)}));
 for(let i=0;i<10;i++)l.push({r:i<3?A(.16,.24):A(.03,.1),how:0,hall:true,x:A(HALL.x1+.5,HALL.x0-.8),y:A(.9,2.7),z:Z+A(-1,1),a:A(.4,1),b:A(.12,.35),c:A(.1,.35)});
 for(let i=0;i<5;i++)l.push({r:[.2,.12,.07,.16,.05][i],how:2,x:EXIT.x+A(-.25,.25),y:A(.7,1.8),z:END,a:A(-.8,1.2),b:A(.2,1.1),c:A(3,4.6),long:A(24,34)});
 return l.map((b,i)=>({...b,p:A(0,6.28),s:A(.75,1.2),at:[0,0,0],size:0,id:i*.618%7}));})();
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function createBubble({gl,program,fill,linked}){// paint draws its corners, or some of them; kinds: the painters it is sorted for (kinds.js).
 const vao=(d,parts,stride,kinds=null)=>{const a=gl.createVertexArray(),{data,ix}=joined(d,stride),n=ix.length;gl.bindVertexArray(a);fill(data);let o=0;parts.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,o*4);o+=n;});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,kinds?kinds.sort(ix,i=>data[i*stride+6]):ix,gl.STATIC_DRAW);return {vao:a,n,paint(from=0,many=n-from){gl.bindVertexArray(a);gl.drawElements(gl.TRIANGLES,many,gl.UNSIGNED_INT,from*4);}};};
 const outside=createKinds({gl,program},SHELL,[[0],[1],[2],[3,4,5,6]],{soapS:13,sideT:1}),mark=program(...MARK),scales=program(...SCALES),soap=program(...SOAP),girl=program(...GIRLSHADER(VIEW,THROUGH,f)),water=program(...WATERSHADER(VIEW,THROUGH,f)),noise=program(...NOISE),dark=createDark({gl,program,vao});
 let her=null;const room=vao(shell(),[3,3,3],9,outside),kinds={};
 const many=(d,parts,use)=>{const m=vao([-1,-1,1,-1,-1,1,1,1],[2],2),b=gl.createBuffer(),stride=parts.reduce((a,b)=>a+b)*4;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),use);let o=0;parts.forEach((n,i)=>{gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,n,gl.FLOAT,false,stride,o);gl.vertexAttribDivisor(i+1,1);o+=n*4;});return {vao:m.vao,b,n:d.length*4/stride};};
 const flat=many(marks(),[4,4],gl.STATIC_DRAW),big=BUBBLES.filter(b=>b.r>.24),under=many(Array(big.length*8).fill(0),[4,4],gl.DYNAMIC_DRAW),air=many(Array(BUBBLES.length*6).fill(0),[4,2],gl.DYNAMIC_DRAW),fizz=many(inWater(0).flat(),[4,2],gl.DYNAMIC_DRAW),shade=new Float32Array(big.length*8),list=new Float32Array(BUBBLES.length*6);
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,x=-HALF,D=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-D-a,-D,-.05,T+a],[D,D+a,-.05,T+a],[-D,D,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(x,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 // Where every bubble is at a time. They make way for you, and stay clear of the walls.
 let when=-1;function drift(t,you){if(t===when)return;when=t;for(const b of BUBBLES){const s=b.s,p=b.p;let x=b.x,y=b.y,z=b.z,k=1;
   if(b.how===0){x+=b.a*(Math.sin(t*.19*s+p)+.35*Math.sin(t*.43*s+p*3));y+=b.b*(Math.sin(t*.27*s+p*2)+.4*Math.sin(t*.62*s+p));z+=b.c*(Math.cos(t*.17*s+p*1.7)+.35*Math.sin(t*.39*s+p*2));}
   else{const u=((t/b.long+p)%1+1)%1;k=ease(u/.08)*ease((1-u)/.05);if(b.how===1){x+=b.a*(Math.sin(t*.24*s+p)+.25*Math.sin(t*.66*s+p*3));z+=b.c*(Math.cos(t*.2*s+p*2)+.25*Math.sin(t*.58*s+p));y=.15+b.r+(ROOM.h-b.r*2-.4)*u;}else{const o=u*u*(3-2*u)*.6+u*.4;x+=b.a*o+.12*Math.sin(t*.4+p);y+=b.b*o+.08*Math.sin(t*.5*s+p);z=END+EXIT.deep-b.r-.03-b.c*o;}}
   // The air in the room moves too, and carries neighbors along together.
   if(b.how!==2){const g=b.hall?.1:.22;x+=g*Math.sin(t*.31+z*.7+y*.5);y+=g*.4*Math.sin(t*.37+x*.6);z+=g*Math.cos(t*.27+x*.5);}
   b.size=b.r*k;const r=b.r;for(const o of [you,GIRL]){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz)||1e-3,room_=r+.42,tall=ease((y-r<1.85?1:0)*(2.1+r-y)/.4);if(d<room_*1.35){const push=(room_*1.35-d)**2/(room_*1.35)*.9*tall+Math.max(0,room_-d)*tall*.3;x+=dx/d*push;z+=dz/d*push;}}
   const m=r+.06,W=b.hall?HALL.half:ROOM.half,far=b.hall?[HALL.x1-.5,HALL.x0+0]:[ROOM.x1,ROOM.x0];if(b.how!==2){z=Math.max(Z-W+m,Math.min(Z+W-m,z));y=Math.max(m,Math.min((b.hall?HALL.h:ROOM.h)-m,y));}else y=Math.min(EXIT.h-r-.05,y+(z<END-.3?0:0));x=Math.max(far[0]+m,Math.min(far[1]-m,x));b.at[0]=x;b.at[1]=y;b.at[2]=z;}
  big.forEach((b,i)=>{const r=b.size*(1.1+b.at[1]*.16);shade.set([b.at[0],b.at[2],r,r,0,0,0,0],i*8);});gl.bindBuffer(gl.ARRAY_BUFFER,under.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,shade);}
 const quads=(m,n)=>{gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);},blend=on=>{if(on){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}else{gl.depthMask(true);gl.disable(gl.BLEND);}};
 const art=p=>{gl.uniform1i(p.u.soapS,13);};
 return {den:dark.den,rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},state:()=>BUBBLES.map(b=>[...b.at,b.size]),special:()=>[...BUBBLES[0].at],
  // A fish underfoot lifts your foot a little.
  floorAt(x,z){if(x>-IN)return 0;let y=0;for(const [n,X,Y,l,a] of LYING){const dx=x-X,dz=z-Y;if(dx*dx+dz*dz>.3)continue;const F=FISH[n],C=Math.cos(a),S=Math.sin(a),u=(dx*C+dz*S)/l*2.1,v=(dz*C-dx*S)/l/(F[3]/F[2])*2.6,k=1-u*u-v*v;if(k>0)y=Math.max(y,F[4]*l*.9*Math.min(1,k*1.6));}return y;},
  // Her body, from girl.bin.
  async load({got,url}){her=vao(girlBody(await (await got(url)).arrayBuffer()),[3,3,3],9);},
  async paint(quad){await linked(noise);gl.activeTexture(gl.TEXTURE14);const drawn=gl.getParameter(gl.TEXTURE_BINDING_2D),map=gl.createTexture(),fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,11,gl.RGBA8,1024,1024);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);gl.viewport(0,0,1024,1024);gl.disable(gl.DEPTH_TEST);gl.useProgram(noise);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);for(const n in FISH){const [x,y,w,h]=FISH[n],X=x-6,Y=y-6,W=w+12,H=h+12,px=new Uint8Array(W*H*4);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,drawn,0);gl.readPixels(X,Y,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const a=(i,j)=>i<0||j<0||i>=W||j>=H?0:px[(j*W+i)*4+3]/255;kinds[n]=vao(fish(n,(u,v)=>{u-=X+.5;v-=Y+.5;const i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;return (a(i,j)*(1-s)+a(i+1,j)*s)*(1-t)+(a(i,j+1)*(1-s)+a(i+1,j+1)*s)*t;}),[3,2],5);}
   gl.deleteFramebuffer(fb);gl.generateMipmap(gl.TEXTURE_2D);},
  // Everything solid, then what lies flat on the floor.
  draw({set,inView,you,t,eye,sheen=0}){drift(t,you);
   // The dark room and this one see each other only through the exit.
   const out_=isDark(eye[0],eye[2]),exit=eye[0]<-HALF&&inView(EXIT.x,EXIT.h/2,END+.25,1.45);if(out_){dark.draw({set,inView});if(!exit)return;}
   set(scales);gl.uniform1i(scales.u.fishT,14);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);
   for(const [n,x,z,l,a] of LYING)if(inView(x,.05,z,l*.55)){const m=kinds[n];gl.uniform3f(scales.u.foot,x,0,z);gl.uniform1f(scales.u.turn_,a);gl.uniform1f(scales.u.wide,l);gl.uniform1f(scales.u.lie,0);m.paint();}
   // Her head moves with her body: the same slow sway as in girl.js.
   const near=inView(GIRL.x,1,GIRL.z,1.1);if(near){const m=kinds.girl;const [hx,hz]=place(HEAD.x+.006*Math.sin(t*.55)+.003*Math.sin(t*.23+1),.007*Math.sin(t*.41));gl.uniform3f(scales.u.foot,hx,HEAD.y+.004*Math.sin(t*1.25-.5),hz);gl.uniform1f(scales.u.turn_,Math.PI+GIRL.turn+.035*Math.sin(t*.31));gl.uniform1f(scales.u.wide,HEAD.long);gl.uniform1f(scales.u.lie,2);m.paint();}
   gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
   if(near){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);set(girl);art(girl);gl.uniform1i(girl.u.fishT,14);for(const line of [0,1]){gl.uniform1f(girl.u.line,line);her.paint(WATER);}gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);}
   gl.bindVertexArray(room.vao);outside.draw(set,u=>gl.uniform1f(u.sheen,sheen),k=>sheen>=0||k!==1);if(exit&&!out_)dark.draw({set,inView});
   // From under the floor what lies flat on it is not seen.
   if(sheen>=0&&(inView((ROOM.x0+ROOM.x1)/2,0,Z,8)||inView((HALL.x0+HALL.x1)/2,0,Z,4.8))){blend(true);set(mark);quads(flat,LYING.length+2);quads(under,big.length);gl.bindVertexArray(flat.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,flat.n);blend(false);}},
  // The special fish is drawn with its bubble (air): after the bent view, before the film, so it stays as it was drawn.
  // The bubbles, farthest first, over everything else, with the girl's water suit at its own place among them. One that comes right up to your eyes is let through unseen.
  air({set,inView,eye,t,bend=null}){const swim=()=>{const b=BUBBLES[0];blend(false);set(scales);gl.uniform1i(scales.u.fishT,14);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);gl.uniform3f(scales.u.foot,b.at[0]+.03*Math.sin(t*.5),b.at[1]+.03*Math.sin(t*.8),b.at[2]);gl.uniform1f(scales.u.turn_,.5*Math.sin(t*.09)-1.45);gl.uniform1f(scales.u.wide,b.r*1.1);gl.uniform1f(scales.u.lie,1);for(const m of [kinds.disc,kinds.tail])m.paint();gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);blend(true);};
   const near=b=>Math.hypot(b.at[0]-eye[0],b.at[1]-eye[1],b.at[2]-eye[2]),show=BUBBLES.filter(b=>b.size>.004&&inView(...b.at,b.size*1.12)).map(b=>[near(b),b]).sort((a,b)=>b[0]-a[0]),suit=inView(GIRL.x,1.15,GIRL.z,.45),away=Math.hypot(GIRL.x-eye[0],1.15-eye[1],GIRL.z-eye[2]);if(!show.length&&!suit)return;
   show.forEach(([d,b],i)=>list.set([...b.at,b.size,b.id,ease((d-b.size*1.05)/(b.size*.7+.25))],i*6));gl.bindBuffer(gl.ARRAY_BUFFER,air.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,list);blend(true);
   const some=(from,n,much=0)=>{if(n<1)return;set(soap);art(soap);gl.uniform1f(soap.u.bend,much);gl.bindVertexArray(air.vao);gl.bindBuffer(gl.ARRAY_BUFFER,air.b);gl.vertexAttribPointer(1,4,gl.FLOAT,false,24,from*24);gl.vertexAttribPointer(2,2,gl.FLOAT,false,24,from*24+16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);},side=n=>{set(water);art(water);gl.uniform1f(water.u.line,n);her.paint(0,WATER);};
   // A bubble shows a bent copy of the picture, so what was drawn since the last copy would be missing inside it: where it covers such a thing a new copy
   // comes first. Copies cost the same however small the bubble, so there are only a few, the first and those for the nearest; tiny bubbles don't bend.
   const cuts=[],since=[],side_=b=>[(b.at[0]-eye[0]),(b.at[1]-eye[1]),(b.at[2]-eye[2])],over=(a,b)=>{const p=side_(a),q=side_(b),m=Math.hypot(...p),n=Math.hypot(...q);return Math.acos(Math.min(1,(p[0]*q[0]+p[1]*q[1]+p[2]*q[2])/(m*n||1)))<a.size/m+b.size/n;},large=([d,b])=>b.size/d>.022;
   if(bend){let met=!suit;show.forEach((e,i)=>{const [d,b]=e;if(!met&&d<=away){met=true;since.push({at:[GIRL.x,1.15,GIRL.z],size:.75});}if(large(e)&&(!cuts.length||since.some(o=>over(o,b)))){cuts.push(i);since.length=0;}since.push(b);});if(cuts.length>4)cuts.splice(1,cuts.length-4);}
   // Runs of bubbles between two copies, and between small and large ones, are drawn together.
   const run=(from,to)=>{for(let i=from;i<to;){if(cuts.includes(i)){blend(false);bend.take();blend(true);}const much=cuts.length&&i>=cuts[0]&&large(show[i])?1:0;if(show[i][1]===BUBBLES[0]){if(much)some(i,1,-bend.much);swim();some(i,1);i++;continue;}let n=i+1;while(n<to&&show[n][1]!==BUBBLES[0]&&!cuts.includes(n)&&(cuts.length&&n>=cuts[0]&&large(show[n])?1:0)===much)n++;some(i,n-i,much*(bend?.much||0));i=n;}};
   const behind=suit?show.filter(([d])=>d>away).length:show.length;run(0,behind);if(suit){side(2);side(3);if(away<7){const l=inWater(t).sort((a,b)=>Math.hypot(b[0]-eye[0],b[2]-eye[2])-Math.hypot(a[0]-eye[0],a[2]-eye[2]));gl.bindBuffer(gl.ARRAY_BUFFER,fizz.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(l.flat()));set(soap);art(soap);gl.uniform1f(soap.u.bend,0);quads(fizz,l.length);}run(behind,show.length);}blend(false);}};}
