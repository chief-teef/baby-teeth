// The torn couch as it really lies, read back from couch.bin: how high its cloth is under a point, and how far its back comes forward. For modelling what sits on it (bung.mjs).
// Metres from the couch's middle: x along it (to the right as you look at it), y up, z towards you.
import {gunzipSync} from 'node:zlib';import {readFileSync} from 'node:fs';
const raw=gunzipSync(readFileSync(new URL('../../shared/book/room/couch.bin',import.meta.url))),n=raw.readUInt32LE(0),t=raw.readUInt32LE(4),part=[raw.readUInt32LE(8),raw.readUInt32LE(12)];let o=32;
const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+raw[o+i]+(raw[o+m+i]<<8)&65535;o+=m*2;return a;},c=[];for(let i=0;i<12;i++)c.push(row(n));for(let i=0;i<2;i++)row(n);const ix=row(t),s=(x,b=16)=>x<<32-b>>32-b;
const P=i=>[s(c[0][i])/8000,s(c[1][i])/8000,s(c[2][i])/8000],TRI=[];
for(let i=part[0];i<part[0]+part[1];i+=3){const k=[ix[i],ix[i+1],ix[i+2]];if(k.some(j=>c[3][j]===6))continue;/* past a tear there is no cloth */if(k.every(j=>c[3][j]<=2&&s(c[7][j],8)<0))continue;TRI.push(k.map(P));}
// The furthest point along axis `up` on the line through (a, b) on the other two, between lo and hi.
function top(up,a,b,lo,hi){const [u,v]=[0,1,2].filter(i=>i!==up);let best=-9;for(const [A,B,C] of TRI){const d=(B[u]-A[u])*(C[v]-A[v])-(C[u]-A[u])*(B[v]-A[v]);if(abs(d)<1e-12)continue;const k=((a-A[u])*(C[v]-A[v])-(C[u]-A[u])*(b-A[v]))/d,l=((B[u]-A[u])*(b-A[v])-(a-A[u])*(B[v]-A[v]))/d;if(k<0||l<0||k+l>1)continue;const h=A[up]+(B[up]-A[up])*k+(C[up]-A[up])*l;if(h>best&&h>=lo&&h<=hi)best=h;}return best;}
const {abs}=Math;export const seat=(x,z)=>top(1,x,z,.2,.62),back=(x,y)=>top(2,x,y,-.5,.05);
