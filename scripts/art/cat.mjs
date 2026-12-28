// The tortoiseshell cat, painted hair by hair like the paw in fur.mjs. Units are 4 art pixels.
// Each part is a height field with its own hair direction; parts are painted back to front.
import {paint,random,ramp,strand} from './fur.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const CAT={width:26,height:28};
const BLACK=['#060507','#0c0a0e','#141117','#1f1a22','#2e2730','#453b46','#6f626e'],GINGER=['#4d1f0d','#84390f','#b95a18','#df8029','#f5a245','#ffc67c','#ffe6b8'],WHITE=['#7d6c78','#ab99a2','#d6c8cb','#f0e6e4','#fbf5f1','#ffffff'];
function brushes(seed){
 const rnd=random(seed);
 const dome=(cx,cy,rx,ry,z)=>(x,y)=>{const d=1-((x-cx)/rx)**2-((y-cy)/ry)**2;return d>0?Math.sqrt(d)*z:0;},most=(...s)=>(x,y)=>Math.max(...s.map(f=>f(x,y)));
 const tube=(points,r)=>(x,y)=>{let h=0;for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)),q=r((i-1+t)/(points.length-1)),d=1-((x-ax-dx*t)**2+(y-ay-dy*t)**2)/q/q;if(d>0)h=Math.max(h,Math.sqrt(d)*q);}return h;};
 // Orange patches with ragged edges; everything else is black, and socks are white.
 const patch=(list,x,y)=>list.some(([a,b,p,q])=>((x-a)/p)**2+((y-b)/q)**2<.72+rnd()*.5);
 const tone=(h,x,y)=>{const e=.35,gx=(h(x+e,y)-h(x-e,y))/2/e,gy=(h(x,y+e)-h(x,y-e))/2/e,l=Math.hypot(gx,gy,1);let near=0;for(let i=0;i<8;i++)near+=h(x+Math.cos(i*.785)*1.4,y+Math.sin(i*.785)*1.4)/8;return clamp((.3+.66*Math.max(0,(gx*.46+gy*.64+.66)/l))*clamp(1-(near-h(x,y))*.3,.45,1.08));};
 // Ears sit behind the forehead hair.
 const ear=(a,b,c,ia,ib,ic,s)=>{let out=`<path d="M${a}Q${s<0?'4.4 4.4':'16 4.4'} ${b}Q${s<0?'7.6 2.6':'12.8 2.6'} ${c}Z" fill="#17111c" stroke="#0b080e" stroke-width=".3" stroke-linejoin="round"/><path d="M${ia}L${ib}L${ic}Z" fill="#b8747c"/>`;for(let i=0;i<150;i++){const t=rnd(),x=(s<0?5.5:14.9)+(rnd()-.5)*2.6,y=6.6-t*3.4;out+=strand(x,y,-Math.PI/2+s*(.15+rnd()*.4)+(rnd()-.5)*.5,.9+rnd()*.9,.13,(rnd()-.5)*.8,ramp(rnd()<.32?WHITE:BLACK,.35+rnd()*.4),.75);}for(let i=0;i<260;i++){const t=rnd()*.92,left=rnd()<.5,p=(left?a:c).split(' ').map(Number),q=b.split(' ').map(Number),x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;out+=strand(x,y,Math.atan2(q[1]-p[1],q[0]-p[0])+(rnd()-.5)*.7,.7+rnd()*.6,.17,(rnd()-.5)*.6,ramp(s>0&&rnd()<.45?GINGER:BLACK,.3+rnd()*.35),.9);}return out;};
 const paintPart=p=>{const [x0,y0,x1,y1]=p.box,hairs=[];let under='';
  for(let y=y0;y<y1;y+=.25)for(let x=x0;x<x1;x+=.25)if(p.height(x+.12,y+.12)>.55){const c=p.coat(x,y);under+=`<rect x="${x}" y="${y}" width=".3" height=".3" fill="${ramp(c,tone(p.height,x,y)*.62*(p.dim??1))}"/>`;}
  for(let i=0;i<p.count;i++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0),h=p.height(x,y);if(h<=.2)continue;const edge=h<1,guard=edge&&rnd()<.35,c=p.coat(x,y);
   hairs.push([p.order(x,y)+rnd()*1.1,strand(x,y,p.flow(x,y)+(rnd()-.5)*(edge?.85:.45),p.length*(.6+rnd()*.7)*(guard?p.fluff??1.35:1),guard?.13:.15+rnd()*.15,(rnd()-.5)*.9,ramp(c,tone(p.height,x,y)*(p.dim??1)+(rnd()-.5)*.2-(c===WHITE?.05:0)),.94)]);}
  return under+hairs.sort((a,b)=>a[0]-b[0]).map(h=>h[1]).join('');};
 // Face: almond eyes, a small nose and a quiet mouth.
 const eye=(x,y,s)=>`<g transform="translate(${x} ${y}) rotate(${s*7})"><path d="M-1.75 .15Q-.7 -1.35 .75 -1.05Q1.6 -.8 1.8 .1Q.9 1.2 -.25 1.15Q-1.2 1 -1.75 .15Z" transform="scale(${s} 1)" fill="#08060a"/><path d="M-1.4 .12Q-.6 -1.05 .65 -.8Q1.3 -.6 1.45 .08Q.7 .93 -.2 .88Q-1 .78 -1.4 .12Z" transform="scale(${s} 1)" fill="url(#iris)"/><ellipse cx="${.06*s}" cy=".02" rx=".42" ry=".84" fill="#08060a"/><circle cx="-.42" cy="-.42" r=".3" fill="#fff"/></g>`;
 const whisker=(x,y,a,l)=>strand(x,y,a,l,.13,a>1.5||a<-1.5?-.25:.25,'#f4ecf2',.8);
 const face=(happy=false)=>`<defs><radialGradient id="iris" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#f2f08a"/><stop offset=".55" stop-color="#b9c944"/><stop offset="1" stop-color="#5f7a26"/></radialGradient></defs>${happy?'<path d="M6 8.7Q7.5 7.2 9 8.7M10.9 8.7Q12.4 7.2 13.9 8.7" fill="none" stroke="#f1e6a0" stroke-width=".5" stroke-linecap="round"/>':eye(7.6,8.5,-1)+eye(12.4,8.5,1)}`
  +`<path d="M9.15 10.15Q9.95 9.8 10.75 10.15Q10.6 10.85 9.95 11.1Q9.3 10.85 9.15 10.15Z" fill="#d98088" stroke="#5a2a36" stroke-width=".14"/><path d="M9.95 11.1V11.6M8.7 11.9Q9.5 12.25 9.95 11.6Q10.4 12.25 11.2 11.9" fill="none" stroke="#08060a" stroke-width=".26" stroke-linecap="round"/>`
  +[[7.9,11.1,3,4],[7.9,11.5,2.8,3.8],[8.1,11.9,2.6,3.2]].map(([x,y,a,l])=>whisker(x,y,a,l)).join('')+[[12,11.1,.14,4],[12,11.5,.34,3.8],[11.8,11.9,.54,3.2]].map(([x,y,a,l])=>whisker(x,y,a,l)).join('');
 // The head as one piece, for poses that move or turn it. (10,9) is its middle.
 const EARS=()=>ear('4.9 8.2','5.3 1.9','9.4 4.9','5.7 6.9','5.8 3.4','8 5.3',-1)+ear('11.2 4.9','15.1 1.9','15.6 8.2','12.5 5.3','14.6 3.4','14.8 6.9',1);
 return {rnd,dome,most,tube,patch,paintPart,face,EARS};
}
const nose=[9.9,10.3];
const headPart=({most,dome,patch})=>({height:most(dome(10.2,8.7,5.4,4.7,4),dome(6.9,10.5,2.7,2.2,2.6),dome(13.5,10.5,2.7,2.2,2.6),dome(9.9,10.9,2.3,1.7,4.6)),box:[3,3,18,15],flow:(x,y)=>Math.atan2(y-nose[1]+.3,(x-nose[0])*1.05),order:(x,y)=>-Math.hypot(x-nose[0],y-nose[1]),coat:(x,y)=>patch([[12.9,6.8,2.1,2.5],[5.6,10.9,1.3,1.5]],x,y)?GINGER:BLACK,count:7600,length:1.3});
export function catArt(density=10){
 const kit=brushes(73),{rnd,dome,most,tube,patch,paintPart,face,EARS}=kit,{width:W,height:H}=CAT;
 const parts=[],add=(height,box,flow,order,coat,count,length=1.5)=>parts.push({height,box,flow,order,coat,count,length,fluff:1.75});
 const down=(x,y)=>-y,tailPath=[[17.6,24.6],[20.8,24.4],[22.5,21.6],[22,17.6],[22.7,14.8]];
 // Tail: hair lies toward the tip.
 add(tube(tailPath,t=>1.8+.85*Math.sin(t*Math.PI)),[15,10,26,28],(x,y)=>y>23.4?-.35+(x-20)*-.12:-Math.PI/2+(x-22.2)*.35,(x,y)=>y>23.4?-x+40:y,(x,y)=>patch([[22.3,18.6,2.4,1.5]],x,y)?GINGER:BLACK,6400,2.3);
 // Back and chest.
 add(most(dome(12.6,17.6,6,7.6,4.6),dome(15.2,20,6.2,6.6,4.8)),[5,8,23,28],(x,y)=>Math.PI/2-clamp((x-13)/8,-1,1)*.75,down,(x,y)=>patch([[17.6,15.8,2,2.1],[19.6,21.4,1.5,1.9],[9.2,16.4,1.3,1.7]],x,y)?GINGER:BLACK,11500,2.3);
 // Folded back leg with its white foot.
 add(dome(16.9,21.6,4.5,4.7,3.6),[12,16,22,27],(x,y)=>Math.PI/2+clamp((x-16.9)/5,-1,1)*-.6+.25,down,(x,y)=>patch([[17.8,19.7,1.9,1.5]],x,y)?GINGER:BLACK,5400,2);
 add(dome(15,26,3.4,1.5,1.6),[11,24,19,28],()=>Math.PI-.1,x=>x,()=>WHITE,1900,1.15);
 // Front legs and socks.
 for(const [x0,shift] of [[12.3,.4],[8.3,0]])add(most(tube([[x0+.5,16.5],[x0+.1,21],[x0,25]],t=>2.05-.4*t),dome(x0-.35,25.8+shift*.5,2.15,1.45,1.7)),[x0-3,14.5,x0+3.4,28],(x,y)=>Math.PI/2-clamp((x-x0)/2.4,-1,1)*.4,down,(x,y)=>y>22.1+rnd()*.9?WHITE:patch([[8.6,19,1.4,1.2]],x,y)?GINGER:BLACK,3500,1.45);
 // Chest ruff over the tops of the legs.
 add(most(dome(10.4,15.2,4.9,3.9,3),dome(10.2,17,3.4,3,2.6)),[4,10,17,22],(x,y)=>Math.PI/2-(x-10.4)*.13,down,(x,y)=>patch([[12.2,15.8,1.5,1.9]],x,y)?GINGER:BLACK,5200,3);
 // Head: hair spreads away from the nose; the cheeks are the fluffiest part.
 parts.push({...headPart(kit),count:9000,length:1.6,fluff:1.8});
 let body=''; parts.forEach((p,i)=>{if(i===parts.length-1)body+=EARS();body+=paintPart(p);});
 body+=face()
  // Toe lines on the socks.
  +[[7.4,25.9],[8.5,26],[11.5,26.1],[12.6,26.2],[12.9,26.1]].slice(0,4).map(([x,y])=>`<path d="M${x} ${y}Q${x-.1} ${y+.5} ${x} ${y+.95}" stroke="#8d7a86" stroke-width=".22" fill="none" stroke-linecap="round"/>`).join('');
 return paint(W,H,density,body);
}
// Moving poses, all facing left. Each returns one frame at its own size.
const ORANGE=[[17.5,8.8,2.4,2],[24.5,11.4,1.9,2],[20.6,13.4,1.3,1.1]];
const leg=(kit,[ax,ay],[bx,by],[cx,cy],r,dim)=>{const {tube,dome,most,rnd}=kit,end=(x,y)=>Math.hypot(x-cx,y-cy);return {dim,height:most(tube([[ax,ay],[bx,by],[cx,cy]],t=>r*(1.15-.5*t)),dome(cx-.35,cy+.1,1.65,1.15,1.4)),box:[Math.min(ax,bx,cx)-3,Math.min(ay,by,cy)-3,Math.max(ax,bx,cx)+3,Math.max(ay,by,cy)+3],flow:()=>Math.atan2(cy-ay,cx-ax),order:(x,y)=>-end(x,y)*-1,coat:(x,y)=>end(x,y)<2.5+rnd()*.7?WHITE:BLACK,count:2300,length:1.1};};
export const RUN={width:38,height:24,frames:4},ROLL={width:36,height:24,frames:2};
const GALLOP=[
 {arch:-2.2,chest:[13.6,11.6],hip:[23.4,11.6],head:[7.8,8.6],tail:[[26,10.4],[30,8],[34.4,8.6]],front:[[[14.6,16],[17.4,18.8]],[[13.8,16],[15.2,19.8]]],hind:[[[21,16.4],[19.4,18.4]],[[22,16.6],[18.4,20]]]},
 {arch:-.4,chest:[12.4,10.6],hip:[25,12.4],head:[6.8,7.6],tail:[[28,11.6],[31.6,9.8],[35.4,7]],front:[[[9,14],[6,15.4]],[[9.6,14.6],[7,17]]],hind:[[[27.4,17],[31.4,19.8]],[[26.6,17.4],[29.6,21.4]]]},
 {arch:1,chest:[11.8,11.4],hip:[25.8,11.4],head:[6.4,8.8],tail:[[29,10.2],[32.4,7.4],[35.6,5.6]],front:[[[7.6,15],[3.8,16.4]],[[8.4,15.8],[4.8,18.2]]],hind:[[[30,14.8],[34.2,16.2]],[[29.4,15.6],[33,18]]]},
 {arch:-.8,chest:[12.8,12.4],hip:[24.6,10.6],head:[7,10],tail:[[27.4,9],[30.8,6],[34.2,4.6]],front:[[[12.6,17],[13.6,21.4]],[[11.4,17.2],[10.4,21.6]]],hind:[[[26.6,15.4],[25.4,18.4]],[[25.6,15.8],[23.2,19.4]]]}];
