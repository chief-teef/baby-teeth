// Otis in the real page: he gets up with you, keeps up while you walk and run, comes through the hole, and is back at the desk when you sit. Args: [address] [--calm]
// The room is stepped by hand, a sixtieth of a second at a time, every step drawn and with the real keys, so nothing here waits for him to walk.
import assert from 'node:assert/strict';import {openRoom,words,GPU,getUp,step,seated,own} from './room-page.mjs';
const {calm,url}=words();let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
try{room=await openRoom({url,viewport:{width:1200,height:760},calm,args:GPU,getUp:false});const p=room.page;
 const go=s=>step(p,Math.round(s*60),{draw:true}),cat=()=>p.evaluate(()=>{const {otis:o,you}=bookRoom.room;return {...o,gap:Math.hypot(o.x-you.x,o.z-you.z)};});
 // Step until you have risen, or have sat down: what he does at each step, and how far along you are.
 const watch=()=>p.evaluate(()=>{const r=bookRoom.room,seen=[];window.roomClock??=performance.now()/1000%1000;for(let i=0;i<900&&r.state().rise<1;i++){r.walk(1/60);r.draw(roomClock+=1/60);seen.push([r.otis.mode,r.otis.rear,r.state().rise]);}return seen;});
 await getUp(p,{stand:false});{const s=await watch(),now=await p.evaluate(()=>bookRoom.room.state());assert.ok(!now.seated&&!now.busy,'you got up');if(!calm)assert.ok(s.some(a=>a[0]==='stand'&&a[1]===1&&a[2]<.3),'stands at the desk as you get up');}
 await go(calm?3.5:4.5);let c=await cat();assert.equal(c.mode,'follow');assert.equal(c.thin,1);assert.ok(c.gap<1.2,`beside you: ${c.gap}`);assert.ok(c.sit>.9,'sits when you stand still');
 await p.locator('.room-view').focus();await p.keyboard.down('KeyS');await go(1.5);c=await cat();assert.ok(c.speed>1,'walks');assert.ok(c.gap<1.8,`walking: ${c.gap}`);await p.keyboard.down('ShiftLeft');await go(1.2);c=await cat();assert.ok(c.gap<2.2,`running: ${c.gap}`);await p.keyboard.up('ShiftLeft');await p.keyboard.up('KeyS');await go(1.5);c=await cat();assert.equal(c.speed,0);
 for(const [x,z] of [[100,11],[-20,11],[-24,18.2],[12,11],[0,5.1]]){await p.evaluate(([x,z])=>{const r=bookRoom.room;Object.assign(r.you,{x,z,y:1.65+(x>60?r.ground(x,z):0)});},[x,z]);await go(.9);c=await cat();assert.ok(c.gap<1.3&&c.thin===1,`at ${x},${z}: ${JSON.stringify(c)}`);}
 await p.locator('.room-seat').click();{const s=await watch();await seated(p);if(!calm){const there=s.find(a=>a[0]==='there');assert.ok(s.some(a=>a[0]==='home')&&there&&there[2]<.9,'runs back and has his paw on the desk before you sit: '+there);}}assert.equal((await cat()).mode,'desk');assert.ok(await p.locator('.desk-paw').isVisible(),'his paw is back');await getUp(p,{hold:true});await go(4);assert.equal((await cat()).mode,'follow');
 assert.deepEqual(own(all()),[]);console.log(`Otis: all fine${calm?' (calm)':''}`);
}catch(e){bad=1;console.log('FAILED',e.message,all());}await room?.close();process.exit(bad);
