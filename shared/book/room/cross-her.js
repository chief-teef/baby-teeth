// The bunny woman in her strait jacket dress, on her tulip chair in the crosses room (scripts/room/crosses-her.mjs makes the shapes). She breathes, an ear twitches now and then, and her head follows whoever visits, all the way round.
import {HER,SPOT} from './cross-way.js';
import {unpacked} from './mermaid-pool.js';
import {SOFT3,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),[FX,FZ]=HER.face,BACK=.15,FUR=14;
// The parts of the file, in order: cloth, skin, shoes, chair, hair (all one painter: she is small on the screen, and every painter makes loading longer) and fur, which is drawn in layers.
const PARTS=6;
const SHADER=(k,through,place,light)=>[`
#define FUR ${k}
layout(location=0) in vec4 v;layout(location=1) in vec3 n;layout(location=2) in vec4 m;uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 look_;uniform float layer;out vec3 at,nor,rest;out vec4 more;flat out int kind;
vec3 out_(vec3 p){return vec3(p.x*${f(FZ)}+p.z*${f(FX)},p.y,-p.x*${f(FX)}+p.z*${f(FZ)});}
vec3 head_(vec3 p,float s){float a=look_.x*s,b=look_.y*s;p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));return vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));}
void main(){vec3 p=v.xyz/16000.,q=n;rest=p;more=m;kind=int(v.w+.5);const vec3 NECK=vec3(0.,1.085,-.055);
#if FUR
 // The fur stands up at its root, then lies away from her nose, and up along the ears.
 float ear=m.z*4.001,len=m.y*.1275;vec3 way=ear>.5?normalize(vec3(ear<2.5?-.45:.25,1.,0.)):normalize(p-vec3(0.,1.215,.075)+vec3(0.,-.02,0.));way=normalize(way-q*dot(way,q)+vec3(0.,1e-4,0.));
 p+=(q*layer*.85+way*layer*layer*.75-vec3(0.,layer*layer*.10,0.))*len;
 if(ear>.5&&ear<2.5){float w=look_.z*clamp(ear-1.,0.,1.);vec3 o=vec3(-.066,1.30,-.05),d=p-o;p=o+vec3(d.x*cos(w)-d.y*sin(w),d.x*sin(w)+d.y*cos(w),d.z-w*.10*d.y*8.);}
 p=NECK+head_(p-NECK,1.);q=head_(q,1.);
#else
 if(kind==4)p=NECK+head_(p-NECK,m.y*1.75);
 if(kind==0||kind==4){float deep=smoothstep(.62,.86,p.y);p+=vec3(q.x*.5,.35,max(q.z,0.))*deep*look_.w*.0060;}
#endif
#if FUR
 p.y+=look_.w*.0024;
#endif
 nor=out_(q);at=vec3(${f(HER.x)},0.,${f(HER.z)})+out_(p-vec3(0.,0.,${f(BACK)}));vec3 r=at-eye;${place}}`,
`
#define FUR ${k}
in vec3 at,nor,rest;in vec4 more;flat in int kind;out vec4 o;uniform float layer,wide;${light}${SOFT3}
vec3 ramp(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
void main(){${through}vec3 c,spark=vec3(0.),n=normalize(nor),e=normalize(eye-at);
#if FUR
 float strand=0.,lock=0.;{lock=soft_(rest*vec3(70.,42.,70.));strand=soft_(rest*wide*vec3(1.,.55,1.));if(layer>0.){float t=soft_(rest*wide*2.1+9.);if(more.y<.05||strand*.62+t*.38<mix(.18,.72,layer)+(.5-lock)*.36*layer)discard;}}
#endif
 // Soft light from above and before her, dark from below, the crosses' own from where they stand.
 vec3 key=normalize(vec3(.50,.62,.62));float open_=more.x,lit=clamp((dot(n,key)*.5+.5)*.66+(n.y*.5+.5)*.30,0.,1.)*mix(.22,1.,open_*open_),facing=max(0.,dot(n,e)),edge=pow(1.-facing,3.);
 // She sits in the dark: only the crosses light her, from their side.
 vec3 l=crossLight(at),lamp=vec3(.06,.045,.085)+l*1.7*(.22+.70*smoothstep(-.35,.8,dot(n,normalize(vec3(1.12,.35,2.0))))),to=normalize(vec3(${f(1.12)},.55,${f(2.0)}));float near=max(0.,dot(n,to)*.75+.15)*(.3+.7*open_)*.55;
#if !FUR
 if(kind==0){float a=soft_(rest*vec3(17.,11.,17.)),strap=more.y*3.1875;
 c=ramp(vec3(.36,.27,.40),mix(vec3(.66,.60,.72),vec3(.52,.68,.73),smoothstep(.30,.62,a)),vec3(.93,.95,.99),smoothstep(.12,1.02,lit))*.94;
 vec2 w=rest.xy*900.;float far_=smoothstep(1.6,.6,max(fwidth(w.x),fwidth(w.y)));c*=1.+.05*sin(w.x)*sin(w.y)*far_;
 // Straps: heavier webbing, stitched along both edges; buckles of steel; the collar.
 if(strap>1.5&&strap<2.5){vec3 r=reflect(-e,n);float b=.5+.5*sin(r.y*5.+r.x*3.);c=mix(vec3(.16,.14,.20),vec3(.86,.86,.94),b*b)*(.45+.55*lit)+vec3(.9)*pow(max(0.,dot(r,key)),18.);}
 else if(strap>.5){float s=smoothstep(.14,.05,abs(abs(cos(more.z*6.2832))-.72));c*=strap<1.5?vec3(.70,.70,.78):vec3(.94,.92,.93);c*=1.-.28*s*step(.5,fract(dot(rest,vec3(1.))*120.));}
 c+=l*near*1.1*(.35+.65*c)+vec3(.10,.05,.11)*edge;
 }else if(kind==1){
 c=ramp(vec3(.50,.24,.22),vec3(.87,.55,.45),vec3(.94,.66,.55),smoothstep(.12,1.0,lit))*.94;c+=l*near*.85*(.3+.7*c)+vec3(.12,.05,.08)*edge;
 }else if(kind==2){
 // Hot pink, covered in glitter: flakes that each face their own way and flash when the light finds them. From afar the flakes are larger, so that they never swim.
 c=ramp(vec3(.42,.0,.20),vec3(.98,.03,.48),vec3(1.,.16,.64),smoothstep(.10,.92,lit));vec3 r=reflect(-e,n);
 float px=max(length(fwidth(rest)),1e-5),lod=max(0.,log2(px*1.5/.0017)),far_=fract(lod),fl=0.;vec3 hue=vec3(0.);
 for(int i=0;i<2;i++){float size=.0017*exp2(floor(lod)+float(i));ivec3 k=ivec3(floor(rest/size+4096.));vec4 h=texelFetch(grainS,ivec2(k.x*7+k.z*57,k.y*13+k.z*31)&255,0);vec3 m_=normalize(n+(h.xyz-.5)*1.5);
  float a=pow(max(0.,dot(reflect(-e,m_),key)),22.)+pow(max(0.,dot(reflect(-e,m_),to)),22.)+pow(max(0.,dot(m_,e)),60.)*.35,w=i==0?1.-far_:far_;a*=.75+.25*sin(time*2.3+h.w*40.);fl+=w*a;hue+=w*(h.y-.35)*vec3(.55,.16,.42);}
 c*=1.+hue;c+=vec3(1.,.62,.88)*fl*1.35*(.35+.65*open_)+vec3(1.,.55,.85)*pow(max(0.,dot(r,key)),14.)*.30+vec3(.45,.02,.26)*edge;c+=l*near*.5;
 // And light of their own (spark, added after the dark of the room): a low hot pink ember, fine flakes that flash by themselves and as you move, and among them a few that blaze up as small white stars (X, Y: a dot of the screen, along the shoe).
 spark=vec3(.17,.0,.08)*(.55+.45*facing)+vec3(.16,.0,.08)*edge;vec3 X=dFdx(rest),Y=dFdy(rest);
 for(int i=0;i<2;i++){float size=.0019*exp2(floor(lod)+float(i)),w=i==0?1.-far_:far_;vec3 g=rest/size+4096.;ivec3 k=ivec3(floor(g));vec4 h=fract(texelFetch(grainS,ivec2(k.x*11+k.z*43,k.y*17+k.z*29)&255,0)*13.);vec3 d=fract(g)-.35-.3*h.zxy;
  float a=.5+.5*sin(time*(1.4+2.6*h.x)+h.w*6.3+dot(e,h.xyz-.5)*46.);a*=a;a*=a;spark+=w*a*a*step(.35,h.y)*exp(-dot(d,d)*7.)*mix(vec3(1.3,.22,.75),vec3(1.7,1.2,1.55),h.z)*1.7;
  size*=6.;g=rest/size+4096.;k=ivec3(floor(g));h=fract(texelFetch(grainS,ivec2(k.x*23+k.z*61,k.y*31+k.z*19)&255,0)*13.);d=(fract(g)-.38-.24*h.xyz)*size;
  vec2 q=abs(vec2(dot(d,X)/max(dot(X,X),1e-12),dot(d,Y)/max(dot(Y,Y),1e-12)))*px/size*1.6;a=.5+.5*sin(time*(1.1+1.7*h.y)+h.w*6.3+dot(e,h.zxy-.5)*30.);a*=a;a*=a;
  spark+=w*a*a*(exp(-dot(q,q)*22.)+exp(-q.x*34.-q.y*5.)+exp(-q.y*34.-q.x*5.))*smoothstep(.42,.12,abs(dot(d,n))/size)*vec3(1.7,1.4,1.65);}
 }else if(kind==3){
 if(more.y>1e-2){float a=soft_(rest*60.);c=ramp(vec3(.13,.05,.15),vec3(.38,.17,.38),vec3(.62,.38,.60),smoothstep(.1,.95,lit))*(.92+.16*a);}
 else{c=ramp(vec3(.33,.19,.36),vec3(.70,.53,.71),vec3(.93,.87,.95),smoothstep(.12,.98,lit));vec3 r=reflect(-e,n);c+=vec3(.9,.8,.95)*smoothstep(.88,.98,dot(r,key))*.30;}
 c+=l*near*.9*(.35+.65*c)+vec3(.08,.04,.09)*edge;
 }else if(kind==4){
  // Silk: smooth and dark, with a soft band of light across each lock that wanders a little from strand to strand (t: the way the strands run).
  float s=soft_(vec3(rest.x*380.,rest.y*4.,rest.z*120.)),lock_=soft_(vec3(rest.x*46.,rest.y*5.,rest.z*20.));vec3 t=normalize(vec3(0.,1.,0.)-n*n.y+n*((s-.5)*.34+(lock_-.5)*.5)),h=normalize(key+e),h2=normalize(to+e);float a=dot(t,h),b=dot(t,h2),shine=pow(max(0.,1.-a*a),34.),wide_=pow(max(0.,1.-a*a),7.);
  c=vec3(.016,.011,.020)+vec3(.050,.036,.056)*s*(.3+lit)+(vec3(.62,.54,.70)*shine*(.35+.65*s)+vec3(.13,.09,.15)*wide_)*smoothstep(-.25,.6,dot(n,key))*mix(.25,1.,open_);c+=l*(near*.25+.30*pow(max(0.,1.-b*b),20.)*open_*max(0.,dot(n,to)+.3));
  // And from behind whoever looks, so that her back is silky as well.
  {float u=dot(t,normalize(vec3(e.x,e.y*.5+.10,e.z)));c+=vec3(.40,.34,.50)*pow(max(0.,1.-u*u),26.)*(.3+.7*s)*mix(.35,1.,open_)*smoothstep(.45,-.2,dot(n,key));}}
#else
 float k=more.w*(1.-.4*layer);c=mix(ramp(vec3(.34,.30,.38),vec3(.72,.71,.75),vec3(.93,.93,.94),smoothstep(.08,.95,lit)),vec3(.36,.36,.38)*(.55+.6*lit),k);
 float hair=soft_(rest*wide*vec3(1.,.55,1.)*1.7+3.);float crisp=smoothstep(120.,400.,wide);c*=mix(mix(.93,.74,crisp),1.04,layer)*mix(1.,.88+.14*hair+.10*lock,.35+.65*crisp);c+=l*near*.8*(.3+.7*c)+vec3(.10,.07,.11)*edge*open_;
 c*=lamp;
 // Her eyes: small and red, glowing through the fur.
 {vec2 q=rest.xy-vec2(rest.x<0.?-.056:.056,1.226);if(rest.z>.0){q*=mat2(.94,.34*sign(rest.x),-.34*sign(rest.x),.94);float d=length(q*vec2(.80,1.15));c=mix(c,vec3(.95,.10,.07),smoothstep(.0105,.0060,d));c+=vec3(1.,.25,.12)*smoothstep(.0065,.001,d)*.6+vec3(.55,.0,.0)*exp(-d*130.)*.6-vec3(0.,.42,.40)*exp(-d*130.);}}
#endif
#if !FUR
 c*=lamp;
#endif
 c*=mix(.42,1.,smoothstep(-.02,.16,at.y));c+=spark;o=vec4(grain(mix(c,gloom(away),away),.03),1);}`];
