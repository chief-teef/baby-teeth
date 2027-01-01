// The star pool room in the real page: in through its doorway and hallway and out again, into the pool over its tube; you, the camera and Otis stay out of the walls, the bottle and the candles, Otis stays dry, the ducks stay in the pool and drift away from you, the water ripples; in calm mode all of it rests. Args: [address] [--calm]
import assert from 'node:assert/strict';import {openRoom,words,GPU,getUp,step,own} from './room-page.mjs';
import {HALF,DOOR,POOLZ} from '../shared/book/room/shaders.js';import {WAY,ROOM,POOL,BOTTLE,CANDLES,place} from '../shared/book/room/star-way.js';
const {calm,url}=words();let bad=0,room=null;const all=()=>room?[...room.errors,...room.warnings]:[];
try{room=await openRoom({url,viewport:{width:1200,height:760},calm,args:GPU,getUp:false});const p=room.page;
 await getUp(p,{hold:true});await p.locator('.room-view').focus();
 assert.match(await p.locator('.room-view').getAttribute('aria-label'),/two (yellow )?rubber ducks/,'the description names them');
 const near=(a,b,what,by=.06)=>assert.ok(Math.abs(a-b)<by,`${what}: ${a}, expected ${b}`),end=ROOM.x1+.35,side=ROOM.half-.35;
 // With the real keys and every step drawn: down the hallway, over the tube, through the water, out over the far side and up to the back wall; then out again. Otis comes along both ways, round the pool.
 const wait=ms=>step(p,Math.round(ms*.06),{draw:true}),at=()=>p.evaluate(()=>{const {you,otis}=bookRoom.room;return {x:you.x,y:you.y,z:you.z,otis:{x:otis.x,z:otis.z}};}),press=async(k,ms)=>{await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);},put=(x,z,deg)=>p.evaluate(([x,z,d])=>{Object.assign(bookRoom.room.you,{x,z,yaw:d*Math.PI/180,pitch:0});},[x,z,deg]);
 await put(-4.5,POOLZ,270);await wait(700);await press('KeyW',12500);let a=await at();near(a.x,end,'in from the endless room, through the pool and up to the back wall');near(a.z,POOLZ,'straight in',.1);
 await wait(2500);a=await at();assert.ok(Math.hypot(a.otis.x-a.x,a.otis.z-a.z)<2.2&&a.otis.x<ROOM.x0,'Otis comes in too: '+JSON.stringify(a));
 await put(ROOM.x0-1.2,POOLZ,90);await wait(500);await press('KeyW',9500);a=await at();assert.ok(a.x>-HALF+1&&Math.abs(a.z-POOLZ)<1,'out again: '+[a.x,a.z]);await wait(1500);assert.ok((await at()).otis.x>-HALF,'Otis comes out too');
 // The rest without drawing, one step at a time.
 await p.evaluate(async m=>{const {HALF,DOOR,POOLZ,WAY,ROOM,POOL,BOTTLE,CANDLES}=m,r=bookRoom.room,y=r.you,pool=r.starpool;r.hold(true);const key=(t,code)=>dispatchEvent(new KeyboardEvent(t,{code,shiftKey:false}));window.B={bad:[],pool,step:n=>{for(let i=0;i<n;i++)r.walk(1/60);},key};
  // How far a place is outside the middle line of the tube, straight across it (as rim() in star-way.js, but looked for along the line itself).
  const line=Array.from({length:720},(_,i)=>{const a=i*Math.PI/360,l=POOL.mid+POOL.wave*Math.cos(5*a);return [POOL.x-l*Math.cos(a),POOL.z-l*Math.sin(a)];});
  B.rim=(x,z)=>{const p=POOL.x-x,q=POOL.z-z,out=Math.hypot(p,q)>POOL.mid+POOL.wave*Math.cos(5*Math.atan2(q,p));return Math.min(...line.map(([a,b])=>Math.hypot(a-x,b-z)))*(out?1:-1);};
  const bottle=(x,z)=>Math.hypot(x-BOTTLE.x,z-BOTTLE.z)-BOTTLE.r,candle=(x,z)=>Math.min(...CANDLES.map(c=>Math.hypot(x-c.x,z-c.z)-c.r));
  const inside=(x,z,m,h=0)=>{const w=Math.abs(z-POOLZ),X=-x;return X<HALF-m&&X>-HALF+m&&z>m||X>HALF-m-.1&&X<-WAY.x0+m+.1&&w<DOOR.half-m&&h<DOOR.h-m||X>-WAY.x0+m&&X<-WAY.x1+m+.1&&w<WAY.half-m&&h<WAY.h-m||X>-ROOM.x0+m&&X<-ROOM.x1-m&&w<ROOM.half-m&&h<ROOM.h-m;};
  B.look=()=>{const {otis:o,cam:c}=r,wrong=[];if(!inside(y.x,y.z,.25))wrong.push('you in a wall');if(bottle(y.x,y.z)<.1)wrong.push('you in the bottle');if(candle(y.x,y.z)<.1)wrong.push('you in a candle');
   if(o.thin>0){if(!inside(o.x,o.z,.03))wrong.push('Otis in a wall');if(bottle(o.x,o.z)<.02)wrong.push('Otis in the bottle');if(candle(o.x,o.z)<.02)wrong.push('Otis in a candle');if(o.x<ROOM.x0&&B.rim(o.x,o.z)<POOL.tube)wrong.push('Otis in the pool');}
   if(!inside(c.x,c.z,.1,c.y)||c.y<.15)wrong.push('camera in a wall');if(c.y<BOTTLE.h&&bottle(c.x,c.z)<.05)wrong.push('camera in the bottle');if(c.y<CANDLES[0].h+.3&&candle(c.x,c.z)<.05)wrong.push('camera in a candle');
   for(const k of pool.ducks)if(B.rim(k.x,k.z)>-POOL.tube-.08)wrong.push('a duck in the tube');const [e,f]=pool.ducks;if(Math.hypot(e.x-f.x,e.z-f.z)<.2)wrong.push('the ducks in each other');
   if(![c.x,c.y,c.z,y.x,y.z,o.x,o.z,...pool.ducks.flatMap(k=>[k.x,k.z,k.yaw])].every(Number.isFinite))wrong.push('not a number');
   if(wrong.length)B.bad.push([wrong.join(', '),...[y.x,y.z,y.yaw,y.pitch,c.x,c.y,c.z,o.x,o.z,...pool.ducks.flatMap(k=>[k.x,k.z])].map(n=>+n.toFixed(3))]);};
  B.go=(x,z,deg,s)=>{key('keyup','KeyW');Object.assign(y,{x,z,yaw:deg*Math.PI/180,pitch:0});B.step(90);key('keydown','KeyW');for(let i=0;i<s*60;i++){r.walk(1/60);B.look();}key('keyup','KeyW');B.step(30);return [y.x,y.z];};
  B.round=()=>{for(const pitch of [-.9,-.3,0,.5])for(let i=0;i<120;i++){y.yaw+=Math.PI/60;y.pitch=pitch;r.walk(1/60);B.look();}y.pitch=0;};},{HALF,DOOR,POOLZ,WAY,ROOM,POOL,BOTTLE,CANDLES});
 const clean=async what=>{const bad=await p.evaluate(()=>B.bad.splice(0));assert.equal(bad.length,0,`${what}: ${bad.length} times, first ${JSON.stringify(bad.slice(0,3))} (you x z yaw pitch, camera x y z, Otis x z, ducks x z x z)`);};
 // The ground: level carpet, up over the tube, and down to the pool's thin bottom.
 const high=(x,z)=>p.evaluate(([x,z])=>{Object.assign(bookRoom.room.you,{x,z,yaw:0,pitch:0});B.step(60);return bookRoom.room.you.y;},[x,z]),carpet=await high(ROOM.x0-1,POOLZ),tube=await high(POOL.x+POOL.mid+POOL.wave*Math.cos(5*Math.PI),POOLZ),middle=await high(POOL.x,POOLZ);
 near(tube-carpet,.2,'over the tube',.03);near(middle-carpet,POOL.bottom,'in the pool',.02);
 // The ducks: they drift off when you wade up to one, by themselves they sway, and ripples start where you walk. In calm mode ducks, water and the clock of the static and the flames rest.
 const seen=await p.evaluate(P=>{const r=bookRoom.room,y=r.you,s=B.pool,copy=()=>s.ducks.map(k=>[k.x,k.z,k.yaw]);Object.assign(y,{x:P.x+4,z:P.z,yaw:0,pitch:0});B.step(60*8);const tick=s.tick,was=copy();let sway=0;for(let i=0;i<60*12;i++){r.walk(1/60);B.look();s.ducks.forEach((k,j)=>{sway=Math.max(sway,Math.hypot(k.x-was[j][0],k.z-was[j][1]));});}
  const d=s.ducks[0],from=[d.x,d.z],on={x:d.x+.12,z:d.z+.05};Object.assign(y,on);let away=0;for(let i=0;i<60*3;i++){r.walk(1/60);B.look();away=Math.max(away,Math.hypot(d.x-from[0],d.z-from[1]));}const far=Math.hypot(d.x-y.x,d.z-y.z);
  B.go(P.x+.6,P.z,270,1.2);const wet=s.drops.filter(k=>s.tick-k[2]<4&&k[3]>0),stray=wet.filter(k=>B.rim(k[0],k[1])>0).length;return {ticks:s.tick-tick,sway,away,far,wet:wet.length,stray,moved:Math.max(...copy().flatMap((k,j)=>k.map((n,i)=>Math.abs(n-was[j][i]))))};},POOL);
 if(calm)assert.deepEqual(seen,{...seen,ticks:0,sway:0,away:0,wet:0,moved:0},'still in calm mode');
 else{assert.ok(seen.ticks>17,'the clock runs');assert.ok(seen.sway>.02&&seen.sway<.5,'the ducks sway: '+seen.sway);assert.ok(seen.away>.1&&seen.far>.3,'a duck drifts away from you: '+JSON.stringify(seen));assert.ok(seen.wet>=3&&!seen.stray,'ripples where you wade: '+JSON.stringify(seen));}
 await clean('in the pool');
 // Sitting in the middle between the ducks, from every side: in the very middle, feet and ducks clear of the tube and of each other, Otis dry; Space gets you up again, and so does walking.
 for(let i=0;i<10;i++){const t=await p.evaluate(([P,i])=>{const r=bookRoom.room,y=r.you,a=i*Math.PI/5+.2,far=i%2?1.55:.3;Object.assign(y,{x:P.x+far*Math.cos(a),z:P.z+far*Math.sin(a),yaw:i*.63,pitch:0});B.step(40);const offer=document.querySelector('.room-jump').textContent;let n=0,leap=0,was=[y.x,y.z];
   const one=()=>{r.walk(1/60);leap=Math.max(leap,Math.hypot(y.x-was[0],y.z-was[1]));was=[y.x,y.z];B.look();};r.jump();while(r.state().sat!=='seated'&&n++<900)one();const sat=r.state().sat;for(let k=0;k<480;k++)one();
   const off=Math.hypot(y.x-P.x,y.z-P.z),q=r.person(),feet=q.feet.map(f=>B.rim(f.x,f.z)),f=[Math.sin(q.yaw),-Math.cos(q.yaw)],ducks=B.pool.ducks.map(k=>[(k.x-y.x)*f[0]+(k.z-y.z)*f[1],(k.x-y.x)*f[1]-(k.z-y.z)*f[0]]);
   if(i%2)B.key('keydown','KeyW');else r.jump();n=0;while(r.state().sat&&n++<900)one();B.key('keyup','KeyW');return {offer,sat,off,leap,feet,ducks,up:!r.state().sat};},[POOL,i]);
  const what='sitting '+i+': '+JSON.stringify(t);assert.match(t.offer,/sit down/i,what);assert.ok(t.sat==='seated'&&t.up&&t.off<.01,what);assert.ok(t.feet.every(d=>d<-POOL.tube-.05),'feet off the tube, '+what);assert.ok(t.ducks.every(d=>d[0]>.15&&Math.abs(d[1])>.25)&&t.ducks[0][1]*t.ducks[1][1]<0,'a duck on either side, '+what);if(!calm)assert.ok(t.leap<.06,'no jumps, '+what);await clean(what);}
 for(const eyes of [false,true]){if(eyes)await p.evaluate(()=>{B.key('keydown','KeyV');B.key('keyup','KeyV');B.step(60);});const how=eyes?' (own eyes)':'';
  // Straight at everything that stands there, from several sides, then all the way round on the spot.
  const deg=(x,z,X,Z)=>Math.atan2(X-x,-(Z-z))*180/Math.PI,spot=(u,v)=>{const q=place(u,v);return [q.x,q.z];},walks=[['the back corner by the candles',...spot(4.6,0),place(7.6,1.9)],['the bottle, from the doorway',...spot(.6,-1.6),BOTTLE],['the bottle, along the back wall',...spot(7.6,.3),BOTTLE],
   ...CANDLES.map((c,i)=>['candle '+i,...spot(4.6,0),c]),['along the candles',...spot(.6,1.95),place(8,1.95)],['the pool, from the entrance',...spot(.6,0),POOL],['the pool, from the left',...spot(4.6,-2.2),POOL],['the pool, from the back',...spot(7.6,.2),POOL],['the pool, slantwise',...spot(1.6,1.6),place(7,-1.6)],['the corner behind the bottle',...spot(6,-2),place(8,-2.6)],['the front corner',...spot(2,0),place(0,side)]];
  for(const [what,x,z,to] of walks){await p.evaluate(a=>B.go(...a),[x,z,deg(x,z,to.x,to.z),3]);await p.evaluate(()=>B.round());await clean(what+how);}
  await p.evaluate(a=>B.go(...a),[WAY.x0-3,POOLZ,270,1]);await p.evaluate(()=>B.round());await clean('the hallway'+how);}
 assert.equal(await p.evaluate(()=>document.querySelector('.room-view').getContext('webgl2').getError()),0,'WebGL error');assert.deepEqual(own(all()),[],'no errors on the page');console.log('ok: the star pool'+(calm?' (calm)':''));
}catch(e){bad=1;console.error('FAILED '+e.message,all().slice(0,3).join(' | '));}finally{await room?.close().catch(()=>{});}
process.exit(bad);
