// The mermaid of the mermaid room, and the hands that reach out of the water: node scripts/room/mermaid.mjs. After the author's picture (art/mermaid-coffin-pool.webp).
// She lies as the pool has it: x along from its near end, y up, z across, metres, y being the room's own height (the pool's rim is at .78, its water at .6). Her tail is made straight and level from its first joint on; mermaid-pool.js bends it there.
// The four reaching hands stand on their own, y 0 at the water. Colors are painted by mermaid-pool.js; nail: 1 on a nail. Writes shared/book/room/mermaid.bin.
import {V,T,part,solid,slimmer,packed,noise,cone,egg,ball,smin,smax,hypot,sweep,rnd,min,max,abs,sin,cos,PI,clamp,mix,step,add,sub,dot,cross,unit,curve,atan2} from './sculpt.mjs';
import {face} from './mermaid-head.mjs';import {HEAD,POOL,SIDES,PADS,poolAt} from '../../shared/book/room/mermaid-way.js';
const turn=(v,k,g)=>{const c=cos(g),s=sin(g),x=cross(k,v),d=dot(k,v)*(1-c);return v.map((n,i)=>n*c+x[i]*s+k[i]*d);},rad=PI/180;
// A hand: at the wrist, f the way the fingers go, back the way its back looks, thumb 1 or -1 the side the thumb is on. fingers: from the index on, [spread, three bends] in degrees; thumb_: its three parts as [along the fingers, out, into the palm].
// from: where the palm begins, before or after the wrist; bone: how long the fingers' parts are; thin: how much slimmer they get to the tip; curl: 1 as the reaching hands were made, -1 toward the palm.
function hand({at,f,back,s,side=1,fingers,thumb,from=-.045,bone=[[.050,.031,.024],[.054,.034,.025],[.050,.032,.024],[.039,.025,.021]],thin=[1,1,1,1],curl=1}){f=unit(f);back=unit(sub(back,f.map(n=>n*dot(back,f))));const out=cross(f,back).map(n=>n*side),put=(a,b,c)=>at.map((n,i)=>n+(f[i]*a+out[i]*b+back[i]*c)*s),palm=[],bones=[],nails=[];
 palm.push([put(from,0,0),put(.02,0,0),.0215*s,.022*s]);[[.090,.031],[.096,.0105],[.091,-.0105],[.080,-.030]].forEach(([l,w],i)=>{const k=put(l,w,.004);palm.push([put(.012,w*.45,0),k,.0185*s,.0128*s]);
  const [spread,...bend]=fingers[i],long=bone[i];let d=turn(f,back,-spread*rad*side),p=k;const hinge=unit(cross(back,d)).map(n=>n*1);let b=back;long.forEach((n,j)=>{d=turn(d,hinge,-bend[j]*rad*curl);b=turn(b,hinge,-bend[j]*rad*curl);const q=add(p,d,n*s);bones.push([p,q,[.0102,.0088,.0080][j]*thin[j]*s,[.0088,.0080,.0066][j]*thin[j+1]*s]);p=q;});nails.push([add(p,b,.0030*s),d,b]);});
 let p=put(.022,.022,-.006);const dirs=thumb.map(([a,b,c])=>unit([0,1,2].map(i=>f[i]*a+out[i]*b-back[i]*c)));dirs.forEach((d,j)=>{const q=add(p,d,[.047,.036,.029][j]*s);bones.push([p,q,[.0155,.0118,.0102][j]*s,[.0118,.0102,.0076][j]*s]);p=q;});const d=dirs[2],b=unit(sub(out,d.map(n=>n*dot(out,d))));nails.push([add(p,b,.0035*s),d,b]);
 const tip=q=>{let m=1e9;for(const [n,d] of nails)m=min(m,cone(q,add(n,d,-.007*s),add(n,d,.013*s),.0062*s,.0022*s));return m;},skin=q=>{let a=1e9,b=1e9;for(const c of palm)a=smin(a,cone(q,...c),.014*s);for(const c of bones)b=min(b,cone(q,...c));return smin(a,b,.010*s);};
 return {skin,tip,bones,palm,all:q=>min(skin(q),tip(q))};}
// ---- Her. The head: mermaid-head.mjs, put where HEAD in mermaid-way.js says, raised above her folded arms.
const C=HEAD.at,inHead=p=>{const d=sub(p,C);return [dot(d,HEAD.x),dot(d,HEAD.y),dot(d,HEAD.z)];},outHead=c=>C.map((n,i)=>n+HEAD.x[i]*c[0]+HEAD.y[i]*c[1]+HEAD.z[i]*c[2]);
const WRIST=[.045,.872,.13],SLIM={from:-.012,bone:[[.046,.028,.021],[.050,.031,.022],[.047,.029,.021],[.037,.022,.018]],thin:[.95,.92,.88,.84],curl:-1},HAND=hand({at:WRIST,f:[-.38,-.50,.78],back:[-.7,.7,0],s:1.15,side:-1,fingers:[[7,16,26,16],[2,20,30,18],[-3,24,32,18],[-9,28,30,18]],thumb:[[.78,.60,.28],[.92,.28,.30],[1,.05,.25]],...SLIM}),
 WRIST2=[.29,.862,-.17],HAND2=hand({at:WRIST2,f:[.10,.34,-1],back:[0,1,.2],s:1.15,side:1,fingers:[[6,8,32,24],[2,12,36,26],[-3,14,36,26],[-9,16,32,24]],thumb:[[.75,.62,.20],[.92,.32,.25],[1,.10,.25]],...SLIM});
