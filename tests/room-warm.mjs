// Keeps the room ready while you work on it: serves dist-blog, keeps one browser open, and builds the blog again whenever a file that feeds it changes.
//   node tests/room-warm.mjs            start it once, in the background; it says its address, then one line for every build
//   node tests/room-warm.mjs --stop     stop the one that runs        --status   say whether one runs
// room-check.mjs and room-shot.mjs find it by themselves (through a note in the cache folder, see room-kit.mjs) and work without it too.
import {chromium} from '@playwright/test';import fs from 'node:fs';import path from 'node:path';import {serveBuild} from './static-server.mjs';import {ROOT,FEEDS,BROWSER,LOGS,note,warm,build,fresh,rel} from './room-kit.mjs';
const arg=process.argv[2],old=await warm();
if(arg==='--stop'){if(!old)console.log('warm: none was running');else{await fetch(old.url+'__warm/stop').catch(()=>{});for(let i=0;i<50&&note('warm');i++)await new Promise(r=>setTimeout(r,100));if(note('warm')){try{process.kill(old.pid);}catch{}note('warm',null);}console.log('warm: stopped');}process.exit(0);}
if(arg==='--status'||old){console.log(old?`warm: running at ${old.url} (pid ${old.pid})`:'warm: not running');process.exit(0);}
const s=await serveBuild(path.join(ROOT,'dist-blog')),[serve]=s.server.listeners('request'),browser=await chromium.launchServer(BROWSER),me={pid:process.pid,url:s.url,ws:browser.wsEndpoint()};
// One build at a time; pages asked for meanwhile wait for it, so nobody gets half a site.
let queue=Promise.resolve({ok:true}),timer=null,stopping=false;
const make=()=>queue=queue.then(async()=>{if(fresh())return {ok:true,built:false};const r=await build();console.log(r.ok?`warm: built in ${r.secs} s`:`warm: BUILD FAILED after ${r.secs} s, see ${rel(r.log)}`);return {ok:r.ok,built:true};}).catch(e=>({ok:false,error:String(e)}));
const settled=async()=>{if(timer){clearTimeout(timer);timer=null;}return make();};
async function stop(){if(stopping)return;stopping=true;note('warm',null);await browser.close().catch(()=>{});s.server.closeAllConnections?.();process.exit(0);}
s.server.removeAllListeners('request');s.server.on('request',async(req,res)=>{const json=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o));};
 if(req.url==='/__warm/ping')return json(me);if(req.url==='/__warm/ready')return json(await settled());if(req.url==='/__warm/stop'){json({ok:true});return setTimeout(stop,50);}
 await queue;serve(req,res);});
const changed=()=>{clearTimeout(timer);timer=setTimeout(()=>{timer=null;make();},400);};
for(const f of FEEDS){const full=path.join(ROOT,f),dir=fs.statSync(full).isDirectory();fs.watch(dir?full:path.dirname(full),{recursive:dir},(e,name)=>{if(dir?!/(^|[\\/])\.astro([\\/]|$)/.test(name||''):name===path.basename(f))changed();});}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
await make();note('warm',me);console.log(`warm: ${me.url} (pid ${me.pid}); stop with: node tests/room-warm.mjs --stop; logs in ${rel(LOGS)}`);
