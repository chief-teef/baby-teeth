// The scratched paint of the bunny woman's room, cut from the author's picture: node scripts/room/crosses.mjs path/to/bunny-crosses-room.webp
// Writes shared/book/room/scratch.webp: 768 by 672, grey, 0 bare wall to 255 white paint. It joins up sideways. The colors are mixed in cross.js.
import sharp from 'sharp';
const P=process.argv[2],OUT='shared/book/room/scratch.webp',W=768,H=672;if(!P)throw Error('Which picture?');
const {data,info:{width:w,height:h}}=await sharp(P).removeAlpha().raw().toBuffer({resolveWithObject:true});
// Pink, violet and blue walls all hold little green; white and lavender paint holds a lot.
const g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=data[i*3+1];
const soft=new Float32Array((await sharp(Buffer.from(Uint8Array.from(g)),{raw:{width:w,height:h,channels:1}}).blur(26).toColourspace('b-w').raw().toBuffer()));
// Places free of anything else: left, top, right, bottom.
const FREE=[[20,30,150,430],[640,90,800,270],[460,200,545,290],[460,340,545,560],[230,570,400,690],[650,350,800,560]],sum=new Float32Array(W*H),much=new Float32Array(W*H);
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
for(let n=0;n<230;n++){const [l,t,r,b]=FREE[Math.floor(rnd()**1.3*FREE.length)],cw=Math.min(r-l,80+rnd()*60),ch=Math.min(b-t,110+rnd()*190),x0=l+rnd()*(r-l-cw),y0=t+rnd()*(b-t-ch),X=Math.floor(rnd()*W),Y=Math.floor(rnd()*(H+ch)-ch),flip=rnd()<.5;
 for(let y=0;y<ch;y++){const oy=Y+y;if(oy<0||oy>=H)continue;for(let x=0;x<cw;x++){const e=Math.min(1,Math.min(x,cw-x)/16,Math.min(y,ch-y)/30);if(e<=0)continue;const i=Math.floor(y0+y)*w+Math.floor(x0+(flip?cw-1-x:x)),v=Math.max(0,Math.min(1,(g[i]-soft[i]*.55-42)/92)),o=oy*W+(X+x)%W,k=e*e;
  // What lies on top hides what was there, so no streak turns to mush.
  sum[o]=sum[o]*(1-k)+v*k;much[o]=much[o]*(1-k)+k;}}}
const out=Buffer.alloc(W*H);for(let i=0;i<W*H;i++)out[i]=Math.round(255*sum[i]/Math.max(much[i],.01));
const f=await sharp(out,{raw:{width:W,height:H,channels:1}}).webp({quality:62}).toFile(OUT);console.log(OUT,f.size,'bytes');
