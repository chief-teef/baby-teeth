// The DJ in the real page: his button, one line for each press once he has turned round and then the next, he goes back by himself, the lines end when you leave or sit, and nothing walks through him or his table. Args: [address] [--calm]
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {serveBuild} from './static-server.mjs';
import {LINES} from '../shared/book/room/dj-lines.js';import {DJ,TABLE,clearDj} from '../shared/book/room/dj-rig.js';
const calm=process.argv.includes('--calm'),given=process.argv.slice(2).find(a=>!a.startsWith('--')),site=given?null:await serveBuild(),url=given||site.url,errors=[];
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});let bad=0;
try{const p=await b.newPage({viewport:{width:1200,height:760},reducedMotion:calm?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errors.push(m.text()));
 p.setDefaultTimeout(15000);const say=p.locator('.room-say'),jump=p.locator('.room-jump'),up=async()=>{await p.locator('.room-seat').click();await p.waitForFunction(()=>bookRoom.room&&!bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:40000});};
 const put=(x,z,yaw=Math.PI)=>p.evaluate(a=>{Object.assign(bookRoom.room.you,{x:a[0],z:a[1],yaw:a[2],pitch:0});},[x,z,yaw]);
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await up();await p.locator('.room-view').focus();
 await put(1,10);await p.waitForTimeout(400);assert.ok(await jump.isHidden(),'no button far from him');assert.ok(await say.isHidden());
 await put(DJ.x-1.06,DJ.z-1.2,2.5);await jump.waitFor({state:'visible'});assert.match(await jump.textContent(),/talk/i);
 const shown=()=>say.waitFor({state:'visible'}),gone=()=>say.waitFor({state:'hidden'}),line=async i=>{await shown();assert.equal(await say.textContent(),LINES[i%LINES.length],'line '+i);};
 // A press: nothing at once, presses while he turns do not count, then one line; it ends by itself and he goes back to his records.
 let n=0;await p.keyboard.press('Space');if(!calm){assert.ok(await say.isHidden(),'he turns before he speaks');await p.waitForTimeout(250);await p.keyboard.press('Space');assert.ok(await say.isHidden(),'still turning');}
 await line(n);await gone();await p.waitForTimeout(calm?100:1800);assert.ok(await say.isHidden(),'one line for a press');
 // A press while he speaks brings the next line, and round again.
 await p.keyboard.press('Space');await line(++n);for(let i=0;i<LINES.length;i++){if(i%2)await p.keyboard.press('Space');else await jump.click();n++;await p.waitForFunction(w=>document.querySelector('.room-say').textContent===w,LINES[n%LINES.length]);await line(n);}
 const speak=async()=>{if(await say.isHidden()){await p.waitForTimeout(100);await p.keyboard.press('Space');await shown();}};
 // The bubble stays in the picture, also on a phone and with your back to him.
 for(const [w,h] of [[1200,760],[390,780],[780,360]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(700);for(const yaw of [2.5,1.2,3.6,-.6]){await put(DJ.x-1.06,DJ.z-1.2,yaw);await p.waitForTimeout(250);await speak();const r=await say.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,`bubble at ${w}x${h}, yaw ${yaw}: ${JSON.stringify(r)}`);}}
 await p.setViewportSize({width:1200,height:760});await p.waitForTimeout(500);
 await speak();await put(1,10);await p.waitForTimeout(400);assert.ok(await say.isHidden(),'gone when you leave');assert.ok(await jump.isHidden());
 // Walking at him and the table from every side, one step at a time: never inside, and always able to walk away again.
 await p.evaluate(()=>bookRoom.room.hold(true));
 const walk=(n)=>p.evaluate(n=>{const r=bookRoom.room,out=[];for(let i=0;i<n;i++){r.walk(1/60);const {you,otis,cam}=r;out.push([you.x,you.z,otis.x,otis.z,cam.x,cam.y,cam.z]);}return out;},n);
 let stuck=0,least=9,cat=9;
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=Math.min(6.2,DJ.x+.3+Math.sin(a)*2.2),z=DJ.z+Math.cos(a)*2.2;if(x>DJ.x&&Math.abs(z-DJ.z)<1.05)continue;/* that is in the table */await put(x,z,Math.atan2(DJ.x+.15-x,-(DJ.z-z)));await walk(90);await p.keyboard.down('KeyW');const s=await walk(150);await p.keyboard.up('KeyW');
  for(const [X,Z,ox,oz,cx,cy,cz] of s){const u=X-DJ.x,v=Z-DJ.z;least=Math.min(least,Math.hypot(u,v));assert.ok(!(u>TABLE.x0-.1&&v>TABLE.z0-.1&&v<TABLE.z1+.1),`in the table from ${i}: ${u},${v}`);assert.ok(clearDj(cx,cy,cz,.04),`camera in him from ${i}: ${[cx-DJ.x,cy,cz-DJ.z]}`);cat=Math.min(cat,Math.hypot(ox-DJ.x,oz-DJ.z));assert.ok(clearDj(ox,.1,oz,-.05),`Otis in him from ${i}: ${[ox-DJ.x,oz-DJ.z]}`);}
  const e=s.at(-1);await p.keyboard.down('KeyS');const t=(await walk(90)).at(-1);await p.keyboard.up('KeyS');if(Math.hypot(t[0]-e[0],t[1]-e[1])<.5){stuck++;console.log('stuck from',i,e.slice(0,2),t.slice(0,2));}}
 assert.ok(least>.38,'walks through him: '+least);assert.equal(stuck,0,'can walk away again');
 await p.evaluate(()=>bookRoom.room.hold(false));
 // Sitting down ends it too.
 await put(DJ.x-1.06,DJ.z-1.2,2.5);await jump.waitFor({state:'visible'});await p.waitForTimeout(calm?100:1800);await p.keyboard.press('Space');await shown();await p.keyboard.press('Escape');await p.waitForFunction(()=>bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:15000});assert.ok(await say.isHidden(),'gone when you sit');assert.ok(await jump.isHidden());
 const real=errors.filter(e=>!/cloudflareinsights/.test(e));assert.deepEqual(real,[]);console.log(`DJ: all fine${calm?' (calm)':''}, you came within ${least.toFixed(2)} and Otis within ${cat.toFixed(2)}`);
}catch(e){bad=1;console.log('FAILED',e.message,errors);}await b.close();process.exit(bad);
