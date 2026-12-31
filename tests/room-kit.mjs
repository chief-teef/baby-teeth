// What room-check.mjs, room-warm.mjs and room-shot.mjs share: where they keep their notes, what the files look like right now (as one hash),
// building dist-blog only when it is stale, finding a running room-warm.mjs, and one browser.
// Notes and logs live in node_modules/.cache/room-check/<this checkout>/ : git ignores it, and node_modules is one folder shared by every checkout, hence the name.
import {chromium} from '@playwright/test';import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {spawn,spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {serveBuild} from './static-server.mjs';
export const ROOT=fs.realpathSync(fileURLToPath(new URL('..',import.meta.url))),sha=s=>createHash('sha1').update(s).digest('hex');
export const CACHE=path.join(ROOT,'node_modules/.cache/room-check',path.basename(ROOT)+'-'+sha(ROOT.toLowerCase()).slice(0,6)),LOGS=path.join(CACHE,'logs');fs.mkdirSync(LOGS,{recursive:true});
export const rel=f=>path.relative(ROOT,f).replace(/\\/g,'/'),secs=since=>((Date.now()-since)/1000).toFixed(1);
export const note=(n,v)=>{const f=path.join(CACHE,n);if(v===undefined)try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch{return null;}if(v===null)fs.rmSync(f,{force:true});else fs.writeFileSync(f,JSON.stringify(v));};
// git, without what a hook hands down about which repository it is in.
const ENV=Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^GIT_/.test(k)));
export const git=(args,input)=>{const r=spawnSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:1<<28,input,env:ENV});if(r.status)throw Error(`git ${args.join(' ')}: ${r.stderr}`);return r.stdout;},lines=s=>s.split('\n').filter(Boolean);
// One hash for what these paths hold on disk right now: committed or not makes no difference, so it stays the same over a commit.
export function hashOf(paths=[]){const at=new Map(lines(git(['ls-files','-s','--',...(paths.length?paths:['.'])])).map(l=>{const [meta,f]=l.split('\t');return [f,meta.split(' ')[1]];}));
 const loose=[...new Set(lines(git(['ls-files','-m','-o','-d','--exclude-standard','--',...(paths.length?paths:['.'])])))],here=loose.filter(f=>fs.existsSync(path.join(ROOT,f))&&fs.statSync(path.join(ROOT,f)).isFile());
 for(const f of loose)at.delete(f);if(here.length)lines(git(['hash-object','--stdin-paths'],here.join('\n')+'\n')).forEach((h,i)=>at.set(here[i],h));return sha([...at].sort((a,b)=>a[0]<b[0]?-1:1).map(e=>e.join(' ')).join('\n'));}
// What the blog build reads (scripts/build.mjs blog, blog/astro.config.mjs).
export const FEEDS=['blog','shared','public','config','content','media','scripts/build.mjs','scripts/verify-notebook.mjs','package-lock.json'].filter(f=>fs.existsSync(path.join(ROOT,f)));
export const buildHash=()=>hashOf(FEEDS),treeHash=()=>hashOf(),stamp=()=>{try{return fs.statSync(path.join(ROOT,'dist-blog/index.html')).mtimeMs;}catch{return 0;}};
// Fresh: these files were built here, and nothing else (a plain npm run build:blog, tests/blog-build.mjs) has written dist-blog since.
export const fresh=(h=buildHash())=>{const b=note('built');return b?.hash===h&&!!b.at&&b.at===stamp();};
// Runs a program with everything it says going to a log. -> {ok, secs, log}
export function run(name,args,{env={},cmd=process.execPath}={}){const log=path.join(LOGS,name.replace(/\W+/g,'-')+'.log'),out=fs.openSync(log,'w'),began=Date.now();
 return new Promise(done=>{const c=spawn(cmd,args,{cwd:ROOT,env:{...ENV,...env},stdio:['ignore',out,out],windowsHide:true});c.on('error',e=>{fs.writeSync(out,String(e));done({ok:false,secs:secs(began),log});});c.on('close',code=>{fs.closeSync(out);done({ok:code===0,secs:secs(began),log});});});}
export const tail=(log,n=15)=>fs.readFileSync(log,'utf8').trimEnd().split('\n').filter(l=>l.trim()).slice(-n).map(l=>'   '+(l.length>300?l.slice(0,300)+'...':l)).join('\n');
// Builds dist-blog when what feeds it has changed since the last build made here. -> {ok, built, secs, log}
export async function build(force){const h=buildHash();if(!force&&fresh(h))return {ok:true,built:false,secs:'0.0'};note('built',null);const r=await run('build',['scripts/build.mjs','blog']);if(r.ok&&buildHash()===h)note('built',{hash:h,at:stamp(),when:new Date().toISOString()});return {...r,built:true};}
// A running room-warm.mjs, or null. It answers itself, so a note left behind by one that died is not believed.
export async function warm(){const w=note('warm');if(!w)return null;try{const r=await fetch(w.url+'__warm/ping',{signal:AbortSignal.timeout(2000)}),j=await r.json();if(j.pid===w.pid)return w;}catch{}note('warm',null);return null;}
const EXE=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
export const BROWSER={...EXE&&{executablePath:EXE},headless:true,args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=d3d11']};
// The site and, when asked, a browser to share: room-warm's when it runs (it builds on its own), else a fresh build check, a server and a browser of our own.
// -> {url, ws, warm, built:{ok,built,secs,log}, close}
export async function site({browser=false}={}){const w=await warm();
 if(w){const began=Date.now(),r=await fetch(w.url+'__warm/ready').then(r=>r.json()).catch(e=>({ok:false,error:String(e)}));return {url:w.url,ws:w.ws,warm:true,built:{ok:r.ok,built:r.built,secs:secs(began),log:path.join(LOGS,'build.log')},close:async()=>{}};}
 const built=await build();if(!built.ok)return {built,close:async()=>{}};const s=await serveBuild(path.join(ROOT,'dist-blog')),b=browser?await chromium.launchServer(BROWSER):null;
 return {url:s.url,ws:b?.wsEndpoint(),warm:false,built,close:async()=>{await b?.close();s.server.closeAllConnections?.();await s.close();}};}
// The room's page with the person standing: tests/room-page.mjs does it when it is there, else this does. -> {page, errors, close}
export async function openRoom({url,ws,viewport={width:1200,height:760},calm=false}){const theirs=path.join(ROOT,'tests/room-page.mjs');
 if(fs.existsSync(theirs)){if(ws)process.env.ROOM_WS=ws;process.env.ROOM_URL=url;return (await import('./room-page.mjs')).openRoom({url,viewport,getUp:true,calm,args:BROWSER.args});}
 const b=ws?await chromium.connect(ws):await chromium.launch(BROWSER),errors=[],page=await b.newPage({viewport,reducedMotion:calm?'reduce':'no-preference'});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.bookRoom);await page.locator('.room-seat').click();await page.waitForFunction(()=>{const s=bookRoom.room?.state();return s&&!s.seated&&!s.busy;},null,{timeout:120000});
 return {page,errors,url,close:()=>b.close()};}
