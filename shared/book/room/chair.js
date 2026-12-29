// The chair at the desk, after the author's own: a big pink fleece chair in fat stitched pads, two deep at the back and the arms, on a chrome star with wheels.
// Its resting place, turn and size are CHAIR in shaders.js, which also throws its shadow (perched) and keeps the grass low under it.
// As you sit down it rolls in front of the desk and swivels around to slide in under you (slide below).
// Built as the chair sees itself: x to its left, y up, z the way it faces.
import {CHAIR,DESK} from './shaders.js';
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},f=n=>n.toFixed(4);
// Its shade is worked out at the corners, since the fleece covers every spot many times. The fleece is drawn as a stack of thin skins, each a little further out and with more holes than the one below. pile: how far out, 0 to 1.
const PROGRAM=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec2 a;uniform vec3 R,U,D;uniform vec2 tanF;uniform float pile;uniform vec2 star;out vec3 at,side,own,flat_;out vec2 q;out float far,lamp;
// The seat swivels on its post; the star with the wheels below turns by itself (star).
vec3 out_(vec3 p){vec2 t=v.y<.215?star:perch.zw;return vec3(p.x*t.x+p.z*t.y,p.y,p.z*t.x-p.x*t.y);}
void main(){own=v;flat_=abs(n);q=a;at=out_(v+n*(a.y<.5?pile*.026*(1.-.55*a.x):0.));at.xz+=chairAt();lamp=past(at);side=out_(n);vec3 r=at-eye;float z=dot(r,D);far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,side,own,flat_;in vec2 q;in float far,lamp;out vec4 o;uniform float pile,skins;uniform sampler2D fleeceT;
// The curls of the fleece: height, and the light on them.
vec2 curl(vec2 p){p+=pile*.007*vec2(sin(p.y*61.+p.x*23.),cos(p.x*67.-p.y*19.));return texture(fleeceT,p*4.2).rg;}
void main(){vec3 n=normalize(side),e=normalize(eye-at),c;if(dot(n,e)<0.&&q.y>.5)n=-n;float sun=max(0.,dot(n,SUN)),edge=1.-abs(dot(n,e)),low=smoothstep(.05,.45,at.y);
 if(q.y<.5){vec3 w=flat_*flat_;w*=w;w/=w.x+w.y+w.z;vec2 h=vec2(0);if(w.x>.02)h+=curl(own.yz)*w.x;if(w.y>.02)h+=curl(own.xz+.21)*w.y;if(w.z>.02)h+=curl(own.xy+.43)*w.z;
  float high=h.x,near=1.-smoothstep(1.6,4.6,far);if(skins>1.&&high<pile*mix(.72,1.,near))discard;
  // From further off the gaps are too small to see into, so they are no darker than soft shade.
  // One even pale blush; it is only a little darker deep between the curls and in the seams.
  float deep=skins>1.?mix(mix(.86,.5,near),mix(1.04,1.1,near),smoothstep(0.,.75,pile)):.8+.36*high;
  c=mix(vec3(.9,.66,.72),vec3(1.,.82,.835),deep)*deep;c*=mix(vec3(1),vec3(.72,.6,.66),q.x);c*=1.+(h.y-.5)*mix(.8,.55,near);
  // Light wraps softly around fleece, and its edge glows.
  float wrap=max(0.,dot(n,SUN)*.8+.2);vec3 l=vec3(.52,.53,.58)*(.72+.28*n.y)*mix(.5,1.,low)+vec3(.66,.57,.5)*wrap*lamp+vec3(.36,.13,.34)*max(0.,.5-n.y)*(1.-low);
  c*=l;c+=vec3(.3,.2,.22)*edge*edge*edge*(.25+.45*wrap*lamp);}
 else if(q.y<1.5){vec3 r=reflect(-e,n);float h=r.y+.1*sin(r.x*5.+at.y*9.);
  // Chrome: pale sky above, a hard dark line, the purple lawn below, and the lamp.
  c=mix(vec3(.3,.1,.31),vec3(.66,.36,.64),smoothstep(-1.,-.2,h));c=mix(c,vec3(.05,.05,.08),smoothstep(-.2,-.1,h));c=mix(c,vec3(.16,.19,.24),smoothstep(.0,.12,h));c=mix(c,vec3(.74,.85,.9),smoothstep(.16,.32,h));c=mix(c,vec3(1.),smoothstep(.5,.95,h));
  c*=mix(.5,1.,lamp)*mix(.6,1.,low);c+=vec3(1.,.93,.8)*pow(max(0.,dot(r,SUN)),60.)*(.25+.75*lamp);}
 else{c=q.y<2.5?vec3(.035,.035,.045):vec3(.86,.86,.88);c*=vec3(.6,.62,.68)*(.8+.4*n.y)+sun*lamp*vec3(1.,.9,.78);c+=vec3(.2,.21,.22)*pow(max(0.,dot(reflect(-e,n),SUN)),14.)*(.3+.7*lamp)+.05*edge*edge*edge;}
 float d=fogged(far);o=vec4(grain(mix(grade(c),gloom(d),d),.04),1);}`];
export function createChair({gl,program,fill}){
const p=program(...PROGRAM);
// Small round curls, evenly strewn: how high each spot is, and how much it faces the light.
{const N=256,M=15,d=new Uint8Array(N*N*2),rnd=(i,j,k)=>{const s=Math.sin(((i+M)%M)*127.1+((j+M)%M)*311.7+k*74.7)*43758.5453;return s-Math.floor(s);},high=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*M,v=y/N*M,i=Math.floor(u),j=Math.floor(v);let near=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)near=Math.min(near,Math.hypot(u-i-a-.5-(rnd(i+a,j+b,1)-.5)*.75,v-j-b-.5-(rnd(i+a,j+b,2)-.5)*.75));high[y*N+x]=Math.sqrt(Math.max(0,1-(near/1.02)**2));}
 // Loose strands: fine noise, a little blurred, eats into every curl.
 {const raw=Float32Array.from({length:N*N},(_,i)=>rnd(i%N*.37,(i/N|0)*.71,i%97)),soft=(x,y)=>{let t=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)t+=raw[(y+a+N)%N*N+(x+b+N)%N]*(a||b?1:2);return t/10;};for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=Math.max(0,Math.min(1,(soft(x,y)-.5)*2.6+.5));high[y*N+x]=Math.min(1,.06+high[y*N+x]*(.32+.75*k));}}
 for(let y=0,o=0;y<N;y++)for(let x=0;x<N;x++){const h=high[y*N+x];d[o++]=h*255;d[o++]=Math.max(0,Math.min(255,(.5+(h-high[(y+N-3)%N*N+(x+3)%N])*.6)*255));}
 gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,N,N,0,gl.RG,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}let pts=[],idx=[];
// A sheet over the given steps: at(i,j) gives the point and how deep in a seam it lies. Its light comes from its neighbors, so seams stay soft.
function sheet(us,vs,at,kind,turn=false){const W=us.length,H=vs.length,base=pts.length/8,P=us.map(u=>vs.map(v=>at(u,v)));
 for(let i=0;i<W;i++)for(let j=0;j<H;j++){const ring=kind.ring,l=i?P[i-1][j]:ring?P[W-2][j]:P[0][j],r=i<W-1?P[i+1][j]:ring?P[1][j]:P[i][j],d=P[i][Math.max(0,j-1)],u=P[i][Math.min(H-1,j+1)],x=[0,1,2].map(k=>r[k]-l[k]),y=[0,1,2].map(k=>u[k]-d[k]);
  const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=(Math.hypot(...n)||1)*(turn?-1:1);pts.push(P[i][j][0],P[i][j][1],P[i][j][2],n[0]/s,n[1]/s,n[2]/s,P[i][j][3]||0,kind.k);}
 for(let i=0;i<W-1;i++)for(let j=0;j<H-1;j++){const a=base+i*H+j,b=a+H;idx.push(a,b,b+1,a,b+1,a+1);}}
const FLEECE={k:0},CHROME={k:1,ring:true},BLACK={k:2,ring:true},WHITE={k:3,ring:true};
const even=(n,a=0,b=1)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
// Steps that crowd together at every seam.
const crowd=(seams,n)=>{const out=[seams[0]];for(let s=1;s<seams.length;s++){const a=seams[s-1],b=seams[s],m=Math.max(6,Math.round(n*(b-a)/2));for(let i=1;i<=m;i++)out.push(mix(a,b,.5-.5*Math.cos(i/m*Math.PI)));}return out;};
const swell=(x,seams)=>{for(let s=1;s<seams.length;s++)if(x<=seams[s]+1e-9){const a=seams[s-1],b=seams[s];return Math.max(0,(x-a)*(b-x)*4/((b-a)*(b-a)))**.42;}return 0;};
// A fat pad. wide(v): half its width along its height. seams: where it is stitched, across and along (along may differ from panel to panel). put: where it goes.
// round: how square its corners are.
function pad({wide,tall,thick,us=[-1,1],vs=[-1,1],rows=()=>vs,puff=.022,round=4,n=34,m=44,front=true,put}){const U=crowd(us,n),V=crowd(vs,m),
 at=s=>(u,v)=>{const norm=n=>(Math.abs(u)**n+Math.abs(v)**n)**(1/n),d=Math.max(Math.abs(u),Math.abs(v)),k=d?mix(1,norm(mix(8,120,smooth(.55,1,d)))/norm(round),smooth(.35,1,norm(8))):1,rim=Math.sqrt(Math.max(0,1-d**5)),sewn=s>0&&front,b=sewn?swell(u,us)*swell(v,rows(u)):1,fold=(1-smooth(.1,.6,rim))*.75;
   return [...put(u*k*wide(v*k),v*k*tall,s*(thick*rim+puff*(b-(sewn?.5:0))*rim),u*k,v*k),sewn?Math.max(fold,(1-smooth(0,.62,b))*.8*rim):fold];};
 // Some pads are laid down or mirrored: see which way is out.
 const o=put(0,0,0,0,0),[i,j,t]=[[.01,0,0],[0,.01,0],[0,0,.01]].map(q=>put(...q,0,0).map((n,k)=>n-o[k])),flip=t[0]*(i[1]*j[2]-i[2]*j[1])+t[1]*(i[2]*j[0]-i[0]*j[2])+t[2]*(i[0]*j[1]-i[1]*j[0])<0;
 sheet(U,V,at(1),FLEECE,flip);sheet(U,V,at(-1),FLEECE,!flip);}
// The back: a tall shield, widest at the shoulders, leaning back a little and curved around whoever sits in it.
const BACK=.17,shield=v=>.268+.05*smooth(-.5,.15,v)-.012*smooth(-.45,-1,v);
const lean=(mid,push,curve)=>(x,y,z)=>{const h=y+mid-CHAIR.seat+.06,b=.035*Math.sin(Math.min(1,h/.45)*Math.PI);return [x,mid+y*.985+z*BACK,CHAIR.back+push+b+z-h*BACK+curve*x*x];};
const tall=(CHAIR.h-.42)/2,mid=.42+tall,wings=[-1,-.12,1],middle=[-1,-.62,-.12,1];
pad({wide:v=>shield(v)*.985,tall:tall-.012,thick:.038,us:[-1,-.47,.47,1],vs:middle,rows:u=>Math.abs(u)<.47?middle:wings,puff:.026,round:3.6,n:36,m:46,put:lean(mid,.075,.75)});
pad({wide:v=>shield(v)*1.03,tall,thick:.045,puff:.02,round:3.6,n:16,m:22,front:false,put:lean(mid,-.012,.75)});
// The seat, stitched across near the back, its front edge rolling down.
pad({wide:v=>.262+.012*v,tall:.285,thick:.045,us:[-1,1],vs:[-1,-.34,1],puff:.03,round:5,n:22,m:30,put:(x,y,z)=>{const roll=smooth(.08,.32,y);return [x,CHAIR.seat-.062+z-.05*roll*roll+.02*(x/.26)**2,y+.035+z*.35*roll];}});
// The arms: two pads side by side that lean out, the outer one longer and lower.
for(const s of [-1,1])for(const [out,up,long,high,fat] of [[.283,.57,.232,.138,.034],[.347,.558,.24,.142,.034]])
 pad({wide:v=>long*(1+.05*v),tall:high,thick:fat,puff:.022,round:3.1,n:18,m:16,front:false,put:(x,y,z,u)=>{const lift=y+.13;return [s*(out+z+lift*lift*.95),up+y-.025*u*Math.abs(u)-z*lift*1.5,.06+x];}});
const pads=idx.length;
// Turned and bent metal: a tube around a line of points, each with its own width across and up.
const around=even(16);
function tube(line,kind,sides=around){const L=line.length,axis=line.map((_,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(L-1,i+1)],d=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...d)||1;return d.map(v=>v/l);});
 sheet(sides,line.map((_,j)=>j),(i,j)=>{const [x,y,z,a,b=a]=line[j],d=axis[j];let s=Math.abs(d[1])>.95?[1,0,0]:[d[2],0,-d[0]];const l=Math.hypot(...s);s=s.map(v=>v/l);const t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],c=Math.cos(i*TAU)*a,e=Math.sin(i*TAU)*b;return [x+s[0]*c+t[0]*e,y+s[1]*c+t[1]*e,z+s[2]*c+t[2]*e];},kind,true);}
const post=(rows,kind)=>tube(rows.map(([y,r])=>[0,y,0,Math.max(r,1e-4)]),kind,even(24));
post([[.13,0],[.13,.036],[.135,.041],[.2,.043],[.206,.04]],CHROME);post([[.204,.04],[.207,.052],[.222,.05],[.228,.034]],BLACK);post([[.225,.027],[.36,.027]],CHROME);post([[.352,.026],[.354,.033],[.4,.033]],BLACK);
// The works under the seat, and the two levers.
{const box=(x,y,z,a,b,c)=>tube([[x,y-b,z,1e-4],[x,y-b,z,a,c],[x,y+b,z,a,c],[x,y+b,z,1e-4]].map(([X,Y,Z,A,B=A])=>[X,Y,Z,A,B]),{k:2,ring:true},even(12));box(0,.396,0,.15,.014,.17);box(0,.38,-.02,.07,.02,.1);
 for(const [z,l] of [[.05,.3],[-.05,.27]])tube([[.05,.378,z,.006],[.16,.37,z,.006],[l-.1,.36,z,.007],[l-.03,.345,z*1.1,.011,.007],[l,.337,z*1.15,.012,.006],[l+.004,.336,z*1.15,1e-4]],BLACK,even(8));}
// Five arched legs, each on a pair of wheels with a pale ring.
for(let k=0;k<5;k++){const a=k*TAU/5+.3,c=Math.cos(a),s=Math.sin(a),go=(r,y,...w)=>[c*r,y,s*r,...w];
 tube([go(.03,.168,.017,.02),go(.09,.176,.018,.019),go(.15,.18,.02,.018),go(.21,.176,.022,.017),go(.26,.163,.023,.017),go(.295,.14,.022,.017),go(.313,.11,.02,.016),go(.318,.082,.018,.014),go(.318,.074,1e-4)],CHROME);
 // The wheels have swiveled every which way.
 const w=a+[.9,-.5,1.9,.3,-1.2][k],x=Math.cos(w),z=Math.sin(w),hub=[c*.318+z*.012,.034,s*.318-x*.012],roll=(rows,kind)=>tube(rows.map(([d,r])=>[hub[0]+x*d,hub[1],hub[2]+z*d,Math.max(r,1e-4)]),kind,even(20));
 roll([[-.031,.02],[-.03,.03],[-.024,.034],[-.005,.034],[-.004,.026],[.004,.026],[.005,.034],[.024,.034],[.03,.03],[.031,.02]],BLACK);
 for(const d of [-1,1]){roll([[d*.029,.031],[d*.0335,.029],[d*.034,.022],[d*.031,.021]],WHITE);roll([[d*.031,.022],[d*.033,.017],[d*.034,0]],BLACK);}
 tube([[hub[0]-x*.02,.066,hub[2]-z*.02,1e-4],[hub[0]-x*.02,.066,hub[2]-z*.02,.02,.008],[hub[0]+x*.02,.066,hub[2]+z*.02,.02,.008],[hub[0]+x*.02,.066,hub[2]+z*.02,1e-4]],BLACK,even(10));}
const vao=gl.createVertexArray(),n=idx.length;gl.bindVertexArray(vao);fill(pts);[[3,0],[3,12],[2,24]].forEach(([size,at],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,32,at);});
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);gl.bindVertexArray(null);pts=idx=null;
// at: where it is now. slide(k): how far you are in sitting down, 0 to 1; 0 is its resting place. middle: where you sit along the desk.
const at={x:0,z:0,turn:0,star:0};
return {tris:n/3,at,
 slide(k,deep,middle=0){const go=smooth(.03,.56,k),spin=smooth(.05,.64,k);
  // It swings out a little on the way, so nothing of it touches the desk while it turns, and comes in once it faces the desk.
  at.x=DESK.x+mix(CHAIR.x,middle,go);at.z=DESK.z+deep/2+mix(CHAIR.out,.4,smooth(.45,.75,k))+.2*Math.sin(Math.PI*smooth(.03,.75,k));
  at.turn=mix(CHAIR.turn,Math.PI,spin);at.star=CHAIR.turn+1.1*go;},
 // near: how far off you are. The fleece gets its skins only up close; in the mirror and from afar one is enough.
 draw(set,{near,thick,part}){set(p);gl.uniform1i(p.u.fleeceT,12);gl.uniform2f(p.u.star,Math.cos(at.star),Math.sin(at.star));gl.bindVertexArray(vao);const skins=part||near>6?1:Math.max(3,Math.round((near<2?14:near<3.2?9:6)*Math.min(1,thick+.1)));gl.uniform1f(p.u.skins,skins);
  // The outermost first: what it covers is not painted again.
  for(let i=skins-1;i>0;i--){gl.uniform1f(p.u.pile,i/(skins-1));gl.drawElements(gl.TRIANGLES,pads,gl.UNSIGNED_INT,0);}gl.uniform1f(p.u.pile,skins>1?0:.45);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,0);}};}
