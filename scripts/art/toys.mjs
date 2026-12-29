import {opal} from './opal.mjs';
import {teethJar} from './teeth.mjs';
import {paint,random,ramp,strand} from './fur.mjs';
// Original desk toys, modelled and lit like props.mjs. One unit is 4 art pixels; boxes match `base` in sizes.js.
import {renderSolid,box,cylinder,sphere,capsule,ellipsoid,torus,extrude,union,blend,cut,intersect,turn,noise} from './render.mjs';
const density=8,draw=(name,width,height,options)=>({name,width,height,density,...renderSolid({width,height,density,ambient:.36,...options}),width,height});
const SOOT=['#0c0910','#141018','#1c1722','#26202d','#342c3c','#4b4155','#7d7089'];
const MILK=['#75657a','#a08fa0','#c9bac4','#e6dade','#f7eeee','#ffffff'];
const CREAM=['#74594f','#a07f6c','#c9a78c','#e6caac','#f5e2c8','#fff4e2','#ffffff'];
const PINK=['#8a3f55','#bb5f74','#e08a98','#f6b3ba','#ffd6d8'];
const TEAL=['#123a42','#1a5359','#267375','#369691','#56b8ab','#8dd8c8','#cdf3e6'];
const BERRY=['#4b1630','#73203f','#a02f50','#c94a63','#e6707c','#f7a3a2','#ffd6cc'];
const GOLD=['#5e3a16','#8c5b1e','#bd842c','#e2ac3f','#f7cf66','#ffe89c','#fffbe0'];
const SEA=['#22304f','#2f4570','#416193','#5a80b3','#7ca2cd','#a8c7e4','#d9ebf7','#ffffff'];
const BRICK=['#4f221f','#75332b','#9b4a39','#bd664c','#d98a69','#efb493'];
const BARK=['#2f1b18','#4b2b22','#6b4030','#8c5840','#ab7555','#c99874','#e6c4a2'];
const HONEY=['#5f3a1c','#875527','#b07838','#d09b52','#e6bb78','#f5d9a4','#fff2d4'];
const CHOCOLATE=['#1a0c0a','#2a1410','#3b1d15','#4f291c','#663726','#855039','#b98468'];
const COCOA=['#5a3223','#794a34','#98654a','#b58365','#cfa486','#e8c9b0'];
const LATTE=['#5f412d','#7f5b41','#a07a5a','#bd9874','#d2b08c','#e4c9a8','#f6e6cf'];
const CLOUD=['#4f6da3','#6687bd','#7fa2d3','#9abbe4','#b4d0f0','#cfe2f8','#eef6ff'];
const SPRING=['#173f14','#235c1b','#317a24','#439a2f','#5cb53e','#82cd5c','#b4e58c'];
const LILAC=['#6b5a92','#8a78b4','#ab99d3','#c8b9e8','#ddd1f5','#efe8fd','#ffffff'],ICE=['#6f93b4','#93b5d2','#b4d2e8','#d0e6f6','#e8f5fd','#ffffff'],MINT=['#4f8f80','#6fb09c','#93cdb8','#b4e2cf','#d0f1e2','#e9fbf3','#ffffff'],ROSY=['#b4708c','#d692aa','#eeb2c5','#fbcedb','#ffe4ec','#ffffff'];
const LEAF=['#173a25','#225234','#327146','#48925a','#6cb377','#9dd29b','#d6efc6'];
const PORCELAIN=['#9a94a8','#bab5c6','#d6d3de','#ebe9f0','#f8f7fa','#ffffff'];
const TULIP=['#a8843e','#cfae5c','#ead083','#f8e5a4','#fff1c0','#fff8dc','#fffdf2'];
const SKY=['#3c6a78','#57909a','#7cb4b8','#a4d2d0','#cdebe4','#f2fffa'];
const INK=['#120e16','#1d1722','#30283a','#5d5268'],WHITE=['#ffffff','#ffffff'];
const eyes=(list,r)=>[{shape:union(...list.map(([x,y,z])=>ellipsoid(x,y,z,r,r*1.15,r*.7))),ramp:INK,gloss:.5,shine:20},{shape:union(...list.map(([x,y,z])=>sphere(x-r*.32,y-r*.42,z+r*.55,r*.33))),ramp:WHITE,glow:true}];
const vinyl={gloss:.4,shine:26,rim:.22},near=(p,x,y,r)=>Math.hypot(p[0]-x,p[1]-y)<r;
const smile=(p,x,y,w,t=.22)=>Math.abs(p[0]-x)<w&&Math.abs(p[1]-y+((p[0]-x)/w)**2*w*.45)<t;
// Parts marked opal (true, or a test on the point) get the finish; the rest keeps its own colours, only softened.
// The same marks become a mask, so the moving shimmer stays on those details too.
const YES=['#ffffff','#ffffff'],NO=['#000000','#000000'];
const detailed=(name,width,height,options,finish)=>{
 const art=draw(name,width,height,options),marks=renderSolid({width,height,density,tilt:options.tilt,shadow:0,parts:options.parts.map(({shape,bump,opal:on})=>({shape,bump,ramp:NO,glow:true,paint:p=>(typeof on==='function'?on(p):on)?YES:NO}))}).data;
 const marked=(x,y)=>marks[(Math.round(y*density)*width*density+Math.round(x*density))*4]>127,soft=opal(art,{keep:1,lift:.24,flash:0}),data=Buffer.from(marks);
 for(let i=0;i<data.length;i+=4){data[i+3]=data[i]>127?data[i+3]:0;data[i]=data[i+1]=data[i+2]=255;}
 return {...opal(soft,{...finish,where:marked}),mask:{data,width,height,density}};};
