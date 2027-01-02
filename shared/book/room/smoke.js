// Smoke in the air round the couch: a breath from his mouth and from yours, what leaves the bong, and thin curls off whatever burns. Soft airbrushed puffs
// with a drawn edge, all in one small draw, always in the order they were breathed out, so none ever jumps in front of another.
import {TABLE,BONG,JOINT,ASHTRAY} from './darren-rig.js';
import {COUCH} from './couch-rig.js';
import {HALF} from './shaders.js';
import {SOFT2,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4);
// At most this many puffs from each: him, you, the bong's mouth. Then four curls and two jets.
const PUFFS=[24,20,4],ALL=PUFFS[0]+PUFFS[1]+PUFFS[2]+6,LONG=12;
const PUFF={round:0,curl:1,jet:2},BUTT=[ASHTRAY[0]-.028,ASHTRAY[1]+.012,ASHTRAY[2]+.025];
// One round puff and how it is colored: Raia's smoke (raia-smoke.js) uses them too. q: where in the puff, how: how much, which, how old, lamp: where the light is.
export const BILLOW=`float r=length(q);if(r>1.)discard;float g=how.y*6.2832+(how.y-.5)*how.z*2.2;vec2 p=mat2(cos(g),sin(g),-sin(g),cos(g))*q;
  // Two sizes of billows, the small ones carried by the large; they roll as the puff grows old.
  float big=soft_(p*1.9+how.y*vec2(97.,61.)+how.z*.9),fine=soft_(p*4.7+big*1.6+how.y*vec2(31.,83.)-how.z*1.4),d=r+(big-.5)*.62+(fine-.5)*.34;
  a=smoothstep(.92,mix(.30,-.10,how.z),d)*smoothstep(1.,.78,r);a*=mix(1.,smoothstep(.16,.74,big*.55+fine*.6),.25+.65*how.z);
  k=.70+.34*dot(q,lamp.xy)+.10*abs(lamp.z)+(fine-.5)*.85+(big-.5)*.45-.22*r;line=smoothstep(.50,.74,d)*smoothstep(.98,.76,d);`,INK=` vec3 c=mix(vec3(.56,.46,.72),vec3(.995,.97,1.),smoothstep(.10,.74,k));c=mix(c,vec3(.36,.22,.46),line*.26);c=mix(c,gloom(away),away);a=min(a,.94);o=vec4(grain(c,.055)*a,a);`;