// Slim arms: the upper arm narrows to the elbow, which comes to a point; the forearm swells below it and thins to the wrist.
const LIMBS=[[[.80,.785,-.262],[.50,.80,-.385],.080,.062],[[.50,.80,-.385],[.235,.858,-.475],.062,.045],[[.225,.856,-.500],[.17,.862,-.33],.036,.052],[[.17,.862,-.33],[.10,.868,-.08],.052,.040],[[.10,.868,-.08],WRIST,.040,.027],
 [[.80,.785,.262],[.60,.775,.36],.080,.062],[[.60,.775,.36],[.40,.822,.445],.062,.045],[[.395,.822,.470],[.34,.815,.30],.036,.052],[[.34,.815,.30],WRIST2,.052,.028]];
// Her back and tail, ovals along x: [x, middle y, half height, half width].
// A narrow waist, then full round hips and a behind that rises out of the water (the pool's water is at .6), then the tail, which ends past the pool's far end (L).
const L=POOL.long,ROWS=[[.60,.79,.065,.12],[.76,.765,.115,.255],[.95,.675,.15,.280],[1.2,.57,.145,.245],[1.42,.50,.122,.185],[1.62,.48,.17,.27],[1.86,.54,.25,.34],[2.10,.495,.218,.315],[2.4,.43,.15,.225],[2.7,.46,.12,.17],[3.0,.53,.096,.13],[L-.65,.60,.078,.10],[L-.3,.60,.066,.083],[L+.05,.60,.052,.088],[L+.3,.60,.026,.075]];
const oval=p=>{const x=clamp(p[0],ROWS[0][0],ROWS.at(-1)[0]);let i=0;while(i<ROWS.length-2&&x>ROWS[i+1][0])i++;const [a,b,c,d]=[ROWS[max(0,i-1)],ROWS[i],ROWS[i+1],ROWS[min(ROWS.length-1,i+2)]],t=clamp((x-b[0])/(c[0]-b[0])),h=k=>{const l=c[0]-b[0],m=(c[k]-a[k])/(c[0]-a[0]||1)*l,n=(d[k]-b[k])/(d[0]-b[0]||1)*l,u=t*t,w=u*t;return b[k]*(2*w-3*u+1)+m*(w-2*u+t)+c[k]*(3*u-2*w)+n*(w-u);},y=(p[1]-h(1))/h(2),z=p[2]/h(3),l=hypot(y,z),e=l<1e-6?-min(h(2),h(3)):l*(l-1)/hypot(y/h(2),z/h(3));return p[0]!==x?hypot(max(0,e),p[0]-x):e*.92;};
const NECK=[outHead([0,-.055,-.045]),[.71,.80,0]],skin=p=>{let d=oval(p);if(p[0]<1.4){let arms=1e9;for(const l of LIMBS)arms=smin(arms,cone(p,...l),.022);d=smin(d,arms,.10);if(p[1]>.60&&p[0]<1.1){d=smin(d,cone(p,...NECK,.060,.082),.09);for(const m of [1,-1])d=smin(d,cone(p,[.655,.868,.035*m],[.735,.836,.20*m],.008,.007),.030);d=smin(d,face(...inHead(p)),.035);}
  // The line of her back and her shoulder blades.
  d+=.010*Math.exp(-(p[2]*p[2])/.0009)*step(.7,.85,p[0])*step(.6,.7,p[1])-.008*Math.exp(-((p[0]-.93)**2+(abs(p[2])-.13)**2)/.005)*step(.66,.76,p[1]);}
 // The soft parting of her behind.
 else if(p[0]>1.6&&p[0]<2.3&&p[1]>.5)d+=.020*Math.exp(-(p[2]*p[2])/.0018)*step(1.66,1.84,p[0])*step(2.26,2.02,p[0])*step(.54,.66,p[1]);return d;};
