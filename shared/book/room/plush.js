// The velvet flower bed on the DJ's wall. One mesh, one program. scripts/room/plush.mjs models it (plush.bin: shape, shade, lamp, folds); its place and its colors are in plush-rig.js.
import {VIEW} from './frames.js';
import {unpacked} from './mermaid-pool.js';
import {SOFT2,UNITS,samplers} from './bake.js';
import {PLUSH,DYES,DYE} from './plush-rig.js';
import {RESTS} from './raia-rig.js';
const f=n=>n.toFixed(5),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const VELVET=[`layout(location=0) in vec4 v;layout(location=1) in vec3 m;layout(location=2) in vec4 k;${VIEW}out vec3 at,n,own,much;flat out float kind;void main(){own=v.xyz*${f(32767/12000)};n=vec3(-m.z,m.y,m.x);much=k.xyz;kind=floor(k.w*255.+.5);at=vec3(${f(PLUSH.x)}-own.z,own.y,${f(PLUSH.z)}+own.x);gl_Position=seen(at);}`,
`in vec3 at,n,own,much;flat in float kind;uniform vec3 dye[5];out vec4 o;
${SOFT2}
// Raia lies along this line (RESTS in raia-rig.js, seen from above): how far off it is, and where its nearest point is.
void rest(vec2 p,vec2 a,vec2 b,inout vec3 r){vec2 d=b-a;d=p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.);float l=length(d);if(l<r.z)r=vec3(d,l);}
void main(){vec3 e=eye-at;float far=length(e),d=fogged(far);e/=far;vec3 m=normalize(n);if(dot(m,e)<0.)m=-m;
 // Hands and bodies have brushed the pile this way and that: whole patches lean towards you or away, with streaks in them.
 vec2 q=vec2(own.x+own.y*.7,own.z-own.y*.6)+kind*1.7;float a=soft_(q*3.3),b=soft_(q*vec2(8.,11.)+a*3.),brushed=smoothstep(.34,.66,a*.68+b*.32)*2.-1.,near=smoothstep(3.2,.8,far),hair=near>0.?(soft_(q*vec2(260.,120.)+b*9.)*.6+soft_(q*vec2(90.,55.)+a*12.)*.4-.5)*near:0.;
 vec3 nap=normalize(m+vec3(-brushed*.16,brushed*.10,(b-.5)*.30)+hair*.30);
 float open=much.x,lamp=much.y,fold=much.z;
 // Under her the cushion gives a little: it slopes down to her, and is dark where she rests on it.
 if(own.y<.56&&own.y>.25&&abs(own.x)<.92&&abs(own.z-.06)<.32){vec3 r=vec3(0.,0.,1.);vec2 p=own.xz;${RESTS.slice(1).map((b,i)=>`rest(p,vec2(${RESTS[i].map(f)}),vec2(${b.map(f)}),r);`).join('')}
  float up=smoothstep(.35,.75,m.y);float under=up*(1.-smoothstep(.05,.21,r.z));vec2 g=r.xy/max(r.z,.01)*up*.42*smoothstep(.02,.09,r.z)*(1.-smoothstep(.10,.22,r.z));nap=normalize(nap+vec3(g.y,0.,-g.x));open*=1.-.62*under;lamp*=1.-.70*under;}
 float face=clamp(dot(nap,e),0.,1.);
 // Light goes deep into the pile, so it wraps round every swelling; the folds stay dark and full of color.
 float s=dot(nap,SUN),k=.15+open*(.27+.13*nap.y)+lamp*(.38*smoothstep(-.35,1.,s))*wind(at.xz).y+(fold-.44)*.70+brushed*.055;k*=mix(.42,1.,open);k=clamp(k+hair*.20,0.,1.)*3.;
 vec3 c=k<1.?mix(dye[0],dye[1],k):k<2.?mix(dye[1],dye[2],k-1.):mix(dye[2],dye[3],k-2.);
 // Velvet's own look: dark where you look straight into the pile, pale where you see its tips from the side.
 float tips=pow(1.-face,1.9);c*=1.-.16*face*face;c=mix(c,dye[4],clamp(tips*(.80+brushed*.35)+(.5+.5*brushed)*(.42+hair*.9)*smoothstep(.15,.95,s)*(.35+.65*m.y)+lamp*(.42+.26*brushed+hair*.5)*smoothstep(.25,.95,m.y)*smoothstep(.45,.9,open),0.,.9)*mix(.12,1.,open)*mix(.55,1.,lamp));
 // The lawn's purple comes back up from below.
 c=mix(c,c*vec3(.80,.58,.84),smoothstep(.30,-.02,at.y)*.55*(1.-.5*m.y));
 c=grade(c)+spill(at)*.35*open;o=vec4(grain(mix(c,gloom(d),d),.03),1);}`];
export function createPlush({gl,program}){const velvet=program(...VELVET);let mesh=null,dye=DYE,told=null,spot;return {
 // For trying out colors: one of DYES by name.
 dye(name){dye=name;},
 async load({got,url}){const file=await unpacked(got,url,4),n=file.P[0].length,all=new ArrayBuffer(n*16),s=new Int16Array(all),b=new Int8Array(all),u=new Uint8Array(all);for(let j=0;j<n;j++){for(let k=0;k<3;k++){s[j*8+k]=file.P[k][j];b[j*16+8+k]=file.N[k][j];}for(let k=0;k<4;k++)u[j*16+12+k]=file.more[k][j];}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[4,gl.SHORT,0],[3,gl.BYTE,8],[4,gl.UNSIGNED_BYTE,12]].forEach(([size,kind,from],l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,kind,true,16,from);});
  const [a,c]=file.lists,ix=new Uint16Array(a.length+c.length);ix.set(a);ix.set(c,a.length);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);mesh={vao,near:[0,a.length],far:[a.length*2,c.length]};},
 // dots: how many of the picture's dots a metre of it is.
 draw({set},dots=999){if(!mesh)return;const [from,n]=dots<170?mesh.far:mesh.near;set(velvet);samplers(gl,velvet,{softS:UNITS.softS});if(told!==dye){told=dye;spot??=gl.getUniformLocation(velvet,'dye');gl.uniform3fv(spot,DYES[dye].flatMap(rgb));}gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,from);}};}
