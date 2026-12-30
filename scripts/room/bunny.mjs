// The life-size jester bunny beside the bounce house: node scripts/room/bunny.mjs
// The same bunny as the desk's jester (scripts/art/toys.mjs), but grown up into a living creature in a sewn costume, with shapes of his own. The desk one is not touched.
// Each part is a mesh of its own, so the edges between them stay crisp up close. Units and axes are the drawing's: x 0-20 with his middle at 10, y down from 0 to 33.95, z to the front.
// Every point carries two baked colors, the part's own and the one its pattern has, and how much of the pattern shows there (mask); bunny.js picks between them for each dot. Writes shared/book/room/bunny.bin.
// The coloring follows color() in solids.mjs: the same ramps, lamp, shade and opal finish.
import {gzipSync} from 'node:zlib';import {writeFileSync} from 'node:fs';
const {lab,rgb}=await import('../art/pixelate.mjs'),{noise,sphere,ellipsoid,capsule,box,union,blend}=await import('../art/render.mjs');
const W=20,H=35,o={tilt:6,opal:{keep:.2,lift:.4,turns:2,seed:4}},FOOT=33.95,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=Math.hypot(...v)||1;return v.map(n=>n/l);},soft=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

const SNOW=['#6f6678','#9d95a8','#c6c0ce','#e2dee7','#f4f2f6','#ffffff'],COAL=['#060508','#0c0a0f','#131117','#1c1921','#26222c','#322d39','#4a4454'],PINK=['#8a3f55','#bb5f74','#e08a98','#f6b3ba','#ffd6d8'],SKIN=['#8c5262','#bd7a89','#e2a0ab','#f4bdc3','#fbd3d6'],LID=['#6f5866','#a98d9a','#d6bfc7','#ecdce0','#f7eeee'],IVORY=['#8d7a72','#c4b29f','#e6dac4','#f5eedd','#fffaf0'],INK=['#120e16','#1d1722','#30283a'],LEATHER=['#8a8392','#b7b0bf','#dbd6e0','#f1eef4','#ffffff'];
const chain=(k,...q)=>blend(k,...q.slice(1).map((b,i)=>capsule(q[i].slice(0,3),b.slice(0,3),q[i][3],b[3]))),flip=f=>p=>f([20-p[0],p[1],p[2]]),less=(f,g)=>p=>f(p)-g(p),near=(p,q,r)=>Math.exp(-((p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2)/r/r);
// Cloth: soft dents everywhere, and creases that fan out from where it is bent.
const dents=(p,a,s=1)=>a*(noise(p[0]*.8*s+p[2]*.5,p[1]*1.5*s-p[2]*.3,7)-.5)+a*.6*(noise(p[0]*1.7*s-p[2],p[1]*2.4*s+p[2]*.7,9)-.5),fan=(p,q,r,a,n)=>a*near(p,q,r)*(1-2*Math.abs(Math.sin(Math.atan2(p[1]-q[1],p[0]-q[0])*n)));
// ---- Him
const EYE=[7.45,13.75,2.75],R=1.38;
const skull=blend(1.5,ellipsoid(10,13.4,-.3,4.5,4.3,4.3),ellipsoid(10,15.7,2.9,2.4,1.9,2.2),ellipsoid(7,16,1.2,2.2,2.2,2.4),ellipsoid(13,16,1.2,2.2,2.2,2.4),ellipsoid(10,17.7,-.5,2.9,2.2,2.4)),muzzle=blend(.45,skull,ellipsoid(9.1,16.35,4.65,1.12,.9,.95),ellipsoid(10.9,16.35,4.65,1.12,.9,.95),ellipsoid(10,17.95,3.5,1.25,.75,1.1));
const socket=sphere(...EYE,R+.06),headShape=p=>Math.max(muzzle(p),-socket(p),-flip(socket)(p));
// An ear is a leaf, hollow at the front. lean: how far its tip hangs outward. back: how far it falls back.
const EARS=[[1,.16,.05],[-1,.36,-.13]].map(([side,lean,back])=>{const into=p=>{const up=Math.max(0,10.4-p[1]),x=(p[0]-10)*side+2.15+up*lean*.45+up*up*lean*.055,z=p[2]+.7+up*up*back*.1;return [x,p[1],z-.34*x*x/(.55+up*.13)];},leaf=blend(.7,ellipsoid(0,5.6,0,1.62,4.75,.42),capsule([0,10.6,-.1],[0,8,-.1],.85,.75));return {into,shape:p=>leaf(into(p))*.85};});
// The lids are thin caps around the eyes. from: where the edge is, as an angle down from straight ahead; the rest of the cap goes over the top (or under) and back.
const lids=(up,edge)=>scale=>{const points=[],normals=[],quads=[],rim=[],A=Math.max(6,Math.round(14/scale)),B=Math.max(3,Math.round(6/scale)),way=up?-1:1;for(const mirror of [0,1]){const from=points.length;for(let j=0;j<=B+1;j++){const f=edge+Math.max(0,j-1)/B*1.9,r=j?R+.15:R-.02;for(let i=0;i<=A;i++){const b=(i/A-.5)*3,N=[Math.sin(b),Math.cos(b)*Math.sin(f)*way,Math.cos(b)*Math.cos(f)],p=N.map((v,x)=>v*r+EYE[x]);if(mirror){p[0]=20-p[0];N[0]*=-1;}points.push(p);normals.push(N);rim.push(j<2?1:0);}}
 for(let j=0;j<=B;j++)for(let i=0;i<A;i++)quads.push([from+j*(A+1)+i,from+j*(A+1)+i+1,from+(j+1)*(A+1)+i+1,from+(j+1)*(A+1)+i]);}return {points,normals,quads,rim};};
const paw=(at,out,down)=>{const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k),side=unit([down[1]*out[2]-down[2]*out[1],down[2]*out[0]-down[0]*out[2],down[0]*out[1]-down[1]*out[0]]),palm=add(at,down,.75);return blend(.3,capsule(at,add(at,down,1.1),.85,1.02),...[-.72,-.25,.25,.72].map((k,i)=>capsule(add(add(palm,side,k*.8),down,.3),add(add(add(palm,side,k*1.15),down,i%3?1.42:1.2),out,.22),.38,.33)),capsule(add(palm,side,-.6),add(add(add(palm,side,-1.35),down,.35),out,.4),.4,.33));};
// ---- His costume
const hat=(()=>{const cap=blend(.5,p=>Math.max(ellipsoid(10,12.9,-.2,5,4.2,4.8)(p),p[1]-10.9-(p[2]+.2)*-.06),p=>{const r=Math.hypot((p[0]-10)/1.02,p[2]+.25);return Math.hypot(r-4.55,(p[1]-10.85+(p[2]+.2)*.06)*.85)-.5;}),whole=blend(1.1,cap,chain(.9,[7.4,10.1,.1,2.1],[4,8.7,.5,1.75],[1.7,9.8,.9,1.35],[.7,12.6,1.1,.85],[.7,15.5,1.2,.42]),chain(.9,[12.6,10.1,.1,2.1],[16.2,9.2,.5,1.75],[18.5,10.7,.9,1.3],[19.4,13.5,1.2,.85],[19.2,16.3,1.3,.42]));
 return less(whole,p=>dents(p,.34)+fan(p,[2.9,11.7,1.3],2.3,.17,5)+fan(p,[17.2,12.6,1.3],2.3,.17,5)+fan(p,[6,11.2,3.2],2,.1,6)+fan(p,[14,11.2,3.2],2,.1,6)-.13*Math.exp(-((p[0]-10)**2)*45)*(p[1]<10.6?1:.6));})();