const kin={kind:0,bones:()=>[[0,1]],keep:()=>true},rim=p=>{const d=hypot(p[0]-.17,p[1]-.615)-.165;return p[0]<1&&p[0]>-.3?max(d,abs(p[2])-.75):1e9;};
// How open each point is, as in graves.mjs. nail: marks what is one.
const shade=(was,f,tip,k=1)=>{for(let i=was;i<V.length;i++){const v=V[i],at=s=>f(v.p.map((n,j)=>n+v.n[j]*s*k))/(s*k);v.ao=clamp(.08+.30*clamp(at(.02))+.32*clamp(at(.07))+.34*clamp(at(.16)));v.nail=tip&&tip(v.p)<.0012?1:0;}};
const shape=(name,f,box,h,all=f,tip,keep=kin.keep)=>{const was=V.length,t=T.length,go=Date.now();part(name,()=>solid(f,box,h,{...kin,keep}));shade(was,all,tip);console.log(name,V.length-was,'points',T.length-t,'triangles',Date.now()-go,'ms');};
const her=p=>min(p[0]<1?min(skin(p),HAND.all(p),HAND2.all(p)):skin(p),rim(p));
// Her face is made of much smaller triangles than the rest; the two overlap a little along its edge, on the very same surface.
const front=(p,m)=>{const [x,y,z]=inHead(p);return z>.0+m&&y>-.185+m&&y<.135-m&&abs(x)<.125-m;};
shape('body',skin,[[-.05,.12,-.62],[L+.34,1.40,.62]],.0145,her,null,p=>!front(p,.022));
{const was=V.length;shape('face',skin,[C.map(n=>n-.24),C.map(n=>n+.24)],.0032,her,null,p=>front(p,0));for(let i=was;i<V.length;i++)V[i].fine=true;}
// Each hand grows out of its own forearm, with no seam at the wrist.
for(const [name,h,box] of [['hand',HAND,[[-.38,.36,.0],[.16,1.0,.50]]],['hand2',HAND2,[[.12,.70,-.60],[.52,1.06,-.06]]]])shape(name,p=>min(smin(h.skin(p),skin(p),.025),h.tip(p)),box,.0068,her,h.tip,p=>h.all(p)<.03);
// ---- Thin things: a sheet with two sides. place(s,t): a point and half its thickness there; t runs from one edge to the other, s from the root to the tip.
const sheet=(place,ns,nt)=>{for(const side of [1,-1]){const base=V.length;for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){const s=i/ns,t=j/nt,e=.004,P=(a,b)=>{const [p,k,up]=place(a,b);return add(p,up,k*side);},n=unit(cross(sub(P(s+e,t),P(s-e,t)),sub(P(s,t+e),P(s,t-e)))),up=place(s,t)[2],q=dot(n,up)*side<0?n.map(m=>-m):n;V.push({p:P(s,t),n:q,b:[[0,1]],uv:[0,0],kind:0,hang:0,shade:1,of:side,ao:1,nail:0});}
  for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=base+i*(nt+1)+j,b=a+nt+1;for(const t of [[a,b,a+1],[a+1,b,b+1]]){const [p,q,r]=t.map(k=>V[k]);T.push(dot(cross(sub(q.p,p.p),sub(r.p,p.p)),add(add(p.n,q.n),r.n))<0?[t[0],t[2],t[1]]:t);}}}};
const along=(pts)=>{const c=curve(pts,40);return s=>{const k=clamp(s)*40,i=min(39,Math.floor(k));return c[i].map((n,j)=>mix(n,c[i+1][j],k-i));};};
// The fin: two wide lobes, their tips out, a notch between them; soft waves at the edge.
part('fin',()=>{const was=V.length,lead=along([[.0,.0],[.07,.14],[.24,.38],[.56,.60],[1.0,.70]]),trail=along([[.60,.0],[.76,.10],[.93,.28],[1.01,.48],[1.0,.70]]);for(const m of [1,-1])sheet((s,t)=>{const a=lead(s),b=trail(s),x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);return [[L+.03+x,.60+.030*sin(z*17+1)*t*t*(1-s*.4)-.05*z*z,z*m],(.050*(1-clamp(s))**1.3*(1-.75*t)+.007)*sin(PI*clamp(t))**.55,[0,1,0]];},22,12);
 // nail: how near its trailing edge and its tips, which are pale.
 for(let i=was;i<V.length;i++){const q=(i-was)%299;V[i].nail=clamp(max((q%13)/12,Math.floor(q/13)/22))**3;}});
// Her ears: webbed fins, six thin ribs that fan out up and back from the side of her head, skin between them that hangs in scallops from tip to tip. nail: 1 on a rib, loose: how far out.
part('ear',()=>{const RIBS=[[.034,78,.150],[.020,56,.178],[.004,34,.176],[-.013,12,.154],[-.030,-10,.120],[-.046,-34,.084]],n=RIBS.length-1,ns=9,nt=n*6;for(const m of [1,-1]){const was=V.length,at=t=>{const q=clamp(t)*n,i=min(n-1,Math.floor(q)),k=q-i;return [...[0,1,2].map(j=>mix(RIBS[i][j],RIBS[i+1][j],k)),k];};
  sheet((s,t)=>{const [y,g,l,k]=at(t),rib=Math.exp(-((min(k,1-k)/.10)**2)),r=clamp(s)*l*(1-.30*(1-(2*k-1)**2)),a=g*rad,o=r*cos(a),sag=.010*sin(PI*k)*clamp(s);
   return [outHead([m*(.108+o*.80+.10*r*r/l+sag),y+r*sin(a),-.012-o*.60+sag]),(.0012+.0034*rib)*(1-.65*clamp(s)),unit([0,1,2].map(j=>HEAD.x[j]*m*.6+HEAD.z[j]*.8))];},ns,nt);
  for(let i=was;i<V.length;i++){const q=i-was,j=q%(nt+1),k=j%6;V[i].nail=k===0?1:0;V[i].loose=(Math.floor(q/(nt+1))%(ns+1))/ns;V[i].fine=true;}}});
