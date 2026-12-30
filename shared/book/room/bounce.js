// Inside the bounce house: through its spiral door lies a blown-up pit far bigger than the house itself. A quilted floor, walls of giant
// tubes, cones as tall as towers, and the same spiral turning overhead. Every bounce can go higher; high enough takes you out through it.
import {EYE,DOOR} from './shaders.js';
import {createBake,UNITS} from './bake.js';
import {createKinds} from './kinds.js';
const f=n=>n.toFixed(4),Z=DOOR.z;
// Metres. It lies far off along x, past the hill. R: from the middle to the walls, F: to the edge of the floor, past which
// it only goes down, RIM: the fat tube along that edge, H: up to the spiral, OUT: where your feet must get to.
const X=400,R=62,F=46,RIM=1.25,H=60,OUT=51,DOWN=-55,LUMP=.72,STEP=.5,TUBES=56,BULGE=1.7,FROM=20;
export const isBounce=x=>x>200;
// How wide one pad of the quilt is.
export const CELL=4;
// The cones: middle, width at the foot, height, which color (3 pink, 4 pale blue, 5 dark blue).
const CONES=[[17,-9,3.8,15,3],[24,9,3,11,4],[9,-23,3.2,12,4],[-13,-16,4.2,19,5],[-22,3,3.4,14,3],[-12,19,3.1,11,4],[9,23,4.2,18,3],[33,-15,4.8,27,4],[34,18,4.6,24,3],[-3,-36,5,30,3],[-32,-16,4.8,25,4],[-29,20,5,31,5],[2,37,4.6,24,4]].map(([x,z,r,h,kind])=>({x:X+x,z:Z+z,r,h,kind}));
// How wide a cone is at a height: a rounded foot, then a taper to the tip that swells a little.
const taper=t=>Math.max(0,(1-t)*(1+.3*t)),wide=(c,y)=>{const b=c.r*.5;return c.r*(y<b?.72+.28*Math.sqrt(Math.max(0,1-(1-y/b)**2)):taper((y-b)/(c.h-b)));};
// Gravity, the first jump, what holding on adds to each landing, and the most there is (metres and seconds). KEEP: what a landing leaves you by itself,
// TAP: what one press adds to that. Presses alone settle at 7 m or so, far below the way out.
const G=11,HOP=7,GIVE=1.04,ADD=5.4,MOST=38,KEEP=.6,TAP=5;
// The quilted floor, taken at the same corners the graphics chip has, so feet stand on what is drawn.
const pad=(x,z)=>{const u=(x-X)/CELL,v=(z-Z)/CELL,a=u-Math.floor(u),b=v-Math.floor(v);return LUMP*Math.pow(16*a*(1-a)*b*(1-b),.6);};
const quilt=(x,z)=>{const u=(x-X)/STEP,v=(z-Z)/STEP,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,at=(i,j)=>pad(X+i*STEP,Z+j*STEP);return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;};
// Where you give the floor your weight it sinks, and swells in a ring around it. Once here, once in FLOOR.
const dent=(d,deep)=>deep*(.22*Math.exp(-(d-3.3)*(d-3.3)*.7)-Math.exp(-d*d*.3));
const VERTEX=`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 poke;out vec3 at,nor;out vec2 q;flat out int kind;
void main(){vec3 p=v;nor=n;q=a.yz;kind=int(a.x+.5);
 if(kind==0){float d=length(v.xz-poke.xy);p.y+=poke.z*(.22*exp(-(d-3.3)*(d-3.3)*.7)-exp(-d*d*.3));}
 // Everything blown up breathes, very slowly.
 else if(kind!=2)p+=n*poke.w*(kind==1?.16:.1)*sin(time*.8+v.y*.23+v.x*.11+v.z*.13);
 at=p;vec3 r=p-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`;