const bell=([x,y,z],r)=>less(sphere(x,y,z,r),p=>.09*r*Math.exp(-(((p[1]-y)/r/.11)**2))-(p[1]>y?.13*r*Math.exp(-((Math.min(Math.abs(p[0]-x),Math.abs(p[2]-z))/r/.12)**2)):0)),BELLS=[[.7,16.7,1.2],[19.2,17.5,1.3]];
const body=less(blend(1.5,ellipsoid(10,22.6,-.2,3.35,3,2.55),ellipsoid(10,26.4,.2,4,3.9,3.4),capsule([10,18.4,-.2],[10,21,-.2],1.9,2.3)),p=>dents(p,.26,.8)+fan(p,[6.6,23.8,1.6],2.2,.13,6)+fan(p,[13.4,23.8,1.6],2.2,.13,6)+.12*Math.sin(p[1]*3.4+noise(p[0]*.5,p[2]*.5,4)*4)*Math.exp(-((p[1]-28.8)**2)/2));
const gather=(p,q,n=9)=>.1*near(p,q,1.25)*Math.sin(Math.atan2(p[0]-q[0],p[2]-q[2])*n),rings=(p,q,r,a,way)=>a*near(p,q,r)*Math.sin((p[0]*way[0]+p[1]*way[1]+p[2]*way[2])*4.6+noise(p[0],p[2],3)*2.4);
const WRIST=[[3.95,28.2,1.7],[15.1,25.35,3.6]],arms=[less(chain(.8,[7,22,-.1,1.35],[5,24.4,-.6,1.5],[4.1,26.6,.2,1.45],[...WRIST[0],.82]),p=>dents(p,.3)+rings(p,[4.5,25.4,-.1],1.7,.13,[.3,1,.2])+gather(p,WRIST[0])),less(chain(.8,[13,22,-.1,1.35],[15.2,24.3,-.7,1.5],[16,25.9,.7,1.45],[...WRIST[1],.82]),p=>dents(p,.3)+rings(p,[15.7,25.3,.2],1.7,.15,[.3,.9,-.6])+gather(p,WRIST[1]))];
const leg=less(chain(.9,[8.1,28.4,.1,2.05],[7.25,30.3,.45,1.75],[7,31.9,.1,1.05]),p=>dents(p,.32)+rings(p,[7.1,31,.3],1.5,.13,[.2,1,.1])),shoe=(()=>{const f=chain(.7,[6.95,32,-.2,.95],[6.9,32.85,-.7,1.02],[6.7,32.75,1.5,1.2],[6.35,32.95,3.4,1.12],[6.05,32.5,4.9,.72],[5.95,31.3,5.6,.42],[6,30.7,5.1,.3]);return p=>Math.max(f(p)-.09*Math.exp(-((p[1]-33.35)**2)*60),p[1]-33.95);})();
// ---- Pleated frills: rings of cloth laid in folds, thin, so they are made as a sheet and not from a solid. s runs from the neck (0) to the edge (1) and back underneath.
const frill=({at,r0,r1,n,wave,fall,rows,steps,axis=[0,1,0],flat=1})=>{const up=unit(axis),e1=unit(Math.abs(up[1])>.9?[1,0,0]:[up[2],0,-up[0]]),e2=[up[1]*e1[2]-up[2]*e1[1],up[2]*e1[0]-up[0]*e1[2],up[0]*e1[1]-up[1]*e1[0]],put=(a,s)=>{const w=Math.sin(n*a),b=a+.42*Math.sin(2*n*a)/n*s,r=r0+(r1-r0)*s*(1-.05*w),y=fall*s**1.6+wave*w*s**.8+.12*Math.sin(a*3+1)*s;return at.map((v,i)=>v+e1[i]*Math.sin(b)*r+e2[i]*Math.cos(b)*r*flat+up[i]*y);};
 return scale=>{const points=[],normals=[],masks=[],quads=[],A=n*Math.max(4,Math.round(steps/scale)),B=Math.max(2,Math.round(rows/scale)),L=2*B+1;for(let j=0;j<=L;j++){const over=j<=B,s=over?j/B:(L-j)/B;for(let i=0;i<A;i++){const a=i/A*Math.PI*2,p=put(a,s),da=put(a+.01,s).map((v,x)=>v-p[x]),ds=put(a,s+.02).map((v,x)=>v-p[x]);let N=unit([da[1]*ds[2]-da[2]*ds[1],da[2]*ds[0]-da[0]*ds[2],da[0]*ds[1]-da[1]*ds[0]]);if(dot(N,up)>0===over)N=N.map(v=>-v);points.push(p.map((v,x)=>v+N[x]*.05));normals.push(N);masks.push([s,(over?1:-1)*Math.sin(n*a)*s]);}}
  for(let j=0;j<L;j++)for(let i=0;i<A;i++)quads.push([j*A+i,j*A+(i+1)%A,(j+1)*A+(i+1)%A,(j+1)*A+i]);return {points,normals,quads,masks};};};
