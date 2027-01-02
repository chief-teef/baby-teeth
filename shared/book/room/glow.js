// The finish on every picture: how each room is developed, like film (LOOKS), and the soft light around whatever is bright.
// The colors are worked out inside grain() in shaders.js, so they cost no extra pass. Only the glow has passes of its own, all of them on
// pictures a quarter as wide or smaller; room.js leaves it out on a chip that has no time for it.
import {HALF} from './shaders.js';
import {isBelow} from './below.js';
import {isBounce} from './bounce.js';
import {END,EXIT} from './exit.js';
import {isBath} from './bath-way.js';
import {isBed} from './bed-way.js';
import {isCross} from './cross-way.js';
import {FROM} from './mermaid-way.js';
import {isStar} from './star-way.js';
import {isWash,outside,DEN} from './car-wash-way.js';
// look: depth of the darks, extra color, darker corners. tint: what the darks lean to. high: what the lights lean to. from: how bright something must be to glow. gain: how much it does.
const LOOKS={
 open:{look:[.22,.06,.34],tint:[.022,.004,.04],high:[.015,.0,.015],from:.9,gain:.13},
 neon:{look:[.3,.08,.42],tint:[.012,.0,.045],high:[.03,-.01,.03],from:.6,gain:.2},
 bath:{look:[.24,.12,.4],tint:[.012,.0,.05],high:[.02,.0,.03],from:.72,gain:.16},
 bedroom:{look:[.06,.05,.0],tint:[.0,.0,.0],high:[.0,.0,.0],from:.99,gain:0},
 crosses:{look:[.2,.08,.3],tint:[.004,.0,.010],high:[.015,.0,.015],from:.60,gain:.34},
 mermaid:{look:[.2,.12,.42],tint:[.012,.0,.045],high:[.0,.012,.02],from:.7,gain:.2},
 pool:{look:[.2,.08,.35],tint:[.0,.0,.02],high:[.01,.005,.01],from:.66,gain:.22},
 wash:{look:[.24,.10,.34],tint:[.014,.0,.02],high:[.012,.0,.014],from:.84,gain:.36},
 soap:{look:[.2,.08,.3],tint:[.03,.0,.045],high:[.03,.0,.0],from:.93,gain:.1},
 dark:{look:[.12,.05,.42],tint:[.012,.0,.02],high:[.03,.0,.03],from:.5,gain:.3},
 den:{look:[.12,.05,.42],tint:[.012,.0,.02],high:[.03,.0,.03],from:.66,gain:.24},
 hill:{look:[.25,.1,.45],tint:[.0,.006,.03],high:[.02,.0,.03],from:.55,gain:.13},
 pit:{look:[.28,.08,.42],tint:[.012,.0,.045],high:[.03,-.01,.03],from:.66,gain:.17}};
