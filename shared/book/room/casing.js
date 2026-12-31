// The painted wooden casing around every doorway in rooms.js, so a new room gets one by itself: a flat post on each side with a column of carved flowers in a sunken
// panel, a block with one flower at each top corner, a row of flowers between them, a stepped crown over it all and a plain block at each foot.
// It is solid, one mesh for all doorways, built here in metres: u along the wall from the doorway's middle, y up, out from the wall into the hallway.
// The one flower is carved by flower() into a small picture that repeats; there is no file to load. PAINT is its color.
import {HALF,DOOR} from './shaders.js';
import {DOORS} from './rooms.js';
import {VIEW,SHADE} from './frames.js';
export const PAINT=[.93,.92,.90];
const f=n=>n.toFixed(5),UNIT=31,IN=DOOR.half-.015,WIDE=.36,OUT=IN+WIDE,T=DOOR.h-.015,FRONT=.07,BLOCK=.085,FOOT=.75,NECK=.045,CROWN=T+WIDE,TOP=CROWN+.245;
// The panel: how far in it begins, its moulding from there (in, up from the face), and the flowers' height over its floor.
const STILE=.036,LIP=[[0,0],[.003,.007],[.008,.010],[.013,.007],[.016,-.002],[.022,-.014],[.032,-.024]],SUNK=.024,EDGE=.032,RELIEF=.026,TILE=WIDE-2*(STILE+EDGE);
const REACH=Math.hypot(OUT+.2,TOP/2)+.1;
export const CASINGS=DOORS.map(({id,door})=>({id,side:door.side,z:door.z,lined:id!=='mermaid'/* her rough stones stand out further than a lining would */}));
// ---- The flower: eight petals with a groove down each, eight smaller ones behind them, a button in the middle. x, y from -1 to 1; 0 to 1 high.
function flower(x,y){
 const r=Math.hypot(x,y),th=Math.atan2(y,x),S=Math.PI/4,petal=(turn,long,wide,high)=>{const k=Math.round((th-turn)/S),a=th-turn-k*S,L=long(k),s=r*Math.cos(a)/L;if(s<=0||s>=1)return 0;
  const w=wide*Math.pow(s,.75)*Math.sqrt(1-s*s*s),q=Math.abs(r*Math.sin(a))/w;if(q>=1)return 0;
  return high*Math.pow(1-q*q,.42)*(.58+.42*Math.sin(Math.PI*Math.min(1,s*1.02)))*(1-.34*Math.exp(-q*q*38)*(s>.2?1:0))*(1-.10*Math.exp(-(q-.55)*(q-.55)*60));};
 const front=petal(0,k=>k%2?1.27:1.03,.47,.88),behind=petal(S/2,()=>1.16,.36,.5),button=r<.21?.62+.38*Math.sqrt(1-r*r/.0441)-.22*Math.exp(-r*r*900):0,ring=r<.27?.5:0;
 return Math.max(r<.21?0:front*(r<.27?.6:1),behind,button,ring*(r<.21?0:1));}
const N=256,at=(i,j)=>((j+N)%N)*N+(i+N)%N;
function carve(){
 const raw=new Float32Array(N*N),blur=(src,n)=>{let a=src;for(const d of [1,N]){const b=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0;for(let k=-n;k<=n;k++)s+=d===1?a[at(i+k,j)]:a[at(i,j+k)];b[j*N+i]=s/(2*n+1);}a=b;}return a;};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)raw[j*N+i]=flower((i+.5)/N*2-1,(j+.5)/N*2-1);
 const h=blur(raw,1),near=blur(h,5),wide=blur(h,16),px=new Uint8Array(N*N*4),slope=RELIEF/(TILE/N)/2;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i,x=(h[at(i-1,j)]-h[at(i+1,j)])*slope,y=(h[at(i,j-1)]-h[at(i,j+1)])*slope,l=Math.hypot(x,y,1),open=1-1.5*Math.max(0,near[o]-h[o])-1.0*Math.max(0,wide[o]-h[o]);
  px.set([(x/l*.5+.5)*255,(y/l*.5+.5)*255,h[o]*255,Math.max(.12,Math.min(1,open))*255],o*4);}
 return {h:blur(h,3)/* the mesh is coarser than the picture */,px};}
