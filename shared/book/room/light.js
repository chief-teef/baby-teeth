// The shade that is worked out once instead of every frame: the lawn's looks, the wind, and the toys' shadows on the desk.
import {SUN,SLOPE} from './shaders.js';
// Soft random hills that join up at the edges: n across, seen at x and y from 0 to 1.
function hills(n,seed){const g=new Float32Array(n*n);for(let i=0;i<g.length;i++){const s=Math.sin(i*127.1+seed*311.7)*43758.5453;g[i]=s-Math.floor(s);}
 return (x,y)=>{x=(x-Math.floor(x))*n;y=(y-Math.floor(y))*n;const i=x|0,j=y|0,s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),I=(i+1)%n,J=(j+1)%n,a=g[j*n+i],b=g[J*n+i];return a+(g[j*n+I]-a)*u+(b+(g[J*n+I]-b)*u-a-(g[j*n+I]-a)*u)*v;};}
function picture(gl,unit,n,at){const d=new Uint8Array(n*n*4);for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++){const c=at((i+.5)/n,(j+.5)/n);for(let k=0;k<4;k++)d[o++]=Math.max(0,Math.min(255,c[k]*255+.5));}
 gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);}
// lawnS, 32 m square: color patches, height, light on the clumps, wild clumps. windS, 128 m square: gusts, drifting shade.
export function lawnPictures(gl){const a=hills(16,1),b=hills(40,2),c=hills(29,3),d=hills(54,4),e=hills(30,5),s=hills(46,6),s2=hills(100,7),tall=(x,y)=>c(x,y)*.6+d(x,y)*.4,run=Math.hypot(SUN[0],SUN[2]),X=SUN[0]/run*.4/32,Y=SUN[2]/run*.4/32;
 // A clump is bright on the side that faces the light and dark behind its neighbor.
 picture(gl,6,256,(x,y)=>{const h=tall(x,y);return [a(x,y)*.6+b(x,y)*.4,h,.5+(h-tall(x+X,y+Y))*.95-Math.max(0,tall(x+X*2,y+Y*2)-h)*.35,d(x,y)];});
 picture(gl,7,256,(x,y)=>[e(x,y),s(x,y)*.72+s2(x,y)*.28,0,1]);}
// cast draws everything that throws a shadow. Sixteen rays from a soft lamp, then sixteen from all over the sky, added up in a small picture.
export function deskShade(gl,program){const W=512,H=320,map=gl.createTexture(),depth=gl.createRenderbuffer(),fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,W,H);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);gl.bindFramebuffer(gl.FRAMEBUFFER,null);let last='';
 return (key,half,cast)=>{if(key===last)return;last=key;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(program.u.deskHalf,...half);
  // Each spot counts once for each ray, however many surfaces lie over it.
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(let i=0;i<32;i++){const sky=i>15,k=i%16,r=Math.sqrt((k+.5)/16),a=k*2.39996;gl.colorMask(!sky,sky,false,false);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform2f(program.u.slope,...(sky?[Math.cos(a)*r*1.5,Math.sin(a)*r*1.5]:[SLOPE[0]+Math.cos(a)*r*.2,SLOPE[1]+Math.sin(a)*r*.2]));cast(program);}
  gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.depthFunc(gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);};}
