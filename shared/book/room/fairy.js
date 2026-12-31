// The author's fairy who kneels and lifts a molar, as a glazed statue on a stone plinth left of the mirror. One mesh, one program for all of her materials.
// scripts/room/fairy.mjs sculpts her (fairy.bin) and draws her wings (fairy.webp); fairy-parts.js holds her place and what the two share.
import {VIEW} from './frames.js';
import {unpacked} from './mermaid-pool.js';
import {FAIRY,DOT,MID,GROUND,CROP,KIND} from './fairy-parts.js';
// frames.js keeps its carving on this unit too, so both bind their own before they draw.
const f=n=>n.toFixed(5),UNIT=30;
const GLAZE=[`layout(location=0) in vec4 v;layout(location=1) in vec3 m;layout(location=2) in vec4 k;${VIEW}out vec3 at,n,own;out vec2 on;flat out float kind;void main(){own=v.xyz*${f(32767/12000)};n=m;on=k.xy;kind=floor(k.z*255.+.5);at=own*${f(FAIRY.big)}+vec3(${[FAIRY.x,FAIRY.up,FAIRY.z].map(f)});gl_Position=seen(at);}`,
`in vec3 at,n,own;in vec2 on;flat in float kind;uniform sampler2D wings;out vec4 o;
// What the glaze mirrors: bright clouds above, purple grass below.
vec3 sky(vec3 r){float cloud=smoothstep(-.4,.7,sin(r.x*3.3+1.)+sin(r.z*4.1+r.y*2.4)*.8);return mix(vec3(.34,.16,.36),mix(vec3(.55,.74,.68),vec3(1.,.98,.95),cloud),smoothstep(-.22,.25,r.y));}
void main(){vec3 e=normalize(eye-at),m=normalize(n);if(dot(m,e)<0.)m=-m;float open=on.x,ink=1.-on.y,face=clamp(dot(m,e),0.,1.),rim=pow(1.-face,3.);
 // Her own two lamps stand in front of her, for the sun is at her back; the first draws her shape, the second only lifts the dark side.
 vec3 K=normalize(vec3(-.55,.62,.62)),F=normalize(vec3(.75,.15,.6));float key=dot(m,K),lit=smoothstep(-.45,1.,key)*.80+max(0.,dot(m,F))*.16+.10*(m.y*.5+.5);lit*=mix(.42,1.,open);
 float shine=pow(max(0.,dot(m,normalize(K+e))),70.)*.55+pow(max(0.,dot(m,normalize(F+e))),40.)*.14,gloss=.05+.38*pow(1.-face,5.);vec3 c;
 if(kind<${f(KIND.skin+.5)}){c=mix(vec3(.39,.58,.37),vec3(.75,.98,.62),smoothstep(.14,.90,lit));c=mix(c,vec3(.56,.97,.42),rim*.55);c=mix(c,vec3(.20,.50,.24),ink*.8);}
 else if(kind<${f(KIND.hair+.5)}){c=mix(vec3(.20,.42,.27),vec3(.46,.78,.46),smoothstep(.10,.85,lit));c=mix(c,vec3(.45,.85,.42),rim*.4);c*=1.-ink*.45;shine*=.7;}
 else if(kind<${f(KIND.tooth+.5)}){c=mix(vec3(.60,.61,.50),vec3(.97,.94,.82),smoothstep(.16,.98,lit));c=mix(c,vec3(.52,.55,.42),rim*.85);shine*=.7;}
 else if(kind<${f(KIND.lower+.5)}){vec2 uv=vec2((own.x*${f(DOT)}+${f(MID-CROP[0])})/${f(CROP[2])},(${f(GROUND-CROP[1])}-own.y*${f(DOT)})/${f(CROP[3])});c=texture(wings,uv).rgb;c*=.60+.52*lit;c+=c*c*.15;c=mix(c,vec3(.42,.80,.78),rim*.35);gloss*=1.5;}
 else {float vein=sin(own.x*31.+sin(own.y*17.+own.z*9.)*2.4+sin(own.z*23.)*1.7);c=mix(vec3(.05,.13,.10),vec3(.15,.31,.23),smoothstep(.05,.9,lit))+vec3(.10,.17,.13)*smoothstep(.93,1.,vein)*lit;if(kind>${f(KIND.rock+.5)})c*=mix(.5,1.,smoothstep(${f(-FAIRY.up/FAIRY.big)},-.12,own.y));shine*=.8;}
 c+=(sky(reflect(-e,m))*gloss+shine)*mix(.3,1.,open);
 c=grade(c)+spill(at)*.45*open;float d=fogged(distance(at,eye));o=vec4(grain(mix(c,gloom(d),d),.025),1);}`];
export function createFairy({gl,program}){const glaze=program(...GLAZE);let mesh=null;return {
 async load({got,url,art}){const [file,i]=await Promise.all([unpacked(got,url,3),got(art).then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'}))]);
  const n=file.P[0].length,all=new ArrayBuffer(n*16),s=new Int16Array(all),b=new Int8Array(all),u=new Uint8Array(all);for(let j=0;j<n;j++)for(let k=0;k<3;k++){s[j*8+k]=file.P[k][j];b[j*16+8+k]=file.N[k][j];u[j*16+12+k]=file.more[k][j];}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[4,gl.SHORT,0],[3,gl.BYTE,8],[4,gl.UNSIGNED_BYTE,12]].forEach(([size,kind,from],l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,kind,true,16,from);});
  const [a,c]=file.lists,ix=new Uint16Array(a.length+c.length);ix.set(a);ix.set(c,a.length);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
  const art_=gl.createTexture();gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,art_);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGB8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGB,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  {const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);}
  mesh={vao,art:art_,near:[0,a.length],far:[a.length*2,c.length]};},
 // dots: how many of the picture's dots a metre of her is.
 draw({set},dots=999){if(!mesh)return;const [from,n]=dots<230?mesh.far:mesh.near;set(glaze);gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,mesh.art);gl.uniform1i(glaze.u.wings,UNIT);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,from);}};}