// ---- The mesh. Every corner: where, which way it faces, where on the flower (-1: not carved) and how open to the light.
function build(h,fine){
 const v=[],ix=[],pt=(p,n,s=-1,t=-1,open=1)=>{v.push(...p,...n,s,t,open);return v.length/9-1;},quad=(a,b,c,d)=>ix.push(a,b,c,a,c,d);
 const face=(ps,n,open=[1,1,1,1])=>quad(...ps.map((p,i)=>pt(p,n,-1,-1,open[i])));
 const unit=n=>{const l=Math.hypot(...n)||1;return n.map(x=>x/l);};
 // How a profile leans at each of its points: smooth along one list, sharp between lists.
 const leans=list=>list.map((_,i)=>{const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [x/l,y/l];});
 const strip=(rows)=>{for(let i=0;i+1<rows.length;i++)quad(rows[i][0],rows[i][1],rows[i+1][1],rows[i+1][0]);};
 // A moulding led around a path over the floor. path: [u, out, how much the stretch up to the next point stands out]; profile: lists of [out from the path, y, open].
 const around=(path,profile)=>{const seg=path.slice(1).map(([u,o],i)=>{const [a,b,k=1]=path[i],l=Math.hypot(u-a,o-b);return {n:[-(o-b)/l,(u-a)/l],k};});
  const shift=(i,e)=>{const [u,o]=path[i],q=[seg[i-1],seg[i]].filter(Boolean);return [u+q.reduce((s,g)=>s+g.n[0]*g.k*e,0),o+q.reduce((s,g)=>s+g.n[1]*g.k*e,0)];};
  seg.forEach(({n,k:stands},i)=>{for(const list of profile){const d=leans(list);strip(list.map(([e,y,open=1],k)=>{const m=stands?unit([n[0]*d[k][1],-d[k][0],n[1]*d[k][1]]):[n[0],0,n[1]];return [i,i+1].map(j=>{const [u,o]=shift(j,e);return pt([u,y,o],m,-1,-1,open);});}));}});};
 // A sunken panel in a face between u0..u1, v0..v1: the face around it, the moulding, and nx by ny flowers on its floor.
 const panel=(u0,u1,v0,v1,out,nx,ny)=>{const box=e=>[[u0+e,v0+e],[u1-e,v0+e],[u1-e,v1-e],[u0+e,v1-e]],n=[0,0,1],outer=box(0),inner=box(STILE);
  for(let i=0;i<4;i++){const j=(i+1)%4,p=q=>[...q,out];face([p(outer[i]),p(outer[j]),p(inner[j]),p(inner[i])],n);
   const inwards=[[0,1],[-1,0],[0,-1],[1,0]][i],d=leans(LIP);strip(LIP.map(([e,y],k)=>{const c=box(STILE+e),m=unit([-inwards[0]*d[k][1],-inwards[1]*d[k][1],d[k][0]]),open=1-.42*Math.max(0,-y/SUNK);return [c[i],c[j]].map(q=>pt([...q,out+y],m,-1,-1,open));}));}
  const [[a,b],,[c,d]]=box(STILE+EDGE),floor=out-SUNK;
  if(!fine){quad(...[[a,b,0,0],[c,b,nx,0],[c,d,nx,ny],[a,d,0,ny]].map(([u,y,s,t])=>pt([u,y,floor+RELIEF*.45],n,s,t)));return;}
  const G=fine,X=nx*G,Y=ny*G,base=v.length/9;for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const s=i/G,t=j/G;pt([a+(c-a)*i/X,b+(d-b)*j/Y,floor+RELIEF*h[at(Math.floor(s%1*N),Math.floor(t%1*N))]],n,s,t);}
  for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=base+j*(X+1)+i,c=[k,k+1,k+X+2,k+X+1];/* cut along the petals, not across them, or their edges are jagged */if((i%G<G/2)!==(j%G<G/2))c.push(c.shift());quad(...c);}};
 const many=long=>Math.round((long-2*(STILE+EDGE))/TILE+.3);
 for(const x of [-1,1]){
  const l=x<0?-OUT:IN,r=x<0?-IN:OUT,low=FOOT,high=T-NECK;
  panel(l,r,low,high,FRONT,1,many(high-low));panel(l,r,T,CROWN,BLOCK,1,1);
  face([[x*OUT,0,0],[x*OUT,0,FRONT],[x*OUT,T,FRONT],[x*OUT,T,0]],[x,0,0]);face([[x*OUT,T,0],[x*OUT,T,BLOCK],[x*OUT,CROWN,BLOCK],[x*OUT,CROWN,0]],[x,0,0]);
  face([[x*IN,T,0],[x*IN,T,BLOCK],[x*IN,CROWN,BLOCK],[x*IN,CROWN,0]],[-x,0,0]);face([[l,T,0],[l,T,BLOCK],[r,T,BLOCK],[r,T,0]],[0,-1,0]);
  face([[x*IN,0,0],[x*IN,0,FRONT],[x*IN,T,FRONT],[x*IN,T,0]],[-x,0,0]);
  // The outer side, the front and the inner side; inwards nothing stands out into the opening.
  const s=x<0?[[-OUT,0,1],[-OUT,FRONT,1],[-IN,FRONT,0],[-IN,FRONT-.001]]:[[IN,FRONT-.001,0],[IN,FRONT,1],[OUT,FRONT,1],[OUT,0]];
  around(s,[[[.03,0],[.03,FOOT-.075]],[[.03,FOOT-.075],[.036,FOOT-.070],[.036,FOOT-.058],[.030,FOOT-.053]],[[.030,FOOT-.053],[.027,FOOT-.040],[.018,FOOT-.028],[.010,FOOT-.022]],[[.010,FOOT-.022],[.010,FOOT-.006]],[[.010,FOOT-.006],[-.001,FOOT]]]);
  around(s,[[[-.001,T-NECK,.6],[.008,T-NECK,.7]],[[.008,T-NECK],[.008,T-NECK+.010]],[[.008,T-NECK+.010],[.017,T-NECK+.013],[.022,T-NECK+.021],[.017,T-NECK+.029],[.014,T-NECK+.031]],[[.014,T-NECK+.031],[.024,T-NECK+.031]],[[.024,T-NECK+.031],[.024,T]],[[.024,T],[-.001,T+.004]]]);}
 panel(-IN,IN,T,CROWN,FRONT,many(IN*2),1);face([[-IN,T,0],[-IN,T,FRONT],[IN,T,FRONT],[IN,T,0]],[0,-1,0]);
 // The crown: fillet, bead, a deep hollow, a step, a wave and the top edge. It comes further forward over the corner blocks.
 {const C=CROWN,D=BLOCK+.025,arc=(x0,y0,x1,y1,n,way)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=t*Math.PI/2;return way==='hollow'?[x0+(x1-x0)*(1-Math.cos(a)),y0+(y1-y0)*Math.sin(a),.72+.28*t]:[x0+(x1-x0)*t,y0+(y1-y0)*(t-Math.sin(t*2*Math.PI)*.13)];});
  around([[-OUT,0],[-OUT,D],[-IN,D],[-IN,FRONT],[IN,FRONT],[IN,D],[OUT,D],[OUT,0]],[[[-.04,C,.45],[.010,C,.7]],[[.010,C,.8],[.010,C+.018]],[[.010,C+.018],[.019,C+.021],[.024,C+.029],[.019,C+.037],[.014,C+.040]],[[.014,C+.040,.6],[.024,C+.040,.7]],arc(.024,C+.040,.092,C+.128,8,'hollow'),[[.092,C+.128,.8],[.110,C+.128,.9]],[[.110,C+.128],[.110,C+.150]],arc(.110,C+.150,.158,C+.212,8,'wave'),[[.158,C+.212,.8],[.170,C+.212,.9]],[[.170,C+.212],[.170,TOP]],[[.170,TOP],[-FRONT,TOP]]]);}
 // Last, so that it can be left out: the lining of the wall's thickness.
 const bare=ix.length,B=-DOOR.deep-.004;for(const x of [-1,1])face([[x*IN,0,B],[x*IN,0,0],[x*IN,T,0],[x*IN,T,B]],[-x,0,0]);face([[-IN,T,B],[-IN,T,0],[IN,T,0],[IN,T,B]],[0,-1,0]);
 return {v,ix,bare};}
