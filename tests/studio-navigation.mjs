import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// The studio's everyday routes: shelf, page pictures, tool bar, and bars that never move the paper.
const url=process.argv[2]||'http://127.0.0.1:5175/',png=await readFile('public/book/tooth.png');
const text=value=>({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:value}]}]}),box=(id,value)=>({id,type:'text',doc:text(value),font:'serif',fontSize:20,fixedHeight:true,x:20,y:200,w:500,h:120,rotation:0});
const sub=(id,n)=>(n+1)+id.slice(1),online=(id,title,status)=>({version:3,pageFormat:'notebook-900x1200-v1',id,title,status,created:'2026-10-01T00:00:00.000Z',pages:[{id:sub(id,1),elements:[box(sub(id,3),'First page'),{id:sub(id,4),type:'photo',src:'media/'+'a'.repeat(40)+'.png',alt:'',x:300,y:400,w:200,h:200,rotation:0}]},{id:sub(id,2),elements:[box(sub(id,5),'Second page')]}]});
const posts=[online('10000000-0000-4000-8000-000000000001','Published one','published'),online('10000000-0000-4000-8000-000000000002','Draft two','draft'),online('10000000-0000-4000-8000-000000000003','Old three','trashed')];
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),errors=[];
async function studio(width,height){
 const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(8000);page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());
 await page.route('https://raw.githubusercontent.com/**',route=>route.fulfill({contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:png}));
 await page.route('**/api/**',route=>{const path=new URL(route.request().url()).pathname,post=posts.find(p=>path.endsWith(p.id));
  if(path==='/api/session')return route.fulfill({json:{configured:true,signedIn:true,csrf:'t',login:'fixture',repository:'x/y',branch:'main'}});
  if(path==='/api/posts')return route.fulfill({json:{posts:posts.map(({id,title,status,created})=>({id,title,status,updatedAt:created,publishedAt:status==='published'?created:undefined,revision:'a'.repeat(40),pageCount:2}))}});
  return post?route.fulfill({json:{post,revision:'a'.repeat(40)}}):route.fulfill({json:{}});});
 await page.goto(url);await page.waitForFunction(()=>!document.querySelector('#github-save').disabled);return page;
}
try{await Promise.all([
 (async()=>{const page=await studio(1440,900),card=title=>page.locator('.shelf-card').filter({hasText:title}),shelf=page.locator('#entries-toggle'),paperTop=()=>page.evaluate(()=>document.querySelector('.paper-page').getBoundingClientRect().top);
  await shelf.click();await card('Published one').waitFor();assert.equal(await card('Old three').count(),0);await card('Published one').locator('.page-thumb img[src^="data:"]').waitFor();
  await page.getByRole('button',{name:'Drafts',exact:true}).click();assert.equal(await card('Published one').count(),0);assert.equal(await card('Draft two').count(),1);
  await page.getByRole('button',{name:'Trash',exact:true}).click();await card('Old three').locator('.card-more').click();assert.ok(await page.getByRole('button',{name:'Restore as draft'}).isVisible());
  await page.getByRole('button',{name:'All',exact:true}).click();await card('Published one').locator('.entry').click();await page.waitForFunction(()=>!document.querySelector('#entries-dialog').open);
  assert.equal(await page.locator('#title').inputValue(),'Published one');assert.equal(await page.locator('#cloud-state').textContent(),'On the blog','opening is not an edit');assert.ok(await page.getByRole('button',{name:'Update blog',exact:true}).isVisible());assert.ok(await page.locator('#github-publish').isHidden());
  const start=await paperTop();for(const selector of ['.object.text .ProseMirror','.object.photo','.object.text .ProseMirror']){const b=await page.locator('#stage '+selector).first().boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(80);assert.equal(await paperTop(),start,'selecting never moves the page');assert.ok(await page.locator('#context-tools').isVisible());}
  await page.waitForFunction(()=>document.querySelectorAll('.page-pick .page-thumb').length===2);await page.locator('.page-pick').nth(1).click();await page.waitForFunction(()=>document.querySelectorAll('.page-pick')[1].getAttribute('aria-current')==='page');
  await page.locator('#add-page').click();await page.keyboard.type('Third page');await page.waitForFunction(()=>document.querySelectorAll('.page-pick').length===3);
  assert.equal(await page.evaluate(async()=>{await new Promise(r=>setTimeout(r,600));const {load}=await import('/src/storage.js');return (await load()).posts.at(-1).pages[2].elements[0].doc.content[0].content[0].text;}),'Third page');assert.equal(await page.locator('#cloud-state').textContent(),'Changes not online yet');
  await page.locator('#zoom-out').click();assert.equal(await page.locator('#zoom-fit').textContent(),'90%');
  await page.locator('#edit-music').click();assert.ok(await page.locator('#music-dialog').isVisible());})(),
 ...[[1280,800],[1024,768],[834,1194],[390,844],[320,568]].map(async([width,height])=>{const page=await studio(width,height);await page.locator('#add-text').click();await page.waitForTimeout(300);
  for(const id of ['entries-toggle','preview','github-save','github-publish','app-menu-button','add-text','add-photo','edit-music','undo']){const b=await page.locator('#'+id).boundingBox();assert.ok(b&&b.x>=0&&b.x+b.width<=width+.5&&b.y>=0&&b.y+b.height<=height,`${id} is on screen at ${width}`);}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`no sideways scroll at ${width}`);await page.screenshot({path:`test-results/studio-navigation-${width}.png`});})
]);assert.deepEqual(errors,[]);console.log('PASS shelf filters/pictures/trash, open without false changes, still page, page pictures, new page, zoom, music, six sizes');
}finally{await browser.close();}
