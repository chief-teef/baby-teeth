// The fish over the car wash swim closed loops, each its own number of rounds in ROUND seconds: in all that time none may touch another or the building, or come down to where people are.
import test from 'node:test';import assert from 'node:assert/strict';import {FISH,ROUND,swims,model} from '../shared/book/room/car-wash-fish.js';import {HOUSE} from '../shared/book/room/car-wash-way.js';
// A fish as four balls from its head to its tail fin: how far forward and how big, in its own length.
const BALLS=[[.3,.15],[0,.2],[-.3,.15],[-.65,.18]],N=3600,balls=(f,t)=>{const [u,y,v,a,b]=swims(f,t);return BALLS.map(([k,r])=>[u+a*k*f[3],y,v+b*k*f[3],r*f[3]]);};
test('the fish over the car wash keep clear of each other, the building and the ground',()=>{const all=FISH.map(f=>Array.from({length:N},(_,i)=>balls(f,i*ROUND/N)));
 all.forEach((w,i)=>{for(let j=0;j<N;j++){for(const [u,y,v,r] of w[j]){assert.ok(y-r>2.6,`fish ${i} too low`);assert.ok(Math.hypot(Math.max(HOUSE.u-u,0,u-HOUSE.u-HOUSE.deep),Math.max(y-HOUSE.h,0),Math.max(Math.abs(v)-HOUSE.half-.85,0))>r,`fish ${i} in the building`);}
  for(let k=0;k<i;k++){const o=all[k][j];if(Math.hypot(w[j][1][0]-o[1][0],w[j][1][2]-o[1][2])>16)continue;for(const p of w[j])for(const q of o)assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>p[3]+q[3],`fish ${i} and ${k} meet`);}}});});
test('a fish is whole: numbers all, and facings of length one',()=>{const {data,body,fins}=model();assert.equal(data.length,(body+fins)*10);for(let i=0;i<data.length;i+=10)assert.ok(Math.abs(Math.hypot(data[i+3],data[i+4],data[i+5])-1)<1e-6);});
