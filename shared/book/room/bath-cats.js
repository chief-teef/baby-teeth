// The four cats of the bathtub room, painted the way Otis is (otis.js): layers of fur over a soft body, a pale muzzle, light in the edge of the fur, glossy eyes.
// Colors, moods and places are the author's drawing. scripts/room/bath-cats.mjs models them; bath-way.js says where they are and how they hold their heads.
import {TUB,CATS,HEAD,EYES,headOf} from './bath-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),NAMES=['brown','black','grey','orange'],K=HEAD.size,SHELLS=11;
const E3=NAMES.map(n=>EYES[n]).map(e=>`vec4(${[e.x,e.y,e.z,e.shut?1:0].map(f)})`);
export const catShader=through=>[`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=2) in vec2 more;uniform vec3 R,U,D,foot;uniform vec2 tanF,turn_;uniform vec4 bones[3];uniform float layer,kind_;out vec3 at,nor,rest,back,inHead;out float shade_,long_,hw;flat out int kind;
void main(){kind=int(v.w*32767.+.5);vec3 p=v.xyz*7.99976;rest=p;hw=more.y;long_=more.x;shade_=n.w;vec4 q=vec4(p,1);inHead=vec3(dot(bones[0],q),dot(bones[1],q),dot(bones[2],q));back=normalize(vec3(dot(bones[0].xyz,n.xyz),dot(bones[1].xyz,n.xyz),dot(bones[2].xyz,n.xyz)));
 // Hair lies out from the nose on the head, and along the back towards the tail.
 vec3 h=inHead-vec3(0,.3485,.3595),way=mix(vec3(1.,-.4,.12),normalize(h.x*bones[0].xyz+h.y*bones[1].xyz+h.z*bones[2].xyz),kind==0?hw:1.);way-=n.xyz*dot(way,n.xyz);way=normalize(way+1e-4);
 if(kind==0)p+=(n.xyz*layer*.62+way*layer*layer*.95)*long_*${f(.022*K)};
 // The dry ones breathe.
 if(kind_>.5&&kind_<2.5)p+=n.xyz*(1.-hw)*.006*sin(time*.9+kind_*2.)*smoothstep(-.35,-.1,p.y)*(kind==0?1.:0.);
 at=foot+vec3(-(p.z*turn_.x-p.x*turn_.y),p.y,p.x*turn_.x+p.z*turn_.y);nor=vec3(-(n.z*turn_.x-n.x*turn_.y),n.y,n.x*turn_.x+n.z*turn_.y);
 vec3 r=at-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,nor,rest,back,inHead;in float shade_,long_,hw;flat in int kind;out vec4 o;uniform float layer,wide,kind_;uniform vec2 lifts;
const vec4 EYE_[4]=vec4[4](${E3.join()});
float hash(ivec3 p){p&=255;return texelFetch(grainS,ivec2(p.x+p.z*37,p.y+p.z*91)&255,0).r;}
float soft_(vec3 p){vec3 i=floor(p),t=p-i;t=t*t*(3.-2.*t);ivec3 c=ivec3(i);const ivec2 k=ivec2(0,1);
 return mix(mix(mix(hash(c),hash(c+k.yxx),t.x),mix(hash(c+k.xyx),hash(c+k.yyx),t.x),t.y),mix(mix(hash(c+k.xxy),hash(c+k.yxy),t.x),mix(hash(c+k.xyy),hash(c+k.yyy),t.x),t.y),t.z);}
float bar(float x,float edge){return smoothstep(-edge,edge,sin(x*6.2832));}
// Each cat's four colors: its fur, the dark of its stripes, the pale of its muzzle, the inside of its ears; and how strong the stripes are.
void colors(int k,out vec3 fur,out vec3 dark,out vec3 pale,out vec3 ear,out float lines){
 if(k==0){fur=vec3(.30,.205,.18);dark=vec3(.115,.07,.085);pale=vec3(.50,.34,.29);ear=vec3(.44,.30,.25);lines=.75;}
 else if(k==1){fur=vec3(.165,.165,.235);dark=vec3(.05,.05,.09);pale=vec3(.27,.27,.37);ear=vec3(.27,.27,.36);lines=.55;}
 else if(k==2){fur=vec3(.47,.48,.57);dark=vec3(.29,.30,.40);pale=vec3(.72,.73,.82);ear=vec3(.66,.67,.75);lines=.6;}
 else{fur=vec3(.98,.50,.14);dark=vec3(.70,.24,.04);pale=vec3(1.,.77,.50);ear=vec3(1.,.74,.44);lines=.9;}}
void main(){${through}
 int k=int(kind_+.5);vec3 q=inHead,fur,dark,pale,ear_;float lines;colors(k,fur,dark,pale,ear_,lines);vec4 E=EYE_[k];
 vec3 e=normalize(eye-at),n=normalize(nor),base;if(kind==3&&dot(n,e)<0.)n=-n;float facing=max(0.,dot(n,e)),ao=max(.0,shade_),gloss=0.,hard=30.,glow=0.;
 if(kind==0){
  if(layer>0.){if(long_<.13)discard;float s=soft_(rest*wide),t=soft_(rest*wide*2.1+9.);if(s*.7+t*.3<mix(.22,.74,layer))discard;}
  float m=abs(q.x),n1=soft_(rest*vec3(7.,5.,7.)),n2=soft_(rest*16.+7.),strand=hw>.5?soft_(q*vec3(420.,300.,160.)):soft_(rest*vec3(18.,95.,95.));
  // The body: soft bands over the back and rings on the tail.
  vec3 c=mix(fur,fur*.86,n1);float flank=bar((rest.x+rest.y*.3+.16*(n1-.5)+.06*(n2-.5))/.19,.8)*smoothstep(-.33,-.12,rest.y)*(.4+.6*n1);if(rest.x>1.06||rest.z>.13&&rest.x>.66)flank=bar((rest.x-rest.z*.8)/.13,.6);
  c=mix(c,dark,flank*lines*.8);c=mix(c,pale,.25*smoothstep(-.24,-.36,rest.y));
  if(hw>0.){vec3 h=mix(fur,fur*.88,n1);float d=0.,front=smoothstep(.27,.3,q.z);
   // The M over the brow, bars on the cheeks, a paler ring round the eyes, a pale muzzle and chin.
   d=max(d,bar(m/.0165+.02+.3*(n1-.5),.5)*smoothstep(.392,.41,q.y)*smoothstep(.037,.026,m)*.9);d=max(d,bar((q.y+.35*(m-.05)+.006*(n1-.5))/.021+.2,.6)*smoothstep(.042,.056,m)*smoothstep(.4,.375,q.y)*.65);
   vec2 g=vec2(m-E.x,q.y-E.y);float ring=length(g*vec2(.85,1.)),round_=1.-smoothstep(.019,.030,ring);h=mix(h,mix(fur,pale,.75),front*round_*(E.w>.5?.45:1.));
   float muzzle=1.-smoothstep(.016,.03,length(vec3(m-.0125,q.y-.3345,(q.z-.337)*.6)));h=mix(h,pale,muzzle*.85);h=mix(h,dark,d*lines*(1.-muzzle)*(1.-.8*front*round_));
   float chin=smoothstep(.332,.3255,q.y+.25*max(0.,m-.012))*smoothstep(.29,.315,q.z)*smoothstep(.034,.018,m);h=mix(h,mix(pale,vec3(1.),.25),chin*.8);
   // The mouth: brown and black sulk, as drawn; the sleepers don't.
   if(q.z>.322){float bend_=k<2?-.003:.004,line=max((1.-smoothstep(.0005,.0016,m))*step(q.y,.3455)*step(.3345,q.y),(1.-smoothstep(.0006,.0018,abs(q.y-(.3345-bend_*sin(min(m,.018)/.018*3.1416)+(k<2?-.003:.002)*m/.018))))*step(m,.02));h=mix(h,mix(dark*.5,vec3(.75,.22,.34),k==0?.25:.5),line*.85);
    vec2 w=vec2(m-.0095,q.y-.3318)/vec2(.0052,.0042),t=fract(w)-.5;h*=1.-.35*(1.-smoothstep(.12,.3,length(t)))*step(0.,w.x)*step(w.x,3.)*step(0.,w.y)*step(w.y,3.);}
   // Shut eyes: one soft dark line, lower in the middle.
   if(E.w>.5&&q.z>.29){float y=abs(q.y-(E.y-.0085+24.*g.x*g.x));h=mix(h,dark*.42,(1.-smoothstep(.0009,.0024,y))*smoothstep(.0175,.015,abs(g.x)));}
   if(q.y>.404&&m>.018){float c_=clamp((q.y-.398)/.084,0.,1.),in_=smoothstep(.1,.45,back.z)*smoothstep(.408,.424,q.y)*smoothstep(.80,.58,abs(m-mix(.044,.067,c_))/(.041*(1.-pow(c_,1.1))+.002));h=mix(mix(h,dark,.25*lines),ear_,in_*.92);}
   c=mix(c,h,hw);}
  base=c*(.80+.40*strand);ao*=long_<.13?1.:mix(.66,1.08,layer);}
 else if(kind==1){float s=sign(q.x);vec3 d=normalize(q-vec3(s*E.x,E.yz)),look=normalize(vec3(s*.14,.02,1.));vec3 t=d-look*dot(d,look);float a=acos(clamp(dot(d,look),-1.,1.)),out_=s*d.x,lid=k==0?.34-.10*out_:.16-.42*out_,low=-.80+.45*out_*out_;lid=mix(lid,-1.1,lifts.x)-.30*out_*out_;
  // Brown: orange with a round pupil. Black: grey-green with a slit.
  float pupil=k==0?smoothstep(.36,.30,a):smoothstep(.40,.33,length(t.xy*vec2(2.3,.85)));
  vec3 inner=k==0?vec3(1.,.42,.12):vec3(.62,.86,.56),rim_=k==0?vec3(.70,.16,.06):vec3(.24,.42,.34);
  base=mix(inner,rim_,smoothstep(.45,.86,a));base*=.85+.3*soft_(vec3(atan(t.y,t.x)*7.,a*3.,2.));base=mix(base,vec3(.02,.012,.02),pupil);base=mix(base,vec3(.05,.03,.05),smoothstep(.84,.94,a));base=mix(base,vec3(.80,.78,.84),smoothstep(1.0,1.06,a));
  float open=smoothstep(lid+.05,lid-.05,d.y)*smoothstep(low-.05,low+.05,d.y);glow=open*(1.-smoothstep(.13,.18,length(d-normalize(vec3(s*.14-.30,.12,1.)))));gloss=.8*open;hard=70.;
  float edge=min(abs(d.y-lid),abs(d.y-low));base=mix(mix(mix(fur,pale,.35),dark*.4,smoothstep(.17,.03,edge)),base,open);ao=mix(.95,.58+.42*smoothstep(lid,lid-.45,d.y),open);}
 else if(kind==2){base=mix(vec3(1.,.42,.58),vec3(.68,.20,.34),smoothstep(-.1,-.5,back.y));base*=1.-.6*(1.-smoothstep(.0010,.0021,length(vec2(m_(q)-.0036,q.y-.3465))));gloss=.3;ao=1.;}
 else{base=k<2?vec3(.80,.80,.90):vec3(1.,.95,.95);ao=1.;}
 float up=at.y-${f(TUB.water)},light=.80+.32*n.y+.14*max(0.,-n.x);vec3 c=base*light*ao*mix(.82,1.06,smoothstep(0.,.5,facing));
 // Violet and teal come up off the water, strongest just above it, and what is in the water fades into it.
 float near_=exp(-max(0.,up)*3.2),wet_=k==0||k==3?1.:0.;c+=mix(vec3(.20,.07,.36),vec3(.0,.22,.30),.5+.5*sin(at.z*2.3+at.x*1.7+time*.4))*near_*(.6-.4*n.y)*.42*ao;c=mix(c,vec3(.10,.42,.62),wet_*.6*smoothstep(.055,-.005,up));
 c+=gloss*(pow(max(0.,dot(n,normalize(e+vec3(-.4,.9,.1)))),hard)*.8+.05)+glow*.85;
 // Light catches in the soft edge of the fur.
 if(kind==0)c+=pow(1.-facing,2.5)*(base+.10)*mix(vec3(.75,.42,.95),vec3(.35,.75,1.),.5+.5*n.y)*ao*(.35+.65*layer)*(k==1?1.8:1.);
 c=mix(c,grade(c),.6);c=mix(c,gloom(away),away);o=vec4(grain(c,mix(.03,.075,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`.replace('m_(q)','abs(q.x)')];
