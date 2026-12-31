// The DJ in the real page: his button, one line for each press once he has turned round and then the next, he goes back by himself, the lines end when you leave or sit, and nothing walks through him or his table. Args: [address] [--calm]
// The room is stepped by hand, a sixtieth of a second at a time and every step drawn (the bubble is placed as the picture is drawn), with the real keys: nothing here waits for him to turn or speak.
import assert from 'node:assert/strict';import {openRoom,words,GPU,getUp,step,stepUntil,sitDown,own} from './room-page.mjs';
import {LINES} from '../shared/book/room/dj-lines.js';import {DJ,TABLE,clearDj} from '../shared/book/room/dj-rig.js';
const {calm,url}=words();let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
try{room=await openRoom({url,viewport:{width:1200,height:760},calm,args:GPU,getUp:false});const p=room.page;
 p.setDefaultTimeout(15000);const say=p.locator('.room-say'),jump=p.locator('.room-jump');
 const put=(x,z,yaw=Math.PI)=>p.evaluate(a=>{Object.assign(bookRoom.room.you,{x:a[0],z:a[1],yaw:a[2],pitch:0});},[x,z,yaw]);
 // go: so many seconds of the room. until: step on until this is so in the page, 15 s of the room at most.
 const go=s=>step(p,Math.round(s*60),{draw:true}),until=async(fn,what,arg)=>assert.ok(await stepUntil(p,fn,{draw:true,arg})>=0,what);
 await getUp(p,{hold:true});await p.locator('.room-view').focus();
 await put(1,10);await go(.4);assert.ok(await jump.isHidden(),'no button far from him');assert.ok(await say.isHidden());
 const button=async()=>{await until(()=>!document.querySelector('.room-jump').hidden,'his button shows');await jump.waitFor({state:'visible'});};
 await put(DJ.x-1.06,DJ.z-1.2,2.5);await button();assert.match(await jump.textContent(),/talk/i);
 const shown=async()=>{await until(()=>!document.querySelector('.room-say').hidden,'he speaks');await say.waitFor({state:'visible'});},gone=async()=>{await until(()=>document.querySelector('.room-say').hidden,'he falls silent');await say.waitFor({state:'hidden'});},line=async i=>{await shown();assert.equal(await say.textContent(),LINES[i%LINES.length],'line '+i);};
 // A press: nothing at once, presses while he turns do not count, then one line; it ends by itself and he goes back to his records.
 let n=0;await p.keyboard.press('Space');if(!calm){await step(p,2,{draw:true});assert.ok(await say.isHidden(),'he turns before he speaks');await go(.25);await p.keyboard.press('Space');await step(p,2,{draw:true});assert.ok(await say.isHidden(),'still turning');}
 await line(n);await gone();await go(calm?.1:1.8);assert.ok(await say.isHidden(),'one line for a press');
 // A press while he speaks brings the next line, and round again.
 await p.keyboard.press('Space');await line(++n);for(let i=0;i<LINES.length;i++){if(i%2)await p.keyboard.press('Space');else await jump.click();n++;await until(w=>document.querySelector('.room-say').textContent===w,'the next line, '+n,LINES[n%LINES.length]);await line(n);}
 const speak=async()=>{if(await say.isHidden()){await go(.1);await p.keyboard.press('Space');await shown();}};
 // The bubble stays in the picture, also on a phone and with your back to him.
 // The fixed wait: the room measures the window again 350 ms after it changed size, by a timer of the page's own.
 for(const [w,h] of [[1200,760],[390,780],[780,360]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);for(const yaw of [2.5,1.2,3.6,-.6]){await put(DJ.x-1.06,DJ.z-1.2,yaw);await go(.25);await speak();const r=await say.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,`bubble at ${w}x${h}, yaw ${yaw}: ${JSON.stringify(r)}`);}}
 await p.setViewportSize({width:1200,height:760});await p.waitForTimeout(400);
 await speak();await put(1,10);await go(.4);assert.ok(await say.isHidden(),'gone when you leave');assert.ok(await jump.isHidden());
 // Walking at him and the table from every side, one step at a time: never inside, and always able to walk away again.
 const walk=(n)=>p.evaluate(n=>{const r=bookRoom.room,out=[];for(let i=0;i<n;i++){r.walk(1/60);const {you,otis,cam}=r;out.push([you.x,you.z,otis.x,otis.z,cam.x,cam.y,cam.z]);}return out;},n);
 let stuck=0,least=9,cat=9;
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=Math.min(6.2,DJ.x+.3+Math.sin(a)*2.2),z=DJ.z+Math.cos(a)*2.2;if(x>DJ.x&&Math.abs(z-DJ.z)<1.05)continue;/* that is in the table */await put(x,z,Math.atan2(DJ.x+.15-x,-(DJ.z-z)));await walk(90);await p.keyboard.down('KeyW');const s=await walk(150);await p.keyboard.up('KeyW');
  for(const [X,Z,ox,oz,cx,cy,cz] of s){const u=X-DJ.x,v=Z-DJ.z;least=Math.min(least,Math.hypot(u,v));assert.ok(!(u>TABLE.x0-.1&&v>TABLE.z0-.1&&v<TABLE.z1+.1),`in the table from ${i}: ${u},${v}`);assert.ok(clearDj(cx,cy,cz,.04),`camera in him from ${i}: ${[cx-DJ.x,cy,cz-DJ.z]}`);cat=Math.min(cat,Math.hypot(ox-DJ.x,oz-DJ.z));assert.ok(clearDj(ox,.1,oz,-.05),`Otis in him from ${i}: ${[ox-DJ.x,oz-DJ.z]}`);}
  const e=s.at(-1);await p.keyboard.down('KeyS');const t=(await walk(90)).at(-1);await p.keyboard.up('KeyS');if(Math.hypot(t[0]-e[0],t[1]-e[1])<.5){stuck++;console.log('stuck from',i,e.slice(0,2),t.slice(0,2));}}
 assert.ok(least>.38,'walks through him: '+least);assert.equal(stuck,0,'can walk away again');
 // Sitting down ends it too.
 await put(DJ.x-1.06,DJ.z-1.2,2.5);await button();await go(calm?.1:1.8);await p.keyboard.press('Space');await shown();await sitDown(p);assert.ok(await say.isHidden(),'gone when you sit');assert.ok(await jump.isHidden());
 assert.deepEqual(own(all()),[]);console.log(`DJ: all fine${calm?' (calm)':''}, you came within ${least.toFixed(2)} and Otis within ${cat.toFixed(2)}`);
}catch(e){bad=1;console.log('FAILED',e.message,all());}await room?.close();process.exit(bad);
