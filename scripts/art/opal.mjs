// Pastel opal: keeps each render's light and dark, but turns its colour through a slow rainbow that follows the shading,
// the way mother-of-pearl does. keep: how much of the original colour stays, so patterns still read. where: limits it to a part. tint: how strong the colours are.
import {lab,rgb} from './pixelate.mjs';
import {noise} from './render.mjs';
const HUES=['#ffc4e1','#e3c6ff','#c3d2ff','#bdf0f4','#c9f6d8','#fbf3d2','#ffd0e0'].map(h=>lab([1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
const hue=t=>{const v=((t%1+1)%1)*HUES.length,i=Math.floor(v),m=v-i,s=m*m*(3-2*m),a=HUES[i],b=HUES[(i+1)%HUES.length];return [1,2].map(c=>a[c]+(b[c]-a[c])*s);};
export function opal(art,{keep=.25,lift=.42,turns=1.5,seed=1,flash:shine=1,tint=1.15,where=()=>true}={}){
 const d=art.density||1,W=art.width*d,H=art.height*d,data=Buffer.from(art.data);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4;if(!data[i+3])continue;const u=x/d,v=y/d,[L,a,b]=lab([data[i],data[i+1],data[i+2]]);if(!where(u,v,L,a,b))continue;
  // Ink, eyes and deep hollows stay dark.
  const on=Math.max(0,Math.min(1,(L-.36)/.14));if(!on)continue;
  const size=Math.max(art.width,art.height),flow=noise(u/size*5,v/size*5,seed)*.55,[p,q]=hue((u*.8+v*1.1)/size*turns*.7+L*turns*.75+flow);
  // A thin bright band where the colour turns over.
  const flash=Math.max(0,Math.sin(((u-v*.6)/size*2.2+L*1.6+flow)*Math.PI*2)-.82)*.35*shine;
  const light=Math.min(.99,L+(1-L)*lift*on+flash*on*(1-L)),k=on*(1-keep),c=rgb([light,a*(1-k)+p*k*tint,b*(1-k)+q*k*tint]);
  data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];
 }
 return {...art,data};
}