const INSIDE=[VERTEX,`in vec3 at,nor;in vec2 q;flat in int kind;out vec4 o;uniform vec4 poke,puff,feet;uniform vec2 lifts;uniform sampler2D shadeS;
const vec2 MID=vec2(${f(X)},${f(Z)});
float blob(vec2 p,vec2 c,vec2 s){p=(p-c)/s;p*=p;return 1.-smoothstep(.12,1.25,p.x*p.x+p.y*p.y+p.x*p.y*1.3+(p.x+p.y)*.22);}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 neon(vec4 n){vec3 c=mix(vec3(1,.03,.93),vec3(.03,.85,.97),smoothstep(.46,.54,n.r));c=mix(c,vec3(.2,.3,.96),smoothstep(.62,.7,n.a));return mix(c,vec3(.97,.9,.96),smoothstep(.6,.67,n.g));}
float beat(float along){return .84+.16*sin(along*.6-time*1.9)+.1*sin(along*.17+time*.8);}
float pad(vec2 p){vec2 u=fract((p-MID)/${f(CELL)});return ${f(LUMP)}*pow(max(0.,16.*u.x*(1.-u.x)*u.y*(1.-u.y)),.6);}
// The dark it all sinks into: deepest far below, a little violet towards the spiral.
vec3 pit(float y){return mix(vec3(.034,.012,.1),vec3(.12,.04,.26),smoothstep(0.,${f(H)},y))*mix(.25,1.,smoothstep(-38.,2.,y));}
// The spiral's light at a spot overhead, soft, for whatever shines.
float arms(vec2 d){float r=length(d);return .5+.5*sin(6.28318*(r/8.5-atan(d.y,d.x)/3.14159+time*.22));}
void main(){vec3 n=normalize(nor),to=at-eye;float far=length(to);vec3 e=-to/far;float deep=(1.-exp(-max(0.,far-9.)/(kind==1?42.:kind==0?38.:48.)));vec3 c;
 if(kind==2){
  // The way out: the door's own spiral, as wide as the pit. Pieces are knocked out of place, a brighter ring is swallowed again and again.
  vec2 d=at.xz-MID;float r=length(d),a=atan(d.y,d.x)/6.28318,near=smoothstep(26.,3.,far);vec2 cell=floor(d/vec2(1.5,.75));vec4 z=texelFetch(grainS,ivec2(cell+floor(time*2.)*vec2(37.,61.)+vec2(90.,120.))&255,0);
  float torn=step(.8,z.r)*step(4.,r),t=r/8.5-a*2.+time*.22+.1*sin(time*.9-r*.12)+torn*(z.g-.5)*.8,fw=max(length(vec2(dFdx(r),dFdy(r)))/8.5+.32*max(fwidth(d.x),fwidth(d.y))/max(r,.5),.001),l=abs(fract(t)-.5)*2.,line=mix(smoothstep(.54-fw,.54+fw,l),.45,smoothstep(.6,1.6,fw));
  vec3 lit=mix(vec3(.86,.72,.98),vec3(1.,.42,.95),step(.62,z.b)*.8),dark=mix(vec3(.1,.05,.34),vec3(.2,.07,.42),z.a);float wave=pow(.5+.5*sin(r*.24+time*1.3),6.);c=mix(dark,lit,line);c+=vec3(.28,.04,.3)*wave*(.4+line);c*=mix(.3,1.,smoothstep(0.,7.,r));
  c=mix(c,pit(at.y)*1.4,min(.8,deep*.72)*smoothstep(0.,40.,r+8.)*(1.-near));c+=vec3(.95,.2,1.)*exp(-(${f(R)}-r)*.35)*.5;o=vec4(grain(c,.05),1);return;}
 float sewn=9.,along=0.,high=0.,whole=1.;vec3 glow=vec3(0),dye;
 if(kind==0){vec2 p=at.xz-MID,g=p/${f(CELL)},i=floor(g),u=fract(g);const float s=.03;float h=pad(at.xz);
  // The slope of the quilt and of the dent under you, worked out here so it stays smooth.
  vec2 w=at.xz-poke.xy;float l=max(length(w),.001),dd=poke.z*(-.308*(l-3.3)*exp(-(l-3.3)*(l-3.3)*.7)+.6*l*exp(-l*l*.3));vec2 slope=vec2(pad(at.xz+vec2(s,0))-pad(at.xz-vec2(s,0)),pad(at.xz+vec2(0,s))-pad(at.xz-vec2(0,s)))/(2.*s);slope=clamp(slope,-1.3,1.3)*(1.-smoothstep(25.,60.,far)*.6)+w/l*dd;n=normalize(vec3(-slope.x,1.,-slope.y));
  float one=rnd(i),face=max(0.,dot(n,e));bool blue=one>.72;c=blue?mix(vec3(.1,.22,.52),vec3(.17,.42,.72),smoothstep(.2,1.,n.y)):mix(vec3(.24,.07,.48),vec3(.43,.17,.72),smoothstep(.2,1.,n.y));
  vec2 m=u-.5;float b=blob(m,vec2(0.),vec2(.34)),k=blob(m,vec2(0.),vec2(.25));c=mix(c,blue?vec3(.27,.66,.86):vec3(.9,.2,.8),b*.85);c=mix(c,blue?vec3(.5,.84,.92):vec3(.93,.48,.88),k*.75);
  vec2 q_=(.5-abs(m))*${f(CELL)};bool across=q_.x<q_.y;sewn=min(q_.x,q_.y);along=across?p.y:p.x;whole=smoothstep(.02,.3,abs(q_.x-q_.y));float row=across?floor(g.x+.5):floor(g.y+.5)+40.;vec3 tint=neon(textureLod(lawnS,vec2(along*.012+row*.137,row*.291+.13),0.))*beat(along+row*4.);
  // A neon cord lies in every seam.
  float aa=fwidth(sewn)+1e-4,wire=(1.-smoothstep(.028,.028+aa*1.4,sewn))*min(1.,.07/aa);glow=tint*(exp(-sewn*7.)*.55+exp(-sewn*2.4)*.2)*(1.-deep*.55);glow+=(tint*.75+.4)*wire*(1.-deep*.45);
  // Where you will come down: a shade that tightens as you fall.
  float up=max(0.,puff.y),wide=.5+up*.16,sd=length(at.xz-who.xy)/wide;c*=1.-.78*exp(-sd*sd*1.6)/(1.+up*.05)*step(.001,puff.w);glow*=1.-.6*exp(-sd*sd*1.6)/(1.+up*.05);{vec2 a=at.xz-feet.xy,b=at.xz-feet.zw;c*=1.-.6*max(lifts.x*exp(-dot(a,a)*60.),lifts.y*exp(-dot(b,b)*60.))*step(up,.3);}
  // The shade at the foot of every cone and along the rim (SHADE).
  vec2 low_=textureLod(shadeS,p/${f(F*2)}+.5,0.).rg;c*=low_.x;glow*=low_.y;}
 else if(kind==1){
  float i=floor(q.x),u=fract(q.x)-.5,face=max(0.,dot(n,e)),y=at.y,third=mod(i,4.),h=y/6.5+(third>1.5?.5:0.),v=fract(h)-.5;
  c=third<.5?mix(vec3(.3,.1,.58),vec3(.47,.21,.76),face):third<1.5?mix(vec3(.13,.42,.8),vec3(.24,.68,.97),face):third<2.5?mix(vec3(.3,.1,.58),vec3(.47,.21,.76),face):mix(vec3(.2,.34,.63),vec3(.24,.42,.68),face);
  if(mod(third,2.)<.5){c=mix(c,vec3(.93,.22,.84),blob(vec2(u,v),vec2(0.),vec2(.36,.4))*.92);c=mix(c,vec3(.91,.48,.87),blob(vec2(u,v),vec2(0.),vec2(.25,.27))*.8);}else c=mix(c,vec3(.6,.72,.9),blob(vec2(u,v),vec2(-.12,.05),vec2(.2,.42))*.55);
  sewn=min((.5-abs(u))*6.3,(.5-abs(v))*6.5);along=y;float side=(.5-abs(u))*6.3;vec3 tint=neon(textureLod(lawnS,vec2(y*.012+floor(q.x+.5)*.27,.33+floor(q.x+.5)*.19),0.))*beat(y+floor(q.x+.5)*5.);// Down the round of every tube runs its own light, as on the posts of the small one.
  vec2 s=normalize(e.xz);float k=dot(n.xz,vec2(s.y,-s.x));c*=.45+.75*smoothstep(1.,-.25,abs(k+.18));c=mix(c,mix(c,vec3(.72,.86,1.),.75),smoothstep(.2,.03,abs(k+.34))*.65);c*=mix(.2,1.,smoothstep(-34.,4.,y));
  // A cord hangs in every fourth fold and goes on down into the dark.
  float lit_=step(3.5,mod(floor(q.x+.5),4.)+1.)*mix(.25,1.,smoothstep(-45.,0.,y));glow=tint*(exp(-side*1.6)*.5+exp(-side*.45)*.13)*lit_*(1.-deep*.4);float aa=fwidth(side)+1e-4;glow+=(tint*.8+.3)*(1.-smoothstep(.08,.08+aa*1.4,side))*min(1.,.2/aa)*lit_*(1.-deep*.35);}
 else if(kind==6){
  // The rim: the tube around the foot of the bounce house, grown to match.
  float face=max(0.,dot(n,e));c=mix(vec3(.3,.1,.58),vec3(.47,.21,.76),smoothstep(-.9,.5,n.y+.5*face));vec2 m=vec2(fract(q.x)-.5,q.y);c=mix(c,vec3(.93,.22,.84),blob(m,vec2(0.,-.02),vec2(.4,.6))*.95);c=mix(c,vec3(.91,.48,.87),blob(m,vec2(0.,-.02),vec2(.3,.4))*.85);sewn=(.5-abs(m.x))*5.;along=q.y*1.6+floor(q.x)*3.;c*=1.-.5*exp(-max(at.y,0.)*2.5);glow=vec3(.9,.1,.9)*exp(-max(at.y+.1,0.)*3.)*.25;}
 else{vec3 low=kind==3?vec3(.8,.3,.74):kind==4?vec3(.27,.66,.8):vec3(.17,.3,.56),mid=kind==3?vec3(.9,.47,.86):kind==4?vec3(.5,.84,.92):vec3(.25,.4,.66),hi=kind==5?vec3(.42,.55,.77):vec3(.94,.92,.96);
  // Painted like the small ones on the roof: one white stripe that follows you round, a paler patch low on the other side.
  vec2 s=normalize(e.xz);float k=dot(n.xz,vec2(s.y,-s.x)),h=q.y,w=.3-.12*h,face=max(0.,dot(n,e));c=mix(low,mid,smoothstep(-.9,.55,.4-k+h*.4));c=mix(c,hi,(1.-smoothstep(w*.45,w,abs(k+.42-.18*h)))*smoothstep(.02,.2,h)*.85);c=mix(c,mix(mid,hi,.5),blob(vec2(k,h),vec2(.38,.26),vec2(.26,.2))*.8);
  c=mix(c,low*.8,smoothstep(.12,-.06,h)*.75);c=mix(c,low,(1.-smoothstep(0.,.5,face))*.55);sewn=abs(fract(q.x*8.)-.5)*.785*4.*max(.03,1.-h);along=at.y;c*=1.-.55*exp(-max(at.y,0.)*.9);}
 // Vinyl: a pulled-in seam, creases running off it, a row of stitches and a wet shine that holds the spiral.
 dye=c;float m1=textureLod(lawnS,kind==0?at.xz*.05:vec2(along*.045+float(kind)*.21,q.x*.13+.1),0.).r,m2=textureLod(lawnS,at.xz*.07+at.y*.04,0.).g,ripple=along*7.+m1*15.,calm=1.-smoothstep(.7,2.4,fwidth(ripple));high=-.05*exp(-sewn*sewn*90.)+.02*exp(-sewn*1.7)*sin(ripple)*calm*whole+.16*(m1-.5)+.05*(m2-.5);
 vec3 dx=dFdx(at),dy=dFdy(at),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 b=normalize(abs(det)*n-sign(det)*(dFdx(high)*r1+dFdy(high)*r2)*(1.-deep*.8)+n*1e-9);
 vec3 L=normalize(vec3(-.35,.85,-.3)),r=reflect(-e,b);float lit=dot(b,L)-dot(n,L);c*=clamp(1.+lit*1.15,.5,1.5)*(.82+.2*b.y);c*=1.-.45*exp(-sewn*sewn*160.)-.13*exp(-sewn*3.);
 float dash=whole*step(.42,fract(along*9.))*(1.-smoothstep(.3,.9,fwidth(along*9.))),px=fwidth(sewn);c=mix(c,c*1.25+.13,dash*(1.-smoothstep(.012,.013+px,abs(sewn-.17)))*.8);
 float rim=pow(1.-max(0.,dot(b,e)),4.);vec3 seen=r.y>0.?mix(vec3(.2,.06,.4),vec3(.95,.45,1.),arms(at.xz-MID+r.xz*min(90.,(${f(H)}-at.y)/max(r.y,.05)))*smoothstep(.02,.5,r.y)*.85):mix(vec3(.3,.1,.6),vec3(.95,.12,.85),min(1.,-r.y*1.4));
 c=mix(c,seen,.1+.5*rim);c+=vec3(1.,.95,1.)*(smoothstep(.8,.99,dot(r,L))*.42+pow(max(0.,dot(r,L)),9.)*.22+smoothstep(.86,.98,dot(r,normalize(vec3(-.6,.35,.7))))*.2);
 // Pink from the cords below, the spiral's violet from above.
 vec3 own=c;c*=.8;c+=vec3(1.,.06,.8)*(.5-.5*b.y)*exp(-max(at.y,0.)*.16)*.34+vec3(.5,.16,.95)*(.5+.5*b.y)*(.1+.3*smoothstep(4.,${f(H)},at.y));if(kind==0||kind==6)c=mix(c,max(c,dye),smoothstep(.55,.85,dye.r)*.7);else if(kind>2)c=mix(c,own*1.1,.5);
 c=mix(c,pit(at.y),deep*.95)+glow;o=vec4(grain(c,.045),1);}`];
