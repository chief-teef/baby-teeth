// The author's fairy who kneels and lifts a molar, as a statue carved from stone on a plinth left of the mirror. One mesh, one program for all of her materials.
// scripts/room/fairy.mjs sculpts her (fairy.bin) and draws her wings (fairy.webp); fairy-parts.js holds her place and what the two share.
import {VIEW} from './frames.js';
import {unpacked} from './mermaid-pool.js';
import {FAIRY,DOT,MID,GROUND,CROP,KIND} from './fairy-parts.js';
// frames.js keeps its carving on this unit too, so both bind their own before they draw.
const f=n=>n.toFixed(5),UNIT=30;
const GLAZE=[`layout(location=0) in vec4 v;layout(location=1) in vec3 m;layout(location=2) in vec4 k;${VIEW}out vec3 at,n,own;out vec2 on;flat out float kind;void main(){own=v.xyz*${f(32767/12000)};n=m;on=k.xy;kind=floor(k.z*255.+.5);at=own*${f(FAIRY.big)}+vec3(${[FAIRY.x,FAIRY.up,FAIRY.z].map(f)});gl_Position=seen(at);}`,
`in vec3 at,n,own;in vec2 on;flat in float kind;uniform sampler2D wings;out vec4 o;
// Noise with its slope (yzw), so the stone's bumps catch the light smoothly.
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec4 bumps(vec3 p){vec3 i=floor(p),w=p-i,u=w*w*(3.-2.*w),du=6.*w*(1.-w);vec2 o=vec2(0,1);
 float a=hash(i),b=hash(i+o.yxx),c=hash(i+o.xyx),d=hash(i+o.yyx),e=hash(i+o.xxy),f=hash(i+o.yxy),g=hash(i+o.xyy),h=hash(i+o.yyy);
 vec4 l=mix(vec4(a,b,c,d),vec4(e,f,g,h),u.z);vec2 m=mix(l.xy,l.zw,u.y);
 return vec4(mix(m.x,m.y,u.x),du*vec3(m.y-m.x,mix(l.z-l.x,l.w-l.y,u.x),mix(mix(e-a,f-b,u.x),mix(g-c,h-d,u.x),u.y)));}
void main(){vec3 e=normalize(eye-at),m=normalize(n);if(dot(m,e)<0.)m=-m;float open=on.x,ink=1.-on.y,far=distance(at,eye);
 bool plinth=kind>${f(KIND.lower+.5)},wing=!plinth&&kind>${f(KIND.tooth+.5)};
 // Broad unevenness left by the hand, the stone's grain, and the rows a toothed chisel leaves. The small ones go before they are smaller than a dot.
 vec4 wide=bumps(own*9.),grit=bumps(own*58.),fine=bumps(own*150.);float near=smoothstep(11.,3.,far),close=smoothstep(5.,1.6,far);
 vec3 rake=normalize(vec3(.55,.62,.35)+(wide.yzw)*.10);float rows=dot(own,rake)*(plinth?150.:210.)+wide.x*7.,cut=smoothstep(.42,.72,bumps(own*5.+7.).x)*(plinth?1.:wing?.3:.55)*near;
 vec3 slope=wide.yzw*.09+grit.yzw*.055*near+fine.yzw*.10*close+rake*cos(rows)*.30*cut;m=normalize(m-(slope-m*dot(slope,m)));
 float face=clamp(dot(m,e),0.,1.);
 // Her own two lamps stand in front of her, for the sun is at her back; the first draws her shape, the second only lifts the dark side.
 vec3 K=normalize(vec3(-.55,.62,.62)),F=normalize(vec3(.75,.15,.6));float lit=max(0.,dot(m,K)*.80+.20)*.86+max(0.,dot(m,F))*.14+.12*(m.y*.5+.5);lit*=mix(.30,1.,open);
 // One pale green stone for her and her hair, a cream one for the tooth, a dark green one below. All of it is dry: no shine but a little dust of light at the edges.
 vec3 dark=vec3(.23,.31,.25),pale=vec3(.80,.90,.73);
 if(kind>${f(KIND.skin+.5)}&&kind<${f(KIND.hair+.5)}){dark=vec3(.17,.26,.19);pale=vec3(.64,.78,.60);}
 else if(plinth){dark=vec3(.055,.10,.08);pale=vec3(.30,.42,.34);}
 else if(wing){vec2 uv=vec2((own.x*${f(DOT)}+${f(MID-CROP[0])})/${f(CROP[2])},(${f(GROUND-CROP[1])}-own.y*${f(DOT)})/${f(CROP[3])});vec3 t=texture(wings,uv).rgb,g=vec3(.3,.55,.15);
  // The drawn veins are cut into the stone: where the picture is darker than what is around it.
  float groove=smoothstep(.02,.13,dot(textureLod(wings,uv,4.5).rgb-t,g));
  // Old paint, worn off where the stone stands out.
  float worn=smoothstep(.30,.75,wide.x*.6+grit.x*.4);t=mix(t,vec3(dot(t,g)),.25);pale=mix(t*1.05+.10,vec3(.70,.80,.68),.20+.30*worn)*(1.-.55*groove);dark=pale*vec3(.26,.30,.32);}
 else if(kind>${f(KIND.hair+.5)}){dark=vec3(.34,.33,.27);pale=vec3(.96,.92,.79);}
 vec3 c=mix(dark,pale,smoothstep(.02,1.,lit));
 // The stone's own cloudiness and speckle, a few thin veins, and old dirt where nothing wipes it off.
 float vein=abs(bumps(own*3.1+wide.yzw*.10).x-.5);c*=.84+.30*wide.x;c*=1.+(grit.x-.5)*.13*near+(fine.x-.5)*.22*close;c=mix(c,plinth?c*1.5+.02:c*vec3(.72,.80,.76),smoothstep(.020,.003,vein)*.6);
 c=mix(c,c*vec3(.50,.50,.42),(1.-smoothstep(.25,.85,open))*.7);c*=1.-ink*.55;
 c+=pale*pow(1.-face,4.)*.10*open;if(kind>${f(KIND.rock+.5)})c*=mix(.5,1.,smoothstep(${f(-FAIRY.up/FAIRY.big)},-.12,own.y));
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