const place=(body,[x,y],scale,turn=0)=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(-10 -9)">${body}</g>`;
export async function catRun(density=10){
 return Promise.all(GALLOP.map(async(g,i)=>{
  const kit=brushes(200+i),{tube,patch,paintPart}=kit,mid=[(g.chest[0]+g.hip[0])/2,(g.chest[1]+g.hip[1])/2+g.arch],shift=mid[0]-19,spine=x=>(x>mid[0]?.12:-.05)-g.arch*.02;
  const limbs=(side,dim)=>[leg(kit,[g.hip[0]+.4,g.hip[1]+1.4],g.hind[side][0],g.hind[side][1],2.5,dim),leg(kit,[g.chest[0]-.4,g.chest[1]+1.6],g.front[side][0],g.front[side][1],2,dim)];
  const tail={height:tube([[g.hip[0]+2.6,g.hip[1]-.6],...g.tail],t=>1.3+.75*Math.sin(t*Math.PI*.8)),box:[22,1,38,16],flow:()=>Math.atan2(g.tail[2][1]-g.tail[0][1],8),order:x=>-x,coat:(x,y)=>patch([[31.6,8.6,1.5,3]],x,y)?GINGER:BLACK,count:3600,length:1.8};
  const trunk={height:tube([g.chest,mid,g.hip],t=>4.35-.5*Math.sin(t*Math.PI)),box:[5,3,33,20],flow:(x,y)=>spine(x)+(y-mid[1])*.05,order:x=>-x,coat:(x,y)=>patch(ORANGE,x-shift,y-mid[1]+10.4)?GINGER:BLACK,count:9500,length:1.8};
  let body=paintPart(tail)+limbs(0,.72).map(paintPart).join('')+paintPart(trunk)+limbs(1,1).map(paintPart).join('');
  body+=place(kit.EARS()+paintPart(headPart(kit))+kit.face(),g.head,.82,-4);return paint(RUN.width,RUN.height,density,body);}));
}
// On her back with her tummy up, paws batting the air.
export async function catRoll(density=10){
 return Promise.all([0,1].map(async i=>{
  const kit=brushes(300+i),{dome,most,tube,patch,paintPart,rnd}=kit,k=i?1:-1;
  const tail={height:tube(i?[[27,15],[31,17],[33.6,13.4]]:[[27,15],[31.4,14.4],[33.8,18.4]],t=>1.5+.7*Math.sin(t*Math.PI*.8)),box:[23,8,36,23],flow:()=>i?-.5:.5,order:x=>-x,coat:(x,y)=>patch([[31.6,15.6,1.3,2.6]],x,y)?GINGER:BLACK,count:3600,length:1.8};
  const tummy=(x,y)=>((x-19.4)/6.6)**2+((y-14.2)/3.5)**2<.8+rnd()*.35;
  const trunk={height:most(dome(16.4,14,6.6,6,4.4),dome(23,14.4,6.4,6.4,4.6)),box:[8,6,31,22],flow:(x,y)=>(y-14.2)*.1,order:x=>-x,coat:(x,y)=>tummy(x,y)?WHITE:patch([[25.6,9.6,2.2,1.6],[14,18.4,2,1.4],[27.6,17,1.4,1.6]],x,y)?GINGER:BLACK,count:12500,length:1.7};
  const paws=[leg(kit,[14.4,10],[14.6,7.4],[16.8+k*.7,6.2-k*.6],1.8,1),leg(kit,[14.8,17.6],[16.4,18.8],[18.4-k*.6,17.4+k*.7],1.8,1),leg(kit,[25,9.4],[24.8,6.6],[22.6-k*.7,5.6+k*.6],2.1,1),leg(kit,[26,18.6],[25,20.4],[22.8+k*.7,19.4-k*.6],2.1,1)];
  let body=paintPart(tail)+paintPart(trunk)+paws.map(paintPart).join('');body+=place(kit.EARS()+paintPart(headPart(kit))+kit.face(true),[8,13.6+k*.3],.88,-72+k*5);return paint(ROLL.width,ROLL.height,density,body);}));
}