const flat=Object.fromEntries(Object.entries(LOOKS).map(([n,l])=>[n,[...l.look,...l.tint,...l.high,l.from,l.gain]])),ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t)),mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
// Which look belongs where the picture is taken. Between rooms it changes over a few steps, only from the place, so standing still never shifts it.
export function lookAt(x,z){if(isBelow(x))return flat.hill;if(isBounce(x))return flat.pit;const t=ease((Math.abs(x)-HALF+1.5)/4);if(x>0)return mix(flat.open,isBath(HALF+1,z)?flat.bath:isBed(HALF+1,z)?flat.bedroom:isCross(HALF+1,z)?flat.crosses:flat.neon,t);if(z>FROM)return mix(flat.open,isWash(-HALF-1,z)?mix(flat.wash,flat.den,ease((outside(x,z)[0]-DEN.u0)/2.6)):isStar(-HALF-1,z)?flat.pool:flat.mermaid,t);return mix(flat.open,mix(flat.soap,flat.dark,ease((z-END+.8)/(EXIT.deep+1.6))),t);}
const V='layout(location=0) in vec2 v;out vec2 uv;void main(){uv=v*.5+.5;gl_Position=vec4(v,0,1);}';
const four='vec3 four(sampler2D m,vec2 p,vec2 d){return (textureLod(m,p-d,0.).rgb+textureLod(m,p+d,0.).rgb+textureLod(m,p+vec2(d.x,-d.y),0.).rgb+textureLod(m,p+vec2(-d.x,d.y),0.).rgb)*.25;}';
const HEAD='in vec2 uv;out vec4 o;uniform sampler2D from_;uniform vec2 px;';
const PICK=[V,HEAD+'uniform vec2 gain;'+four+`
// Colors glow sooner than white, so neon does and clouds hardly.
void main(){vec3 c=four(from_,uv,px);float m=max(c.r,max(c.g,c.b)),rich=m-min(c.r,min(c.g,c.b)),k=m+rich*.12-gain.x;k=clamp(k/(1.05-gain.x),0.,1.);c=max(vec3(0),mix(vec3(dot(c,vec3(.33))),c,1.35));o=vec4(c*k*k*(3.-2.*k),1);}`];
const DOWN=[V,HEAD+four+'void main(){o=vec4(four(from_,uv,px)*.7+textureLod(from_,uv,0.).rgb*.3,1);}'];
const UP=[V,HEAD+'uniform vec2 gain;'+four+'void main(){o=vec4((four(from_,uv,px)*.6+(textureLod(from_,uv+vec2(px.x*1.5,0),0.).rgb+textureLod(from_,uv-vec2(px.x*1.5,0),0.).rgb+textureLod(from_,uv+vec2(0,px.y*1.5),0.).rgb+textureLod(from_,uv-vec2(0,px.y*1.5),0.).rgb)*.1)*gain.x,1);}'];
// A speck of noise keeps wide soft light from showing steps.
const LAY=[V,HEAD+'uniform vec2 gain;void main(){o=vec4(textureLod(from_,uv,0.).rgb*gain.x+(texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).r-.5)/255.,1);}'];
const STEPS=5,UNIT=16;
export function createGlow({gl,program,quad}){
 const pick=program(...PICK),down=program(...DOWN),up=program(...UP),lay=program(...LAY),fine=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
 let sizes=[],W=0,H=0;const copy=gl.createFramebuffer(),maps=[];
 function make(map,fb,kind,w,h){gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,map);gl.texStorage2D(gl.TEXTURE_2D,1,kind,w,h);for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,n);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);}
 let whole=null;
 function fit(w,h){if(W===w&&H===h)return;W=w;H=h;gl.deleteTexture(whole);for(const m of maps)gl.deleteTexture(m.map);whole=gl.createTexture();make(whole,copy,gl.RGBA8,w,h);sizes=Array.from({length:STEPS},(_,i)=>[Math.max(2,Math.round(w/4/2**i)),Math.max(2,Math.round(h/4/2**i))]);
  sizes.forEach(([x,y],i)=>{const m=maps[i]||={fb:gl.createFramebuffer()};m.map=gl.createTexture();make(m.map,m.fb,fine?gl.RGBA16F:gl.RGBA8,x,y);});gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 const pass=(p,map,px,py,a=0,b=0)=>{gl.useProgram(p);gl.uniform1i(p.u.from_,UNIT);gl.uniform2f(p.u.px,px,py);gl.uniform2f(p.u.gain,a,b);gl.bindTexture(gl.TEXTURE_2D,map);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},onto=i=>{gl.bindFramebuffer(gl.FRAMEBUFFER,maps[i].fb);gl.viewport(0,0,...sizes[i]);};
 // much: 0 at the desk, where the picture must match the page, to 1 once you are up.
 return {draw(w,h,look,much){if(much<=.001||!look[10])return;fit(w,h);const from=look[9],gain=look[10]*much;
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,copy);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindVertexArray(quad);onto(0);pass(pick,whole,1/w,1/h,from);
  for(let i=1;i<STEPS;i++){onto(i);pass(down,maps[i-1].map,1/sizes[i-1][0],1/sizes[i-1][1]);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=STEPS-1;i;i--){onto(i-1);pass(up,maps[i].map,1/sizes[i][0],1/sizes[i][1],.85);}
  // Laid over the picture so that light only fills what isn't bright yet, and nothing burns out.
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.blendFuncSeparate(gl.ONE_MINUS_DST_COLOR,gl.ONE,gl.ZERO,gl.ONE);pass(lay,maps[0].map,0,0,gain);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);}};}
