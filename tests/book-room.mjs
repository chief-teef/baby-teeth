// The journal and the room on the built blog: everything in the journal works, then works again after getting up and sitting down.
// Args: width height [address] [part]. Part 1 is the journal before and after, part 2 everything unusual; both without it. Without an address it serves dist-blog itself (run npm run build:blog first).
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {serveBuild} from './static-server.mjs';
const [w='1440',h='900',address,part]=process.argv.slice(2),site=address?null:await serveBuild(),url=address||site.url,name=`test-results/room-${w}${part||''}`,errors=[];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']}),phone=+w<600,context=await browser.newContext({viewport:{width:+w,height:+h},hasTouch:phone});
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.setDefaultTimeout(15000);return p;};
const page=watch(await context.newPage()),seat=page.locator('.room-seat'),rail=n=>page.locator('.book-rail').getByRole('button',{name:n,exact:true}),box=s=>page.locator(s).first().boundingBox();
const until=(f,a)=>page.waitForFunction(f,a),idle=()=>until(()=>bookScene.controller.state==='open-idle'),index=()=>page.evaluate(()=>bookScene.controller.index),at=n=>until(n=>bookScene.controller.state==='open-idle'&&bookScene.controller.index===n,n),pause=ms=>page.waitForTimeout(ms);
const exposed=s=>page.locator(s).evaluate(e=>{const r=e.getBoundingClientRect();for(let y=r.y+4;y<r.bottom;y+=3)for(let x=r.x+4;x<r.right;x+=3){const hit=document.elementFromPoint(x,y);if(hit&&e.contains(hit)&&!hit.closest('a,.mp3-screen'))return {x,y};}return null;});
async function pull(from,to,y){await page.mouse.move(from,y);await page.mouse.down();await page.mouse.move(to,y,{steps:14});await pause(120);await page.mouse.up();}
async function journal(){
 // Open by tapping the cover, close with the clasp and with the menu.
 assert.equal(await page.evaluate(()=>bookScene.controller.state),'closed');const c=await box('.front-cover');await page.mouse.click(c.x+c.width/2,c.y+c.height/2);await idle();await pause(700);assert.equal(await page.evaluate(()=>bookScene.controller.camera),'overview');assert.equal(await seat.isVisible(),false,'no room button while reading');
 const last=await index();
 // Turn pages: menu, keys, corner, sideways pull. Each way both back and forward.
 await rail('Previous page').click();await until(n=>bookScene.controller.state==='open-idle'&&bookScene.controller.index<n,last);const a=await index();await rail('Next page').click();await until(n=>bookScene.controller.state==='open-idle'&&bookScene.controller.index>n,a);
 await page.keyboard.press('ArrowLeft');await until(n=>bookScene.controller.state==='open-idle'&&bookScene.controller.index<n,last);await page.keyboard.press('ArrowRight');await until(n=>bookScene.controller.state==='open-idle'&&bookScene.controller.index>n,a);
 const spread=()=>page.evaluate(()=>bookScene.controller.spread),turned=(s,d)=>until(([s,d])=>bookScene.controller.state==='open-idle'&&bookScene.controller.spread===s+d,[s,d]);
 let s=await spread();await page.locator('.book-corner.left').click();await turned(s,-1);await page.locator('.book-corner.right').click();await turned(s-1,1);
 let r=await box('.book-pages');const y=r.y+r.height*.4;await pull(Math.max(12,r.x+r.width*.1),Math.min(+w-12,r.x+r.width*.8),y);await turned(s,-1);await pull(Math.min(+w-12,r.x+r.width*.9),Math.max(12,r.x+r.width*.2),y);await turned(s-1,1);
 // Contents, an entry with music, an entry with photos.
 const go=async i=>{await rail('Contents').click();const entry=await page.evaluate(i=>bookScene.controller.entries[i].id,i);await page.evaluate(()=>document.querySelector('.book-contents').hidden)&&assert.fail('contents open');await page.keyboard.press('Escape');await page.evaluate(i=>bookScene.navigate(bookScene.controller.firstFace(i)),i);await until(id=>bookScene.controller.state==='open-idle'&&bookScene.controller.current.id===id,entry);return entry;};
 const has=await page.evaluate(()=>{const e=bookScene.controller.entries,find=f=>{for(let i=e.length-1;i>=0;i--)if(f(e[i]))return i;return -1;};return {music:find(p=>p.music?.artists?.length||p.music?.songs?.length),photo:e.findLastIndex(p=>JSON.stringify((p.pages||p.document?.pages||[p])[0]).includes('"photo"'))};});
 if(has.photo>=0){await go(has.photo);await page.evaluate(()=>{const id=bookScene.controller.page.pageId;document.querySelector(`.book-pages .notebook-page[data-page-id="${id}"] .notebook-photo`).setAttribute('data-try','');});await page.locator('.book-pages [data-try]').focus();await page.keyboard.press('Enter');await page.locator('.book-photo-viewer[open]').waitFor();await until(()=>document.querySelector('.book-photo-viewer img').naturalWidth>0);await page.screenshot({path:name+'-photo.png'});assert.equal(await seat.isVisible(),false);await page.keyboard.press('Escape');await until(()=>!document.querySelector('.book-photo-viewer').open);await page.evaluate(()=>document.querySelector('[data-try]').removeAttribute('data-try'));}
 if(has.music>=0){const id=await go(has.music);const lists=await page.evaluate(()=>['artists','songs'].map(k=>{document.querySelector(`.mp3-tabs [data-kind=${k}]`).click();return document.querySelectorAll('.mp3-screen li').length===Math.min(3,bookScene.controller.current.music[k].length);}));assert.deepEqual(lists,[true,true],'the player lists this entry’s music');assert.match(page.url(),new RegExp(id));}
 await rail('Close book').click();await until(()=>bookScene.controller.state==='closed');await pause(600);
 // The player: on small windows it wakes into a panel, elsewhere its tabs answer directly.
 const player=page.locator('.desk-mp3');if(await player.evaluate(e=>e.classList.contains('compact'))){await player.locator('.mp3-handle').evaluate(e=>e.click());await until(()=>document.querySelector('.desk-mp3').classList.contains('awake'));await pause(300);assert.equal(await seat.isVisible(),false,'the button makes way for the player');}
 await page.locator('.mp3-tabs [data-kind=songs]').click();assert.equal(await page.locator('.mp3-tabs [data-kind=songs]').getAttribute('aria-pressed'),'true');await page.locator('.mp3-tabs [data-kind=artists]').click();if(await player.evaluate(e=>e.matches('.compact.awake')))await page.locator('.mp3-close').click();
 // Pick up, move and put down three things, then reset, mute, pause.
 for(const n of ['cat','egg','muscle']){const p=await exposed('.desk-'+n),b=await box('.desk-'+n),d=b.x>+w/2?-1:1;assert.ok(p,n+' can be reached');await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x+d*22,p.y-14,{steps:6});assert.equal(await page.locator('.desk-'+n).getAttribute('data-held'),'true',n+' is picked up');await pause(250);await page.mouse.up();await pause(250);const e=await box('.desk-'+n);assert.ok(Math.hypot(e.x-b.x,e.y-b.y)>4,n+' moved');}
 await page.mouse.move(+w/2,+h/2);await page.mouse.wheel(0,-300);await pause(300);await rail('Reset view').click();await pause(500);assert.equal(await page.evaluate(()=>bookScene.controller.camera),'desk');
 await rail('Mute sound').click();await rail('Unmute sound').click();await rail('Pause animation').click();await rail('Resume animation').click();
 // From the clasp too.
 await page.locator('.book-clasp').evaluate(e=>e.click());await idle();await page.locator('.book-clasp').evaluate(e=>e.click());await until(()=>bookScene.controller.state==='closed');await pause(700);
}
// Headless pictures are slow, so the test holds the room's own clock and moves it by hand.
const go=n=>page.evaluate(n=>{const r=bookRoom.room;for(let i=0;i<n;i++)r.walk(.01);if(!document.querySelector('.room-view').hidden)r.draw(6);},n);
async function up(shot){await seat.click();await until(()=>bookRoom.room);await page.evaluate(()=>bookRoom.room.hold(true));await until(()=>document.querySelector('[data-book]').style.visibility==='hidden');await go(10);if(shot)await page.screenshot({path:name+'-start.png'});await go(350);await until(()=>!bookRoom.room.state().busy);if(shot)await page.screenshot({path:name+'-up.png'});assert.equal(await seat.innerText(),'Sit at the desk');assert.equal(await page.evaluate(()=>document.activeElement.className.includes('room-view')),true,'the room has the keyboard');}
async function seated(){await until(()=>!bookRoom.room||bookRoom.room.state().seated&&!bookRoom.room.state().busy);const s=await page.evaluate(()=>{const r=document.querySelector('[data-book]');return {hidden:document.querySelector('.room-view').hidden,inert:r.inert,seen:r.style.visibility,top:!!document.elementFromPoint(innerWidth/2,innerHeight/2).closest('[data-book]')};});assert.deepEqual(s,{hidden:true,inert:false,seen:'',top:true},'the journal is back in front');}
// The seat is offered beside the desk, so step up to it first.
const down=async()=>{await page.keyboard.down('KeyW');await go(200);await page.keyboard.up('KeyW');await until(()=>!document.querySelector('.room-seat').hidden);await seat.click();await go(200);
 // On the way the chair has swiveled in under you, facing the desk; afterwards it is back beside it.
 const chair=()=>page.evaluate(()=>{const r=bookRoom.room,c=r.chair;return {way:r.state().busy&&r.state().rise<1,x:c.x,faces:-Math.cos(c.turn)};}),there=await chair();if(there.way)assert.ok(Math.abs(there.x)<.45&&there.faces>.99,'the chair is under you');
 await go(160);await seated();const back=await chair();assert.ok(back.x>.9&&back.faces<0,'the chair is back in its place');};
