// The author's fairy who kneels and lifts a molar, as a polished marble statue on a plinth left of the mirror. One mesh, one program for all of her materials.
// scripts/room/fairy.mjs sculpts her (fairy.bin) and draws her wings (fairy.webp); fairy-parts.js holds her place and what the two share.
import {VIEW} from './frames.js';
import {unpacked} from './mermaid-pool.js';
import {FAIRY,DOT,MID,GROUND,CROP,KIND} from './fairy-parts.js';
// frames.js keeps its carving on this unit too, so both bind their own before they draw.
const f=n=>n.toFixed(5),UNIT=30;
const GLAZE=[`layout(location=0) in vec4 v;layout(location=1) in vec3 m;layout(location=2) in vec4 k;${VIEW}out vec3 at,n,own;out vec2 on;flat out float kind;void main(){own=v.xyz*${f(32767/12000)};n=m;on=k.xy;kind=floor(k.z*255.+.5);at=own*${f(FAIRY.big)}+vec3(${[FAIRY.x,FAIRY.up,FAIRY.z].map(f)});gl_Position=seen(at);}`,
`in vec3 at,n,own;in vec2 on;flat in float kind;uniform sampler2D wings;out vec4 o;
// What the polish mirrors: bright clouds above, purple grass below.
vec3 sky(vec3 r){float cloud=smoothstep(-.4,.7,sin(r.x*3.3+1.)+sin(r.z*4.1+r.y*2.4)*.8);return mix(vec3(.50,.36,.52),mix(vec3(.66,.80,.76),vec3(1.,.98,.95),cloud),smoothstep(-.22,.25,r.y));}
// Four corners of the noise at once, for a weak chip.
float cloudy(vec3 p){vec3 i=floor(p),u=p-i;u=u*u*(3.-2.*u);vec4 k=fract((i.x+vec4(0,1,0,1))*.1031)*17.+fract((i.y+vec4(0,0,1,1))*.1137)*23.+fract(i.z*.0973)*29.,a=fract(k*(k+3.71)*.317),b=k+fract((i.z+1.)*.0973)*29.-fract(i.z*.0973)*29.;b=fract(b*(b+3.71)*.317);
 a=mix(a,b,u.z);vec2 m=mix(a.xy,a.zw,u.y);return mix(m.x,m.y,u.x);}
void main(){vec3 e=normalize(eye-at),m=normalize(n);if(dot(m,e)<0.)m=-m;float open=on.x,ink=1.-on.y,far=distance(at,eye),face=clamp(dot(m,e),0.,1.);
 bool plinth=kind>${f(KIND.lower+.5)},wing=!plinth&&kind>${f(KIND.tooth+.5)};
 // Her own two lamps stand in front of her, for the sun is at her back; the first draws her shape, the second only lifts the dark side.
 vec3 K=normalize(vec3(-.55,.62,.62)),F=normalize(vec3(.75,.15,.6));float lit=smoothstep(-.45,1.05,dot(m,K))*.80+max(0.,dot(m,F))*.16+.12*(m.y*.5+.5);lit*=mix(.45,1.,open);
 // Museum marble, clean and polished: pale green for her, a deeper one for her hair, white for the tooth, dark green below.
 vec3 dark=vec3(.22,.36,.28),pale=vec3(.76,.89,.73),line=vec3(.56,.74,.63);
 if(kind>${f(KIND.skin+.5)}&&kind<${f(KIND.hair+.5)}){dark=vec3(.14,.28,.20);pale=vec3(.54,.74,.57);line=vec3(.70,.85,.74);}
 else if(plinth){dark=vec3(.04,.11,.085);pale=vec3(.17,.34,.26);line=vec3(2.1,1.9,1.9);}
 else if(wing){vec2 uv=vec2((own.x*${f(DOT)}+${f(MID-CROP[0])})/${f(CROP[2])},(${f(GROUND-CROP[1])}-own.y*${f(DOT)})/${f(CROP[3])});vec3 t=texture(wings,uv).rgb,g=vec3(.3,.55,.15);
  // The drawn veins are cut into the stone: where the picture is darker than what is around it.
  float groove=smoothstep(.02,.13,dot(textureLod(wings,uv,4.5).rgb-t,g));pale=mix(mix(t,vec3(dot(t,g)),.10)*1.08+.05,vec3(.80,.92,.84),.16)*(1.-.40*groove);dark=pale*vec3(.42,.46,.50);line=vec3(1.25);}
 else if(kind>${f(KIND.hair+.5)}){dark=vec3(.38,.39,.37);pale=vec3(.95,.925,.85);line=vec3(.76,.79,.78);}
 vec3 c=mix(dark,pale,smoothstep(.06,1.02,lit));
 // Marble: soft clouds in the stone and veins that wander through it, some thin, some faint and broad.
 float soft=.5+.25*(sin(own.x*7.3+sin(own.y*5.1+1.)*1.7)+sin(own.z*8.1+own.y*6.3+sin(own.x*4.7)*1.3)),bend=.5+.25*(sin(own.y*9.7+sin(own.z*7.9+2.)*1.6)+sin(own.x*11.3-own.y*4.9+sin(own.z*6.1)*1.4));vec3 q=own*vec3(2.3,1.5,2.3)+vec3(soft,bend,soft)*.75+(cloudy(own*23.)-.5)*.17;float v=abs(cloudy(q)-.5),w=abs(cloudy(q*2.1+5.)-.5);
 c*=.96+.08*soft;c*=mix(vec3(1),line,clamp(smoothstep(.016,.0,v)*.62*smoothstep(.2,.65,bend)+smoothstep(.13,.0,v)*.26+smoothstep(.022,.0,w)*.42*smoothstep(.3,.65,soft)+smoothstep(.10,.0,w)*.12,0.,1.));
 c*=1.-ink*.42;
 // The polish: a wide soft light with a small bright one in it, and the room at the edges.
 float a=max(0.,dot(m,normalize(K+e))),b=max(0.,dot(m,normalize(F+e)));c+=((pow(a,18.)*.08+pow(a,140.)*.34+pow(b,50.)*.07)*(plinth?.8:1.)+sky(reflect(-e,m))*(.04+.24*pow(1.-face,4.5)))*mix(.2,1.,open);
 if(kind>${f(KIND.rock+.5)})c*=mix(.5,1.,smoothstep(${f(-FAIRY.up/FAIRY.big)},-.12,own.y));
 c=grade(c)+spill(at)*.45*open;float d=fogged(far);o=vec4(grain(mix(c,gloom(d),d),.025),1);}`];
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
