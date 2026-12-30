import test from 'node:test';import assert from 'node:assert/strict';
import {boxOf,meet,gate,through,ALL} from '../shared/book/room/openings.js';
const cam=(x,y,z,yaw)=>({eye:[x,y,z],D:[Math.sin(yaw),0,-Math.cos(yaw)],R:[Math.cos(yaw),0,Math.sin(yaw)],U:[0,1,0],tx:1,ty:.6}),door=gate(6.5,11,1.2,2.9);
test('a doorway ahead takes up its own part of the picture',()=>{const b=boxOf(door,cam(0,1.65,11,Math.PI/2));assert.ok(Math.abs(b[2]-1.4/6.5)<1e-9&&Math.abs(b[0]+b[2])<1e-9);assert.ok(b[1]<0&&b[3]>0);});
test('behind you or off to the side there is nothing',()=>{assert.equal(boxOf(door,cam(0,1.65,11,-Math.PI/2)),null);assert.equal(boxOf(door,cam(0,1.65,20,Math.PI)),null);});
test('right beside or inside it, it still covers what it should',()=>{const b=boxOf(door,cam(6.45,1.65,11,Math.PI/2));assert.deepEqual(b,ALL);const half=boxOf(door,cam(6.4,1.65,11,0));assert.ok(half&&half[2]===1);});
// Every point of the opening that is in the picture must be in the box, from anywhere.
test('no point of the opening is ever left out',()=>{let s=1;const r=()=>(s=s*16807%2147483647)/2147483647;let some=0;for(let i=0;i<20000;i++){const c=cam(r()*13-6.5,.3+r()*2,5+r()*12,r()*7),b=boxOf(door,c),p=[6.5,r()*2.9,11+(r()*2-1)*1.2],d=p.map((n,k)=>n-c.eye[k]),dot=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],f=dot(c.D);if(f<.03)continue;const u=dot(c.R)/f/c.tx,v=dot(c.U)/f/c.ty;if(Math.abs(u)>1||Math.abs(v)>1)continue;some++;assert.ok(b&&u>=b[0]&&u<=b[2]&&v>=b[1]&&v<=b[3]);}assert.ok(some>1000);});
test('an opening through an opening is what both share',()=>{assert.deepEqual(meet([-1,-1,.2,1],[0,-.5,1,.5]),[0,-.5,.2,.5]);assert.equal(meet([-1,-1,0,1],[.1,-1,1,1]),null);assert.equal(meet(null,ALL),null);});
// A hair past the doorway, looking back out: the opening is nearer than the cut in boxOf, and once vanished for one picture.
test('with your eyes in the doorway itself it is never lost',()=>{for(const off of [-.05,-.01,-.001,0,.001,.01,.05])for(let yaw=0;yaw<6.3;yaw+=.1)assert.deepEqual(through(6.5,11,1.2,2.7,cam(6.5+off,1.65,11.5,yaw)),ALL);assert.equal(through(6.5,11,1.2,2.7,cam(6.45,1.65,20,Math.PI)),null);});