const WOOD=[`layout(location=0) in vec3 v;layout(location=1) in vec3 m;layout(location=2) in vec3 k;uniform vec2 door;${VIEW}out vec3 at,n,own,on;void main(){own=v;on=k;n=vec3(-door.x*m.z,m.y,door.x*m.x);at=vec3(door.x*(${f(HALF)}-v.z),v.y,door.y+door.x*v.x);gl_Position=seen(at);}`,
`in vec3 at,n,own,on;uniform vec2 door;uniform vec3 paint;uniform sampler2D carved;out vec4 o;
// The hallway as the gloss shows it: clouds above, bright walls, purple grass below.
vec3 room_(vec3 r){float cloud=smoothstep(-.35,.65,sin(r.x*3.1+at.z*.7)+sin(r.z*4.3+r.y*2.)*.8);return mix(mix(vec3(.30,.07,.24),vec3(.52,.20,.44),smoothstep(-1.,-.2,r.y)),mix(vec3(.50,.66,.60),vec3(1.,.95,.92),cloud),smoothstep(-.16,.2,r.y));}
void main(){vec2 uv=on.xy;vec4 t=texture(carved,uv);
 // What lies in the wall's thickness shows from the hallway only through the opening, never through the wall beside it.
 if(own.z<-.001&&eye.x*door.x<${f(HALF)}){float a=eye.x*door.x;vec3 g=eye+(at-eye)*(${f(HALF)}-a)/(at.x*door.x-a);if(abs(g.z-door.y)>${f(DOOR.half)}||g.y>${f(DOOR.h)})discard;}
 vec3 m=normalize(n),e=normalize(eye-at);float open=on.z;
 if(uv.x>-.5){vec2 l=t.xy*2.-1.;m=normalize(vec3(-door.x*sqrt(max(.03,1.-dot(l,l))),l.y,door.x*l.x));open*=t.a;}
 // Under the crown, and down in the grass.
 open*=1.-.34*smoothstep(.20,0.,${f(CROWN)}-own.y)*step(own.y,${f(CROWN-.0005)})*step(.02,own.z);open*=mix(.55,1.,smoothstep(.0,.55,own.y));
 vec3 light=mix(vec3(.50,.40,.50),vec3(.84,.88,.88),smoothstep(-1.,.6,m.y))*.74,gloss=vec3(0);
 for(int i=0;i<2;i++){vec3 L=normalize(vec3(-door.x*.85,.60,i==0?-.62:.5)),H=normalize(L+e);float s=max(0.,dot(m,H));light+=vec3(1.,.97,.92)*max(0.,dot(m,L))*(i==0?.50:.14);gloss+=(pow(s,90.)*.34+pow(s,16.)*.07)*(i==0?1.:.5);}
 // Light paint throws the light about in the carving, dark paint swallows it.
 vec3 c=paint*light*mix(vec3(pow(open,2.4)),vec3(pow(open,1.6)),paint);float rim=.035+.4*pow(1.-clamp(dot(m,e),0.,1.),5.);c+=(room_(reflect(-e,m))*rim+gloss)*open*open;
 c=grade(c)+spill(at)*(paint*.8+.05)*open;float d=fogged(distance(at,eye));o=vec4(grain(mix(c,gloom(d),d),.025),1);}`];