// ---- Her long wet hair: thin flat ribbons in layers, each painted as a dozen fine strands (kind 7 in mermaid-pool.js), and single loose strands. Each lies close to her head from the parting to beside her face or the back of her head, and from there on it falls: a heavy thread, pulled down, kept outside of her, the pool's edge and the water, held back where it lies on something.
// n: the way the hair runs; nail: how far across a ribbon, loose: how far down it, key: which one.
const HAIR=[[],[]];
part('locks',()=>{const R=.172,Y=.612,offEdge=p=>{let far=-1e9;for(const [a,b,c] of SIDES)far=max(far,a*p[0]+b*p[2]-c);return far;},tubes=p=>{const x=offEdge(p)+R;return min(hypot(x,p[1]-Y)-.174,hypot(x,max(0,p[1]-Y,-.1-p[1]))-.174);};
 // Outside the pool it lies on the flood (.09 as the pool has it), so its ends float there.
 // It floats around the lily pads, not over them.
 const LILIES=PADS.map(({x,z,r})=>[...poolAt(x,z),r]).filter(([u,v])=>abs(u)<3&&abs(v)<2.5);
 const solid_=p=>min(p[0]>-.45&&p[0]<2.8&&abs(p[2])<.72?min(skin(p)-(p[0]>.72?.018:0),p[0]<.6?min(HAND.all(p),HAND2.all(p)):1e9):.3,tubes(p),p[1]-(offEdge(p)<-.05?POOL.water:.10),p[1]<.3?min(...LILIES.map(([u,v,r])=>hypot(p[0]-u,p[2]-v)-r-.03)):1e9);
 // All that is in the way, looked up from a grid.
 const lo=[-1.6,-.10,-1.5],h=.0125,N=[336,120,240],G=new Float32Array(N[0]*N[1]*N[2]);for(let k=0,o=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)G[o++]=solid_([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);
 const grid=p=>{const q=p.map((n,i)=>clamp((n-lo[i])/h,0,N[i]-1.001)),[i,j,k]=q.map(Math.floor),[x,y,z]=[q[0]-i,q[1]-j,q[2]-k],o=i+N[0]*(j+N[1]*k),a=N[0],b=N[0]*N[1];return mix(mix(mix(G[o],G[o+1],x),mix(G[o+a],G[o+a+1],x),y),mix(mix(G[o+b],G[o+b+1],x),mix(G[o+a+b],G[o+a+b+1],x),y),z);};
 const slope=(f,p,e=.006)=>unit([0,1,2].map(x=>{const a=[...p],b=[...p];a[x]+=e;b[x]-=e;return f(a)-f(b);}));
 // Out from the middle of her head to just over her skin.
 const onHead=(d,r)=>{let l=.05;d=unit(d);for(let i=0;i<30;i++){const e=face(d[0]*l,d[1]*l+.02,d[2]*l);l+=(r-e)*.8;}return [d[0]*l,d[1]*l+.02,d[2]*l];};
 // Her throat is kept free: no lock falls across it.
 const THROAT=[outHead([0,-.15,.05]),[.62,.80,0],.115,.135];
 // Where a lock has piled up on the water it would lie in rings: it ends where it starts to turn back on itself. Gives the line and how much of its length is left.
 function uncurled(line){const n=line.length-1,first=Math.ceil(n*.35);let was=null,sum=0,lo=0,hi=0,end=n;for(let j=first;j<=n;j++){const x=line[j][0]-line[j-1][0],z=line[j][2]-line[j-1][2];if(hypot(x,z)<.45*hypot(...sub(line[j],line[j-1])))continue;const g=Math.atan2(z,x);if(was!==null){let d=g-was;d-=Math.round(d/(2*PI))*2*PI;sum+=d;}was=g;lo=min(lo,sum);hi=max(hi,sum);if(hi-lo>3.3){end=j;break;}}
  return {part:end/n,line:end===n?line:Array.from({length:n+1},(_,i)=>{const q=i/n*end,k=min(end-1,Math.floor(q));return line[k].map((m,x)=>mix(m,line[k+1][x],q-k));})};}
 function strand({side,g,turn,low=-.02,r,long,push,flow,mask=true,n=84}){const line=[],step_=long/n,root=[side*.003,.025+sin(g)*.14,cos(g)*.13],down=[side*sin(turn)*.117,low-.02,cos(turn)*(turn<PI/2?.118:.13)],A=unit(root),B=unit(down),w=Math.acos(clamp(dot(A,B),-1,1)),arc=[];
  for(let i=0;i<=40;i++){const t=i/40,s=add(A.map(n=>n*sin((1-t)*w)/sin(w)),B,sin(t*w)/sin(w));arc.push(outHead(onHead(s,min(r,.0030+r*.30)*step(0,.2,t)+.0012)));}
  // Equal steps along her head, then a throw out and down that slides over whatever it meets, so no lock ever starts out on both sides of the pool's edge.
  let i=0,left=0,p=arc[0];line.push([...p]);while(i<40){const q=arc[i+1],d=sub(q,p),l=hypot(...d);if(left+l>=step_){p=add(p,d,(step_-left)/l);line.push([...p]);left=0;}else{left+=l;p=q;i++;}}
  const held=min(line.length-1,n-4),was=line.map(p=>[...p]);line.length=held+1;const go=unit(push);for(let j=held+1;j<=n;j++){const t=step(5,17,j-held),d=unit(add([0,-1,0],go,.12+t*2.4));let p=add(line[j-1],d,step_);for(let c=0;c<4;c++){const e=grid(p)-r;if(e<0)p=add(p,slope(grid,p),min(-e,.03));}line.push(p);}
  const old=line.map(p=>[...p]),off=p=>{const d=grid(p);if(!mask)return d;const q=inHead(p);return min(d,egg(q,[0,-.110,.095],[.094,.230,.100]),cone(p,...THROAT));};
  for(let t=0;t<420;t++){for(let j=held+1;j<=n;j++){const v=sub(line[j],old[j]).map(m=>m*.965);old[j]=line[j];line[j]=[line[j][0]+v[0],line[j][1]+v[1]-.00055,line[j][2]+v[2]];}
   // What floats on the flood is carried along by its current (flow: which way), more toward its ends.
   if(flow)for(let j=held+1;j<=n;j++){const p=line[j];if(p[1]<.16+r&&offEdge(p)>0){const c=.0030*step(.15,.6,j/n);p[0]+=flow[0]*c;p[2]+=flow[1]*c;old[j][0]+=flow[0]*c;old[j][2]+=flow[1]*c;}}
   for(let c=0;c<7;c++){for(let j=held+1;j<=n;j++){const d=sub(line[j],line[j-1]),l=hypot(...d),k=(l-step_)/l;if(j-1<=held)line[j]=add(line[j],d,-k);else{line[j]=add(line[j],d,-k*.5);line[j-1]=add(line[j-1],d,k*.5);}}
    for(let j=held;j<n;j++){const a=line[j-1],b=line[j+1],m=line[j],e=[0,1,2].map(x=>(a[x]+b[x])/2-m[x]);if(j>held)line[j]=add(m,e,.22);line[j+1]=add(b,e,-.11);}}
   for(let j=held+1;j<=n;j++){const e=off(line[j])-r;if(e<0){line[j]=add(line[j],slope(off,line[j]),min(-e,.02));old[j]=old[j].map((m,x)=>mix(m,line[j][x],.8));}}}
  for(let t=0;t<6;t++){const c=line.map(p=>[...p]);for(let j=1;j<n;j++)line[j]=c[j].map((m,x)=>(c[j-1][x]+2*m+c[j+1][x])/4);for(let j=held+1;j<=n;j++){const e=off(line[j])-r*.8;if(e<0)line[j]=add(line[j],slope(off,line[j]),-e);}}
  return {...uncurled(line),off};}
 const all=p=>min(her(p),tubes(p));let count=0;
 // (The layer underneath is shorter: it is hidden, and long hair costs speed.)
 // Big loose waves from her ears down, those next to each other going along with each other.
 const LOCKS=[];
 function ribbon(o,wide,across,shadeBy){const at0=HAIR.map(l=>l.length);const {line,off,part:left_}=strand(o);o.long*=left_;const n=line.length-1,rows=o.rows||84,key=o.one?1:(count++*.618)%1*.99,at=t=>{const q=clamp(t)*n,i=min(n-1,Math.floor(q));return line[i].map((m,x)=>mix(m,line[i+1][x],q-i));};
  {const from=line.map(p=>[...p]);let ways=from.map(p=>slope(off,p,.012));for(let t=0;t<8;t++)ways=ways.map((m,j)=>unit([0,1,2].map(x=>ways[max(0,j-1)][x]+m[x]+ways[min(n,j+1)][x])));for(let j=1;j<=n;j++){const s=j/n,g=s*o.long/.44*PI*2+o.g*1.1+o.side*.8+(o.wob||0)*.12,d=unit(sub(from[min(n,j+1)],from[j-1])),w=unit(cross(ways[j],d)),A=.070*step(.14,.46,s*o.long);const far=step(.45,.85,s);let p=add(add(from[j],w,sin(g)*A*(1+.5*far)),ways[j],(cos(g)*.5+.5)*A*.8*(1-.85*far));const e=off(p)-o.r*.7;if(e<0)p=add(p,slope(off,p),-e);line[j]=p;}
   for(let t=0;t<5;t++){const c=line.map(p=>[...p]);for(let j=1;j<n;j++)if(j/n>.12)line[j]=c[j].map((m,x)=>(c[j-1][x]+2*m+c[j+1][x])/4);}}
  let outs=Array.from({length:rows+1},(_,i)=>slope(off,at(i/rows),.012));for(let t=0;t<5;t++)outs=outs.map((m,i)=>unit([0,1,2].map(x=>outs[max(0,i-1)][x]+m[x]+outs[min(rows,i+1)][x])));const base=V.length,lay_=[];
  // Where a row would sink into something the whole row is lifted, and those beside it with it, so it runs on smoothly.
  for(let i=0;i<=rows;i++){const t=i/rows,p=at(t),d=unit(sub(at(t+.02),at(t-.02))),w=unit(cross(outs[i],d)),out=unit(cross(d,w)),W=wide(t),a=s=>all(add(p,out,s))/s,ao=clamp(.25+.35*clamp(a(.03))+.45*clamp(a(.10)))*shadeBy;
   for(let j=0;j<=across;j++){const u=j/across*2-1;const q=add(add(p,w,u*W/2),out,(1-u*u)*min(W,.05)*.30*(1-.8*step(.45,.8,t)));lay_.push([i,t>.2?clamp(.003-off(q),0,.04):0,outs[i]]);V.push({p:q,n:d,b:[[0,1]],uv:[0,0],kind:0,hang:0,shade:1,of:20+count,ao,nail:(u+1)/2,loose:t,key});}}
  let lift=Array.from({length:rows+1},(_,i)=>max(...lay_.filter(l=>l[0]===i).map(l=>l[1])));for(let t=0;t<3;t++)lift=lift.map((m,i)=>max(m*.9,(lift[max(0,i-1)]+m+lift[min(rows,i+1)])/3));lay_.forEach(([i,,o],k)=>{V[base+k].p=add(V[base+k].p,o,lift[i]);});
  const quad=(l,i,k,a,b)=>{const A=base+i*(across+1),B=base+k*(across+1);l.push(A+a,B+a,A+b,A+b,B+a,B+b);};for(let i=0;i<rows;i++)for(let j=0;j<across;j++){quad(HAIR[0],i,i+1,j,j+1);T.push([base+i*(across+1)+j,base+(i+1)*(across+1)+j,base+i*(across+1)+j+1]);}if(!o.one)for(let i=0;i<rows;i+=2)quad(HAIR[1],i,i+2,0,across);
  LOCKS.push({r:o.r,from:[...at0],to:HAIR.map(l=>l.length)});}
 const FRONT=HEAD.z,SIDE=HEAD.x;
 // How each is thrown, from beside her face (k 0) to the back of her head (1): over her arms and the pool's edge; over her shoulders; down her back.
 // (Not forward: her folded arms and her hands stay free of it. From beside her face to behind her ears it goes out sideways over her upper arms and the pool's long edges, down their outsides, and the flood carries its ends on around the pool's near corners.)
 const way=(k,side,a,b)=>{const sw=step(.64,.44,k),back=step(.50,.85,k);return [0,1,2].map(x=>sw*(SIDE[x]*side-FRONT[x]*(.20+.55*k+.08*(b-.5)))+(1-sw)*(FRONT[x]*(-back*.34+.04*(b-.5))+SIDE[x]*side*(mix(.07,.03,back)+.12*(1-back)+.07*(b-.5)))+(x===2?sw*side*(side>0?.55:.12):0));};
 const flow=(k,side,b)=>{if(k>.66)return null;const g=(mix(-75,48,clamp(k/.6))+16*(b-.5))*rad;return [-cos(g),side*sin(g)];};
 const M=21;for(const layer of [0,1,2])for(let i=0;i<M;i++)for(const side of [1,-1]){const a=rnd(),b=rnd(),k=clamp((i+layer/3+.5*(a-.5))/(M-1)),w=.044+.014*b;
  ribbon({side,g:mix(.47,2.75,k**.85),turn:mix(1.13,3.02,k),low:mix(-.030,-.055,k),r:.0035+.0085*layer+.004*a,long:(layer?mix(2.5,1.7,step(.45,.7,k)):1.3)+.25*b,push:way(k,side,a,b),flow:flow(k,side,b),wob:k*5+a*.9,rows:layer?84:40},t=>w*mix(.58,1.12,step(.06,.2,t))*(layer?1+1.0*step(.50,.92,t):(1+.35*step(.4,.75,t))*(1-.65*step(.86,1,t))),1,[.62,.85,1][layer]);}
 // Behind her ear and over her shoulder, straight down, so no gap is left there.
 for(let i=0;i<5;i++)for(const side of [1,-1]){const a=rnd(),b=rnd(),k=.34+.075*i,w=.036+.010*b;ribbon({side,g:mix(.47,2.75,k**.85),turn:mix(1.13,3.02,k),low:-.05,r:.010+.006*a,long:1.6+.3*b,push:[0,1,2].map(x=>SIDE[x]*side*(.16+.10*a)-FRONT[x]*.05*i-(x===1?.7:0)),flow:flow(k,side,b),wob:k*5+a*.9},t=>w*mix(.58,1.12,step(.10,.34,t))*(1+1.2*step(.55,.92,t)),1,.8);}
 // Loose strands over the rest. None across her face: they cut across her mouth and chin.
 for(let i=0;i<24;i++){const side=i%2?1:-1,a=rnd(),b=rnd(),k=clamp(rnd()**1.5),w=.0030+.0022*rnd();ribbon({side,g:mix(.47,2.75,k),turn:mix(1.05,3.02,k),low:-.03-.03*a,r:.022+.006*b,long:1.5+.8*a,push:way(k,side,b,a),flow:flow(k,side,a),wob:k*5+b*2,one:true},t=>w*(1-.7*step(.6,1,t)),1,1);}
 // The outermost first: what lies under them is then not painted at all.
 LOCKS.sort((a,b)=>b.r-a.r);HAIR.forEach((l,i)=>{const was=[...l];l.length=0;for(const {from,to} of LOCKS)for(let t=from[i];t<to[i];t++)l.push(was[t]);});
});
// ---- The silk: a long band, gathered where it wraps slantwise over her back and waist, across the water beside her, over ONE long edge of the pool, down its outside and far out over the flood, where its end floats and drifts (loose: how freely). t: across the band (along her), s: across the pool, 0 over her spine, + and - to its two ends. Two parts, for the plastic comes in between: what lies inside, and what lies on the edges and hangs.
// ao: how high up a fold a point is, nail: how far from the hem. LONG: how far each end floats out (the - side, the + side); DRIFT: how hard the current bends it toward the near end, so that it passes between the hands, the lily pads and the two gravestones beside the pool (HANDS, PADS, GRAVES in mermaid-way.js: if they move, look again).
{const R=.172,Y=.612,q=.170,LONG=[2.3,1.75],DRIFT=[.24,.36],edge=u=>POOL.near+(POOL.wide-POOL.near)*min(u,POOL.out)/POOL.out-R,top=(u,v)=>{let y=1.02;for(let i=0;i<40&&y>POOL.water;i++){const d=skin([u,y,v]);if(d<.0008)break;y-=max(.0008,d*.8);}return max(POOL.water,y);},soft=(a,b,k)=>-smin(-a,-b,k);
 const from=(s,t)=>{const k=step(.15,.95,abs(s));return 1.30+.20*Math.tanh(s*1.6)+(t-.5)*2*mix(.40,.60,k)+.02*sin(s*3+1)*(1-2*t);},
  // Wide, round folds that run across the pool; nothing small.
  fold=(s,t)=>{const u=from(s,t),k=noise(u*1.1,s*.7,4)*1.3,a=.5+.5*sin(u*24+1.5*sin(s*1.1)+k),b=.5+.5*sin(u*9.5-s*.9+k*.7+2);return clamp(a**1.3*.78+b*.22);};
 // On the water the cloth has been pushed together: soft pleats across it, at two slants, that come and go, tightest where it comes down. Each leans over a little onto the next, and all lie flat. w: how far down the cloth; gives how far out that lies, how high (0 to 1).
 const bunch=(w,t)=>{const m=step(0,.16,w)*(1-.15*step(.5,1.7,w)),a=.62+.38*sin(t*7.5+w*3.1+1),b=.55+.45*sin(t*9.3-w*4.2+3.4),k=1.7*sin(t*5.2+w*1.9)+1.1*sin(t*11.7-w*2.6+2),p=PI*2*(w/.20)**.86+(t-.5)*4.5+k,q_=PI*2*(w/.27)**.86-(t-.5)*7+k*.8+1;return [.70*w+m*(.036*a*sin(p)+.034*b*sin(q_)),m*clamp(.55*a*(.5+.5*cos(p))+.55*b*(.5+.5*cos(q_)))];};
 // Where it lies without its folds: down onto her and the water; then round the tube; then straight down. d: which way it is pushed out there.
 const lie=(s,t)=>{const g_=s<0?-1:1,a=abs(s),u=from(s,t),c=edge(u);if(a<c){let y=0,n=0;for(const [da,db] of [[0,0],[.02,0],[-.02,0],[0,.02],[0,-.02],[0,.045],[0,-.045]]){y+=top(u+da,s+db);n++;}y=max(y/n,top(u,s)+.008);const x=a-c,tube=abs(x)<q?Y+Math.sqrt(q*q-x*x):0;return [[u,soft(y,tube,.05)+.004,s],[0,1,0]];}
   const g=(a-c)/q;if(g<PI/2)return [[u,Y+cos(g)*(q+.004),g_*(c+sin(g)*(q+.004))],[0,cos(g),g_*sin(g)]];const l=a-c-q*PI/2,B=.09,low=.106,D=Y-low-B,out=c+q+.004+.035*min(l,D);if(l<D)return [[u+.04*l*sin(u*5),Y-l,g_*out],[0,0,g_]];
   // A soft turn just over the water, then flat on it, wider and drawn along by the current.
   const b_=min(PI/2,(l-D)/B),[w,up]=bunch(max(0,l-D-B*PI/2),t);return [[u+.04*D*sin(u*5)+(u-1.45)*.38*step(0,.9,w)-DRIFT[g_<0?0:1]*w*w+.05*w*sin(w*2.2+u*3+g_),low+B-B*sin(b_)-.008*step(0,.2,w)+(.012+.034*up)*step(0,.12,w),g_*(out+B-B*cos(b_)+w)],[0,sin(b_),g_*cos(b_)]];},
  // How far down it hangs before it lies on the water, and where its uneven ends are.
  wet_=(s,t)=>abs(s)-edge(from(s,t))-q*PI/2-(Y-.196),end=(t,g_)=>edge(from(g_*1.4,t))+q*PI/2+(Y-.196)+.14+LONG[g_<0?0:1]*(.58+.42*sin(PI*clamp(t))**.6)+.13*sin(t*7+1+g_)+.09*sin(t*15+2)+.04*sin(t*31),
  at=(s,t)=>{const [p,d]=lie(s,t),f=fold(s,t),l=max(0,abs(s)-edge(from(s,t))-.2);return add(p,d,.008*Math.exp(-t*14)+f*(.022+.050*clamp(l*2))*(1-.97*step(-.10,.30,wet_(s,t))));};
 // strips: from where to where, and on which side. tight: more rows toward where it starts, round the tube.
 // It goes over one long edge only (the + side). On her other side it ends tucked in round her waist, down at the water beside her.
 const tuck=t=>-.46+.03*sin(t*6+1);
 const lay=(name,strips,ns,nt,tight=1)=>part(name,()=>{for(const [s0,s1,g_] of strips){const base=V.length;for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){const t=j/nt,s=mix(s0(t),s1(t),(i/ns)**tight),e=.004,n=unit(cross(sub(at(s,min(1,t+e)),at(s,max(0,t-e))),sub(at(s+e,t),at(s-e,t))));V.push({p:at(s,t),n:n[1]+n[2]*g_*.5<0?n.map(m=>-m):n,b:[[0,1]],uv:[0,0],kind:0,hang:0,shade:1,of:7,ao:mix(fold(s,t),.05+.95*bunch(max(0,wet_(s,t)),t)[1],step(.0,.25,wet_(s,t))),nail:clamp(min(min(t,1-t),end(t,1)-s,s-tuck(t))/.12),loose:clamp((wet_(s,t)+.16)/2.6)});}
  for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=base+i*(nt+1)+j,b=a+nt+1;T.push([a,b,a+1],[a+1,b,b+1]);}}});
 const right=t=>edge(from(1,t))-q;lay('cloth',[[tuck,right,1]],50,56);lay('hem',[[right,t=>end(t,1),1]],108,44,1.15);}
