import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
// Needs Vite on 127.0.0.1:5175. Repeated clicks add up, arrow keys work on the open book, and a tap opens a tiny page.
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),errors=[],url='http://127.0.0.1:5175/prototypes/diary.html';
const idle=page=>page.waitForFunction(()=>bookScene.controller.state==='open-idle'&&bookScene.controller.pending===null),index=page=>page.evaluate(()=>bookScene.controller.index);
async function open(viewport){const page=await browser.newPage({viewport});page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForFunction(()=>window.bookScene);await page.evaluate(()=>bookScene.open());await idle(page);return page;}
try{
 await Promise.all([(async()=>{
  const page=await open({width:1440,height:900}),last=await index(page);
  // Three presses without waiting for the page to land.
  await page.evaluate(()=>{const b=document.querySelector('.book-rail [aria-label="Previous page"]');b.click();b.click();b.click();});await idle(page);assert.equal(await index(page),last-3,'Every quick click counts');
  await page.evaluate(()=>{const b=document.querySelector('.book-rail [aria-label="Next page"]');for(let i=0;i<9;i++)b.click();});await idle(page);assert.equal(await index(page),last,'Extra clicks stop at the last page');
  await page.locator('#book-current').focus();await page.keyboard.press('ArrowLeft');await idle(page);assert.equal(await index(page),last-1);await page.keyboard.press('ArrowRight');await idle(page);assert.equal(await index(page),last);
  const jar=page.locator('.desk-jar');await jar.focus();await page.keyboard.press('Enter');await page.keyboard.press('ArrowLeft');assert.equal(await index(page),last,'Arrow keys still move a held object, not the page');await page.keyboard.press('Escape');
 })(),(async()=>{
  const page=await open({width:390,height:844}),target=await page.evaluate(()=>bookScene.controller.pages[bookScene.controller.spread*2-1].pageId),box=await page.locator(`.book-pages .notebook-page[data-page-id="${target}"]`).first().boundingBox();
  await page.mouse.click(box.x+box.width/2,box.y+box.height*.2);await page.waitForFunction(()=>bookScene.controller.camera==='focus'&&bookScene.controller.state==='open-idle');assert.equal(await page.evaluate(()=>bookScene.controller.page.pageId),target,'A tap opens the page that was tapped');
 })()]);
 assert.deepEqual(errors,[]);console.log('PASS quick clicks, arrow keys and tap-to-read');
}finally{await browser.close();}