// Lays hair over a render, strand by strand like the cat. Parts marked fur grow it; parts marked top stay in front of it.
const furry=async(art,options,{flow,length,count,seed})=>{
 const {width,height}=art,rnd=random(seed),mark=key=>renderSolid({width,height,density,tilt:options.tilt,shadow:0,parts:options.parts.map(({shape,bump,[key]:on})=>({shape,bump,ramp:on?YES:NO,glow:true}))}).data;
 const fur=mark('fur'),top=mark('top'),W=width*density,at=(x,y)=>(Math.floor(y*density)*W+Math.floor(x*density))*4,hairs=[];
 for(let i=0;i<count;i++){const x=rnd()*width,y=rnd()*height,k=at(x,y);if(fur[k]<128||fur[k+3]<128)continue;
  const [r,g,bl]=art.data.subarray(k,k+3),tone=(r*.3+g*.59+bl*.11)/255,[angle,order]=flow(x,y),pink=r-g>34&&r>150&&rnd()<.8;
  hairs.push([order+rnd()*1.2,strand(x,y,angle+(rnd()-.5)*.7,length(x,y)*(.6+rnd()*.8),.15+rnd()*.15,(rnd()-.5)*.9,ramp(pink?BLUSH:SNOW,tone*1.08-.06+(rnd()-.5)*.17),.94)]);}
 const over=await paint(width,height,density,hairs.sort((p,q)=>p[0]-q[0]).map(h=>h[1]).join('')),data=Buffer.from(art.data);
 for(let i=0;i<data.length;i+=4){const v=over.data[i+3]/255;if(!v||top[i]>127&&top[i+3]>127)continue;for(let c=0;c<3;c++)data[i+c]=Math.round(data[i+c]*(1-v)+over.data[i+c]*v);data[i+3]=Math.max(data[i+3],over.data[i+3]);}
 return {...art,data};};