// Her shade on the ground: 0 to 1 at a place (x, z).
export const HERSHADE=`float herShade(vec2 p){p-=vec2(${f(HER.x)},${f(HER.z)});vec2 q=vec2(p.x*${f(FZ)}-p.y*${f(FX)},p.x*${f(FX)}+p.y*${f(FZ)});vec2 a=q-vec2(0.,-.18),b=(q-vec2(0.,.46))*vec2(1.,.8);return min(1.,.85*exp(-dot(a,a)*7.5)+.75*exp(-dot(b,b)*30.));}`;
const soft=t=>t*t*(3-2*t);
// The fastest her head turns, radians a second.
export const TURN=2.6;
export function createHer({gl,program,through,place,light}){const own=[0,1].map(k=>program(...SHADER(k,through,place,light)));let mesh=null;
 // How far her head is turned to her left, and how far down; at first toward where the picture was painted from.
 const toward=(x,y,z)=>{const p=x-HER.x,q=z-HER.z,ahead=p*FX+q*FZ,left=p*FZ-q*FX;return [Math.atan2(left,ahead),Math.max(-.30,Math.min(.35,-Math.atan2(y-1.22,Math.hypot(p,q))))];},home=toward(SPOT.x,1.53,SPOT.z).map((n,i)=>i?n*.5:n);
 const now={yaw:home[0],pitch:home[1],ear:0,breath:0,t:0,next:3,since:9};
 return {now,
  async load({got,url}){const file=await unpacked(got,url,4),n=file.P[0].length,all=new ArrayBuffer(n*16),s=new Int16Array(all),b=new Int8Array(all),u=new Uint8Array(all);for(let i=0;i<n;i++){for(let k=0;k<3;k++){s[i*8+k]=file.P[k][i];b[i*16+8+k]=file.N[k][i];}for(let k=0;k<4;k++)u[i*16+12+k]=file.more[k][i];}
   const [a,c]=file.lists;[a,c].forEach((list,l)=>{for(let k=0;k<PARTS;k++){const [from,many]=file.span(l,k);for(let i=from;i<from+many;i++)s[list[i]*8+3]=k;}});
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,16,8);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,16,12);
   const ix=new Uint16Array(a.length+c.length);ix.set(a);ix.set(c,a.length);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
   mesh={vao,parts:[0,1].map(l=>[[0,PARTS-1],[PARTS-1,PARTS]].map(([x,y])=>{const [from]=file.span(l,x),[last,many]=file.span(l,y-1);return [from+l*a.length,last+many-from];}))};},
  // you: where the visitor stands. In calm mode she sits still, looking toward the picture's own spot.
  step(dt,you,still){if(still){Object.assign(now,{yaw:home[0],pitch:home[1],ear:0,breath:0});return;}
   now.t+=dt;now.breath=Math.sin(now.t*1.35)*.5+.5;let [yaw,pitch]=toward(you.x,you.y??1.55,you.z);const far=Math.hypot(you.x-HER.x,you.z-HER.z);
   // Her head goes the whole way round, always the shorter way, so she keeps her eyes on you behind her too.
   if(far>9)[yaw,pitch]=home;const round=a=>Math.atan2(Math.sin(a),Math.cos(a)),k=1-Math.exp(-dt*3.2);now.yaw=round(now.yaw+Math.max(-dt*TURN,Math.min(dt*TURN,round(yaw-now.yaw)*k)));now.pitch+=(pitch-now.pitch)*k;
   now.since+=dt;if(now.since>now.next){now.since=0;now.next=5+7*Math.abs(Math.sin(now.t*12.7));}const s=now.since/.42;now.ear=s<1?Math.sin(s*Math.PI*3)*(1-soft(s))*.20:0;},
  draw({set,eye,inView,tall=600}){if(!mesh||!inView(HER.x,.85,HER.z,1.05))return;const dots=tall*1.6/Math.max(.5,Math.hypot(eye[0]-HER.x,eye[1]-1.,eye[2]-HER.z)),parts=mesh.parts[dots<330?1:0],many=dots<110?0:dots<220?4:dots<420?9:FUR;gl.bindVertexArray(mesh.vao);
   [1,0].forEach(k=>{const p=own[k],[from,n]=parts[k];set(p);/* her hair goes along to the side, but comes back as she looks behind her, so it never winds up */if(p.u.look_)gl.uniform4f(p.u.look_,k?now.yaw:Math.sin(now.yaw)*1.1,now.pitch,now.ear,now.breath);samplers(gl,p,{softS:UNITS.softS});const go=()=>gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,from*2);if(!k){go();return;}
    // The tips first: what they cover is then not painted again underneath. A strand is never finer than about two dots of the screen, and from afar the fur is softer.
    gl.uniform1f(p.u.wide,Math.min(620,Math.max(110,dots*Math.min(.8,.2+dots*.0006))));for(let s=many;s>=0;s--){gl.uniform1f(p.u.layer,many?s/many:0);go();}});gl.bindVertexArray(null);}};}
