// The gold frames beside the doorways, each with its canvas, a brass plate on the lower side and a plaque on the wall. One hangs by a doorway in rooms.js
// as soon as it has a title, and the same carving, larger, stands around the doorway as its own frame (ENTRIES); what is in it stands in frames-list.js. The ornament is carved by scripts/room/frames.mjs into a strip of pieces (frame-parts.js). Here a frame of
// any size is put together out of slices of that strip: one small grid, drawn once per slice, which the vertex shader lifts to the carved height.
import {HALF,DOOR} from './shaders.js';
import {DOORS} from './rooms.js';
import {EDGE,RAIL,BAND,DEEP,STEP,PIECES,PX,PAD,WIDE,ROW} from './frame-parts.js';
import {ARTIST,BLANK,HUNG} from './frames-list.js';
const f=n=>n.toFixed(5),TALL=1.45,FOOT=1.12,GAP=1.1,LINES=448,LOW=ROW*4+PAD,CELL=512,ACROSS=WIDE/CELL,CARD={w:.34,h:.23,deep:.007},PLATE={w:.33,h:.062,out:.09};
// On the wall: u to the viewer's right, y up. side: 1 the right-hand wall, -1 the left-hand one, where the viewer's right is the other way.
const UNIT=30;
// Only what has a title hangs there; a doorway whose picture has not come yet has a bare wall beside it.
export const FRAMES=DOORS.filter(({id})=>HUNG[id]?.title).map(({id,door})=>{const is={...BLANK,...HUNG[id]},h=TALL,w=Math.max(.84,h*is.shape),W=w+BAND*2,H=h+BAND*2;return {id,...is,w,h,W,H,side:door.side,y:FOOT+H/2,z:door.z-DOOR.half-GAP-W/2,card:{u:W/2+.09+CARD.w/2,y:FOOT+.42}};});
// The frame around a doorway: the carving BIG times as large, up both sides and over the top, a hair over the opening's edge. W, H: its outer size, before it is enlarged.
const BIG=1.5,LAP=.015,FOOTING=.62,LINED=1.3;
export const ENTRIES=DOORS.map(({id,door})=>{const W=(DOOR.half-LAP)*2/BIG+BAND*2,H=(DOOR.h-LAP)/BIG+BAND;return {id,W,H,side:door.side,y:H*BIG/2,z:door.z};});
const VIEW='uniform vec3 R,U,D;uniform vec2 tanF;vec4 seen(vec3 at){vec3 r=at-eye;float z=dot(r,D);return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}';
const ROWS=Math.max(1,Math.ceil(FRAMES.length/ACROSS)),SHEET=[WIDE,LOW+ROWS*LINES];
const STRIP=`uniform sampler2D carved;vec2 dot_(vec2 p){return vec2((p.x/${f(PX)}+${f(PAD)})/${f(WIDE)},(p.y/${f(PX)}+${f(PAD)})/${f(SHEET[1])});}`,PART=n=>`vec2(0,${f(ROW*n/SHEET[1])})`;
// n: which way it faces. side_: which wall. open: how much light gets there. h: how far it stands out.
const GILD=`const vec3 GOLDEN=vec3(1.,.70,.27);
// The hallway as polished gold shows it: clouds above, the bright walls, purple grass below.
vec3 room_(vec3 r,vec3 at){float cloud=smoothstep(-.35,.65,sin(r.x*3.1+at.z*.7)+sin(r.z*4.3+r.y*2.)*.8);vec3 c=mix(vec3(.30,.07,.24),vec3(.52,.20,.44),smoothstep(-1.,-.2,r.y));c=mix(c,mix(vec3(.50,.66,.60),vec3(1.,.95,.92),cloud),smoothstep(-.16,.2,r.y));return mix(c,dot(c,vec3(.3,.55,.15))*vec3(1.12,.98,.82),.55);}
vec3 gild(vec3 n,vec3 at,float side_,float open,float h){
 vec3 gold=GOLDEN,e=normalize(eye-at),r=reflect(-e,n),c=room_(r,at)*gold*(.80+.5*pow(1.-clamp(dot(n,e),0.,1.),4.));
 // Two gallery lamps, high up in front of it, one to each side.
 for(int i=0;i<2;i++){vec3 L=normalize(vec3(-side_*.75,.85,i==0?-.5:.62)),H=normalize(L+e);float s=max(0.,dot(n,H)),d=max(0.,dot(n,L));c+=vec3(1.,.86,.58)*(pow(s,70.)*.75+pow(s,14.)*.20)*(i==0?1.:.6)+gold*d*.15;}
 // Deep down the leaf is dull and the red clay under it shows; on what stands out it is rubbed bright.
 float dim=open*open;c*=mix(.10,1.06,dim)*(.88+.2*h/${f(DEEP)});c=mix(c,vec3(.17,.05,.025)*(.6+.4*n.y),smoothstep(.62,.12,open)*.6);
 return c;}
`;
const GOLD=[`layout(location=0) in vec2 g;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec3 c;uniform vec4 hang;uniform float low;${VIEW}${STRIP}out vec2 p;out vec3 at;flat out vec4 way;
// a: where the piece begins, and which way it runs. b: which way is inwards; where the piece lies on the strip and where this slice begins. c: how long, how stretched, and whether it is a corner.
void main(){float w=g.y*${f(BAND)},t=b.w+g.x*c.x;if(c.z>.5)t=max(t,w);p=vec2(b.z+t,w);float h=textureLod(carved,dot_(p)+${PART(2)},0.).r*${f(DEEP)};vec2 q=a.xy+a.zw*t*c.y+b.xy*w;at=vec3(hang.z*(${f(HALF)}-h*hang.w*low),hang.y+q.y*hang.w,hang.x+hang.z*q.x*hang.w);way=vec4(a.zw,b.xy);gl_Position=seen(at);}`,
STRIP+GILD+`in vec2 p;in vec3 at;flat in vec4 way;uniform vec4 hang;out vec4 o;
void main(){vec2 q=dot_(p);float h=texture(carved,q+${PART(2)}).r*${f(DEEP)};if(h<.0011)discard;float open=texture(carved,q+${PART(3)}).r;vec2 l=vec2(texture(carved,q).r,texture(carved,q+${PART(1)}).r)*2.-1.;float up=sqrt(max(.03,1.-dot(l,l)));
 vec2 flat2=l.x*way.xy+l.y*way.zw;vec3 out_=vec3(-hang.z,0,0),n=normalize(vec3(0,flat2.y,hang.z*flat2.x)+out_*up);
 vec3 c=gild(n,at,hang.z,open,h);
 c=grade(c)+spill(at)*GOLDEN*.6*open;float d=fogged(distance(at,eye));o=vec4(grain(mix(c,gloom(d),d),.025),1);}`];
