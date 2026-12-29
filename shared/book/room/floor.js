// The shine on the neon floor and on the glitter: what stands above them, drawn once more from under the floor onto a small picture (reflect in room.js
// does the same for the mirror). It is a third as wide as the screen, which costs a ninth and is soft already. The floors read it with GLOSS.
const UNIT=17,PART=3;
// sheen: how much shine there is; below zero while the small picture itself is drawn, when the floor must not be in the way.
export const GLOSS=`uniform sampler2D floorS;uniform float sheen;
// tilt: how the floor leans there, along x and z, which bends what you see in it. near_: how soft.
vec3 gloss(vec2 tilt,vec3 X,vec3 F,float soft){vec2 p=gl_FragCoord.xy/size+vec2(dot(tilt,X.xz),-dot(tilt,normalize(F.xz+1e-4))),d=vec2(size.y/size.x,1.)*.0035*soft;
 return (textureLod(floorS,p,soft).rgb*2.+textureLod(floorS,p+d,soft).rgb+textureLod(floorS,p-d,soft).rgb+textureLod(floorS,p+vec2(d.x,-d.y),soft).rgb+textureLod(floorS,p+vec2(-d.x,d.y),soft).rgb)/6.;}`;
export function createFloor({gl}){let map=null,W=0,H=0;const fb=gl.createFramebuffer(),depth=gl.createRenderbuffer();
 function fit(w,h){if(W===w&&H===h)return;W=w;H=h;gl.deleteTexture(map);map=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,4,gl.RGBA8,w,h);for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,n);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);}
 // paint draws everything above the floor, for a picture of the size it is given. back: what shows where there is nothing.
 return {size:(w,h)=>[Math.max(8,Math.round(w/PART)),Math.max(8,Math.round(h/PART))],take(w,h,back,paint){gl.activeTexture(gl.TEXTURE0+UNIT);fit(w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  // It must not be read while it is painted.
  gl.bindTexture(gl.TEXTURE_2D,null);gl.viewport(0,0,w,h);gl.clearColor(...back,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.frontFace(gl.CW);paint();gl.frontFace(gl.CCW);
  gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,map);gl.generateMipmap(gl.TEXTURE_2D);}};}
