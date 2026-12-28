// Desk objects drawn as solids at 4x the original sprite grid (see render.mjs).
// Every sprite keeps its original unit box, because desk.css stacks and animates the parts by position.
import {renderSolid,box,cylinder,sphere,capsule,ellipsoid,torus,extrude,union,blend,cut,intersect,turn,noise,over} from './render.mjs';
const density=8;
const PINK=['#4a2443','#7A4468','#a85c8c','#d67fb2','#FC9BD0','#ffa9d8','#ffb9e2','#FFC9EB','#FFF0F6'];
const GREEN=['#1a3029','#2a4f38','#3a6a45','#4B8352','#6C9F6D','#88B586','#a3c79f','#BAD6B5','#DCEBD8'];
const MINT=['#2f5548','#3f7350','#5a9162','#74a674','#88B586','#a0c59c','#BAD6B5','#d3e7cd','#f6fcf0'];
const METAL=['#38424a','#4f5e60','#6b7e78','#889b8e','#a3b4a1','#bccab6','#D0D9C9','#ffffff'];
const GLASS=['#5f7f78','#84a59b','#a9c9bd','#cfe6da','#ffffff'];
const PLUM=['#2b1630','#3d1f3c','#52304c','#6b3d5c','#7A4468','#96597f','#b87499'];
const LAVENDER=['#5f5488','#7d76ad','#9b9bcf','#b6b9e8','#CDD0F9','#e2e4fd','#f8f8ff'];
const ORANGE=['#6e2d2c','#96421f','#bd5a22','#d96f26','#e88631','#f39a3d','#fbb35c','#ffd59a'];
const BEAN=['#8a3f62','#a9527a','#c9708a','#dd8098','#ea93a8','#f6a3b5','#ffc4d0','#fff6f6'];
const CREAM=['#7d6670','#a48f86','#c6b59c','#DDD0B5','#f0e6d0','#F6F2DC','#fffaf0','#ffffff'];
const GLAZE=['#8f3f2a','#b9511f','#d96722','#ee7a2a','#f5934a','#f9b071','#ffd3a6','#fff1e0'];
const ASH=['#2b272b','#403a3d','#5a5355','#767070','#8e8a84','#a8a39c','#bdb7ad','#d5d0c6'];
const INK=['#151016','#241c26','#3a3040','#665a6c','#b9afc0','#ffffff'];
const HAIR=['#7d5a34','#a8733c','#cf955a','#ecc090'];
const draw=(width,height,options)=>renderSolid({width,height,density,...options});
// Leafy surface shared by every bud: soft lumps, fine grain and a few amber hairs.
const leafy=p=>.5*noise(p[0]*1.7+p[2],p[1]*1.7,3)+.28*noise(p[0]*4,p[1]*4+p[2]*3,5);
const hairs=p=>noise(p[0]*3+9,p[1]*3+p[2]*2,8)>.84?HAIR:null;