// Where the floor lies in shade, which never changes, so it is worked out once for the whole floor: how much is left of its color, and of the cords' light.
const SHADE=`const vec3 CONE[${CONES.length}]=vec3[](${CONES.map(c=>`vec3(${f(c.x-X)},${f(c.z-Z)},${f(c.r)})`).join()});`,SHADED=`vec2 p=(uv-.5)*${f(F*2)};float c=1.,g=1.;for(int j=0;j<${CONES.length};j++){float r=max(0.,length(p-CONE[j].xy)-CONE[j].z);c*=1.-.7*exp(-r*.9);g*=1.-.55*exp(-r*1.4);}
 float edge=max(0.,${f(F-RIM)}-length(p));o=vec4(c*(1.-.75*exp(-edge*.8)),g*(1.-.6*exp(-edge*1.2)),0,1);`;
// Sheets of points that share their corners. at(s,t) gives [place, normal, q].
function build(){const v=[],ix=[],sheet=(kind,I,J,at)=>{const from=v.length/9;for(let j=0;j<=J;j++)for(let i=0;i<=I;i++){const [p,n,q]=at(i/I,j/J);v.push(...p,...n,kind,...q);}for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=from+j*(I+1)+i;ix.push(a,a+1,a+I+2,a,a+I+2,a+I+1);}},T=Math.PI*2;
 for(const c of CONES){const J=26;sheet(c.kind,64,J,(s,t)=>{const k=v=>{const b=c.r*.5,y=v<.3?b*(1-Math.cos(v/.3*Math.PI/2)):b+(v-.3)/.7*(c.h-b);return [Math.max(.004,wide(c,y)),y];},[r,y]=k(t),[r0,y0]=k(Math.max(0,t-.01)),[r1,y1]=k(Math.min(1,t+.01)),a=s*T,pinch=1-.11*Math.exp(-Math.abs((s*8)%1-.5)*9),nr=y1-y0,ny=r0-r1,l=Math.hypot(nr,ny)||1;return [[c.x+Math.cos(a)*r*pinch,y,c.z+Math.sin(a)*r*pinch],[Math.cos(a)*nr/l,ny/l,Math.sin(a)*nr/l],[s,y/c.h]];});}
 // The floor: only the squares that lie within the walls.
 {const n=Math.ceil(F/STEP),W=n*2+1,ids=new Map(),id=(i,j)=>{const k=j*W+i;let a=ids.get(k);if(a===undefined){a=v.length/9;ids.set(k,a);const x=X+(i-n)*STEP,z=Z+(j-n)*STEP;v.push(x,pad(x,z),z,0,1,0,0,0,0);}return a;};for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++)if(Math.hypot((i+.5-n)*STEP,(j+.5-n)*STEP)<F){const a=id(i,j),b=id(i+1,j),c=id(i+1,j+1),d=id(i,j+1);ix.push(a,b,c,a,c,d);}}
 // The walls: tubes side by side, pulled in where a band goes round.
 const wall=(s,t)=>{const a=s*T,k=Math.abs(Math.cos(s*TUBES*Math.PI+Math.PI/2)),y=DOWN+t*(H-DOWN+1),r=R-BULGE*Math.pow(k,.6);return [X+Math.cos(a)*r,y,Z+Math.sin(a)*r];};
 sheet(1,TUBES*10,6,(s,t)=>{const u=(s*TUBES)%1-.5,a=s*T,lean=Math.atan(u*2.3)*1.15,b=a+lean;return [wall(s,t),[-Math.cos(b),0,-Math.sin(b)],[s*TUBES,t]];});
 // The rim. It reaches under the floor's ragged edge, so nothing shows of that.
 sheet(6,56*8,14,(s,t)=>{const a=s*T,g=t*T,k=Math.abs((s*56)%1-.5),fat=RIM*(1-.13*Math.exp(-(.5-k)*18)),o=Math.cos(g),u=Math.sin(g),r=F+o*fat;return [[X+Math.cos(a)*r,.35+u*fat,Z+Math.sin(a)*r],[Math.cos(a)*o,u,Math.sin(a)*o],[s*56,u]];});
 // Overhead: a wide funnel, drawn up in its middle.
 sheet(2,64,16,(s,t)=>{const r=t*(R+.5),a=s*T;return [[X+Math.cos(a)*r,H+12*Math.exp(-r*r/160),Z+Math.sin(a)*r],[0,-1,0],[0,0]];});
 return {v:new Float32Array(v),ix:new Uint32Array(ix)};}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},mix=(a,b,k)=>a+(b-a)*k;