export function createCats({gl,program,through}){const paint=program(...catShader(through)),rows=NAMES.map(n=>new Float32Array(headOf(n).rows));let vao=null,parts=null;
 return {ready(a,p){vao=a;parts=p;},
  // tall: how many dots high a metre is one metre away. sheen: below zero for the picture in the shiny floor, where the coarsest will do.
  draw({set,eye,inView,t=0,tall=600,sheen=0,pond}){if(!vao)return;set(paint);gl.bindVertexArray(vao);gl.enable(gl.CULL_FACE);
   NAMES.forEach((name,i)=>{const wet=i===0||i===3,swims=wet&&pond.cats.find(q=>q.name===name),c=swims?{...CATS[name],x:swims.x,z:swims.z,turn:swims.turn}:CATS[name];if(inView&&!inView(c.x+(wet?0:.2),c.y,c.z+(wet?0:.4),wet?.7:1.2))return;
    const far=Math.hypot(eye[0]-c.x,eye[1]-c.y,eye[2]-c.z),dots=sheen<0?0:tall*K/Math.max(.4,far),lod=dots<330?2:dots<700?1:0,many=dots<120?2:dots<330?4:dots<520?6:dots<900?8:SHELLS,m=parts.slice(i*9+lod*3,i*9+lod*3+3),nap=(t+i*2.3)%6.7;
    gl.uniform3f(paint.u.foot,c.x,c.y+(swims?swims.lift:0),c.z);gl.uniform2f(paint.u.turn_,Math.cos(c.turn),Math.sin(c.turn));gl.uniform4fv(paint.u.bones,rows[i]);gl.uniform1f(paint.u.kind_,i);gl.uniform2f(paint.u.lifts,nap<.5?Math.sin(Math.PI*nap*2)**.6:0,0);gl.uniform1f(paint.u.wide,Math.min(120,Math.max(38,dots*.16)));
    const go=(a,b)=>gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_SHORT,a*2);
    // The tips first: what they cover is then not painted again underneath.
    for(let s=many;s>0;s--){gl.uniform1f(paint.u.layer,s/many);go(m[0],m[1]);}gl.uniform1f(paint.u.layer,0);go(m[0],m[1]);gl.disable(gl.CULL_FACE);go(m[1],m[2]);gl.enable(gl.CULL_FACE);});
   gl.disable(gl.CULL_FACE);}};}