const whiskers=()=>{const points=[],normals=[],quads=[];for(const side of [-1,1])for(const [y,z,rise,len] of [[16,4.9,-.5,3.6],[16.3,5.1,-.1,4.1],[16.6,4.9,.35,3.8],[16.75,4.6,.8,3]]){const at=t=>[10+side*(1.7+len*t),y+rise*t*1.6+1.1*t*t,z+.35*t-1.5*t*t],from=points.length;for(let i=0;i<=6;i++){const t=i/6,w=.036*(1-t*.8);for(let k=0;k<3;k++){const a=k*2.094,q=at(t);points.push([q[0],q[1]+Math.cos(a)*w,q[2]+Math.sin(a)*w]);normals.push([0,Math.cos(a),Math.sin(a)]);}}for(let i=0;i<6;i++)for(let k=0;k<3;k++)quads.push([from+i*3+k,from+i*3+(k+1)%3,from+i*3+3+(k+1)%3,from+i*3+3+k]);}return {points,normals,quads};};
const both=f=>union(f,flip(f)),front=(f,x,y)=>{let z=9;while(f([x,y,z])>.01)z-=Math.max(.01,f([x,y,z])*.6);return z;};
const plate=(y)=>{const z=front(body,10,y);return less(ellipsoid(10,y,z+.02,.72,.72,.26),p=>.05*Math.exp(-((Math.hypot(p[0]-10,p[1]-y)-.55)**2)*90)-.16*Math.exp(-(((Math.abs(p[0]-10)-.17)**2+(p[1]-y)**2)*160)));};
// kind: the pattern or cloth bunny.js draws. move: 0 body, 1 head, 2 and 3 his ears, 4 the lids that blink, 5 the nose, 6 the arm that waves, 7 the other arm. mask: how much of the second color (alt). fur: how long, and which way it lies.
const ear=(i)=>({fur:p=>({long:.3+.3*soft(8,10,p[1])+(EARS[i].into(p)[2]>.05?-.17:0),way:[(p[0]-(i?12.5:7.5))*.25,-1,-.15]}),cell:.35,kind:1,move:2+i,shape:EARS[i].shape,ramp:SNOW,alt:SKIN,mask:(p,n)=>{const q=EARS[i].into(p),w=1.62*Math.sqrt(Math.max(0,1-((q[1]-5.6)/4.75)**2));return n[2]>-.1?clamp(.5+(w*.74-Math.abs(q[0]))*1.6):0;}});
const parts=[ear(0),ear(1),
 {fur:p=>{const c=Math.hypot(p[0]-10,p[1]-15.7,(p[2]-5)*.7);return {long:.16+.75*soft(1.6,5.2,c)+.25*soft(15.5,17.5,p[1])*soft(2.4,4,Math.abs(p[0]-10)),way:[p[0]-10,(p[1]-14.6)*1.1+.4,(p[2]-6.2)*.9]};},cell:.56,kind:2,move:1,shape:headShape,ramp:SNOW,alt:PINK.slice(1),mask:p=>p[2]>-1.5?.95*Math.max(near(p,[6.1,16.3,3.4],1.45),near(p,[13.9,16.3,3.4],1.45)):0},
 ...[0,1].map(i=>({fur:()=>({long:.13,way:[i?-.4:.1,1,i?.5:.2]}),cell:.3,move:i?6:7,held:WRIST[i][1],shape:paw(WRIST[i],i?[-.25,-.2,.95]:[-.1,.05,1],unit(i?[-.25,.75,.6]:[-.12,1,.25])),ramp:SNOW})),
 {fur:p=>({long:1.5,way:[p[0]-10,(p[1]-28.4)+.5,p[2]+3.6]}),cell:.8,held:28.4,shape:sphere(10,28.4,-4.1,1.35),ramp:SNOW},
 {cell:.24,kind:8,move:1,shape:both(sphere(...EYE,R)),ramp:INK,gloss:.95,plain:true},
 {sheet:lids(true,.98),move:4,kind:12,ramp:LID,alt:INK},{sheet:lids(false,.86),move:1,kind:12,ramp:LID,alt:INK},
 {cell:.17,kind:9,move:5,shape:less(blend(.25,ellipsoid(10,15.45,5.2,.72,.42,.5),ellipsoid(10,15.8,5.35,.3,.4,.4)),p=>-.14*Math.exp(-(((Math.abs(p[0]-10)-.38)**2*22+(p[1]-15.62)**2*70)))),ramp:PINK,gloss:.6},
 {cell:.22,move:1,shape:ellipsoid(10,17.35,4.5,.95,.5,.75),ramp:['#2a0d18','#4a1f30','#6d3044']},
 {cell:.15,kind:3,move:1,shape:union(box(9.67,17.72,5.18,.31,.66,.17,.13),box(10.33,17.72,5.18,.31,.66,.17,.13)),ramp:IVORY,gloss:.42},
 {cell:.38,kind:4,move:1,shape:hat,ramp:COAL,alt:SNOW},
 {cell:.24,kind:5,move:1,shape:union(...BELLS.map(b=>bell(b,1.12))),ramp:SNOW.slice(1),opal:true,gloss:.8,shine:18},
 {cell:.46,kind:6,shape:body,ramp:COAL,alt:SNOW},
 {cell:.42,kind:10,move:7,shape:arms[0],ramp:SNOW},{cell:.42,kind:10,move:6,shape:arms[1],ramp:COAL},
 {cell:.5,kind:10,shape:leg,ramp:COAL},{cell:.5,kind:10,shape:flip(leg),ramp:SNOW},
 {cell:.38,kind:13,held:33.9,shape:shoe,ramp:COAL,gloss:.34},{cell:.38,kind:13,held:33.9,shape:flip(shoe),ramp:LEATHER,gloss:.34},
 {cell:.17,kind:5,held:33.9,shape:both(bell([6.05,30.45,4.75],.5)),ramp:SNOW.slice(1),opal:true,gloss:.8,shine:18},
 {cell:.17,kind:14,held:p=>[23.6,26,28.3].reduce((a,b)=>Math.abs(b-p[1])<Math.abs(a-p[1])?b:a),shape:union(...[23.6,26,28.3].map(plate)),ramp:SNOW.slice(2),opal:true,gloss:.7},
 {sheet:frill({at:[10,20.1,-.1],r0:2.3,r1:6.5,n:15,wave:.5,fall:1.6,rows:5,steps:8,flat:.9}),kind:7,ramp:COAL,alt:COAL},
 {sheet:frill({at:[10,19.35,-.1],r0:2.2,r1:5.7,n:14,wave:.62,fall:1.15,rows:5,steps:8,flat:.92}),kind:7,ramp:SNOW.slice(1),alt:COAL,opal:true},
 {move:7,held:WRIST[0][1],sheet:frill({at:WRIST[0],r0:.8,r1:1.75,n:9,wave:.2,fall:.55,rows:2,steps:6,axis:[-.1,1,.3]}),kind:7,ramp:SNOW.slice(1),alt:COAL,opal:true},
 {move:6,held:WRIST[1][1],sheet:frill({at:WRIST[1],r0:.8,r1:1.75,n:9,wave:.2,fall:.55,rows:2,steps:6,axis:[-.25,.45,.85]}),kind:7,ramp:SNOW.slice(1),alt:COAL,opal:true},
 {sheet:s=>s>1?null:whiskers(),kind:11,move:1,ramp:['#cfc8d6','#ffffff']}];
