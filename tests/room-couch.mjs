// The torn couch in the real page: nothing walks or looks through it, you sit down on either hollow facing the DJ and get up again, Otis waits and comes along. Args: [address] [--calm]
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {serveBuild} from './static-server.mjs';
import {COUCH,clearCouch} from '../shared/book/room/couch-rig.js';import {SPOTS} from '../shared/book/room/couch-sit.js';
const calm=process.argv.includes('--calm'),given=process.argv.slice(2).find(a=>!a.startsWith('--')),site=given?null:await serveBuild(),url=given||site.url,errors=[],W=-Math.PI/2;
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});let bad=0;
try{const p=await b.newPage({viewport:{width:1200,height:760},reducedMotion:calm?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errors.push(m.text()));
 p.setDefaultTimeout(15000);const jump=p.locator('.room-jump'),state=()=>p.evaluate(()=>bookRoom.room.state());
 const put=(x,z,yaw=W)=>p.evaluate(a=>{Object.assign(bookRoom.room.you,{x:a[0],z:a[1],yaw:a[2],pitch:0});},[x,z,yaw]);
 // Steps by hand; each says where you, Otis, the camera and the person's feet are.
 const walk=n=>p.evaluate(n=>{const r=bookRoom.room,out=[];for(let i=0;i<n;i++){r.walk(1/60);const {you,otis,cam}=r;out.push([you.x,you.z,otis.x,otis.z,cam.x,cam.y,cam.z]);}return out;},n);
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.locator('.room-seat').click();await p.waitForFunction(()=>bookRoom.room&&!bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:40000});await p.locator('.room-view').focus();
 // From every side it can be reached from, one step at a time: never inside, and always able to walk away again.
 await p.evaluate(()=>bookRoom.room.hold(true));let stuck=0,cat=9;
 const look=(s,who)=>{for(const [X,Z,ox,oz,cx,cy,cz] of s){assert.ok(clearCouch(X,.1,Z,.1),`in the couch ${who}: ${X},${Z}`);assert.ok(clearCouch(cx,cy,cz,.03),`camera in it ${who}: ${[cx,cy,cz]}`);assert.ok(clearCouch(ox,.1,oz,0),`Otis in it ${who}: ${[ox,oz]}`);cat=Math.min(cat,Math.max(ox-COUCH.x-COUCH.deep,Math.abs(oz-COUCH.z)-COUCH.wide));}};
 for(let i=0;i<=16;i++){const a=i/16*Math.PI,x=Math.max(-6.1,COUCH.x+Math.sin(a)*2.4),z=COUCH.z+Math.cos(a)*2.8;await put(x,z,Math.atan2(COUCH.x-x,-(COUCH.z-z)));await walk(90);await p.keyboard.down('KeyW');const s=await walk(150);await p.keyboard.up('KeyW');look(s,'from '+i);
  const e=s.at(-1);await p.keyboard.down('KeyS');const t=await walk(90);await p.keyboard.up('KeyS');look(t,'back from '+i);if(Math.hypot(t.at(-1)[0]-e[0],t.at(-1)[1]-e[1])<.5){stuck++;console.log('stuck from',i);}}
 assert.equal(stuck,0,'can walk away again');
 // Along its front, with Otis at your side, and round the view beside it.
 for(const s of [1,-1]){await put(COUCH.x+.95,COUCH.z+s*2.4,s>0?0:Math.PI);await walk(60);await p.keyboard.down('KeyW');look(await walk(200),'along '+s);await p.keyboard.up('KeyW');}
 for(let i=0;i<12;i++){await put(COUCH.x+.8,COUCH.z+(i%2?.5:-.5),i*Math.PI/6);look(await walk(60),'turning '+i);}
 // Not offered from beside the arms or far off.
 for(const [x,z] of [[COUCH.x,COUCH.z+1.5],[COUCH.x,COUCH.z-1.5],[COUCH.x+2.4,COUCH.z]]){await put(x,z);await walk(5);assert.notEqual((await state()).spot,'sit',`offered at ${x},${z}`);}
 // Sitting down, on both hollows and from odd angles, and up again.
 for(const [i,x,z,yaw,key] of [[0,-4.7,SPOTS[0].z,W,'Space'],[1,-4.7,SPOTS[1].z,W,'KeyS'],[1,-5.2,COUCH.z-1.1,0,'KeyW'],[0,-5.15,COUCH.z+.9,Math.PI/2,'Space']]){await put(x,z,yaw);await walk(60);assert.equal((await state()).spot,'sit');await p.keyboard.press('Space');
  const s=await walk(240),now=await state(),at=await p.evaluate(()=>({yaw:bookRoom.room.person().yaw,feet:bookRoom.room.person().feet,table:bookRoom.room.table()}));assert.equal(now.sat,'seated');assert.equal(now.spot,'stand');assert.equal(at.table.seat,i);
  for(let k=1;k<s.length;k++)if(!calm)assert.ok(Math.hypot(s[k][0]-s[k-1][0],s[k][1]-s[k-1][1])<.06,'no leaps on the way down');
  assert.ok(Math.abs(Math.sin(at.yaw)-1)<.03,'faces the DJ: '+at.yaw);for(const f of at.feet||[]){assert.ok(f.x>COUCH.x+COUCH.deep,'feet in front: '+f.x);}
  for(const [, ,ox,oz,cx,cy,cz] of s){assert.ok(clearCouch(ox,.1,oz,0),`Otis in it: ${ox},${oz}`);assert.ok(clearCouch(cx,cy,cz,.02),`camera in it: ${[cx,cy,cz]}`);}
  // Looking all round from the seat keeps the camera out of couch and wall.
  for(let k=0;k<12;k++){await p.evaluate(y=>{bookRoom.room.you.yaw=y;},k*Math.PI/6);const [,,,,cx,cy,cz]=(await walk(40)).at(-1);assert.ok(cx>-6.5&&clearCouch(cx,cy,cz,.02),`camera from the seat, ${k}: ${[cx,cy,cz]}`);}
  if(key==='Space')await p.keyboard.press('Space');else{await p.keyboard.down(key);await walk(3);await p.keyboard.up(key);}const u=await walk(240),e=u.at(-1);assert.equal((await state()).sat,'');assert.ok(clearCouch(e[0],.1,e[1],.1),'stands clear of it');look([e],'after standing up');assert.ok(Math.hypot(e[2]-e[0],e[3]-e[1])<1.6,'Otis is back: '+e);}
 // Through their own eyes the view turns to the DJ with them.
 await put(-4.7,COUCH.z);await walk(30);await p.evaluate(()=>bookRoom.room.look());await walk(40);await p.keyboard.press('Space');await walk(240);assert.ok(Math.abs(await p.evaluate(()=>Math.sin(bookRoom.room.you.yaw))-1)<.03,'eyes on the DJ');await p.keyboard.press('Space');await walk(240);await p.evaluate(()=>bookRoom.room.look());
 await p.evaluate(()=>bookRoom.room.hold(false));
 // Back to the desk straight from the couch.
 await put(-4.7,COUCH.z);await jump.waitFor({state:'visible'});assert.match(await jump.textContent(),/sit/i);await jump.click();await p.waitForFunction(()=>bookRoom.room.state().sat==='seated');await p.evaluate(()=>bookRoom.room.sitDown());await p.waitForFunction(()=>bookRoom.room.state().seated&&!bookRoom.room.state().busy);assert.equal((await state()).sat,'');
 const real=errors.filter(e=>!/cloudflareinsights/.test(e));assert.deepEqual(real,[]);console.log(`Couch: all fine${calm?' (calm)':''}, Otis within ${cat.toFixed(2)}`);
}catch(e){bad=1;console.log('FAILED',e.message.slice(0,700),errors);}await b.close();process.exit(bad);
