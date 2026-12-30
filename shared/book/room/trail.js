// The path you leave in the grass, and a narrower one for Otis: blades are pushed aside where you walk and get up again over a few seconds.
// It is a small map of the ground around you (which way the blades are pushed, and how far) that repeats every WIDE meters, so it can follow you
// anywhere. The blades read it once each with TRAIL, so its cost doesn't grow with how far you walk. Texture unit 19.
export const WIDE=12;
const UNIT=19,N=96,CELL=WIDE/N,LAST=8;
export const TRAIL=`uniform sampler2D trailS;vec2 trail(vec2 p){return textureLod(trailS,p/${WIDE}.,0.).rg;}`;
const ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
export function createTrail({gl}){const X=new Float32Array(N*N),Z=new Float32Array(N*N),life=new Float32Array(N*N),out=new Float32Array(N*N*2),was=new Map();let alive=true;
 gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG16F,N,N);
 for(const [k,n] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,n);
 const send=()=>{gl.activeTexture(gl.TEXTURE0+UNIT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RG,gl.FLOAT,out);},at=(i,j)=>((j%N+N)%N)*N+(i%N+N)%N;
 function clear(){was.clear();if(!alive)return;alive=false;life.fill(0);out.fill(0);send();}
 // One stretch of the path, from where they were a moment ago to where they are: aside from the middle of it, and a little along with them.
 // It ends at the feet: pressed down all around them, it looked like a puddle that came along.
 function press(name,{x,z,wide,much}){const p=was.get(name);was.set(name,{x,z});if(!p||much<=0)return;const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l<1e-4||l>1)return;const fx=dx/l,fz=dz/l;alive=true;
  for(let j=Math.floor((Math.min(z,p.z)-wide)/CELL);j<=Math.ceil((Math.max(z,p.z)+wide)/CELL);j++)for(let i=Math.floor((Math.min(x,p.x)-wide)/CELL);i<=Math.ceil((Math.max(x,p.x)+wide)/CELL);i++){
   const cx=(i+.5)*CELL,cz=(j+.5)*CELL,k=Math.max(0,Math.min(l,(cx-p.x)*fx+(cz-p.z)*fz)),sx=cx-p.x-fx*k,sz=cz-p.z-fz*k,ahead=(cx-x)*fx+(cz-z)*fz,s=much*(1-ease(wide*.3,wide,Math.hypot(sx,sz)))*(1-ease(-.1,.2,ahead)),o=at(i,j);if(s<.01||s<Math.hypot(X[o],Z[o])*ease(0,1,life[o])*.98)continue;
   const vx=sx/wide*2.4+fx*.5,vz=sz/wide*2.4+fz*.5,v=Math.hypot(vx,vz)||1;X[o]=vx/v*s;Z[o]=vz/v*s;life[o]=1;}}
 // who: everyone who walks, by name. With animation paused or reduced motion nothing is left behind.
 return {clear,step(dt,still,mid,who){if(still){clear();return;}for(const n in who)press(n,who[n]);if(!alive)return;alive=false;
  const mi=Math.floor(mid.x/CELL)-N/2,mj=Math.floor(mid.z/CELL)-N/2;
  // The far edge of the map fades, since beyond it the same cells stand for the ground on the other side.
  for(let j=0;j<N;j++){const far=1-ease(WIDE*.26,WIDE*.48,Math.abs((mj+j+.5)*CELL-mid.z));for(let i=0;i<N;i++){const o=at(mi+i,mj+j);let k=0;if(life[o]>0){life[o]-=dt/LAST;const e=far*(1-ease(WIDE*.26,WIDE*.48,Math.abs((mi+i+.5)*CELL-mid.x)));if(e<=0||life[o]<=0)life[o]=0;else{k=e*ease(0,1,life[o]);alive=true;}}out[o*2]=X[o]*k;out[o*2+1]=Z[o]*k;}}send();}};}
