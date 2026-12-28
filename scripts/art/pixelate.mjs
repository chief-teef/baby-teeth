// The Y2K finish: every render is resampled to the shared art grid, given a small palette with ordered dithering,
// hard edges and a dark coloured outline. Nothing on the desk may have a different pixel size.
import sharp from 'sharp';
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
export function lab([r,g,b]){r=lin(r/255);g=lin(g/255);b=lin(b/255);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];}
export function rgb([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.round(255*Math.max(0,Math.min(1,gam(Math.max(0,v))))));}
const d2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2*2+(p[2]-q[2])**2*2;
function palette(points,count){
 const picks=[points[0]];const near=points.map(p=>d2(p,picks[0]));
 while(picks.length<count){let best=0,at=0;for(let i=0;i<points.length;i++)if(near[i]>best){best=near[i];at=i;}if(best<1e-5)break;picks.push(points[at]);for(let i=0;i<points.length;i++)near[i]=Math.min(near[i],d2(points[i],points[at]));}
 for(let round=0;round<14;round++){const sum=picks.map(()=>[0,0,0,0]);for(const p of points){let k=0,b=9;for(let i=0;i<picks.length;i++){const d=d2(p,picks[i]);if(d<b){b=d;k=i;}}const s=sum[k];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++;}sum.forEach((s,i)=>{if(s[3])picks[i]=[s[0]/s[3],s[1]/s[3],s[2]/s[3]];});}
 return picks;
}
export async function pixelate(art,width,height,{colors=26,dither=.045,contrast=1.06,chroma=1.14,outline=true,sharpen=.9,alpha=.5,keepAlpha=false}={}){
 const W=art.density?art.width*art.density:art.width,H=art.density?art.height*art.density:art.height;
 let work=sharp(art.data,{raw:{width:W,height:H,channels:4}}).resize(width,height,{fit:'fill',kernel:W>width*1.2?'lanczos3':'nearest'});if(sharpen)work=work.sharpen({sigma:.7,m1:sharpen,m2:sharpen*1.6});
 const data=await work.raw().toBuffer(),n=width*height,on=new Uint8Array(n),tone=Array(n);let mean=0,count=0;
 for(let i=0;i<n;i++){on[i]=data[i*4+3]>=alpha*255?1:0;if(on[i]||keepAlpha&&data[i*4+3]>8){on[i]=1;tone[i]=lab([data[i*4],data[i*4+1],data[i*4+2]]);mean+=tone[i][0];count++;}}
 mean/=count||1;for(let i=0;i<n;i++)if(on[i]){const t=tone[i];t[0]=Math.max(0,Math.min(1,mean+(t[0]-mean)*contrast));t[1]*=chroma;t[2]*=chroma;}
 const points=[];for(let i=0;i<n;i+=Math.max(1,Math.floor(n/9000)))if(on[i])points.push(tone[i]);if(!points.length)points.push([0,0,0]);
 const picks=palette(points,colors),solid=picks.map(rgb),out=Buffer.alloc(n*4);
 const at=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&on[y*width+x];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=y*width+x;if(!on[i])continue;const t=tone[i],p=[t[0]+BAYER[(y%4)*4+x%4]*dither,t[1],t[2]];let k=0,b=9;for(let c=0;c<picks.length;c++){const d=d2(p,picks[c]);if(d<b){b=d;k=c;}}let color=solid[k];
  if(outline&&!(at(x-1,y)&&at(x+1,y)&&at(x,y-1)&&at(x,y+1))){const q=picks[k],dark=!at(x+1,y)||!at(x,y+1)?.44:.58;color=rgb([Math.max(.17,q[0]*dark),q[1]*1.15,q[2]*1.15-.012]);}
  out[i*4]=color[0];out[i*4+1]=color[1];out[i*4+2]=color[2];out[i*4+3]=keepAlpha?Math.round(data[i*4+3]/36.4)*36.4:255;}
 return {data:out,width,height};
}
// The lamp hangs above the upper left. Standing objects throw their silhouette along the desk to the lower right,
// starting where they touch it; flat objects show only their thickness.
export function castShadow({data,width,height},{tall=0,thick=.5},perCm=12.8){
 const pad=Math.ceil(tall?tall*perCm*.4:thick*perCm+3),W=width+pad,H=height+pad,hit=new Float32Array(W*H),on=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&data[(y*width+x)*4+3]>100;
 let base=0;for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(on(x,y))base=Math.max(base,y);
 const put=(x,y,v)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)hit[y*W+x]=Math.max(hit[y*W+x],v);};
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(on(x,y)){
  if(tall){const up=(base-y)/base*tall*perCm,far=up/(tall*perCm);for(let k=0;k<2;k++){put(x+up*.34+k,base-up*.2+k*.5,1-.55*far);}for(let k=0;k<3;k++)if(base-y<perCm*.5)put(x+k,y+k,1);}
  else{const d=Math.max(1.5,thick*perCm*.75);for(let k=0;k<=d;k++)put(x+k,y+k,1-.35*k/d);}
 }
 const out=Buffer.alloc(W*H*4),soft=(x,y)=>{let s=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<W&&b<H)s+=hit[b*W+a];}return s/9;};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=soft(x,y)+BAYER[(y%4)*4+x%4]*.34,i=(y*W+x)*4,level=v>.62?.62:v>.3?.42:0;out[i]=18;out[i+1]=8;out[i+2]=14;out[i+3]=Math.round(level*255);}
 return {data:out,width:W,height:H};
}
// The author's own pixel drawings are enlarged, never redrawn: EPX rounds the stair-steps and keeps every colour.
export function enlarge({data,width,height},toWidth,toHeight,times=2){
 let src=new Uint32Array(data.buffer.slice(data.byteOffset,data.byteOffset+data.length)),w=width,h=height;
 for(let n=0;n<times;n++){const out=new Uint32Array(w*h*4),px=(x,y)=>src[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=px(x,y),a=px(x,y-1),b=px(x+1,y),c=px(x-1,y),d=px(x,y+1);let e=p,f=p,g=p,q=p;if(c===a&&c!==d&&a!==b)e=a;if(a===b&&a!==c&&b!==d)f=b;if(d===c&&d!==b&&c!==a)g=c;if(b===d&&b!==a&&d!==c)q=d;const o=y*2*w*2+x*2;out[o]=e;out[o+1]=f;out[o+w*2]=g;out[o+w*2+1]=q;}
  src=out;w*=2;h*=2;}
 const out=new Uint32Array(toWidth*toHeight);for(let y=0;y<toHeight;y++)for(let x=0;x<toWidth;x++)out[y*toWidth+x]=src[Math.floor((y+.5)*h/toHeight)*w+Math.floor((x+.5)*w/toWidth)];
 return {data:Buffer.from(out.buffer),width:toWidth,height:toHeight};
}
