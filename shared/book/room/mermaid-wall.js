// The stone walls of the hallway to the mermaid room: real blocks, each of its own size, standing out by its own amount, with worn edges and chipped corners, and the shader text that lights them.
import {MERZ} from './shaders.js';
import {WAY,WATER,POOL} from './mermaid-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4);
// Lays blocks over a flat piece of wall and adds their triangles to d (place, normal, kind). O: its corner; U, V: along and up it; N: the way it faces; w, h: its size. high, wide: about how big a block is; deep: how far one stands out.
// A normal is as long as the place is open: short deep in a joint. The part of the kind behind the point is the block's own number.
export function lay(d,{O,U,V,N,w,h,kind,high=.46,wide=.80,deep=.15,seed=1}){let s=seed*7919|0;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const cut=(l,by,vary)=>{const n=Math.max(1,Math.round(l/by)),r=Array.from({length:n},()=>1-vary/2+vary*rnd()),all=r.reduce((a,b)=>a+b);let t=0;return [0,...r.map(k=>t+=k*l/all)];},rows=cut(h,high,.55),wave=(j,u)=>rows[j]+(j&&j<rows.length-1?.022*Math.sin(u*2.3+j*4.1+seed)+.010*Math.sin(u*6.1+j*2.7):0);
 for(let j=0;j<rows.length-1;j++){const line=cut(w,wide,.95),lean=line.map((_,i)=>i&&i<line.length-1?(rnd()-.5)*.09:0);
  for(let i=0;i<line.length-1;i++){const key=rnd(),out=deep*(.38+.62*rnd()),W=line[i+1]-line[i],H=rows[j+1]-rows[j],tiltU=(rnd()-.5)*.030,tiltV=(rnd()-.5)*.030,chip=rnd()<.45?[rnd()<.5?0:1,rnd()<.5?0:1,.10+.12*rnd()]:null,cuts=l=>[0,.016/l,.075/l,.5,1-.075/l,1-.016/l,1],su=cuts(W),sv=[0,.016/H,.075/H,1-.075/H,1-.016/H,1],n=su.length,m=sv.length,P=[],open=[];
   for(let b=0;b<m;b++)for(let a=0;a<n;a++){const s=su[a],t=sv[b],u=line[i]+lean[i]*(t-.5)+s*(W+lean[i+1]*(t-.5)-lean[i]*(t-.5)),v=wave(j,u)+t*(wave(j+1,u)-wave(j,u)),e=Math.min(a,n-1-a,b,m-1-b);let z=e?out*[0,.60,.93,1][Math.min(3,e)]+(s-.5)*tiltU+(t-.5)*tiltV+(rnd()-.5)*(e>1?.016:.008):0;
    if(chip&&e){const q=Math.hypot((s-chip[0])*W,(t-chip[1])*H);z-=out*.75*Math.max(0,1-q/chip[2]);}P.push([u,v,Math.max(0,z)]);open.push(e?e===1?.62:1:.16);}
   const at=(a,b)=>P[Math.min(m-1,Math.max(0,b))*n+Math.min(n-1,Math.max(0,a))],corner=(a,b)=>{const [x0,x1,y0,y1]=[at(a-1,b),at(a+1,b),at(a,b-1),at(a,b+1)],sx=(x1[2]-x0[2])/(x1[0]-x0[0]),sy=(y1[2]-y0[2])/(y1[1]-y0[1]),l=open[b*n+a]/Math.hypot(sx,sy,1),p=at(a,b);return [...[0,1,2].map(k=>O[k]+U[k]*p[0]+V[k]*p[1]+N[k]*p[2]),...[0,1,2].map(k=>(N[k]-U[k]*sx-V[k]*sy)*l),kind+key*.45];};
   for(let b=0;b<m-1;b++)for(let a=0;a<n-1;a++)for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])d.push(...corner(a+x,b+y));}}}
