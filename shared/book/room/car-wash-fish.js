// The author's fish, modelled: a round body in the skin of one of four fish from the picture (car-wash.webp, unrolled by scripts/room/car-wash.mjs) with fins of their own, swimming long loops through the sky over the car wash.
// Everything follows from the time alone, so they rest when the room's clock does. tests/room-carwash-fish.test.js sees to it that they meet neither each other nor the building: run it after any change to FISH.
import {BOOK} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4);
// Every loop is a whole number of rounds in this many seconds.
export const ROUND=1800;
// u v y: the middle of its loop; long: nose to where the tail fin starts; A: half the loop's length, B: half its width; turn: which way the loop lies (0: across your view as you come out, 1.57: away from you);
// start; rounds: how many in ROUND, below 0 the other way; rise: how far it climbs and sinks; skin: 0 red with an orange face, 1 red with a pink face, 2 scaled, 3 gold; haze.
export const FISH=[
 [26,-15.5,10.6,6.6,13,7,.10,0,42,.8,0,0],[26,15.5,11,6.2,13,7,-.10,0,-44,.8,1,0],
 [11.5,-16.3,5.9,3.6,10,4.2,.18,0,-60,.6,2,0],[11.5,16.5,6.1,3.9,10,4.2,-.18,0,56,.6,2,0],
 [7.5,0,5.0,1.9,6.5,3.2,.30,0,76,.45,2,0],[8,1,8.8,2.1,11,4.5,.9,0,-64,.4,3,0],
 [30,0,16.8,4.4,20,7,0,0,-40,1.0,2,.03],[37,-17,6.4,3.4,15,4.2,.2,0,52,.8,3,.10],[37,18,6.8,3.5,15,4.2,-.2,0,-50,.8,3,.10],
 [20.5,0,7.9,2.0,16,3.4,0,0,58,.3,3,.03],[29,-3,22,3.6,18,6,.2,0,44,1,1,.04],[23,2,13.9,2.2,20,5,-.1,0,50,.4,2,.03],
 [-19,-3,13.6,6,15,7,.08,0,-42,1,1,0],[-15,8,17.6,3.8,16,6,-.2,0,48,1,2,0],[-12,-12,10,2.7,12,4.4,.2,0,58,.6,3,0],
 [8,-37,10.4,5.6,14,7,1.5,0,42,1,0,0],[3,-32,4.4,2.6,12,4.2,1.45,0,-60,.6,2,0],[8,37,10.8,5.8,14,7,1.65,0,-42,1,1,0],[3,33,4.9,2.7,12,4.2,1.7,0,58,.6,3,0]];
// Where each starts.
[0,1.73,5.48,5.31,5.16,3.11,5.25,3.57,4.35,2.11,5.75,6.1,0.02,4.86,3.96,0.22,6.1,6.06,4.71].forEach((s,i)=>{FISH[i][7]=s;});
// Where one is, for the test: u, y, v and its way.
export function swims([u,v,y,,A,B,turn,start,rounds,rise],t){const w=start+Math.PI*2*rounds*t/ROUND,{sin,cos}=Math,p=A*(sin(w)+.05*sin(3*w)),q=B*(cos(w)-.06*cos(3*w)),k=Math.sign(rounds),a=k*A*(cos(w)+.15*cos(3*w)),b=-k*B*(sin(w)-.18*sin(3*w)),l=Math.hypot(a,b),c=sin(turn),d=cos(turn);
 return [u+p*c+q*d,y+rise*(sin(w+2*start)+.35*sin(3*w)),v+p*d-q*c,(a*c+b*d)/l,(a*d-b*c)/l];}