// ---- How each finger of a reaching hand moves: for every point, the way it goes as its finger curls by MOVE degrees at each joint (or opens, if it is curled already; the less, the tighter it lies in the fist), and the thumb swings out. mermaid-pool.js moves the points along that way and back, every finger in its own time. finger: 1 the index to 4 the little one, 5 the thumb, 0 none; bend: at most FAR, the same number as in mermaid-pool.js.
const MOVE=[17,19,13],FAR=.2;
function rig(was,h,f,s,fingers){const about=(p,c,k,g)=>add(c,turn(sub(p,c),k,g)),W=.012*s,along=(p,[a,b])=>dot(sub(p,a),unit(sub(b,a)));
 const chains=[0,1,2,3].map(i=>{const B=h.bones.slice(i*3,i*3+3),d=B.map(([a,b])=>unit(sub(b,a))),sum=fingers[i][1]+fingers[i][2]+fingers[i][3];return {B,k:unit(cross(d[0],d[2])),g:(sum>95?-1:1)*clamp((165-sum)/70,.3,1)};});
 // The thumb swings round the way the fingers point, to the side where it gets further from them.
 const thumb=h.bones.slice(12),tip=thumb[2][1],free=g=>{const q=about(tip,thumb[0][0],f,g);return min(...h.bones.slice(0,12).map(c=>cone(q,...c)));},swing=(free(.26)>free(-.26)?1:-1)*.26;
 for(let n=was;n<V.length;n++){const v=V[n],p=v.p;let best=1e9,j=-1;h.bones.forEach((c,i)=>{const d=cone(p,...c);if(d<best){best=d;j=i;}});
  const own=step(-.006*s,.006*s,min(...h.palm.map(c=>cone(p,...c)))-best)*step(.02*s,.008*s,best);let to=p;
  if(j<12){const {B,k,g}=chains[j/3|0],at=j%3;for(let i=2;i>=0;i--){const w=i<at?1:i>at+1?0:step(-W,W,along(p,B[i]));to=about(to,B[i][0],k,MOVE[i]*rad*g*w);}}
  else to=about(p,thumb[0][0],f,swing*step(-W,W*2,along(p,thumb[0])));
  v.bend=sub(to,p).map(n=>n*own);v.finger=own>.02?min(4,j/3|0)+1:0;}}
