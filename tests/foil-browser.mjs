// Cover foil: mouse, touch and tilt light, settling, pause, reduced motion and the iPhone/iPad permission tap.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const url='http://127.0.0.1:5175/prototypes/diary.html',browser=await chromium.launch(),errors=[];
const frame=page=>page.locator('.cover-foil canvas').evaluate(c=>c.toDataURL());
const tilt=(page,beta,gamma)=>page.evaluate(([beta,gamma])=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta,gamma})),[beta,gamma]);
async function open(options,setup){const context=await browser.newContext(options),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));if(setup)await page.addInitScript(setup);await page.goto(url);await page.waitForFunction(()=>window.bookScene);return page;}
async function settled(page){let before=await frame(page);for(let i=0;i<24;i++){await page.waitForTimeout(250);const now=await frame(page);if(now===before)return now;before=now;}assert.fail('Foil never settled');}
// Wait for a real repaint first, so a busy computer cannot look like a settled foil.
async function moved(page,from,message){try{await page.waitForFunction(old=>document.querySelector('.cover-foil canvas').toDataURL()!==old,from,{timeout:5000});}catch{assert.fail(message);}return settled(page);}
const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true},tablet={viewport:{width:820,height:1180},hasTouch:true,isMobile:true};
const gate=answer=>`DeviceOrientationEvent.requestPermission=()=>{window.asked=(window.asked||0)+1;return Promise.resolve('${answer}');}`;
try{await Promise.all([
 (async()=>{const page=await open({viewport:{width:1440,height:900}});const rest=await settled(page);
  await page.mouse.move(300,200);const left=await moved(page,rest,'Mouse moves the light');await page.mouse.move(1000,700);await moved(page,left,'Mouse moves the light again');
  assert.equal(await page.getByRole('button',{name:'Shine when tilted'}).count(),0,'No tilt button on computers');
  await page.getByRole('button',{name:'Pause animation'}).click();const paused=await frame(page);await page.mouse.move(300,200);await page.waitForTimeout(300);assert.equal(await frame(page),paused,'Pause freezes the foil');
  await page.getByRole('button',{name:'Resume animation'}).click();await page.evaluate(()=>bookScene.open());const opened=await frame(page);await page.mouse.move(900,300);await page.waitForTimeout(300);assert.equal(await frame(page),opened,'Open book leaves the foil asleep');
  await page.evaluate(()=>bookScene.close());await page.mouse.move(400,600);await moved(page,opened,'Foil wakes after closing');})(),
 ...[['phone',phone],['tablet',tablet]].map(async([name,options])=>{const page=await open(options);const held=await settled(page);await tilt(page,45,0);await tilt(page,45,16);const side=await moved(page,held,`${name} sideways tilt moves the light`);await tilt(page,58,0);await moved(page,side,`${name} forward tilt moves the light`);await page.waitForTimeout(1100);assert.equal(await page.getByRole('button',{name:'Shine when tilted'}).count(),0);}),
 (async()=>{const page=await open(phone,gate('granted'));const rest=await settled(page);assert.equal(await page.evaluate(()=>window.asked),undefined,'Never asks on load');  const button=page.getByRole('button',{name:'Shine when tilted'});await page.screenshot({path:'test-results/foil-iphone-button.png'});await button.tap();await button.waitFor({state:'hidden'});await tilt(page,45,0);await tilt(page,45,20);await moved(page,rest,'Tilt works after the tap');assert.equal(await page.evaluate(()=>window.asked),1);assert.equal(await page.evaluate(()=>bookScene.controller.state),'closed','Asking leaves the book closed');})(),
 (async()=>{const page=await open(tablet,gate('denied'));const rest=await settled(page);const button=page.getByRole('button',{name:'Shine when tilted'});await button.tap();await button.waitFor({state:'hidden'});await page.evaluate(()=>document.querySelector('.front-cover').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',pointerId:9,clientX:700,clientY:900,button:0})));await moved(page,rest,'Touch still moves the light when tilt is refused');})(),
 (async()=>{const page=await open({...phone,reducedMotion:'reduce'});const rest=await frame(page);await page.waitForTimeout(400);await tilt(page,45,0);await tilt(page,45,20);await page.waitForTimeout(300);assert.equal(await frame(page),rest,'Reduced motion stays still');})()
]);assert.deepEqual(errors,[]);console.log('PASS foil mouse/touch/tilt light, settling, pause, open-book sleep, reduced motion, tablet and gated permission.');}finally{await browser.close();}
