// The sky of the place under the hole, taken from the author's own picture: node scripts/room/below-sky.mjs picture.webp
// The hill, door and clock are taken out and the colors behind them carried on; the edges melt away, so the shader's dark sky goes on around it.
import sharp from 'sharp';
const [,,src]=process.argv,out=new URL('../../shared/book/room/below-sky.webp',import.meta.url).pathname.replace(/^\/(\w:)/,'$1');
const {data,info}=await sharp(src).removeAlpha().raw().toBuffer({resolveWithObject:true}),W=info.width,H=info.height,N=1024,L=160,T=163,HILL=632;
const at=(b,w,x,y,k)=>b[(y*w+x)*3+k],mean=(x0,x1,y,k)=>{let s=0;for(let x=x0;x<x1;x++)s+=at(data,W,x,y,k);return s/(x1-x0);};
// Behind the door: from the colors left of it to those right of it.
for(let y=512;y<HILL;y++)for(let k=0;k<3;k++){const a=mean(276,300,y,k),b=mean(400,424,y,k);for(let x=300;x<400;x++)data[(y*W+x)*3+k]=a+(b-a)*(x-300)/100;}
// The picture's own margins are cut, and its last rows and columns carried on outwards.
const big=Buffer.alloc(N*N*3);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=Math.max(6,Math.min(W-6,i-L)),y=Math.max(6,Math.min(HILL-1,j-T));for(let k=0;k<3;k++)big[(j*N+i)*3+k]=at(data,W,x,y,k);}
const raw={raw:{width:N,height:N,channels:3}},fine=await sharp(big,raw).median(3).raw().toBuffer(),soft=await sharp(big,raw).blur(14).raw().toBuffer(),wide=await sharp(big,raw).blur(70).raw().toBuffer(),res=Buffer.alloc(N*N*4),st=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
// Only the cloud keeps its fine drawing; everything else is mist.
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i-L,y=j-T,low=st(590,740,j),c=(1-st(.8,1.15,Math.hypot((x-350)/270,(y-175)/150))),o=(j*N+i)*4;for(let k=0;k<3;k++)res[o+k]=fine[(j*N+i)*3+k]*c+(soft[(j*N+i)*3+k]*(1-low)+wide[(j*N+i)*3+k]*low)*(1-c);
 res[o+3]=255*st(0,230,i)*st(N,N-230,i)*st(0,190,j)*st(960,740,j);}
await sharp(res,{raw:{width:N,height:N,channels:4}}).webp({quality:86,alphaQuality:80}).toFile(out);console.log((await sharp(out).metadata()).size??'');
