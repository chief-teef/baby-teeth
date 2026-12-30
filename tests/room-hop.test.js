// Jumping and ducking without a browser (shared/book/room/hop.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHop,TALL,LONG} from '../shared/book/room/hop.js';
const run=(h,s,hz=60,o)=>{let top=0,air=0;for(let i=0;i<Math.round(s*hz);i++){h.step(1/hz,o);top=Math.max(top,h.high);air+=h.high>0?1/hz:0;}return {top,air};},tap=h=>{h.space(true);h.space(false);};
const near=(a,b,by,what)=>assert.ok(Math.abs(a-b)<=by,`${what}: ${a}, expected ${b}`);
test('a jump is as high and long at every frame rate, and lands exactly',()=>{for(const hz of [10,30,60,144,240]){const h=createHop();tap(h);const {top,air}=run(h,1,hz);near(top,TALL,hz<30?.09:.012,'height at '+hz);near(air,LONG,1/hz+1e-9,'time at '+hz);assert.equal(h.high,0);assert.equal(h.air,0);}});
test('where a jump has you does not depend on the frames',()=>{const at=hz=>{const h=createHop();tap(h);run(h,.4,hz);return h.high;};near(at(20),at(240),1e-9,'after .4 s');});
test('held it does not repeat; a press just before landing does, one too early does not',()=>{let h=createHop();h.space(true);assert.ok(run(h,3).air<.7);h=createHop();tap(h);run(h,LONG-.08);tap(h);assert.ok(run(h,.5).top>TALL*.9);h=createHop();tap(h);run(h,.3);tap(h);run(h,LONG-.3+.03);assert.equal(run(h,1).top,0);});
test('duck: held, tapped, and after a shortcut',()=>{const h=createHop();h.crouch(true);run(h,.5);assert.equal(h.duck,1);h.crouch(false);run(h,.5);assert.equal(h.duck,0);
 h.crouch(true);run(h,.1);h.crouch(false);run(h,2);assert.equal(h.duck,1,'a tap stays');h.crouch(true);run(h,.1);h.crouch(false);run(h,1);assert.equal(h.duck,0,'the next one stands up');
 h.crouch(true);run(h,.1);h.crouch(false,false);run(h,1);assert.equal(h.duck,0,'a shortcut is no tap');});
test('a jump stands you up; a duck key still held has you down again after it',()=>{const h=createHop();h.crouch(true);h.crouch(false);run(h,.5);tap(h);run(h,.3);assert.equal(h.duck,0);assert.ok(h.high>.4);run(h,2);assert.equal(h.duck,0,'the tap is over');
 h.crouch(true);run(h,.5);tap(h);run(h,.3);assert.equal(h.duck,0);assert.ok(h.high>.4);run(h,1);assert.equal(h.duck,1);h.crouch(false);run(h,1);assert.equal(h.duck,0);
 h.crouch(true);tap(h);h.crouch(false);run(h,2);assert.equal(h.duck,0,'let go right after a jump, that is no tap');});
test('losing the window lets go; stop puts you on the floor',()=>{const h=createHop();h.crouch(true);h.space(true);h.lose();run(h,2);assert.equal(h.low,false);assert.equal(h.long,false);assert.equal(h.duck,0);tap(h);run(h,.2);h.stop();assert.equal(h.high,0);run(h,1);assert.equal(h.high,0);});
test('in the bounce house: a press waits for the floor, held counts after a moment, the later of jump and duck wins',()=>{const h=createHop(),pit={pit:true};tap(h);run(h,3,60,pit);assert.ok(h.ask&&!h.long);assert.equal(h.high,0);h.used();h.space(true);run(h,.1,60,pit);assert.ok(!h.long);run(h,.3,60,pit);assert.ok(h.long);
 h.crouch(true);run(h,.4,60,pit);assert.ok(h.low&&!h.long&&!h.ask);h.space(false);tap(h);run(h,.1,60,pit);assert.ok(h.ask&&!h.low);h.used();run(h,.1,60,pit);assert.ok(h.low);});
