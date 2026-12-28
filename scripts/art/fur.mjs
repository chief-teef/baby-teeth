// Fur painted strand by strand. Shapes are height fields in sprite units; hairs follow a flow field,
// are drawn from the tips of the coat back to its roots, and take their tone from the lit form below.
import sharp from 'sharp';
import {hex} from './render.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const ramp=(colors,t)=>{const v=clamp(t)*(colors.length-1),i=Math.min(colors.length-2,Math.floor(v)),a=hex(colors[i]),b=hex(colors[i+1]);return `rgb(${a.map((n,c)=>Math.round(mix(n,b[c],v-i))).join()})`;};
const f=n=>n.toFixed(2);
// One tapering, slightly curved hair as a filled path.
export function strand(x,y,angle,length,width,bend,color,opacity=1){
 const mx=x+Math.cos(angle)*length*.5,my=y+Math.sin(angle)*length*.5,a=angle+bend,ex=mx+Math.cos(a)*length*.5,ey=my+Math.sin(a)*length*.5,nx=-Math.sin(angle)*width/2,ny=Math.cos(angle)*width/2;
 return `<path d="M${f(x+nx)} ${f(y+ny)}Q${f(mx+nx*.9)} ${f(my+ny*.9)} ${f(ex)} ${f(ey)}Q${f(mx-nx*.9)} ${f(my-ny*.9)} ${f(x-nx)} ${f(y-ny)}Z" fill="${color}"${opacity<1?` opacity="${f(opacity)}"`:''}/>`;
}
export async function paint(width,height,density,body){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width*density}" height="${height*density}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
 const {data}=await sharp(Buffer.from(svg),{unlimited:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {data,width:width*density,height:height*density};
}
// The cat's paw seen from above, resting over the edge of the desk: four furry toes, no pads.
const COAT=['#5a2410','#86380f','#b3540f','#d6731c','#ee9230','#f9ae4e','#ffc877','#ffe0a8','#fff0d0'],STRIPE=['#3f1a0e','#5c2810','#7a3810','#984c14','#b9651e','#d3823a','#e8a25c'],CREAM=['#7d5138','#b08055','#dcae7e','#f1cfa4','#fbe4c6','#fff2e0','#fffaf2'];
export const PAW={width:32,height:24};
export function pawArt(density=8){
 const {width:W,height:H}=PAW,rnd=random(41),cy=12;
 // Toe centre, half length, half width: the middle two reach furthest.
 const toes=[[8.6,6.1,4.3,2.55],[6.4,10,4.5,2.6],[6.4,14.1,4.5,2.6],[8.6,18,4.3,2.55]],creases=[[8.05,4.2],[12.05,2.4],[16.05,4.2]];
 const wrist=x=>6.3+.3*Math.sin(x*.35)+(x>22?(x-22)*.09:0);
 const height=(x,y)=>{let h=0;for(const [a,b,rx,ry] of toes){const d=1-((x-a)/rx)**2-((y-b)/ry)**2;if(d>0)h=Math.max(h,Math.sqrt(d)*2.9);}
  const k=1-((x-15)/7)**2-((y-cy)/7.5)**2;if(k>0)h=Math.max(h,Math.sqrt(k)*4.5);if(x>14){const d=1-((y-cy)/wrist(x))**2;if(d>0)h=Math.max(h,Math.sqrt(d)*4.5*clamp((x-14)/3));}return h;};
 const blur=(x,y,r)=>{let v=0;for(let i=0;i<8;i++)v+=height(x+Math.cos(i*.785)*r,y+Math.sin(i*.785)*r);return v/8;};
 // The folds between the toes fade out over the knuckles.
 const fold=(x,y)=>{let v=0;for(const [b,start] of creases){const mid=b+(cy-b)*clamp((x-6)/22),d=Math.abs(y-mid);v=Math.max(v,clamp(1-d/.75)*clamp((x-start+1)/1.5)*clamp((13.6-x)/4.5));}return v;};
 const tone=(x,y)=>{const e=.35,gx=(height(x+e,y)-height(x-e,y))/2/e,gy=(height(x,y+e)-height(x,y-e))/2/e,l=Math.hypot(gx,gy,1),lit=(gx*.42+gy*.66+.68)/l,ao=clamp(1-(blur(x,y,1.5)-height(x,y))*.36,.4,1.08);return clamp((.32+.62*Math.max(0,lit))*ao)*(1-.62*fold(x,y));};
 const toeAt=(x,y)=>{let best=null,d=1.15;for(const t of toes){const k=Math.hypot((x-t[0])/t[2],(y-t[1])/t[3]);if(k<d){d=k;best=t;}}return x<10.5?best:null;};
 // The coat lies from the arm down to the toe tips and curls around each toe.
 const flow=(x,y)=>{const t=toeAt(x,y);if(t){const side=clamp((y-t[1])/t[3],-1,1),front=clamp((t[0]-x)/t[2]);return Math.PI-side*(.35+.95*front);}return Math.PI-clamp((y-cy)/7,-1,1)**3*.7;};
 const stripe=(x,y)=>{const wave=x-1.5*Math.cos((y-cy)*.24)+.35*Math.sin(y*1.7);return [14.2,18.2,22.2,26.2,30.2].some((v,i)=>Math.abs(wave-v)<(.72-.05*Math.abs(y-cy)*(i<1?1.6:.4))+(rnd()-.5)*.45);};
 const hairs=[];
 for(let i=0;i<19000;i++){
  const x=1+rnd()*(W+2),y=2.5+rnd()*19,h=height(x,y);if(h<=.25)continue;
  const t=toeAt(x,y),edge=h<1.2,sock=t?clamp((9.6-x)/3.6):0,coat=!t&&stripe(x,y)?STRIPE:rnd()<sock*.93?CREAM:COAT;
  hairs.push([x+rnd()*1.5,strand(x,y,flow(x,y)+(rnd()-.5)*(edge?.7:.42),(t?1.2:1.8)*(.7+rnd()*.75),.16+rnd()*.14,(rnd()-.5)*.9,ramp(coat,tone(x,y)-(coat===CREAM?0:.09)+(rnd()-.5)*.17),.94)]);
 }
 // Long guard hairs break up the outline.
 for(let i=0;i<900;i++){const x=1.5+rnd()*W,y=2+rnd()*20,h=height(x,y);if(h<.15||h>1.9||fold(x,y)>.2)continue;const t=toeAt(x,y);hairs.push([x+rnd()*2,strand(x,y,flow(x,y)+(rnd()-.5)*.6,1.35+rnd()*1.2,.12+rnd()*.08,(rnd()-.5)*1.2,ramp(t&&x<9||rnd()<.3?CREAM:COAT,tone(x,y)+.08+rnd()*.12),.85)]);}
 hairs.sort((a,b)=>a[0]-b[0]);
 let under='';for(const [x,y,rx,ry] of toes)under+=`<ellipse cx="${x}" cy="${y}" rx="${rx*.93}" ry="${ry*.93}" fill="#8a4a22"/>`;under+=`<ellipse cx="15" cy="12" rx="6.5" ry="7" fill="#8a3b12"/><path d="M14 ${cy-6}Q22 ${cy-6} 33 ${cy-6.9}V${cy+6.9}Q22 ${cy+6} 14 ${cy+6}Z" fill="#9a4614"/>`;
 return paint(W,H,density,under+hairs.map(h=>h[1]).join(''));
}