// Canvas, plaque and plate, and what is gilded but not lifted. what: 0 canvas, 1 the plaque's face, 2 the plate's, 3 and 4 their edges; 5 the lining of a doorway, carved like
// the frame's side (uv: along it and across it, on the strip), 6 plain gold, 7 the front of the blocks it stands on, carved the same way but lying down.
const FLAT=[`layout(location=0) in vec3 v;layout(location=1) in vec3 t;layout(location=2) in vec3 n;${VIEW}out vec3 at,side;out vec2 uv;flat out int what;void main(){at=v;uv=t.xy;side=n;what=int(t.z+.5);gl_Position=seen(v);}`,
STRIP+GILD+`in vec3 at,side;in vec2 uv;flat in int what;uniform sampler2D words;out vec4 o;
// The middle of the doorway nearest to z.
float side_z(float z){float m=0.,d=1e6;${[...new Set(DOORS.map(r=>r.door.z))].map(z=>`if(abs(z-${f(z)})<d){d=abs(z-${f(z)});m=${f(z)};}`).join("")}return m;}
void main(){vec3 c,e=normalize(eye-at);float far=distance(at,eye),lamp=.86+.14*smoothstep(1.,3.2,at.y);
 if(what>4){// What lies in the wall's thickness shows from the hallway only through the opening, never through the wall beside it.
  if(abs(eye.x)<${f(HALF)}&&abs(at.x)>${f(HALF)}){vec3 g=eye+(at-eye)*(${f(HALF)}-abs(eye.x)*sign(eye.x*at.x))/(abs(at.x)-abs(eye.x)*sign(eye.x*at.x));if(abs(g.z-side_z(at.z))>${f(DOOR.half)}||g.y>${f(DOOR.h)})discard;}
  float open=1.,h=.05;vec3 n=normalize(side);
  if(what!=6){vec2 k=vec2(${f(PIECES.run.at)}+mod(uv.x,${f(PIECES.run.long)}),uv.y),q=dot_(k),a=dot_(dFdx(uv))-dot_(vec2(0)),b=dot_(dFdy(uv))-dot_(vec2(0));vec2 l=vec2(textureGrad(carved,q,a,b).r,textureGrad(carved,q+${PART(1)},a,b).r)*2.-1.;
   h=textureGrad(carved,q+${PART(2)},a,b).r*${f(DEEP)};open=textureGrad(carved,q+${PART(3)},a,b).r;vec3 along=what==7||abs(n.y)>.5?vec3(0,0,1):vec3(0,1,0);n=normalize(n*sqrt(max(.03,1.-dot(l,l)))+along*l.x+(what==7?vec3(0,-1,0):vec3(sign(at.x),0,0))*l.y);}
  c=grade(gild(n,at,sign(at.x),open,h))+spill(at)*GOLDEN*.6*open;float d=fogged(far);o=vec4(grain(mix(c,gloom(d),d),.025),1);return;}
 if(what==0){// Primed linen: threads over and under, shaded where the frame stands over it. uv: metres from its middle; side: half its size.
  float thin=exp(-far*far*.10);vec2 q=uv*900.;float weave=sin(q.x)*sin(q.y)*.5+.25*sin(q.x*.5+sin(q.y*.13))*sin(q.y*.5);vec2 k=side.yz-abs(uv);float rim=min(k.x,k.y),over=smoothstep(-.01,.11,side.z-uv.y);
  c=vec3(.90,.875,.82)*(1.+.055*weave*thin)*mix(.52,1.,over)*mix(.72,1.,smoothstep(-.005,.035,rim))*lamp;}
 else{float ink=what<3?texture(words,uv).r:0.;
  if(what==1||what==3){c=mix(vec3(.955,.95,.93),vec3(.09,.08,.10),ink)*lamp;if(what==3)c*=.62+.3*side.y;}
  else{vec3 r=reflect(-e,normalize(side));float b=.55+.45*smoothstep(-.5,.9,r.y+.25*sin(at.z*9.+eye.z*1.5)),line=sin(at.y*5200.)*.03*exp(-far*far*.5);c=vec3(1.,.77,.40)*(b+line)*(what==4?.6:.95);c=mix(c,vec3(.13,.07,.03),ink*.92);}}
 c=grade(c)+spill(at)*c*.5;float d=fogged(far);o=vec4(grain(mix(c,gloom(d),d),.03),1);}`];
