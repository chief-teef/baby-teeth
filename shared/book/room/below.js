// Where the hole in the bounce house room lets you out, and the two ways that are not walked: the fall, and the door back to the desk.
// The place is the author's own picture: a grassy hill at night, pink steps up to a white door that stands on its own, a copper alarm clock
// beside it, and one purple cloud over bands of light. You come down out of the cloud. The sky is baked from the picture (scripts/room/below-sky.mjs).
import {EYE,DOOR} from './shaders.js';
import {TRAIL} from './trail.js';
const f=n=>n.toFixed(4),Z=DOOR.z;
// Metres. It lies far off along x, so nothing of the other rooms is ever in the way. The door faces -x; you land looking at it.
const DX=100,GATE={half:.525,h:2.3,thick:.07},TOP=2.6,FOOT=9.2,STEPS={n:13,deep:.5,shift:.24,half:.72,x:DX-.5,z:Z+.1},CLOCK={x:DX-.42,z:Z-.86,r:.27};
// The door as something light comes around (beams.js).
export const FRONT={x:DX,z:Z,low:TOP,half:GATE.half,h:GATE.h};
export const LAND={x:DX-10,z:Z+1.1},UNDER=[DX-12,DX+8,Z-9,Z+9],isBelow=x=>x>60&&x<200;
// What you walk around: middle and half size, as controls.js wants them.
export const SOLID=[{x:DX+.03,z:Z,bx:.3,bz:GATE.half+.22},{x:CLOCK.x,z:CLOCK.z,bx:.36,bz:.42}];
// The hill, once for walking and once for the graphics chip. Past its foot the ground falls away, so the sky begins at a near edge.
const hill=(x,z)=>{const r=Math.hypot(x-DX,z-Z),k=Math.min(1,Math.max(0,(r-.8)/FOOT)),e=Math.min(1,Math.max(0,(r-2)/6));return TOP*(1-k*k*(3-2*k))+.13*Math.sin(x*.55+1)*Math.sin(z*.47)*e*e*(3-2*e)-.012*Math.max(0,r-9)**2;};
export const DOORSTEP=`vec2(${f(DX)},${f(Z)})`;
export const GROUND=`float hill(vec2 p){float r=length(p-vec2(${f(DX)},${f(Z)})),far=max(0.,r-9.);return ${f(TOP)}*(1.-smoothstep(0.,1.,(r-.8)/${f(FOOT)}))+.13*sin(p.x*.55+1.)*sin(p.y*.47)*smoothstep(2.,8.,r)-.012*far*far;}
// The lawn's color at a spot: green in drifts, grey between them, as in the picture. up: 0 at the roots, 1 at the tips.
vec3 turfs(vec2 p,float up,float one){vec4 m=textureLod(lawnS,p/21.,one),k=textureLod(lawnS,p/7.+.3,one);float g=smoothstep(.36,.62,m.r*.65+k.g*.35),r=length(p-vec2(${f(DX)},${f(Z)}));vec3 c=mix(vec3(.19,.215,.2),vec3(.1,.5,.13),g*.9)*(.55+.9*k.b);
 c=mix(c*.2,c*1.25,up);c+=vec3(.05,.07,.2)*up*exp(-r*.16);c*=mix(1.,.5,smoothstep(5.,14.,r));return c*mix(1.,.25,smoothstep(13.,20.,r));}`;
