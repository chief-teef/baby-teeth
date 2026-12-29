// The tall mirror on the wall you face when you get up. The reflection is the room itself, drawn once more from behind the glass
// (reflect() in room.js); this file has the glass and its puffy silver frame. MIRROR in shaders.js is its place and size.
import {MIRROR} from './shaders.js';
const f=n=>n.toFixed(4),{x:X,half:W,low:LOW,arch:ARCH}=MIRROR,TAU=Math.PI*2,BACK=.012;
const FRAME=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,side;out float far;void main(){at=v;side=n;vec3 r=v-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,side;in float far;out vec4 o;
// Polished silver: it shows the room, roughly. Clouds above, the pink lawn below, a dark line where they meet, and the lamp.
void main(){vec3 n=normalize(side),e=normalize(eye-at),r=reflect(-e,n);float h=r.y+.12*sin(r.x*5.+at.y*3.);
 vec3 c=mix(vec3(.42,.2,.44),vec3(.8,.6,.84),smoothstep(-1.,-.15,h));c=mix(c,vec3(.27,.27,.4),smoothstep(-.18,-.04,h));c=mix(c,vec3(.72,.85,.88),smoothstep(-.02,.22,h));c=mix(c,vec3(.95,.97,1.),smoothstep(.3,.85,h));
 c*=.72+.28*smoothstep(-.4,.6,n.z);c+=vec3(1.,.95,.85)*(pow(max(0.,dot(r,normalize(vec3(-.6,.7,.55)))),40.)*.9);c*=mix(vec3(.3,.12,.3),vec3(1),smoothstep(.12,.6,at.y));
 float d=fogged(far);o=vec4(grain(mix(c,gloom(d),d),.03),1);}`];
// Glass: clear, a breath of cool silver, and a cut edge that catches the light.
const GLASS=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;out float edge,far;void main(){at=v;edge=n.x;vec3 r=v-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at;in float edge,far;out vec4 o;void main(){float s=at.x*.8+at.y-eye.x*.35-eye.y*.2,cut=smoothstep(.028,.02,edge),line=smoothstep(.007,.0,abs(edge-.024)),streak=smoothstep(.0,.05,sin(s*2.6)-.86)*.05;
 float a=.05+cut*.13+line*.22+streak,d=fogged(far);vec3 c=mix(vec3(.7,.82,.86),vec3(1),clamp(line+cut*.4,0.,1.));o=vec4(mix(c,gloom(d),d)*a,a);}`];
export function createMirror({gl,program,fill}){
const frame=program(...FRAME),glass=program(...GLASS);
// Once around the glass, k from 0 to 1: up the left, over the arch, down the right and back along the bottom. Gives the point and which way is out.
const C=.1,tall=ARCH-LOW-C,flat=(W-C)*2,parts=[[tall,t=>[-W,LOW+C+tall*t,-1,0]],[Math.PI*W,t=>{const a=Math.PI*(1-t);return [Math.cos(a)*W,ARCH+Math.sin(a)*W,Math.cos(a),Math.sin(a)];}],[tall,t=>[W,ARCH-tall*t,1,0]],
 [C*TAU/4,t=>{const a=-t*TAU/4;return [W-C+Math.cos(a)*C,LOW+C+Math.sin(a)*C,Math.cos(a),Math.sin(a)];}],[flat,t=>[W-C-flat*t,LOW,0,-1]],[C*TAU/4,t=>{const a=-TAU/4-t*TAU/4;return [-W+C+Math.cos(a)*C,LOW+C+Math.sin(a)*C,Math.cos(a),Math.sin(a)];}]],whole=parts.reduce((n,p)=>n+p[0],0);
const round=k=>{let d=(k%1+1)%1*whole;for(const [l,g] of parts){if(d<=l)return g(d/l);d-=l;}return parts[0][1](0);};
const make=out=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);fill(out);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}gl.bindVertexArray(null);return {vao,n:out.length/6};};
// The frame is a row of soft puffs, like the clouds, with a thin smooth ring inside it.
const metal=[],PUFFS=34,puff=k=>Math.abs(Math.sin(k*PUFFS*Math.PI))**.6;
function tube(point,across,down){const h=1e-4,corner=(i,j)=>{const p=point(i,j),a=point(i-h,j),b=point(i+h,j),c=point(i,j-h*20),d=point(i,j+h*20),x=b.map((n,m)=>n-a[m]),y=d.map((n,m)=>n-c[m]);let n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...n)||1;return [...p,...n.map(v=>v/l)];};
 const grid=[];for(let i=0;i<=across;i++)for(let j=0;j<=down;j++)grid.push(corner(i/across,j/down));for(let i=0;i<across;i++)for(let j=0;j<down;j++){const g=(a,b)=>grid[(i+a)*(down+1)+j+b],c=[g(0,0),g(1,0),g(1,1),g(0,1)];for(const k of [0,1,2,0,2,3])metal.push(...c[k]);}}
// j goes from the inner edge over the front to the outer edge, so the front is what the normals point away from.
tube((i,j)=>{const [x,y,a,b]=round(i),s=puff(i),t=j*Math.PI,wide=.05+.034*s,mid=.012+wide/2,o=mid-Math.cos(t)*wide/2;return [X+x+a*o,y+b*o,Math.sin(t)*(.034+.026*s)];},PUFFS*12,12);
tube((i,j)=>{const [x,y,a,b]=round(i),t=j*Math.PI,o=.004-Math.cos(t)*.012;return [X+x+a*o,y+b*o,BACK-.004+Math.sin(t)*.022];},200,8);
const pane=[],N=160,cut=.06,ring=[];for(let k=0;k<=N;k++){const [x,y,a,b]=round(k/N);ring.push([[X+x,y,BACK,0,0,0],[X+x-a*cut,y-b*cut,BACK,cut,0,0]]);}
for(let k=0;k<N;k++){const [a,b]=ring[k],[c,d]=ring[k+1];pane.push(...a,...c,...d,...a,...d,...b,X,(LOW+ARCH)/2,BACK,1,0,0,...b,...d);}
const F=make(metal),G=make(pane);
return {
 frame(set){set(frame);gl.bindVertexArray(F.vao);gl.drawArrays(gl.TRIANGLES,0,F.n);},
 // Over the reflection. It also marks the place, so the wall behind is not painted there.
 glass(set){set(glass);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(G.vao);gl.drawArrays(gl.TRIANGLES,0,G.n);gl.disable(gl.BLEND);}};}
