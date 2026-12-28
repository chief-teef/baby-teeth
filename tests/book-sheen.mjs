import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
const shine=()=>page.evaluate(()=>['jester','egg','tulip','pipe'].map(k=>document.querySelector('.desk-'+k).style.getPropertyValue('--shine')).join());
try{
 await page.goto('http://127.0.0.1:5175/prototypes/diary.html');await page.waitForFunction(()=>window.bookScene);
 assert.equal(await page.locator('.opal-sheen').count(),8);assert.equal(await page.locator('.desk-cat .opal-sheen').count(),0,'The cat has fur, not opal');
 for(const k of ['jester','egg'])assert.match(await page.locator(`.desk-${k} .opal-hue`).evaluate(e=>getComputedStyle(e).maskImage),new RegExp(k+'-opal'),k+' shimmers only on its details');
 await page.mouse.move(100,850);await page.waitForTimeout(1200);const a=await shine();await page.mouse.move(1300,60,{steps:5});await page.waitForTimeout(1200);const b=await shine();assert.notEqual(a,b,'The shimmer follows the light');
 await page.waitForTimeout(300);assert.equal(await shine(),b,'and rests when the light does');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);const c=await shine();await page.mouse.move(200,700,{steps:5});await page.waitForTimeout(500);assert.equal(await shine(),c,'Reduced motion keeps it still');
 assert.deepEqual(errors,[]);console.log('PASS opal shimmer follows the light, settles, and stays still under reduced motion.');
}finally{await browser.close();}