const SNOW=['#6f6678','#9d95a8','#c6c0ce','#e2dee7','#f4f2f6','#ffffff'],BLUSH=['#a8707c','#d99aa4','#f3bdc4','#ffd9dc','#ffeef0'],COAL=['#060508','#0c0a0f','#131117','#1c1921','#26222c','#322d39','#4a4454'];
// A fluffy white bunny in a black and white jester suit. Only his ruff, bells and buttons are opal.
const jester=async()=>{
 const suit=p=>{const u=(p[0]-10)/2.1,v=(p[1]-20)/3;return (Math.floor(u+v)+Math.floor(u-v))%2?COAL:SNOW;},bells=[[1.7,17],[18.3,17]];
 const options={tilt:6,outline:'#1b1620',parts:[
 {...vinyl,fur:true,shape:union(capsule([7.7,10,-.6],[6.8,2.8,-.6],1.5,1.4),capsule([12.3,10,-.6],[13.2,2.8,-.6],1.5,1.4)),ramp:SNOW,paint:p=>p[2]>.3&&p[1]<9&&Math.min(Math.abs(p[0]-7.2),Math.abs(p[0]-12.8))<.7?PINK.slice(1):null},
 {...vinyl,fur:true,shape:blend(.8,ellipsoid(10,14.9,.6,5.2,4.7,4.4),ellipsoid(8.8,16.6,4,1.6,1.2,1.3),ellipsoid(11.2,16.6,4,1.6,1.2,1.3)),ramp:SNOW,paint:p=>near(p,6.4,16.3,.85)||near(p,13.6,16.3,.85)?PINK.slice(1):null},
 {top:true,shape:ellipsoid(10,15.7,5.4,.75,.5,.5),ramp:PINK,gloss:.5},{top:true,shape:ellipsoid(10,17.35,5.2,1.05,.6,.5),ramp:['#4a1f30','#6d3044','#94485c']},{top:true,shape:box(10,17.85,5.9,.7,.6,.3,.15),ramp:MILK.slice(3),paint:p=>Math.abs(p[0]-10)<.13?SOOT.slice(3):null},
 ...eyes([[7.9,14.2,4.4],[12.1,14.2,4.4]],1.05).map(e=>({...e,top:true})),
 {...vinyl,top:true,shape:blend(1,intersect(ellipsoid(10,12.8,.2,5.5,3.6,4.9),box(10,9.6,0,9,3,9,.3)),capsule([6,11.4,.8],[2.6,10.8,1.4],2,1.4),capsule([2.6,10.8,1.4],[1.8,15.4,1.8],1.4,.6),capsule([14,11.4,.8],[17.4,10.8,1.4],2,1.4),capsule([17.4,10.8,1.4],[18.2,15.4,1.8],1.4,.6)),ramp:COAL,paint:p=>p[0]>10?SNOW:null},
 {opal:true,top:true,shape:union(...bells.map(([x,y])=>sphere(x,y,1.8,1.25))),ramp:SNOW.slice(1),gloss:.8,shine:18,paint:p=>Math.abs(p[1]-17.5)<.2&&p[2]>2.2?INK:null},
 {...vinyl,shape:blend(1,ellipsoid(10,26,0,4.5,5.4,4),capsule([10,18,0],[10,22,0],2.6,3.2)),ramp:COAL,paint:suit},
 {opal:true,shape:union(...Array.from({length:7},(_,i)=>{const a=(i-3)*.62;return ellipsoid(10+Math.sin(a)*5,20.6+Math.cos(a)*1,Math.cos(a)*3.8+.6,1.45,1.5,1.4);})),ramp:SNOW.slice(1),gloss:.2,paint:p=>{const x=Math.asin(Math.max(-1,Math.min(1,(p[0]-10)/5.6)))/.62;return p[1]>21.35+Math.cos(x*.62)*.85-(x-Math.round(x))**2*3?COAL:null;}},
 {...vinyl,shape:capsule([6,23.4,1.4],[3.4,27,3],1.35,1.2),ramp:SNOW},{...vinyl,shape:capsule([14,23.4,1.4],[16.6,27,3],1.35,1.2),ramp:COAL},
 {...vinyl,fur:true,shape:union(sphere(3.1,28,3.2,1.35),sphere(16.9,28,3.2,1.35)),ramp:SNOW},
 {opal:true,shape:union(...[23.6,26,28.4].map(y=>sphere(10,y,y>27?3.7:4.1,.65))),ramp:SNOW.slice(2),gloss:.7},
 {...vinyl,shape:blend(.7,ellipsoid(6.8,32.4,1.8,2.6,1.5,3.2),capsule([7,29.4,.6],[6.9,31.6,.8],1.8,1.5)),ramp:COAL},{...vinyl,shape:blend(.7,ellipsoid(13.2,32.4,1.8,2.6,1.5,3.2),capsule([13,29.4,.6],[13.1,31.6,.8],1.8,1.5)),ramp:SNOW}]};
 // Hair rises up the ears, spreads away from the nose, and hangs over the ruff.
 const flow=(x,y)=>y<9.8?[-Math.PI/2+(x<10?x-7.2:x-12.8)*.42,y]:y<21?[Math.atan2(y-15.2,(x-10)*1.05),-Math.hypot(x-10,y-15.6)]:[Math.PI/2+(x<10?x-3.1:x-16.9)*-.5,-y];
 return furry(detailed('jester',20,35,options,{keep:.2,lift:.4,turns:2,seed:4}),options,{seed:91,count:21000,flow,length:(x,y)=>y<9.8?1.35:y<21?y>17.6?.8:.75+Math.min(1.5,Math.abs(x-10)*.34):.9});};
