// The hole in the bounce house room, the hill under it and the door back to the desk.
// Args: [address] [--calm]. Without an address it serves dist-blog itself (run npm run build:blog first).
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {serveBuild} from './static-server.mjs';
const args=process.argv.slice(2),calm=args.includes('--calm'),given=args.find(a=>a!=='--calm'),site=given?null:await serveBuild(),url=given||site.url,errors=[];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:640,height:400},reducedMotion:calm?'reduce':'no-preference'});p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.waitForTimeout(700);const seat=p.locator('.room-seat'),jump=p.locator('.room-jump');await seat.focus();await p.waitForFunction(()=>bookRoom.room);await p.evaluate(()=>bookRoom.room.hold(true));await seat.press('Enter');await p.waitForFunction(()=>document.querySelector('[data-book]').style.visibility==='hidden');
 const put=(x,z,deg=90,s=1)=>p.evaluate(([x,z,deg,s])=>{const r=bookRoom.room;Object.assign(r.you,{x,z,yaw:deg*Math.PI/180,pitch:0});for(let i=0;i<s*60;i++)r.walk(1/60);const {x:X,y:Y,z:Z2}=r.you;return {x:X,y:Y,z:Z2,...r.state()};},[x,z,deg,s]),
  walk=(x,z,deg,s)=>p.evaluate(([x,z,deg,s])=>{const r=bookRoom.room,key=t=>dispatchEvent(new KeyboardEvent(t,{code:'KeyW'}));for(let i=0;i<60;i++)r.walk(1/60);Object.assign(r.you,{x,z,yaw:deg*Math.PI/180,pitch:0});key('keydown');let low=9,high=-9;for(let i=0;i<s*60;i++){r.walk(1/60);low=Math.min(low,r.you.y);high=Math.max(high,r.you.y);}key('keyup');return {...r.you,low,high,...r.state()};},[x,z,deg,s]),
  finish=()=>p.evaluate(()=>{const r=bookRoom.room;let n=0,down=9;while(r.state().busy&&n++<900){r.walk(1/60);down=Math.min(down,r.you.y);}return {n,down,...r.you,...r.state(),dark:!document.querySelector('.room-dark').hidden};});
 await put(0,8,0,4);
 // Walking never takes you down, from any side, and the offer is only there at the rim.
 for(const [x,z,d] of [[22,11,90],[27.5,11,270],[25.2,8,180],[25.2,14,0]]){const s=await walk(x,z,d,4);assert.ok(!s.busy&&s.x<34&&s.y>1.5,'walking into the hole does nothing');}
 let s=await put(20,11);assert.equal(s.spot,'');assert.ok(await jump.isHidden(),'no offer far from the hole');await p.keyboard.press('Space');assert.ok(!(await p.evaluate(()=>bookRoom.room.state().busy)),'Space does nothing there');
 s=await put(23.9,11);assert.equal(s.spot,'hole');assert.match(await jump.innerText(),/Press Space to jump in the hole/);
 await p.keyboard.press('Space');s=await finish();assert.ok(s.n>10&&s.x>80&&!s.dark&&!s.seated,JSON.stringify(s));if(!calm)assert.ok(s.down<-1.5,'you really fall');const hill=s.y;
 // Up the steps, then into the door, which holds until it is asked.
 s=await walk(92.5,14.2,64,3.6);assert.ok(s.y>hill+1.2,'the steps climb: '+s.y);assert.ok(s.high-s.low<3);s=await walk(97.6,11,90,3);assert.ok(s.x<100&&!s.busy,'the door stops you');assert.equal(s.spot,'door');assert.match(await jump.innerText(),/Press Space to go back to the desk/);
 s=await put(102,11);assert.equal(s.spot,'','no offer behind it');
 // At random: always on the hill.
 const bad=await p.evaluate(()=>{const r=bookRoom.room,y=r.you,out=[];let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<20000;i++){if(i%50===0)y.yaw=rnd()*6.283;r.walk(i%7?1/60:.1);if(!(y.x>=87.9&&y.x<=108.1&&Math.abs(y.z-11)<=9.1&&y.y>0&&y.y<4.6)||Math.abs(y.x-100.03)<.25&&Math.abs(y.z-11)<.7)out.push([y.x,y.y,y.z]);}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));return out;});assert.deepEqual(bad.slice(0,3),[]);
 await put(98.7,11);await jump.click();s=await finish();assert.ok(Math.abs(s.x)<.1&&Math.abs(s.y-1.65)<.01&&s.near&&!s.dark&&!s.seated,'back at the desk: '+JSON.stringify(s));await p.waitForFunction(()=>!document.querySelector('.room-seat').hidden&&document.querySelector('.room-jump').hidden);
 // The breeze and your bumps: things give, stay within bounds, and stand still under reduced motion.
 {await put(23.9,11);await p.keyboard.press('Space');await finish();const m=await p.evaluate(()=>{const r=bookRoom.room,y=r.you,key=(t,code='KeyW')=>dispatchEvent(new KeyboardEvent(t,{code})),most={door:0,lean:0,nod:0,bells:0,wake:0},look=n=>{for(let i=0;i<n;i++){r.walk(1/60);const b=r.below();for(const k of ['door','lean','nod','bells'])most[k]=Math.max(most[k],Math.abs(b[k]));most.wake=Math.max(most.wake,b.wake[2]);}},say=()=>({...most});
   Object.assign(y,{x:90,z:4});look(1200);const wind=say();Object.assign(y,{x:98,z:10.14,yaw:Math.PI/2});key('keydown');look(200);key('keyup');Object.assign(y,{x:96.7,z:11.7,yaw:Math.PI/2});key('keydown');look(150);key('keyup');const all=say();Object.assign(y,{x:90,z:4});for(let i=0;i<1200;i++)r.walk(1/60);return {wind,all,after:r.below()};});console.log(JSON.stringify(m.all));
  if(calm)assert.ok(Object.values(m.all).every(n=>n===0),'all still');else{assert.ok(m.wind.door>.005&&m.wind.door<.1&&m.wind.lean>.002,'the wind moves the door and the clock: '+JSON.stringify(m.wind));assert.ok(m.all.nod>.02&&m.all.nod<.25&&m.all.lean<.25&&m.all.bells>.02&&m.all.bells<.4,'the clock rocks');assert.ok(m.all.wake>.3,'the grass gets up behind you');assert.ok(Math.abs(m.after.nod)<.01,'and all comes to rest');}}
 // Escape on the hill, and the browser's Back in the middle of a fall, both bring the journal.
 await put(94,8);await p.keyboard.press('Escape');s=await finish();for(let i=0;i<3&&!s.seated;i++)s=await finish();await p.waitForFunction(()=>document.querySelector('.room-view').hidden&&document.querySelector('[data-book]').style.visibility==='');
 await seat.press('Enter');await p.waitForFunction(()=>document.querySelector('[data-book]').style.visibility==='hidden');await put(23.9,11,90,4);await put(23.9,11);await p.keyboard.press('Space');await p.evaluate(()=>{for(let i=0;i<(matchMedia('(prefers-reduced-motion:reduce)').matches?8:90);i++)bookRoom.room.walk(1/60);dispatchEvent(new PopStateEvent('popstate'));});
 assert.ok(await p.evaluate(()=>document.querySelector('.room-dark').hidden&&document.querySelector('.room-view').hidden&&document.querySelector('[data-book]').style.visibility===''&&!bookRoom.room.state().busy),'Back shows the journal at once');
 assert.deepEqual(errors,[]);console.log('under the hole: all fine'+(calm?' (calm)':''));}finally{await browser.close();}
process.exit(0);
