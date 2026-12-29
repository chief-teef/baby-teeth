// Unpacks the desk's solids (toys3d.bin) into points ready for the graphics chip, away from the page so nothing waits for it.
// Runs as a helper of its own; room.js calls decode() itself only where helpers are not allowed.
const POINT=36;
export async function decode(packed,each){const raw=new Uint8Array(await new Response(new Response(packed).body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),view=new DataView(raw.buffer),size=view.getUint32(0,true),heads=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size))),base=4+size;
 for(const [n,h] of Object.entries(heads)){let at=base+h.at;const stream=k=>{const out=new Int32Array(k);let last=0;for(let i=0;i<k;i++){last=last+(raw[at+i]|raw[at+k+i]<<8)<<16>>16;out[i]=last;}at+=k*2;return out;};
  const read=(nv,nq,ink)=>{const p=[0,1,2].map(()=>stream(nv)),s=[0,1,2,3].map(()=>stream(nq).map(v=>v&65535)),N=new Float32Array(nv*3),Q=new Uint32Array(nq*4);
   for(let i=0;i<nq;i++){const a=s[0][i],b=s[3][i],c=s[2][i],d=s[1][i];Q[i*4]=a;Q[i*4+1]=b;Q[i*4+2]=c;Q[i*4+3]=d;const ux=p[0][c]-p[0][a],uy=p[1][c]-p[1][a],uz=p[2][c]-p[2][a],vx=p[0][d]-p[0][b],vy=p[1][d]-p[1][b],vz=p[2][d]-p[2][b],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let k=0;k<4;k++){const w=Q[i*4+k]*3;N[w]+=x;N[w+1]+=y;N[w+2]+=z;}}
   for(let i=0;i<nv*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}
   const face=new Uint32Array(nv);for(let i=0;i<nv;i++)face[i]=(Math.round(N[i*3]*127)&255)|(Math.round(N[i*3+1]*127)&255)<<8|(Math.round(N[i*3+2]*127)&255)<<16;
   // Each square's four paints, in the order the shader wants them: by corner 0, 1, 3, 2.
   const paint=new Uint32Array(nq*4),col=h.palette.map(c=>c[0]|c[1]<<8|c[2]<<16);if(ink){[0,2,1,3].forEach((c,k)=>{for(let i=0;i<nq;i++)paint[i*4+k]=col[raw[at+c*nq+i]];});at+=nq*4;}
   const all=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let k=0;k<3;k++)all[i*3+k]=p[k][i]/h.scale;
   const levels=[{pts:all,quads:Q,face,paint,ids:Q}];
   let edge=0;for(let i=0;i<nq*4;i+=4){const a=Q[i]*3,b=Q[i+1]*3;edge+=Math.hypot(all[a]-all[b],all[a+1]-all[b+1],all[a+2]-all[b+2]);}edge/=nq;
   if(ink)for(const wide of [2,4])levels.push(coarser(levels[0],edge*wide));
   const total=levels.reduce((s,l)=>s+l.quads.length,0),data=new ArrayBuffer(total*POINT),f=new Float32Array(data),u=new Uint32Array(data),parts=[];let o=0;
   for(const l of levels){parts.push([o/36,l.quads.length/4]);for(let i=0;i<l.quads.length;i++){const w=l.quads[i]*3,q=i&~3;f[o]=l.pts[w];f[o+1]=l.pts[w+1];f[o+2]=l.pts[w+2];u[o+3]=l.face[l.ids[i]];u[o+4]=l.paint[q];u[o+5]=l.paint[q+1];u[o+6]=l.paint[q+2];u[o+7]=l.paint[q+3];o+=9;}}
   return {data,parts,edge,p};};
  const body=read(h.nv,h.nq,true),glass=h.gq?read(h.gv,h.gq,false):null,rest=h.tilt*Math.PI/180,STEPS=24,poses=[],[,Y,Z]=body.p;
  // How far it reaches at every stage of getting up, so it always rests on the wood, neither sinking nor floating.
  for(let s=0;s<=STEPS;s++){const a=Math.PI/2+(rest-Math.PI/2)*s/STEPS,L=Math.sin(a),K=Math.cos(a),t=.02+.98*s/STEPS;let low=9,near=-9,back=9;for(let i=0;i<h.nv;i++){const y=Y[i]/h.scale,z=Z[i]/h.scale*t,d=y*K+z*L,e=z*K-y*L;if(d<low)low=d;if(e>near)near=e;if(e<back)back=e;}poses.push([low,(near+back)/2,(near-back)/2]);}
  let half=0;for(const x of body.p[0])half=Math.max(half,Math.abs(x)/h.scale);delete body.p;if(glass)delete glass.p;
  each({n,body,glass,rest,flat:h.tilt===90,poses,half,deep:poses[STEPS][2],tall:h.tall,clear:h.glass},[body.data,...glass?[glass.data]:[]]);}}
// The same solid from fewer, larger squares, for when it is too far off to tell: points sharing a cell of this size become one.
// Paint and facing stay apart for the two sides of a thin thing.
function coarser({pts,quads,face,paint},cell){const nv=pts.length/3,cells=new Map(),of=new Uint32Array(nv),sum=[];
 for(let i=0;i<nv;i++){const x=pts[i*3],y=pts[i*3+1],z=pts[i*3+2],k=Math.floor(x/cell+512)+1024*(Math.floor(y/cell+512)+1024*Math.floor(z/cell+512));let c=cells.get(k);if(c===undefined){cells.set(k,c=sum.length/4);sum.push(0,0,0,0);}of[i]=c;c*=4;sum[c]+=x;sum[c+1]+=y;sum[c+2]+=z;sum[c+3]++;}
 const out=new Float32Array(sum.length/4*3);for(let i=0;i<sum.length/4;i++)for(let k=0;k<3;k++)out[i*3+k]=sum[i*4+k]/sum[i*4+3];
 const side=v=>of[v]*8+(face[v]>>7&1)+(face[v]>>14&2)+(face[v]>>21&4),dye=new Float32Array(sum.length/4*8*4),at=[0,1,3,2];
 for(let i=0;i<quads.length;i++){const s=side(quads[i])*4,c=paint[(i&~3)+at[i&3]];dye[s]+=c&255;dye[s+1]+=c>>8&255;dye[s+2]+=c>>16&255;dye[s+3]++;}
 const mean=v=>{const s=side(v)*4,n=dye[s+3]||1;return Math.round(dye[s]/n)|Math.round(dye[s+1]/n)<<8|Math.round(dye[s+2]/n)<<16;},Q=[],ids=[],P=[],seen=new Set();
 for(let i=0;i<quads.length;i+=4){const v=[quads[i],quads[i+1],quads[i+2],quads[i+3]],c=v.map(w=>of[w]),kinds=new Set(c).size;if(kinds<3||c[0]===c[2]||c[1]===c[3])continue;const first=c.indexOf(Math.min(...c)),key=[0,1,2,3].map(k=>c[first+k&3]).join();if(seen.has(key))continue;seen.add(key);Q.push(...c);ids.push(...v);P.push(mean(v[0]),mean(v[1]),mean(v[3]),mean(v[2]));}
 return {pts:out,quads:Q,face,paint:P,ids};}
if(typeof document==='undefined'&&typeof postMessage==='function')onmessage=e=>decode(e.data,(toy,move)=>postMessage(toy,move)).then(()=>postMessage(null),error=>postMessage({error:String(error)}));
