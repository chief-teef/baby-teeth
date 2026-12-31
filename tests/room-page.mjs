// One way into the room for every room browser test: the address, the browser, the page, its errors, and getting up from the desk.
// The address: the url option, else ROOM_URL, else dist-blog served from here (run npm run build:blog first).
// The browser: ROOM_WS (the ws address of a running Playwright server) is joined and only gets a new page; otherwise Edge is started.
import {chromium} from '@playwright/test';
import {serveBuild} from './static-server.mjs';
export const EDGE='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// The two sets of flags the tests start Edge with: the graphics card, or drawing without one.
export const GPU=['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist'],SOFT=['--enable-unsafe-swiftshader'];
// node tests/room-x.mjs [address] [--calm]
export function words(argv=process.argv.slice(2)){return {calm:argv.includes('--calm'),url:argv.find(a=>!a.startsWith('--'))};}

export const startBrowser=(args=[],apart=false)=>process.env.ROOM_WS&&!apart?chromium.connect(process.env.ROOM_WS):chromium.launch({executablePath:EDGE,headless:true,args});
export async function address(url){url||=process.env.ROOM_URL;if(url)return {url,close:async()=>{}};const site=await serveBuild();return {url:site.url,close:async()=>{site.server.closeAllConnections?.();await site.close();}};}
// A page of its own (its own context, with these Playwright options) at the desk, the room not yet loaded.
// errors: page errors and console errors. warnings: console warnings, for the tests that allow none of those either.
export async function deskPage(browser,url,options={},{errors=[],warnings=[]}={}){
 const context=await browser.newContext(options),page=await context.newPage();page.setDefaultTimeout(20000);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='warning')warnings.push(m.text());});
 await page.goto(url);await page.waitForFunction(()=>window.bookRoom);return {page,errors,warnings,close:()=>context.close()};
}
// apart: a browser of its own with these args, also when there is one to share. What the page complained of before it broke is in the error.
// close() ends only what this call began: its page, its own browser (a joined one is only left), its own server.
export async function openRoom({url,viewport={width:640,height:400},getUp:up=true,calm=false,args=[],apart=false}={}){
 let site=null,browser=null;const errors=[],warnings=[];const close=async()=>{const [b,s]=[browser,site];browser=site=null;await b?.close().catch(()=>{});await s?.close();};
 try{
  site=await address(url);browser=await startBrowser(args,apart);
  const {page}=await deskPage(browser,site.url,{viewport,reducedMotion:calm?'reduce':'no-preference'},{errors,warnings});
  if(up)await getUp(page);
  return {page,errors,warnings,url:site.url,close};
 }catch(error){await close();if(errors.length)error.message+='\nThe page said: '+errors.slice(0,5).join(' | ');throw error;}
}

// Load the room without getting up: the button shows once the desk is in full view, and pointing at it brings the room.
export async function ready(page){const seat=page.locator('.room-seat');await page.waitForFunction(()=>window.bookRoom);await seat.waitFor({state:'visible'});await seat.focus();await page.waitForFunction(()=>bookRoom.room,null,{timeout:40000});return seat;}

// Get up from the desk. The rise is stepped by hand, so it takes no 2.3 s of waiting.
// hold: leave the room held (nothing moves or is drawn until you step it). stand: false stops as the desk is hidden, before the rise, held.
export async function getUp(page,{hold=false,stand=true}={}){
 const seat=await ready(page);await page.evaluate(()=>bookRoom.room.hold(true));await seat.press('Enter');
 await page.waitForFunction(()=>document.querySelector('[data-book]').style.visibility==='hidden',null,{timeout:40000});if(!stand)return;
 const up=await page.evaluate(()=>{const r=bookRoom.room;for(let i=0;i<600&&r.state().busy;i++)r.walk(1/60);const s=r.state();return !s.seated&&!s.busy;});if(!up)throw new Error('did not get up from the desk');
 if(!hold)await page.evaluate(()=>bookRoom.room.hold(false));
}
// Sit down at the desk again, by Escape (or any other way given), stepped by hand so it takes no waiting. The room stays held or not, as it was.
export async function sitDown(page,how=()=>page.keyboard.press('Escape')){await how();await page.waitForFunction(()=>{const s=bookRoom.room.state();return s.seated;});await page.evaluate(()=>{const r=bookRoom.room;for(let i=0;i<600&&r.state().rise<1;i++)r.walk(1/60);});await seated(page);}
export const seated=page=>page.waitForFunction(()=>{const s=bookRoom.room.state();return s.seated&&!s.busy;},null,{timeout:15000});

export const hold=(page,on=true)=>page.evaluate(on=>bookRoom.room.hold(on),on);
// n steps of the room by hand, as frames of dt seconds; draw: each one is drawn too, as the running room does. Says where you are then.
export const step=(page,n=1,{draw=false,dt=1/60}={})=>page.evaluate(([n,draw,dt])=>{const r=bookRoom.room;window.roomClock??=performance.now()/1000%1000;for(let i=0;i<n;i++){r.walk(dt);if(draw)r.draw(roomClock+=dt);}return {x:r.you.x,y:r.you.y,z:r.you.z};},[n,draw,dt]);
// Step until this is so in the page (asked before the first step and after each): how many steps it took, or -1 if it never was within most.
// The stepped room's waitForFunction. fn runs in the page, with arg.
export const stepUntil=(page,fn,{most=900,draw=false,dt=1/60,arg}={})=>page.evaluate(([fn,most,draw,dt,arg])=>{const r=bookRoom.room,so=(0,eval)('('+fn+')');window.roomClock??=performance.now()/1000%1000;for(let i=0;;i++){if(so(arg))return i;if(i>=most)return -1;r.walk(dt);if(draw)r.draw(roomClock+=dt);}},[String(fn),most,draw,dt,arg]);
// Let the room run by itself (not held) for n frames of the page. A room that breaks while drawing by itself is taken away without a word, so it has to be there still.
export const frames=async(page,n=20)=>{if(!await page.evaluate(n=>new Promise(done=>{const f=()=>n-->0?requestAnimationFrame(f):done(!!bookRoom.room);requestAnimationFrame(f);}),n))throw new Error('the room broke while it ran by itself');};
// Put the person somewhere: any of x, y, z, yaw, pitch.
export const place=(page,where)=>page.evaluate(where=>{Object.assign(bookRoom.room.you,where);},where);
// A key event inside the page, without the browser's keyboard: type is keydown or keyup.
export const key=(page,type,code,more={})=>page.evaluate(([type,code,more])=>{dispatchEvent(new KeyboardEvent(type,{code,shiftKey:false,...more}));},[type,code,more]);
// Hold a real key down for n steps of the held room.
export async function walkKey(page,code,n,how){await page.keyboard.down(code);const at=await step(page,n,how);await page.keyboard.up(code);return at;}
// The errors that are the page's own: Cloudflare's visitor counter is blocked on the live site.
export const own=list=>list.filter(e=>!/cloudflareinsights/.test(e));