// What they darken on the wall behind them; painted after the wall. uv: metres from the middle, box: half its size.
const SHADE=[`layout(location=0) in vec3 v;layout(location=1) in vec4 t;${VIEW}out vec3 at;out vec4 k;void main(){at=v;k=t;gl_Position=seen(v);}`,
`in vec3 at;in vec4 k;out vec4 o;void main(){float s=k.z>.4?1.:.16;vec2 q=abs(k.xy+vec2(0,.05*s))-k.zw+.06*s;float d=length(max(q,0.))+min(max(q.x,q.y),0.),far=fogged(distance(at,eye));float a=(.50*(1.-smoothstep(-.03*s,.13*s,d))+.20*(1.-smoothstep(0.,.32*s,d)))*(1.-far);o=vec4(vec3(.07,.09,.16)*a,a);}`];
// The slices of one frame, from its middle.
function slices({W,H},entry){const out=[],put=(o,t,w,piece,from,long,stretch,corner=0)=>out.push(...o,...t,...w,piece.at,from,long,stretch,corner),cut=(o,t,w,piece,long,stretch,corner,size)=>{const n=Math.max(1,Math.round(long/size));for(let i=0;i<n;i++)put(o,t,w,piece,long*i/n,long/n,stretch,corner);};
 const {corner,run,crest,side}=PIECES,line=(o,t,w,half,mid,bare)=>{// Half a side: from its corner o along t, up to the middle. bare: from the floor, where there is no corner.
  const start=bare?0:corner.long;if(!bare)cut(o,t,w,corner,corner.long,1,1,.105);const long=mid?mid.long:0,rest=half-start,k=Math.max(0,Math.round((rest-long)/STEP)),s=rest/(long+k*STEP),at=d=>[o[0]+t[0]*d,o[1]+t[1]*d];
  for(let i=0;i<k;i+=3){const n=Math.min(3,k-i);put(at(start+i*STEP*s),t,w,run,0,n*STEP,s);}
  if(mid)cut(at(half),t.map(n=>-n),w,mid,long,s,0,.1);};
 if(entry){for(const x of [-1,1]){const o=[x*W/2,H/2];line(o,[-x,0],[0,-1],W/2,crest);line(o,[0,-1],[-x,0],H/2,side);line([x*W/2,-H/2],[0,1],[-x,0],H/2,side,true);}return out;}
 for(const x of [-1,1])for(const y of [-1,1]){const o=[x*W/2,y*H/2];line(o,[-x,0],[0,-y],W/2,y>0?crest:null);line(o,[0,-y],[-x,0],H/2,side);}
 return out;}
