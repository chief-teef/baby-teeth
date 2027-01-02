// The one command after a change to the room: npm run check. It looks at which files changed and runs only what those can break.
//   npm run check -- [--since=ref] [--only=room or test,...  (bath is the room, room-bath only the test)] [--all] [--budget] [--push] [--calm] [--plan]
// Changed = differs from where this branch left origin/main (or from --since), committed or not, plus new files. What then runs:
//   a file of one room (OWN in room-places.mjs; bath-way.js goes with bath.js)  -> that room's tests, all the limits, its places in the budget
//   scripts/room/x.mjs                                                         -> the room whose model it makes
//   other files of the room, shared/book, blog (the core)                      -> every room test, all the limits; the budget only with --budget
//   tests/room-x.mjs                                                           -> that test       nothing of the room -> npm test only (and test:server for worker/)
// --all: everything and the whole budget. The limits always count every place: what a place sends depends on the one before it. --push: the limits even when only a test changed, so the push has nothing left to test. --plan: say what would run, run nothing.
// dist-blog is built once and only when stale; with room-warm.mjs running, its server, browser and build are used. Every program's own words go to a log
// (path printed on failure). A room test that fails is tried once more and called flaky when it then passes.
// What passed is noted for exactly these files; scripts/hooks/pre-push asks with --passed and leaves out what was already done.
import fs from 'node:fs';import path from 'node:path';import {ROOT,note,git,lines,treeHash,site,run,tail,rel,secs} from './room-kit.mjs';import {PLACES,OWN} from './room-places.mjs';import {roomAt} from '../shared/book/room/rooms.js';
const flags=process.argv.slice(2),flag=n=>{const f=flags.find(f=>f===n||f.startsWith(n+'='));return f&&(f.slice(n.length+1)||true);};
if(flag('--passed')){const p=note('passed');if(p&&p.tree===treeHash())console.log([p.unit&&'unit',p.limits&&'limits'].filter(Boolean).join(' '));process.exit(0);}
// Files that belong to a room without being in OWN, and rooms whose test carries another room's name.
const ALSO={exit:['bubble','dark','den'],fish:['bubble']},TESTED={dark:'bubble',den:'carwash'},TOOLS=['budget','limits','places','speed','compare','check','warm','shot','kit','page'],ALONE=['controls','person'];
const TESTS=fs.readdirSync(path.join(ROOT,'tests')).flatMap(f=>(f.match(/^room-(.+)\.mjs$/)||[]).slice(1)).filter(n=>!TOOLS.includes(n));
const owners=stem=>{if(ALSO[stem])return ALSO[stem];let best='',rooms=[];for(const [r,files] of Object.entries(OWN))for(const f of [r,...files])if((stem===f||stem.startsWith(f+'-'))&&f.length>=best.length){if(f.length>best.length)rooms=[];best=f;if(!rooms.includes(r))rooms.push(r);}return rooms;};
// Without --since: what is new here since this branch left origin/main, not what others have published meanwhile.
const left=()=>{try{return git(['merge-base','origin/main','HEAD']).trim();}catch{return 'origin/main';}};
const since=flag('--since')||left(),files=flag('--all')||flag('--only')?[]:[...new Set([...lines(git(['diff','--name-only','--no-renames',since])),...lines(git(['ls-files','-o','--exclude-standard']))])];
const rooms=new Map(),tests=new Set(),why=[];let core=!!flag("--all"),limitsAll=core||!!flag("--push"),server=false;
const touch=(stem,f)=>{const rs=owners(stem);if(!rs.length){core=true;why.push(f);}for(const r of rs)(rooms.get(r)||rooms.set(r,new Set()).get(r)).add(stem);};
for(const f of files){let m;
 if(m=f.match(/^shared\/book\/room\/([^.\/]+)\./))touch(m[1],f);else if(m=f.match(/^scripts\/room\/([^.\/]+)\./))touch(m[1],f);
 else if(/^(shared\/book\/|blog\/)/.test(f)||/^tests\/(room-page|static-server)\.mjs$/.test(f)){core=true;why.push(f);}
 else if(/^tests\/room-(places\.mjs|limits\.)/.test(f))limitsAll=true;
 else if((m=f.match(/^tests\/room-(.+)\.mjs$/))&&TESTS.includes(m[1]))tests.add(m[1]);
 else if(/^worker\//.test(f))server=true;}
for(const o of String(flag('--only')||'').split(',').filter(Boolean)){const n=o.replace(/^room-|\.mjs$/g,'');if(TESTS.includes(n)&&(n!==o||!OWN[n]))tests.add(n);else if(owners(n).length)touch(n,o);else{console.error(`--only=${o}: not a room (${Object.keys(OWN).join(', ')}) and not a test (${TESTS.join(', ')}).`);process.exit(1);}}
// A room's tests: those named after one of its files. Only the ones named after what changed, when every changed file has one.
const roomOf=t=>owners(t)[0];if(core)TESTS.forEach(t=>tests.add(t));
else for(const [r,stems] of rooms){const mine=TESTS.filter(t=>roomOf(t)===(TESTED[r]||r)),named=s=>mine.filter(t=>s===t||s.startsWith(t+'-')),all=[...stems].every(s=>named(s).length);(all?[...stems].flatMap(named):mine).forEach(t=>tests.add(t));}
// A room's places: where you stand in it, and where its name is said (the doorway seen from the lawn). The lawn shows through every doorway.
const inRoom=(q,r)=>{const here=q[1]===null?'open':roomAt(q[1],q[2])?.id,words=[r,...OWN[r]].filter(w=>w.length>2);return here===r||words.some(w=>q[0].toLowerCase().includes(w))||r==='open'&&/back out|doorway|across/.test(q[0]);};
const wanted=core?PLACES:PLACES.filter(q=>[...rooms.keys()].some(r=>inRoom(q,r)));
// --only= of the limits and the budget splits at commas and place names have commas, so each place is asked for by the piece of its name that drags in the fewest others.
const words=list=>[...new Set(list.map(q=>q[0].split(',').map(s=>s.trim()).filter(Boolean).map(s=>[PLACES.filter(o=>o[0].includes(s)&&!list.includes(o)).length,-s.length,s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0][2]))].join(',');
const room=core||limitsAll||rooms.size>0||tests.size>0,limits=core||limitsAll||rooms.size?'all':null,budget=flag('--all')||flag('--budget')?'all':!core&&wanted.length?words(wanted):null;
const pool=[...tests].filter(t=>!ALONE.includes(t)).sort(),alone=[...tests].filter(t=>ALONE.includes(t)).sort();
console.log(`changed since ${flag('--since')||'origin/main'}: ${files.length} file${files.length===1?'':'s'}${core?`; core (${why.slice(0,3).join(', ')||'--all'}${why.length>3?', ...':''})`:''}${rooms.size?`; rooms: ${[...rooms.keys()].join(', ')}`:''}`);
console.log(`plan: npm test${server?' + test:server':''}${room?`; tests: ${[...pool,...alone].join(' ')||'none'}; limits: ${limits?'all places':'none'}; budget: ${budget==='all'?'all places':budget?wanted.length+' places':core?'left out (--budget)':'none'}`:'; nothing of the room changed'}`);
if(flag('--plan'))process.exit(0);
const began=Date.now(),tree=treeHash(),done=[],say=(name,state,s,more='')=>console.log(`${state.padEnd(6)} ${name.padEnd(18)} ${String(s).padStart(5)} s${more}`);
const step=async(name,args,{again=false,env,cmd,bad}={})=>{let r=await run(name,args,{env,cmd}),state='pass';const fails=r=>!r.ok||bad&&bad.test(fs.readFileSync(r.log,'utf8'));
 if(fails(r)){state='FAIL';if(again){fs.copyFileSync(r.log,r.log.replace(/\.log$/,'.first.log'));const s=await run(name,args,{env,cmd});if(!fails(s))state='flaky';r={...s,secs:(+r.secs+ +s.secs).toFixed(1)};}}
 say(name,state,r.secs,state==='flaky'?`   (failed once: ${rel(r.log.replace(/\.log$/,'.first.log'))})`:'');done.push({name,state,log:r.log});return state!=='FAIL';};
const npm=process.platform==='win32'?[process.env.ComSpec||'cmd.exe',['/c','npm']]:['npm',[]],unit=step('npm test',[...npm[1],'test'],{cmd:npm[0]}),serverTest=server?step('test:server',[...npm[1],'run','-s','test:server'],{cmd:npm[0]}):null;
let limitsOk=false;
if(room){const page=path.join(ROOT,'tests/room-page.mjs'),shared=fs.existsSync(page)&&/ROOM_WS/.test(fs.readFileSync(page,'utf8')),s=await site({browser:shared&&tests.size>0});
 if(s.built.built||!s.built.ok){say(s.warm?'build (warm)':'build',s.built.ok?'pass':'FAIL',s.built.secs);done.push({name:'build',state:s.built.ok?'pass':'FAIL',log:s.built.log});}
 if(s.built.ok)try{const env={ROOM_URL:s.url,...shared&&s.ws&&{ROOM_WS:s.ws}},calm=flag('--calm')?['--calm']:[],test=t=>step('room-'+t,[`tests/room-${t}.mjs`,s.url,...(ALONE.includes(t)?[]:calm)],{again:true,env});
  // At most three at once; the limits only count, so they share the time with the tests. Then the ones that need the computer to themselves.
  const jobs=[...limits?[()=>step('limits',['tests/room-limits.mjs',s.url,'low','--nobuild']).then(ok=>{limitsOk=ok;})]:[],...pool.map(t=>()=>test(t))];
  await Promise.all([0,1,2].map(async()=>{while(jobs.length)await jobs.shift()();}));for(const t of alone)await test(t);
  if(budget)await step('budget',['tests/room-budget.mjs',s.url,'low',...(budget==='all'?[]:['--only='+budget])],{bad:/OVER BUDGET/});
 }finally{await s.close();}}
const unitOk=await unit;await serverTest;
const failed=done.filter(d=>d.state==='FAIL'),flaky=done.filter(d=>d.state==='flaky');
for(const d of failed.slice(0,2))console.log(`\n${d.name} failed, the end of ${rel(d.log)}:\n${tail(d.log,failed.length>1?8:15)}`);if(failed.length>2)console.log('\nalso failed: '+failed.slice(2).map(d=>`${d.name} (${rel(d.log)})`).join(', '));
const same=treeHash()===tree;if(failed.length&&note('passed')?.tree===tree)note('passed',null);if(!failed.length&&same){const p=note('passed'),was=p?.tree===tree?p:{};note('passed',{tree,unit:!!(was.unit||unitOk),limits:!!(was.limits||limitsOk),when:new Date().toISOString()});}
const p=!failed.length&&same?note('passed'):null;
console.log(`${failed.length?'FAILED':'ALL FINE'}: ${done.length-failed.length} of ${done.length} steps passed${flaky.length?`, ${flaky.length} flaky`:''}, ${secs(began)} s.${!same?' Files changed while this ran, so nothing was noted for the push.':p?` A push of exactly this ${p.limits?'tests nothing again':'still runs all the limits (--push does them here)'}.`:''}`);
process.exit(failed.length?1:0);
