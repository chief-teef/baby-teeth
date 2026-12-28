import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
const cat=page.locator('.desk-cat'),has=name=>cat.evaluate((e,n)=>e.classList.contains(n),name),spots=()=>page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.desk-prop')].map(e=>[e.className.match(/desk-(?!prop|toy)\w+/)[0],[parseFloat(e.style.left),parseFloat(e.style.top)]])));
const middle=async()=>{const b=await cat.boundingBox();return [b.x+b.width*.45,b.y+b.height*.55];},tap=async()=>{await page.mouse.move(...await middle());await page.mouse.down();await page.waitForTimeout(40);await page.mouse.up();},shots=[];
const shot=async()=>{const b=await page.screenshot({clip:{x:480,y:560,width:800,height:280}});shots.push(b);};
try{
 await page.goto('http://127.0.0.1:5175/prototypes/diary.html');await page.waitForFunction(()=>window.bookScene);await page.waitForTimeout(500);
 const before=await spots();await tap();await page.waitForTimeout(60);assert.equal(await has('cat-running'),true,'First tap: she runs');
 let right=false,left=false,far=0;for(let i=0;i<17;i++){await page.waitForTimeout(95);if(!await has('cat-running'))break;if(await has('cat-right'))right=true;else left=true;far=Math.max(far,Math.abs((await spots())['desk-cat'][0]-before['desk-cat'][0]));if(i%4===1)await shot();}
 assert.ok(far>60,'She covers ground: '+far);assert.ok(right&&left,'She runs out and back');await page.waitForTimeout(1500);assert.equal(await has('cat-running'),false,'The run ends by itself');
 const after=await spots(),pushed=Object.keys(before).filter(k=>k!=='desk-cat'&&Math.hypot(before[k][0]-after[k][0],before[k][1]-after[k][1])>4);assert.ok(pushed.length,'She pushes what is in her way');
 await tap();await page.waitForTimeout(700);assert.equal(await has('cat-rolling'),true,'Second tap: she rolls over');await shot();await page.waitForTimeout(500);await shot();await page.waitForTimeout(1500);assert.equal(await has('cat-rolling'),false,'and sits up again');assert.equal(await cat.locator('.prop-art').evaluate(e=>getComputedStyle(e).visibility),'visible');
 const [x,y]=await middle();await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+60,y-10,{steps:6});await page.mouse.up();await page.waitForTimeout(100);assert.equal(await has('cat-running')||await has('cat-rolling'),false,'Dragging only moves her');
 await cat.focus();await page.keyboard.press('p');await page.waitForTimeout(80);assert.equal(await has('cat-running'),true,'P plays');await page.keyboard.press('Escape');assert.equal(await has('cat-running'),false,'Escape stops her');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);const rest=await spots();await tap();await page.waitForTimeout(150);assert.equal(await has('cat-rolling'),true);assert.equal(await cat.locator('.cat-act>span').evaluate(e=>e.getAnimations().length),0,'Reduced motion: a still tummy, no running');assert.deepEqual((await spots())['desk-pipe'],rest['desk-pipe']);
 assert.deepEqual(errors,[]);await sharp({create:{width:1600,height:280*Math.ceil(shots.length/2),channels:3,background:'#000'}}).composite(shots.map((input,i)=>({input,left:i%2*800,top:Math.floor(i/2)*280}))).png().toFile('test-results/cat-play.png');
 console.log('PASS cat runs, pushes, returns, rolls over, drags, keyboard and reduced motion. Pushed:',pushed.join(', '),'reach',Math.round(far));
}finally{await browser.close();}