// The stone itself. n: which way the block looks there; p: a flat place on the wall in metres; key: the block's own number; open_: 0 deep in a joint. Its grain is a height, and the light falls on that too.
export const WALL=`vec3 wall_(vec3 at,vec3 n,vec2 p,float key,float open_,float far,float roof){vec2 q=p+key*41.;float near_=1./(1.+far*.10),up=max(0.,at.y-(${f(WATER)}));
 vec4 a=textureLod(lawnS,q*.42,log2(1.+far*.4)),b=textureLod(lawnS,q.yx*2.3+.17,log2(1.+far*1.1)),g=textureLod(lawnS,q*6.7,log2(1.+far*3.));
 // Hollows, pits and grit.
 float pit=smoothstep(.46,.30,b.g*.7+g.r*.3),H=a.r*.045+b.g*.0085+g.g*.0022*near_-pit*.0045;vec3 X=dFdx(at),Y=dFdy(at),r1=cross(Y,n),r2=cross(n,X);float det=dot(X,r1);n=normalize(abs(det)*n-sign(det)*(dFdx(H)*r1+dFdy(H)*r2)*mix(1.,.35,smoothstep(3.,12.,far)));
 vec3 c=mix(vec3(.15,.145,.19),vec3(.43,.42,.49),key*.75+a.g*.5-.12)*(.42+.75*b.r+.45*g.b);c=mix(c,c*vec3(1.05,.86,.80),smoothstep(.5,.7,a.b)*.5);c*=(1.-.60*pit)*mix(.05,1.,smoothstep(.16,.95,open_));
 // Moss sits in the joints and low down; below that the stone is dark and wet.
 float damp=soft.w,moss=smoothstep(.50,.72,b.b*.55+a.g*.35+damp*.34+(1.-open_)*.16+max(0.,n.y)*.14)*(1.-.6*roof);c=mix(c,mix(vec3(.025,.075,.045),vec3(.13,.27,.12),g.g*b.r*1.7),moss*.85);float wet=smoothstep(1.5,.05,up+(a.r-.5)*1.6)*(1.-moss*.7);c*=1.-.45*wet;
 // Light comes along the wall from the room, cold violet with some pink of the pool, so every block throws its shade; and up from the water, moving.
 vec3 e=normalize(eye-at),L=normalize(vec3(${f(WAY.x1-3)},1.7,${f(MERZ)})-at);float from=soft.y;vec3 lamp=vec3(.085,.075,.15)+vec3(1.10,.80,1.36)*1.45*from*(max(0.,dot(n,L))+.13*max(0.,dot(n,e)));
 vec3 M=normalize(vec3(0.,-1.,0.)+vec3(.35,0.,-sign(at.z-(${f(MERZ)}))*.55)),h=normalize(L+e);float w_=up<2.4?cast_(p*1.1+n.xy*.12)*smoothstep(2.4,1.5,up):0.;lamp+=vec3(.10,.85,.98)*soft.z*(.30+1.5*w_)*max(0.,dot(n,M)+.42);
 return c*lamp*1.5+(vec3(.62,.55,1.)*exp2(60.*min(0.,dot(n,h)-1.))*from*(.10+.9*wet)*(.35+.9*g.r)+vec3(.05,.32,.36)*wet*w_*.45)*open_;}`;
// A stepping stone, close under your eyes: grit and pits on top, layers of old mud turned to stone down its broken sides, wet and nearly black at the water, moss in its hollows. n: the way it looks there, key: its own number.
export const ROCK=`vec3 rock_(vec3 at,vec3 n,float key,float far){vec3 X=dFdx(at),Y=dFdy(at),flat_=normalize(cross(X,Y)),e=normalize(eye-at);flat_*=sign(dot(flat_,n));float top=smoothstep(.50,.80,n.y),dry=at.y-(${f(WATER)}),near_=1./(1.+far*.10);
 // Its sides are broken flat; its top is worn.
 n=normalize(mix(flat_,n,.30+.60*top));vec2 q=at.xz+key*37.,s=vec2(dot(at.xz,abs(flat_.x)>abs(flat_.z)?vec2(.2,1.):vec2(1.,.2)),at.y*2.6)+key*19.;q=mix(s,q,step(.5,top));
 vec4 a=textureLod(lawnS,q*.55,log2(1.+far*.5)),b=textureLod(lawnS,q.yx*1.9+.17,log2(1.+far*1.)),g=textureLod(lawnS,q*6.1,log2(1.+far*2.6)),z=textureLod(lawnS,q.yx*13.+.4,log2(1.+far*5.));
 float pit=smoothstep(.45,.28,g.g*.65+z.r*.35),H=a.r*.050+b.g*.022+g.g*.0050+z.b*.0016*near_-pit*.0040;vec3 r1=cross(Y,n),r2=cross(n,X);float det=dot(X,r1);n=normalize(abs(det)*n-sign(det)*(dFdx(H)*r1+dFdy(H)*r2)*mix(1.1,.35,smoothstep(3.,12.,far)));
 vec3 c=mix(vec3(.13,.125,.16),vec3(.40,.385,.44),key*.55+a.g*.8-.16)*(.45+.65*b.r+.50*g.b);c=mix(c,c*vec3(1.10,.86,.76),smoothstep(.46,.66,b.b)*.6);c=mix(c,vec3(.50,.50,.52),smoothstep(.63,.70,z.g*.5+g.r*.5)*.45*near_);c*=1.-.62*pit;
 vec4 w=textureLod(lawnS,at.xz*.16+key*7.,1.);c*=.62+.85*smoothstep(.34,.66,w.r);c=mix(vec3(dot(c,vec3(.33))),c,.75);float hollow=smoothstep(.58,.36,a.r),moss=smoothstep(.50,.62,b.b*.35+a.b*.35+w.b*.30+hollow*.10+.03+.10*fract(key*7.)-.10*top);c=mix(c,mix(vec3(.02,.07,.04),vec3(.13,.28,.10),g.g*z.r*1.9),moss*.80);
 // Water creeps up it, further where it is hollow.
 float wet=smoothstep(.23,.10,dry-hollow*.09+(w.g-.5)*.22+(b.r-.5)*.10)*(1.-.5*moss);c*=mix(vec3(1),vec3(.36,.42,.52),wet);c*=.55+.45*smoothstep(.0,.05,dry);
 vec3 L=normalize(vec3(-.80,.62,.25)),h=normalize(L+e);float lie=dot(n,L),w_=cast_(at.xz*1.2+n.xz*.3)*(1.-top);vec3 lamp=vec3(.12,.11,.17)+vec3(1.04,.97,1.18)*1.15*max(0.,lie)+vec3(.20,.17,.34)*max(0.,n.y)+vec3(.08,.72,.86)*(.32+1.1*w_)*max(0.,.55-n.y)*exp(-max(0.,dry)*2.2);
 return c*lamp*1.45+vec3(.60,.72,1.)*(pow(max(0.,dot(n,h)),70.)*wet*1.1+pow(max(0.,dot(n,h)),18.)*.05)+vec3(.04,.24,.28)*wet*pow(1.-max(0.,dot(n,e)),3.);}`;