const stepTop=Array.from({length:STEPS.n},(_,i)=>hill(STEPS.x-i*STEPS.deep,STEPS.z+STEPS.shift*i)+.04),stepAt=(x,z)=>{const i=Math.floor((STEPS.x-x)/STEPS.deep);return i>=0&&i<STEPS.n&&Math.abs(z-STEPS.z-STEPS.shift*i)<STEPS.half+.1?i:-1;};
export const ground=(x,z)=>{const i=stepAt(x,z);return i<0?hill(x,z):Math.max(hill(x,z),stepTop[i]);};
// Is there room for the camera here? Over the tips of the grass, and outside the door and the clock.
export const clearBelow=(x,y,z)=>y>ground(x,z)+.38&&!(Math.abs(x-DX)<.3&&Math.abs(z-Z)<GATE.half+.25&&y<TOP+GATE.h+.25)&&!(Math.hypot(x-CLOCK.x,z-CLOCK.z)<.55&&y<TOP+1.1);
const HX=DX+GATE.thick/2,HZ=Z+GATE.half,TILT=-.16;
const PLACE=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 puff,poke;out vec3 at,pos,nor;flat out int kind;
void main(){at=v;nor=n;kind=int(a+.5);vec3 p=v;
 // poke: how the clock leans, across and forwards, and how its bells shake on their stems.
 if(kind>4&&kind<8){float h=max(0.,v.y-puff.w+${f(CLOCK.r+.05)});p.xz+=vec2(poke.y,poke.x)*h;p.y-=.5*dot(poke.xy,poke.xy)*h+poke.x*(v.z-${f(CLOCK.z)});p.z+=poke.z*max(0.,h-${f(CLOCK.r*2.2)});}
 if(kind==3){float t=puff.x*1.8,C=cos(t),S=-sin(t);vec2 r=v.xz-vec2(${f(HX)},${f(HZ)});p.xz=vec2(${f(HX)},${f(HZ)})+vec2(r.x*C+r.y*S,r.y*C-r.x*S);nor.xz=vec2(n.x*C+n.z*S,n.z*C-n.x*S);}
 pos=p;vec3 r=p-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,
`in vec3 at,pos,nor;flat in int kind;out vec4 o;uniform vec4 puff,feet;uniform vec2 lifts;uniform sampler2D sideT;${GROUND}
// Where the person stands and where each boot touches, the ground is darker.
float trod(){vec2 a=at.xz-feet.xy,b=at.xz-feet.zw,w=at.xz-who.xy;return 1.-who.z*min(.85,.42*exp(-dot(w,w)*7.)+.7*lifts.x*exp(-dot(a,a)*60.)+.7*lifts.y*exp(-dot(b,b)*60.));}
float box(vec2 p,vec2 c,vec2 s){vec2 d=abs(p-c)-s;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float cover(float d){float a=fwidth(d)+1e-4;return 1.-smoothstep(-a,a,d);}
void main(){float side=at.z-${f(Z)},base=${f(TOP)},y=at.y-base;vec3 c,n=normalize(nor),e=normalize(eye-pos);
 // The sky's blue from above and behind the door, a little pink from the right.
 vec3 sky=vec3(.72,.72,.86)+vec3(.1,.12,.3)*n.y+vec3(.22,.05,.12)*max(0.,n.z);
 if(kind==1){float far=length(pos-eye);c=turfs(at.xz,mix(.06,.4,smoothstep(3.,14.,far)),min(4.,far*.12))*trod();}
 else if(kind==2){bool top=n.y>.5;vec4 m=textureLod(lawnS,at.xz*.11+at.y*.07,0.),k=textureLod(lawnS,at.xz*.43+.2+at.y*.3,0.);float vein=1.-smoothstep(.0,.09,abs(m.r+.35*k.g-.67));
  c=top?mix(vec3(.72,.2,.62),vec3(.93,.5,.84),k.r*.75+.3*vein):mix(vec3(.4,.05,.4),vec3(.56,.1,.52),k.r);c=mix(c,vec3(1.,.68,.93),vein*(top?.4:.12));
  float i=(${f(STEPS.x)}-at.x)/${f(STEPS.deep)},u=top?fract(i):1.;if(top){c=mix(c,vec3(1.,.72,.95),smoothstep(.93,.985,u)*.75);c*=.72+.28*smoothstep(0.,.3,u);c*=trod();}else c*=n.x<-.5?1.:.6;}
 // The door: white and peach, smoked dark towards its edges, six panes that hold the colors of the sky.
 else if(kind==3){vec2 p=vec2(side,y);bool flat_=abs(n.x)>.5||abs(nor.x)+abs(nor.z)>.5&&abs(abs(at.x-${f(DX+GATE.thick/2)})-${f(GATE.thick/2)})<.0005;vec4 m=textureLod(lawnS,p*.13+.4,0.);c=mix(vec3(.93,.87,.86),vec3(.99,.84,.77),smoothstep(.45,.7,m.r));
  float edge=min(min(side+${f(GATE.half)},(${f(GATE.half)}-side)*2.2),min(y*1.5,(${f(GATE.h)}-y)*1.4))+(m.g-.5)*.08;c*=mix(vec3(.3,.29,.3),vec3(1),smoothstep(-.05,.27,edge));c=mix(c,vec3(1.,.74,.5),smoothstep(.09,.0,abs(side-.45))*.5*smoothstep(.2,.8,y));
  if(flat_){for(int i=0;i<6;i++){float right=float(i&1),row=float(i>>1);vec2 mid=vec2(mix(-.155,.215,right),row<.5?1.81:row<1.5?1.27:.45),half_=vec2(.122,row<.5?.215:row<1.5?.255:.235);float d=box(p,mid,half_);if(d>.05)continue;vec2 q=(p-mid)/half_;
    c*=1.-.45*smoothstep(.05,0.,d);c=mix(c,vec3(.2,.2,.21),cover(d));c=mix(c,vec3(.56,.57,.56),cover(d+.016));c=mix(c,vec3(.4,.42,.42),cover(d+.032));
    // The panes shift as you move, like the sheen on a bubble.
    float s=q.y*.8+q.x*.4+dot(e,vec3(0,2.2,2.6))+row*1.7+right*2.3+.25*sin(time*.5+row+right*2.);vec3 k=mix(vec3(.38,.3,.95),vec3(.72,.3,.92),.5+.5*sin(s*2.1));k=mix(k,vec3(.3,.72,.85),smoothstep(.45,1.,sin(s*1.6+1.4)));if(row>1.5)k=mix(vec3(.62,.62,.64),vec3(1.,.6,1.),smoothstep(1.1,.1,length(q-vec2(.35-.3*right,.1))));
    c=mix(c,mix(c,k,.85),cover(d+.034)*smoothstep(1.25,.35,abs(q.y+(row<.5?.4:0.)))); }
   float key=min(length(p-vec2(-.375,.965))-.027,box(p,vec2(-.375,.918),vec2(.011+.12*max(0.,.93-y),.034)));c=mix(c,vec3(.02),cover(key));}
  else c*=.55;c*=mix(vec3(1),sky,.4);}
 // Through the open door: the endless room's own clouds, bright, and its grass at the bottom.
 else if(kind==4){
  // The door swings away behind this opening, so wherever the line of sight still meets it, it hides what is beyond.
  float t=puff.x*1.8;vec2 l=vec2(sin(t),-cos(t)),w=normalize(at.xz-eye.xz),h=vec2(${f(HX)},${f(HZ)})-at.xz;float k=w.x*l.y-w.y*l.x;if(abs(k)>1e-4){float go=(h.x*l.y-h.y*l.x)/k,on=(h.x*w.y-h.y*w.x)/k;if(go>-.04&&on>0.&&on<${f(GATE.half*2)})discard;}
  vec3 d=-e,p=at+d*(1.6/max(.25,abs(d.x)));c=texture(sideT,vec2(p.z/11.+.2,clamp(.62-(p.y-base-1.)/5.,0.,1.))).rgb*.88;c=mix(c,vec3(.72,.32,.68),smoothstep(.75,.2,p.y-base+.12*sin(p.z*23.)*sin(p.z*9.)));}
 // The clock: copper, with a grey face that glows green at one side.
 else if(kind==5){float h=.5+.5*dot(n,normalize(vec3(-.5,.75,-.4))),g=pow(max(0.,dot(reflect(-e,n),normalize(vec3(-.55,.7,-.3)))),14.);c=mix(vec3(.42,.16,.11),vec3(.95,.55,.38),h*h*1.15)+vec3(1.,.82,.7)*g*.6;c+=vec3(.12,.12,.4)*pow(1.-max(0.,dot(n,e)),3.);}
 else if(kind==7){c=vec3(.13,.13,.16)+.35*pow(max(0.,dot(n,e)),6.);}
 else{vec2 p=at.zy-vec2(${f(CLOCK.z)},puff.w);float C=cos(${f(TILT)}),S=sin(${f(TILT)});p=vec2(p.x*C+p.y*S,p.y*C-p.x*S)/${f(CLOCK.r)};float r=length(p);c=mix(vec3(.62,.63,.62),vec3(.2,.21,.22),smoothstep(.15,.95,r));c=mix(c,vec3(.35,.9,.5),smoothstep(.75,.05,length(p-vec2(.42,-.12)))*.85);c=mix(c,vec3(.86),cover(length(p-vec2(-.3,.42))-.12)*.18);
  // Its two hands, set as in the picture, and one thin one that ticks.
  float a=floor(time)*.10472+.10472*smoothstep(0.,.12,fract(time));vec2 s=vec2(sin(a),cos(a)),h1=vec2(.72,.69),h2=vec2(.93,-.36);
  #define HAND(h,l,w) (length(p-(h)*clamp(dot(p,h),0.,l))-(w))
  c=mix(c,vec3(.2,.42,.28),cover(HAND(s,.7,.008)));c=mix(c,vec3(.02),cover(min(min(HAND(h1,.62,.02),HAND(h2,.42,.024)),r-.065)));}
 if(kind!=4)c*=.94+.06*puff.x;o=vec4(grain(c,.06),1);}`];