// ---- The reaching hands, 1.6 times life size like her: one finger up; pinching; thumb and index in a ring with the little finger up; and open, grasping.
const REACH=[
 {top:[.03,.44,0],f:[.10,1,.05],back:[-.1,.1,-1],fingers:[[4,4,10,8],[1,52,62,30],[-3,60,66,34],[-10,22,34,20]],thumb:[[.75,.55,.45],[.85,-.05,.55],[.75,-.5,.4]]},
 {top:[.02,.42,.02],f:[.92,.42,.10],back:[-.4,1,.1],fingers:[[2,42,48,16],[0,30,36,18],[-4,24,30,18],[-9,14,26,16]],thumb:[[.80,.35,.62],[.92,-.05,.42],[.95,-.1,.15]]},
 {top:[-.02,.46,0],f:[-.18,1,.15],back:[.35,.2,-1],fingers:[[5,48,58,20],[1,26,32,16],[-5,12,20,12],[-14,2,6,6]],thumb:[[.72,.45,.62],[.85,-.05,.52],[.90,-.15,.25]]},
 {top:[.05,.43,.03],f:[.28,1,.22],back:[-.3,.3,-1],fingers:[[13,12,26,22],[4,6,24,20],[-6,10,28,22],[-19,14,30,22]],thumb:[[.60,.85,.15],[.85,.50,.22],[.95,.2,.35]]}];
