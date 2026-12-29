// The doorway, the hall and the bounce house room: where you can walk, what stops you, and the way back to the desk.
// Args: [address]. Without an address it serves dist-blog itself (run npm run build:blog first).
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {serveBuild} from './static-server.mjs';
const site=process.argv[2]?null:await serveBuild(),url=process.argv[2]||site.url,errors=[];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:640,height:400}});p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.waitForTimeout(700);const seat=p.locator('.room-seat');await seat.focus();await p.waitForFunction(()=>bookRoom.room);await p.evaluate(()=>bookRoom.room.hold(true));await seat.press('Enter');await p.waitForFunction(()=>document.querySelector('[data-book]').style.visibility==='hidden');
 const r=await p.evaluate(()=>{const r=bookRoom.room,y=r.you,out={},step=n=>{for(let i=0;i<n;i++)r.walk(1/60);},key=(t,code)=>dispatchEvent(new KeyboardEvent(t,{code,shiftKey:false}));step(200);
  // walk(x,z,degrees,seconds): put you there facing that way, hold W, say where you end.
  const walk=(x,z,deg,s)=>{key('keyup','KeyW');step(60);Object.assign(y,{x,z,yaw:deg*Math.PI/180,pitch:0});key('keydown','KeyW');step(s*60);key('keyup','KeyW');return [y.x,y.z];};
  out.wall=walk(3,14,90,4);out.door=walk(3,11,90,3);out.jamb=walk(3,11.8,90,4);out.pit=walk(12,11,90,8);out.round=walk(23,11.5,90,3);out.castle=walk(27.6,11.5,90,2);out.behind=walk(26.5,14.4,90,6);out.back=walk(26.5,14.4,270,20);out.corner=walk(30,14,135,5);
  // Everywhere at random, fast frames and slow ones: never inside a wall, the hole or the bounce house.
  let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;Object.assign(y,{x:9,z:11});key('keydown','KeyW');out.bad=[];let deepest=0;for(let i=0;i<40000;i++){if(i%40===0)y.yaw=rnd()*6.283;r.walk(i%7?1/60:.1);const {x,z}=y,dz=Math.abs(z-11),ok=x<=5.81?z>=.79:x<7.05?dz<=.91:x<19.1?dz<=1.36:x<=33.41&&dz<=3.66,pit=Math.hypot((x-25.2)/.85,(z-11)/1.25)<1.1,house=Math.abs(x-30.4)<2.35&&dz<2.85;deepest=Math.max(deepest,x);if(!ok||pit||house||!Number.isFinite(x+z))out.bad.push([x,z]);}key('keyup','KeyW');out.deepest=deepest;
  // The bounce house: quiet from afar, breathing up close, dented and swinging when you walk into it, and at rest again.
  const c=()=>r.castle();Object.assign(y,{x:12,z:11});step(900);out.quiet=c();Object.assign(y,{x:27.2,z:11.2,yaw:Math.PI/2});step(120);out.close=c();key('keydown','KeyW');out.most={dip:0,lean:0,squash:0};for(let i=0;i<120;i++){r.walk(1/60);const m=c();out.most.dip=Math.max(out.most.dip,m.dip);out.most.lean=Math.max(out.most.lean,Math.abs(m.lean[0]));out.most.squash=Math.max(out.most.squash,Math.abs(m.squash));}key('keyup','KeyW');Object.assign(y,{x:12,z:11});step(900);out.rest=c();
  // The floor: firm in the hall, a gentle give in the room, never more than a hand's depth, even running.
  out.hall=c().floor;Object.assign(y,{x:21,z:8,yaw:Math.PI/2});step(180);out.stand=c().floor;let lo=9,hi=-9;dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',shiftKey:true}));dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',shiftKey:true}));for(let i=0;i<150;i++){r.walk(1/60);if(i>15){lo=Math.min(lo,c().floor);hi=Math.max(hi,c().floor);}}key('keyup','KeyW');out.steps=[lo,hi];
  Object.assign(y,{x:32.9,z:11,yaw:1});step(60);key('keydown','Escape');return out;});
 console.log(JSON.stringify({...r,bad:r.bad.slice(0,3)}));const near=(a,b,what,by=.06)=>assert.ok(Math.abs(a-b)<by,`${what}: ${a}, expected ${b}`);
 near(r.wall[0],5.8,'the wall stops you');assert.ok(r.door[0]>7,'the doorway lets you through');near(r.jamb[0],r.jamb[0],'');assert.ok(r.jamb[0]>7,'its side does not catch you');near(r.pit[0],24.15,'the hole stops you head on');assert.ok(r.round[0]>25,'you slide around the hole');near(r.castle[0],28,'the bounce house stops you');assert.ok(r.behind[0]>33,'there is a way behind it');assert.ok(r.back[0]<19.5,'and back to the hall wall');near(r.corner[0],33.4,'corner');near(r.corner[1],14.65,'corner');
 for(const m of [r.quiet,r.rest])assert.ok(m.near<.01&&Math.abs(m.dip)<.01&&Math.abs(m.squash)<.001&&Math.abs(m.lean[0])<.002,'still when you are away');assert.ok(r.close.near>.5,'it moves when you come close');assert.ok(r.most.dip>.9&&r.most.lean>.01&&r.most.squash>.01&&r.most.lean<.12&&r.most.squash<.12,'it gives when you walk into it');
 assert.ok(Math.abs(r.hall)<.001&&Math.abs(r.stand-.05)<.005&&r.steps[1]-r.steps[0]>.02&&r.steps[1]<.16&&r.steps[0]>-.05,'the floor gives gently');
 assert.equal(r.bad.length,0,'never inside anything');assert.ok(r.deepest>28,'the random walk reached the room');
 // Sitting down from the far room starts at the doorway and ends at the journal.
 const s=await p.evaluate(()=>{const r=bookRoom.room,x=r.you.x,busy=r.state().busy;for(let i=0;i<300;i++)r.walk(.01);return {x,busy,seated:r.state().seated};});assert.ok(s.busy&&s.seated&&s.x<5.4,JSON.stringify(s));await p.waitForFunction(()=>!bookRoom.room.state().busy&&document.querySelector('.room-view').hidden&&document.querySelector('[data-book]').style.visibility==='');
 assert.deepEqual(errors,[]);console.log('castle room: all fine');}finally{await browser.close();await site?.close?.();site?.server?.close?.();}
process.exit(0);
