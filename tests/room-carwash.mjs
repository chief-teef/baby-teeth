// The car wash in the real page: out through its doorway, over the wet ground, through the suds into the bay and all the way back; you, the camera and Otis stay on the ground there is and out of the walls; its bubbles, fish and neon run on the room's clock, which rests in calm mode. Args: [address] [--calm]
import assert from 'node:assert/strict';import sharp from 'sharp';import {openRoom,words,GPU,getUp,step,own} from './room-page.mjs';
import {HALF,DOOR,WASHZ} from '../shared/book/room/shaders.js';import {HOUSE,SIDE,place,outside} from '../shared/book/room/car-wash-way.js';
const {calm,url}=words();let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
try{room=await openRoom({url,viewport:{width:1200,height:760},calm,args:GPU,getUp:false});const p=room.page;
 await getUp(p,{hold:true});await p.locator('.room-view').focus();assert.match(await p.locator('.room-view').getAttribute('aria-label'),/car wash/,'the description names it');
 const near=(a,b,what,by=.06)=>assert.ok(Math.abs(a-b)<by,`${what}: ${a}, expected ${b}`);
 // With the real keys and every step drawn: straight out, into the bay up to its end, and out again. Otis comes along both ways.
 const wait=ms=>step(p,Math.round(ms*.06),{draw:true}),at=()=>p.evaluate(()=>{const {you,otis}=bookRoom.room;return {x:you.x,z:you.z,otis:{x:otis.x,z:otis.z}};}),press=async(k,ms)=>{await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);},put=(x,z,deg)=>p.evaluate(([x,z,d])=>{Object.assign(bookRoom.room.you,{x,z,yaw:d*Math.PI/180,pitch:0});},[x,z,deg]);
 const end=place(HOUSE.u+HOUSE.bay.deep-.5,0).x;await put(-4.5,WASHZ,270);await wait(700);await press('KeyW',21000);let a=await at();near(a.x,end,'from the lawn to the end of the bay');near(a.z,WASHZ,'straight',.1);
 await wait(3000);a=await at();assert.ok(a.otis.x<-HALF-10&&Math.hypot(a.otis.x-a.x,a.otis.z-a.z)<3,'Otis comes along: '+JSON.stringify(a));
 await put(place(3,0).x,WASHZ,90);await wait(600);await press('KeyW',5000);a=await at();assert.ok(a.x>-HALF+1&&Math.abs(a.z-WASHZ)<1,'back in on the lawn: '+[a.x,a.z]);await wait(2500);assert.ok((await at()).otis.x>-HALF,'Otis comes back too');
 // The rest without drawing, one step at a time.
 await p.evaluate(m=>{const {HALF,DOOR,WASHZ,HOUSE,SIDE,IN}=m,r=bookRoom.room,y=r.you,{bay}=HOUSE;r.hold(true);const key=(t,code)=>dispatchEvent(new KeyboardEvent(t,{code}));window.B={bad:[],key,step:n=>{for(let i=0;i<n;i++)r.walk(1/60);}};
  // m: how far from the walls. Out here the sides are open: wide says how far you may go there.
  const inside=(x,z,m,h,wide)=>{const u=-IN-x,w=Math.abs(WASHZ-z);if(x>-HALF+m)return x<HALF-m;if(u<m)return w<DOOR.half-m&&h<DOOR.h-m;if(u<HOUSE.u-m)return w<wide;return w<bay.half-m&&h<bay.h-m&&u<HOUSE.u+bay.deep-m;};
  B.look=()=>{const {otis:o,cam:c}=r,wrong=[];if(!inside(y.x,y.z,.22,0,SIDE+.05))wrong.push('you in a wall');if(o.thin>0&&!inside(o.x,o.z,.03,0,SIDE+1))wrong.push('Otis in a wall');if(!inside(c.x,c.z,.1,c.y,SIDE+1.1)||c.y<.15)wrong.push('camera in a wall');if(![c.x,c.y,c.z,y.x,y.z,o.x,o.z].every(Number.isFinite))wrong.push('not a number');
   if(wrong.length)B.bad.push([wrong.join(', '),...[y.x,y.z,y.yaw,y.pitch,c.x,c.y,c.z,o.x,o.z].map(n=>+n.toFixed(3))]);};
  B.go=(x,z,deg,s)=>{key('keyup','KeyW');Object.assign(y,{x,z,yaw:deg*Math.PI/180,pitch:0});B.step(90);key('keydown','KeyW');for(let i=0;i<s*60;i++){r.walk(1/60);B.look();}key('keyup','KeyW');B.step(30);return [y.x,y.z];};
  B.round=()=>{for(const pitch of [-.9,-.3,0,.5])for(let i=0;i<120;i++){y.yaw+=Math.PI/60;y.pitch=pitch;r.walk(1/60);B.look();}y.pitch=0;};},{HALF,DOOR,WASHZ,HOUSE,SIDE,IN:HALF+DOOR.deep});
 const clean=async what=>{const bad=await p.evaluate(()=>B.bad.splice(0));assert.equal(bad.length,0,`${what}: ${bad.length} times, first ${JSON.stringify(bad.slice(0,3))} (you x z yaw pitch, camera x y z, Otis x z)`);};
 const spot=(u,v)=>{const q=place(u,v);return [q.x,q.z];},deg=([x,z],[X,Z])=>Math.atan2(X-x,-(Z-z))*180/Math.PI;
 for(const eyes of [false,true]){if(eyes)await p.evaluate(()=>{B.key('keydown','KeyV');B.key('keyup','KeyV');B.step(60);});const how=eyes?' (own eyes)':'';
  for(const [what,from,to,s] of [['to the left side',spot(8,0),spot(8,-20),6],['to the right side',spot(8,0),spot(8,20),6],['at the building, left of the bay',spot(10,-4),spot(20,-4),5],['at the building, right of the bay',spot(10,4),spot(20,4),5],['slantwise at the corner of the bay',spot(12,-2),spot(18,-3),4],['at the wall beside the doorway',spot(3,3),spot(-3,3),4],['slantwise out of the doorway',spot(.6,0),spot(3,4),4],['into the far corner',spot(4,6),spot(18,14),8],['the side of the bay',spot(18,0),spot(20,5),3],['the end of the bay',spot(18,1),spot(30,0),5]]){
   const now=await p.evaluate(a=>B.go(...a),[...from,deg(from,to),s]),[u,v]=outside(...now);assert.ok(u<HOUSE.u+HOUSE.bay.deep&&Math.abs(v)<SIDE+.1,what+' it ends: '+[u,v]);await p.evaluate(()=>B.round());await clean(what+how);}}
 // The clock everything here moves by.
 await p.evaluate(a=>B.go(...a),[...spot(4,0),270,.1]);await p.evaluate(()=>B.step(600));const look=async()=>{await step(p,2,{draw:true});return sharp(await p.locator('.room-view').screenshot()).removeAlpha().raw().toBuffer();},one=await look();await step(p,120,{draw:true});const two=await look();let moved=0;for(let i=0;i<one.length;i++)if(Math.abs(one[i]-two[i])>6)moved++;assert.ok(calm?moved===0:moved>2000,(calm?'everything rests in calm mode: ':'things move: ')+moved);
 assert.equal(await p.evaluate(()=>document.querySelector('.room-view').getContext('webgl2').getError()),0,'WebGL error');assert.deepEqual(own(all()),[],'no errors on the page');console.log('ok: the car wash'+(calm?' (calm)':''));
}catch(e){bad=1;console.error('FAILED '+e.message,all().slice(0,3).join(' | '));}finally{await room?.close().catch(()=>{});}
process.exit(bad);
