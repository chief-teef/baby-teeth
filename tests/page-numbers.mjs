import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
// Needs Vite on 127.0.0.1:5175. Covers the numbers on paper, in transient copies, and in the studio.
const base='http://127.0.0.1:5175/',browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),errors=[];
const watch=page=>page.on('pageerror',error=>errors.push(error.message));
try{
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:844}]]){
  const page=await browser.newPage({viewport});watch(page);await page.goto(base+'prototypes/diary.html');await page.waitForFunction(()=>window.bookScene);
  const book=await page.evaluate(()=>({pages:bookScene.controller.pages.length,shown:[...document.querySelectorAll('.book-pages .book-sheet>.notebook-page:not(.endpaper) .page-number')].map(e=>Number(e.textContent)),blank:document.querySelectorAll('.endpaper .page-number').length}));
  assert.deepEqual(book.shown,Array.from({length:book.pages},(_,i)=>i+1));assert.equal(book.blank,0,'Blank endpapers have no number');
  await page.evaluate(()=>{bookScene.open();});assert.equal(await page.locator('.opening-page .page-number').count(),await page.evaluate(()=>bookScene.controller.spread>0?1:0));
  await page.waitForFunction(()=>bookScene.controller.state==='open-idle');await page.waitForTimeout(300);
  // The number clears the arrows and folds, and sits below the canonical content area.
  const overlap=await page.evaluate(()=>{const hit=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;const box=e=>{const range=document.createRange();range.selectNodeContents(e);return range.getBoundingClientRect();};
   const papers=[...document.querySelectorAll('.book-pages .notebook-page[aria-hidden=false]:not(.endpaper)')];return papers.flatMap(paper=>{const number=box(paper.querySelector('.page-number')),content=paper.querySelector('.notebook-composition').getBoundingClientRect(),sheet=paper.getBoundingClientRect();return [...document.querySelectorAll('.book-corner,.book-entry-corner'),...paper.querySelectorAll('.page-fold')].filter(e=>hit(number,e.getBoundingClientRect())).map(e=>e.className).concat(number.top<content.bottom-.5?['content']:[],number.bottom>sheet.bottom?['edge']:[],Math.abs((number.left+number.right-sheet.left-sheet.right)/2)>2?['center']:[]);});});
  assert.deepEqual(overlap,[],name);
  await page.evaluate(()=>{const {controller}=bookScene;bookScene.navigate(Math.max(0,controller.spread*2-3));});await page.locator('.turn-band .page-number').first().waitFor({state:'attached'});
  await page.waitForFunction(()=>bookScene.controller.state==='open-idle');await page.evaluate(()=>{bookScene.close();});assert.equal(await page.locator('.closing-leaf:not(.endpaper) .page-number').count(),await page.evaluate(()=>document.querySelector('.closing-leaf').classList.contains('endpaper')?0:1));await page.close();
 }
 // Studio: earlier page counts come from the list or, for older saves, from the entry itself.
 const old={id:'00000001-1111-4111-8111-111111111111',revision:'1'.repeat(40)},recent={id:'00000002-1111-4111-8111-111111111111',revision:'2'.repeat(40),pageCount:3};
 const full={version:3,pageFormat:'notebook-900x1200-v1',id:old.id,title:'Old',created:'2026-10-01T12:00:00.000Z',pages:[0,1].map(i=>({id:`0000000${i+3}-1111-4111-8111-111111111111`,elements:[]}))};
 let readable=true,signedIn=true,reads=0;const context=await browser.newContext({viewport:{width:1280,height:1000}}),page=await context.newPage();watch(page);
 await page.route('**/api/**',route=>{const path=new URL(route.request().url()).pathname,send=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(path==='/api/session')return send({configured:true,signedIn,login:'bbyteeth',csrf:'x'});
  if(path==='/api/posts')return send({posts:[{...old,status:'published',publishedAt:'2026-10-01T12:00:00.000Z'},{...recent,status:'published',publishedAt:'2026-10-02T12:00:00.000Z'},{id:'00000009-1111-4111-8111-111111111111',status:'trashed',publishedAt:'2026-10-01T12:00:00.000Z',pageCount:9}]});
  if(path==='/api/posts/'+old.id){reads++;return readable?send({post:full,revision:old.revision}):send({error:'no'},500);}return send({error:'none'},404);});
 const label=page.locator('.editor-page-number').first();
 await page.goto(base);await label.filter({hasText:'will be page 6 of the book if published now'}).waitFor();assert.equal(await page.locator('.paper-page .page-number').first().textContent(),'6');assert.equal(reads,1);
 await page.screenshot({path:'test-results/studio-page-number.png'});
 await page.getByRole('button',{name:'Preview',exact:true}).click();await page.locator('#reader .page-number').first().waitFor({state:'attached'});assert.equal(await page.locator('#reader .page-number').first().textContent(),'6');assert.equal(reads,1,'Counts are read once per revision');
 readable=false;await page.reload();await page.waitForLoadState('networkidle');assert.equal(await label.textContent(),'Page 1','An unknown count shows no book number');assert.equal(await page.locator('.paper-page .page-number').count(),0);
 readable=true;signedIn=false;await page.reload();await page.waitForLoadState('networkidle');assert.equal(await label.textContent(),'Page 1','Offline shows no book number');
 assert.deepEqual(errors,[]);console.log('PASS book page numbers on paper, in turning copies, on phone, and in the studio');
}finally{await browser.close();}