// The sky, painted last behind everything: the picture where it was painted, and its dark and its bands of light going on all around.
const SKY=['layout(location=0) in vec2 v;void main(){gl_Position=vec4(v,1,1);}',`out vec4 o;uniform vec3 R,U,D;uniform vec2 tanF;uniform sampler2D skyT;
void main(){vec2 q=gl_FragCoord.xy/size*2.-1.;vec3 d=normalize(D+R*q.x*tanF.x+U*q.y*tanF.y);float turn=atan(d.z,d.x),up=asin(clamp(d.y,-1.,1.));vec2 p=vec2(turn,up)*57.29578;
 // Around the back there is no seam: noise is read off the direction itself.
 float a=textureLod(lawnS,d.xy*.09+d.z*.05+.2,2.).r,b=textureLod(lawnS,d.zy*.1+d.x*.04+vec2(time*.0006,.6),2.).a,m=textureLod(lawnS,d.xz*.12+d.y*.1,1.).r;
 vec3 c=vec3(.115,.115,.125)*(.75+.6*m);float bow=p.y-17.-9.*sin(turn*1.+.4)-8.*(a-.5)+2.*sin(time*.11+turn*2.);
 c+=vec3(.13,.13,.5)*exp(-bow*bow/260.)*(.25+.5*b)+vec3(.02,.3,.42)*exp(-pow(bow-1.,2.)/34.)*smoothstep(.35,.75,b)*.35+vec3(.45,.07,.33)*exp(-pow(bow+11.,2.)/50.)*smoothstep(.45,.8,a)*.6;
 // The picture itself, drifting very slightly, as mist does.
 vec2 u=vec2(p.x/96.+.5,(59.6-p.y)/67.6)+vec2(sin(time*.13+p.y*.09),sin(time*.17+p.x*.07))*.0035;if(abs(p.x)<60.){vec4 t=textureLod(skyT,clamp(u,0.,1.),0.);float in_=step(abs(u.x-.5),.5)*step(0.,u.y);c=mix(c,t.rgb*1.04,t.a*in_);}
 // Specks, as if the paper showed through.
 c+=vec3(.2,.2,.24)*step(.9965,texelFetch(grainS,ivec2(floor(vec2(p.x*7.,p.y*7.)))&255,0).r)*.6;o=vec4(grain(c,.05),1);}`];
