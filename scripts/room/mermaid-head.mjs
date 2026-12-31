// The mermaid's head: how far a point is from it. Points are the head's own, metres at her size (1.6 times life): x across, y up along it, z the way she faces, 0 in the middle. Her eyes, brows, lips and hairline are painted onto it by FACE in mermaid-pool.js, at the same places.
// It is drawn the way a face is: its outline from the front, its line from the side, and round slices between the two; then eyes with lids, a small nose and lips are laid on.
import {cone,egg,ball,smin,smax,abs,step,hypot,max,min,clamp,mix} from './sculpt.mjs';
// Down from the brow: [y, half as wide, how far the front comes, where a slice is widest, how far the back goes]. Above it she is an egg.
const EGG={y:.045,h:.140,w:.1165,f:.1235,b:.160},ROWS=[[.045,.1165,.1235,-.010,-.160],[.015,.1170,.1225,-.008,-.158],[-.010,.1165,.1185,-.006,-.150],[-.035,.1150,.1185,-.004,-.136],[-.060,.1105,.1195,.0,-.108],[-.085,.0975,.1195,.012,-.070],[-.108,.0800,.1180,.028,-.030],[-.128,.0595,.1130,.044,.004],[-.143,.0405,.1085,.058,.028],[-.154,.0240,.0980,.068,.046],[-.160,.0060,.0800,.074,.066]];
const S=.001,LOW=-.175,N=371,TABLE=[1,2,3,4].map(k=>{const raw=Array.from({length:N},(_,i)=>{const y=LOW+i*S;if(y>=EGG.y){const q=Math.sqrt(max(0,1-((y-EGG.y)/EGG.h)**2));return k===1?EGG.w*q:k===3?-.010:-.010+(k===2?EGG.f+.010:-(EGG.b-.010))*q;}let j=0;while(j<ROWS.length-2&&y<ROWS[j+1][0])j++;const a=ROWS[j],b=ROWS[j+1],t=(a[0]-y)/(a[0]-b[0]);return t>1?(k===1?0:b[k]):mix(a[k],b[k],t);});
 // Rounded off twice, so no row shows as an edge.
 let was=raw;for(let r=0;r<2;r++)was=was.map((_,i)=>{let s=0,w=0;for(let d=-9;d<=9;d++){const j=i+d;if(j<0||j>=N)continue;const g=Math.exp(-d*d/36);s+=was[j]*g;w+=g;}return s/w;});return was;});
const row=(k,y)=>{const q=clamp((y-LOW)/S,0,N-1.001),i=Math.floor(q);return mix(TABLE[k][i],TABLE[k][i+1],q-i);};
const level=(x,y,z)=>{const w=max(row(0,y),.004),f=row(1,y),c=row(2,y),b=row(3,y),r=z>c?max(f-c,.004):max(c-b,.004),n=2.25;return ((abs(x)/w)**n+(abs(z-c)/r)**n)**(1/n)-1;};
const round=(x,y,z)=>{const far=egg([x,y,z],[0,.012,-.018],[.12,.18,.15]);if(far>.06)return far;if(y>.186||y<-.172)return max(far,.004);const e=.002,l=level(x,y,z),g=hypot(level(x+e,y,z)-level(x-e,y,z),level(x,y+e,z)-level(x,y-e,z),level(x,y,z+e)-level(x,y,z-e))/(2*e);return l/max(g,5);};
const bump=(a,b)=>Math.exp(-(a*a+b*b));
// The opening between her lids, as FACE in mermaid-pool.js has it: x .050, y -.020 its middle, .0345 half as wide.
export const EYE={x:.0500,y:-.0200,w:.0345,up:.0062,low:.0082,tilt:.0092};
const lids=(x,y)=>{const u=(x-EYE.x)/EYE.w,a=max(0,1-u*u),t=EYE.tilt*u;return [EYE.y+t-EYE.low*a**.80,EYE.y+t+EYE.up*a**.62,a];};
export const face=(x,y,z)=>{const q=[x,y,z],X=abs(x),a=[X,y,z];let d=smax(round(x,y,z),-.1575-y,.010);if(d>.05)return d;
 // Soft full cheeks, high up; the hollow beside the nose and under the brow; a softly raised brow.
 if(z>0){d-=.0062*bump((X-.060)/.030,(y+.064)/.026);d+=.0085*bump((X-.040)/.020,(y+.004)/.0125)+.0050*bump((X-.022)/.011,(y+.018)/.016);d-=.0022*bump((X-.050)/.026,(y-.022)/.010);
  // The round of the eye under its lids, then the opening, then the fold over it.
  d=smin(d,ball(a,[.0495,-.0200,.0685],.0395),.012);
  if(X>.008&&X<.092&&y>-.048&&y<.024){const [lo,hi,A]=lids(X,y),open=step(-.0008,.0010,min(y-lo,hi-y))*(A>0?1:0),fold=hi+.0062*A**.5;d+=.0030*open;d+=.0016*Math.exp(-(((y-fold)/.0016)**2))*step(0,.35,A);d-=.0008*Math.exp(-(((y-lo+.0022)/.0018)**2))*step(0,.4,A);}
  // A small nose: a low soft bridge, a round tip a little up, small wings.
  d=smin(d,cone(q,[0,.004,.1050],[0,-.047,.1305],.0072,.0088),.030);d=smin(d,ball(q,[0,-.0555,.1330],.0088),.014);d=smin(d,egg(a,[.0100,-.0600,.1235],[.0060,.0055,.0092]),.009);d=smin(d,cone(q,[0,-.0590,.1315],[0,-.0675,.121],.0045,.004),.008);
  d+=.0040*bump((X-.0072)/.0030,(y+.0665)/.0026)*step(.115,.122,z);
  // The dip over the lips; full lips, barely parted; soft corners; the dip above a small round chin.
  d+=.0014*bump(x/.0032,(y+.0795)/.0085)-.0006*bump((X-.0062)/.0026,(y+.0800)/.008);
  d=smin(d,egg(a,[.0074,-.0940,.1186],[.0185,.0054,.0096]),.007);d=smin(d,egg(a,[.0058,-.1062,.1185],[.0172,.0078,.0112]),.007);
  // A wicked smile: wide, its corners drawn far up into the cheeks, one higher than the other, a crease beside each.
  const meet=-.1010+11*x*x+.11*x,end=-.0847+.11*.0385*Math.sign(x);d+=.0013*Math.exp(-(((y-meet)/.0015)**2))*step(.037,.016,X);d+=.0032*bump((X-.0395)/.0050,(y-end-.0010)/.0062);d-=.0016*bump((X-.054)/.015,(y-end-.0100)/.014);d+=.0022*bump(x/.020,(y+.1235)/.0055);}
 return d;};
