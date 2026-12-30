// The life-size jester bunny who stands beside the door of the bounce house: the desk's little one as a living creature in a sewn costume (scripts/room/bunny.mjs).
// Each point brings two colors, its part's own and its pattern's; the patterns are drawn here per dot, so they stay sharp however close you come.
// castle.js draws him, stands him on its soft floor and lights him from its tubes.
import {DOOR} from './shaders.js';
import {createAct} from './bunny-act.js';
import {SOFT3,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4);
// Where he stands, metres to one of the desk drawing's units, the way he faces (to whoever comes in, a little towards the door), and the room he takes up.
export const BUNNY=(turn=>({x:27,z:DOOR.z+1.7,turn,size:.06,fx:-Math.cos(turn),fz:-Math.sin(turn),r:.64,h:2.3}))(.3);
// Where he is right now: he leaves his place when he hops around (bunny-act.js).
export const BUNNYAT={x:BUNNY.x,z:BUNNY.z,r:BUNNY.r};
export const clearBunny=(x,y,z,m=.12)=>!(y<BUNNY.h+m&&Math.hypot(x-BUNNYAT.x,z-BUNNYAT.z)<.54+m);
// The shade he and his shoes leave on the floor. at: a point of the floor. bunny: his place, and the way he faces, shorter the higher he is off the floor. Gives how much light is left.
export const BUNNYSHADE=`uniform vec4 bunny;float bunnyShade(vec2 at){vec2 p=at-bunny.xy;if(dot(p,p)>1.4)return 1.;float down=length(bunny.zw);vec2 w=bunny.zw/down;p=vec2(p.x*w.y-p.y*w.x,p.x*w.x+p.y*w.y)/${f(BUNNY.size)};
 vec2 a=(vec2(abs(p.x),p.y)-vec2(3.2,1.7))/vec2(2.7,3.4);return (1.-.72*down*exp(-pow(dot(a,a),1.5)))*(1.-.42*down*exp(-dot(p,p)*.016));}`;