// The frills throw their shade as flat rings.
const ghost=([x,y,z],r,t)=>p=>Math.max(Math.hypot(p[0]-x,(p[2]-z)*1.08)-r,Math.abs(p[1]-y-.03*(p[0]-x)**2)-t),solid=parts.filter(p=>p.shape),shapes=solid.map(p=>p.shape),ruff=ghost([10,20.5,-.1],5.3,.3);
const field=(p,own)=>{let d=own?99:ruff(p);for(const s of shapes)d=Math.min(d,s(p));return d;};
const grad=(f,p,e=.05)=>unit([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(a)-f(b);}));
function net(f,c){let lo=[99,99,99],hi=[-99,-99,-99];for(let x=-3;x<=W+3;x+=.5)for(let y=-3;y<=H+3;y+=.5)for(let z=-9;z<=11;z+=.5)if(f([x,y,z])<.6)[x,y,z].forEach((v,i)=>{lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v);});lo=lo.map(v=>v-.6-c);const n=hi.map((v,i)=>Math.ceil((v+.6+c-lo[i])/c)+1),[A,B]=n,id=(i,j,k)=>i+A*(j+B*k),v=new Float32Array(A*B*n[2]);
 for(let k=0;k<n[2];k++)for(let j=0;j<B;j++)for(let i=0;i<A;i++)v[id(i,j,k)]=f([lo[0]+i*c,lo[1]+j*c,lo[2]+k*c]);
 const points=[],index=new Int32Array(v.length).fill(-1),quads=[];
 for(let k=0;k<n[2]-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){const g=[];let inside=0;for(let q=0;q<8;q++){const d=v[id(i+(q&1),j+(q>>1&1),k+(q>>2))];g.push(d);if(d<0)inside++;}if(!inside||inside===8)continue;
  const s=[0,0,0];let m=0;for(let a=0;a<8;a++)for(const b of [1,2,4]){if(a&b)continue;const e=a|b;if(g[a]<0===g[e]<0)continue;const t=g[a]/(g[a]-g[e]);for(let x=0;x<3;x++)s[x]+=mix(a>>x&1,e>>x&1,t);m++;}
  const p=[i,j,k].map((q,x)=>lo[x]+(q+s[x]/m)*c),p0=[...p];for(let r=0;r<4;r++){const d=f(p),q=grad(f,p);for(let x=0;x<3;x++)p[x]=clamp(p[x]-q[x]*d*.8,p0[x]-c*.6,p0[x]+c*.6);}index[id(i,j,k)]=points.length;points.push(p);}
 for(let k=1;k<n[2]-1;k++)for(let j=1;j<B-1;j++)for(let i=1;i<A-1;i++){const a=v[id(i,j,k)]<0;for(let x=0;x<3;x++){const e=[0,0,0],U=[0,0,0],V=[0,0,0];e[x]=1;U[(x+1)%3]=1;V[(x+2)%3]=1;if(a===v[id(i+e[0],j+e[1],k+e[2])]<0)continue;const at=(p,q)=>index[id(i-U[0]*p-V[0]*q,j-U[1]*p-V[1]*q,k-U[2]*p-V[2]*q)],q=[at(1,1),at(0,1),at(0,0),at(1,0)];if(q.every(t=>t>=0))quads.push(q);}}
 return {points,quads};}
