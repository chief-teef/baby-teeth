// What Raia breathes out after a hit of her weed pen: a small copy of the couch's round puffs (smoke.js), and no draw at all while there are none.
import {RAIA} from './raia-rig.js';
import {HALF} from './shaders.js';
import {SOFT2,UNITS,samplers} from './bake.js';
import {BILLOW,INK} from './smoke.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),MOST=14,LONG=8;
const VAPOR=[`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;uniform vec3 R,U,D;uniform vec2 tanF;out vec2 q;out vec3 at;flat out vec4 how;flat out vec3 lamp;
void main(){q=v;how=b;float far=length(eye-a.xyz);lamp=vec3(dot(SUN,R),dot(SUN,U),-dot(SUN,D));at=a.xyz+(R*v.x+U*v.y)*a.w;how.x*=smoothstep(a.w*.35+.10,a.w*1.15+.34,far);
 vec3 r=at-eye;float z=dot(r,D);gl_Position=how.x<.004?vec4(2.,2.,2.,1.):vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec2 q;in vec3 at;flat in vec4 how;flat in vec3 lamp;out vec4 o;
${SOFT2}
void main(){float a=0.,k=.7,away=fogged(length(at-eye)),line=0.;${BILLOW}
 a*=how.x;
 // It thins out where it meets the cushion (cushion() in raia-rig.js) or the wall, instead of being cut.
 float l=min(1.,length(vec2(at.z-${f(RAIA.z)},${f(RAIA.x)}-at.x)/vec2(1.14,.90)));a*=smoothstep(0.,.10,min(at.y-.25-.185*pow(1.-pow(l,3.2),.55),${f(HALF)}-at.x));
 if(a<.004)discard;
${INK}}`];
export function createRaiaSmoke({gl,program}){const paint=program(...VAPOR),data=new Float32Array(MOST*LONG),vao=gl.createVertexArray(),buf=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,LONG*4,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);
 let puffs=[],due=0,t=0,n=0,fresh=false;const A=(a,b)=>a+(b-a)*Math.random();
 return {
  // breath: where her mouth is, which way it blows and how hard (raia.js). still: less movement was asked for, so none.
  step(dt,{mouth,aim,much},still){dt=Math.min(dt,.05);t+=dt;if(still)puffs=[];else if(much>.03){due+=dt*(4.2+3*much);while(due>=1){due--;const go=A(.70,1.10)*(.45+.55*much),v=i=>aim[i]*go+A(-.035,.035);if(puffs.length>=MOST)puffs.shift();puffs.push({p:mouth.map((m,i)=>m+aim[i]*.012),v:[v(0),v(1),v(2)],age:0,life:A(3.6,4.6),r:A(.12,.165),a:.46*Math.sqrt(much),s:Math.random()});}}else due=.9;
   puffs=puffs.filter(p=>(p.age+=dt)<p.life);n=0;
   // Fast out of her mouth, soon slowed by the air, then it rises and turns over. The oldest are drawn first, so none jumps in front of another.
   for(const {p,v,age,life,r,a,s} of puffs){const slow=Math.exp(-dt*2.5),w=.11*Math.min(1,age*.8),g=s*40;v[0]=v[0]*slow+dt*w*(Math.sin(p[1]*9+g+t*.7)+.5*Math.sin(p[2]*13+g));v[1]=v[1]*slow+dt*(.06+.13*Math.min(1,age));v[2]=v[2]*slow+dt*w*Math.cos(p[1]*8+g*.7+t*.6);for(let i=0;i<3;i++)p[i]+=v[i]*dt;
    data.set([...p,(.014+(r-.014)*(1-Math.exp(-age*1.5)))*1.25,a*Math.min(1,age*12)*Math.pow(1-age/life,1.35),s,age/life,0],n++*LONG);}
   fresh=true;},
  get many(){return n;},
  draw({set}){if(!n)return;set(paint);samplers(gl,paint,{softS:UNITS.softS});gl.bindVertexArray(vao);if(fresh){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*LONG);fresh=false;}gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.depthMask(true);gl.disable(gl.BLEND);}};}
