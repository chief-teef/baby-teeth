// Raia on the velvet flower bed: her shapes and her ink from raia.bin and raia-paint.js, and how she breathes, blinks and looks at you. She does not talk: the author has given no lines.
import {RAIA,BONES,HEAD,PALM,toHead,ofHer} from './raia-rig.js';
import {RAIASHADER,INKED} from './raia-paint.js';
import {mold} from './person.js';
import {UNITS,samplers} from './bake.js';
const UNIT=27,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// A turn of `a` about a direction.
const about=([x,y,z],a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];},mul=(a,b)=>a.map((_,i)=>{const r=(i/3|0)*3,c=i%3;return a[r]*b[c]+a[r+1]*b[c+3]+a[r+2]*b[c+6];});
const EYESAT=toHead([0,10.85,7]),PIVOT=toHead(PALM);
export function createRaia({gl,program}){const paint=program(...RAIASHADER),inked=program(...INKED),M=new Float32Array(BONES.length*12),mood=new Float32Array([0,1,0,0]);let mesh=null,clock=0,yaw=0,nod=0,ex=0,ey=0,next=2.4,shut=0;
 // A bone: turned by m about the point c, moved by d; then out of her own measures into the room.
 const put=(k,m,c,d)=>{const t=[0,1,2].map(i=>c[i]+d[i]-m[i*3]*c[0]-m[i*3+1]*c[1]-m[i*3+2]*c[2]),row=(j,i,g,o)=>{for(let n=0;n<3;n++)M[k*12+j*4+n]=g*m[i*3+n];M[k*12+j*4+3]=g*t[i]+o;};row(0,2,-1,RAIA.x);row(1,1,1,RAIA.lift);row(2,0,1,RAIA.z);};
 const SAME=[1,0,0,0,1,0,0,0,1],ZERO=[0,0,0];
 // you: where you stand ({x,z}), or null when nobody is near. calm: less movement was asked for.
 function step(dt,you,calm=false){clock+=dt;let wy=0,wn=0;
  if(you&&Math.hypot(you.x-RAIA.x,you.z-RAIA.z)<9){const p=ofHer([you.x,you.y??1.45,you.z]).map((n,i)=>n-EYESAT[i]),l=Math.hypot(...p)||1;wy=Math.asin(clamp(dot(p,HEAD.L)/l,-1,1));wn=Math.asin(clamp(dot(p,HEAD.U)/l,-1,1));if(dot(p,HEAD.F)<0)wy=wn=0;}
  const k=calm?1:1-Math.exp(-dt*2.2),q=calm?1:1-Math.exp(-dt*9);yaw+=(clamp(wy*.35,-.14,.16)-yaw)*k;nod+=(clamp(wn*.35,-.08,.12)-nod)*k;ex+=(clamp((wy-yaw)*1.5,-1,1)-ex)*q;ey+=(clamp((wn-nod)*1.3,-.8,.9)-ey)*q;
  if(clock>next){shut=1;if(clock>next+.16){next=clock+2.6+2.9*Math.abs(Math.sin(clock*7.3));}}const u=clamp((clock-next)/.16,0,1);
  const breath=calm?0:Math.sin(clock*1.5)*.5+.5;mood[0]=calm||clock<next?0:Math.sin(u*Math.PI);mood[1]=calm?0:1;mood[2]=ex;mood[3]=ey;
  put(0,SAME,ZERO,ZERO);put(1,SAME,ZERO,[0,.0032*breath,.0030*breath]);put(2,mul(about(HEAD.U,yaw),about(HEAD.L,-nod)),PIVOT,[0,.0008*breath,0]);}
 step(0,null,true);
 return {
  async load({got,url,art}){const m=await mold(gl,got,url);mesh={vao:m.vao,near:[0,m.t],far:[m.t,m.few],tiny:[m.t+m.few,m.every-m.t-m.few-m.mid]};
   const i=await createImageBitmap(await (await got(art)).blob(),{premultiplyAlpha:'none'});gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(i.width,i.height)))-3,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);},
  step,state:()=>({yaw,nod,eyes:[ex,ey],lids:mood[0]}),
  // dots: how many of the picture's dots a metre of her is.
  draw({set},dots=999){if(!mesh)return;gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);const [from,n]=dots<190?mesh.tiny:dots<330?mesh.far:mesh.near,go=p=>{set(p);if(p===paint)samplers(gl,p,{softS:UNITS.softS,faceT:UNIT});if(p.u.mood)gl.uniform4fv(p.u.mood,mood);gl.uniform4fv(p.u.bones,M);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from*4);};go(paint);gl.cullFace(gl.FRONT);go(inked);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);}
 };}