// The mermaid room's own walls: the same blocks, bigger and with fewer corners (18 triangles each), for they stand further off and half in the mist. A joint is a short normal, as in lay.
export function pile(d,{O,U,V,N,w,h,kind,high=.66,wide=1.15,deep=.20,seed=1}){let s=seed*7919|0;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const cut=(l,by,vary)=>{const n=Math.max(1,Math.round(l/by)),r=Array.from({length:n},()=>1-vary/2+vary*rnd()),all=r.reduce((a,b)=>a+b);let t=0;return [0,...r.map(k=>t+=k*l/all)];},rows=cut(h,high,.5),E=.07;
 for(let j=0;j<rows.length-1;j++){const line=cut(w,wide,.9),H=rows[j+1]-rows[j];
  for(let i=0;i<line.length-1;i++){const key=rnd(),out=deep*(.30+.70*rnd()),W=line[i+1]-line[i],tu=(rnd()-.5)*.30,tv=(rnd()-.5)*.30,su=[0,E/W,1-E/W,1],sv=[0,E/H,1-E/H,1];
   const corner=(a,b)=>{const edge=a%3===0||b%3===0,du=a<2?-1:1,dv=b<2?-1:1,z=edge?0:Math.max(.02,out+(su[a]-.5)*W*tu*.5+(sv[b]-.5)*H*tv*.5),u=line[i]+su[a]*W,v=rows[j]+sv[b]*H;
    const n=edge?[0,1,2].map(k=>N[k]*.5+U[k]*(a%3?0:du)+V[k]*(b%3?0:dv)):[0,1,2].map(k=>N[k]+U[k]*(du*.20-tu)+V[k]*(dv*.20-tv)),l=(edge?.16:1)/Math.hypot(...n);return [...[0,1,2].map(k=>O[k]+U[k]*u+V[k]*v+N[k]*z),...n.map(c=>c*l),kind+key*.45];};
   for(let b=0;b<3;b++)for(let a=0;a<3;a++)for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])d.push(...corner(a+x,b+y));}}}
// Their stone, much cheaper than wall_, for it fills the picture in the room: two looks at the grain, and its light is worked out at the blocks' corners (GLINT, in the first half of the shader).
// soft_: mist, -, the water's light, damp; lit: the light there.
export const GLINT=`vec3 glint_(vec3 v,vec3 n){n=normalize(n);vec3 to=vec3(${f(POOL.x+POOL.ax*2.4)},.9,${f(POOL.z+POOL.az*2.4)})-v;float d=length(to);
 // Lit by the pool, pale and pink, and by a little violet from above.
 return vec3(.050,.048,.105)+vec3(.10,.10,.30)*max(0.,n.y*.6+.4)+vec3(.92,.70,1.22)*(max(0.,dot(n,to/d))*.85+.15)*1.05/(1.+d*d*.030);}`;
export const RUIN=`vec3 ruin_(vec3 at,vec2 p,float key,float open_,float far,vec4 soft_,vec3 lit){vec2 q=p+key*41.;float up=max(0.,at.y-(${f(WATER)}));
 vec4 a=textureLod(lawnS,q*.33,log2(1.+far*.30)),b=textureLod(lawnS,q.yx*1.9+.17,log2(1.+far*.9));
 vec3 c=mix(vec3(.15,.145,.19),vec3(.43,.42,.49),key*.75+a.g*.5-.12)*(.62+.62*b.r);c=mix(c,c*vec3(1.05,.86,.80),smoothstep(.5,.7,a.b)*.5);c*=(1.-.35*smoothstep(.44,.30,b.g))*mix(.04,1.,smoothstep(.16,.95,open_));
 float moss=smoothstep(.50,.72,b.b*.55+a.g*.35+soft_.w*.34+(1.-open_)*.16);c=mix(c,mix(vec3(.025,.075,.045),vec3(.13,.27,.12),b.r*a.g*3.4),moss*.85);float wet=smoothstep(1.5,.05,up+(a.r-.5)*1.6)*(1.-moss*.7);c*=1.-.45*wet;
 // The grain catches the light a little differently everywhere; the water lights the foot of the wall (its moving lines are left out: the mist hides most of them, and they cost).
 return c*(lit*(.72+.9*(a.r-b.g+.3))+vec3(.06,.48,.57)*soft_.z*(.30+.5*b.b))*1.5;}`;