const BLADES=[GROUND+TRAIL+`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;uniform vec3 R,U,D;uniform vec2 tanF,span;uniform vec4 puff;out vec3 col;
void main(){vec2 g=a.xy+span,away=g-eye.xz;float dist=length(away),t=v.y,u=(${f(STEPS.x)}-g.x)/${f(STEPS.deep)};
 bool off=dist>puff.x||u>-.9&&u<${f(STEPS.n+.15)}&&abs(g.y-${f(STEPS.z)}-${f(STEPS.shift)}*max(floor(u),0.))<${f(STEPS.half+.03)}||abs(g.x-${f(DX+.03)})<.07&&abs(g.y-${f(Z)})<${f(GATE.half)}||length(g-vec2(${f(CLOCK.x)},${f(CLOCK.z)}))<.2;
 if(off||length(g-vec2(${f(DX)},${f(Z)}))>19.){gl_Position=vec4(2,2,2,1);return;}
 // The fine blades near you give way to the wide ones one at a time, and get wider themselves as they thin out: ending together they drew a ring that came along with you.
 float far=step(.1,puff.y),left=mix(clamp((1.-dist/puff.x)/.75,0.,1.),1.,far),ends=mix(puff.x,puff.y,far)*(.25+.75*fract(b.w*17.));if(mix(dist-ends,ends-dist,far)>0.){gl_Position=vec4(2,2,2,1);return;}
 vec4 m=textureLod(lawnS,g/21.,0.);float w=wind(g).x,h=a.z*(.65+.8*m.g)*mix(smoothstep(ends,ends*.8,dist),smoothstep(ends,ends*1.25,dist),far),push=smoothstep(.3,.85,w),
  // There is always a breeze: long waves roll over the hill, gusts ride on top, and every blade flutters a little by itself.
  wave=sin(dot(g,vec2(.35,.95))*1.15-time*2.1+2.*m.r)*.6+sin(dot(g,vec2(-.3,.8))*2.3-time*3.1)*.4,blow=.24+.5*push+(.15+.1*push)*wave+(.05+.07*push)*sin(time*(3.+b.w*2.6)+b.w*40.);
 vec2 lean=vec2(cos(a.w),sin(a.w))*b.z+vec2(.25,.9)*blow+normalize(away+1e-4)*1.2*exp(-dist*dist*2.6)*smoothstep(1.3,.8,eye.y-hill(g));
 vec2 by=g-who.xy;lean+=normalize(by+1e-4)*1.3*who.z*exp(-dot(by,by)*9.);
 // Where you just were it is still getting up again.
 vec2 path=trail(g);float down=min(1.,length(path));lean+=path*1.6;h*=1.-.25*down;float bend=min(length(lean),1.4),q=bend*t;vec2 dir=lean/max(length(lean),1e-4);
 vec3 p=vec3(g.x,hill(g)-.01,g.y)+vec3(dir.x*sin(q),cos(q*.9),dir.y*sin(q))*h*t+normalize(R+.5*vec3(cos(a.w*3.),0,sin(a.w*3.)))*v.x*max(b.x/max(left,.45),dist*tanF.y/size.y*.5)*(1.-t*t*.96);
 vec3 r=p-eye;float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);
 float one=1.-smoothstep(6.,18.,dist);col=turfs(g,t*(.45+.55*t),0.)*(1.-.25*who.z*exp(-dot(by,by)*7.)*(1.-t*.5))*(1.-.2*down*(1.-.4*t))*(1.+(b.y*1.5+step(.9,b.w)*.7*t)*one);}`,'in vec3 col;out vec4 o;void main(){o=vec4(grain(col,.045),1);}'];
