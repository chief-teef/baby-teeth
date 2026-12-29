// The stool at the desk: turned legs in the desk's own wood and a pink buttoned cushion, tucked a little under the front edge.
// Its place and size are STOOL in shaders.js, which also throws its shadow (perched) and keeps the grass low around it.
import {STOOL} from './shaders.js';
const TAU=Math.PI*2,TILE=2048*1.7/3900,smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const PROGRAM=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,side,q;out float far;
void main(){at=v;at.xz+=stoolAt();side=n;q=a;vec3 r=at-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,side,q;in float far;out vec4 o;uniform sampler2D woodT;
void main(){bool wood=q.z<.5;vec3 n=normalize(side),e=normalize(eye-at),c=wood?texture(woodT,q.xy).rgb:q.z<1.5?vec3(.9,.56,.7):vec3(.97,.75,.84);
 // The same light as the desk, and dark right under the seat. Velvet is brightest where you see it edge on.
 float sun=max(0.,dot(n,SUN))*past(at),hid=wood?.45*smoothstep(${(STOOL.h-.2).toFixed(3)},${(STOOL.h-.07).toFixed(3)},at.y):q.x;
 vec3 l=vec3(.5,.55,.6)*(.75+.25*n.y)*mix(.6,1.,smoothstep(.1,.6,at.y))*(1.-hid)+vec3(1.02,.92,.78)*sun+vec3(.42,.17,.42)*max(0.,.6-n.y)*(1.-smoothstep(.2,1.,at.y));
 float edge=1.-abs(dot(n,e));c*=l*(wood?1.5:1.05);if(!wood)c+=vec3(.3,.2,.27)*edge*edge*edge*(.35+sun);else c+=vec3(.2,.21,.18)*pow(max(0.,dot(reflect(-e,n),SUN)),9.)*past(at);
 float f=fogged(far);o=vec4(grain(mix(grade(c),gloom(f),f),.045),1);}`];
export function createStool({gl,program,fill}){
const p=program(...PROGRAM),out=[];
// A curved sheet: f(i,j) with both from 0 to 1 gives a point; look(i,j) gives the wood's place in its picture, or how deep in a fold it lies, and the kind.
function sheet(f,across,down,look){const h=1e-3,corner=(i,j)=>{const at=f(i,j),k=Math.min(1-h,Math.max(h,j)),a=f(i-h,k),b=f(i+h,k),c=f(i,k-h),d=f(i,k+h),x=b.map((n,m)=>n-a[m]),y=d.map((n,m)=>n-c[m]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1;return [...at,...n.map(v=>v/l),...look(i,j,at)];};
 for(let i=0;i<across;i++)for(let j=0;j<down;j++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>corner(a/across,b/down));for(const k of [0,1,2,0,2,3])out.push(...c[k]);}}
const {r:W,h:H}=STOOL,around=(r,y,a)=>[Math.cos(a)*r,y,Math.sin(a)*r];
const ring=(r,y,thick,kind)=>sheet((i,j)=>around(r+thick*Math.cos(j*TAU),y+thick*Math.sin(j*TAU),i*TAU),64,10,(i,j)=>kind?[0,0,kind]:[i*r*TAU/TILE,j*thick*TAU/TILE*2,0]);
// The cushion: a flat round pillow, pulled down by its button, with eight soft folds running out from it.
const MID=H-.034,fold=(r,a)=>{const d=Math.abs(((a/TAU*8)%1+1)%1-.5)*2,wide=(1-d)*r*TAU/16;return Math.exp(-((wide/.007)**2))*smooth(.012,.05,r)*(1-smooth(W*.6,W*.97,r));},pit=r=>Math.exp(-((r/.034)**2));
const pillow=(i,j)=>{const t=(j-.5)*Math.PI,C=Math.abs(Math.cos(t))**.5,S=Math.abs(Math.sin(t))**.75,r=W*C,a=i*TAU,up=t<0;return around(r,MID+(up?.027*S+.013*(1-(r/W)**2)-.02*pit(r)-.0075*fold(r,a):-.024*S),a);};
sheet(pillow,128,36,(i,j,at)=>{const r=Math.hypot(at[0],at[2]);return [j<.5?Math.min(.6,.45*pit(r)+.4*fold(r,i*TAU)):.5,0,1];});
ring(W+.001,MID-.001,.0045,2);
sheet((i,j)=>{const t=j*Math.PI/2;return around(.0135*Math.sin(t)+1e-5,H-.012+.008*Math.cos(t),i*TAU);},20,6,()=>[0,0,2]);
// The round board under it.
const B=W-.012,y1=MID-.02,y0=y1-.026;sheet((i,j)=>{const t=j*Math.PI-Math.PI/2;return around(B-.012+.012*Math.cos(t),(y0+y1)/2-(y1-y0)/2*Math.sin(t),i*TAU);},64,8,(i,j,at)=>[i*B*TAU/TILE,.1+(H-at[1])/TILE*2,0]);
sheet((i,j)=>around((1-j)*(B-.012)+1e-5,y0,i*TAU),48,1,(i,j,at)=>[at[0]/TILE,.3+at[2]/TILE*2,0]);
// Four turned legs, leaning out, and a hoop that holds them together.
const thick=y=>.0135+.0035*smooth(0,.25,y)+.006*Math.exp(-(((y-.33)/.018)**2))-.004*Math.exp(-(((y-.365)/.012)**2))-.004*Math.exp(-(((y-.295)/.012)**2)),lean=y=>W-.012-(.05*y/y0);
for(let k=0;k<4;k++){const a=(k+.5)*TAU/4+.22;sheet((i,j)=>{const y=y0*(1-j),r=thick(y),m=around(lean(y),y,a);return [m[0]+Math.cos(i*TAU)*r,y,m[2]+Math.sin(i*TAU)*r];},18,44,(i,j)=>[j*y0/TILE+k*.21,i*.09/TILE*2+k*.13,0]);}
ring(lean(.235),.235,.0085,0);
const vao=gl.createVertexArray(),n=out.length/9;gl.bindVertexArray(vao);fill(out);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}gl.bindVertexArray(null);
return {draw(set){set(p);gl.uniform1i(p.u.woodT,4);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,n);}};}
