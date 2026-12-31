// Cuts the bedroom out of the author's picture: node scripts/room/bed.mjs path/to/bed-room.png
// Writes shared/book/room/bed.webp: four pieces of 512 by 128, one above the other (the picture holds no more detail than that). 0 footboard, 1 headboard, 2 the blue base, 3 a side board from inside.
// Each piece is pulled straight: corners are given as they stand in the picture, top left, top right, bottom right, bottom left.
import sharp from 'sharp';
const P=process.argv[2],OUT=process.argv[3]||'shared/book/room/bed.webp',S=512,T=128;if(!P)throw Error('Which picture?');
const {data,info:{width:W,height:H}}=await sharp(P).removeAlpha().raw().toBuffer({resolveWithObject:true});
// What isn't painted (white floor, black wall) takes the color of the nearest paint, so no edge of it shows on the model. Only what is joined to the outside of the box counts.
function filled([l,t,r,b],bare){const w=r-l,h=b-t,px=new Float32Array(w*h*3),out=new Uint8Array(w*h),todo=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)px[(y*w+x)*3+c]=data[((y+t)*W+x+l)*3+c];
 const is=i=>bare(px[i*3],px[i*3+1],px[i*3+2]),add=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(!out[i]&&is(i)){out[i]=1;todo.push([x,y]);}};
 for(let x=0;x<w;x++){add(x,0);add(x,h-1);}for(let y=0;y<h;y++){add(0,y);add(w-1,y);}while(todo.length){const [x,y]=todo.pop();add(x+1,y);add(x-1,y);add(x,y+1);add(x,y-1);}
 // Two dots in from the edge, where the paint is no longer mixed with what is behind it.
 for(let n=0;n<2;n++){const was=out.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!was[y*w+x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>x+a>=0&&x+a<w&&y+b>=0&&y+b<h&&was[(y+b)*w+x+a]))out[y*w+x]=1;}
 for(let left=true;left;){left=false;const was=out.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!was[i])continue;let n=0,s=[0,0,0];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h||was[Y*w+X])continue;n++;for(let c=0;c<3;c++)s[c]+=px[(Y*w+X)*3+c];}if(n){for(let c=0;c<3;c++)px[i*3+c]=s[c]/n;out[i]=0;}left=true;}}
 return (x,y)=>{x=Math.max(0,Math.min(w-1.001,x-l));y=Math.max(0,Math.min(h-1.001,y-t));const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y;return [0,1,2].map(c=>{const g=(a,b)=>px[((Y+b)*w+X+a)*3+c];return (g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v;});};}
// From a square to four corners, as a camera sees it.
function straight([a,b,c,d]){const dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],k=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/k,h=(dx1*sy-sx*dy1)/k;
 return (u,v)=>{const w=g*u+h*v+1;return [((b[0]-a[0]+g*b[0])*u+(d[0]-a[0]+h*d[0])*v+a[0])/w,((b[1]-a[1]+g*b[1])*u+(d[1]-a[1]+h*d[1])*v+a[1])/w];};}
const never=()=>false,white=(r,g,b)=>Math.min(r,g)>243&&b>243,black=(r,g,b)=>Math.max(r,g,b)<46;
const flat=([l,t,r,b])=>[[l,t],[r,t],[r,b],[l,b]];
const PIECES=[
 {box:[46,764,454,916],bare:white,at:flat([48,766,452,914])},
 {box:[170,606,372,692],bare:black,at:flat([173,609,369,690])},
 {box:[100,684,410,790],bare:never,at:[[186,690],[355,690],[392,770],[146,770]]},
 {box:[60,655,190,790],bare:never,at:[[177,672],[94,767],[113,767],[177,691]]}];
const parts=await Promise.all(PIECES.map(async({box,bare,at},i)=>{const read=filled(box,bare),to=straight(at),px=Buffer.alloc(S*T*3);
 for(let y=0;y<T;y++)for(let x=0;x<S;x++){const [X,Y]=to((x+.5)/S,(y+.5)/T);read(X,Y).forEach((c,k)=>px[(y*S+x)*3+k]=Math.round(c));}
 return {input:await sharp(px,{raw:{width:S,height:T,channels:3}}).png().toBuffer(),left:0,top:i*T};}));
await sharp({create:{width:S,height:T*4,channels:3,background:'#000'}}).composite(parts).webp({quality:86}).toFile(OUT);
