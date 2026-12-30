// Pictures the graphics chip works out for itself: once for what never changes, or once a frame for what every dot would otherwise work out again.
// Each has a texture unit of its own (UNITS: by the name the shaders read it with; units 0 to 21 are taken in room.js and the rooms).
export const UNITS={shadeS:22,rippleS:23,softS:24,lampS:25};
// Tells a painter which units its baked pictures are on; once is enough. It has to be the painter in use.
export function samplers(gl,p,maps){if(p.told)return;p.told=true;if('softS' in maps)soften(gl);for(const n in maps)gl.uniform1i(gl.getUniformLocation(p,n),maps[n]);}
const V='out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(uv*2.-1.,0,1);}';
// What is switched on, and where the picture goes. Asking the chip makes the page wait for it, every time, so it is asked once and from then on written down as it changes.
const FLAGS=['DEPTH_TEST','BLEND','SCISSOR_TEST','CULL_FACE'],notes=new WeakMap();
function follow(gl){let now=notes.get(gl);if(now)return now;const flags=FLAGS.map(n=>gl[n]),{bindFramebuffer,viewport,enable,disable}=gl;now={onto:gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),size:[...gl.getParameter(gl.VIEWPORT)],on:new Set(flags.filter(k=>gl.isEnabled(k)))};notes.set(gl,now);
 gl.bindFramebuffer=(to,fb)=>{if(to!==gl.READ_FRAMEBUFFER)now.onto=fb;bindFramebuffer.call(gl,to,fb);};gl.viewport=(...a)=>{now.size=a;viewport.apply(gl,a);};gl.enable=k=>{if(flags.includes(k))now.on.add(k);enable.call(gl,k);};gl.disable=k=>{now.on.delete(k);disable.call(gl,k);};return now;}
// body: fills o (vec4) from uv, 0 to 1 over the picture. kind: gl.RG8, gl.RGBA16F and so on; wrap: it joins up at its edges.
export function createBake({gl,program},{unit,kind=gl.RGBA8,w,h=w,wrap=false,head='',body}){const p=program(V,`in vec2 uv;out vec4 o;${head}void main(){${body}}`),fb=gl.createFramebuffer(),map=gl.createTexture(),empty=gl.createVertexArray();let ready=false;
 function make(){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,1,kind,w,h);const edge=wrap?gl.REPEAT:gl.CLAMP_TO_EDGE;for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,edge],[gl.TEXTURE_WRAP_T,edge]])gl.texParameteri(gl.TEXTURE_2D,k,n);}
 // Paints it, and leaves everything as it was: the picture being drawn, its size, and what may be cut off it.
 return {program:p,ready:()=>ready,paint(set=()=>{}){const now=follow(gl),was=now.onto,size=now.size.slice(),flags=[...now.on];if(!ready){make();ready=true;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);gl.viewport(0,0,w,h);for(const k of flags)gl.disable(k);gl.useProgram(p);set(p.u);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);for(const k of flags)gl.enable(k);gl.bindFramebuffer(gl.FRAMEBUFFER,was);gl.viewport(...size);}};}
// Soft random hills over the grain picture, for fur, hair and cloth. The chip's own soft reading of a picture does the mixing between neighbours, so each
// takes one look (two in space) instead of four or eight. grainS itself has to stay sharp, so softS is the same picture read through a sampler of its own.
export const SOFT2=`uniform highp sampler2D softS;float soft_(vec2 p){vec2 i=floor(p),t=p-i;return textureLod(softS,(i+t*t*(3.-2.*t)+.5)/256.,0.).r;}`,
 SOFT3=`uniform highp sampler2D softS;float soft_(vec3 p){vec3 i=floor(p),t=p-i;t=t*t*(3.-2.*t);vec2 c=i.xy+t.xy+i.z*vec2(37.,91.)+.5;return mix(textureLod(softS,c/256.,0.).r,textureLod(softS,(c+vec2(37.,91.))/256.,0.).r,t.z);}`;
const soft=new WeakSet();function soften(gl){if(soft.has(gl))return;gl.activeTexture(gl.TEXTURE5);const grain=gl.getParameter(gl.TEXTURE_BINDING_2D);if(!grain)return;soft.add(gl);const s=gl.createSampler();for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.samplerParameteri(s,k,n);
 gl.activeTexture(gl.TEXTURE0+UNITS.softS);gl.bindTexture(gl.TEXTURE_2D,grain);gl.bindSampler(UNITS.softS,s);}