const tilt=o.tilt*Math.PI/180,ct=Math.cos(tilt),st=Math.sin(tilt),LIGHT=unit([-.55,-.7,.75]),HALF=unit([LIGHT[0],LIGHT[1],LIGHT[2]+1]),lean=v=>[v[0],v[1]*ct-v[2]*st,v[1]*st+v[2]*ct],SIDES=[1,-1].map(s=>{const m=([x,y,z])=>[x,y,z*s];return {light:unit(m(lean(LIGHT))),half:unit(m(lean(HALF))),eye:m([0,-st,ct])};});
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),shade=(r,t)=>{const v=clamp(t)*(r.length-1),i=Math.min(r.length-2,Math.floor(v)),a=hex(r[i]),b=hex(r[i+1]);return a.map((c,k)=>mix(c,b[k],v-i));};
const HUES=['#ffc4e1','#e3c6ff','#c3d2ff','#bdf0f4','#c9f6d8','#fbf3d2','#ffd0e0'].map(h=>lab(hex(h))),hue=t=>{const v=((t%1+1)%1)*HUES.length,i=Math.floor(v),m=v-i,s=m*m*(3-2*m),a=HUES[i],b=HUES[(i+1)%HUES.length];return [1,2].map(c=>a[c]+(b[c]-a[c])*s);};
function opal(c,u,v,{keep=.25,lift=.42,turns=1.5,seed=1,tint=1.15,flash:shine=1}){const [L,a,b]=lab(c),on=clamp((L-.36)/.14);if(!on)return c;const size=Math.max(W,H),flow=noise(u/size*5,v/size*5,seed)*.55,[p,q]=hue((u*.8+v*1.1)/size*turns*.7+L*turns*.75+flow),flash=Math.max(0,Math.sin(((u-v*.6)/size*2.2+L*1.6+flow)*Math.PI*2)-.82)*.35*shine,light=Math.min(.99,L+(1-L)*lift*on+flash*on*(1-L)),k=on*(1-keep);return rgb([light,a*(1-k)+p*k*tint,b*(1-k)+q*k*tint]);}
// Both colors of a point, and how open it lies. Where the front lamp hands over to the back one they are mixed, or there would be a line down his sides.
function colors(part,p,n,own){let open=0;for(let s=1;s<=4;s++){const l=s*.9;open+=(l-Math.max(0,field(p.map((v,i)=>v+n[i]*l),own)))/l/(s+1);}const occlusion=clamp(1-open*.55,.3,1),S=o.shadow??.45;
 const [front,back]=SIDES.map(({light,half,eye})=>{let lit=1;for(let t=.5;t<14;){const d=field(p.map((v,i)=>v+light[i]*t),own);if(d<.02){lit=0;break;}lit=Math.min(lit,7*d/t);t+=clamp(d,.25,1.5);}
  const diffuse=Math.max(0,dot(n,light))*mix(1-S,1,lit),facing=Math.max(0,dot(n,eye)),spec=(part.gloss||0)*Math.max(0,dot(n,half))**(part.shine||28)*lit,rim=(part.rim??.12)*(1-facing)**3*(.5-.5*n[1]);return clamp(((o.ambient??.3)+diffuse*.78)*occlusion+Math.min(rim,.12)+spec);});
 const tone=part.glow?1:mix(back,front,soft(-.3,.3,dot(n,SIDES[0].light)-dot(n,SIDES[1].light))),u=p[0],v=H/2+(p[1]-H/2)*ct+p[2]*st;
 return {open:occlusion,both:[part.ramp,part.alt||part.ramp].map(r=>{let c=opal(shade(r,tone),u,v,{keep:1,lift:.24,flash:0});if(part.opal)c=opal(c,u,v,o.opal);const q=lab(c);q[0]=clamp(q[0]*1.05-.03);q[1]*=1.12;q[2]*=1.12;return rgb(q).map(x=>clamp(Math.round(x),0,255));})};}
