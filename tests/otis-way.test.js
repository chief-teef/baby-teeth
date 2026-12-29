import test from 'node:test';import assert from 'node:assert/strict';
import {createWay} from '../shared/book/room/otis-way.js';
const spots=()=>({perch:{x:.95,y:.6,z:4},floor:{x:1.4,z:4},route:[{x:1.75,z:4.9},{x:1.35,z:5.7}]}),make=o=>createWay({spots,...o});
const D=1/60,run=(w,you,t,move=()=>{})=>{for(let i=0;i<t*60;i++){move(i*D);w.step(D,you);}},gap=(w,you)=>Math.hypot(w.state.x-you.x,w.state.z-you.z);
const chair=w=>Math.hypot(w.state.x-1.02,w.state.z-5);
test('Otis gets up with you, goes round the chair to your side, and sits',()=>{const w=make(),you={x:0,z:5.85,yaw:0};w.step(D,you);assert.equal(w.state.mode,'desk');w.up();run(w,you,1);assert.ok(w.state.air>.5);let least=9;run(w,you,8,()=>{least=Math.min(least,chair(w));});assert.ok(least>.5,`chair ${least}`);assert.equal(w.state.mode,'follow');assert.ok(Math.abs(w.state.y)<.01);assert.equal(w.state.sit,1);assert.equal(w.state.speed,0);assert.ok(gap(w,you)<.75&&gap(w,you)>.35,`${gap(w,you)}`);});
test('he keeps at your side walking and running, and never under your feet',()=>{for(const v of [2.5,4.8]){const w=make(),you={x:0,z:5.85,yaw:0};w.up();run(w,you,6);you.yaw=Math.PI;
 let least=9,most=0;run(w,you,6,t=>{if(t<3)you.z+=v*D;else{you.yaw=-Math.PI/2;you.x-=v*D;}if(t>1.5){least=Math.min(least,gap(w,you));most=Math.max(most,gap(w,you));}});
 assert.ok(most<1.7,`${v}: ${most}`);// The turn is a sharp corner at full speed; your own legs take up about .15.
 assert.ok(least>.2,`${v}: ${least}`);run(w,you,3);assert.ok(gap(w,you)<.8);assert.equal(w.state.speed,0);}});
test('where it is narrow he stays off the walls',()=>{const free=x=>Math.abs(x)<.4,w=make({free}),you={x:0,z:8,yaw:0};w.join(you);let far=0;run(w,you,4,()=>{you.z-=2.5*D;far=Math.max(far,Math.abs(w.state.x));});assert.ok(far<.4,`${far}`);assert.ok(gap(w,you)<1.6);});
test('he comes round to where you look',()=>{const w=make(),you={x:0,z:9,yaw:0};w.join(you);run(w,you,3);you.yaw=2.6;let least=9;run(w,you,4,()=>{least=Math.min(least,gap(w,you));});const a=Math.atan2(w.state.x-you.x,you.z-w.state.z)-you.yaw;assert.ok(Math.cos(a)>0,`${a}`);assert.ok(least>.3,`${least}`);assert.equal(w.state.speed,0);});
test('he comes along when the hole or a door takes you away',()=>{const w=make({ground:x=>x>60?3:0,free:x=>x<100.2}),you={x:0,z:5.85,yaw:0};w.up();run(w,you,4);you.x=100;you.z=11;w.step(D,you);assert.ok(gap(w,you)<1);assert.ok(w.state.x<100.2);assert.equal(w.state.y,3);run(w,you,1);assert.equal(w.state.thin,1);});
test('he goes back to the desk when you sit',()=>{const w=make(),you={x:0,z:5.85,yaw:0};w.up();run(w,you,6);w.back();run(w,you,1.5);assert.equal(w.state.mode,'desk');assert.equal(w.state.thin,0);w.up(true);assert.equal(w.state.thin,1);assert.equal(w.state.y,0);});