// --- The model. d: from the nose (0) to the root of the tail (1); how high the back, how low the belly, how wide.
const ROWS=[[0,.004,.012,.004],[.025,.030,.034,.024],[.07,.060,.062,.046],[.13,.098,.088,.064],[.21,.142,.116,.082],[.30,.180,.140,.093],[.40,.198,.153,.096],[.50,.194,.152,.091],[.62,.163,.130,.074],[.74,.116,.092,.050],[.85,.078,.060,.030],[.94,.061,.050,.017],[1,.060,.050,.009],[1.03,.056,.046,.007],[1.07,.040,.034,.005],[1.095,.018,.016,.003],[1.1,.002,.002,.001]];
const row=(d,k)=>{let i=1;while(i<ROWS.length-1&&ROWS[i][0]<d)i++;const a=ROWS[Math.max(0,i-2)],b=ROWS[i-1],c=ROWS[i],e=ROWS[Math.min(ROWS.length-1,i+1)],h=c[0]-b[0],t=Math.min(1,Math.max(0,(d-b[0])/h)),m=(c[k]-a[k])/(c[0]-a[0])*h,n=(e[k]-b[k])/(e[0]-b[0])*h;return (2*t**3-3*t*t+1)*b[k]+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*c[k]+(t**3-t*t)*n;};
const EYE=[.5-.112,.012,.029];
// Corners: place (x to the nose, y up, z to its right), facing, and what: along and across its skin or fin, which part (0 body, 1 tail, 2 back, 3 under the tail, 4 belly, 5 breast), and side.
// I rows along the body, J up each side.
export function model(I=27,J=9){const d=[],unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},less=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const skin=(s,a,side)=>{const r=a*Math.PI-Math.PI/2,y=Math.sin(r);return [.5-s,y*row(s,y>0?1:2),side*row(s,3)*Math.cos(r)**.82];};
 const at=(i,j,side)=>{const s=1.1*(i/I)**1.3,a=j/J,e=.004,p=skin(s,a,side),n=unit(cross(less(skin(s,Math.min(1,a+e),side),skin(s,Math.max(0,a-e),side)),less(skin(Math.min(1.1,s+e),a,side),skin(Math.max(0,s-e),a,side))).map(x=>-x*side));
  if(j===0||j===J)n[2]=0;if(i===0)n.splice(0,3,1,0,0);return [...p,...(Math.hypot(...n)>.1?unit(n):[0,j?1:-1,0]),s,a,0,side];};
 for(const side of [1,-1])for(let i=0;i<I;i++)for(let j=0;j<J;j++){const A=at(i,j,side),B=at(i+1,j,side),C=at(i+1,j+1,side),E=at(i,j+1,side);d.push(...(side>0?[A,C,B,A,E,C]:[A,B,C,A,C,E]).flat());}
 const body=d.length/10;
 // A fin from its root to its tip, n rows of m.
 const fin=(part,side,n,m,place)=>{const at=(i,j)=>{const u=i/n,w=j/m,e=.01,p=place(u,w),g=unit(cross(less(place(u+e,w),place(u-e,w)),less(place(u,w+e),place(u,w-e))));return [...p,...g,u,w,part,side];};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),E=at(i,j+1);d.push(...A,...B,...C,...A,...C,...E);}};
 const mix=(a,b,t)=>a+(b-a)*t;
 fin(1,0,5,12,(u_,w)=>{const u=Math.max(0,u_),t=w*2-1,k=Math.abs(t),lobe=.16+.20*k**1.35-.11*Math.max(0,(k-.66)/.34)**2;return [mix(-.50,-.5-lobe,u),mix(t*.053+.004,t*(t>0?.235:.215)+.004,u**(1.22-.25*k)),0];});
 fin(2,0,3,9,(u,w)=>{const s=.33+.36*w,h=.125*(1-.70*w)*(.80+.20*Math.min(1,w*5));return [.5-s-u*(.085+.05*w),row(Math.min(1,Math.max(0,s)),1)-.012+h*u,0];});
 fin(3,0,2,5,(u,w)=>{const s=.73+.13*w;return [.5-s-u*(.085+.03*w),-row(Math.min(1,s),2)+.012-.115*(1-.62*w)*u,0];});
 for(const side of [1,-1]){const leaf=(s,y,z,to,long,wide)=>{const q=unit(to),o=unit([-q[1],q[0],0]);return (u,w)=>{const k=(w-.5)*wide*Math.sin(Math.PI*(.13+.80*Math.min(1,u)))*1.1;return [.5-s+q[0]*u*long+o[0]*k,y+q[1]*u*long+o[1]*k-.02*u*u,side*(z+q[2]*u*long+.02*Math.sin(Math.PI*w))];};};
  fin(4,side,3,4,leaf(.50,-row(.5,2)*.86,.034,[-.84,-.42,.30],.20,.088));fin(5,side,3,4,leaf(.295,-row(.3,2)*.62,.066,[-.80,-.36,.48],.19,.092));}
 return {data:d,body,fins:d.length/10-body};}