REACH.forEach((r,i)=>{const s=1.62,h=hand({...r,at:r.top,s,side:i%2?-1:1}),low=[-.03,-.32,-.02],f=unit(r.f),arm=p=>smin(smin(cone(p,low,[mix(low[0],r.top[0],.45),.08,0],.060,.058),cone(p,[mix(low[0],r.top[0],.45),.08,0],r.top,.058,.033),.04),h.skin(p),.03),all=p=>min(arm(p),h.tip(p));
 const reach=.36,was=V.length;shape('reach'+i,all,[[r.top[0]-reach,-.34,r.top[2]-reach],[r.top[0]+reach+.05,.86,r.top[2]+reach]],.0086,all,h.tip);rig(was,h,f,s,r.fingers);});
const slim=(a,b,c)=>slimmer(a,v=>[v.fine?c:b,0]),near=slim(.0022,.0042,.045),lists=[near,process.argv.includes('quick')?{ix:[...near.ix],parts:near.parts}:slim(.0085,.0060,.020)];
// Her hair is thinned by leaving out whole rows, so a strand stays a strand.
lists.forEach((l,i)=>{const n=l.parts.findIndex(([name])=>name==='locks'),[,at,count]=l.parts[n],own=HAIR[i],more=own.length-count;l.ix=[...l.ix.slice(0,at),...own,...l.ix.slice(at+count)];l.parts=l.parts.map(([name,a,c],j)=>[name,j>n?a+more:a,j===n?own.length:c]);});
packed(new URL('../../shared/book/room/mermaid.bin',import.meta.url),lists,5000,v=>v.bend?[v.finger*32+(v.nail>.5?16:0)+Math.round(clamp(v.ao)*15),...v.bend.map(n=>128+127*clamp(n/FAR,-1,1))]:[v.ao*255,v.nail*255,(v.loose||0)*255,(v.key||0)*255]);
