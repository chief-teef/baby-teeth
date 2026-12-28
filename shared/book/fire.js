// Shaded fire for the lighter and the pipe bowl. Each pixel's heat comes from a flame shape bent by rising noise,
// then goes through one colour ramp, so the flame has a blue root, a dark core, a bright body and torn tips.
const SIZE=64,MASK=SIZE-1,table=new Float32Array(SIZE*SIZE);
{let seed=9173;for(let i=0;i<table.length;i++){seed=(seed*16807)%2147483647;table[i]=seed/2147483647;}}
const ease=t=>t*t*(3-2*t),clamp=v=>v<0?0:v>1?1:v;
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j),a=table[(j&MASK)*SIZE+(i&MASK)],b=table[(j&MASK)*SIZE+(i+1&MASK)],c=table[(j+1&MASK)*SIZE+(i&MASK)],d=table[(j+1&MASK)*SIZE+(i+1&MASK)];return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v;}
const STOPS=[[0,120,18,8,0],[.16,196,44,14,.34],[.36,242,96,24,.8],[.56,255,158,48,.95],[.76,255,214,112,1],[1,255,250,226,1]],RAMP=new Uint8ClampedArray(256*4);
for(let i=0;i<256;i++){const t=i/255;let k=1;while(STOPS[k][0]<t)k++;const a=STOPS[k-1],b=STOPS[k],m=(t-a[0])/(b[0]-a[0]);for(let c=0;c<3;c++)RAMP[i*4+c]=a[c+1]+(b[c+1]-a[c+1])*m;RAMP[i*4+3]=255*(a[4]+(b[4]-a[4])*m);}
// A flame painter with its own w x h pixel buffer. The root sits at (rootX, rootY) in that buffer.
export function flamePainter(w,h,rootX,rootY){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h),out=image.data;
 return {canvas,paint({time,height,width,lean=0,blue=1,seed=0}){
  out.fill(0);const top=Math.max(2,Math.floor(rootY-height*1.25));
  for(let y=top;y<Math.min(h-2,rootY+width*.7);y++){
   const up=(rootY-y)/height,rise=Math.max(0,up),sway=(noise(seed+3,up*1.7-time*1.9)-.5)*width*1.5*rise+lean*rise*rise*height;
   const mid=rootX+sway,end=Math.min(w-2,mid+width);for(let x=Math.max(2,Math.floor(mid-width));x<end;x++){
    const wobble=(noise(x/width*1.3+seed,y/width*.75+time*5.2)-.5)*.62*rise+(noise(x/width*3.1+seed+17,y/width*1.7+time*8.5)-.5)*.3*rise;
    const across=Math.abs(x-rootX-sway)/width,tall=up+wobble;
    // Teardrop: rounded at the root, widest a quarter of the way up, drawn to a point.
    const body=tall<.22?Math.sqrt(Math.max(0,1-((.22-tall)/.34)**2)):Math.max(0,1-((tall-.22)/.8)**1.35);
    if(body<=.02||across>=body)continue;
    const depth=1-across/body,edge=clamp(depth*2.6),core=clamp(1-Math.hypot(across*2.5,(up-.12)/.17));
    const heat=clamp(edge*(.42+.62*depth)*(1.12-.55*rise)),i=(y*w+x)*4,k=Math.round(heat*255)*4,fade=clamp(Math.min(x-2,w-3-x,y-2)/8);
    const cold=blue*clamp((.2-up)/.24)*(.55+.45*(1-depth)),dark=1-core*.42*blue;
    out[i]=(RAMP[k]*(1-cold)+64*cold)*dark;out[i+1]=(RAMP[k+1]*(1-cold)+118*cold)*dark;out[i+2]=RAMP[k+2]*(1-cold)*dark+255*cold;out[i+3]=RAMP[k+3]*(1-cold*.35)*fade;
   }
  }
  ctx.putImageData(image,0,0);return canvas;
 }};
}
// A smoke puff with torn, uneven density, so overlapping puffs read as curls instead of balls.
export function smokeSprite(seed,size=96){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),out=image.data;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size,v=y/size,i=(y*size+x)*4,bend=noise(u*4+seed,v*4)*1.6,grain=noise(u*5+bend+seed,v*5+bend)*.65+noise(u*12+bend,v*12+seed)*.35,round=clamp(1-Math.hypot(u-.5,v-.5)*2),lit=clamp(1.15-v*.4);out[i]=242*lit;out[i+1]=235*lit;out[i+2]=233*lit;out[i+3]=255*clamp((grain-.3)*2.2)*ease(round);}
 ctx.putImageData(image,0,0);return canvas;
}
// A bed of coals seen in the bowl's mouth: lumps with dark cracks between them, brightest where air reaches them.
export function coalPainter(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h),out=image.data,lumps=[];
 for(let i=0;i<34;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/34)*.94;lumps.push([Math.cos(a)*r,Math.sin(a)*r,i*1.7]);}
 return {canvas,paint({time,heat,burnt}){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,u=(x+.5)/w*2-1,v=(y+.5)/h*2-1,rim=1-Math.hypot(u,v);if(rim<=0){out[i+3]=0;continue;}
   let near=9,next=9,id=0;for(const l of lumps){const d=(u-l[0])**2+(v-l[1])**2;if(d<near){next=near;near=d;id=l[2];}else if(d<next)next=d;}
   const lump=clamp((Math.sqrt(next)-Math.sqrt(near))*9),breath=noise(id+time*.55,id*3.1),front=clamp((burnt*1.7+.45-Math.hypot(u,v)*.55)*2);
   const glow=clamp(heat*front*(.1+.72*breath*breath+.12*breath)*(.45+.55*lump)+(1-lump)*.16*heat),ash=clamp(burnt*1.4-.2+noise(u*7+9,v*7)*.35-.2)*lump*(1-glow);
   const k=Math.round(glow*255)*4,light=.55+.45*lump,mix=clamp(glow*1.7);
   for(let c=0;c<3;c++){const cold=[44,34,30][c]*light*(1-ash)+[150,142,138][c]*light*ash;out[i+c]=cold*(1-mix)+RAMP[k+c]*mix;}
   out[i+3]=255*clamp(rim*7);
  }
  ctx.putImageData(image,0,0);return canvas;
 }};
}