export function createCasings({gl,program}){const wood=program(...WOOD),dark=program(...SHADE),fill=(d,kind=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(kind,b);gl.bufferData(kind,d,gl.STATIC_DRAW);return b;};
 const read=(d,sizes)=>{const vao=gl.createVertexArray(),n=sizes.reduce((a,b)=>a+b);gl.bindVertexArray(vao);fill(new Float32Array(d));let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,n*4,o*4);o+=s;});return vao;};
 const {h,px}=carve();gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,7,gl.RGBA8,N,N);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.generateMipmap(gl.TEXTURE_2D);
 {const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);}
 // Finest first. From further off the flowers are flat and only shaded.
 const grids=[24,10,0].map(g=>{const {v,ix,bare}=build(h,g),vao=read(v,[3,3,3]);fill(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return {vao,n:ix.length,bare};});
 // What it darkens on the wall behind it, not across the opening.
 const dim=[],w=OUT,H=TOP/2,m=.5;for(const F of CASINGS)for(const [u0,u1,v0,v1] of [[-w-m,-DOOR.half,0,TOP+m],[DOOR.half,w+m,0,TOP+m],[-DOOR.half,DOOR.half,DOOR.h,TOP+m]])for(const k of [0,1,2,0,2,3]){const [u,y]=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]][k];dim.push(F.side*(HALF-.002),y,F.z+F.side*u,u,y-H,w,H);}
 const dims=read(dim,[3,4]);gl.bindVertexArray(null);const shown=[];
 return {
  // part: in the mirror, where the coarsest will do. From inside a room its own doorway still shows its lining.
  draw({set,inView,eye},part){shown.length=0;for(let i=0;i<CASINGS.length;i++){const F=CASINGS[i];if((eye[0]*F.side<HALF||Math.abs(eye[2]-F.z)<12)&&inView(F.side*HALF,TOP/2,F.z,REACH))shown.push(i);}if(!shown.length)return;
   set(wood);gl.uniform1i(wood.u.carved,UNIT);gl.uniform3f(wood.u.paint,...PAINT);
   for(const i of shown){const F=CASINGS[i],far=Math.hypot(eye[0]-F.side*HALF,Math.max(0,Math.abs(eye[2]-F.z)-OUT)),g=grids[part||far>5?2:far>2.2?1:0];gl.uniform2f(wood.u.door,F.side,F.z);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,F.lined?g.n:g.bare,gl.UNSIGNED_SHORT,0);}
   if(part)shown.length=0;},
  // After the wall.
  shade({set}){if(!shown.length)return;set(dark);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(dims);for(const i of shown)gl.drawArrays(gl.TRIANGLES,i*18,18);gl.depthMask(true);gl.disable(gl.BLEND);}};}