try{
 await page.goto(url);await until(()=>window.bookRoom&&document.fonts.status==='loaded');await pause(900);await page.screenshot({path:name+'-desk.png'});
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/toys3d|room\.\w+\.webp|ceil/.test(r.name))),false,'nothing of the room loads by itself');
 const b=await seat.boundingBox();assert.ok(b,'the button shows at the desk');const under=await page.evaluate(b=>{const e=document.querySelector('.room-layer');e.style.display='none';const hits=new Set();for(let x=b.x;x<=b.x+b.width;x+=4)for(let y=b.y;y<=b.y+b.height;y+=4){const t=document.elementFromPoint(x,y)?.closest('button,a,.desk-prop,.front-cover');if(t)hits.add(t.className||t.ariaLabel);}e.style.display='';return [...hits];},b);assert.deepEqual(under,[],'the button covers nothing');
 if(part!=='2'){await journal();console.log(w,'journal works before');
 await up(true);
 await page.keyboard.down('KeyW');await go(600);await page.keyboard.up('KeyW');assert.ok(await page.evaluate(()=>bookRoom.room.you.z>4),'stopped by the desk');
 await down();console.log(w,'sat down');await page.screenshot({path:name+'-back.png'});
 await journal();console.log(w,'journal works after');}
 if(part!=='1'){
 // Escape sits down from anywhere.
 await up();await page.keyboard.press('Escape');await go(360);await seated();
 // From an open book left on the desk: it closes first, and the browser's Back shows the journal at once.
 await rail('Open book').click();await idle();await rail('Previous page').click();await pause(200);await idle();await page.evaluate(()=>bookScene.toDesk());await pause(800);await up();await page.goBack();await seated();await until(()=>['closed','open-idle'].includes(bookScene.controller.state));
 if(await page.evaluate(()=>bookScene.controller.state)!=='closed'){await page.evaluate(()=>bookScene.close());await until(()=>bookScene.controller.state==='closed');}await pause(500);
 // A lost picture brings the journal back, and getting up works again.
 await up();await page.evaluate(()=>document.querySelector('.room-view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await until(()=>!bookRoom.room);await page.evaluate(()=>{});assert.equal(await page.evaluate(()=>document.querySelector('[data-book]').inert||!document.querySelector('.room-view').hidden),false);await up();await down();await journal();console.log(w,'escape, back and lost picture');
 // A straight link opens its entry with no button over it; then it can get up too.
 const link=await page.evaluate(()=>`posts/${bookScene.controller.entries.at(-1).id}/`);await page.goto(new URL(link,url).href);await until(()=>window.bookRoom);await idle();await pause(400);assert.equal(await seat.isVisible(),false);await page.evaluate(()=>bookScene.toDesk());await pause(700);await up();await down();
 // Reading mode has no room.
 await page.goto(url+'?reading=1');await pause(500);assert.equal(await seat.count(),0);
 // Missing files or no WebGL2: the button goes, the journal stays.
 for(const kind of ['files','code','webgl','unsupported']){const q=watch(await context.newPage()),mark=errors.length;if(kind==='files')await q.route('**/toys3d*',r=>r.fulfill({status:404,body:''}));if(kind==='code')await q.route(/_astro\/room\.[^/]*\.js/,r=>r.abort());if(kind==='webgl')await q.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a);};});if(kind==='unsupported')await q.addInitScript(()=>{delete window.DecompressionStream;});
  await q.goto(url);await q.waitForFunction(()=>window.bookScene&&document.fonts.status==='loaded');await q.waitForTimeout(900);const press=q.locator('.room-seat');if(await press.count())await press.click();await q.waitForFunction(()=>!document.querySelector('.room-layer'));errors.length=mark;await q.evaluate(()=>bookScene.open());await q.waitForFunction(()=>bookScene.controller.state==='open-idle');assert.equal(await q.evaluate(()=>document.querySelector('[data-book]').inert),false);assert.deepEqual(errors.slice(mark),[]);await q.close();}
 // Reduced motion: no flight, no wind.
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);await until(()=>window.bookRoom);await pause(500);await up();await down();
 }
 assert.deepEqual(errors,[]);console.log(w,'PASS',part||'all');
}catch(error){await page.screenshot({path:name+'-failed.png'}).catch(()=>{});console.log(w,'FAILED',error.stack.split('\n').slice(0,9).join('\n'),errors);process.exitCode=1;}finally{await browser.close();await site?.close();}