const CY=hill(CLOCK.x,CLOCK.z)+CLOCK.r+.05;
function build(){const d=[],tri=(k,p,n)=>{for(let i=0;i<3;i++)d.push(...p[i],...n[i],k);},quad=(k,p,n)=>{const N=Array.isArray(n[0])?n:[n,n,n,n];for(const [a,b,c] of [[0,1,2],[0,2,3]])tri(k,[p[a],p[b],p[c]],[N[a],N[b],N[c]]);};
 const box=(k,a,b,y0,y1,c,e)=>{for(const [x,s] of [[a,-1],[b,1]])quad(k,[[x,y0,c],[x,y0,e],[x,y1,e],[x,y1,c]],[s,0,0]);for(const [z,s] of [[c,-1],[e,1]])quad(k,[[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z]],[0,0,s]);for(const [y,s] of [[y0,-1],[y1,1]])quad(k,[[a,y,c],[b,y,c],[b,y,e],[a,y,e]],[0,s,0]);};
 const y=TOP,G=GATE.half;box(3,DX,DX+GATE.thick,y-.06,y+GATE.h,Z-G,Z+G);quad(4,[[HX,y-.05,Z-G+.01],[HX,y-.05,Z+G-.01],[HX,y+GATE.h-.01,Z+G-.01],[HX,y+GATE.h-.01,Z-G+.01]],[-1,0,0]);
 stepTop.forEach((t,i)=>{const x=STEPS.x-i*STEPS.deep,z=STEPS.z+STEPS.shift*i;box(2,x-STEPS.deep,x+(i?.02:.4),t-1,t,z-STEPS.half,z+STEPS.half);});
 // The clock is built around its own middle, facing -x, then leaned over. put: along its axis, across, up.
 const C=Math.cos(TILT),S=Math.sin(TILT),put=([a,b,c])=>[CLOCK.x+a,CY+b*S+c*C,CLOCK.z+b*C-c*S],dir=([a,b,c])=>[a,b*S+c*C,b*C-c*S];
 const sheet=(k,I,J,at)=>{const g=(i,j)=>{const o=at(i/I,j/J);return [put(o[0]),dir(o[1])];};for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)];quad(k,a.map(n=>n[0]),a.map(n=>n[1]));}},T=Math.PI*2,r=CLOCK.r;
 // Case: a rounded drum with a fat rim. Face, back, two bells on stems, a handle between them, two feet.
 const ring=[[-.1,.93],[-.135,.98],[-.13,1.08],[-.08,1.15],[0,1.17],[.08,1.12],[.13,.95],[.15,.6],[.155,0]];sheet(5,40,8,(s,v)=>{const j=Math.round(v*8),[a,b]=ring[j],p=ring[Math.max(0,j-1)],q=ring[Math.min(8,j+1)],nx=-(q[1]-p[1])*r,nr=q[0]-p[0],l=Math.hypot(nx,nr)||1,A=s*T;return [[a,Math.cos(A)*b*r,Math.sin(A)*b*r],[nx/l,Math.cos(A)*nr/l,Math.sin(A)*nr/l]];});
 sheet(6,40,1,(s,v)=>[[-.1,Math.cos(s*T)*v*.95*r,Math.sin(s*T)*v*.95*r],[-1,0,0]]);
 const ball=(k,c,R,lean,lo)=>sheet(k,20,8,(s,v)=>{const g=lo+(1-lo)*v,A=s*T,h=Math.sin(g*Math.PI/2),w=Math.cos(g*Math.PI/2),x=Math.cos(A)*w,b=Math.sin(A)*w,B=b*Math.cos(lean)+h*Math.sin(lean),H=h*Math.cos(lean)-b*Math.sin(lean);return [[c[0]+x*R,c[1]+B*R,c[2]+H*R],[x,B,H]];});
 const rod=(k,p,q,w)=>{const v=q.map((n,i)=>n-p[i]),l=Math.hypot(...v),u=v.map(n=>n/l),a=[1,0,0],b=[0,u[2],-u[1]];sheet(k,8,1,(s,t)=>{const n=a.map((m,i)=>m*Math.cos(s*T)+b[i]*Math.sin(s*T));return [p.map((m,i)=>m+v[i]*t+n[i]*w),n];});};
 for(const s of [-1,1]){const l=s*.6,c=[0,Math.sin(l)*r*1.42,Math.cos(l)*r*1.42];rod(7,[0,Math.sin(l)*r,Math.cos(l)*r],c,.012);ball(5,c,.105,l,0);sheet(5,20,1,(q,v)=>{const A=q*T,b=Math.sin(A)*.105*v,x=Math.cos(A)*.105*v;return [[x,c[1]+b*Math.cos(l),c[2]-b*Math.sin(l)],[0,-Math.sin(l),-Math.cos(l)]];});ball(5,[0,Math.sin(l)*(r*1.42+.105),Math.cos(l)*(r*1.42+.105)],.02,0,-1);rod(5,[0,s*.13,-.24],[0,s*.2,-.36],.02);}
 for(let i=0;i<8;i++){const g=k=>{const A=(k/8-.5)*1.9;return [0,Math.sin(A)*.15,r*1.42+.05+Math.cos(A)*.13];};rod(7,g(i),g(i+1),.009);}
 return d;}