function jar(){
 const base={tilt:14},spots=[[5.9,24.3,1],[10.4,24.8,4],[15.4,24.2,1],[8,21,3.4],[13.2,20.7,3.6],[5.8,19.8,-1],[16.3,20,-1],[10.6,17.6,1.5],[14.4,16.9,-1],[7.3,16.6,-1.5],[5.3,17.2,1.6],[16.6,17,1.4],[12.6,18,4],[8.3,17.7,4],[11.6,15,.8]];
 const inside=draw(22,30,{...base,parts:[{shape:union(...spots.map(([x,y,z],i)=>ellipsoid(x,y,z,2.75,2.5+i%3*.2,2.6))),ramp:GREEN,bump:leafy,paint:hairs}]});
 const shell=draw(22,30,{...base,shadow:0,outline:'#5f7a72',parts:[{shape:blend(2,cylinder(11,18,0,9.6,9.9,2.2),cylinder(11,8,0,7.8,2,.6)),ramp:GLASS,gloss:1,shine:50,rim:.5,alpha:(n,f,s)=>Math.min(1,.24+(1-f)**2*.75+s*.9+(n[0]<-.58&&n[0]>-.74&&Math.abs(n[1])<.2?.4:0)+(n[0]>.78&&n[0]<.84&&Math.abs(n[1])<.2?.2:0))}]});
 const lid=draw(22,30,{...base,outline:'#4a5a50',parts:[{shape:cylinder(11,4.2,0,8.5,2.7,.7),ramp:METAL,gloss:.6,shine:30,bump:p=>p[1]>3&&p[1]<6.4?.16*Math.max(0,Math.sin(Math.atan2(p[0]-11,p[2])*30)):0},{shape:torus(11,1.6,0,6.6,.22),ramp:METAL.slice(1,6)}]});
 return over(over(inside,shell),lid);
}
function buds(){
 const leaves=[];for(let i=0;i<30;i++){const t=(i+.5)/30,a=i*2.4,y=1.9+t*10.2,r=4.3*Math.sin(Math.PI*(.14+t*.74))**.8;leaves.push(ellipsoid(7+Math.cos(a)*r,y,Math.sin(a)*r,1.55,1.75,1.55));}
 return draw(14,14,{outline:'#28503a',tilt:6,parts:[{shape:blend(.25,ellipsoid(7,7.2,0,4,5,3.8),...leaves),ramp:GREEN,gloss:.12,bump:p=>.22*noise(p[0]*3.4+p[2],p[1]*3.4,3),paint:hairs},{shape:capsule([7.2,12,0],[7.7,13.4,0],.7,.5),ramp:GREEN.slice(2,7)}]});
}
function dust(){
 const crumbs=[[3,10.6],[5.6,9.4],[8,10.7],[17.8,10.2],[19.8,10.9],[14.5,8.6],[10,6.6],[12.6,10.4]];
 return draw(22,12,{outline:'#3f7048',tilt:16,parts:[{shape:intersect(blend(2,ellipsoid(11,11.6,0,6.6,8.4,4.4),ellipsoid(11,11.8,0,10,3.4,4.4)),box(11,5.5,0,12,5.3,9,.1)),ramp:GREEN.slice(1),bump:p=>.5*noise(p[0]*2.2+p[2],p[1]*2.2,4)+.3*noise(p[0]*5,p[1]*5+p[2]*4,6),paint:p=>{const v=noise(p[0]*3.6+4,p[1]*3.6+p[2]*2,9);return v>.86?['#8c8a5c','#cbd09b','#ece8d0','#fbf8e6']:v<.1?HAIR:null;}},{shape:union(...crumbs.map(([x,y],i)=>sphere(x,y-.2,3.4,.55+i%3*.12))),ramp:GREEN.slice(2)}]});
}
// The owner's own mushroom grinder: metallic pink, pointed cap with a violet edge, silver dots, rounded base.
// One camera for body, bowl and lid, so the three images line up when stacked.
const GRIND={tilt:19,outline:'#4f2350'},RIM=15.4;
const ROSE=['#43204c','#65295f','#8a3575','#ab4488','#c85595','#dc69a3','#ea80b1','#f39ac1','#fcc0d9'],VIOLET=['#43204c','#5e3a78','#7f55a0','#a274c4','#c29ae0','#ddc0f2','#f3e4ff'];
const dots=(p,y,count,size,offset)=>{const angle=Math.atan2(p[0]-14,p[2])-offset,step=Math.PI*2/count,near=angle-Math.round(angle/step)*step;return Math.hypot(near*Math.hypot(p[0]-14,p[2]),p[1]-y)<size;};
const cap=blend(5,ellipsoid(14,11.2,0,13.4,1.7,13.4),ellipsoid(14,10.4,0,11.4,6.2,11.4),ellipsoid(14,8.4,0,7.4,5.6,7.4));
// Polished metal mirrors the room: hard bright and dark bands that run around the form, instead of soft shading.
const ROOM=[[-3.2,.35],[-1.75,.12],[-1.3,.5],[-1.02,.2],[-.72,.95],[-.5,1],[-.34,.55],[.05,.3],[.42,.12],[.62,.62],[.76,.8],[.9,.34],[1.3,.08],[1.65,.42],[3.2,.35]];
const mirror=(colors,cx=14,cz=0,spread=1)=>{const steps=Array.from({length:25},(_,i)=>{const v=i/24*(colors.length-1),k=Math.min(colors.length-2,Math.floor(v)),mix=(a,b,t)=>'#'+[1,3,5].map(c=>Math.round(parseInt(a.slice(c,c+2),16)*(1-t)+parseInt(b.slice(c,c+2),16)*t).toString(16).padStart(2,'0')).join(''),c=mix(colors[k],colors[k+1],v-k);return [mix(c,colors[0],.45),mix(c,colors[0],.15),c,mix(c,'#ffffff',.12)];});
 return (p,n)=>{let a=Math.atan2(p[0]-cx,p[2]-cz)*spread+(n?n[1]*.22:0);a=Math.max(-3.2,Math.min(3.2,a));const i=ROOM.findIndex(([x])=>x>=a),[x0,y0]=ROOM[Math.max(0,i-1)],[x1,y1]=ROOM[Math.max(1,i)],v=y0+(y1-y0)*(a-x0)/(x1-x0||1);return steps[Math.round(Math.max(0,Math.min(1,v))*24)];};};
