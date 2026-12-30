// How Darren on the torn couch is painted, in the same ink and airbrush as the DJ (dj.js), and his ink outline. Shapes: scripts/room/darren.mjs, face art: darren-paint.mjs.
// mood: x eyelids closed 0-1 (0 is his own heavy lids), y the lighter's glow on his face 0-1, z eyes to his left 1 or right -1, w eyes up 1 or down -1.
import {BONES,KIND,MOUTH} from './darren-rig.js';
import {SOFT2} from './bake.js';
// The face art is laid round his head: across, 0 in the middle, `wide` to either side; up from the chin, from `low` to `top`. The eyes are painted here, not in the art, so they move and stay sharp.
export const FACE={wide:13,low:-3,top:19},EYES={u:3.22,y:11.0};
// Two kinds beside those in darren-rig.js.
export const MORE={mouth:11,tooth:12};
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),K=Object.fromEntries(Object.entries({...KIND,...MORE}).map(([k,n])=>[k,String(n)]));
export const DARRENSHADER=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec2 a;layout(location=5) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}];const float ink=0.;out vec3 at,nor,rest,back;out vec2 q,tone;flat out int kind;
void main(){vec3 p=v*(32767./16000.);kind=int(more.x*255.+.5);q=a*(32767./4000.);rest=p;back=n.xyz;tone=vec2(more.z,more.w*1.25);
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<2;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));vec3 r=at-eye;float far=length(r);
 if(ink>0.){float fat=clamp(far*tanF.y/size.y*2.5,.0009,.02)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28);if(kind==${K.button}||kind==${K.beard})fat*=.4;if(kind>=${K.mouth})fat=0.;at+=nor*fat;r=at-eye;}
 float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}`,
`in vec3 at,nor,rest,back;in vec2 q,tone;flat in int kind;out vec4 o;uniform sampler2D faceT;uniform vec4 mood;
float hash(vec2 p){return texelFetch(grainS,ivec2(floor(p))&255,0).r;}
${SOFT2}
float brush(float d,float along,float wide,float seed){float s=soft_(vec2(along,seed*7.3)),w=wide*smoothstep(.38,.8,s);float aa=fwidth(d)+1e-5;return (1.-smoothstep(w-aa,w+aa,abs(d)))*step(.38,s)*min(1.,w/aa*1.5);}
// A thin even line, d away from it, that fades when it gets thinner than a dot.
float thin(float d,float wide){float aa=fwidth(d)+1e-6;return (1.-smoothstep(wide-aa*.5,wide+aa,abs(d)))*min(1.,wide/aa*1.6);}
void main(){float far=length(at-eye),away=fogged(far);
 vec3 n=normalize(nor),e=normalize(eye-at),base=vec3(.5),shadow=vec3(.42,.2,.44);float gloss=0.,hard=40.,line=0.,wrap=1.,sheen=0.,shade_=tone.x;vec2 tx=q/6.,dx=dFdx(tx),dy=dFdy(tx);
 if(kind<=${K.face}){vec3 plain=vec3(.960,.765,.655);base=plain;gloss=.10;hard=20.;shadow=vec3(.88,.76,.76);sheen=.22;
  if(kind==${K.face}){vec2 g=vec2(tx.x*${f(FACE.wide*2)}-${f(FACE.wide)},${f(FACE.top)}-tx.y*${f(FACE.top-FACE.low)});vec3 c=textureGrad(faceT,tx,dx,dy).rgb;base=mix(plain,(c*c*.55+c*.45)*vec3(1.096,1.233,1.245),smoothstep(${f(FACE.wide)},${f(FACE.wide-1.4)},abs(g.x))*smoothstep(${f(FACE.low)},${f(FACE.low+1.5)},g.y));
   // An eye: the opening between two lids, the ball behind it, the lash line on the upper lid.
   float s=g.x<0.?-1.:1.;vec2 m=vec2(g.x*s-${f(EYES.u)},g.y-${f(EYES.y)})/${f(1.1)};if(abs(m.x)<2.1&&abs(m.y)<1.3){float aa=max(length(dx),length(dy))*20.;m.y-=.02*m.x;float k=max(0.,1.-m.x*m.x/3.1),lo=-.46*k*(1.2-.2*k)+.02,hi=mix(.22*k*(1.7-.7*k)+.03,lo+.03,mood.x),in_=smoothstep(-aa,aa,min(hi-m.y,m.y-lo));
    vec2 i=vec2(m.x*s-mood.z*.66,m.y-.05-mood.w*.32);float d=length(i);vec3 ball=mix(vec3(.80,.70,.68),vec3(.93,.89,.87),smoothstep(1.75,.7,abs(m.x)));
    ball=mix(ball,mix(vec3(.050,.020,.014),vec3(.25,.115,.060),smoothstep(.25,-.65,i.y)*smoothstep(.84,.6,d)),smoothstep(.84+aa,.84-aa,d));ball=mix(ball,vec3(.012,.006,.008),smoothstep(.38+aa,.38-aa,d));ball*=mix(.50,1.,smoothstep(-.02,.38,hi-m.y));ball=mix(ball,vec3(1),max(smoothstep(.19+aa,.19-aa,length(i-vec2(.28,.26))),.6*smoothstep(.09+aa,.09-aa,length(i+vec2(.27,.30)))));
    base=mix(base,ball,in_);float t=clamp((m.x+1.75)/3.5,0.,1.),w=mix(.06,.15,t)+.05*k;line=(1.-smoothstep(w-aa,w+aa,abs(m.y-hi-.05)))*smoothstep(1.92,1.72,abs(m.x))*min(1.,w/aa);line=max(line,.55*(1.-smoothstep(.03,.03+aa*1.5,abs(m.y-lo+.02)))*smoothstep(-1.5,.4,m.x)*smoothstep(1.8,1.6,m.x)*min(1.,.05/aa));}}
  // Hands: q is the way across a finger and down it from its tip, in centimetres; nails and the creases over the knuckles.
  else if(q.y<7.){float aa=fwidth(q.y)+1e-5,x=q.x*q.x,m=length((q-vec2(0.,.70))/vec2(.50,.56)),w=fwidth(m)+1e-5,in_=smoothstep(1.+w,1.-w,m);base=mix(base,vec3(.93,.70,.65),in_);gloss+=.25*in_;line=.75*(1.-smoothstep(.07,.07+w,abs(m-1.)))*min(1.,.12/w)*smoothstep(.1,.5,q.y);
   float across=smoothstep(.38,.12,x);for(int i=0;i<2;i++){float c=q.y-(i==0?2.35:4.95)-.16*x;line=max(line,.36*across*(1.-smoothstep(.035,.035+aa,min(abs(c-.10),abs(c+.12))))*min(1.,.07/aa));}base=mix(base,vec3(.86,.48,.42),.35*across*smoothstep(.7,.0,abs(q.y-4.95)));}}
 else if(kind==${K.hair}||kind==${K.beard}){bool beard=kind==${K.beard};base=beard?vec3(.075,.045,.045):vec3(.040,.028,.036);float s=soft_(vec2(q.x*30.,q.y*9.));base+=(beard?vec3(.10,.06,.06):vec3(.170,.125,.135))*smoothstep(.50,.95,s);gloss=beard?.08:.30;hard=14.;sheen=.3;shadow=vec3(.3,.2,.4);}
 else if(kind==${K.shirt}||kind==${K.rib}){float cloud=soft_(rest.xy*9.+rest.z*5.);base=mix(vec3(.285,.080,.138),vec3(.385,.118,.188),cloud);shadow=vec3(.36,.20,.42);sheen=.42;wrap=1.12;
  // Waffle knit: small hollows between drawn ridges, gone when they would shimmer. q is metres across and along the cloth; past 2 it is a sleeve, along from its end.
  if(kind==${K.rib}){vec2 g=q/.0052;float w=fwidth(g.x),k=smoothstep(.7,.25,w);base*=mix(.86,.66+.42*abs(sin(g.x*3.1416)),k);}
  else{vec2 g=q/.0070,w=fwidth(g);float k=smoothstep(.55,.18,max(w.x,w.y));/* over the shoulder the two ways of measuring meet */if(q.x<2.)k*=1.-smoothstep(.12,.165,abs(rest.x))*smoothstep(.80,.88,rest.y);vec2 h=abs(fract(g)-.5);float ridge=smoothstep(.24,.44,max(h.x,h.y));base*=mix(1.,mix(.86,1.08,ridge),k);
   if(q.x>2.){float c=q.y-.021;line=.6*thin(c,.0007);base*=mix(1.,.82,smoothstep(.004,.0,abs(c)));if(c<0.&&q.y>-.02){float r=q.x/.0052;base*=mix(.93,.72+.36*abs(sin(r*3.1416)),smoothstep(.7,.25,fwidth(r)));}}
   else if(back.z>.2){float x=abs(rest.x),low=.868;if(rest.y>low-.004){float d=max(x-.0165,low-rest.y);line=.75*thin(d,.0008);float c=floor(rest.y/.0075);line=max(line,.45*thin(x-.0135,.00045)*step(.35,fract(rest.y/.0075))*step(low,rest.y));line=max(line,.45*thin(rest.y-low-.012,.00045)*step(x,.0165)*step(.35,fract(rest.x/.0075)));base*=1.-.16*smoothstep(.005,.0,abs(d));}}}}
 else if(kind==${K.button}){vec2 p=vec2(cos(q.x*6.2832),sin(q.x*6.2832))*q.y;base=vec3(.105,.100,.140);gloss=.8;hard=26.;vec2 h=abs(p)-.2;base=mix(base,vec3(.006),step(length(h),.12));base*=.75+.6*smoothstep(.72,.8,q.y);shadow=vec3(.4,.35,.5);}
 else if(kind==${K.jeans}||kind==${K.seam}){float cloud=soft_(vec2(q.x*16.,q.y*7.)+rest.x),grit=soft_(vec2(q.x*160.,q.y*28.));base=mix(vec3(.058,.078,.130),vec3(.100,.132,.205),cloud);base*=mix(.86,1.16,grit);
  // Worn paler along the top of the thigh and over the knee; q: round the leg from its top, and down it.
  float worn=smoothstep(.052,.0,abs(q.x))*smoothstep(.06,.20,q.y)*smoothstep(.62,.40,q.y);base=mix(base,vec3(.230,.300,.410),worn*.62*(.55+.45*cloud));shadow=vec3(.30,.24,.46);sheen=.30;wrap=1.05;
  float whisk=q.y*30.+abs(q.x)*22.;base*=1.+.22*sin(whisk*3.1416)*smoothstep(.16,.10,abs(q.y-.10))*smoothstep(.09,.02,abs(q.x));
  float seam=abs(abs(q.x)-.105);line=.7*thin(seam,.0009);float st=step(.35,fract(q.y/.0085));base=mix(base,vec3(.42,.27,.13),.75*thin(seam-.0045,.00055)*st);float hem=q.y-.735;base*=1.-.25*smoothstep(.012,.0,abs(hem));base=mix(base,vec3(.42,.27,.13),.75*thin(hem,.0006)*step(.35,fract(q.x/.0085)));
  float c=floor(q.y*15.+q.x*3.);line=max(line,brush(fract(q.y*15.+q.x*3.)-.5+.3*sin(q.x*30.+c),q.x*24.+c*3.,.045,c+3.)*.7*step(.55,hash(vec2(c,5.))));}
 else if(kind==${K.sock}||kind==${K.stripe}){base=mix(vec3(.032,.030,.042),vec3(.062,.056,.076),soft_(q*60.));float r=q.x/.0045;base*=mix(1.,.72+.5*abs(sin(r*3.1416)),smoothstep(.6,.2,fwidth(r))*.7);float d=1.;for(int i=0;i<3;i++)d=min(d,abs(q.y-.098-float(i)*.0165));d=min(d,abs(q.y+.127));base=mix(base,vec3(.52,.62,.11),thin(d,.0017));shadow=vec3(.34,.28,.46);sheen=.4;}
 else if(kind==${K.tooth}){base=vec3(.86,.80,.74);gloss=.35;hard=30.;line=.35*thin(fract(q.x*7.)-.5,.03);shadow=vec3(.6,.35,.42);}
 else{base=mix(vec3(.30,.075,.085),vec3(.030,.006,.010),q.y);shadow=vec3(.5,.2,.3);gloss=.15*(1.-q.y);}
 // The endless room's light on a body, as in dj.js.
 float face_=max(0.,dot(n,e)),s=dot(n,SUN);vec3 r=reflect(-e,n);float sun=smoothstep(-.18*wrap,.62,s)*mix(.35,1.,shade_)*wind(at.xz).y,dim=smoothstep(.12,.85,shade_);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*sun+vec3(.26,.24,.25)*face_*face_;float turn=smoothstep(-.55,.35,s);vec3 l=day*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;if(kind<=1)l*=mix(vec3(1.18,1.32,1.22),vec3(1),sun);
 vec3 c=base*l;float rim=pow(1.-face_,3.);c+=(r.y>0.?mix(vec3(.21,.3,.31),vec3(.42,.6,.62),r.y):mix(vec3(.17,.24,.25),vec3(.35,.14,.35),min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*shade_;c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,SUN)),hard)*(.3+.7*shade_)*(sun+.2)*.8;
 if(kind>=${K.shirt}&&kind<=${K.stripe}){float lit=smoothstep(-.25,.75,s)*mix(.45,1.,sun);c*=mix(vec3(.95,.86,1.1),vec3(1.42,1.22,1.3),lit)*mix(.5,1.,dim);}
 c+=sheen*rim*vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4))*(base+.15)*shade_*1.6;
 // The lighter burns a hand's width before his mouth.
 if(mood.y>0.&&kind<=${K.rib}){vec3 to=vec3(0.,${f(MOUTH[1]-.05)},${f(MOUTH[2]+.11)})-rest;float d=dot(to,to);c+=(base+.03)*vec3(1.5,.68,.22)*mood.y*max(0.,dot(normalize(back),to/sqrt(d))+.2)/(1.+d*55.);}
 c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.035,.085,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`];
export const INKED=[DARRENSHADER[0].replace('const float ink=0.;','const float ink=1.;'),'in vec3 at;out vec4 o;void main(){float away=fogged(length(at-eye));o=vec4(mix(vec3(.035,.012,.04),gloom(away),away),1);}'];