// A plush narwhal: matt, fuzzy and round, with a stubby padded tusk. Modelled at 32 units and enlarged to 36.
const narwhal=()=>{const nap=p=>.045*noise(p[0]*4.5,p[1]*4.5+p[2],6),soft={gloss:.05,rim:.4},twist=p=>Math.sin(((p[0]-8.8)*-.72+(p[1]-6.4)*-.69)*3+(p[0]*.69-p[1]*.72)*1.4);
 const art=renderSolid({width:32,height:184/9,density:9,ambient:.44,shadow:.3,tilt:8,outline:'#4d6491',parts:[
 {...soft,bump:nap,shape:blend(3.4,ellipsoid(13.4,11.9,0,9,7.1,6.8),ellipsoid(19.4,12.8,-.4,6.6,5.3,5),capsule([22.6,12.8,-.6],[27.2,9,-.6],3.1,1.7)),ramp:CLOUD,
  paint:p=>{const x=p[0],y=p[1];if(p[2]>3.4&&smile(p,7.2,13.7,1.3,.21))return SEA.slice(0,3);if(p[2]>2&&Math.hypot((x-10.7)/1.35,(y-14.2)/1)<1)return PINK.slice(2);if(y>15.2+.4*Math.sin(x*.55)+Math.max(0,x-20)*.12)return MILK.slice(2);return [[14,6.6,.9],[16.8,7.9,1.1],[19.8,8.8,.8],[17.8,10.6,.6],[22,10.6,.8],[12,8,.5]].some(([a,b,r])=>near(p,a,b,r))?SEA.slice(2,6):null;}},
 {...soft,bump:nap,shape:blend(1.1,capsule([27.2,9.2,-.6],[25.4,4.6,.2],1.6,1.25),capsule([27.2,9.2,-.6],[30.1,6.3,-1],1.6,1.25)),ramp:CLOUD},
 {...soft,bump:nap,shape:capsule([14.4,15.2,5],[17.2,17.6,6],1.9,1.4),ramp:CLOUD.slice(0,6)},
 {shape:capsule([8.8,6.4,1.6],[2.2,1.5,2],1.45,.6),ramp:CREAM.slice(1),gloss:.1,bump:p=>.2*twist(p),paint:p=>twist(p)<-.5?GOLD.slice(2):null},
 ...eyes([[8.9,11.4,5.7]],1.2)]});
 return {name:'narwhal',width:36,height:23,density:8,data:art.data};};