const FUR=9,LIFT=4.989;
// He is alive, a little: he breathes, looks about slowly, blinks, and now and then an ear or his nose twitches. All of it follows the room's clock, so it stands still when the room does.
// act: how far his arm is up, where the wave is, how low he crouches (below 0: stretched), and how his ears and hat tails trail behind. hop_: how far he leans forward, how far his legs swing back, and how far his front paws are tucked up, as a rabbit's are.
const ALIVE=`uniform vec4 act;uniform vec3 hop_;float beat_(float every,float rise,float hold,float fall){float t=fract(time/every)*every;return smoothstep(0.,rise,t)*(1.-smoothstep(hold,hold+fall,t));}
vec3 about(vec3 p,vec3 c,float yaw,float nod,float roll){p-=c;float a=cos(yaw),b=sin(yaw);p=vec3(p.x*a+p.z*b,p.y,p.z*a-p.x*b);a=cos(nod);b=sin(nod);p=vec3(p.x,p.y*a-p.z*b,p.z*a+p.y*b);a=cos(roll);b=sin(roll);return vec3(p.x*a-p.y*b,p.y*a+p.x*b,p.z)+c;}
// p: a point, or a direction when still is 0.
// at0: where the point is while he stands still; it says how much of each joint it follows.
vec3 moved(vec3 p,int move,float still,vec3 at0){float breath=sin(time*1.7);if(move==6){float s=smoothstep(17.8,15.4,at0.y),e=smoothstep(.2,2.,at0.z),t=hop_.z*(1.-act.x);
  // A short arm: it reaches a little as it goes up, and the paw opens, so the wave is seen from the hall.
  p+=still*act.x*(e*(at0-vec3(5.1,12.7,3.6))*.3*smoothstep(2.4,3.6,at0.z)+vec3(0,0,min(2.4,max(0.,at0.z-.7))*.8));
  p=about(p,vec3(6.,12.1,.7)*still,-.45*t*e,-1.5*act.x*e-.35*t*e,(-1.9+.45*act.y)*act.x*e);return about(p,vec3(3.,16.8,-.1)*still,-.35*act.x*s,-.45*t*s,1.25*act.x*s);}
 if(move==7){float s=smoothstep(17.8,15.4,at0.y);float e=smoothstep(12.8,10.4,at0.y);p=about(p,vec3(-5.9,12.1,.2)*still,.5*hop_.z*e,-1.5*hop_.z*e,0.);return about(p,vec3(-3.,16.8,-.1)*still,0.,-.45*hop_.z*s,-.12*act.x*s);}
 if(move==0){float k=smoothstep(8.,12.,p.y)*smoothstep(21.,17.,p.y)*still;return p+vec3(p.x*.012,.05,p.z*.028)*breath*k;}
 if(move==2||move==3){float e=move==2?beat_(7.3,.09,.12,.35)*.16+sin(time*.6)*.02:beat_(11.9,.08,.1,.4)*-.2+sin(time*.5+2.)*.025;p=about(p,vec3(move==2?-2.3:2.3,${f(24.2+LIFT)},-.6)*still,e*.8,abs(e)*.4-act.w*.09*max(0.,at0.y-${f(24.2+LIFT)}),e);}
 else if(move==4)p=about(p,vec3(0,${f(20.2+LIFT)},2.75)*still,0.,beat_(5.3,.07,.1,.16)*1.75,0.);
 else if(move==5)p.y+=still*.07*sin(time*17.)*beat_(6.1,.2,1.1,.3);
 if(move==1)p.y+=still*act.w*1.5*smoothstep(4.5,9.,abs(at0.x));
 return about(p,vec3(0,${f(14.4+LIFT)},-.4)*still,sin(time*.31)*.10-.03,sin(time*.47)*.025+.02+still*0.,.075+sin(time*.23)*.03-.13*act.x)+vec3(0,.05*breath*still,0);}
vec3 alive(vec3 p,int move,float still,vec3 at0){p=moved(p,move,still,at0);float leg=smoothstep(8.6,3.2,at0.y);p=about(p,vec3(0,8.6,0)*still,0.,hop_.y*leg,0.);p+=still*act.z*vec3(sign(at0.x)*.8*smoothstep(2.,5.5,at0.y)*smoothstep(9.,5.5,at0.y),-3.6*smoothstep(1.8,8.5,at0.y),2.4*smoothstep(2.,5.5,at0.y)*smoothstep(10.,5.5,at0.y));return about(p,vec3(0,3.,0)*still,0.,hop_.x*smoothstep(1.5,9.,at0.y),0.);}`;
const SHADER=(through,lamps)=>[`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=2) in vec4 way;layout(location=3) in vec4 a;layout(location=4) in vec4 b;uniform vec3 R,U,D,foot;uniform vec2 tanF,turn_;uniform float layer;out vec3 at,nor,rest,own,other,neon_;out float long_,shine_,open_,mask_;flat out int kind;${lamps}
vec3 turned(vec3 p){return vec3(p.x*turn_.y+p.z*turn_.x,p.y,-p.x*turn_.x+p.z*turn_.y);}
${ALIVE}
void main(){vec3 p=v.xyz/800.;int k=int(v.w+.5),move=k>>4;kind=k&15;rest=p;own=a.rgb;other=b.rgb;mask_=b.a;open_=a.w;shine_=n.w;long_=way.w*2.;
 // Hair stands up at its root and then lies over the way it grows.
 p+=(n.xyz*layer*.5+way.xyz*layer*layer*.95-vec3(0,layer*layer*.16,0))*long_;
 nor=turned(alive(n.xyz,move,0.,rest));at=foot+turned(alive(p,move,1.,rest)*${f(BUNNY.size)});
 // The tubes that run past under him, and the glow of the spiral door beside him.
 vec3 under=across(at.z-${f(DOOR.z)},8.)+lengthwise(at.x-18.75,2.);float low=exp(-at.y*1.5);neon_=under*(.5-.5*nor.y)*(.07+.42*low)*open_+vec3(.55,.12,.85)*max(0.,dot(nor,normalize(vec3(.35,0.,-1.))))*.2*open_;
 vec3 r=at-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,nor,rest,own,other,neon_;in float long_,shine_,open_,mask_;flat in int kind;out vec4 o;uniform float layer,wide;
${SOFT3}
// 1 where d is below zero, with a soft edge one dot wide.
float in_(float d){float w=fwidth(d)*.75+1e-4;return smoothstep(w,-w,d);}
// What metal and wet things mirror: the pink and blue floor, the dark hall with its two long tubes, and one soft lamp.
vec3 room_(vec3 r){vec3 c=mix(vec3(.05,.05,.13),vec3(.62,.12,.68),smoothstep(.1,-.5,r.y));c+=vec3(.1,.55,.75)*smoothstep(.10,.0,abs(r.y+.12+.1*r.x));c+=vec3(.75,.2,.8)*smoothstep(.07,0.,abs(r.y-.42));return c+vec3(1.)*smoothstep(.86,.95,dot(r,normalize(vec3(-.62,.62,.28))));}
void main(){${through}
 // Fur in locks: the hairs of one lock end together, and no two locks are as long.
 float strand=0.,lock=0.;if(long_>.03){lock=soft_(rest*vec3(1.9,1.2,1.9));strand=soft_(rest*wide*vec3(1.,.8,1.));if(layer>0.){float t=soft_(rest*wide*2.3+9.);if(strand*.6+t*.4<mix(.16,.70,layer)+(.5-lock)*.34*layer)discard;}}else if(layer>0.)discard;
 // X from his middle, Y down from the top, as the shapes were made.
 vec3 q=vec3(rest.x,${f(33.95+LIFT)}-rest.y,rest.z),e=normalize(eye-at),n=normalize(nor);float m=abs(q.x),k=0.,seam=0.;
 if(kind==1)k=smoothstep(.35,.75,mask_);
 else if(kind==2){k=mask_*.85;float d=max(max(m-.05,abs(q.y-16.55)-.55),4.2-q.z);seam=in_(d)*.75;}
 else if(kind==4){k=in_(-q.x);seam=smoothstep(.16,.0,m)*.4;}
 else if(kind==6){float u=atan(q.x,q.z)*1.9098,w=(q.y-20.)/3.,d=sin(3.14159*(u+w))*sin(3.14159*(u-w));k=in_(-d);seam=smoothstep(.12,.0,abs(d))*.3;}
 else if(kind==7)k=in_(.88-mask_);else if(kind==12)k=smoothstep(.55,.8,mask_);
 vec3 c=mix(own,other,k);
 if(kind==8){
  // His eyes: a big dark pupil in a deep brown iris, under a wet, clear front.
  vec3 d=vec3(m,q.y,q.z)-vec3(2.55,13.75,2.75);d=normalize(d);vec3 g=normalize(vec3(.2,.03,.97));float r=acos(clamp(dot(d,g),-1.,1.));vec3 s=d-g*dot(d,g);float a=atan(s.y,s.x),ray=soft_(vec3(a*7.,r*3.,2.))*.6+soft_(vec3(a*17.,r*5.,7.))*.4;
  c=mix(vec3(.27,.145,.11),vec3(.11,.055,.06),smoothstep(.5,.95,r))*(.55+.9*ray)*(.75+.7*smoothstep(-.5,.7,s.y));c=mix(vec3(.006,.004,.01),c,smoothstep(.56,.68,r));c=mix(c,vec3(.02,.01,.02),smoothstep(.86,1.0,r));
  vec3 w=reflect(-e,n);float fr=pow(1.-max(0.,dot(n,e)),4.);c=c*(.45+.55*open_)+room_(w)*(.06+.5*fr)+vec3(1.,.97,1.)*smoothstep(.925,.955,dot(w,normalize(vec3(-.62,.62,.28))))*.9+vec3(.35,.6,.9)*smoothstep(.93,.98,dot(w,normalize(vec3(-.55,-.25,-.75))))*.5;
  c=mix(c,gloom(away),away);o=vec4(grain(c,.03),1);return;}
 c*=1.-seam;
 if(kind==3)c*=mix(1.,.86,smoothstep(17.6,17.0,q.y))*(1.-.75*in_(m-.035));
 float facing=max(0.,dot(n,e)),rim_=pow(1.-facing,3.);
 if(long_>.03){
  // Dark between the hairs, light on their tips.
  float hair=soft_(rest*wide*vec3(1.,.8,1.)*1.7+3.);c*=mix(.66,1.10,layer)*(.80+.24*hair+.18*lock);}
 else if(shine_<.3&&kind!=11){
  // Cloth: a weave you see up close, a soft nap, and creases.
  float a=(q.x+q.z)*30.,b=q.y*30.,far_=smoothstep(1.5,.6,max(fwidth(a),fwidth(b))),weave=sin(a)*sin(b)*far_,nap=soft_(rest*vec3(3.,1.6,3.)),fine=soft_(rest*13.+5.);
  c*=1.+weave*.06+(nap-.5)*.16+(fine-.5)*.12;if(kind==12)c*=.94;}
 if(kind==7){float l=dot(c,vec3(.33));c=max(vec3(0),mix(vec3(l),c,1.55))*1.1;}
 c=pow(c,vec3(1.28))*.86+neon_*(.35+.65*c);
 // Velvet and fur catch light along their edge.
 if(long_>.03)c+=rim_*vec3(.16,.09,.22)*open_*(.3+.7*layer);else if(shine_<.3)c+=pow(1.-facing,2.)*vec3(.075,.045,.105)*open_;
 if(shine_>.3){vec3 r=reflect(-e,n);
  if(kind==5||kind==14){float metal=kind==5?.62:.3;vec3 pearl=.5+.5*cos(6.2832*(dot(n,e)*.9+rest.y*.05+rest.x*.03+vec3(.0,.33,.62)));c=mix(c*mix(vec3(1),pearl*.7+.55,.6),(room_(r)*1.1+.30)*(pearl*.55+.6)*(.4+.6*open_),metal);}
  else c+=room_(r)*(kind==9?.24:kind==3?.16:.13)*(.4+rim_)*open_;}
 c=mix(c,gloom(away),away);o=vec4(grain(c,.03),1);}`];
