// The bathtub room in the real page: in through its doorway and hallway and out again, the tub stops you from every side, and the camera and Otis stay out of the tub and the walls. Args: [address] [--calm]
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {serveBuild} from './static-server.mjs';
import {HALF,DOOR,BATHZ} from '../shared/book/room/shaders.js';import {BATH,HALLWAY,TUB,TUBBOX,CATS} from '../shared/book/room/bath-way.js';
const calm=process.argv.includes('--calm'),given=process.argv.slice(2).find(a=>!a.startsWith('--')),site=given?null:await serveBuild(),url=given||site.url,errors=[];
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});let bad=0;
try{const p=await b.newPage({viewport:{width:1200,height:760},reducedMotion:calm?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errors.push(m.text()));
 p.setDefaultTimeout(20000);await p.goto(url);await p.waitForFunction(()=>window.bookRoom);await p.locator('.room-seat').click();await p.waitForFunction(()=>bookRoom.room&&!bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:40000});await p.locator('.room-view').focus();
 const label=await p.locator('.room-view').getAttribute('aria-label');for(const w of [/bathtub/i,/faucet/i,/knobs/i])assert.match(label,w,'the description names it');
 const X0=BATH.x0,front=TUBBOX.x-TUBBOX.bx,near=(a,b,what,by=.06)=>assert.ok(Math.abs(a-b)<by,`${what}: ${a}, expected ${b}`);
 // For real, with the keys and every frame drawn: in through the doorway up to the tub, along both aisles, and out again.
 const put=(x,z,deg,pitch=0)=>p.evaluate(([x,z,d,pitch])=>{Object.assign(bookRoom.room.you,{x,z,yaw:d*Math.PI/180,pitch});},[x,z,deg,pitch]),at=()=>p.evaluate(()=>{const {you,otis,cam}=bookRoom.room;return {x:you.x,z:you.z,otis:{...otis},cam:{...cam}};}),press=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k);};
 await put(4.5,BATHZ,90);await p.waitForTimeout(700);await press('KeyW',10500);let a=await at();near(a.x,front,'in from the endless room and up to the tub');near(a.z,BATHZ,'straight in');
 await p.waitForTimeout(1500);a=await at();assert.ok(Math.hypot(a.otis.x-a.x,a.otis.z-a.z)<1.6&&a.otis.x>BATH.x0,'Otis comes in too: '+JSON.stringify(a.otis));
 for(const [x,z,d] of [[HALF+4,BATHZ,90],[HALF+8,BATHZ+1,270],[X0+6.25,BATHZ+3.6,40],[X0+6.25,BATHZ-3.6,140],[X0+11.25,BATHZ+3.6,300],[X0+1.85,BATHZ,90]]){await put(x,z,d,-.2);await p.waitForTimeout(600);}
 await put(X0+2.75,BATHZ,270);await p.waitForTimeout(500);await press('KeyW',10000);a=await at();assert.ok(a.x<HALF-1&&Math.abs(a.z-BATHZ)<1,'out again: '+[a.x,a.z]);await p.waitForTimeout(1500);assert.ok((await at()).otis.x<HALF,'Otis comes out too');
 // The rest without drawing, one step at a time. In the page: is this place in the walls or in the tub?
 await p.evaluate(m=>{const {HALF,DOOR,BATHZ,BATH,HALLWAY,TUB,TUBBOX,CATS}=m,r=bookRoom.room,y=r.you;r.hold(true);window.B={step:n=>{for(let i=0;i<n;i++)r.walk(1/60);},key:(t,code)=>dispatchEvent(new KeyboardEvent(t,{code,shiftKey:false})),least:{you:9,otis:9,cam:9},seen:new Set(),bad:[],n:0};
  // How far x, z is from the tub's outside, below zero inside it.
  const tub=(x,z)=>{const u=TUB.x0-x,v=Math.abs(z-BATHZ)-TUB.half;return u>0&&v>0?Math.hypot(u,v):Math.max(u,v);};
  // In the endless room, one of its two other doorways, this room's doorway, its hallway or this room, this far from the walls.
  const inside=(x,z,m,h=0)=>{const w=Math.abs(z-BATHZ),X=Math.abs(x);return X<HALF-m&&z>m||X>HALF-m-.1&&X<HALF+DOOR.deep+1&&Math.abs(z-DOOR.z)<DOOR.half-m&&h<DOOR.h-m||x>HALF-m-.1&&x<HALLWAY.x0+m+.1&&w<DOOR.half-m&&h<DOOR.h-m||x>HALLWAY.x0+m&&x<HALLWAY.x1+m+.1&&w<HALLWAY.half-m&&h<HALLWAY.h-m||x>BATH.x0+m&&x<BATH.x1-m&&w<BATH.half-m&&h<BATH.h-m;};
  B.look=what=>{const {otis:o,cam:c}=r,t=tub(c.x,c.z),wrong=[];B.n++;B.seen.add(r.state().view??'');B.least.you=Math.min(B.least.you,tub(y.x,y.z));
   if(o.thin>0&&o.x>HALF){B.least.otis=Math.min(B.least.otis,tub(o.x,o.z));}
   if(!inside(y.x,y.z,.25))wrong.push('you in a wall');if(tub(y.x,y.z)<.2)wrong.push('you in the tub');if(o.thin>0&&!inside(o.x,o.z,.03))wrong.push('Otis in a wall');if(o.thin>0&&tub(o.x,o.z)<.03)wrong.push('Otis in the tub');
   if(!inside(c.x,c.z,.1,c.y)||c.y<.15)wrong.push('camera in a wall');/* the cats swim, so anywhere over the tub it stays above their ears */if(t<.05&&c.y<1.5)wrong.push('camera in the tub');
   for(const k of ['brown','black','grey','orange']){const q=CATS[k];if(Math.hypot(c.x-q.x,c.y-q.y,c.z-q.z)<CATS.wide*.6)wrong.push('camera in the '+k+' cat');}
   if(![c.x,c.y,c.z,y.x,y.z,o.x,o.z].every(Number.isFinite))wrong.push('not a number');
   if(wrong.length)B.bad.push([wrong.join(', '),...[y.x,y.z,y.yaw,y.pitch,c.x,c.y,c.z,o.x,o.z].map(n=>+n.toFixed(3))]);};
  B.go=(x,z,deg,s)=>{B.key('keyup','KeyW');Object.assign(y,{x,z,yaw:deg*Math.PI/180,pitch:0});B.step(90);B.key('keydown','KeyW');for(let i=0;i<s*60;i++){r.walk(1/60);B.look();}B.key('keyup','KeyW');B.step(30);return [y.x,y.z];};
  // Turn right round where you stand, looking up, level and down.
  B.round=()=>{for(const pitch of [-.9,-.3,0,.5])for(let i=0;i<120;i++){y.yaw+=Math.PI/60;y.pitch=pitch;r.walk(1/60);B.look();}y.pitch=0;};},{HALF,DOOR,BATHZ,BATH,HALLWAY,TUB,TUBBOX,CATS});
 const clean=async what=>{const bad=await p.evaluate(()=>B.bad.splice(0));assert.equal(bad.length,0,`${what}: ${bad.length} times, first ${JSON.stringify(bad.slice(0,3))} (you x z yaw pitch, camera x y z, Otis x z)`);};
 const end=BATH.x1-.35,edge=TUBBOX.bz,wall=BATH.half-.35;
 // Against the tub: from the front, from both long sides, and in the corners by the back wall. Behind you and through your own eyes.
 for(const eyes of [false,true]){if(eyes){await p.evaluate(()=>{B.key('keydown','KeyV');B.key('keyup','KeyV');B.step(60);});const d=await p.evaluate(()=>{const {you,cam}=bookRoom.room;return Math.hypot(you.x-cam.x,you.z-cam.z);});assert.ok(d<.5,'V looks through your own eyes: '+d);}
  const how=eyes?' (own eyes)':'';for(const [what,x,z,deg,s,X,Z] of [['front',X0+1.65,0,90,2,front,0],['front, left part',X0+1.65,-2.4,90,2,front,-2.4],['front, right part',X0+1.65,2.4,90,2,front,2.4],['left side',X0+7.25,-4,180,2,X0+7.25,-edge],['right side',X0+7.25,4,0,2,X0+7.25,edge],
   ['left side by the back wall',X0+11.65,-4,180,2,X0+11.65,-edge],['right side by the back wall',X0+11.65,4,0,2,X0+11.65,edge],['left back corner',X0+10.25,-3.6,90,2.5,end,-3.6],['right back corner',X0+10.25,3.6,90,2.5,end,3.6],
   ['into the left back corner of the tub',X0+9.75,-4,135,3,end,-edge],['into the right back corner of the tub',X0+9.75,4,45,3,end,edge],['left room corner',X0+10.25,-3.6,45,3,end,-wall],['right room corner',X0+10.25,3.6,135,3,end,wall]]){
   const e=await p.evaluate(a=>B.go(...a),[x,BATHZ+z,deg,s]);near(e[0],X,what+how+', x');near(e[1]-BATHZ,Z,what+how+', z');await p.evaluate(()=>B.round());await clean(what+how);}
  // Along the hallway, against both its walls and into its corners by the doorway, and out of the room into it past the edges of its mouth.
  const hw=HALLWAY.half-.35,hx=HALLWAY.x0+.35;for(const [what,x,z,deg,s,X,Z] of [['hallway, left wall',HALF+5,0,0,1.5,HALF+5,-hw],['hallway, right wall',HALF+5,0,180,1.5,HALF+5,hw],['hallway, left corner by the doorway',hx+2,-1,315,3,hx,-hw],['hallway, right corner by the doorway',hx+2,1,225,3,hx,hw]]){
   const e=await p.evaluate(a=>B.go(...a),[x,BATHZ+z,deg,s]);near(e[0],X,what+how+', x');near(e[1]-BATHZ,Z,what+how+', z');await p.evaluate(()=>B.round());await clean(what+how);}
  for(const s of [-1,1]){let e=await p.evaluate(a=>B.go(...a),[X0+1.5,BATHZ+s*1.2,270,4]);assert.ok(e[0]<X0-5,'from the room into the hallway'+how+': '+e);await clean('into the hallway'+how);e=await p.evaluate(a=>B.go(...a),[X0+2,BATHZ+s*3.5,270,2]);near(e[0],X0+.35,'beside the hallway'+how);await clean('beside the hallway'+how);}
  // Round the front corners you slide on into the aisles.
  for(const [s,deg] of [[-1,80],[1,100]]){const e=await p.evaluate(a=>B.go(...a),[X0+1.65,BATHZ+s*2.7,deg,8]);assert.ok(e[0]>end-.1,'into the aisle'+how+': '+e);await clean('into the aisle'+how);}
  // Everywhere at random, fast frames and slow ones, now and then running, turning as you go, and back towards the doorway when you stray more than 6 m along the endless room (its other rooms have their own tests). Each stretch ends in another part of the room.
  const w=await p.evaluate(([seed,Z,front,HALF,X0])=>{const r=bookRoom.room,y=r.you,rnd=()=>(seed=seed*16807%2147483647)/2147483647,been={front:0,left:0,right:0,hall:0,out:0};Object.assign(y,{x:X0+1.75,z:Z});B.key('keydown','KeyW');let turn=0;
   for(let i=0;i<12000;i++){if(i%1500===0)Object.assign(y,[{x:X0+1.75,z:Z},{x:X0+8.25,z:Z-3.6},{x:X0+8.25,z:Z+3.6},{x:HALF+6,z:Z}][i/1500%4]);if(i%1500<60){r.walk(1/60);continue;}/* the camera and Otis come after */if(i%45===0){y.yaw=rnd()*6.283;y.pitch=rnd()*1.2-.7;turn=(rnd()-.5)*4;}if(i%400===0)dispatchEvent(new KeyboardEvent(rnd()<.5?'keydown':'keyup',{code:'ShiftLeft',shiftKey:false}));
    const dt=i%7?1/60:.1;y.yaw+=turn*dt;if(y.x<HALF-1&&Math.abs(y.z-Z)>6)y.yaw=Math.atan2(HALF-y.x,y.z-Z);r.walk(dt);B.look();been[y.x<HALF?'out':y.x<X0?'hall':y.x<front+.1?'front':y.z<Z?'left':'right']++;}
   B.key('keyup','ShiftLeft');B.key('keyup','KeyW');return been;},[eyes?77:5,BATHZ,front,HALF,X0]);console.log('random walk'+how,JSON.stringify(w));for(const k of ['front','left','right','hall'])assert.ok(w[k]>300,`the random walk was at ${k}`);await clean('random walk'+how);}
 await p.evaluate(()=>{B.key('keydown','KeyV');B.key('keyup','KeyV');});
 // Out again from beside the tub's far end.
 let e=await p.evaluate(a=>B.go(...a),[X0+11.25,BATHZ+3.6,270,8]);assert.ok(e[0]<BATH.x0+.5,'back along the aisle: '+e);e=await p.evaluate(a=>B.go(...a),[X0+1.25,BATHZ,270,9]);assert.ok(e[0]<HALF-1,'and out: '+e);await clean('the way out');
 const {least,n}=await p.evaluate(()=>({least:B.least,n:B.n}));
 // Sitting down from in here ends at the desk.
 await p.evaluate(()=>bookRoom.room.hold(false));await put(X0+2.25,BATHZ,90);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>document.querySelector('.room-view').getContext('webgl2').getError()),0,'WebGL error');
 await p.keyboard.press('Escape');await p.waitForFunction(()=>bookRoom.room.state().seated&&!bookRoom.room.state().busy,null,{timeout:15000});
 const real=errors.filter(e=>!/cloudflareinsights/.test(e));assert.deepEqual(real,[]);console.log(`bathtub room: all fine${calm?' (calm)':''}, ${n} steps looked at; you came within ${least.you.toFixed(2)} of the tub and Otis within ${least.otis.toFixed(2)}`);
}catch(e){bad=1;console.log('FAILED',e.message,errors.slice(0,5));}await b.close();process.exit(bad);