function land(){const d=[],N=72,W=44,g=(i,j)=>{const x=DX+(i/N-.5)*W,z=Z+(j/N-.5)*W;return [x,hill(x,z),z];};for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)];for(const k of [0,1,2,0,2,3])d.push(...q[k],0,1,0,1);}return d;}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},mix=(a,b,k)=>a+(b-a)*k;
// The way down the hole, in seconds: the leap to its middle, the drop, the glide to the grass, and the give as you land.
const FALL={leap:.55,drop:1.35,glide:2.1,give:.5};
// dark: the sheet over the picture that covers the change of place. beside(): where you stand once you are back at the desk.
export function createBelow({gl,program,fill,quad,rnd,you,dark,pit,beside,aside}){const place=program(...PLACE),sky=program(...SKY),blades=program(...BLADES);
 const mesh=d=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);fill(d);for(const [i,n,at] of [[0,3,0],[1,3,12],[2,1,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,at);}return {vao,n:d.length/7};},things=mesh(build()),floor=mesh(land());
 // Two lawns, in tiles that hop along with you: fine blades close by, broader ones out to the edge of the hill.
 const lite=matchMedia('(pointer:coarse)').matches?.45:1,lawn=(count,W,n,wide,lo,hi,seg,from)=>{const each=count*lite/(n*n)|0,d=[],tiles=[],s=[],A=(a,b)=>a+(b-a)*rnd(),c=W/n;for(let i=0;i<seg;i++)s.push(-1,i/seg,1,i/seg);s.push(0,1);
  for(let i=0;i<n*n;i++){const x=(i%n+.5)*c,z=((i/n|0)+.5)*c;tiles.push([x,z]);for(let k=0;k<each;k++)d.push(x+A(-.5,.5)*c,z+A(-.5,.5)*c,A(lo,hi),A(0,6.283),wide*A(.6,1.4),A(-.24,.27),A(.05,.7),rnd());}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);fill(s);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const b=fill(d);for(const i of [1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1);}return {vao,b,tiles,each,W,c,from,n:s.length/2};},
  lawns=[lawn(30000,8,6,.006,.12,.3,3,0),lawn(52000,34,12,.013,.16,.36,2,10/3)];
 // What the wind and you do to things. Each is a spring that finds its own way back to rest.
 const spring=()=>({x:0,v:0}),pull=(s,to,k,drag,dt)=>{s.v+=((to-s.x)*k-s.v*drag)*dt;s.x+=s.v*dt;},door=spring(),lean=spring(),nod=spring(),bells=spring();let clock=0,held=[false,false],quick=[0,0];
 const calmDown=()=>{for(const s of [door,lean,nod,bells])s.x=s.v=0;held=[false,false];};
 let trip=null,open=0;const shade=n=>{dark.style.opacity=n;dark.hidden=!n;};
 // The short way round to a direction.
 const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k,stand=()=>EYE+ground(you.x,you.z);
 const down=()=>{Object.assign(you,{x:LAND.x,z:LAND.z,yaw:Math.PI/2-.06+aside(),pitch:.21});you.y=stand();},home=()=>{open=0;calmDown();Object.assign(you,beside());};
 // Each returns true once you have arrived. t: seconds since you pressed.
 const ways={
  hole(t,from){const {leap:A,drop:B,glide:C,give}=FALL,END=A+B+C+give;
   if(t<A){const k=ease(t/A);you.x=mix(from.x,pit.x,k);you.z=mix(from.z,pit.z,k);you.y=EYE+Math.sin(k*Math.PI)*.16;you.pitch=mix(from.pitch,-1.15,k);}
   else if(t<A+B){const k=(t-A)/B;you.x=pit.x;you.z=pit.z;you.y=EYE-3.9*k*k;you.yaw=from.yaw+k*k*.7;you.pitch=-1.15;shade(ease((k-.5)/.45));}
   // Out of the cloud: the whole hill below you first, then the door as you come down.
   else{const s=t-A-B,k=Math.min(1,s/C);down();const look=you.pitch;you.y+=15*(1-k)*(1-k*.25);you.x-=2.5*(1-k);you.pitch=mix(-.62,look,ease((s-.7)/1.7));if(s>C)you.y-=.26*Math.sin(Math.min(1,(s-C)/.5)*Math.PI);shade(1-ease(s/.7));}
   return t>=END;},
  door(t,from){const A=1.45;if(t<A){open=ease(t/.95);you.x=mix(from.x,DX-.12,ease((t-.45)/1));you.z=mix(from.z,Z,ease(t/.8));you.y=mix(from.y,EYE+TOP+.05,ease(t/.9));you.yaw=turn(from.yaw,Math.PI/2,ease(t/.6));you.pitch=mix(from.pitch,0,ease(t/.8));shade(ease((t-.85)/.55));}else{home();shade(1-ease((t-A)/.6));}return t>=A+.6;},
 };
 // Without movement: only a change of picture behind the sheet.
 const calmly=(t,arrive)=>{if(t<.25)shade(t/.25);else{arrive();shade(1-ease((t-.25)/.3));}return t>=.55;};
 return {
  // What a press would do from here: 'hole' at its rim, 'door' in front of the door, or nothing.
  spot(){if(isBelow(you.x))return you.x<DX&&Math.hypot(you.x-DX,you.z-Z)<1.7?'door':'';return Math.hypot((you.x-pit.x)/(pit.a+.75),(you.z-pit.z)/(pit.b+.75))<1?'hole':'';},
  moves:()=>({door:door.x,lean:lean.x,nod:nod.x,bells:bells.x}),
  // The breeze and your bumps, while you are down here.
  move(dt,still){if(!isBelow(you.x))return;if(still){calmDown();return;}const was=clock;clock+=dt;const gust=Math.max(0,Math.sin(clock*.61)+.6*Math.sin(clock*1.07+1)-.45);
   SOLID.forEach((o,i)=>{const dx=you.x-o.x,dz=you.z-o.z,touch=Math.abs(dx)<o.bx+.03&&Math.abs(dz)<o.bz+.03;if(touch&&!held[i]){const [vx,vz]=quick,hard=Math.min(1,.35+Math.hypot(vx,vz)/4);if(i){lean.v-=Math.sign(dz)*hard*.9*Math.min(1,Math.abs(dz)/o.bz);nod.v-=Math.sign(dx)*hard*.9*Math.min(1,Math.abs(dx)/o.bx);bells.v+=hard*5;}else door.v+=hard*(dx<0?.75:.3);}held[i]=touch;if(!touch&&!held[1-i])quick=[you.vx,you.vz];});
   // The clock ticks, and its bells feel it.
   if(Math.floor(clock)!==Math.floor(was))bells.v+=.35;
   for(let i=0;i<4;i++){const h=dt/4;
    // A loose latch: gusts push the door a crack open, and it knocks shut again.
    pull(door,0,34,1.5,h);door.v+=gust*(.55+.45*Math.sin(clock*5.3))*1.5*h;if(door.x<0){door.x=0;door.v=Math.abs(door.v)*.35;if(door.v<.02)door.v=0;}if(door.x>.16){door.x=.16;door.v=0;}
    pull(lean,gust*.012,70,2.2,h);pull(nod,0,85,2.4,h);pull(bells,0,900,5,h);}},
  // Keeps your feet on the hill and the steps.
  // While you walk, the steps count as one even slope (taken over the depth of one step), or you would be thrown up at every edge.
  climb(dt){if(!isBelow(you.x))return;const go=Math.min(1,Math.hypot(you.vx,you.vz)),at=ground(you.x,you.z);let even=at;if(go){even=0;for(let i=0;i<=8;i++)even+=ground(you.x+(i/8-.5)*STEPS.deep,you.z)*(i%8?1:.5)/8;}you.y+=(EYE+at+(even-at)*go-you.y)*(1-Math.exp(-dt*11));},
  going:()=>!!trip,
  // How the person moves meanwhile. air: 1 while nothing is under their feet; there: they have changed place; face: where they turn to.
  way(){if(!trip)return null;const {way,from,still,t}=trip;if(way==='door')return {air:0,there:t>=(still?.25:1.45),face:null};const s=t-1.9;
   return {air:still?0:s<0?ease(t/.22):1-ease((s-1.92)/.18),there:t>=(still?.25:1.9),face:Math.atan2(pit.x-from.x,from.z-pit.z)};},
  // The way down the hole for Otis, who jumps with you; nothing when it is only a change of picture.
  fall:()=>trip&&trip.way==='hole'&&!trip.still?{...FALL,t:trip.t,pit,face:Math.atan2(pit.x-trip.from.x,trip.from.z-pit.z)}:null,
  go(way,still){dark.className='room-dark '+way;trip={way,still,t:0,from:{...you}};},
  step(dt){const {way,from,still}=trip;trip.t+=dt;const arrive=way==='hole'?down:home,done=still?calmly(trip.t,arrive):ways[way](trip.t,from);if(!done)return false;arrive();shade(0);trip=null;return true;},
  stop(){trip=null;open=0;calmDown();shade(0);},
  // Nearest first, the sky last.
  draw({set,inView,eye,thick}){set(place);gl.uniform4f(place.u.puff,Math.min(1,open+door.x),0,0,CY);gl.uniform4f(place.u.poke,lean.x,nod.x,bells.x,0);gl.uniform1i(place.u.sideT,1);gl.bindVertexArray(things.vao);gl.drawArrays(gl.TRIANGLES,0,things.n);
   set(blades);for(const l of lawns){gl.uniform4f(blades.u.puff,l.W/2-l.c*.5,l.from,0,0);gl.bindVertexArray(l.vao);gl.bindBuffer(gl.ARRAY_BUFFER,l.b);l.tiles.forEach(([x,z],i)=>{const ox=l.W*Math.floor((eye[0]-x)/l.W+.5),oz=l.W*Math.floor((eye[2]-z)/l.W+.5),X=x+ox,Y=z+oz;if(Math.hypot(X-DX,Y-Z)>19+l.c||!inView(X,hill(X,Y)+.15,Y,l.c*.75+.4))return;gl.uniform2f(blades.u.span,ox,oz);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,i*l.each*32);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,i*l.each*32+16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,l.n,Math.ceil(l.each*thick));});}
   set(place);gl.uniform4f(place.u.puff,open,0,0,CY);gl.bindVertexArray(floor.vao);gl.drawArrays(gl.TRIANGLES,0,floor.n);
   set(sky);gl.uniform1i(sky.u.skyT,10);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}};}
