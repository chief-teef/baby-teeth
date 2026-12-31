// Everything the star pool room needs from outside: node scripts/room/star.mjs path/to/star-pool-room.webp   (without a picture only the models are made)
// Writes shared/book/room/star.webp, cut from the author's picture: 1024 by 1152. The glitch wall at 0,0 (768 square), the bottle's label at 768,0 (256 by 352), and the author's
// handwriting at 0,768 (1024 by 384; red: the letters, sharp edge at one half, green: their glow, blue: the speckle in them). And star.bin: the rubber duck, part 0.
import sharp from 'sharp';
import {V,PARTS,part,solid,egg,ball,cone,smin,slimmer,packed,abs,clamp} from './sculpt.mjs';
const P=process.argv[2];
if(P&&/\.(webp|png|jpg)$/.test(P)){
 const {data,info:{width:w,height:h}}=await sharp(P).removeAlpha().raw().toBuffer({resolveWithObject:true}),at=(x,y,c)=>{x=clamp(x,0,w-1);y=clamp(y,0,h-1);const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,I=Math.min(w-1,i+1),J=Math.min(h-1,j+1),g=(i,j)=>data[(j*w+i)*3+c];return (g(i,j)*(1-a)+g(I,j)*a)*(1-b)+(g(i,J)*(1-a)+g(I,J)*a)*b;};
 const W=1024,H=1152,out=Buffer.alloc(W*H*3);
 // The glitch wall. What stands in front of it is filled with the same rows, mirrored at its edge.
 const clean=(x,y)=>{if(y>668&&x<562)x=1124-x;if(y>698&&x>816)x=1632-x;if((y<500||y>628)&&x>896)x=1792-x;return x;};
 for(let j=0;j<768;j++)for(let i=0;i<768;i++){const y=301+(j+.5)/768*446,x=clean(487+(i+.5)/768*438,y);for(let c=0;c<3;c++)out[(j*W+i)*3+c]=at(x,y,c);}
 // The label: only its lettering, light paper and dark ink, sharp edge at one half. The paper's edges are followed in the picture: along the top and the bottom three heights each (left, middle, right), so the wrapped label lies flat (the lettering bends less than the paper: a third).
 // Brightness is the sharpest thing in the picture; only the few red letters (top right) are read from blue, which shows them dark. Every dot is weighed against the lightest paper and the darkest ink near it, so the small faint lines come out as clear as the big ones.
 const bow=([a,M,b],s,m=M*.35+(a+b)*.325)=>a+(4*m-3*a-b)*s+2*(a+b-2*m)*s*s,LW=256,LH=352,TOP=[[478.7,707.8],[530,692.6]],mixed=(a,b,s)=>a+(b-a)*s,ink=new Float32Array(LW*LH),off=new Uint8Array(LW*LH);
 const big=8,{data:B}=await sharp(P).removeAlpha().extract({left:466,top:676,width:76,height:104}).resize(76*big,104*big,{kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true}),read=(x,y,red)=>{x=clamp((x-466)*big-.5,0,76*big-1.01);y=clamp((y-676)*big-.5,0,104*big-1.01);const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,g=(i,j)=>{const k=(j*76*big+i)*3,l=1.9*(.3*B[k]+.59*B[k+1]+.11*B[k+2]);return l+(B[k+2]-l)*red;};return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;};
 for(let j=0;j<LH;j++)for(let i=0;i<LW;i++){const s=.012+.976*(i+.5)/LW,t=.01+1.09*(j+.5)/LH,x=mixed(mixed(TOP[0][0],TOP[1][0],s),mixed(473.6,528,s),t),y=mixed(bow([707.8,703.4,692.7],s),bow([769.2,765.3,748.5],s),t);off[j*LW+i]=y<bow([707.8,703.4,692.7],s,703.4)+1.6||y>bow([769.2,765.3,748.5],s,765.3)-1.6;ink[j*LW+i]=read(x,y,clamp((s-.77)*20)*clamp((.16-t)*30));}
 const most=(a,r,f)=>{const run=(a,n,m,at)=>{const o=new Float32Array(a.length);for(let q=0;q<m;q++)for(let p=0;p<n;p++){let v=a[at(p,q)];for(let k=Math.max(0,p-r);k<=Math.min(n-1,p+r);k++)v=f(v,a[at(k,q)]);o[at(p,q)]=v;}return o;};return run(run(a,LW,LH,(p,q)=>q*LW+p),LH,LW,(p,q)=>p*LW+q);};
 const even=async(a,s)=>Float32Array.from(await sharp(Buffer.from(Uint8Array.from(a,n=>clamp(n,0,255))),{raw:{width:LW,height:LH,channels:1}}).blur(s).toColourspace('b-w').raw().toBuffer());
 for(let i=0;i<LW;i++)for(let j=0;j<LH;j++)if(off[j*LW+i]){let k=j<LH/2?1:-1,q=j;while(off[q*LW+i])q+=k;ink[j*LW+i]=ink[q*LW+i];}
 const paper=await even(most(ink,13,Math.max),9),dark=await even(most(ink,11,Math.min),8),soft5=await even(ink,5),cut=await even(ink.map((n,i)=>{const deep=Math.max(58,paper[i]-dark[i]);return 255*clamp(.5+((n+1.6*(n-soft5[i])-paper[i])/deep+.58)*1.5);}),1.5);
 for(let j=0;j<LH;j++)for(let i=0;i<LW;i++)for(let c=0;c<3;c++)out[(j*W+768+i)*3+c]=off[j*LW+i]||i>250?255:cut[j*LW+i];
 // The writing: it lies tilted in the picture; turned straight about 295,775 it keeps the author's own letters. 340 by 170 of the picture's dots.
 const turn=24*Math.PI/180,L=new Float32Array(W*384);
 for(let j=0;j<384;j++)for(let i=0;i<W;i++){const a=((i+.5)/W-.5)*340,b=((j+.5)/384-.5)*170+8,x=295+a*Math.cos(turn)+b*Math.sin(turn),y=775-a*Math.sin(turn)+b*Math.cos(turn),free=!(x<352&&y<694-(x-248)*.26+(x>300?0:4))&&y<742+(480-x)*.745;L[j*W+i]=free?Math.max(0,at(x,y,0)-26):0;}
 const grey=async(a,s)=>{const m=Buffer.from(Uint8Array.from(a,n=>clamp(n,0,255)));return Float32Array.from(await sharp(m,{raw:{width:W,height:384,channels:1}}).blur(s).toColourspace('b-w').raw().toBuffer());};
 const soft=await grey(L,2.4),mid=await grey(L,9),wide=await grey(await grey(L,14),14),core=soft.map((n,i)=>255*clamp((n-mid[i]*.75-20)/22+.5)),edge=await grey(core,1.6);
 for(let j=0;j<384;j++)for(let i=0;i<W;i++){const k=j*W+i,o=((768+j)*W+i)*3;out[o]=edge[k];out[o+1]=clamp(wide[k]*3.2,0,255);out[o+2]=clamp(L[k]*1.5,0,255);}
 const {size}=await sharp(out,{raw:{width:W,height:H,channels:3}}).webp({quality:84}).toFile('shared/book/room/star.webp');console.log('star.webp',size);
}
// The duck looks along +x and floats with its waterline at 0. Metres.
const duck=p=>{const m=[p[0],p[1],abs(p[2])];let d=egg(p,[-.005,.035,0],[.128,.078,.094]);d=smin(d,cone(p,[-.10,.05,0],[-.165,.135,0],.052,.014),.05);d=smin(d,egg(m,[-.025,.055,.082],[.070,.036,.020]),.018);d=smin(d,ball(p,[.072,.172,0],.066),.035);
 d=smin(d,egg(p,[.147,.160,0],[.036,.0125,.032]),.010);d=smin(d,egg(p,[.140,.148,0],[.026,.009,.024]),.006);return d;};
const none=()=>[];part('duck',()=>solid(duck,[[-.2,-.07,-.13],[.2,.26,.13]],.0115,{kind:0,bones:none}));
const near=slimmer(.0022,()=>[.012,0]);packed('shared/book/room/star.bin',[near,{ix:[],parts:near.parts.map(([n])=>[n,0,0])}],16000,()=>[0]);