const STEEL=['#4a4660','#77738a','#a3a1b0','#c6c6ce','#eeefee','#ffffff'],rosy=mirror([...ROSE,'#fff2f8']),violet=mirror([...VIOLET,'#ffffff']),steel=mirror(STEEL);
const metal={ramp:ROSE,gloss:.7,shine:40,rim:.3};
const grinder=()=>draw(28,28,{...GRIND,parts:[{...metal,shape:cylinder(14,18.6,0,10.8,3.2,.3),paint:(p,n)=>dots(p,18.8,6,2.1,-.3)?steel(p,n):rosy(p,n)},{shape:cylinder(14,22,0,10.6,.35,.1),ramp:ROSE.slice(5),glow:true},{...metal,shape:intersect(ellipsoid(14,21.6,0,10.7,5.2,10.7),box(14,25.2,0,14,3,14,.1)),paint:(p,n)=>dots(p,25.3,6,1.7,.25)?steel(p,n):rosy(p,n)}]});
const grinderTop=()=>draw(28,28,{...GRIND,parts:[{...metal,shape:cap,paint:(p,n)=>Math.hypot(p[0]-14,p[2])>12.4&&n[1]>-.55?violet(p,n):rosy(p,n)},{...metal,shape:cylinder(14,13.6,0,10.7,1.8,.2),paint:(p,n)=>dots(p,14.2,7,1.35,.2)?steel(p,n):rosy(p,n)}]});
function grinderWell(){
 const pins=[];for(let i=0;i<13;i++){const a=i<4?i*1.57+.4:i*.698+.3,r=i<4?3.2:6.8;pins.push(box(14+Math.cos(a)*r,17.6,Math.sin(a)*r,.38,1,.38,.15));}
 const image=draw(28,28,{...GRIND,outline:null,ambient:.36,parts:[{...metal,shape:cut(cylinder(14,18.6,0,10.8,3.2,.3),cylinder(14,15.5,0,9.4,3.2,.3)),paint:(p,n)=>Math.hypot(p[0]-14,p[2])<9.55&&p[1]>RIM+.3?PLUM:rosy(p,n)},{shape:union(...pins),ramp:ROSE.slice(2,8),gloss:.4}]});
 // Keep only the mouth of the bowl; the body image shows everything below the rim.
 const W=image.width,ct=Math.cos(GRIND.tilt*Math.PI/180),st=Math.sin(GRIND.tilt*Math.PI/180),cy=14+(RIM-14)*ct;
 for(let j=0;j<image.height;j++)for(let i=0;i<W;i++){const e=Math.hypot(((i+.5)/density-14)/10.8,((j+.5)/density-cy)/(10.8*st));if(e>1)image.data[(j*W+i)*4+3]=0;}
 return image;
}
const PIPE={tilt:35};
const flat=(y,z=0)=>10+(y-10-z*Math.sin(.6109))/Math.cos(.6109);// screen height to world height at tilt 35
const bowl=()=>{const y=flat(11.7),top=y-5.6;return cut(blend(1,cut(sphere(26.8,y,0,6.8),box(26.8,top-5,0,9,5,9,.1)),torus(26.8,top,0,4.3,.75)),ellipsoid(26.8,top,0,3.7,5.4,3.7));};
const stem=()=>blend(1.4,capsule([2.4,flat(8.6),0],[21.5,flat(10.6),0],1.75,2.9),torus(1.9,flat(8.6),0,1.35,.75,'x'));
function pipe(){
 const y=flat(11.7);
 // Coloured glass worked into the walls: a lavender ribbon round the stem and dots on the bowl.
 const swirl=p=>{const a=Math.atan2(p[1]-flat(9.6),p[2]);if(p[0]<20.5)return p[0]<3.1?LAVENDER:Math.sin(p[0]*.85+a)>.72?LAVENDER:Math.sin(p[0]*.85+a+2.6)>.86?PINK.slice(3):null;
  if(Math.hypot(p[0]-26.8,p[2])<4&&p[1]<y&&p[1]>y-6.1)return PLUM;return p[1]>y+1.4+.5*Math.sin(p[0]*1.1)&&p[1]<y+2.7+.5*Math.sin(p[0]*1.1)?LAVENDER:null;};
 const glass=['#7A4468','#96597f','#b8709d','#d68fbb','#e3a2ca','#f0b4d8','#f8c8e4','#fde0f0','#ffffff'];
 const body=draw(34,20,{...PIPE,outline:'#6f3b60',ambient:.36,shadow:.25,parts:[{shape:blend(2.4,stem(),bowl()),ramp:glass,gloss:1,shine:46,rim:.4,paint:swirl,alpha:(n,f,s)=>Math.min(1,.8+(1-f)*.3+s)},
  {shape:union(sphere(20.4,flat(8.4,2.4),2.4,1),sphere(23,flat(13.8,6),5.2,.85),sphere(30,flat(14,5.6),5,.85)),ramp:LAVENDER,gloss:.9,shine:30},{shape:sphere(26.6,flat(15,6.2),5.8,.85),ramp:PINK.slice(2),gloss:.9,shine:30}]});
 return body;
}
function oregano(){
 const top=flat(11.7)-5.6;
 return draw(34,20,{...PIPE,outline:'#33603b',parts:[{shape:bowl(),ramp:PINK,alpha:0},{shape:blend(.6,ellipsoid(26.8,top+.9,0,3.7,1.7,3.7),sphere(25.4,top+.2,.6,1.3),sphere(28.2,top+.1,-.4,1.4),sphere(27,top+.2,1.8,1.2)),ramp:GREEN.slice(1),bump:p=>.5*noise(p[0]*2.4+p[2],p[1]*2.4+p[2]*2,3)+.25*noise(p[0]*5,p[2]*5,5),paint:hairs}]});
}
// Lighter: gently bowed polished metal, mint below and steel above, with the same room reflected as the grinder.
const CHROMED=['#4c5a5e','#7d8c8e','#a9b6b4','#cdd7d2','#edf3ee','#ffffff'],mintMetal=mirror(['#24503f','#3a7558','#5a9a74','#83bd93','#aedbb4','#d6f3d6','#ffffff'],7,-5,1.12),chrome=mirror(CHROMED,7,-5,1.12),pinkMetal=mirror(['#8a3d70','#b8609a','#e08cc0','#f8b4dc','#ffe0f2','#ffffff'],7,-5,1.12);
const bowed=(y,h,w,r)=>intersect(cylinder(7,y,-5,8.4,h,r),box(7,y,0,w,h,6,r));
function lighter(){
 const holes=[];for(const [y,shift] of [[1.35,0],[3,1]])for(let i=0;i<4-shift;i++)holes.push(cylinder(3.7+shift*1.1+i*2.2,y,3.2,.5,2.2,.1,'z'));
 return draw(14,23,{outline:'#3f6d4b',parts:[
  {shape:cut(bowed(2.8,2.75,6.6,.4),...holes),ramp:METAL,gloss:.6,shine:40,rim:.3,paint:(p,n)=>holes.some(h=>h(p)<.06)?['#1b2422','#26302f','#3d4a45']:chrome(p,n)},
  {shape:bowed(13.8,9.05,6.85,.9),ramp:MINT,gloss:.6,shine:40,rim:.3,paint:mintMetal},
  {shape:union(box(7,13.4,3.3,3.5,1.05,.7,.3),box(7,13.4,3.3,1.05,3.5,.7,.3)),ramp:PINK.slice(2),gloss:.7,paint:pinkMetal},
  {shape:bowed(21.9,.35,6.95,.2),ramp:MINT.slice(0,5),gloss:.5,paint:chrome}]});
}
const lighterLid=()=>draw(14,7,{outline:'#46574f',parts:[{shape:intersect(cylinder(7,5.1,-5,8.4,4.95,1),box(7,5.1,0,6.85,4.95,6,1.7)),ramp:METAL,gloss:.6,shine:40,rim:.3,paint:chrome},{shape:bowed(5.7,.22,6.95,.1),ramp:METAL.slice(0,4)},{shape:capsule([1.05,5.4,3],[1.05,7,3],.6),ramp:METAL.slice(1),gloss:.6}]});
function paw(){
 const toes=[[4.6,4,2.5],[2.9,7.3,2.55],[2.9,11,2.55],[4.8,14.2,2.4]];
 const fur=blend(1.1,blend(3,ellipsoid(9.2,9.1,0,6.4,7.3,3.9),capsule([12,9.2,-.4],[32,9.2,-.4],5.7,6.1)),...toes.map(([x,y,r])=>ellipsoid(x,y,.7,r+.15,r-.35,r)));
 const stripe=p=>{const wave=p[0]+.9*Math.sin(p[1]*.6)+.5*noise(p[1]*1.6,p[2],2);return [16.4,19.8,23.2].some(x=>Math.abs(wave-x)<.75-.05*Math.abs(p[1]-9))?ORANGE.slice(0,5):null;};
 const image=draw(26,18,{outline:'#7d3719',ambient:.36,parts:[{shape:fur,ramp:ORANGE,bump:p=>.16*noise(p[0]*1.3,p[1]*3.4,7),paint:stripe},
  {shape:union(...toes.map(([x,y])=>ellipsoid(x-.35,y,3,1.35,1.15,1))),ramp:BEAN,gloss:.4,shine:26},
  {shape:blend(1.2,ellipsoid(9.3,9.1,5.1,2.5,2.7,1.5),ellipsoid(11.2,6.7,4.9,1.7,1.6,1.4),ellipsoid(11.2,11.5,4.9,1.7,1.6,1.4)),ramp:BEAN,gloss:.4,shine:26}]});
 // Drop the last columns so the arm runs off the edge without an outline.
 const W=24*density,H=image.height,data=Buffer.alloc(W*H*4);for(let y=0;y<H;y++)image.data.copy(data,y*W*4,y*image.width*4,(y*image.width+W)*4);
 return {data,width:W,height:H};
}
const TYRE=['#141116','#211c24','#322b36','#4a4250'],CHROME=['#4b5062','#6b7182','#8d94a2','#aeb5bf','#d0d4d8','#ffffff'],PANE=['#35506e','#4f7596','#75a3c6','#9fd0f5','#c9e8ff','#f4fbff'];
const TAIL=['#7a1522','#b5231f','#e8321e','#ff7a5c'],LAMP=['#c9a34a','#f2d36a','#ffe88b'];
const wheel=(x,y,r)=>[{shape:cylinder(x,y,2.5,r,.75,.25,'z'),ramp:TYRE,gloss:.15},{shape:cut(cylinder(x,y,2.75,r*.62,.65,.12,'z'),...[0,1,2,3,4].map(i=>sphere(x+Math.cos(i*1.257-1.57)*r*.36,y+Math.sin(i*1.257-1.57)*r*.36,3.5,.3))),ramp:CHROME,gloss:.35}];
// body and cabin are side outlines facing left; glass is a list of window outlines on the cabin side.
function car({body,cabin,panes,wheels,radius,ramp,outline,paint,extra=[]}){
 const arches=wheels.map(([x,y])=>cylinder(x,y,3,radius+.32,2,.05,'z'));
 return draw(24,10,{outline,tilt:12,ambient:.34,parts:[{shape:cut(extrude(body,0,3,.55),...arches),ramp,gloss:.6,shine:26,paint},{shape:extrude(cabin,0,2.3,.5),ramp,gloss:.6,shine:26},
  {shape:union(...panes.map(points=>extrude(points,2.1,.42,.12))),ramp:PANE,gloss:.7,shine:14,paint:p=>{const v=(p[0]+p[1]*.8)%3.1;return v>.5&&v<1.1?PANE.slice(2):PANE.slice(0,5);}},...wheels.flatMap(([x,y])=>wheel(x,y,radius)),...extra]});
}
const muscle=()=>car({outline:'#5c4312',ramp:YELLOW,radius:1.75,wheels:[[4.9,7.2],[18.7,7.2]],
 body:[[.7,4.5],[1.2,3.95],[9,3.7],[17.5,3.6],[22.4,3.5],[23.3,4],[23.2,7],[.9,7.2]],cabin:[[8.6,4.2],[11.2,1.25],[15.4,1.2],[19.6,4.2]],
 panes:[[[9.9,3.7],[11.5,1.85],[13.1,1.8],[13.1,3.7]],[[13.7,3.7],[13.7,1.8],[15.2,1.85],[17.2,3.7]]],
 paint:p=>p[2]>2.7&&(Math.abs(p[0]-9.3)<.13||Math.abs(p[0]-14.3)<.13)&&p[1]<6.6?YELLOW.slice(0,3):p[2]>2.7&&p[1]>6.35?['#4a3514','#6e5018','#96701f']:null,
 extra:[{shape:union(box(.95,6.3,0,.45,.35,3.2,.2),box(23,6.1,0,.45,.35,3.2,.2)),ramp:CHROME,gloss:.6},{shape:box(.95,5.1,2.2,.35,.55,.85,.2),ramp:['#cfc3a0','#fff3c8','#ffffff'],glow:true},{shape:box(23.05,4.9,2.1,.3,.5,.95,.15),ramp:TAIL,gloss:.4},
  {shape:box(13.1,4.75,3.05,.55,.14,.12,.08),ramp:CHROME},{shape:box(2.6,5.6,3,.45,.2,.12,.08),ramp:TAIL,gloss:.3},{shape:box(5.6,3.55,0,1.7,.3,1.1,.2),ramp:YELLOW.slice(0,4)},{shape:box(21.9,3.2,0,.9,.22,2.8,.15),ramp:TYRE}]});
