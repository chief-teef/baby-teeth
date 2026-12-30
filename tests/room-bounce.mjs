// The spiral door of the bounce house, the giant one inside it, and the way out through the top.
// Args: [address] [--calm]. Without an address it serves dist-blog itself (run npm run build:blog first).
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {serveBuild} from './static-server.mjs';
const args=process.argv.slice(2),calm=args.includes('--calm'),given=args.find(a=>a!=='--calm'),site=given?null:await serveBuild(),url=given||site.url,errors=[];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:640,height:400},reducedMotion:calm?'reduce':'no-preference'});p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.waitForTimeout(700);const seat=p.locator('.room-seat'),jump=p.locator('.room-jump');await seat.focus();await p.waitForFunction(()=>bookRoom.room);await p.evaluate(()=>bookRoom.room.hold(true));await seat.press('Enter');await p.waitForFunction(()=>document.querySelector('[data-book]').style.visibility==='hidden');
 const go=(n=60,at=null)=>p.evaluate(([n,at])=>{const r=bookRoom.room;if(at)Object.assign(r.you,at);for(let i=0;i<n;i++)r.walk(1/60);return {...r.you,...r.state(),...r.bounce()};},[n,at]),
  finish=()=>p.evaluate(()=>{const r=bookRoom.room;let n=0;while(r.state().busy&&n++<900)r.walk(1/60);return {n,...r.you,...r.state(),...r.bounce(),dark:!document.querySelector('.room-dark').hidden};});
 await go(240);
 // The offer: in front of the door only, and the hole keeps its own.
 assert.equal((await go(3,{x:22,z:11,yaw:1.57})).spot,'');assert.equal((await go(3,{x:23.9,z:11,yaw:1.57})).spot,'hole');assert.equal((await go(3,{x:26.5,z:11,yaw:-1.57})).spot,'hole');assert.equal((await go(3,{x:26.5,z:11,yaw:1.57})).spot,'portal');assert.equal((await go(3,{x:27.5,z:13.6,yaw:1.57})).spot,'');
 await p.keyboard.down('KeyW');let s=await go(240,{x:27.2,z:11,yaw:1.57});await p.keyboard.up('KeyW');assert.ok(s.x<28.1&&!s.busy,'walking never takes you in');assert.match(await jump.innerText(),/Press Space to jump in the portal/);
 const enter=async()=>{await go(30,{x:27.2,z:11,yaw:1.57,vx:0,vz:0});await p.keyboard.down('Space');assert.equal((await p.evaluate(()=>bookRoom.room.state().busy)),true);const s=await finish();assert.ok(s.x>390,JSON.stringify(s));return s;};
 s=await enter();if(!calm)assert.ok(s.feet>15,'you come in high up');
 // The press that brought you in does not count, and by itself you come to rest.
 await p.keyboard.down('Space');s=await go(1500);assert.ok(s.rest&&!s.busy&&s.feet<1&&s.x>390,'at rest: '+JSON.stringify(s));assert.ok(!(await p.locator('.room-dark').isVisible()),'the sheet is gone');assert.match(await jump.innerText(),/^Space to jump, hold it to go higher and out$/);await p.keyboard.up('Space');
 // One tap is one small jump.
 await p.keyboard.press('Space',{delay:0});await p.evaluate(()=>{const r=bookRoom.room;r.hop(true);r.walk(1/60);r.hop(false);let top=0;for(let i=0;i<600;i++){r.walk(1/60);top=Math.max(top,r.bounce().feet);}window.top_=top;});const tap=await p.evaluate(()=>top_);assert.ok(tap>1.5&&tap<4,'a tap: '+tap);
 // With the real keys. tops: how high each bounce goes from here on.
 const tops=(n,cut=0)=>p.evaluate(([n,cut])=>{const r=bookRoom.room,out=[];let was=r.bounce().feet,rising=false;for(let i=0;i<n&&!r.state().busy;i++){r.walk(1/60);const f=r.bounce().feet;if(f<was&&rising&&!r.bounce().hit&&was>.9)out.push(+was.toFixed(1));rising=f>was;was=f;if(cut&&out.length>=cut)break;}return out;},[n,cut]),calmDown=async()=>{const s=await go(1500);assert.ok(s.rest,'comes to rest');};
 await calmDown();await p.keyboard.press('Space');s=await go(14);assert.ok(!s.rest&&s.feet>0,'a tap answers at once: '+JSON.stringify(s));const one=await tops(600);assert.ok(one.length>=1&&one[0]>1.8&&one[0]<3&&one.every((t,i)=>!i||t<one[i-1]),'one tap, then it settles: '+one);
 // Tapped in the air: the next touch throws you clearly higher than it would have. Over and over it never throws you out.
 await calmDown();await p.keyboard.press('Space');await go(40);await p.keyboard.press('Space');const two=await tops(900);assert.ok(two.some(t=>t>3.4&&t<5),'a tap in the air counts at the next touch: '+two);
 await calmDown();let most=0;for(let i=0;i<160;i++){await p.keyboard.press('Space',{delay:0});const s=await go(9);most=Math.max(most,s.feet);assert.ok(!s.busy,'taps alone never throw you out');}for(let i=0;i<200;i++){await p.keyboard.down('Space');await go(4);await p.keyboard.up('Space');const s=await go(3);most=Math.max(most,s.feet);assert.ok(!s.busy);}console.log('tap',one.join(' '),'| tap in the air',two.join(' '),'| tapping on and on, highest',most.toFixed(1));assert.ok(most>5&&most<10);
 // Held for a while and let go: it settles down by itself.
 await calmDown();await p.keyboard.down('Space');const held=await tops(3000,4);await p.keyboard.up('Space');const after=await tops(3000);console.log('held',held.join(' '),'| let go',after.join(' '));assert.ok(held[3]>20&&held.every((t,i)=>!i||t>held[i-1]+2)&&after.slice(1).every((t,i)=>t<after[i]),'higher and higher, then down');
 // Ducked: tucked in the air, and the next touch keeps you. Control, a tap of it, and C, also with Space still held.
 for(const [k,tap,space] of [['Control'],['Control',true],['c'],['c',false,true]]){await calmDown();await p.keyboard.down('Space');await tops(3000,3);if(!space)await p.keyboard.up('Space');await p.keyboard.down(k);if(tap)await p.keyboard.up(k);let s=await go(20);assert.ok(s.duck===1&&s.feet>2,'tucked in the air '+JSON.stringify(s));const more=await tops(400);s=await go(1);assert.deepEqual(more,[],'no more bounces');assert.ok(s.rest&&s.duck===1&&Math.abs(s.feet)<1,'at rest, crouched');
  await p.keyboard.up('Space');if(!tap)await p.keyboard.up(k);else{await p.keyboard.press('Space');s=await go(30);assert.ok(!s.rest&&s.duck===0,'a jump stands you up');}s=await go(30);assert.equal(s.duck,0);}
 // Ducked for good and Space: it jumps, then tucks, and the next touch keeps you.
 await calmDown();await p.keyboard.down('Control');await go(30);await p.keyboard.press('Space');s=await go(25);assert.ok(!s.rest&&s.feet>.8,'jumps from a crouch');assert.equal((await tops(400)).length<=1,true);assert.ok((await go(1)).rest);await p.keyboard.up('Control');await go(30);
 // At random, on the ground and in the air: never through the floor, a cone or the rim, and never out without holding on.
 const bad=await p.evaluate(()=>{const r=bookRoom.room,y=r.you,out=[];let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,key=t=>dispatchEvent(new KeyboardEvent(t,{code:'KeyW'}));key('keydown');for(let i=0;i<24000&&!r.state().busy;i++){if(i%50===0)y.yaw=rnd()*6.283;if(i%400===0)r.hop(true);if(i%400===120)r.hop(false);r.walk(i%7?1/60:.1);const b=r.bounce();if(!(Math.hypot(y.x-400,y.z-11)<45&&b.feet>-1.6&&b.feet<51)||[y.x,y.y,y.z,r.cam.y].some(Number.isNaN)||r.cam.y<.2)out.push([y.x,b.feet,y.z,r.cam.y]);}key('keyup');r.hop(false);return out;});assert.deepEqual(bad.slice(0,3),[]);
 // The rim lets you slide along it.
 await go(900,{x:400,z:52,yaw:Math.PI/2+.9});await p.keyboard.down('KeyW');await go(120);const a=await go(1),b=await go(60);await p.keyboard.up('KeyW');assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.8,'you slide along the rim');
 // Holding on: each bounce higher, then out, in front of the bounce house.
 const up=await p.evaluate(()=>{const r=bookRoom.room;Object.assign(r.you,{x:402,z:13});for(let i=0;i<1500;i++)r.walk(1/60);r.hop(true);const tops=[];let n=0,was=0,rising=false;while(!r.state().busy&&n++<6000){r.walk(1/60);const f=r.bounce().feet;if(f<was&&rising)tops.push(+was.toFixed(1));rising=f>was;was=f;}r.hop(false);return {n,tops};});
 console.log('seconds to get out',(up.n/60).toFixed(1),'heights',up.tops.join(' '));assert.ok(up.n<2400,'you get out');assert.ok(up.tops.every((t,i)=>!i||t>up.tops[i-1]),'each higher than the last');
 s=await finish();assert.ok(Math.abs(s.x-27.15)<.1&&s.z===11&&Math.abs(s.y-1.65)<.01&&!s.seated&&!s.dark,'back in the room: '+JSON.stringify(s));assert.equal((await go(3)).spot,'portal');
 // The same with only the button, as on a touch screen.
 await jump.click();s=await finish();assert.ok(s.x>390);await go(1500);{const q=await jump.boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();s=await go(30);assert.ok(!s.rest,'the button bounces you');await p.mouse.up();s=await go(900);assert.ok(s.rest,'and lets go');}
 // Sitting down from in there brings the journal back.
 await p.evaluate(()=>bookRoom.room.hold(false));await p.keyboard.press('Escape');await p.waitForFunction(()=>bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:60000});assert.equal(await p.evaluate(()=>document.querySelector('[data-book]').style.visibility),'');
 assert.deepEqual(errors,[]);console.log('room-bounce passed'+(calm?' (calm)':''));}
finally{await browser.close();site?.close?.();}
process.exit(process.exitCode||0);
