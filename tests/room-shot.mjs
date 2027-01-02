// The one way to take a picture of the room, instead of a new script every time.
//   node tests/room-shot.mjs <place | x,z,yaw[,pitch]> ... [--sheet] [--out=file.jpg] [--size=WxH] [--sit] [--steps=N] [--eval="js"] [--list]
// place: a name from PLACES in room-places.mjs, or a piece of one ("tub", "DJ"); a piece that fits several takes them all. x,z: where the person stands, yaw: where they
// look, in radians or as N E S W (the camera is 2.7 m behind them). --sit: sit down there first. --steps: how long the room runs on before the picture (60 a second, 70 if not said).
// --eval: run in the page just before each picture, with R as the room (bookRoom.room). --sheet: all of them in one labelled picture, which is the cheap one to look at.
// Pictures go to test-results/shots/ (git ignores it) unless --out says where; it prints only where they are. Finest quality with the glow on, as the limits measure it.
// With room-warm.mjs running it uses that one's site and browser; without, it builds when stale and starts its own.
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';import {ROOT,BROWSER,site,openRoom,rel,secs,tail} from './room-kit.mjs';import {PLACES,SEAT,N,E,S,W} from './room-places.mjs';
const began=Date.now(),flags=process.argv.slice(2).filter(a=>a.startsWith('--')),asked=process.argv.slice(2).filter(a=>!a.startsWith('--')||/^--?[\d.]/.test(a)),flag=n=>{const f=flags.find(f=>f===n||f.startsWith(n+'='));return f&&(f.slice(n.length+1)||true);};
if(flag('--list')||!asked.length){console.log(PLACES.map(q=>q[0]).join('\n'));process.exit(asked.length||flag('--list')?0:1);}
const turn={N,E,S,W},num=s=>turn[s.toUpperCase()]??+s,shots=[];
for(const a of asked){const c=a.split(',').map(s=>s.trim());if(c.length>=3&&c.length<=4&&c.every(s=>s!==''&&!isNaN(num(s)))){shots.push([a,...c.map(num),0].slice(0,5));continue;}
 const hit=PLACES.filter(q=>q[0]===a),some=hit.length?hit:PLACES.filter(q=>q[0].toLowerCase().includes(a.toLowerCase()));if(!some.length){console.error(`No place is called "${a}". See them with --list, or give x,z,yaw.`);process.exit(1);}shots.push(...some);}
const [w,h]=String(flag('--size')||'1200x760').split('x').map(Number),steps=+flag('--steps')||70,js=flag('--eval'),sit=!!flag('--sit'),dir=path.join(ROOT,'test-results/shots'),slug=s=>s.replace(/[^\w.-]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const out=flag('--out')&&path.resolve(flag('--out')),file=(n,i)=>!out?path.join(dir,slug(n)+'.jpg'):shots.length===1?out:out.replace(/(\.\w+)?$/,`-${i+1}.jpg`);fs.mkdirSync(out?path.dirname(out):dir,{recursive:true});
const s=await site({});if(!s.built.ok){console.error(`The blog could not be built, the end of ${rel(s.built.log)}:\n${tail(s.built.log)}`);process.exit(1);}
let room=null,bad=0;const made=[],pics=[];
try{room=await openRoom({url:s.url,ws:s.ws,viewport:{width:w,height:h},args:BROWSER.args});const p=room.page;await p.evaluate(SEAT);
 await p.evaluate(()=>{const R=bookRoom.room,{x,z,yaw,pitch}=R.you;let t=100;R.hold(true);for(const e of document.querySelectorAll('.room-hint'))e.hidden=true;
  window.SHOT=(at,steps,sit,js)=>{UP(R);const [X,Z,yaw2,pitch2=0,sits]=at||[x,z,yaw,pitch];R.use(0);R.shine(true);Object.assign(R.you,{x:X,z:Z,yaw:yaw2,pitch:pitch2,vx:0,vz:0});Object.assign(R.otis,{x:X+.7*Math.cos(yaw2),z:Z+.7*Math.sin(yaw2)});
   for(let i=0;i<steps;i++){R.walk(1/60);t+=1/60;}if(sit||sits)SIT(R,sit===true?"sit":sits);if(js)new Function('R',js)(R);for(let i=0;i<4;i++)R.draw(t+=.016);};});
 for(const [i,[n,...at]] of shots.entries()){await p.evaluate(a=>SHOT(...a),[at[0]===null?null:at,steps,sit,js]);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const pic=await p.screenshot({type:'jpeg',quality:82});if(flag('--sheet'))pics.push([n,pic]);else{fs.writeFileSync(file(n,i),pic);made.push(file(n,i));}}
 if(room.errors.length){bad=1;console.error('The page had errors: '+room.errors.slice(0,3).join(' | '));}
}catch(e){bad=1;console.error('FAILED '+e.message.split('\n')[0]);}finally{await room?.close().catch(()=>{});await s.close();}
// The sheet: up to three across, each 640 wide with its name on it.
if(pics.length){const cw=640,ch=Math.round(cw*h/w),cols=Math.min(3,pics.length),rows=Math.ceil(pics.length/cols),esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const cells=await Promise.all(pics.map(async([n,pic],i)=>({input:await sharp(pic).resize(cw,ch).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="26"><rect width="100%" height="100%" fill="#000" opacity=".6"/><text x="8" y="18" font-family="Arial" font-size="15" fill="#fff">${esc(n)}</text></svg>`),left:0,top:0}]).toBuffer(),left:i%cols*cw,top:Math.floor(i/cols)*ch})));
 const to=out||path.join(dir,slug(shots.length>1?`sheet-${shots.length}-${shots[0][0]}`:'sheet-'+shots[0][0])+'.jpg');await sharp({create:{width:cols*cw,height:rows*ch,channels:3,background:'#111'}}).composite(cells).jpeg({quality:80}).toFile(to);made.push(to);}
console.log(made.map(rel).join('\n')+`\n${made.length} picture${made.length===1?'':'s'}${pics.length?` of ${pics.length} places`:''}, ${secs(began)} s${s.warm?' (warm)':s.built.built?` (built first, ${s.built.secs} s)`:''}`);process.exit(bad);