const YELLOW=['#5e4310','#86620f','#b08410','#d3a313','#eebe1c','#fdd52f','#ffe257','#ffee8c','#fff8cc'];
const BLUE=['#14213d','#1a2c60','#1d3c9e','#234bb4','#2857c8','#2f6fe8','#4a86f2','#76a8fb','#b4d2ff'];
function hotrod(){
 // Flame licks start behind the front wheel and thin out toward the door.
 const flame=p=>{const t=(p[0]-6.4)/7.6;if(p[2]<2.7||t<0||t>1)return null;const lick=(row,length)=>{const w=.42*(1-t/length)+.02;return t<length?Math.abs(p[1]-row-.16*Math.sin(p[0]*1.7+row))/w:9;},v=Math.min(lick(4.55,.72),lick(5.3,1),lick(6,.62));return v<.5?['#e8a02a','#ffd23a','#fff3a0']:v<1.05?['#b5401e','#ff8a1f','#ffab4a']:null;};
 return car({outline:'#14213d',ramp:BLUE,radius:1.8,wheels:[[4.4,7.15],[19.1,7.15]],
  body:[[.6,5],[1.5,4.1],[7,3.55],[17,3.4],[22.6,3.7],[23.3,4.4],[23.1,7],[.8,7.2]],cabin:[[6.8,4.1],[9.3,1.1],[14.6,1],[18.2,4.1]],
  panes:[[[8,3.6],[9.7,1.65],[11.3,1.6],[11.3,3.6]],[[11.9,3.6],[11.9,1.6],[14.3,1.65],[16.2,3.6]]],
  paint:p=>flame(p)||(p[2]>2.7&&Math.abs(p[0]-14.9)<.12&&p[1]<6.4?BLUE.slice(0,3):p[2]>2.7&&p[1]>6.4?BLUE.slice(0,4):null),
  extra:[{shape:box(1.1,5.1,2.2,.45,.5,.85,.25),ramp:LAMP,glow:true},{shape:box(23.05,4.9,2.1,.3,.5,.95,.15),ramp:TAIL,gloss:.4},{shape:box(.95,6.4,0,.4,.25,3.1,.15),ramp:CHROME,gloss:.6},{shape:capsule([7,7.05,3],[16.3,7.05,3],.25),ramp:CHROME,gloss:.5}]});
}
function ashtray(){
 const patch=p=>{const d=(x,y,a,b)=>Math.hypot((p[0]-x)/a,(p[1]-y)/b)+.35*noise(p[0]*.9,p[1]*.9,4);return p[2]>4&&p[1]>5.6&&(d(28.4,9.6,3.5,2.5)<1||d(17.4,9.8,3.2,2.6)<1||d(35.6,12.6,2.2,2)<1);};
 const tray=draw(37,18,{tilt:35,outline:'#5e3b33',parts:[
  {shape:cut(box(24.4,9.7,0,12.1,4.5,6,2),box(24.4,4.6,0,10.4,3.6,4.4,1.4)),ramp:CREAM,gloss:.75,shine:34,paint:p=>Math.abs(p[0]-24.4)<10.4&&Math.abs(p[2])<4.45&&p[1]>5.9?['#5d4f52','#7d6f6c','#a39689','#c6b9a5','#ddd2bd']:patch(p)?GLAZE:null},
  {shape:box(24.4,8.6,0,10.5,1.2,4.5,.3),ramp:ASH,bump:p=>.9*noise(p[0]*.7,p[2]*.9,6)+.35*noise(p[0]*2.6,p[2]*2.6,2),paint:p=>noise(p[0]*1.1+3,p[2]*1.4,11)>.6?ASH.slice(0,4):null},
  {shape:sphere(7.4,4,9,6.4),ramp:CREAM,alpha:0}]});
 const X=7.6,brow=p=>Math.hypot((Math.abs(p[0]-X)-2.7)/1.9,(p[1]-8.1)/2.3)<1,crown=p=>p[1]<4.6+.5*Math.sin(p[0]*1.3)-Math.max(0,1.4-Math.abs(p[0]-X))*1.6;
 const ear=side=>blend(1.2,capsule([X+side*4.6,4.2,.6],[X+side*6,9,1.2],1.5,1.65),capsule([X+side*6,9,1.2],[X+side*5.95,15.7,1.4],1.65,1.35));
 const head=draw(37,18,{tilt:3,outline:'#5e3b33',parts:[
  {shape:blend(1.6,ellipsoid(X,7.7,0,5.9,6.9,4.6),ellipsoid(X,11.7,2.8,3.9,3.1,2.9)),ramp:CREAM,gloss:.6,shine:34,paint:p=>{if(p[2]>4&&p[1]>11.1){const x=Math.abs(p[0]-X);if(x<.17&&p[1]<12.5||x<1.9&&Math.abs(p[1]-12.5-.45*Math.sin(x*1.65))<.2)return ['#3f2a1e','#5e3b33','#7a5144'];if(x>.9&&x<2.6&&p[1]<12.4)return GLAZE.slice(3);}return crown(p)||brow(p)?GLAZE:null;}},
  {shape:union(ear(-1),ear(1)),ramp:GLAZE,gloss:.6,shine:30},
  {shape:union(ellipsoid(X-2.6,8.5,3.9,1.05,1.3,.8),ellipsoid(X+2.6,8.5,3.9,1.05,1.3,.8)),ramp:INK.slice(0,4),gloss:.3},
  {shape:union(sphere(X-2.9,8,4.6,.42),sphere(X+2.3,8,4.6,.42)),ramp:['#ffffff','#ffffff'],glow:true},
  {shape:ellipsoid(X,10.4,5.4,1.35,.9,.8),ramp:INK,gloss:.6,shine:18}]});
 return over(tray,head);
}
const steam=()=>draw(10,7,{outline:'#c4ccd4',ambient:.5,parts:[{shape:blend(.5,ellipsoid(5,4,0,4.2,2.4,2),sphere(2.4,3.6,.8,1.7),sphere(5,2.5,.9,2.1),sphere(7.7,3.7,.7,1.7),sphere(4.7,5,1.4,1.5)),ramp:['#a9aecb','#c4ccd4','#CDD0F9','#dde3e8','#f2f4f6','#ffffff'],alpha:(n,f)=>.6+.4*Math.min(1,f*1.4)}]});
export function propArt(){
 return [['jar',22,30,jar],['buds',14,14,buds],['dust',22,12,dust],['grinder',28,28,grinder],['grinder-top',28,28,grinderTop],['grinder-well',28,28,grinderWell],['pipe',34,20,pipe],['oregano',34,20,oregano],['lighter',14,23,lighter],['lighter-lid',14,7,lighterLid],['muscle',24,10,muscle],['hotrod',24,10,hotrod],['ashtray',37,18,ashtray],['steam',10,7,steam]].map(([name,width,height,make])=>({name,width,height,density,data:make().data}));
}