// An egg gentleman on his wall, plaster over the crack, with two small eggs for company.
const egg=()=>detailed('egg',28,27,{tilt:8,outline:'#33201f',parts:[
 {shape:box(14,23.4,0,13.2,3,3.6,.4),ramp:BRICK,gloss:.1,bump:p=>.12*noise(p[0]*2,p[1]*2,5),paint:p=>{const row=Math.floor((p[1]-20.4)/2),x=((p[0]+(row%2?2.4:0))%4.8+4.8)%4.8,y=(p[1]-20.4)-row*2;return x<.4||y<.36?CREAM.slice(1,5):noise(Math.floor((p[0]+(row%2?2.4:0))/4.8)*3.7,row*5.3,2)>.6?BRICK.slice(1):null;}},
 {...vinyl,opal:p=>p[1]>14.4,shape:blend(4,ellipsoid(10.4,13.4,0,6.9,6.7,6),ellipsoid(10.4,9,0,4.9,6.4,4.6)),ramp:CREAM,
  paint:p=>{const x=p[0]-10.4,y=p[1];if(p[2]<=0)return y>15.2?LILAC.slice(0,5):null;if(y>15.2)return Math.abs((x+20)%2-1)<.32?ICE.slice(2):LILAC.slice(0,5);if(y>14.4)return ROSY;if(smile(p,10.4,12,1.6,.22))return BARK.slice(0,3);if(near(p,6.9,11.4,.95)||near(p,13.9,11.4,.95))return PINK.slice(1);const c=5.2+.55*Math.abs((x*1.4+20)%2-1)*1.6;return x>-.4&&x<3.6&&Math.abs(y-c)<.17?BARK.slice(1,4):null;}},
 {shape:turn(box(12.4,5.2,3.7,1.7,.62,.5,.3),24,[12.4,5.2,3.7]),ramp:LILAC.slice(1,6),gloss:.2},{shape:turn(box(12.4,5.2,4,.6,.5,.5,.2),24,[12.4,5.2,4]),ramp:MILK.slice(2)},
 ...eyes([[8.4,9.4,4.9],[12.4,9.4,4.9]],1),
 {...vinyl,opal:true,shape:blend(.3,extrude([[10.4,14.4],[7.6,12.9],[7.6,15.9]],6.1,.6,.35),extrude([[10.4,14.4],[13.2,12.9],[13.2,15.9]],6.1,.6,.35),sphere(10.4,14.4,6.4,.8)),ramp:MINT.slice(0,5)},
 {...vinyl,shape:union(capsule([4.2,13.4,1.4],[2,17.4,3],.85,.75),capsule([16.6,13.4,1.4],[18.2,17.4,3],.85,.75)),ramp:CREAM},{shape:union(sphere(1.9,18.5,3.3,1.15),sphere(18.3,18.5,3.3,1.15)),ramp:MILK.slice(1),gloss:.3},
 {...vinyl,opal:true,shape:union(capsule([7.8,18.6,4.6],[7.5,22.6,5.4],1.15,.95),capsule([13,18.6,4.6],[13.3,22.6,5.4],1.15,.95)),ramp:LILAC.slice(0,5)},{...vinyl,shape:union(ellipsoid(7.1,24,6,1.7,1.05,1.7),ellipsoid(13.7,24,6,1.7,1.05,1.7)),ramp:ROSY},
 {...vinyl,opal:true,shape:ellipsoid(22.1,16.8,.6,2.7,3.6,2.6),ramp:SKY,paint:p=>noise(p[0]*2.6,p[1]*2.6,11)>.77?BARK.slice(2,5):null},
 {...vinyl,opal:true,shape:ellipsoid(25.6,18.2,1.6,1.8,2.3,1.8),ramp:PINK,paint:p=>Math.abs(p[1]-18.3-.35*Math.sin(p[0]*4))<.42?MILK.slice(2):null}]},{keep:.7,lift:.16,turns:2,seed:9});
// Sitting bears share one pattern; k scales it, so the cub is the same toy made small.
const bear=(name,w,h,k,fur,pale,scarf,stripe,head=1)=>{const s=v=>v*k,E=(x,y,z,a,b,c)=>ellipsoid(s(x),s(y),s(z),s(a),s(b),s(c)),C=(a,b,r,q)=>capsule(a.map(s),b.map(s),s(r),s(q)),at=(p,x,y,r)=>near(p,s(x),s(y),s(r)),fuzz=p=>.1*noise(p[0]*3,p[1]*3+p[2],6);
 return draw(name,w,h,{tilt:8,outline:'#24130f',parts:[
 {...vinyl,gloss:.15,bump:fuzz,shape:blend(s(1),E(12,20.6,0,6.9,7.4,5.8)),ramp:fur,paint:p=>p[2]>s(2)&&Math.hypot((p[0]-s(12))/4.3,(p[1]-s(21.6))/5)<k?pale:null},
 {...vinyl,gloss:.15,bump:fuzz,shape:blend(s(.8),E(12,8.8,1.4,6.4*head,5.6*head,5.2*head),E(6.3,4,.4,2.5,2.5,1.6),E(17.7,4,.4,2.5,2.5,1.6)),ramp:fur,paint:p=>p[2]>s(1)&&(at(p,6.3,3.9,1.35)||at(p,17.7,3.9,1.35))?pale:null},
 {...vinyl,gloss:.15,shape:E(12,10.9,5.7,2.9,2.2,2),ramp:pale,paint:p=>smile(p,s(11.1),s(12),s(.9),s(.2))||smile(p,s(12.9),s(12),s(.9),s(.2))?INK:null},
 {shape:E(12,9.7,7.4,1.15,.8,.8),ramp:INK,gloss:.6},...eyes([[s(8.7),s(8.3),s(6)],[s(15.3),s(8.3),s(6)]],s(1)),
 {...vinyl,gloss:.15,bump:fuzz,shape:union(C([5.9,17,1.6],[4.6,22,4.4],2.1,1.9),C([18.1,17,1.6],[19.4,22,4.4],2.1,1.9)),ramp:fur},
 {...vinyl,gloss:.15,bump:fuzz,shape:union(C([7.4,25.6,1],[5.4,26.2,6],2.7,2.6),C([16.6,25.6,1],[18.6,26.2,6],2.7,2.6)),ramp:fur,paint:p=>p[2]>s(7.4)&&(at(p,5.2,26.3,1.7)||at(p,18.8,26.3,1.7))?pale:null},
 {shape:blend(s(.4),torus(s(12),s(14.6),s(.8),s(4.9),s(1.05)),C([14.8,15,5],[15.8,19.4,6],1.1,1.25)),ramp:scarf,gloss:.1,bump:p=>.08*Math.sin(p[0]*7/k),paint:p=>Math.sin((p[0]+p[1]*.6)*2/k)>.55?stripe:null}]});};
