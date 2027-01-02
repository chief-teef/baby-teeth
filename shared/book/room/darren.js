// Darren on the torn couch: his shapes and his ink from darren.bin and darren-paint.js, moved by darren-pose.js.
import {DARREN,BONES} from './darren-rig.js';
import {DARRENSHADER,INKED} from './darren-paint.js';
import {createMotion} from './darren-pose.js';
import {mold} from './person.js';
import {UNITS,samplers} from './bake.js';
const UNIT=26;
export function createDarren({gl,program}){const paint=program(...DARRENSHADER),inked=program(...INKED),o=createMotion();let mesh=null;
 return {
  async load({got,url,art}){const m=await mold(gl,got,url);mesh={vao:m.vao,type:m.type,size:m.size,near:[0,m.t],far:[m.t,m.few],tiny:[m.t+m.few,m.every-m.t-m.few-m.mid]};
   const i=await createImageBitmap(await (await got(art)).blob(),{premultiplyAlpha:'none'});gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(i.width,i.height)))-3,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);},
  // Close enough to talk to him, sitting or standing?
  near:you=>Math.hypot(you.x-DARREN.x,you.z-DARREN.z)<DARREN.near,
  talk:o.talk,greet:o.greet,hush:o.stop,step:o.step,
  get words(){return o.words;},get head(){return o.head;},
  get bong(){return o.bong;},get lighter(){return o.lighter;},get mouth(){return o.mouth;},get aim(){return o.aim;},get exhale(){return o.exhale;},get clearing(){return o.clearing;},
  state:()=>({u:o.s.u,round:o.s.round,on:o.s.on,words:o.s.words,line:o.s.line,up:o.q.up.v,low:o.q.low.v,lungs:o.s.lungs,head:o.head}),
  draw({set},dots=999){if(!mesh)return;gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);const [from,n]=dots<190?mesh.tiny:dots<330?mesh.far:mesh.near,go=p=>{set(p);if(p===paint)samplers(gl,p,{softS:UNITS.softS,faceT:UNIT});if(p.u.mood)gl.uniform4fv(p.u.mood,o.mood);gl.uniform4fv(p.u.bones,o.M);gl.drawElements(gl.TRIANGLES,n,mesh.type,from*mesh.size);};go(paint);gl.cullFace(gl.FRONT);go(inked);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);}
 };}