// through: what the doorway of the endless room hides. lamps: the floor's tubes, as colors to ask for by place. Both are castle.js's.
// enter and gate: see bunny-act.js.
export function createBunny({gl,program,through,lamps,enter,gate}){const act=createAct({home:BUNNY,enter,gate,at:BUNNYAT}),now=act.now;
 // While he only stands there, what was last sent still holds. news: which of the two has something new to hear.
 const news={body:true,shade:true},tell=(who,send)=>{const busy=act.busy();if(busy||news[who])send();news[who]=busy;};const paint=program(...SHADER(through,lamps));let vao=null,parts=null;
 return {program:paint,act,
  // For the floor: bunnyShade()'s bunny.
  shade(u){if(u.bunny)tell('shade',()=>{const k=1/(1+now.high*4);gl.uniform4f(u.bunny,BUNNYAT.x,BUNNYAT.z,-Math.cos(now.turn)*k,-Math.sin(now.turn)*k);});},
  async load({got,url}){const raw=await new Response((await got(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,t,...rest]=new Uint32Array(raw,0,11),u=new Uint8Array(raw,44);let o=0;const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return a;};
   const all=new ArrayBuffer(n*24),wide=new Uint16Array(all),bytes=new Uint8Array(all);for(let c=0;c<4;c++){const a=row(n);for(let i=0;i<n;i++)wide[i*12+c]=a[i];}for(const c of [8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]){const a=row(n);for(let i=0;i<n;i++)bytes[i*24+c]=a[i];}
   const ix=row(t),mesh=gl.createVertexArray();gl.bindVertexArray(mesh);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[4,gl.SHORT,false,0],[4,gl.BYTE,true,8],[4,gl.BYTE,true,12],[4,gl.UNSIGNED_BYTE,true,16],[4,gl.UNSIGNED_BYTE,true,20]].forEach(([c,type,whole,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,type,whole,24,from);});
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);vao=mesh;parts=rest;},
  // y: how high the soft floor is under him. tall and sheen: as in bath-cats.js.
  draw({set,eye,inView,tall=600,sheen=0,y=0}){if(!vao||!inView(BUNNYAT.x,BUNNY.h/2+now.high,BUNNYAT.z,1.4))return;set(paint);samplers(gl,paint,{softS:UNITS.softS,lampS:UNITS.lampS});gl.bindVertexArray(vao);gl.enable(gl.CULL_FACE);
   // dots: how tall he is on the screen, without what his long legs add: his fur and face are no bigger for them.
   const dots=sheen<0?0:tall*1.86/Math.max(.5,Math.hypot(eye[0]-BUNNYAT.x,eye[1]-1.2,eye[2]-BUNNYAT.z)),lod=dots<190?2:dots<520?1:0,many=dots<110?0:dots<190?2:dots<330?4:dots<650?6:FUR,[a,b,c]=parts.slice(lod*3);
   gl.uniform3f(paint.u.foot,BUNNYAT.x,y+now.high,BUNNYAT.z);tell('body',()=>{gl.uniform2f(paint.u.turn_,-Math.cos(now.turn),-Math.sin(now.turn));gl.uniform4f(paint.u.act,now.wave,now.swing,now.crouch,now.flop);gl.uniform3f(paint.u.hop_,now.lean,now.kick,now.tuck);});gl.uniform1f(paint.u.wide,Math.min(11.,Math.max(1.8,dots*.0105)));const go=(from,to)=>gl.drawElements(gl.TRIANGLES,to-from,gl.UNSIGNED_SHORT,from*2);
   // The tips first: what they cover is then not painted again underneath.
   for(let s=many;s>0;s--){gl.uniform1f(paint.u.layer,s/many);go(a,b);}gl.uniform1f(paint.u.layer,0);go(a,c);gl.disable(gl.CULL_FACE);}};}