export function createFrames({gl,program}){const gold=program(...GOLD),flat=program(...FLAT),dark=program(...SHADE),fill=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b;};let ready=false;
// Three grids, finest first, and for each frame one way to read each of them. All grids share one list, and so do all slices.
const v=[],ix=[],grids=[[15,42],[7,20],[3,10]].map(([a,b])=>{const base=v.length/2,from=ix.length;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)v.push(i/a,j/b);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=base+j*(a+1)+i;ix.push(k,k+1,k+a+2,k,k+a+2,k+a+1);}return {from:from*2,n:ix.length-from};});
const corners=fill(v),order=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
const all=[];for(const F of [...FRAMES,...ENTRIES]){F.first=all.length*4;const s=slices(F,ENTRIES.includes(F));F.n=s.length/11;all.push(...s);}const cuts=fill(all);
const plain=[],shade=[];
for(const F of [...FRAMES,...ENTRIES]){F.vao=gl.createVertexArray();gl.bindVertexArray(F.vao);gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);gl.bindBuffer(gl.ARRAY_BUFFER,cuts);[[4,0],[4,16],[3,32]].forEach(([n,o],k)=>{gl.enableVertexAttribArray(k+1);gl.vertexAttribPointer(k+1,n,gl.FLOAT,false,44,F.first+o);gl.vertexAttribDivisor(k+1,1);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order);}
for(const [i,F] of FRAMES.entries()){
 const P=(u,y,out)=>[F.side*(HALF-out),y,F.z+F.side*u],quad=(list,c)=>{for(const k of [0,1,2,0,2,3])list.push(...c[k]);};
 {const a=F.w/2+.006,b=F.h/2+.006;quad(plain,[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[...P(u,F.y+v,.0105),u,v,0,0,F.w/2,F.h/2]));}
 // A thin box on the wall: its face with words on it, and four edges.
 const box=(u,y,w,h,back,out,what,[X,Y,sw,sh])=>{const c=[[-1,-1],[1,-1],[1,1],[-1,1]],at=([a,b],o)=>P(u+a*w/2,y+b*h/2,o),face=[-F.side,0,0];quad(plain,c.map(p=>[...at(p,out),(X+(p[0]+1)/2*sw)/SHEET[0],(Y+(1-p[1])/2*sh)/SHEET[1],what,...face]));
  c.forEach((p,k)=>{const q=c[(k+1)%4],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=[0,m[1],F.side*m[0]];quad(plain,[at(p,back),at(q,back),at(q,out),at(p,out)].map(v=>[...v,0,0,what+2,...n]));});};
 const X=i%ACROSS*CELL,Y=LOW+Math.floor(i/ACROSS)*LINES;box(F.card.u,F.card.y,CARD.w,CARD.h,0,CARD.deep,1,[X,Y,512,346]);box(0,F.y-F.H/2+EDGE+.082,PLATE.w,PLATE.h,.05,PLATE.out,2,[X,Y+350,512,96]);
 for(const [u,y,w,h,m] of [[0,F.y,F.W/2-EDGE,F.H/2-EDGE,.5],[F.card.u,F.card.y,CARD.w/2,CARD.h/2,.1]])quad(shade,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[...P(u+a*(w+m),y+b*(h+m),.002),a*(w+m),b*(h+m),w,h]));}