const SMOKE=[`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;uniform vec3 R,U,D;uniform vec2 tanF;out vec2 q;out vec3 at;flat out vec4 how;flat out vec3 lamp;
void main(){q=v;how=b;vec3 to=eye-a.xyz;float far=length(to);lamp=vec3(dot(SUN,R),dot(SUN,U),-dot(SUN,D));at=a.xyz;
 // Round ones face you; a curl stands up; a jet lies along the breath, and gives way to the round ones when it points at you.
 if(b.w<.5){at+=(R*v.x+U*v.y)*a.w;how.x*=smoothstep(a.w*.35+.10,a.w*1.15+.34,far);}
 else if(b.w<1.5){vec3 s=normalize(vec3(R.x,0.,R.z)+1e-5);float y=v.y*.5+.5;at+=s*v.x*a.w+vec3(0.,1.,0.)*y*c.w-c.xyz*y*y;how.x*=smoothstep(.10,.32,far);}
 else{vec3 s=cross(c.xyz,to/far);float l=length(s),y=v.y*.5+.5;at+=s/max(l,.01)*v.x*mix(.010,a.w,y)+c.xyz*y*c.w;how.x*=smoothstep(.22,.6,l)*smoothstep(.14,.42,far);}
 vec3 r=at-eye;float z=dot(r,D);gl_Position=how.x<.004?vec4(2.,2.,2.,1.):vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec2 q;in vec3 at;flat in vec4 how;flat in vec3 lamp;out vec4 o;
${SOFT2}
float box(vec3 p,vec3 c,vec3 h){vec3 d=abs(p-c)-h;return length(max(d,0.))+min(0.,max(d.x,max(d.y,d.z)));}
// The flower table: squeezed so its petals are round and stand evenly, one fifth of it stands for all.
float flower(vec3 p){vec2 s=(p.xz-vec2(${f(TABLE.x)},${f(TABLE.z)}))/vec2(.85,1.1);float g=atan(s.y,s.x),l=length(s);g=mod(g+.62832,1.25664)-.62832;float d=(length(vec2(cos(g)*l-.36,sin(g)*l))-.30)*.9,h=abs(p.y-${f(TABLE.h-TABLE.thick/2)})-${f(TABLE.thick/2)};return length(max(vec2(d,h),0.))+min(0.,max(d,h));}
void main(){float a=0.,k=.7,away=fogged(length(at-eye)),line=0.;
 if(how.w<.5){${BILLOW}}
 else if(how.w<1.5){float y=q.y*.5+.5,t=time*.9+how.y*40.;
  // One thread that splits into a turning veil: two bright edges and a little between them.
  float w=.10+.50*y,m=y*(.42*sin(y*6.5-t*1.25)+.22*sin(y*13.-t*1.9+2.)),h=w*(.25+.75*abs(sin(y*4.2-t*.8+1.)))*smoothstep(0.,.35,y)+.02,s=(q.x-m)/h,e=.13+.20*y;
  a=.85*max(smoothstep(e,0.,abs(abs(s)-.8)),.42*smoothstep(1.,.5,abs(s)))*smoothstep(1.,.35,y)*smoothstep(0.,.05,y)*smoothstep(1.,.8,abs(q.x));k=.80-.45*step(0.,s);line=.5*smoothstep(e,0.,abs(abs(s)-.98));}
 else{float y=q.y*.5+.5,n=soft_(vec2(q.x*2.2+how.y*50.,y*5.5-time*7.)),m=soft_(vec2(q.x*4.5+n*2.,y*12.-time*13.)),e=abs(q.x)+(n-.5)*.7*y+(m-.5)*.4*y;
  a=smoothstep(1.,.35,e)*smoothstep(0.,.03,y)*smoothstep(1.,.55,y)*(.65+.5*n);k=.55-.35*q.x*sign(lamp.x)*.6+(m-.5)*.8+.1;line=smoothstep(.45,.85,e);}
 a*=how.x;
 // It thins out where it meets the table, the couch, the wall or the ground, instead of being cut.
 if(how.w<.5){float d=min(min(at.y,at.x+${f(HALF)}),min(flower(at),min(box(at,vec3(${[COUCH.x-.33,.4,COUCH.z].map(f)}),vec3(.14,.44,${f(COUCH.wide-.1)})),box(at,vec3(${[COUCH.x,.2,COUCH.z].map(f)}),vec3(.44,.22,${f(COUCH.wide-.1)})))));a*=smoothstep(-.005,.085,d);}
 if(a<.004)discard;
${INK}}`];
export function createSmoke({gl,program}){const paint=program(...SMOKE),data=new Float32Array(ALL*LONG),vao=gl.createVertexArray(),buf=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,LONG*4,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);
 let seed=5,n=0,fresh=false,t=0,ember=0,clearing=0,had=0;const rnd=()=>{seed=seed+0x6D2B79F5|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;},A=(a,b)=>a+(b-a)*rnd(),clamp=x=>Math.max(0,Math.min(1,x||0));
 // Each source keeps its puffs in a ring; first is the oldest.
 const from=PUFFS.map(most=>({list:Array.from({length:most},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:9,life:1,r0:0,r1:0,a:0,s:0})),first:0,due:0,jet:0,out:0,on:0})),wisps=Array.from({length:4},()=>({on:0,x:0,y:0,z:0,bx:0,bz:0,set:false}));
 function breathe(S,m,d,fast,spread,r0,r1,a,life){const p=S.list[S.first];S.first=(S.first+1)%S.list.length;p.x=m[0]+d[0]*.02;p.y=m[1]+d[1]*.02;p.z=m[2]+d[2]*.02;p.vx=d[0]*fast+A(-spread,spread);p.vy=d[1]*fast+A(-spread,spread);p.vz=d[2]*fast+A(-spread,spread);p.age=0;p.life=life*A(.85,1.12);p.r0=r0;p.r1=r1*A(.75,1.2);p.a=a*A(.85,1.1);p.s=rnd();}
 function person(S,mouth,aim,much,dt,air){S.air=air;much=clamp(much);S.on+=(much-S.on)*(1-Math.exp(-dt*(much>S.on?14:7)));S.out=much>.03?S.out+dt:0;S.jet=much>.03?Math.min(1,S.jet+dt*3.2):Math.max(0,S.jet-dt*2.2);
  if(much>.03){S.due+=dt*(4.6+4*much);while(S.due>=1){S.due--;breathe(S,mouth,aim,A(.80,1.45)*(.55+.6*much),.05,.022,.215,.66*Math.sqrt(much),5.6);}}else S.due=.75;}
 function row(x,y,z,r,a,s,age,mode,cx,cy,cz,l){if(a<.004||n>=ALL)return;const i=n++*LONG;data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=r;data[i+4]=a;data[i+5]=s;data[i+6]=age;data[i+7]=mode;data[i+8]=cx;data[i+9]=cy;data[i+10]=cz;data[i+11]=l;}
 // A curl off something that burns: it trails behind as that is moved. to: how much of it.
 function curl(i,x,y,z,to,dt,wide,tall){const w=wisps[i],k=1-Math.exp(-dt*2.5);w.on+=(to-w.on)*(1-Math.exp(-dt*3));if(w.set&&dt>0){const g=1/Math.max(dt,.004),lim=v=>Math.max(-.16,Math.min(.16,v));w.bx+=(lim((x-w.x)*g*.45)-w.bx)*k;w.bz+=(lim((z-w.z)*g*.45)-w.bz)*k;}w.x=x;w.y=y;w.z=z;w.set=true;row(x,y,z,wide,w.on*.85,.13+i*.27,0,PUFF.curl,w.bx,0,w.bz,tall);}
 return {
  step(dt,{darren,you},still){dt=Math.min(dt,.05);n=0;t+=dt;if(still)for(const S of from){S.on=S.jet=S.due=0;for(const p of S.list)p.age=9;}
   const b=darren.bong,m=b.m,put=(i,v)=>m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2]+b.p[i],B=BONG.bowl,q=clamp(b.ember);ember=Math.max(q,ember-dt*.22);
   const J=you.joint,L=JOINT.long,k=still?.6:1;
   curl(0,...BUTT,.8*k,still?1:dt,.040,.27);curl(1,put(0,B),put(1,B)+.004,put(2,B),Math.min(1,ember*1.1)*k,still?1:dt,.040,.20);
   curl(2,J.m[1]*L+J.p[0],J.m[4]*L+J.p[1]+.003,J.m[7]*L+J.p[2],(.30+.7*clamp(J.ember))*k,still?1:dt,.038,.23);
   if(!still){person(from[0],darren.mouth,darren.aim,darren.exhale,dt,.22);person(from[1],you.mouth,you.aim,you.exhale,dt,0);
    // What is left in the neck drifts out once he takes his mouth away.
    const c=clamp(darren.clearing);if(c>.5)had=1;else if(had&&c<.12){had=0;const S=from[2],l=[put(0,BONG.lip),put(1,BONG.lip),put(2,BONG.lip)],u=[m[1],m[4],m[7]];for(let i=0;i<3;i++)breathe(S,l,u,.07+.07*i,.025,.014,.062,.42,2.4);}
    for(const S of from)for(let i=0;i<S.list.length;i++){const p=S.list[(S.first+i)%S.list.length];if(p.age>=p.life)continue;p.age+=dt;const o=p.age,x=o/p.life;if(x>=1)continue;
     // Fast out of the mouth, soon slowed by the air, then it rises and turns over. air: Darren's drifts on along the couch, off his face.
     const s=Math.exp(-dt*2.3),w=.16*Math.min(1,o*.8),g=p.s*40;p.vx=p.vx*s+dt*w*(Math.sin(p.y*7+g+t*.7)+.5*Math.sin(p.z*13+g));p.vy=p.vy*s+dt*(.05+.11*Math.min(1,o))+dt*w*.6*Math.sin(p.x*8+g*1.3);p.vz=p.vz*s+dt*(S.air||0)*Math.min(1,o*1.5)+dt*w*(Math.cos(p.y*6+g*.7+t*.6)+.5*Math.sin(p.x*12+g));p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
     const r=p.r0+(p.r1-p.r0)*(1-Math.exp(-o*1.25)),a=p.a*Math.min(1,o*9)*Math.pow(1-x,1.35);row(p.x,p.y,p.z,r*1.25,a,p.s,x,PUFF.round,0,0,0,0);}
    for(let i=0;i<2;i++){const S=from[i],o=i?you:darren,d=o.aim,h=o.mouth;row(h[0],h[1],h[2],.062,.80*S.on*S.jet,.2+i*.5,0,PUFF.jet,d[0],d[1],d[2],.10+.24*S.jet);}}
   fresh=true;},
  // How many there are now, for the tests.
  get many(){return n;},
  draw({set}){if(!n)return;set(paint);samplers(gl,paint,{softS:UNITS.softS});gl.bindVertexArray(vao);if(fresh){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*LONG);fresh=false;}gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.depthMask(true);gl.disable(gl.BLEND);}};}
