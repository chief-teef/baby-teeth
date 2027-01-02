// Raia on the velvet flower bed: her shapes and her ink from raia.bin and raia-paint.js, and how she breathes, blinks and scrolls on her phone, looking up once when somebody comes near. She does not talk: the author has given no lines.
import {RAIA,BONES,HEAD,PALM,PHONE,toHead,ofHer} from './raia-rig.js';
import {arm,about,mul,SAME,STILL} from './raia-arm.js';
import {RAIASHADER,STRANDED,INKED} from './raia-paint.js';
import {mold} from './person.js';
import {UNITS,samplers} from './bake.js';
const UNIT=30,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const EYESAT=toHead([0,10.85,7]),PIVOT=toHead(PALM),LOOK=(()=>{const d=PHONE.c.map((n,i)=>n-EYESAT[i]),l=Math.hypot(...d);return [Math.asin(dot(d,HEAD.L)/l),Math.asin(dot(d,HEAD.U)/l)];})(),soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function createRaia({gl,program}){const paint=program(...RAIASHADER),strands=program(...STRANDED),inked=program(...INKED),M=new Float32Array(BONES.length*12),mood=new Float32Array([0,1,0,0]);let held={},mesh=null,art_=null,clock=0,yaw=0,nod=0,ex=0,ey=0,next=2.4,near=false,glance=0,flick=1.2,from=0,feed=0;const screen=new Float32Array([0,1]);
 // A bone: turned by m about the point c, moved by d; then out of her own measures into the room.
 const put=(k,m,c,d)=>{const t=[0,1,2].map(i=>c[i]+d[i]-m[i*3]*c[0]-m[i*3+1]*c[1]-m[i*3+2]*c[2]),row=(j,i,g,o)=>{for(let n=0;n<3;n++)M[k*12+j*4+n]=g*m[i*3+n];M[k*12+j*4+3]=g*t[i]+o;};row(0,2,-1,RAIA.x);row(1,1,1,RAIA.lift);row(2,0,1,RAIA.z);};
 const ZERO=[0,0,0],bone=(name,{m,t})=>put(BONES.indexOf(name),m,ZERO,t);
 // you: where you stand ({x,z}), or null when nobody is near. calm: less movement was asked for.
 function step(dt,you,calm=false){clock+=dt;let wy=0,wn=0;
  const close=!!you&&Math.hypot(you.x-RAIA.x,you.z-RAIA.z)<3.6;if(close&&!near)glance=clock+2.4;near=close;const up=!calm&&clock<glance;
  if(up){const p=ofHer([you.x,you.y??1.45,you.z]).map((n,i)=>n-EYESAT[i]),l=Math.hypot(...p)||1;wy=Math.asin(clamp(dot(p,HEAD.L)/l,-1,1));wn=Math.asin(clamp(dot(p,HEAD.U)/l,-1,1));if(dot(p,HEAD.F)<0)wy=wn=0;}else{wy=LOOK[0];wn=LOOK[1];}
  const k=calm?1:1-Math.exp(-dt*2.2),q=calm?1:1-Math.exp(-dt*9);yaw+=((up?clamp(wy*.35,-.14,.16):0)-yaw)*k;nod+=((up?clamp(wn*.35,-.08,.14):0)-nod)*k;ex+=(clamp((wy-yaw)*1.5,-1,1)-ex)*q;ey+=(clamp((wn-nod)*1.3,-1,.9)-ey)*q;
  if(clock>next+.16)next=clock+2.6+2.9*Math.abs(Math.sin(clock*7.3));
  // The thumb pushes the pictures up, lifts, comes back; they run on a little. She stops while she looks up.
  if(!calm&&!up&&clock>flick+1.1){from=feed;flick=clock+.5+1.9*Math.abs(Math.sin(clock*3.7));}const t=clock-flick,push=calm?0:soft(t/.22)*(1-soft((t-.34)/.5)),lift=calm?0:soft((t-.24)/.12)*(1-soft((t-.66)/.25));if(!calm&&t>0)feed=from+(1-Math.exp(-t*4.5));screen[0]=feed%64;
  const u=clamp((clock-next)/.16,0,1);
  const breath=calm?0:Math.sin(clock*1.5)*.5+.5;mood[0]=calm||clock<next?0:Math.sin(u*Math.PI);mood[1]=calm?0:1;mood[2]=ex;mood[3]=ey;
  put(0,SAME,ZERO,ZERO);put(1,SAME,ZERO,[0,.0032*breath,.0030*breath]);put(2,mul(about(HEAD.U,yaw),about(HEAD.L,-nod)),PIVOT,[0,.0008*breath,0]);const a=arm({thumb:mul(about(PHONE.n,-.34*push),about(PHONE.y,.16*lift)),...held,shoulder:[0,.0032*breath,.0030*breath]});for(const k in a.bones)bone(k,a.bones[k]);bone('phone',held.phone||STILL);bone('pen',held.pen||STILL);}
 step(0,null,true);
 return {
  async load({got,url,art}){const m=await mold(gl,got,url),h=m.head,list=(from,n,parts)=>[from,parts.at(-1)[1],n-parts.at(-1)[1]],tiny=m.every-m.t-m.few-m.mid;
   // Each list: where it starts, how many points of solid shapes, then how many of the strips (the last part).
   mesh={vao:m.vao,near:list(0,m.t,h.parts),far:list(m.t,m.few,h.far.parts),tiny:list(m.t+m.few,tiny,h.tiny.parts)};
   const i=await createImageBitmap(await (await got(art)).blob(),{premultiplyAlpha:'none'});gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,art_=gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(i.width,i.height)))-3,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);},
   // Holds her arm in one pose (what arm() in raia-arm.js takes), for looking at it.
  pose(p){held=p||{};},
  step,state:()=>({yaw,nod,eyes:[ex,ey],lids:mood[0]}),
  // dots: how many of the picture's dots a metre of her is.
  draw({set},dots=999){if(!mesh||!art_)return;/* the fairy statue and the frames take turns with her on this unit */gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,art_);gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);const [from,n,strips]=dots<190?mesh.tiny:dots<330?mesh.far:mesh.near,go=(p,a=from,b=n)=>{set(p);if(p!==inked)samplers(gl,p,{softS:UNITS.softS,faceT:UNIT});if(p.u.mood)gl.uniform4fv(p.u.mood,mood);gl.uniform4fv(p.u.bones,M);if(p.u.feed)gl.uniform2fv(p.u.feed,screen);gl.drawElements(gl.TRIANGLES,b,gl.UNSIGNED_INT,a*4);};go(paint);gl.cullFace(gl.FRONT);go(inked);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);go(strands,from+n,strips);}
 };}