// Around a doorway: the lining of the wall's thickness, a block for each side to stand on, and what they darken on the wall (not across the opening).
const lined=[],dim=[];for(const F of ENTRIES){const P=(u,y,out)=>[F.side*(HALF-out),y,F.z+F.side*u],quad=(list,c)=>{for(const k of [0,1,2,0,2,3])list.push(...c[k]);},a=DOOR.half-LAP,T=DOOR.h-LAP,out=.0125*BIG,back=F.id==='mermaid'?0:-DOOR.deep-.004,/* her rough stones stand out further than a lining would */w1=BAND-.001,w0=w1-(out-back)/LINED;
 for(const x of [-1,1])quad(lined,[[0,back],[0,out],[T,out],[T,back]].map(([y,o])=>[...P(x*a,y,o),y/LINED,o===out?w0:w1,5,0,0,-x*F.side]));
 quad(lined,[[-a,back],[-a,out],[a,out],[a,back]].map(([u,o])=>[...P(u,T,o),(u+a)/LINED,o===out?w0:w1,5,0,-1,0]));
 // The blocks: carved in front, plain below in the grass and at the sides, with a slanted top.
 {const lip=.014,deep=.15,low=FOOTING-lip-RAIL*BIG;for(const x of [-1,1]){const i=a-.008,o=a+RAIL*BIG+.03,[l,r]=x<0?[-o,-i]:[i,o],n=(u,y,z)=>[-F.side*z,y,F.side*u],face=(c,m,what=6)=>quad(lined,c.map(([u,y,d])=>[...P(u,y,d),what===7?(u+9)/BIG:0,what===7?EDGE+(FOOTING-lip-y)/BIG:0,what,...m]));
   face([[l,0,deep],[r,0,deep],[r,low,deep],[l,low,deep]],n(0,0,1));face([[l,low,deep],[r,low,deep],[r,FOOTING-lip,deep],[l,FOOTING-lip,deep]],n(0,0,1),7);
   face([[l,FOOTING-lip,deep],[r,FOOTING-lip,deep],[r-lip,FOOTING,deep-lip],[l+lip,FOOTING,deep-lip]],n(0,.7,.7));face([[l+lip,FOOTING,deep-lip],[r-lip,FOOTING,deep-lip],[r-lip,FOOTING,0],[l+lip,FOOTING,0]],n(0,1,0));
   for(const [u,k] of [[l,-1],[r,1]])face([[u,0,0],[u,0,deep],[u-k*lip,FOOTING,deep-lip],[u-k*lip,FOOTING,0]],n(k,0,0));}}
 const w=F.W*BIG/2-EDGE*BIG,h=F.H*BIG/2-EDGE*BIG/2,m=.5,mid=F.y-EDGE*BIG/2;for(const [u0,u1,v0,v1] of [[-w-m,-DOOR.half,0,mid+h+m],[DOOR.half,w+m,0,mid+h+m],[-DOOR.half,DOOR.half,DOOR.h,mid+h+m]])quad(dim,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[...P(u,v,.002),u,v-mid,w,h]));}
const read=(d,sizes)=>{const vao=gl.createVertexArray(),n=sizes.reduce((a,b)=>a+b);gl.bindVertexArray(vao);fill(d);let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,n*4,o*4);o+=s;});gl.bindVertexArray(null);return {vao,n:d.length/n};},things=read(plain,[3,3,3]),shades=read(shade,[3,4]),each=things.n/FRAMES.length,two=shades.n/FRAMES.length,linings=read(lined,[3,3,3]),dims=read(dim,[3,4]),lining=linings.n/ENTRIES.length,three=dims.n/ENTRIES.length;
// The words, painted once: what is dark on the plaques and cut into the plates.
function words(){const c=document.createElement('canvas');[c.width,c.height]=[WIDE,ROWS*LINES];const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.textBaseline='alphabetic';
 const fit=(text,font,size,wide)=>{do g.font=font.replace('$',size);while(g.measureText(text).width>wide&&--size>12);};
 for(const [i,F] of FRAMES.entries()){const X=i%ACROSS*CELL,Y=Math.floor(i/ACROSS)*LINES;g.textAlign='left';fit(ARTIST,'bold $px Georgia,serif',46,430);g.fillText(ARTIST,X+40,Y+82);fit(F.title,'italic $px Georgia,serif',40,430);g.fillText(F.title,X+40,Y+154);fit(F.year,'$px Georgia,serif',34,430);g.fillText(F.year,X+40,Y+204);g.fillRect(X+40,Y+234,60,2);fit(F.made,'$px Georgia,serif',30,430);g.fillText(F.made,X+40,Y+286);
  g.textAlign='center';fit(F.title.toUpperCase(),'$px Georgia,serif',38,380);g.fillText(F.title.toUpperCase(),X+256,Y+350+44);fit(ARTIST,'$px Georgia,serif',25,380);g.fillText(ARTIST,X+256,Y+350+76);g.strokeStyle='#777';g.lineWidth=2;g.strokeRect(X+9,Y+359,494,78);for(const x of [26,486]){g.beginPath();g.arc(X+x,Y+398,6,0,7);g.fill();}}
 return c;}
