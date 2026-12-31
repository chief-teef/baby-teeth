// The bedroom in the real page: in through its doorway and hallway and out again, the bed stops you from every side, and the camera and Otis stay out of the bed and the walls. Args: [address] [--calm]
import assert from 'node:assert/strict';import {openRoom,words,GPU,getUp,step,own} from './room-page.mjs';
import {HALF,DOOR,BEDZ} from '../shared/book/room/shaders.js';import {BED,WAY,ROOM,BEDBOX} from '../shared/book/room/bed-way.js';
const {calm,url}=words();let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
try{room=await openRoom({url,viewport:{width:1200,height:760},calm,args:GPU,getUp:false});const p=room.page;
 await getUp(p,{hold:true});await p.locator('.room-view').focus();
 assert.match(await p.locator('.room-view').getAttribute('aria-label'),/bedroom with a purple and blue wooden bed/,'the description names it');
 const near=(a,b,what,by=.06)=>assert.ok(Math.abs(a-b)<by,`${what}: ${a}, expected ${b}`),front=BEDBOX.x-BEDBOX.bx,out=BEDBOX.bz,wall=ROOM.half-.35,end=ROOM.x1-.35,M=BED.z-BEDZ;
 // With the real keys and every step drawn: down the hallway to the back wall right of the bed, and out again; Otis comes along both ways.
 const wait=ms=>step(p,Math.round(ms*.06),{draw:true}),at=()=>p.evaluate(()=>{const {you,otis}=bookRoom.room;return {x:you.x,z:you.z,otis:{x:otis.x,z:otis.z}};}),press=async(k,ms)=>{await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);},put=(x,z,deg)=>p.evaluate(([x,z,d])=>{Object.assign(bookRoom.room.you,{x,z,yaw:d*Math.PI/180,pitch:0});},[x,z,deg]);
 await put(4.5,BEDZ+.9,90);await wait(700);await press('KeyW',11500);let a=await at();near(a.x,end,'in from the endless room and up to the back wall');near(a.z,BEDZ+.9,'straight in');
 await wait(1500);a=await at();assert.ok(Math.hypot(a.otis.x-a.x,a.otis.z-a.z)<1.8&&a.otis.x>ROOM.x0,'Otis comes in too: '+JSON.stringify(a.otis));
 await put(ROOM.x0+2,BEDZ,270);await wait(500);await press('KeyW',9500);a=await at();assert.ok(a.x<HALF-1&&Math.abs(a.z-BEDZ)<1,'out again: '+[a.x,a.z]);await wait(1500);assert.ok((await at()).otis.x<HALF,'Otis comes out too');
 // The rest without drawing, one step at a time.
 await p.evaluate(m=>{const {HALF,DOOR,BEDZ,BED,WAY,ROOM}=m,r=bookRoom.room,y=r.you;r.hold(true);const key=(t,code)=>dispatchEvent(new KeyboardEvent(t,{code,shiftKey:false}));window.B={bad:[],step:n=>{for(let i=0;i<n;i++)r.walk(1/60);},key};
  const bed=(x,z)=>{const u=BED.x0-x,v=Math.abs(z-BED.z)-BED.half;return u>0&&v>0?Math.hypot(u,v):Math.max(u,v);};
  const inside=(x,z,m,h=0)=>{const w=Math.abs(z-BEDZ);return Math.abs(x)<HALF-m&&z>m||x>HALF-m-.1&&x<WAY.x0+m+.1&&w<DOOR.half-m&&h<DOOR.h-m||x>WAY.x0+m&&x<WAY.x1+m+.1&&w<WAY.half-m&&h<WAY.h-m||x>ROOM.x0+m&&x<ROOM.x1-m&&w<ROOM.half-m&&h<ROOM.h-m;};
  B.look=()=>{const {otis:o,cam:c}=r,wrong=[];if(!inside(y.x,y.z,.25))wrong.push('you in a wall');if(bed(y.x,y.z)<.2)wrong.push('you in the bed');if(o.thin>0&&!inside(o.x,o.z,.03))wrong.push('Otis in a wall');if(o.thin>0&&bed(o.x,o.z)<.03)wrong.push('Otis in the bed');
   if(!inside(c.x,c.z,.1,c.y)||c.y<.15)wrong.push('camera in a wall');if(bed(c.x,c.z)<.05&&c.y<1.05)wrong.push('camera in the bed');if(![c.x,c.y,c.z,y.x,y.z,o.x,o.z].every(Number.isFinite))wrong.push('not a number');
   if(wrong.length)B.bad.push([wrong.join(', '),...[y.x,y.z,y.yaw,y.pitch,c.x,c.y,c.z,o.x,o.z].map(n=>+n.toFixed(3))]);};
  B.go=(x,z,deg,s)=>{key('keyup','KeyW');Object.assign(y,{x,z,yaw:deg*Math.PI/180,pitch:0});B.step(90);key('keydown','KeyW');for(let i=0;i<s*60;i++){r.walk(1/60);B.look();}key('keyup','KeyW');B.step(30);return [y.x,y.z];};
  B.round=()=>{for(const pitch of [-.9,-.3,0,.5])for(let i=0;i<120;i++){y.yaw+=Math.PI/60;y.pitch=pitch;r.walk(1/60);B.look();}y.pitch=0;};},{HALF,DOOR,BEDZ,BED,WAY,ROOM});
 const clean=async what=>{const bad=await p.evaluate(()=>B.bad.splice(0));assert.equal(bad.length,0,`${what}: ${bad.length} times, first ${JSON.stringify(bad.slice(0,3))} (you x z yaw pitch, camera x y z, Otis x z)`);};
 for(const eyes of [false,true]){if(eyes)await p.evaluate(()=>{B.key('keydown','KeyV');B.key('keyup','KeyV');B.step(60);});const how=eyes?' (own eyes)':'',mid=(BED.x0+BED.x1)/2;
  for(const [what,x,z,deg,s,X,Z] of [['the foot',ROOM.x0+2,M,90,3,front,M],['the right side',mid,2,0,2,mid,M+out],['the left side',mid,-wall,180,2,mid,M-out],['along the left side to the wall',ROOM.x0+2,-wall,90,5,end,-wall],['the right back corner',mid,1.5,135,3,end,wall],['the head, from the right',ROOM.x1-.6,1.5,0,2,ROOM.x1-.6,M+out]]){
   const e=await p.evaluate(a=>B.go(...a),[x,BEDZ+z,deg,s]);near(e[0],X,what+how+', x');near(e[1]-BEDZ,Z,what+how+', z');await p.evaluate(()=>B.round());await clean(what+how);}
  await p.evaluate(a=>B.go(...a),[WAY.x0+3,BEDZ,90,1]);await p.evaluate(()=>B.round());await clean('the hallway'+how);}
 assert.equal(await p.evaluate(()=>document.querySelector('.room-view').getContext('webgl2').getError()),0,'WebGL error');assert.deepEqual(own(all()),[],'no errors on the page');console.log('ok: the bedroom'+(calm?' (calm)':''));
}catch(e){bad=1;console.error('FAILED '+e.message,all().slice(0,3).join(' | '));}finally{await room?.close().catch(()=>{});}
process.exit(bad);
