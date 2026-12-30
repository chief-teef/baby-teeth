// The torn couch across from the DJ. Its shapes, folds and shade come from scripts/room/couch.mjs; its place is in couch-rig.js. Colored by the author's
// palette: every material runs from a deep fold to full light through those colors, instead of one color made darker.
import {COUCH} from './couch-rig.js';
import {SHADE,BEHIND,CLOTH} from './bung-rig.js';
import {SOFT2,UNITS,samplers} from './bake.js';
import {twice} from './twice.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),c=h=>`vec3(${[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3))})`;
const PLUM=c('#A46181'),ROSE=c('#D3789C'),PINK=c('#E4B4D3'),LAV=c('#B4B5D4'),SAGE=c('#9EBEAB'),GREEN=c('#5C9979');
const SHADER=[`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=2) in vec4 a;layout(location=3) in vec2 b;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor;out vec2 q;out vec4 much;flat out int kind;
void main(){vec3 p=v.xyz/8000.;kind=int(v.w+.5);q=b/2500.;much=vec4(a.xyz,n.w*.1);nor=vec3(n.z,n.y,-n.x);at=vec3(${f(COUCH.x)}+p.z,p.y,${f(COUCH.z)}-p.x);vec3 r=at-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,nor;in vec2 q;in vec4 much;flat in int kind;out vec4 o;uniform int stage;
${SOFT2}
// Five colors from the deepest fold to full light.
vec3 ramp(float k,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){k=clamp(k,0.,1.)*4.;return k<1.?mix(a,b,k):k<2.?mix(b,c,k-1.):k<3.?mix(c,d,k-2.):mix(d,e,k-3.);}
void main(){vec3 e=eye-at;float far=length(e),away=fogged(far),tear=much.w;e/=far;vec3 n=normalize(nor);bool back=dot(n,e)<0.;if(back)n=-n;
 vec2 dx=dFdx(q),dy=dFdy(q);float dot_=max(length(dx),length(dy)),fray=0.;
 if(kind<=2&&tear<.05){
  // The torn edge, never straight; past it single threads of the weave stick out, some longer than others.
  tear+=(soft_(q*55.)-.5)*.016+(soft_(q*190.+7.)-.5)*.007;
  if(tear<0.&&stage<2){float fine=smoothstep(.0016,.0006,dot_),many=kind==2?700.:420.;vec2 w=q*many;vec2 h=vec2(hash_(floor(w.x)),hash_(floor(w.y)+91.));float s=max(step(.62,h.x)*h.x*smoothstep(.5,.3,abs(fract(w.x)-.5)),step(.62,h.y)*h.y*smoothstep(.5,.3,abs(fract(w.y)-.5)));if(-tear>(kind==2?.030:.017)*s*fine)discard;}
  fray=smoothstep(.007,-.002,tear);}
 if(stage==1&&kind!=2){o=vec4(0);return;}
 float ao=much.x,sun=much.y,tint=much.z,face_=max(0.,dot(n,e)),rough=0.;
 if(kind<=2){
  // Small creases and the nap of old cloth, as slopes on top of the folds that were modelled.
  vec2 k=kind==2?vec2(46.,46.):vec2(13.,30.);float near=smoothstep(.012,.003,dot_),h0=soft_(q*k)+.4*soft_(q*k*2.7+5.),hx=soft_((q+vec2(.004,0.))*k)+.4*soft_((q+vec2(.004,0.))*k*2.7+5.),hy=soft_((q+vec2(0.,.004))*k)+.4*soft_((q+vec2(0.,.004))*k*2.7+5.);
  vec3 px=dFdx(at),py=dFdy(at);float d=dx.x*dy.y-dx.y*dy.x;if(abs(d)>1e-12){vec3 tu=(px*dy.y-py*dx.y)/d,tv=(py*dx.x-px*dy.x)/d;n=normalize(n-(tu*(hx-h0)+tv*(hy-h0))*(kind==2?.9:.42)*near);}
  rough=h0-.7;
  // Stuffing has no edge: its hairs end one by one.
  if(kind==2&&stage<2&&face_<.55){float hair=soft_(q*vec2(420.,150.))*.6+soft_(q*vec2(170.,520.))*.4;if(face_<.50*hair*smoothstep(.004,.001,dot_))discard;}}
 if(stage==1){o=vec4(0);return;}
 // Bung Bung's soft shade on the seat and on the back behind her.
 {vec2 c_=vec2(${f(COUCH.z)}-at.z,at.x-${f(COUCH.x)});float shut=0.;if(abs(c_.x)<.5&&at.y<.95){float on=smoothstep(${f(CLOTH-.09)},${f(CLOTH-.03)},at.y);${SHADE.map(([x,z,a,b,k])=>`{vec2 d=(c_-vec2(${f(x)},${f(z)}))/vec2(${f(a)},${f(b)});shut=max(shut,${f(k)}*on*exp(-dot(d,d)*1.3));}`).join("")}
  vec2 d=(vec2(c_.x,at.y)-vec2(${f(BEHIND[0])},${f(BEHIND[1])}))/vec2(${f(BEHIND[2])},${f(BEHIND[3])});shut=max(shut,${f(BEHIND[4])}*exp(-dot(d,d)*1.4)*smoothstep(-.12,-.22,c_.y));}ao*=1.-shut;sun*=1.-shut;}
 // Light: the pale sky all around, the lamp over the back, and a little from where you stand.
 float s=dot(n,SUN),lamp=smoothstep(-.1,.75,s)*sun*wind(at.xz).y,k=(.30+.20*n.y+.15*face_+.09*n.x)*mix(.25,1.,ao)+.33*lamp;k*=mix(.72,1.,smoothstep(0.,.25,at.y));k-=(1.-ao)*.16;
 vec3 col;float up_=.5+.5*n.y;
 if(kind==0||kind==7||kind==6&&tint<.3){k+=rough*.07+(soft_(q*3.1)-.5)*.10;if(kind==7)k-=.03;if(kind==6)k+=.12;
  col=ramp(k*1.12,vec3(.27,.11,.22),mix(${PLUM},${ROSE},.25)*.96,mix(${ROSE},${PINK},.58),${PINK}*.99,vec3(.95,.80,.885));
  // It has faded unevenly: towards lavender here, rosier there, and worn at the foot.
  float w=soft_(q*2.3+11.);col=mix(col,col*mix(vec3(1.),vec3(.88,.96,1.07),.9),smoothstep(.45,.8,w)*(.35+tint));col=mix(col,col*vec3(.86,.72,.84),smoothstep(.14,.0,at.y+.05*w)*.55);if(back)col*=vec3(.90,.82,.92);}
 else if(kind==1||kind==6&&tint<.8){k+=rough*.08;col=ramp(k*1.10,vec3(.12,.19,.19),mix(${GREEN},${SAGE},.3)*.88,${SAGE}*.96,mix(${SAGE},vec3(.84,.88,.86),.45),vec3(.84,.89,.86))*vec3(1.05,.97,1.04);}
 else if(kind==2||kind==6){float hair=soft_(q*vec2(300.,46.)+soft_(q*24.)*5.)*.5+soft_(q*vec2(90.,24.)+soft_(q*11.)*4.)*.5;k+=rough*.17+(hair-.5)*.34+(soft_(q*17.+2.)-.5)*.26+.02;col=ramp(k*1.08,mix(${PLUM},${LAV},.35)*.72,${LAV}*.90,mix(${LAV},vec3(.95,.91,.97),.55),vec3(.90,.87,.94),vec3(.965,.94,.975));}
 else if(kind==3||kind==8){float g=soft_(vec2(q.x*160.,q.y*7.))*.6+soft_(vec2(q.x*420.,q.y*16.))*.4;vec3 b=kind==8?mix(${LAV},vec3(.90,.80,.86),tint):tint<.2?${GREEN}*.92:tint<.5?${SAGE}*.92:tint<.75?${LAV}*.92:mix(${LAV},${PLUM},.55);
  k+=.16;col=b*mix(vec3(.30,.19,.33),vec3(1.12),smoothstep(.0,.72,k))*(.84+.30*g);col*=1.-.4*smoothstep(.62,.80,soft_(vec2(q.x*230.,q.y*9.)));}
 else if(kind==4)col=mix(vec3(.13,.055,.12),vec3(.36,.18,.30),k);
 else{vec3 b=tint<.38?${PLUM}*.80:tint<.6?${ROSE}*.86:tint<.85?${GREEN}*.88:vec3(.52,.36,.42);k+=.12;col=b*mix(vec3(.35,.25,.38),vec3(1.18),smoothstep(.05,.8,k));col*=1.-.35*smoothstep(.10,.0,abs(q.x));}
 // Up close, the threads it is woven from.
 if(kind<=1||kind==7){vec2 w=q*1450.;float close=smoothstep(.55,.2,dot_*1450./6.2832);if(close>0.)col*=1.+.085*sin(w.x)*sin(w.y)*close;col=mix(col,mix(col,vec3(.97,.91,.95),.55),fray);}
 // Cloth and stuffing catch light along their edges.
 float rim=pow(1.-face_,3.);if(kind<=2)col+=rim*vec3(.10,.075,.12)*ao*up_*(kind==2?1.5:1.);
 col=mix(col,grade(col),.6);o=vec4(grain(mix(col,gloom(away),away),mix(.03,.06,ao)),1);}`];
