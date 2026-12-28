import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
// The desk camera: far view, reading view, one shared motion; turning a held thing; the long burn.
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const m=sel=>page.locator(sel).evaluate(e=>{const t=new DOMMatrix(getComputedStyle(e).transform);return {s:t.a,x:t.e,y:t.f};}),cam=()=>page.evaluate(()=>bookScene.controller.camera),idle=()=>page.waitForFunction(()=>['closed','open-idle'].includes(bookScene.controller.state)),angle=sel=>page.locator(sel).evaluate(e=>parseFloat(e.style.rotate)||0),mid=async sel=>{const b=await page.locator(sel).boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
try{
 await page.goto('http://127.0.0.1:5175/prototypes/diary.html');await page.waitForFunction(()=>window.bookScene);await page.waitForTimeout(600);
 assert.equal(await cam(),'desk');assert.equal((await m('.desk-plane')).s,1);
 // Book and trinkets must stay locked together in every frame of the move.
 await page.evaluate(()=>{window.frames=[];const f=()=>{const p=document.querySelector('.desk-plane'),w=document.querySelector('.desk-wood'),b=document.querySelector('.book-camera'),t=e=>new DOMMatrix(getComputedStyle(e).transform);frames.push([t(p).a,t(w).a,t(b).a]);if(frames.length<90)requestAnimationFrame(f);};f();});
 await page.mouse.click(700,560-40);await page.waitForTimeout(1600);await idle();
 assert.equal(await cam(),'overview','A tap on the cover opens the book and comes in');
 const frames=await page.evaluate(()=>window.frames),base=frames[0][2];assert.ok(frames.some(f=>f[0]>1.1&&f[0]<1.6),'The move is animated');for(const [p,w,b] of frames)assert.ok(Math.abs(p-w)<.002&&Math.abs(b/base-p)<.01,`locked: ${p} ${w} ${b/base}`);
 const reading=await m('.book-camera');assert.ok(reading.s*1912>1100,'The spread fills the window');
 await page.mouse.click(40,300);await page.waitForTimeout(700);assert.equal(await cam(),'desk','A tap on bare wood goes back to the desk');assert.equal(await page.evaluate(()=>bookScene.controller.state),'open-idle');assert.equal((await m('.desk-plane')).s,1);
 const [bx,by]=await mid('#book-current');await page.mouse.click(bx,by);await page.waitForTimeout(700);assert.equal(await cam(),'overview','A tap on the open book comes in');assert.equal(await page.locator('.book-photo-viewer').evaluate(e=>e.open),false);
 await page.getByRole('button',{name:'Zoom out',exact:true}).click();await page.waitForTimeout(700);assert.equal(await cam(),'desk');
 await page.evaluate(()=>bookScene.close());await idle();await page.waitForTimeout(200);
 // Wheel in over a trinket, slide the view, and return.
 const car=await mid('.desk-hotrod');await page.mouse.move(...car);await page.mouse.wheel(0,-300);await page.waitForTimeout(80);const near=await mid('.desk-hotrod');assert.ok((await m('.desk-plane')).s>1.5&&Math.hypot(near[0]-car[0],near[1]-car[1])<90,'The wheel zooms on the trinket');
 // Picked up while zoomed, a thing stays under the hand.
 await page.mouse.move(...near);await page.mouse.down();await page.mouse.move(near[0]+90,near[1]-60,{steps:10});await page.waitForTimeout(500);const held=await mid('.desk-hotrod');assert.ok(Math.hypot(held[0]-near[0]-90,held[1]-near[1]+60)<6,'Dragging matches the hand while zoomed');await page.mouse.up();
 await page.getByRole('button',{name:'Reset view',exact:true}).click();await page.waitForTimeout(700);assert.equal((await m('.desk-plane')).s,1);
 // Turning: wheel in hand, the handle, and the keys; the pipe stays as it was left.
 const p=await mid('.desk-pipe');await page.mouse.move(p[0]-40,p[1]);await page.mouse.down();await page.mouse.move(p[0]-40,p[1]-100,{steps:12});for(let i=0;i<4;i++)await page.mouse.wheel(0,100);await page.waitForTimeout(900);const turned=await angle('.desk-pipe');assert.ok(Math.abs(turned-40*Math.PI/180)<.06,'Four wheel clicks turn 40 degrees: '+turned);await page.waitForTimeout(120);await page.mouse.up();await page.waitForTimeout(700);assert.ok(Math.abs(await angle('.desk-pipe')-turned)<.03,'It stays as it was set down');
 const k=await mid('.turn-knob'),o=await mid('.desk-pipe');await page.mouse.move(...k);await page.mouse.down();const from=Math.atan2(k[1]-o[1],k[0]-o[0]),r=Math.hypot(k[1]-o[1],k[0]-o[0]);for(let i=1;i<=10;i++)await page.mouse.move(o[0]+r*Math.cos(from-i*.09),o[1]+r*Math.sin(from-i*.09));await page.screenshot({path:'test-results/turn-knob.png'});await page.mouse.up();assert.ok(Math.abs(await angle('.desk-pipe')-(turned-.9))<.03,'The handle turns the pipe with the hand');
 await page.locator('.desk-pipe').focus();const before=await angle('.desk-pipe');await page.keyboard.press(']');assert.ok(Math.abs(await angle('.desk-pipe')-before-Math.PI/12)<.01);
 await page.mouse.click(520,60);assert.ok(await page.locator('.turn-knob').isHidden(),'Touching the desk puts the handle away');
 // The burn lasts, shrinks, and lights at the turned bowl.
 const wait=s=>page.waitForFunction(s=>document.querySelector('#demo').dataset.herbs===s,s,{timeout:26000});
 await page.locator('.herb-buds').focus();await page.keyboard.press('Enter');await wait('buds');await page.locator('.herb-grind').focus();await page.keyboard.press('Enter');await wait('dust');await page.locator('.herb-dust').focus();await page.keyboard.press('Enter');await wait('smoking');const lit=Date.now();
 await page.waitForTimeout(4000);await page.screenshot({path:'test-results/long-burn.png'});await wait('empty');const burn=Date.now()-lit;assert.ok(burn>18500&&burn<23000,'The pipe burns about twenty seconds: '+burn);
 assert.deepEqual(errors,[]);console.log('PASS far desk, tap in/out, locked camera, zoomed dragging, turning by wheel/handle/keys, long burn.');
}finally{await browser.close();}
