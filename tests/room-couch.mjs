// The torn couch with Darren and his table in the real page: nothing walks or looks through any of it, you sit down beside him and he greets you, Space talks, a walking key gets you up, you smoke along, Otis waits and comes along. Args: [address] [--calm]
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {serveBuild} from './static-server.mjs';
import {COUCH,clearCouch} from '../shared/book/room/couch-rig.js';import {SPOTS} from '../shared/book/room/couch-sit.js';import {DARREN,TABLE,JOINT,JOINTREST,FEET,onTable,clearDarren} from '../shared/book/room/darren-rig.js';import {SIT,TALK} from '../shared/book/room/darren-lines.js';
const calm=process.argv.includes('--calm'),given=process.argv.slice(2).find(a=>!a.startsWith('--')),site=given?null:await serveBuild(),url=given||site.url,errors=[],W=-Math.PI/2;
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});let bad=0;
try{const p=await b.newPage({viewport:{width:1200,height:760},reducedMotion:calm?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errors.push(m.text()));
 p.setDefaultTimeout(15000);const jump=p.locator('.room-jump'),rise=p.locator('.room-rise'),say=p.locator('.room-say'),state=()=>p.evaluate(()=>bookRoom.room.state());
 const put=(x,z,yaw=W)=>p.evaluate(a=>{Object.assign(bookRoom.room.you,{x:a[0],z:a[1],yaw:a[2],pitch:0});},[x,z,yaw]);
 // Steps by hand; each says where you, Otis, the camera and the person's feet are.
 const walk=n=>p.evaluate(n=>{const r=bookRoom.room,out=[];for(let i=0;i<n;i++){r.walk(1/60);const {you,otis,cam}=r;out.push([you.x,you.z,otis.x,otis.z,cam.x,cam.y,cam.z]);}return out;},n);
 await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.locator('.room-seat').click();await p.waitForFunction(()=>bookRoom.room&&!bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:40000});await p.locator('.room-view').focus();
 // From every side it can be reached from, one step at a time: never inside, and always able to walk away again.
 await p.evaluate(()=>bookRoom.room.hold(true));let stuck=0,cat=9;
 const look=(s,who)=>{for(const [X,Z,ox,oz,cx,cy,cz] of s){assert.ok(clearCouch(X,.1,Z,.1),`in the couch ${who}: ${X},${Z}`);assert.ok(clearCouch(cx,cy,cz,.03),`camera in it ${who}: ${[cx,cy,cz]}`);assert.ok(clearCouch(ox,.1,oz,0),`Otis in it ${who}: ${[ox,oz]}`);assert.ok(!onTable(X,Z,FEET-.01),`in the table ${who}: ${X},${Z}`);assert.ok(clearDarren(cx,cy,cz,.03),`camera in Darren or the table ${who}: ${[cx,cy,cz]}`);assert.ok(clearDarren(ox,.1,oz,.02),`Otis in Darren or the table ${who}: ${[ox,oz]}`);cat=Math.min(cat,Math.max(ox-COUCH.x-COUCH.deep,Math.abs(oz-COUCH.z)-COUCH.wide));}};
 for(let i=0;i<=16;i++){const a=i/16*Math.PI,x=Math.max(-6.1,COUCH.x+Math.sin(a)*2.4),z=COUCH.z+Math.cos(a)*2.8;await put(x,z,Math.atan2(COUCH.x-x,-(COUCH.z-z)));await walk(90);await p.keyboard.down('KeyW');const s=await walk(150);await p.keyboard.up('KeyW');look(s,'from '+i);
  const e=s.at(-1);await p.keyboard.down('KeyS');const t=await walk(90);await p.keyboard.up('KeyS');look(t,'back from '+i);if(Math.hypot(t.at(-1)[0]-e[0],t.at(-1)[1]-e[1])<.5){stuck++;console.log('stuck from',i);}}
 assert.equal(stuck,0,'can walk away again');
 // Straight at the flower from all round, also slantwise, so you slide along its petals: never in it, never shaking where two of them meet, and always able to walk away again.
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=Math.max(-5.1,TABLE.x+Math.cos(a)*1.9),z=TABLE.z+Math.sin(a)*1.9;if(x<COUCH.x+.8||onTable(x,z,FEET))continue;for(const off of [-.35,0,.35]){await put(x,z,Math.atan2(TABLE.x-x,-(TABLE.z-z))+off);await walk(30);await p.keyboard.down('KeyW');const s=await walk(110);await p.keyboard.up('KeyW');look(s,'table '+i+' '+off);
  const end=s.slice(-20),wide=Math.max(...end.map(e=>e[0]))-Math.min(...end.map(e=>e[0])),back=end.slice(2).filter((e,k)=>(e[0]-end[k+1][0])*(end[k+1][0]-end[k][0])+(e[1]-end[k+1][1])*(end[k+1][1]-end[k][1])<-1e-6).length;assert.ok(back<3||wide<.004,`shakes at the table ${i} ${off}: ${back}, ${wide}`);
  const e=s.at(-1);await p.keyboard.down('KeyS');const t=await walk(60);await p.keyboard.up('KeyS');if(Math.hypot(t.at(-1)[0]-e[0],t.at(-1)[1]-e[1])<.4){stuck++;console.log('stuck at the table',i,off,e.slice(0,2));}}}
 assert.equal(stuck,0,'can walk away from the table');
 // Beside its free end, all round the view.
 for(let i=0;i<12;i++){await put(COUCH.x+(i%2?.85:1.3),COUCH.z-1.1,i*Math.PI/6);look(await walk(60),'turning '+i);}
 // Not offered from beside the arms or far off.
 for(const [x,z] of [[COUCH.x,COUCH.z+1.8],[COUCH.x,COUCH.z-1.8],[COUCH.x+2.6,COUCH.z],[COUCH.x+1.2,COUCH.z+1.2]]){await put(x,z);await walk(5);assert.notEqual((await state()).spot,'sit',`offered at ${x},${z}`);}
 // Where the seat isn't offered but he is near, Space talks to him.
 await put(COUCH.x+1.2,COUCH.z+1.2);await walk(5);assert.equal((await state()).spot,'talk','talks from his own side');
 // Sitting down beside him, from all sides, and up again.
 for(const [i,x,z,yaw,key] of [[1,COUCH.x+2.12,COUCH.z-.6,W,'KeyD'],[1,COUCH.x+1.27,COUCH.z-1.4,W,'KeyS'],[1,COUCH.x+.77,COUCH.z-1.8,Math.PI,'KeyW'],[1,COUCH.x+.87,COUCH.z-.55,Math.PI/2,'KeyA']]){await put(x,z,yaw);await walk(60);assert.equal((await state()).spot,'sit');await p.keyboard.press('Space');
  const s=await walk(280),now=await state(),at=await p.evaluate(()=>({yaw:bookRoom.room.person().yaw,feet:bookRoom.room.person().feet,table:bookRoom.room.table()}));assert.equal(now.sat,'seated');assert.equal(now.spot,'talk');assert.equal(at.table.seat,i);
  for(let k=1;k<s.length;k++)if(!calm)assert.ok(Math.hypot(s[k][0]-s[k-1][0],s[k][1]-s[k-1][1])<.06,'no leaps on the way down');
  assert.ok(Math.abs(Math.sin(at.yaw)-1)<.03,'faces the DJ: '+at.yaw);for(const f of at.feet||[]){assert.ok(f.x>COUCH.x+COUCH.deep,'feet in front: '+f.x);assert.ok(!onTable(f.x,f.z,.08),'feet clear of the table');}
  for(const [X,Z] of s)assert.ok(!onTable(X,Z,.18),`walks through the table to the seat: ${X},${Z}`);for(const k of [1,2])assert.ok(s.every(a=>clearDarren(a[k*2-2],k===1?.7:.1,a[k*2-1],0)),'through Darren');
  for(const [, ,ox,oz,cx,cy,cz] of s){assert.ok(clearCouch(ox,.1,oz,0),`Otis in it: ${ox},${oz}`);assert.ok(clearCouch(cx,cy,cz,.02),`camera in it: ${[cx,cy,cz]}`);assert.ok(clearDarren(cx,cy,cz,.02),`camera in Darren: ${[cx,cy,cz]}`);}
  // Looking all round from the seat keeps the camera out of couch and wall.
  for(let k=0;k<12;k++){await p.evaluate(y=>{bookRoom.room.you.yaw=y;},k*Math.PI/6);const [,,,,cx,cy,cz]=(await walk(40)).at(-1);assert.ok(cx>-6.5&&clearCouch(cx,cy,cz,.02)&&clearDarren(cx,cy,cz,.02),`camera from the seat, ${k}: ${[cx,cy,cz]}`);}
  await p.keyboard.down(key);await walk(3);await p.keyboard.up(key);const u=await walk(420),e=u.at(-1);assert.equal((await state()).sat,'');for(const [X,Z] of u)assert.ok(!onTable(X,Z,.18),`walks through the table on the way out: ${X},${Z}`);assert.ok(clearCouch(e[0],.1,e[1],.1),'stands clear of it');look([e],'after standing up');assert.ok(Math.hypot(e[2]-e[0],e[3]-e[1])<1.6,'Otis is back: '+e);}
 // Through their own eyes the view turns to Darren with them, and he shows.
 await put(COUCH.x+1.27,COUCH.z-1.4);await walk(30);await p.evaluate(()=>bookRoom.room.look());await walk(40);await p.keyboard.press('Space');await walk(240);{const y=await p.evaluate(()=>bookRoom.room.you.yaw);assert.ok(-Math.cos(y)>.95,'eyes between Darren and Bung Bung: '+y);}
 // Smoking along: not at once, the joint in the hand all the way, at the lips when it glows, and back where it lay.
 {const s=await p.evaluate(()=>{const r=bookRoom.room,out=[];for(let i=0;i<60*45;i++){r.walk(1/60);const {joint:j,mouth,exhale}=r.smoking;out.push([j.p[0],j.p[1],j.p[2],j.ember,Math.hypot(j.p[0]-mouth[0],j.p[1]-mouth[1],j.p[2]-mouth[2]),exhale,r.person().smoke.held?1:0,j.m[1],j.m[4],j.m[7]]);}return out;}),took=s.findIndex(a=>a[6]);
  if(calm)assert.ok(s.every(a=>a[0]===JOINTREST.p[0]&&!a[5]),'with less motion it lies still');
  else{assert.ok(took>60,'not at once: '+took);for(let i=1;i<s.length;i++)assert.ok(Math.hypot(...[0,1,2].map(k=>s[i][k]-s[i-1][k]))<.03,`the joint leaps at ${i}: ${Math.hypot(...[0,1,2].map(k=>s[i][k]-s[i-1][k]))}`);
   const lit=s.filter(a=>a[3]>.95&&a[6]);assert.ok(lit.length>20&&lit.slice(0,60).every(a=>a[4]<.004),'glows at the lips');assert.ok(s.some(a=>a[5]>.9),'breathes out');
   for(const a of s)for(const h of [0,JOINT.long]){const [x,y,z]=[0,1,2].map(k=>a[k]+a[7+k]*h);assert.ok(y>TABLE.h-.002||!onTable(x,z),'joint through the table');}
   assert.ok(s.some((a,i)=>i>took&&!a[6]),'laid back');}}
 // Up in the middle of it: it goes back first.
 if(!calm){await p.evaluate(()=>{const r=bookRoom.room;for(let i=0;i<60*40&&!(r.smoking.joint.ember>.9&&r.person().smoke.held);i++)r.walk(1/60);});await p.evaluate(()=>bookRoom.room.rise());const s=await p.evaluate(()=>{const r=bookRoom.room,out=[];for(let i=0;i<420;i++){r.walk(1/60);out.push([...r.smoking.joint.p]);}return out;});for(let i=1;i<s.length;i++)assert.ok(Math.hypot(...s[i].map((n,k)=>n-s[i-1][k]))<.045,'the joint leaps as you get up: '+i);assert.deepEqual(s.at(-1).map(n=>+n.toFixed(4)),JOINTREST.p.map(n=>+n.toFixed(4)));assert.equal((await state()).sat,'');}
 else{await p.evaluate(()=>bookRoom.room.rise());await walk(30);}
 await p.evaluate(()=>bookRoom.room.look());
 await p.evaluate(()=>bookRoom.room.hold(false));
 // Back to the desk straight from the couch.
 await put(COUCH.x+1.27,COUCH.z-1.4);await jump.waitFor({state:'visible'});assert.match(await jump.textContent(),/sit/i);await jump.click();await p.waitForFunction(()=>bookRoom.room.state().sat==='seated');
 // He greets you once; then Space, or the button, is for talking, and getting up has its own.
 if(SIT.length)await p.waitForFunction(w=>w.includes(document.querySelector('.room-say').textContent),SIT);assert.match(await jump.textContent(),/talk/i);assert.match(await rise.textContent(),/stand/i);await say.waitFor({state:'hidden'});await p.waitForTimeout(500);assert.ok(await say.isHidden(),'greets once');
 for(const [w,h] of [[1200,760],[390,780],[780,360]]){await p.setViewportSize({width:w,height:h});for(const eyes of [0,1]){await p.evaluate(e=>{const r=bookRoom.room;if(!!r.state().eyes!==!!e)r.look();},eyes);await p.waitForTimeout(600);if(await say.isHidden()){if(eyes)await p.keyboard.press('Space');else await jump.click();}await p.waitForFunction(w=>w.includes(document.querySelector('.room-say').textContent),TALK,{timeout:20000});
  const r=await say.boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,`bubble at ${w}x${h}: ${JSON.stringify(r)}`);const a=await jump.boundingBox(),c=await rise.boundingBox();assert.ok(a.x+a.width<=c.x||c.x+c.width<=a.x||a.y+a.height<=c.y||c.y+c.height<=a.y,'buttons apart');assert.ok(r.y+r.height<=Math.min(a.y,c.y),'bubble over the buttons');}}
 await p.setViewportSize({width:1200,height:760});await p.evaluate(()=>{const r=bookRoom.room;if(r.state().eyes)r.look();});
 await rise.click();await p.waitForFunction(()=>bookRoom.room.state().sat==='',null,{timeout:9000});assert.ok(await rise.isHidden());await p.waitForFunction(()=>bookRoom.room.state().spot==='sit');await p.waitForTimeout(150);await p.keyboard.press('Space');await p.waitForFunction(()=>bookRoom.room.state().sat==='seated');await p.evaluate(()=>bookRoom.room.sitDown());await p.waitForFunction(()=>bookRoom.room.state().seated&&!bookRoom.room.state().busy);assert.equal((await state()).sat,'');
 const real=errors.filter(e=>!/cloudflareinsights/.test(e));assert.deepEqual(real,[]);console.log(`Couch: all fine${calm?' (calm)':''}, Otis within ${cat.toFixed(2)}`);
}catch(e){bad=1;console.log('FAILED',e.message.slice(0,700),errors);}await b.close();process.exit(bad);