SHADER[1]=SHADER[1].replace('// Five colors','float hash_(float x){return fract(sin(x*12.9898)*43758.5453);}\n// Five colors');
export function createCouch({gl,program}){const paint=program(...SHADER);let mesh=null,parts=null;
 return {program:paint,
  async load({got,url}){const raw=await new Response((await got(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,t,...rest]=new Uint32Array(raw,0,8),u=new Uint8Array(raw,32);let o=0;const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return a;};
   // 20 bytes a point: place and kind, then direction and tear, then shade, light and tint, then its place on the cloth.
   const all=new ArrayBuffer(n*20),wide=new Uint16Array(all),bytes=new Uint8Array(all);for(let c=0;c<4;c++){const a=row(n);for(let i=0;i<n;i++)wide[i*10+c]=a[i];}for(let c=8;c<16;c++){const a=row(n);for(let i=0;i<n;i++)bytes[i*20+c]=a[i];}for(const c of [8,9]){const a=row(n);for(let i=0;i<n;i++)wide[i*10+c]=a[i];}
   const ix=row(t),m=gl.createVertexArray();gl.bindVertexArray(m);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[4,gl.SHORT,false,0],[4,gl.BYTE,true,8],[4,gl.UNSIGNED_BYTE,true,12],[2,gl.SHORT,false,16]].forEach(([c,type,whole,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,type,whole,20,from);});
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);mesh=m;parts=rest;},
  // dots: picture points to a metre at its distance, which decides how finely it is drawn.
  draw({set},dots){if(!mesh)return;set(paint);samplers(gl,paint,{softS:UNITS.softS});const l=(dots>330?0:dots>110?1:2)*2,all=()=>gl.drawElements(gl.TRIANGLES,parts[l+1],gl.UNSIGNED_SHORT,parts[l]*2);gl.bindVertexArray(mesh);
   if(dots<330){gl.uniform1i(paint.u.stage,0);all();}else twice(gl,paint,all);}};}