// dark: the sheet over the picture. door: the spiral it is entered by (x, z, and where its middle is). front: where you land again outside.
export function createBounce({gl,program,you,dark,door}){const shade_=createBake({gl,program},{unit:UNITS.shadeS,kind:gl.RG8,w:1024,head:SHADE,body:SHADED});
 const paint=createKinds({gl,program},INSIDE,[[3,4,5],[0],[1],[6],[2]],{shadeS:UNITS.shadeS});
 const vao=gl.createVertexArray();{const {v,ix}=build();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,paint.sort(ix,i=>v[i*9+6]),gl.STATIC_DRAW);gl.bindVertexArray(null);}
 // feet: how high they are; hit: the floor has you, from the moment it catches you until it throws you back; deep: how far it gives, and where.
 let feet=0,speed=0,hit=null,rest=true,deep=0,rate=0,spot=[X,Z],trip=null,veil=0,best=0,first=false,seen=0,quiet=false;
 const shade=n=>{dark.style.opacity=n;dark.hidden=!n;},floor=(x,z)=>quilt(x,z)+dent(Math.hypot(x-spot[0],z-spot[1]),deep);
 const land=(v,to,was=0)=>{const sink=Math.min(1.35,.1+v*.062);hit={t:0,sink,time:Math.PI*sink/Math.max(5,v),to,was};rest=false;},reset=()=>{feet=speed=deep=rate=veil=best=0;hit=null;rest=true;first=false;};
 return {
  // Within reach of the spiral door: always when you are past the hole, beside the hole only while you face the door.
  spot(){return Math.abs(you.z-door.z)<1.25&&you.x<door.x&&you.x>door.x-2.7&&(you.x>door.x-1.9||Math.sin(you.yaw)>.35)?'portal':'';},
  // One step while you are in here. want (hop.js): ask, one press for a jump; long, Space held for more and more; low, ducked, which brings you to rest. Returns true when you have gone high enough to leave.
  move(dt,want,still){quiet=still;if(veil>0){veil=Math.max(0,veil-dt/.6);shade(ease(veil));}
   for(let left=dt;left>1e-6;){const h=Math.min(left,1/120);left-=h;const base=quilt(you.x,you.z);
    if(hit){hit.t+=h;const k=hit.t/hit.time,{was}=hit;
     // Ducked you stay in the dent, and the floor only comes back up under you.
     if(was&&want.low&&k>=.5){hit=null;rest=true;speed=rate=0;}
     // Asked for at any moment while the floor has you, up to when it throws you.
     else if(k>=1){if(was){if(want.long)hit.to=Math.min(MOST,was*GIVE+ADD);else if(want.ask)hit.to=Math.max(HOP,was*KEEP+TAP);want.used();}speed=hit.to||0;feet=base;deep=0;rate=-Math.min(5,speed*.22);if(hit.to<1.4){rest=true;speed=0;}hit=null;}
     else{spot=[you.x,you.z];deep=hit.sink*Math.sin(Math.PI*k);feet=base-deep;}}
    else if(rest){spot=[you.x,you.z];rate+=((.05+.05*(you.push||0)-deep)*120-rate*(want.low?20:9))*h;deep+=rate*h;feet+=(base-deep-feet)*(1-Math.exp(-h*14));best=0;if(want.ask||want.long){want.used();land(3,HOP);}}
    else{speed-=G*h;feet+=speed*h;best=Math.max(best,feet);rate+=(-deep*110-rate*4.5)*h;deep+=rate*h;
     if(speed<0&&feet<=base){const v=-speed;feet=base;if(first){first=false;land(v,HOP,HOP);}else land(v,v*KEEP,v);}}}
   if(still&&!hit)deep=rate=0;you.y=EYE+feet;return feet>OUT;},
  // How much of you is off the ground, 0 to 1, and how high the camera should think you are: it doesn't go down into the dent with you.
  air:()=>rest||hit?0:ease((feet-quilt(you.x,you.z))/.35),view:()=>Math.max(feet,quilt(you.x,you.z)-.12-deep*.25),up:()=>feet,over:()=>rest?Math.min(0,.12-deep):feet-quilt(you.x,you.z),flying:()=>!rest,
  state:()=>({feet,speed,rest,deep,best,hit:!!hit}),floor,
  // Keeps you between the walls and out of the cones. Returns where you may be, and which way you were turned back (from the obstacle).
  // y: how high, near: how close to a cone; as they are for you unless given.
  keep(x,z,y=Math.max(0,feet),near=.4){let nx=0,nz=0;for(const c of CONES){if(y>c.h)continue;const r=wide(c,y)+near;const dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz);if(l<r){nx=l?dx/l:1;nz=l?dz/l:0;x=c.x+nx*r;z=c.z+nz*r;}}
   const l=Math.hypot(x-X,z-Z),most=F-RIM-.45;if(l>most){nx=(X-x)/l;nz=(Z-z)/l;x=X-nx*most;z=Z-nz*most;}return [x,z,nx,nz];},
  going:()=>!!trip,
  way(){if(!trip)return null;const {out,still,t,from}=trip,there=out||t>=(still?.25:.95);return {there,watch:out&&trip.passed&&!still,up:true,air:out?still?0:trip.passed?1-ease((t-1.75)/.2):1:still||there?0:ease(t/.2),face:out||there?null:Math.atan2(door.x-from.x,from.z-door.z)};},
  go(out,still){dark.className='room-dark '+(out?'out':'portal');trip={out,still,t:0,passed:false,from:{...you}};},
  // The leap into the spiral, or up through the ceiling and out of the roof of the bounce house. True once you have arrived.
  step(dt){const {out,still,from}=trip;trip.t+=dt;const t=trip.t;
   const inside=()=>{reset();feet=still?quilt(X+CELL/2,Z+CELL/2):FROM;rest=still;first=!still;speed=0;Object.assign(you,{x:X+CELL/2,z:Z+CELL/2,y:EYE+feet,yaw:Math.PI/2,pitch:-.16,vx:0,vz:0});},outside=()=>{reset();Object.assign(you,{x:door.x-1.75,z:door.z,y:EYE,yaw:Math.PI/2,pitch:.02,vx:0,vz:0});};
   if(still){if(t<.25)shade(t/.25);else{if(!trip.passed){trip.passed=true;(out?outside:inside)();}shade(1-ease((t-.25)/.3));}if(t<.55)return false;shade(0);trip=null;return true;}
   if(!out){const A=.95;if(t<A){const k=ease(t/.8);you.x=mix(from.x,door.x+.35,k);you.z=mix(from.z,door.z,ease(t/.5));you.y=EYE+.95*Math.sin(Math.min(1,k*1.15)*Math.PI*.62);you.yaw=from.yaw+Math.atan2(Math.sin(Math.PI/2-from.yaw),Math.cos(Math.PI/2-from.yaw))*ease(t/.4);you.pitch=mix(from.pitch,0,ease(t/.5));shade(ease((t-.42)/.45));return false;}inside();veil=1;trip=null;return true;}
   const A=.55,B=1.4;if(t<A){speed=Math.max(6,speed-G*dt);feet=Math.min(H+3,feet+speed*dt);you.y=EYE+feet;shade(ease(t/.42));return false;}
   if(!trip.passed){trip.passed=true;outside();}const s=Math.min(1,(t-A)/B),x0=door.x+1.6;you.x=mix(x0,door.x-1.75,ease(s*1.05));you.z=door.z;you.y=EYE+(s<1?1.9+(-1.9)*s+4*3.2*s*(1-s)*(1.25-.5*s):0);if(t>A+B)you.y-=.12*Math.sin(Math.min(1,(t-A-B)/.35)*Math.PI);shade(1-ease((t-A)/.4));if(t<A+B+.35)return false;you.y=EYE;shade(0);trip=null;return true;},
  stop(){trip=null;reset();shade(0);},
  draw(set){if(!shade_.ready())shade_.paint();const more=u=>{gl.uniform4f(u.poke,spot[0],spot[1],deep,quiet?0:1);gl.uniform4f(u.puff,0,rest||hit?0:feet-quilt(you.x,you.z),0,1);};gl.bindVertexArray(vao);paint.before(set,more);paint.draw(set,more);}};}
// Is there room for the camera here?
export function clearBounce(x,y,z){if(y<quilt(x,z)+.3||y>H-.6||Math.hypot(x-X,z-Z)>(y<RIM+1?F-RIM-.3:R-BULGE-.35))return false;for(const c of CONES)if(y<c.h&&Math.hypot(x-c.x,z-c.z)<wide(c,y)+.25)return false;return true;}
export const MIDDLE={x:X,z:Z};
