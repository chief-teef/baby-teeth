// Bung Bung, Darren's cat, sitting between the two seats of the torn couch, after the author's photos. scripts/room/bung.mjs models her; bung-rig.js says where she is.
// Painted like Otis and the bath cats: layers of fur over a soft body, slate grey and white. She breathes, blinks slowly, flicks an ear and the tip of her tail, and looks at whoever comes close.
import {COUCH} from './couch-rig.js';
import {BUNG,HEAD,NECK,EYES as E,CLOTH,ROWS} from './bung-rig.js';
import {GATES,LIGHT,indoors} from './person.js';
import {SOFT3,UNITS,samplers} from './bake.js';
import {twice} from './twice.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),v3=a=>`vec3(${a.map(f)})`,row=i=>`vec4(${ROWS.slice(i*4,i*4+4).map(f)})`;
const CAT=[`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=2) in vec4 way_;layout(location=3) in vec4 more;uniform vec3 R,U,D;uniform vec2 tanF;uniform float layer;uniform vec4 swing;uniform vec3 turn_;
out vec3 at,nor,rest,back,inHead,lie;out float shade_,long_,hw,grey;flat out int kind;
const vec4 A=${row(0)},B=${row(1)},C=${row(2)};
void main(){kind=int(v.w*32767.+.5);vec3 p=v.xyz*${f(32767/32000)},m=normalize(n.xyz);rest=p;hw=more.x;grey=more.y;long_=way_.w;shade_=n.w;vec4 q=vec4(p,1);inHead=vec3(dot(A,q),dot(B,q),dot(C,q));back=normalize(vec3(dot(A.xyz,m),dot(B.xyz,m),dot(C.xyz,m)));
 // Hair lies out from the nose on the head, down her body and along her legs.
 vec3 h=inHead-vec3(0,.3485,.3595),way=mix(way_.xyz,normalize(h.x*A.xyz+h.y*B.xyz+h.z*C.xyz),kind==0?hw:1.);way-=m*dot(way,m);way=normalize(way+1e-4);lie=way;
 if(kind==0){p+=(m*layer*.62+way*layer*layer*.95)*long_*${f(.022*HEAD.size)};
  // swing: her breath, the tip of the tail, the two ears.
  vec3 b=(rest-${v3([0,CLOTH+.15,0])})/vec3(.17,.15,.2);p+=m*(1.-hw)*exp(-dot(b,b))*swing.x*.0065;p.y+=more.z*more.z*max(0.,swing.y)*.05;p.z+=more.z*swing.y*.018;
  float up=smoothstep(.41,.475,inHead.y),side=inHead.x<0.?swing.z:swing.w;p+=up*side*(sign(inHead.x)*.020*A.xyz-.014*C.xyz);}
 // Her head on her neck: sideways, up, and to one side.
 float k=kind==4?0.:kind==0?smoothstep(.745,.822,rest.y):1.;vec3 a=turn_*k,g=p-${v3(NECK)};vec2 c=cos(a.xy),s=sin(a.xy);
 g=vec3(g.x*cos(a.z)-g.y*sin(a.z),g.x*sin(a.z)+g.y*cos(a.z),g.z);g=vec3(g.x,g.y*c.y+g.z*s.y,g.z*c.y-g.y*s.y);g=vec3(g.x*c.x+g.z*s.x,g.y,g.z*c.x-g.x*s.x);p=g+${v3(NECK)};
 m=vec3(m.x,m.y*c.y+m.z*s.y,m.z*c.y-m.y*s.y);m=vec3(m.x*c.x+m.z*s.x,m.y,m.z*c.x-m.x*s.x);
 at=vec3(${f(COUCH.x)}+p.z,p.y,${f(COUCH.z)}-p.x);nor=vec3(m.z,m.y,-m.x);vec3 r=at-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,nor,rest,back,inHead,lie;in float shade_,long_,hw,grey;flat in int kind;out vec4 o;uniform float layer,wide,lifts;uniform int stage;
const vec3 foot=${v3([BUNG.x,CLOTH,BUNG.z])},SLATE=vec3(.545,.540,.572),DARK=vec3(.400,.395,.428),INK=vec3(.14,.13,.19),WHITE=vec3(.95,.945,.925);
${SOFT3}
// How far into the grey a point of her face is: a cap over the ears and both eyes, a white blaze that opens into muzzle, cheeks and chin.
float cap(vec3 q,float n){float m=abs(q.x+.0012),y=q.y+(n-.5)*.007;float w=mix(.0165,.0,smoothstep(.350,.412,y))+.060*smoothstep(.3625,.3440,y+.05*max(0.,m-.03));
 float front=(m-w)*1.1,low=(y-.3515+.0095*exp(-pow((m-.041)/.012,2.)))+max(0.,.245-q.z)*1.1;return mix(low,min(front,low+.020),smoothstep(.245,.285,q.z));}
vec3 coat(){vec3 q=inHead,a=abs(lie);float n1=soft_(rest*vec3(26.,20.,26.)),n2=soft_(rest*64.+7.),n3=soft_(rest*190.);
 float strand=hw>.5?soft_(q*vec3(680.,460.,220.)):a.y>a.x&&a.y>a.z?soft_(rest*vec3(620.,95.,620.)):a.x>a.z?soft_(rest*vec3(95.,620.,620.)):soft_(rest*vec3(620.,620.,95.));
 float g=grey*.04+(n2-.5)*.020+(n3-.5)*.012+(n1-.5)*.012;g=mix(g,cap(q,n3)*1.6,smoothstep(.35,.8,hw));float in_=smoothstep(-.0045,.0055,g);
 vec3 slate=mix(SLATE,DARK,.55*n1+.30*smoothstep(.0,.03,g)),white=mix(WHITE,vec3(.905,.89,.885),.55*n1);
 // Low on her belly the fur is thin and her skin shows.
 vec2 b=(rest.xy-${`vec2(${f(.022)},${f(CLOTH+.112)})`})/vec2(.036,.028);white=mix(white,vec3(.97,.74,.74),.22*exp(-dot(b,b))*smoothstep(-.02,.02,rest.z)*(1.-hw));
 vec3 c=mix(white,slate,in_);
 if(hw>.4){float m=abs(q.x);
  // The mouth, and the spots the whiskers grow from.
  if(q.z>.322){float line=max((1.-smoothstep(.0005,.0015,m))*step(q.y,.3455)*step(.3345,q.y),(1.-smoothstep(.0006,.0017,abs(q.y-(.3345-0.0034*sin(min(m,.018)/.018*3.1416)+.0010*m/.018))))*step(m,.02));c=mix(c,vec3(.44,.24,.32),line*.6);
   vec2 w=vec2(m-.0095,q.y-.3318)/vec2(.0052,.0042),t=fract(w)-.5;c*=1.-.28*(1.-smoothstep(.12,.3,length(t)))*step(0.,w.x)*step(w.x,3.)*step(0.,w.y)*step(w.y,3.);}
  // A dark rim round the eyes; pink inside the ears.
  vec2 e=vec2(m-${f(E.x)},q.y-${f(E.y)});c=mix(c,INK,.75*(1.-smoothstep(.0186,.0220,length(e*vec2(.9,1.))))*smoothstep(.28,.3,q.z));
  if(q.y>.402&&m>.018){float k=clamp((q.y-.396)/.076,0.,1.),i=smoothstep(.1,.45,back.z)*smoothstep(.406,.422,q.y)*smoothstep(.80,.56,abs(m-mix(.039,.058,k))/(.036*(1.-pow(k,1.15))+.002));c=mix(c,mix(vec3(.66,.42,.47),vec3(.50,.36,.42),n1),i*.9);}}
 return c*(.90+.20*strand);}
// stage 0: all at once. 1: only what is there, no color (the fur's holes, the doorways' edges). 2: only color, for the dots stage 1 left on top.
void main(){if(stage<2){${GATES}
  if(kind==0&&layer>0.){if(long_<.13)discard;float s=soft_(rest*wide),t=soft_(rest*wide*2.1+9.);if(s*.7+t*.3<mix(.24,.79,layer))discard;}
  if(stage==1){o=vec4(0);return;}}
 float away=fogged(length(at-eye));vec3 q=inHead,n=normalize(nor),e=normalize(eye-at),shadow=vec3(.88,.84,.88),base,glow=vec3(0);if((kind==3||kind==5)&&dot(n,e)<0.)n=-n;float sh=shade_,wrap=1.8,gloss=0.,hard=30.;
 if(kind==0){base=coat();sh*=long_<.13?1.:mix(.80,1.05,layer);}
 else if(kind==1){float s=sign(q.x);vec3 d=normalize(q-vec3(s*${f(E.x)},${f(E.y)},${f(E.z)})),look=normalize(vec3(s*.14,-.02,1.)),t=d-look*dot(d,look);float a=acos(clamp(dot(d,look),-1.,1.)),out_=s*d.x,lid=mix(.68+.08*out_,-1.1,lifts)-.34*out_*out_,low=-.84+.30*out_*out_;
  // Wide awake: a big round pupil in a ring of bright green, with two lights in it.
  base=mix(vec3(.50,.88,.46),vec3(.16,.52,.30),smoothstep(.96,1.14,a))*(.85+.3*soft_(vec3(atan(t.y,t.x)*7.,a*3.,2.)));base=mix(base,vec3(.02,.014,.025),smoothstep(.98,.92,a));base=mix(base,vec3(.05,.03,.05),smoothstep(1.11,1.18,a));base=mix(base,vec3(.70,.68,.74),smoothstep(1.24,1.30,a));
  float open=smoothstep(lid+.05,lid-.05,d.y)*smoothstep(low-.05,low+.05,d.y);glow=vec3(.9)*open*(1.-smoothstep(.15,.21,length(d-normalize(vec3(s*.14-.24,.20,1.)))))+vec3(.5)*open*(1.-smoothstep(.05,.09,length(d-normalize(vec3(s*.14+.24,-.22,1.)))));gloss=.7*open;hard=70.;
  base=mix(mix(mix(SLATE,DARK,.5)*(.8+.4*soft_(q*vec3(420.,300.,160.))),INK*.35,smoothstep(.17,.03,min(abs(d.y-lid),abs(d.y-low)))),base,open);sh=mix(.92,.62+.38*smoothstep(lid,lid-.4,d.y),open);}
 // A pink nose with a dark smudge on one side.
 else if(kind==2){base=mix(vec3(.93,.52,.58),vec3(.66,.30,.38),smoothstep(-.1,-.5,back.y));base=mix(base,vec3(.20,.13,.18),.80*(1.-smoothstep(.0022,.0052,length((q.xy-vec2(-.0050,.3500))*vec2(1.,.9))+(soft_(q*500.)-.5)*.0025)));base*=1.-.6*(1.-smoothstep(.0010,.0021,length(vec2(abs(q.x)-.0036,q.y-.3465))));gloss=.3;sh=1.;}
 else if(kind==4){base=mix(vec3(.96,.66,.72),vec3(.62,.42,.50),smoothstep(.5,.75,soft_(rest*110.+3.))*.7);gloss=.12;sh=.95;}
 else{base=kind==5?INK*.6:vec3(.98,.95,.96);sh=1.;}
 {float shade_=sh;
${indoors(LIGHT)}
 vec3 c=base*l;float rim=pow(1.-face_,2.5);c+=gloss*pow(max(0.,dot(r,SUN)),hard)*.8+gloss*.08*max(0.,r.y);c+=hue_*(.05+.34*rim)*shade_;
 // Pink comes up off the cloth, and light catches in the soft edge of her fur.
 c+=base*vec3(.07,.03,.05)*max(0.,-n.y+.15)*exp(-max(0.,at.y-${f(CLOTH)})*7.);
 if(kind==0)c+=rim*(base+.12)*vec3(.50,.42,.50)*(.35+.65*sun)*shade_*(.4+.6*layer)*mix(1.,.45,dot(base,vec3(.33)));
 c+=spill(at)*.4+glow*.8;c=mix(c,grade(c),.7);o=vec4(grain(mix(c,gloom(away),away),mix(.03,.07,smoothstep(.0,.6,dot(c,vec3(.33))))),1);}}`];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),bump=(t,every,long)=>{const k=t%every/long;return k<1?Math.sin(Math.PI*k):0;};
