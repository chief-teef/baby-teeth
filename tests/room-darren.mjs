// Darren himself in the real page, seated beside him: he greets you once, his bong round comes back again and again without a leap, talking to him halfway through a draw puts the bong on his lap and he then smokes on, each press gives the next line, he finishes his line as you get up and falls silent when you walk off. What stands and lies round him, and your own joint: room-couch.mjs. Args: [address] [--calm]
import assert from 'node:assert/strict';import {openRoom,words,GPU,getUp,step,stepUntil,own} from './room-page.mjs';
import {COUCH} from '../shared/book/room/couch-rig.js';import {DARREN,TABLE,onTable} from '../shared/book/room/darren-rig.js';import {TIMES as T} from '../shared/book/room/darren-pose.js';import {SIT,TALK} from '../shared/book/room/darren-lines.js';
const {calm,url}=words(),W=-Math.PI/2;let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
// The room is stepped by hand; where the bubble is looked at every step is drawn too, and once the room runs by itself.
try{room=await openRoom({url,viewport:{width:1000,height:640},calm,args:GPU,getUp:false});const p=room.page;p.setDefaultTimeout(15000);
 const say=p.locator('.room-say'),state=()=>p.evaluate(()=>bookRoom.room.state()),put=(x,z,yaw=W)=>p.evaluate(a=>{Object.assign(bookRoom.room.you,{x:a[0],z:a[1],yaw:a[2],pitch:0});},[x,z,yaw]);
 // n steps by hand, each with his moment, his bong's place, the lighter's, and his mouth. until: stop as soon as this is so.
 const go=(n,until='()=>false')=>p.evaluate(([n,until])=>{const r=bookRoom.room,d=r.darren,stop=eval(until),out=[];for(let i=0;i<n;i++){r.walk(1/60);const s=d.state();out.push({...s,head:[...s.head],bong:[...d.bong.p],ember:d.bong.ember,fire:d.lighter.on,lighter:[...d.lighter.p],exhale:d.exhale});if(stop(s))break;}return out;},[n,until]);
 const away=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k])),smooth=(s,what)=>{if(calm)return;/* with less motion he changes at once */for(let i=1;i<s.length;i++)for(const [k,most] of [['bong',.06],['lighter',.08],['head',.04]]){const l=away(s[i][k],s[i-1][k]);assert.ok(l<most,`${what}: his ${k} leaps ${l.toFixed(3)} at step ${i}, moment ${s[i].u.toFixed(2)}`);}};
 await getUp(p,{hold:true});await p.locator('.room-view').focus();
 await p.evaluate(()=>bookRoom.room.hold(true));
 // Sitting down: one greeting, by itself, and no second one.
 await put(COUCH.x+1.1,COUCH.z-1.5);await go(60);assert.equal((await state()).spot,'sit');await p.keyboard.press('Space');
 const hello=await go(60*40),said=[...new Set(hello.map(s=>s.words).filter(Boolean))];assert.equal((await state()).sat,'seated');assert.equal(said.length,Math.min(1,SIT.length),'greets once, if he has a greeting: '+said);assert.ok(said.every(w=>SIT.includes(w)));assert.equal(hello.at(-1).words,'');smooth(hello,'greeting');
 if(!calm){
  // Three rounds: the clock goes on and round, he lights it, breathes out, and it stands where it stood before.
  const s=await go(60*80);smooth(s,'smoking');assert.ok(s.at(-1).round-s[0].round>=2,'goes round');
  const turns=s.flatMap((a,i)=>i&&a.round>s[i-1].round?[i]:[]);for(const i of turns)assert.ok(away(s[i].bong,s[turns[0]].bong)<.002,'the bong is back in its place');
  const one=s.slice(turns[0],turns[1]);assert.ok(one.some(a=>a.fire>.8),'lights it');assert.ok(one.some(a=>a.ember>.8),'it glows');assert.ok(one.some(a=>a.exhale>.5),'breathes out');assert.ok(one.some(a=>a.lungs>.8)&&one.at(-1).lungs<.05,'his lungs fill and empty');
  for(const a of s){assert.ok(!onTable(a.bong[0],a.bong[2],0)||a.bong[1]>TABLE.h-.004,'the bong sinks into the table: '+a.bong);}
 }
 // Talking to him at every moment of a round: he answers, then finishes his round.
 let n=-1;for(const u of calm?[0,0]:[1,T.right,T.armed+.3,T.lit+1,T.full+.2,T.lean2,T.down,T.blow+.3,T.long-1]){
  if(!calm)await go(60*60,`s=>Math.abs(s.u-${u})<.03`);const from=(await go(1)).at(-1);await p.keyboard.press('Space');n++;
  const s=await go(60*12,'s=>s.words');assert.equal(s.at(-1).words,TALK[n%TALK.length],`answers at ${u}`);assert.ok(s.length<60*8,`waits ${s.length/60} s at ${u}`);if(!calm)smooth(s,'answering at '+u);
  const r=await go(60*15,'s=>!s.on');assert.ok(!r.at(-1).on,'stops talking');if(!calm){smooth(r,'after '+u);const on=await go(60*30,`s=>s.round>${from.round}&&s.u>2`);assert.ok(on.at(-1).round>from.round,`smokes on after ${u}`);smooth(on,'smoking on after '+u);}}
 // A press while he speaks brings the next line at once, all of them round and round.
 await p.keyboard.press('Space');n++;await go(60*12,'s=>s.words');for(let i=0;i<TALK.length+1;i++){await p.keyboard.press('Space');n++;const s=await go(60*12,`s=>s.words===${JSON.stringify(TALK[n%TALK.length])}`);assert.equal(s.at(-1).words,TALK[n%TALK.length],'line '+n);}
 // The bubble itself: it shows his line and goes away with it. Once with the room running by itself, then stepped by hand again, every step drawn (the bubble is placed as the picture is drawn).
 const running=async w=>{await p.evaluate(()=>bookRoom.room.hold(false));await p.waitForFunction(w=>document.querySelector('.room-say').textContent===w&&!document.querySelector('.room-say').hidden,w);await p.evaluate(()=>bookRoom.room.hold(true));};
 const until=async(fn,what,arg)=>assert.ok(await stepUntil(p,fn,{draw:true,arg})>=0,what),shows=w=>until(w=>document.querySelector('.room-say').textContent===w&&!document.querySelector('.room-say').hidden,'his bubble shows: '+w,w),silent=async()=>{await until(()=>document.querySelector('.room-say').hidden,'his bubble goes');await say.waitFor({state:'hidden'});};
 await p.keyboard.press('Space');n++;await running(TALK[n%TALK.length]);
 // You are still beside him as you get up, so he finishes his line and is silent then; walking off ends it at once.
 await p.evaluate(()=>bookRoom.room.rise());await until(()=>bookRoom.room.state().sat==='','you got up');await silent();
 await put(DARREN.x+1.1,DARREN.z+.6);await until(()=>bookRoom.room.state().spot==='talk','standing by him, you can talk');await step(p,12,{draw:true});await p.keyboard.press('Space');n++;await shows(TALK[n%TALK.length]);await put(1,DARREN.z);await step(p,24,{draw:true});assert.ok(await say.isHidden(),'silent when you walk off');assert.equal(await p.evaluate(()=>bookRoom.room.darren.state().words),'');
 // By the free seat Space sits you down, and T, or its own button, talks to him; T also talks while you sit.
 await put(COUCH.x+1.1,COUCH.z-1.0);await until(()=>bookRoom.room.state().spot==='sit'&&bookRoom.room.state().chat,'by the free seat you can sit or talk');const rise=p.locator('.room-rise'),jump=p.locator('.room-jump');assert.match(await jump.textContent(),/sit/i);assert.match(await rise.textContent(),/talk/i);const [q1,q2]=[await jump.boundingBox(),await rise.boundingBox()];assert.ok(q1.x+q1.width<q2.x||q2.x+q2.width<q1.x,'the two buttons lie apart');
 await p.keyboard.press('KeyT');n++;await shows(TALK[n%TALK.length]);assert.equal((await state()).sat,'','T does not sit you down');await rise.click();n++;await shows(TALK[n%TALK.length]);
 await p.keyboard.press('Space');await until(()=>bookRoom.room.state().sat==='seated','sat down');assert.match(await jump.textContent(),/talk/i);assert.match(await rise.textContent(),/stand/i);await silent();await p.keyboard.press('KeyT');n++;await shows(TALK[n%TALK.length]);
 assert.deepEqual(own(all()),[]);console.log(`Darren: all fine${calm?' (calm)':''}`);
}catch(e){bad=1;console.log('FAILED',e.message.slice(0,600),all().slice(0,3));}await room?.close();process.exit(bad);