// He is drawn squat and then pulled up tall: his legs most, his body and arms a little. h: height above the floor. Paws, frills, tail, buttons and all of his head are only moved up, so they keep their shape. LIFT in bunny.js is how far his head goes up.
const pulled=h=>h+Math.max(0,Math.min(h,4.2)-2)*1.4+Math.max(0,Math.min(h,12.5)-4.2)*.23,steep=h=>h<2||h>12.5?1:h<4.2?2.4:1.23,LIFT=pulled(20)-20;
const tall=(part,p,n)=>{const h=FOOT-p[1],by=typeof part.held==='function'?part.held(p):part.held;if(part.move&&part.move<6)return {h:h+LIFT,n};if(by!==undefined)return {h:h+pulled(FOOT-by)-(FOOT-by),n};return {h:pulled(h),n:unit([n[0],n[1]/steep(h),n[2]])};};
// The fur grows short wherever something sits on it.
const TOPS=solid.filter(p=>!p.fur).map(p=>p.shape);
function fur(part,p,n){if(!part.fur)return {long:0,way:[0,0,0]};let {long,way}=part.fur(p),room=9;for(const t of TOPS)room=Math.min(room,t(p));long*=soft(.02,.8,room);const d=dot(way,n);return {long,way:unit(way.map((v,i)=>v-n[i]*d+1e-6))};}
const V=[],T=[],starts=[];
for(const scale of [1,1.7,2.9]){const first=T.length;let furry=0;
 for(const part of [...parts].sort((a,b)=>!!b.fur-!!a.fur)){const {cell,kind=0,move=0}=part;let made;
  if(part.sheet){made=part.sheet(scale);if(!made)continue;}else{made=net(part.shape,Math.min(cell*scale,Math.max(.24,cell*1.6)*(scale>2?1.6:1)));made.normals=made.points.map(p=>grad(part.shape,p));}
  const {points,normals,quads,masks,rim}=made,hidden=points.map(p=>{if(part.sheet)return false;return solid.some(q=>q!==part&&q.shape(p)<((q.move||0)===move?-.12:move>5||q.move>5?-.3:-.6));});
  const used=new Map();for(const q of quads){if(q.every(i=>hidden[i]))continue;const ids=q.map(i=>{if(!used.has(i)){const p=points[i],n=normals[i],c=colors(part,p,n,!!part.sheet),h=fur(part,p,n);let open=c.open,mask=part.mask?part.mask(p,n):rim?rim[i]:0;
    // Deep in a fold of a frill it is dark.
    if(masks){const [s,w]=masks[i];mask=s;const k=clamp(.80-.36*w+.1*s,.3,1.08)*(.6+.4*s);open*=k;for(const a of c.both)for(let x=0;x<3;x++)a[x]=Math.round(a[x]*(.42+.58*k));}
    used.set(i,V.length);const up=tall(part,p,n);V.push({p:[p[0]-W/2,up.h,p[2]],n:[up.n[0],-up.n[1],up.n[2]],kind:kind+16*move,way:[h.way[0],-h.way[1],h.way[2]],long:h.long,shine:part.gloss||0,open,mask,a:c.both[0],b:c.both[1]});}return used.get(i);});
   // Split along the shorter way across, and turn each half to face out by itself.
   const P=ids.map(i=>V[i].p),far=(a,b)=>Math.hypot(...P[a].map((v,x)=>v-P[b][x]));for(const t of far(0,2)<=far(1,3)?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){const [a,b,c]=t.map(i=>V[ids[i]]),e=b.p.map((v,x)=>v-a.p[x]),g=c.p.map((v,x)=>v-a.p[x]),out=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],m=a.n.map((v,x)=>v+b.n[x]+c.n[x]),r=t.map(i=>ids[i]);if(r[0]!==r[1]&&r[1]!==r[2]&&r[0]!==r[2])T.push(dot(out,m)>0?r:[r[0],r[2],r[1]]);}}
  if(part.fur)furry=T.length;}
 starts.push(first*3,furry*3,T.length*3);}
