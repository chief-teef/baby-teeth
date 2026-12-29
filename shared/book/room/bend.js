// What bubbles need to bend the view: a copy of the picture so far, on texture unit 18. bubble.js decides when a new copy is due.
// It is copied, never drawn into, so it may stay bound.
const UNIT=18;
export const BENT=`uniform sampler2D bentS;uniform float bend;
// q: the place on the bubble; dot_: how much of its radius one point of the picture is; stir: how the film sets it swimming. The middle is a magnifying glass,
// towards the rim the view turns over, as in a glass ball, and its colors part a little.
vec3 bent(vec2 q,float r,float dot_,vec2 stir){vec2 p=gl_FragCoord.xy/size,d=(q*(.42+.95*r*r)+stir)/(dot_*size);return vec3(textureLod(bentS,p-d*.94,0.).r,textureLod(bentS,p-d,0.).g,textureLod(bentS,p-d*1.06,0.).b);}`;
export function createBend({gl}){let map=null,W=0,H=0;const fb=gl.createFramebuffer();
 return {take(w,h){gl.activeTexture(gl.TEXTURE0+UNIT);if(W!==w||H!==h){W=w;H=h;gl.deleteTexture(map);map=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,n);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}};}
