// The DJ in the endless room: where he looks, how he moves, what he says, and how he is painted, in the same ink and airbrush as the person you walk
// around as (person.js). His shapes come from scripts/room/dj.mjs, his measures are in dj-rig.js, his lines in dj-lines.js.
import {DJ,BONES,KIND,ART,LEG,WHEELS,NECK,WAIST,SHOULDER,ELBOW,WRIST,HANDL,CUP,HINGE,HUB,SHOULDERR,ELBOWR,WRISTR,HANDR,POLER,bend,turned} from './dj-rig.js';
import {LINES} from './dj-lines.js';
import {mold} from './person.js';
import {SOFT2,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),K=Object.fromEntries(Object.entries(KIND).map(([k,n])=>[k,String(n)])),r4=n=>`vec4(${ART[n].map(f)})`;
export const DJSHADER=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec2 a;layout(location=5) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}];const float ink=0.;out vec3 at,nor,rest,back;out vec2 q,tone;flat out int kind;
vec3 un(vec3 p){return vec3(p.x*${f(Math.cos(DJ.turn))}-p.z*${f(Math.sin(DJ.turn))},p.y,p.x*${f(Math.sin(DJ.turn))}+p.z*${f(Math.cos(DJ.turn))});}
void main(){vec3 p=v*(32767./16000.);kind=int(more.x*255.+.5);q=a*(32767./4000.);rest=un(p);back=un(n.xyz);tone=vec2(more.z,more.w*1.25);
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<2;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));vec3 r=at-eye;float far=length(r);
 if(ink>0.){float fat=clamp(far*tanF.y/size.y*2.5,.0009,.02)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28);if(kind>=${K.black})fat*=.4;at+=nor*fat;r=at-eye;}
 float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}`,
`in vec3 at,nor,rest,back;in vec2 q,tone;flat in int kind;out vec4 o;uniform sampler2D faceT;
float hash(vec2 p){return texelFetch(grainS,ivec2(floor(p))&255,0).r;}
${SOFT2}
float brush(float d,float along,float wide,float seed){float s=soft_(vec2(along,seed*7.3)),w=wide*smoothstep(.38,.8,s);float aa=fwidth(d)+1e-5;return (1.-smoothstep(w-aa,w+aa,abs(d)))*step(.38,s)*min(1.,w/aa*1.5);}
// A painted piece of the picture; p runs from 0 to 1 over it. Steps are given, so no seam shows at its edge.
vec3 piece(vec4 r,vec2 p,vec2 dx,vec2 dy){vec2 s=r.zw-r.xy;return textureGrad(faceT,r.xy+clamp(p,.004,.996)*s,dx*s,dy*s).rgb;}
void main(){float far=length(at-eye),away=fogged(far);
 vec3 n=normalize(nor),e=normalize(eye-at),base=vec3(.5),glow=vec3(0),shadow=vec3(.42,.2,.44);float gloss=0.,hard=40.,line=0.,wrap=1.,sheen=0.,shade_=tone.x;vec2 tx=q/6.,dx=dFdx(tx),dy=dFdy(tx),rx=dFdx(rest.xy),ry=dFdy(rest.xy);
 if(kind==${K.face}||kind==${K.skin}){vec3 plain=vec3(.766,.445,.338);base=plain;if(kind==${K.face}){vec3 c=textureGrad(faceT,tx,dx,dy).rgb;base=mix(plain,c*c*.55+c*.45,smoothstep(-.1,.3,back.z)*smoothstep(1.578,1.602,rest.y+rest.z*.1));}
  gloss=.12;hard=20.;shadow=vec3(.55,.3,.42);sheen=.25;
  if(kind==${K.skin}){float c=floor(rest.y*9.+rest.z*4.);line=brush(fract(rest.y*9.+rest.z*4.)-.5+.3*sin(rest.x*20.+c),rest.x*11.+c*3.,.02,c+5.)*.6*step(.7,hash(vec2(c,2.)))*step(1.09,rest.y);}}
 else if(kind==${K.hair}){base=vec3(.045,.03,.05);float s=soft_(vec2(q.x*30.,q.y*9.));base+=vec3(.10,.06,.13)*smoothstep(.55,.95,s);gloss=.4;hard=14.;sheen=.35;shadow=vec3(.3,.2,.45);}
 else if(kind==${K.shirt}){float cloud=soft_(rest.xy*9.+rest.z*5.);base=mix(vec3(.07,.055,.085),vec3(.125,.10,.15),cloud);shadow=vec3(.3,.22,.45);sheen=.5;wrap=1.15;
  // Plain cloth, no painted creases: the author asked for that.
  if(q.x>2.){base*=.85;}}
 else if(kind==${K.pants}){float s=rest.x>0.?1.:-1.,t=clamp(rest.y/${f(LEG.top)},0.,1.);vec2 p=vec2(rest.x*s-mix(${f(LEG.x0)},${f(LEG.x1)},t),rest.z-mix(${f(LEG.z0)},${f(LEG.z1)},t));float g=atan(p.x,p.y),k=1./max(length(p),.05),cloud=soft_(rest.xy*8.);
  base=mix(vec3(.055,.045,.065),vec3(.10,.08,.12),cloud);shadow=vec3(.3,.22,.45);sheen=.45;wrap=1.1;float c=floor(rest.y*13.+g);line=brush(fract(rest.y*13.+g)-.5+.3*sin(g*3.+c),g*2.4+c*3.,.05,c+3.)*.9*step(.5,hash(vec2(c,5.)));
  // How the pattern moves from dot to dot: around the leg and down it.
  vec2 a1=vec2(dFdx(p.x)*p.y-dFdx(p.y)*p.x,dFdx(rest.y)),a2=vec2(dFdy(p.x)*p.y-dFdy(p.y)*p.x,dFdy(rest.y));a1.x*=k*k;a2.x*=k*k;
  float u=(g-1.08)/1.0,v=(.995-rest.y)/.97,edge=min(u,1.-u);if(edge>0.){base=piece(${r4('spots')},vec2(u,v),vec2(a1.x,-a1.y/.97),vec2(a2.x,-a2.y/.97));base*=base*.75+.35;line=max(line*.45,1.-smoothstep(.010,.022,edge));sheen=.15;}
  else if(s>0.){u=(g-.05)/.96;v=(.86-rest.y)/.755;if(u>0.&&u<1.&&v>0.&&v<1.){vec3 c=piece(${r4('text')},vec2(u,v),vec2(a1.x/.96,-a1.y/.755),vec2(a2.x/.96,-a2.y/.755));float w=smoothstep(.12,.7,c.g);base=mix(base,vec3(.93,.90,.90),w);line*=1.-w;}}}
 else if(kind==${K.shoe}){base=mix(vec3(.20,.095,.06),vec3(.29,.145,.09),soft_(q*50.));shadow=vec3(.42,.2,.34);sheen=.25;gloss=.08;hard=10.;
  float d=abs(q.y-.062+.35*(q.x-.16)*step(.1,q.x));line=max(brush(d,q.x*40.,.0035,2.),brush(abs(q.x-.165+.3*q.y),q.y*60.,.003,9.));vec2 p=(vec2(q.x,.088-q.y)-vec2(.085,0.))/vec2(.052,.044);if(abs(back.x)>.45&&min(p.x,p.y)>0.&&max(p.x,p.y)<1.){float m=piece(${r4('n')},p,dFdx(q)*20.,dFdy(q)*20.).g;base=mix(base,vec3(.62,.47,.36),m);}}
 else if(kind==${K.sole}){base=mix(vec3(.34,.21,.15),vec3(.42,.28,.2),soft_(q*40.));base*=.8+.2*smoothstep(.0,.02,abs(q.y-.024));shadow=vec3(.45,.24,.36);}
 else if(kind==${K.white}){base=vec3(.93,.80,.89);gloss=.35;hard=30.;shadow=vec3(.62,.36,.62);}
 else if(kind==${K.pink}){base=vec3(.93,.38,.74);gloss=.1;hard=12.;shadow=vec3(.55,.2,.52);sheen=.3;}
 else if(kind==${K.art}){base=textureGrad(faceT,tx,dx,dy).rgb;float red=max(0.,base.r-max(base.g,base.b)-.25);glow=base*base*(red*.9+.35*smoothstep(.55,.9,max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b))));base*=base*.7+.3;gloss=.3;hard=40.;shadow=vec3(.5,.4,.6);}
 else if(kind==${K.metal}){base=vec3(.17,.165,.185);gloss=.9;hard=22.;shadow=vec3(.4,.35,.55);}
 else if(kind==${K.white2})base=vec3(.9,.9,.92);
 else{base=vec3(.075,.07,.085)*tone.y;gloss=.45;hard=24.;shadow=vec3(.4,.34,.55);}
 // The endless room's light on a body, as in LIGHT in person.js without the other rooms.
 float face_=max(0.,dot(n,e)),s=dot(n,SUN);vec3 r=reflect(-e,n);float sun=smoothstep(-.18*wrap,.62,s)*mix(.35,1.,shade_)*wind(at.xz).y,dim=smoothstep(.12,.85,shade_);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*sun+vec3(.26,.24,.25)*face_*face_;float turn=smoothstep(-.55,.35,s);vec3 l=day*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;
 vec3 c=base*l;float rim=pow(1.-face_,3.);c+=(r.y>0.?mix(vec3(.21,.3,.31),vec3(.42,.6,.62),r.y):mix(vec3(.17,.24,.25),vec3(.35,.14,.35),min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*shade_;c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,SUN)),hard)*(.3+.7*shade_)*(sun+.2)*.8;
 if(kind==${K.shirt}||kind==${K.pants}&&base.r<.3){float lit=smoothstep(-.25,.75,s)*mix(.45,1.,sun);c*=mix(vec3(.95,.86,1.1),vec3(1.42,1.22,1.3),lit)*mix(.5,1.,dim);}
 c+=sheen*rim*vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4))*(base+.15)*shade_*1.6;c+=glow;c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.035,.085,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`];
const INKED=[DJSHADER[0].replace('const float ink=0.;','const float ink=1.;'),'in vec3 at;out vec4 o;void main(){float away=fogged(length(at-eye));o=vec4(mix(vec3(.035,.012,.04),gloom(away),away),1);}'];
const rx=a=>[1,0,0,0,Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a)],ry=a=>[Math.cos(a),0,Math.sin(a),0,1,0,-Math.sin(a),0,Math.cos(a)],mul=(a,b)=>a.map((_,i)=>[0,1,2].reduce((s,k)=>s+a[(i/3|0)*3+k]*b[k*3+i%3],0)),put=(m,p)=>[0,1,2].map(i=>m[i*3]*p[0]+m[i*3+1]*p[1]+m[i*3+2]*p[2]);
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rz=a=>[Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a),0,0,0,1],plus=(a,b,k=1)=>a.map((n,i)=>n+b[i]*k),less=(a,b)=>plus(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a)||1;return a.map(n=>n/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>a.map((n,i)=>n+(b[i]-n)*k),ease=x=>{const k=clamp(x,0,1);return k*k*(3-2*k);};
// A turn given as he is measured (facing +z), as the room sees it.
const TO=ry(DJ.turn),FROM=ry(-DJ.turn),inRoom=m=>mul(mul(TO,m),FROM);
// The turn that takes one direction and a second one beside it to another such pair.
const frame=(a,b)=>{const u=unit(a),v=unit(plus(b,u,-dot(b,u))),w=cross(u,v);return [u,v,w];},swing=(from,to)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>to[0][i]*from[0][j]+to[1][i]*from[1][j]+to[2][i]*from[2][j]));
// An arm: how it was modelled (REST), and the places its hand goes: wrist, fingers, back of the hand, where the elbow points. The left hand works the
// pads (PADS) or holds the ear cup (HOLD); the right one works its wheel (as modelled) or hangs (HANG). side: 1 left, -1 right.
const UPPER=Math.hypot(...less(ELBOW,SHOULDER)),FORE=Math.hypot(...less(WRIST,ELBOW)),HOLD={w:[.200,1.620,.150],d:unit([-.34,.49,-.80]),out:[1,.2,-.3],pole:[.6,-1,0]},PADS={w:[.315,1.052,.195],d:unit([-.10,-.22,1]),out:[0,1,.1],pole:[.75,-.4,-.7]};
const HANG={w:[-WRIST[0]-.012,WRIST[1],WRIST[2]],d:unit([-HANDL.d[0],HANDL.d[1],HANDL.d[2]]),out:[-1,0,0],pole:[-.35,-.1,-1]};
const bones=(s,e,w,d,out,side)=>{const n=unit(cross(less(e,s),less(w,e))),hand=frame(d,out);return {upper:frame(less(e,s),n),fore:frame(less(w,e),plus(n,hand[1],-side)),hand};},REST={L:bones(SHOULDER,ELBOW,WRIST,HANDL.d,HANDL.out,1),R:bones(SHOULDERR,ELBOWR,WRISTR,HANDR.d,HANDR.out,-1)};
function elbow(s,w,pole){const d=less(w,s),l=clamp(Math.hypot(...d),.17,UPPER+FORE-.001),at=plus(s,unit(d),l);return {e:bend(s,at,pole,UPPER,FORE),w:at};}
// The parts of one press, in seconds from it: he looks round, turns, lifts his hand, pulls the cup off his ear, and speaks.
const UP=1.4,DOWN=1.6,SPEAK=.90,reading=line=>clamp(1.5+line.length*.065,2.4,8);
export function createDj({gl,program}){const paint=program(...DJSHADER),inked=program(...INKED),M=new Float32Array(BONES.length*12);let mesh=null;const s={t:0,spin:0,spinB:0,up:0,rel:0,turn:0,yaw:0,pitch:0,nod:0,left:0,on:false,words:'',line:-1,head:[DJ.x,DJ.h,DJ.z]};
 function bone(i,m,joint,to){const o=put(m,joint);for(let j=0;j<3;j++){M[i*12+j*4]=m[j*3];M[i*12+j*4+1]=m[j*3+1];M[i*12+j*4+2]=m[j*3+2];M[i*12+j*4+3]=to[j]-o[j]+(j?j===2?DJ.z:0:DJ.x);}}
 // The same for a part of his body, in his own measures, with him turned round (spin, away) from his table; gives back where a point of it goes, before that turn.
 let away=[0,0,0];const whole=ry(0);
 function part(i,m,joint,to,spin=whole){bone(i,inRoom(mul(spin,m)),turned(joint),turned(plus(put(spin,to),away)));const o=put(m,joint);return p=>plus(less(put(m,p),o),to);}
 // An arm: the hand at w, its fingers along d, its back towards out, the elbow towards pole.
 function arm(side,[a,b,c],[S,E,W],s0,{w,d,out,pole}){const at=elbow(s0,w,pole),now=bones(s0,at.e,at.w,d,out,side),rest=REST[side>0?'L':'R'];part(a,swing(rest.upper,now.upper),S,s0);part(b,swing(rest.fore,now.fore),E,at.e);part(c,swing(rest.hand,now.hand),W,at.w);}
 const between=(a,b,k)=>({w:mix(a.w,b.w,k),d:mix(a.d,b.d,k),out:mix(a.out,b.out,k),pole:mix(a.pole,b.pole,k)});
 // Everything about him for this moment. calm: no beat.
 function pose(calm){const now=s.up*UP,look=ease(now/.55),lift=ease((now-.12)/.88),pull=ease((now-1.02)/.32),beat=s.t*1.72,k=calm?0:1,down=k*(.5-.5*Math.cos(beat*Math.PI*2)),side=k*Math.sin(beat*Math.PI),talk=s.words&&!calm?Math.sin(s.t*7.3)*.5+Math.sin(s.t*4.1)*.5:0;
  // He turns his whole body until his head can do the rest, and steps back from the table as he does.
  const spin=s.turn*ease((now-.06)/.94),gone=ease(Math.abs(spin)/.6),free=ease((Math.abs(spin)-.04)/1.1),busy=1-look,step=Math.sin(ease((now-.06)/.94)*Math.PI*3)**2*Math.min(1,Math.abs(s.turn))*(now<1?1:0)*k;
  whole.splice(0,9,...ry(spin));away=[0,0,-DJ.back*gone];const feet=ry(s.turn*ease((now-.14)/.94));
  // A place on the deck, or a direction there, as he meets it now; once he is well turned his hand lets go of it.
  const slip=ry(-.22*Math.tanh(spin/.22)),deck=o=>({w:put(slip,less(o.w,away)),d:put(slip,o.d),out:put(slip,o.out),pole:o.pole});
  part(13,ry(0),[0,0,0],[0,0,0],feet);const waist=plus(WAIST,[side*.012,-down*.012-step*.014,0]);part(1,ry(side*.02),WAIST,waist);
  const turn=s.yaw*.3,chest=part(2,mul(ry(turn+side*.025),rx(down*.022+.02+.03*busy)),WAIST,waist),yaw=s.yaw+side*.03*busy;
  const HEAD=mul(mul(ry(yaw),rx(s.pitch+down*.085*(1-.75*look)-s.nod*.10+talk*.022)),rz(-.07*lift+talk*.012)),neck=chest(NECK),head=part(3,HEAD,NECK,neck);s.head=turned(plus(put(whole,head([0,1.9,.02])),away)).map((n,i)=>n+[DJ.x,0,DJ.z][i]);
  // The cup swings out and back on its band, and the left hand goes with it.
  const off=mul(rz(.15*pull),rx(-.13*pull)),cup=p=>plus(put(off,less(p,HINGE)),HINGE);part(10,mul(HEAD,off),HINGE,head(HINGE));
  const held=mul(ry((turn+yaw)/2),rx(.5*s.pitch)),up=Math.sin(lift*Math.PI),tap=k*busy*.012*Math.max(0,Math.sin(beat*Math.PI*2));
  const l=between(deck({...PADS,w:plus(PADS.w,[0,tap,0])}),{w:plus(head(cup(CUP)),put(held,less(HOLD.w,CUP))),d:put(held,HOLD.d),out:put(held,HOLD.out),pole:put(ry(turn),HOLD.pole)},lift);
  arm(1,[4,8,9],[SHOULDER,ELBOW,WRIST],chest(SHOULDER),{...l,w:plus(l.w,[.06,0,.05],up),d:plus(l.d,[0,.9,0],up),out:plus(l.out,[.6,0,-.3],up)});
  // The right hand rubs its record; when he turns round it lets go and hangs.
  const rub=ry(k*.09*Math.sin(beat*Math.PI)*busy),hang=mul(ry(turn*.8+side*.03),rx(down*.03)),SR=chest(SHOULDERR),over=Math.sin(free*Math.PI);
  const r=between(deck({w:plus(put(rub,less(WRISTR,HUB)),HUB),d:put(rub,unit(HANDR.d)),out:HANDR.out,pole:POLER}),{w:plus(put(hang,less(HANG.w,SHOULDERR)),SR),d:put(hang,HANG.d),out:put(hang,HANG.out),pole:put(hang,HANG.pole)},free);
  arm(-1,[11,12,5],[SHOULDERR,ELBOWR,WRISTR],SR,{...r,w:plus(r.w,[-.04,.24,-.05],over)});
  bone(6,ry(-s.spin),WHEELS[0],WHEELS[0]);bone(7,mul(rub,ry(-s.spinB)),WHEELS[1],WHEELS[1]);bone(0,ry(0),[0,0,0],[0,0,0]);}
 // Back to his records, the shorter way round.
 function stop(){s.on=false;s.words='';if(s.up===1&&Math.abs(s.turn)>Math.PI){const all=Math.sign(s.turn)*2*Math.PI;s.turn-=all;s.rel-=all;}}
 pose(true);
 return {
  async load({got,url,art}){const m=await mold(gl,got,url);mesh={vao:m.vao,near:[0,m.t],far:[m.t,m.few],tiny:[m.t+m.few,m.every-m.t-m.few]};
   const i=await createImageBitmap(await (await got(art)).blob(),{premultiplyAlpha:'none'});gl.activeTexture(gl.TEXTURE20);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,7,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);},
  // Close enough to talk to him?
  near:you=>Math.hypot(you.x-DJ.x,you.z-DJ.z)<DJ.near,
  // One press, one line, round and round: he turns to you, lifts the cup off his ear, says it, and goes back to his records. A press while he is still turning does nothing; one while he speaks brings the next line.
  talk(){if(s.on&&!s.words)return;s.on=true;s.words='';s.nod=1;s.line=(s.line+1)%LINES.length;},
  // What he is saying right now, or nothing.
  get words(){return s.words;},
  hush:stop,
  // One step in time. He looks at his deck; at you only while he talks to you. still: no beat, and he changes at once.
  step(dt,you,still){const dx=you.x-DJ.x,dz=you.z-DJ.z,far=Math.hypot(dx,dz),k=r=>still?1:1-Math.exp(-dt*r);if(far>14){s.up=0;s.on=false;s.words='';return;}if(!still){s.t+=dt;s.spin+=dt*1.9;s.spinB+=dt*1.9*ease(s.up*3);}s.nod=still?0:Math.max(0,s.nod-dt*2.4);
   s.up=still?+s.on:clamp(s.up+(s.on?dt/UP:-dt/DOWN),0,1);if(s.on){if(!s.words){if(s.up>=SPEAK){s.words=LINES[s.line];s.left=reading(s.words);}}else if((s.left-=dt)<=0)stop();}
   // Where you are, from the way he faces his table: the shorter way round at a press, then after you without swinging back the other way.
   if(s.on){const to=angle(Math.atan2(dx,dz)-DJ.turn),rel=s.up<.05||still?to:s.rel+angle(to-s.rel);s.rel=s.up<.05||still?rel:s.rel+(rel-s.rel)*k(7);s.turn=Math.sign(s.rel)*Math.max(0,Math.abs(s.rel)-.5);}
   const at=s.on||s.up>.6,glance=Math.sin(s.t*.31)>.55?1:0,yaw=at?clamp(s.rel-s.turn*ease((s.up*UP-.06)/.94),-.95,.95):glance?.2:-.16,pitch=at?clamp(Math.atan2(1.72-1.5,far),0,.2)-.02:glance?.2:.34,r=at?7:3.6;s.yaw+=(yaw-s.yaw)*k(r);s.pitch+=(pitch-s.pitch)*k(r);pose(still);},
  get head(){return s.head;},state:()=>({up:s.up,on:s.on,yaw:s.yaw,turn:s.turn,line:s.line,head:s.head}),
  draw({set},dots=999){if(!mesh)return;gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);const [from,n]=dots<190?mesh.tiny:dots<330?mesh.far:mesh.near,go=p=>{set(p);if(p===paint)samplers(gl,p,{softS:UNITS.softS,faceT:20});gl.uniform4fv(p.u.bones,M);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from*4);};go(paint);gl.cullFace(gl.FRONT);go(inked);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);}
 };}