const picture=(carving,text)=>{gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texStorage2D(gl.TEXTURE_2D,4,gl.R8,...SHEET);for(const [y,from] of [[0,carving],[LOW,text]])gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RED,gl.UNSIGNED_BYTE,from);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);};
const shown=[],entries=[],one=(F,big,k,flat_)=>{gl.uniform4f(gold.u.hang,F.z,F.y,F.side,big);gl.bindVertexArray(F.vao);for(const low of flat_?[1,.8,.6,.4,.2]:[1]){const g=grids[low<1?Math.max(1,k):k];gl.uniform1f(gold.u.low,low);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,g.from,F.n);}};
 // Seen from the side, near by, the carving is drawn again closer and closer to the wall, or its edges would hang in the air as spikes.
 const aslant=(F,eye,far)=>far<9&&Math.abs(eye[0]-F.side*HALF)<.8*Math.abs(eye[2]-F.z)
return {
 async load({got,url}){const i=await createImageBitmap(await (await got(url)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});picture(i,words());i.close();ready=true;},
 // part: in the mirror, where the coarsest will do.
 draw({set,inView,eye},part){shown.length=entries.length=0;if(!ready)return;
  // From inside a room its own doorway still shows its lining, and a little of the frame.
  for(const [i,F] of ENTRIES.entries())if((eye[0]*F.side<HALF||Math.abs(eye[2]-F.z)<12)&&inView(F.side*HALF,F.y,F.z,Math.hypot(F.W,F.H)*BIG/2+.1))entries.push(i);
  for(const [i,F] of FRAMES.entries())if(eye[0]*F.side<HALF&&inView(F.side*HALF,F.y,F.z,Math.hypot(F.W,F.H)/2+.35))shown.push(i);if(!shown.length&&!entries.length)return;
  set(gold);gl.uniform1i(gold.u.carved,UNIT);for(const i of shown){const F=FRAMES[i],far=Math.hypot(eye[0]-F.side*HALF,eye[1]-F.y,Math.max(0,Math.abs(eye[2]-F.z)-F.W/2)),k=part||far>9?2:far>3.5?1:0;one(F,1,k,!part&&aslant(F,eye,far));}
  for(const i of entries){const F=ENTRIES[i],far=Math.hypot(eye[0]-F.side*HALF,Math.max(0,Math.abs(eye[2]-F.z)-F.W*BIG/2));one(F,BIG,part||far>9?2:far>3.5?1:0,!part&&aslant(F,eye,far));}
  set(flat);gl.uniform1i(flat.u.words,UNIT);gl.uniform1i(flat.u.carved,UNIT);gl.bindVertexArray(things.vao);for(const i of shown)gl.drawArrays(gl.TRIANGLES,i*each,each);if(entries.length){gl.bindVertexArray(linings.vao);for(const i of entries)gl.drawArrays(gl.TRIANGLES,i*lining,lining);}if(part)shown.length=entries.length=0;},
 // After the wall.
 shade({set}){if(!shown.length&&!entries.length)return;set(dark);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(shades.vao);for(const i of shown)gl.drawArrays(gl.TRIANGLES,i*two,two);gl.bindVertexArray(dims.vao);for(const i of entries)gl.drawArrays(gl.TRIANGLES,i*three,three);gl.depthMask(true);gl.disable(gl.BLEND);}};}