const SKINS=['0,512','512,512','0,640','512,640'],
 // For every skin: tail, back, under the tail, belly, breast.
 FINS=[[.84,.03,.07],[.92,.05,.30],[.78,.06,.24],[.13,.20,.74],[.96,.66,.70],[.80,.04,.16],[.94,.10,.56],[.84,.13,.56],[.30,.30,.84],[.96,.58,.78],[.92,.24,.30],[.96,.17,.60],[.90,.28,.58],[.38,.48,.94],[.97,.64,.86],[.97,.50,.52],[.97,.42,.74],[.96,.48,.74],[.48,.62,.97],[.98,.72,.88]];
export const swimmers=(VIEW,THROUGH)=>[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 w;layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 c;${VIEW}out vec3 at,nor,fwd,own;out vec2 q;flat out ivec2 what;flat out vec2 k;
void main(){float th=b.w+${f(Math.PI*2/ROUND)}*c.x*time,g=sign(c.x);vec2 s=sin(th*vec2(1,3)),o=cos(th*vec2(1,3)),p=vec2(b.x*(s.x+.05*s.y),b.y*(o.x-.06*o.y)),d1=vec2(b.x*(o.x+.15*o.y),-b.y*(s.x-.18*s.y))*g,d2=-vec2(b.x*(s.x+.45*s.y),b.y*(o.x-.54*o.y));
 float l=length(d1),C=cos(b.z),S=sin(b.z),climb=clamp(c.y*(cos(th+2.*b.w)+1.05*o.y)*g/l,-.42,.42);
 // curve: how much it turns over its own length. The path lies in (across, away); u is away, v is across.
 float curve=clamp(-(d1.x*d2.y-d1.y*d2.x)/(l*l*l)*a.w,-.95,.95);vec2 T=vec2(d1.x*S+d1.y*C,d1.x*C-d1.y*S)/l;
 vec3 F=normalize(vec3(T.x,climb,T.y)),Q=vec3(-T.y,0,T.x),Up=normalize(vec3(0,1,0)-F*F.y);float roll=curve*.50+.05*sin(time*.5+b.w*3.),cr=cos(roll),sr=sin(roll);{vec3 U2=Up*cr+Q*sr;Q=Q*cr-Up*sr;Up=U2;}
 // The beat of its tail goes with the way it has come: quick on the straight, slow and wide in the turns.
 float m=(b.x*1.15+b.y*1.18)*.5,h=(b.x*1.15-b.y*1.18)*.5,beat=(m*th+.5*h*sin(2.*th))*g*${f(Math.PI*2/.95)}/a.w+b.w*5.;
 #define SIDE(X) (.5*curve*(X)*(X)+(.010+.030*(.5-(X))+.066*(.5-(X))*(.5-(X)))*sin(beat-4.4*(.5-(X))))
 vec3 P=v;float part=w.z,loose=0.;if(part<.5)P.z*=1.+.07*sin(time*2.1+b.w*7.)*exp(-pow((w.x-.24)*11.,2.));
 else if(part<1.5)loose=w.x*w.x*.055*sin(beat-7.2+1.6*abs(w.y-.5));else if(part<3.5)loose=w.x*.020*sin(beat*.8-w.y*4.-1.);else{float r=sin(time*(part<4.5?1.3:1.9)+b.w*6.+w.w*.7);P.z+=w.w*w.x*(.022+.030*r);P.y+=w.x*w.x*.030*sin(time*1.6+b.w*4.+w.w);}
 float y=SIDE(P.x),dy=(SIDE(P.x+.01)-y)*100.,e=1./sqrt(1.+dy*dy);vec3 x=F*(P.x-P.z*dy*e)+Q*(y+P.z*e+loose)+Up*P.y,u=vec3(a.x,a.z,a.y)+vec3(p.x*S+p.y*C,c.y*(sin(th+2.*b.w)+.35*s.y),p.x*C-p.y*S)+x*a.w;at=world(u);
 vec3 N=F*(n.x-n.z*dy)*e+Q*(n.z+n.x*dy)*e+Up*n.y;nor=vec3(-N.x,N.y,-N.z);fwd=vec3(-F.x,F.y,-F.z);own=v;q=w.xy;what=ivec2(int(part),int(c.z));k=vec2(c.w,b.w);gl_Position=seen(at);}`,
`in vec3 at,nor,fwd,own;in vec2 q;flat in ivec2 what;flat in vec2 k;out vec4 o;uniform sampler2D wash;const vec2 SKIN[4]=vec2[4](${SKINS.map(s=>`vec2(${s})`).join()});const vec3 FIN[20]=vec3[20](${FINS.map(c=>`vec3(${c.map(f).join()})`).join()});
void main(){${THROUGH}
#ifdef DEAD
 if(what.x==6){float dark=.90*smoothstep(1.,.40,length(q))*(1.-away);if(dark<.01)discard;o=vec4(vec3(.012,.004,.014)*dark,dark);return;}
#endif
 vec3 n=normalize(nor),e=normalize(eye-at),c;float cover=1.,wet=1.;int skin=what.y;
 if(what.x==0){
  float d=q.x,a=q.y;c=texture(wash,(SKIN[skin]+vec2(6.+500.*(1.-min(d,1.)),121.5-115.*a))/vec2(1024,${BOOK.h})).rgb;float behind=smoothstep(.27,.35,d-.10*pow(abs(a-.45)*2.,2.));
  // Under it the painting has fins and sky: its belly is pale rose there, and its back dark.
  c=mix(c,skin<2?vec3(.66,.20,.34):skin<3?vec3(.90,.42,.60):vec3(.95,.60,.62),smoothstep(.27,.06,a)*behind*.85);c=mix(c,skin<2?vec3(.10,.015,.06):skin<3?vec3(.34,.02,.14):vec3(.70,.16,.28),smoothstep(.76,.95,a)*behind*.92);
  // The room's light is violet: this keeps the painting's own warm colors in it.
  c=clamp(mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.22),0.,1.);c*=mix(vec3(.66,.60,.50),vec3(1),c);
  // The glow in its middle lives.
  float hot=smoothstep(.25,.75,c.r-max(c.g*.45,c.b))*behind;c+=c*hot*((skin<2?.10:.30)+.08*sin(time*.9+k.y*5.-d*5.))+(skin<2?vec3(.02,.03,0):vec3(.10,.15,0))*hot;
  c*=skin<3?vec3(1.,1.02,.86):vec3(1.14,1.14,.98);
#ifdef DEAD
  c=mix(c,vec3(.92,.84,.98)*dot(c,vec3(.4,.4,.2)),.14)*1.55+vec3(.07,.055,.06);
#endif
  // Scales, each over the one behind it; they part into light and dark up close and catch the light one by one.
  vec2 p=vec2(d*33.,a*21.);float fine=smoothstep(.62,.20,max(fwidth(p.x),fwidth(p.y)))*behind*smoothstep(1.02,.94,d);if(fine>0.){float i=floor(p.x)-1.,r=0.;vec2 id=vec2(0);for(int j=0;j<2;j++){float y=p.y+.5*mod(i,2.),f=floor(y);r=length(vec2((p.x-i)/1.42,(y-f-.5)/.66));id=vec2(i,f);if(r<1.)break;i+=1.;}
   float own_=texelFetch(grainS,ivec2(id)+(int(k.y*40.)&127)&255,0).b;c*=1.+fine*((own_-.5)*.20+.16*smoothstep(.9,.35,r)-.34*smoothstep(.78,1.,r));n=normalize(n-fwd*fine*((r-.55)*.42+(own_-.5)*.22));wet+=fine*.5*own_;
   c+=fine*(.5+.5*cos(6.2832*(dot(n,e)*1.3+own_*.35+vec3(.0,.33,.62))))*.085*smoothstep(.95,.5,r)*(1.-c);}
  // The edge of its cheek, its mouth and its eye.
  float cheek=d-.285-.075*(.25-pow(abs(a-.46)*1.5,2.));c*=1.-.42*exp(-pow((cheek-.010)*80.,2.))*smoothstep(.06,.2,a)*smoothstep(.97,.8,a);
  float lip=own.y+.014+.35*d*d*4.;c*=1.-.75*smoothstep(.0060,.0016,abs(lip))*smoothstep(.070,.050,d);c+=vec3(.20,.10,.12)*smoothstep(.010,.004,abs(abs(lip)-.010))*smoothstep(.055,.03,d);
  vec2 s=(own.xy-vec2(${f(EYE[0])},${f(EYE[1])}))/${f(EYE[2])};float r=length(s),px=fwidth(r)*1.2;{c=mix(c,c*vec3(.72,.40,.62),.55*smoothstep(1.9,1.15,r));float in_=smoothstep(1.+px,1.-px,r);vec3 ball=mix(vec3(.80,.66,.90),vec3(.30,.86,.94),smoothstep(.25,-.45,s.x+.35*s.y));ball*=.62+.38*smoothstep(1.,.75,r);ball=mix(ball,vec3(.34,.13,.12),smoothstep(.72+px,.66-px,r));ball=mix(ball,vec3(.012,.006,.014),smoothstep(.60+px,.55-px,r));
#ifdef DEAD
   // Clouded over.
   ball=mix(vec3(.70,.68,.76),vec3(.44,.41,.50),smoothstep(.62,.38,r))*(.55+.45*smoothstep(1.,.8,r));
#endif
   c=mix(c,ball,in_);n=normalize(n+in_*(fwd*s.x+vec3(0,1,0)*s.y)*.55);c+=in_*(vec3(1.,.98,1.)*smoothstep(.20+px,.13-px*.5,length(s-vec2(.20,.30)))+vec3(.35,.6,.7)*smoothstep(.14+px,.08,length(s+vec2(.24,.28)))*.7);wet*=1.-in_*.5;}
 }else{
  if(dot(n,e)<0.)n=-n;int i=what.x-1;float u=q.x,w=q.y,many=i==0?26.:i==1?17.:i==2?11.:9.;vec4 m=textureLod(lawnS,vec2(w*.9+k.y,u*.16+float(i)*.31),0.),z=textureLod(lawnS,vec2(w*.35+k.y*.7,u*.30+.5),0.);
  // Its rays fork towards the edge; skin between them, and the blue ink the author drew through them.
  float y=w*many+.5*(z.r-.5),ray=abs(fract(y)-.5)*2.,split=abs(fract(y*2.)-.5)*2.,thin=smoothstep(.9,.25,fwidth(y));ray=mix(.5,mix(ray,split,smoothstep(.45,.75,u)),thin);
  c=FIN[skin*5+i];vec3 deep=c*c*.75;c=mix(deep,c,smoothstep(.0,.45,u));c=mix(c,c*.55+vec3(.45,.33,.42),smoothstep(.45,1.,u)*(skin<2?.25:.40));if(i==0){vec3 root=texture(wash,(SKIN[skin]+vec2(18.,121.5-115.*(.2+.6*w)))/vec2(1024,${BOOK.h})).rgb;root*=mix(vec3(.66,.60,.50),vec3(1),root);c=mix(root*1.1,c,smoothstep(.02,.34,u+.16*(z.g-.5)));}
  float ink=smoothstep(.12,.4,u)*smoothstep(.50,.66,m.r)*smoothstep(1.,.6,u)*(i==3?0.:i==4?.25:skin<2?.85:.35);c=mix(c,vec3(.20,.14,.80),ink);if(i>2)c=mix(c,vec3(.94,.95,1.),smoothstep(.52,.68,m.g)*.60);
  c*=.80+.48*ray;float edge=u+.10*(m.g-.5)+.05*(1.-ray);cover=(.94-.36*smoothstep(.15,1.,u)-.20*(1.-ray)*u)*smoothstep(1.,.86,edge)*smoothstep(.0,.05,w)*smoothstep(1.,.95,w);if(cover<.02)discard;
  // The sky shines through them.
  c*=1.12+.25*u;wet=.55;}
 // Lit from above by the sky and the clouds, from below by the suds, wet all over.
 float face=max(0.,dot(n,e)),sun=dot(n,normalize(vec3(.25,.90,.20)));vec3 r=reflect(-e,n);if(what.x==0)c*=mix(vec3(.50,.36,.56),vec3(1.08,1.06,1.02),smoothstep(-.85,.75,sun));
 float gleam=pow(max(0.,dot(r,normalize(vec3(.35,.85,.30)))),26.)*.55+smoothstep(.35,.95,r.y)*.07;c+=(1.-.6*c)*wet*(vec3(.80,.90,1.)*gleam+(what.x==0?vec3(.42,.24,.50)*pow(1.-face,3.)*.45:vec3(0)))+(1.-c)*vec3(.22,.06,.14)*max(0.,-n.y)*.4;
#ifdef DEAD
 c*=.50+.50*smoothstep(.0,.06,at.y);
#endif
 c=mix(c,vec3(.80,.56,.74),k.x);o=vec4(grain(mix(c,gloom(away),away),.035)*cover,cover);}`];