// One cream yellow tulip in a white pot.
const tulip=()=>draw('tulip',16,34,{tilt:8,outline:'#2c1a22',parts:[
 {shape:capsule([8.2,12,0],[7.8,26,0],.75,.85),ramp:SPRING,gloss:.2},
 {...vinyl,shape:blend(.5,ellipsoid(8,8.6,-1.4,3.6,4.6,2.4),turn(ellipsoid(5.4,7.4,.2,2.2,5.3,2.4),-9,[5.4,11,0]),turn(ellipsoid(10.6,7.4,.2,2.2,5.3,2.4),9,[10.6,11,0])),ramp:TULIP,paint:p=>Math.sin(p[0]*5)>.86?TULIP.slice(0,5):null},
 {...vinyl,shape:blend(.3,ellipsoid(8,8.4,1.9,2.6,4.6,1.7),capsule([8,5,1.9],[8,3,1.5],1,.25)),ramp:TULIP.slice(1),paint:p=>Math.abs(p[0]-8)<.2&&p[1]>4.5?TULIP.slice(1,5):p[1]>11.4?GOLD.slice(2):null},
 {...vinyl,shape:blend(.4,capsule([7,25,1.4],[3.6,19,2.4],1.4,1.55),capsule([3.6,19,2.4],[2,13.6,1.4],1.55,.25)),ramp:SPRING.slice(1),paint:p=>Math.abs((p[0]-3.6)*.93-(p[1]-19)*.34)<.2?SPRING.slice(0,4):null},
 {...vinyl,shape:blend(.4,capsule([9,25,1],[12.4,20.4,1.6],1.3,1.45),capsule([12.4,20.4,1.6],[14.2,16,.8],1.45,.25)),ramp:SPRING},
 {shape:ellipsoid(8,25,0,4.6,.9,4.2),ramp:BARK.slice(0,4),bump:p=>.3*noise(p[0]*3,p[2]*3,2)},
 {gloss:.25,shine:18,shape:intersect(cylinder(8,29,0,4.9,4.4,.4),p=>Math.hypot(p[0]-8,p[2])-(4.9-(p[1]-25)*.17)),ramp:PORCELAIN,paint:p=>Math.abs(p[1]-30-.5*Math.sin(p[0]*2.2))<.35?PORCELAIN.slice(0,4):null},
 {gloss:.25,shape:cut(cylinder(8,25.9,0,5.6,1.25,.4),cylinder(8,24,0,4.5,1.4,.2)),ramp:PORCELAIN.slice(1)}]});
export const toyArt=async()=>[await jester(),narwhal(),egg(),bear('bear',24,30,1,CHOCOLATE,COCOA,LILAC.slice(0,5),ICE.slice(1)),bear('cub',16,20,.655,LATTE,CREAM.slice(2),MINT.slice(0,5),ROSY.slice(1),1.08),opal(tulip(),{keep:0,lift:.45,turns:4.6,tint:.8,seed:7,where:(x,y,L,a)=>y>24&&a>-.02}),teethJar()];