export function createBung({gl,program}){const paint=program(...CAT);let vao=null,parts=null,t=0,near=0,calm=false;const head=[0,0,0];
 // Now and then she looks at whoever is close, for a few seconds, and then in front of her again; she can't be bothered for long.
 function look(dt,you,still){let want=[0,0,0];if(you&&!still){const x=BUNG.z-you.z,z=you.x-BUNG.x,d=Math.hypot(x,z);near=d<2.6?near+dt:0;if(d<2.6&&near>.6&&(near-.6)%14<5.5){const a=clamp(Math.atan2(x,z),-.85,.85);want=[a,clamp(Math.atan2(you.y-.85,d)*.8,-.1,.42),-a*.10];}}
  for(let i=0;i<3;i++)head[i]+=(want[i]-head[i])*(1-Math.exp(-dt*3.2));}
 return {state:{head},
  // you: whoever walks about, {x, y (their eyes), z}. still: she holds quite still.
  step(dt,you,still){calm=!!still;if(calm)return;t+=dt;look(dt,you,still);},
  async load({got,url}){const raw=await new Response((await got(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,t,...rest]=new Uint32Array(raw,0,11),u=new Uint8Array(raw,44),B=20,all=new ArrayBuffer(n*B),wide=new Uint16Array(all),bytes=new Uint8Array(all);let o=0;
   const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return a;};
   for(let c=0;c<4;c++){const a=row(n);for(let i=0;i<n;i++)wide[i*10+c]=a[i];}for(let c=8;c<20;c++){let was=0;for(let i=0;i<n;i++)bytes[i*B+c]=was=was+u[o+i]&255;o+=n;}
   const ix=row(t),m=gl.createVertexArray();gl.bindVertexArray(m);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[gl.SHORT,0],[gl.BYTE,8],[gl.BYTE,12],[gl.BYTE,16]].forEach(([type,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,type,true,B,from);});
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);vao=m;parts=rest;},
  // dots: picture points to a metre at her distance.
  draw({set},dots){if(!vao)return;const still=calm;set(paint);samplers(gl,paint,{softS:UNITS.softS});gl.bindVertexArray(vao);
   const l=dots<330?2:dots<700?1:0,many=dots<120?2:dots<330?4:dots<520?6:dots<900?8:10,[a,b,c]=parts.slice(l*3,l*3+3),s=still?0:1,go=(i,j)=>gl.drawElements(gl.TRIANGLES,j-i,gl.UNSIGNED_SHORT,i*2);
   gl.uniform4f(paint.u.swing,s*Math.sin(t*1.5),s*Math.sin(t*1.1)*Math.max(0,Math.sin(t*.37)),s*bump(t+3,9.7,.34),s*bump(t,13.1,.30));gl.uniform1f(paint.u.lifts,s*Math.max(bump(t+1,5.9,.34),bump(t,19,.9))**.7);gl.uniform3f(paint.u.turn_,...(still?[0,0,0]:head));gl.uniform1f(paint.u.wide,clamp(dots*.17,42,125)*4.8);
   const all=()=>{gl.enable(gl.CULL_FACE);for(let i=many;i>0;i--){gl.uniform1f(paint.u.layer,i/many);go(a,b);}gl.uniform1f(paint.u.layer,0);go(a,b);gl.disable(gl.CULL_FACE);go(b,c);};
   // Large in the picture, one hair hides many others: her depth first, then color only where it shows.
   if(dots<330){gl.uniform1i(paint.u.stage,0);all();}else twice(gl,paint,all);}};}