// ---- Written like bath-cats.bin: a line of numbers per kind of number, each as the step from the one before, low bytes first.
const n=V.length,ix=T.flat(),cols=[],col=(wide,f)=>{for(let k=0;k<wide;k++)cols.push(V.map(v=>Math.round(f(v)[k])&65535));};if(n>65535)throw Error('Too many points');
const small=a=>a.map(x=>x*127);// Places to 0.15 mm: finer only makes the file bigger.
col(3,v=>v.p.map(x=>Math.round(x*400)*2));col(1,v=>[v.kind]);col(3,v=>small(v.n));col(1,v=>small([v.shine]));col(3,v=>small(v.way));col(1,v=>small([Math.min(1,v.long/2)]));col(3,v=>v.a);col(1,v=>[v.open*255]);col(3,v=>v.b);col(1,v=>[v.mask*255]);cols.push(ix);
const top=[n,ix.length,...starts],out=cols.flatMap(a=>{let was=0;const lo=Buffer.alloc(a.length),hi=Buffer.alloc(a.length);a.forEach((x,i)=>{const d=x-was&65535;was=x;lo[i]=d&255;hi[i]=d>>8;});return [lo,hi];}),head=Buffer.alloc(top.length*4);top.forEach((x,i)=>head.writeUInt32LE(x,i*4));
const file=gzipSync(Buffer.concat([head,...out]),{level:9});writeFileSync(new URL('../../shared/book/room/bunny.bin',import.meta.url),file);
console.log('lift',LIFT.toFixed(3),n,'points; faces fine to coarse (furry/all):',[0,1,2].map(l=>`${(starts[l*3+1]-starts[l*3])/3}/${(starts[l*3+2]-starts[l*3])/3}`).join(', '),'; bytes',file.length,'; lowest',Math.min(...V.map(v=>v.p[1])).toFixed(2),'highest',Math.max(...V.map(v=>v.p[1])).toFixed(2));
