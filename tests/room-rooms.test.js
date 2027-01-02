// Every room has to be filled in completely, so the room can let it sleep, try it out and keep it fast. Each message says what to do.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
import {ROOMS,roomAt} from '../shared/book/room/rooms.js';import {HALF} from '../shared/book/room/shaders.js';import {PLACES,OWN,SHARED} from './room-places.mjs';
const DIR=fileURLToPath(new URL('../shared/book/room/',import.meta.url)),plain=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$|([;{}),]\s*)\/\/ .*$/gm,'$1'),FILES=fs.readdirSync(DIR).filter(f=>f.endsWith('.js')).map(f=>[f,plain(fs.readFileSync(DIR+f,'utf8'))]);
const none=(bad,what)=>assert.ok(!bad.length,'\n'+bad.join('\n')+'\n'+what);
test('every room in rooms.js is filled in',()=>{const is={id:v=>typeof v==='string'&&v,has:v=>typeof v==='function',floor:v=>typeof v==='function',warm:v=>Array.isArray(v)&&v.length&&v.every(p=>(p.length===2||p.length===3)&&p.every(Number.isFinite)),budget:v=>v>0&&v<=40,draw:v=>typeof v==='function'},bad=[];
 // The endless room is painted by room.js itself, so it has no draw.
 for(const r of ROOMS)for(const k in is)if(!(k==='draw'&&r.id==='open')&&!is[k](r[k]))bad.push(`The room "${r.id||'without a name'}" has no proper "${k}".`);
 none(bad,'Add it to that room in shared/book/room/rooms.js; the top of that file says what each one means. A budget is the ms it may cost on the weak chip, 40 at the very most.');
 none(ROOMS.map(r=>r.id).filter((n,i,a)=>a.indexOf(n)!==i).map(n=>`Two rooms are called "${n}".`),'Give each room in rooms.js its own id.');
 assert.equal(ROOMS.at(-1).id,'open','The endless room ("open") has to stay last in rooms.js, because it takes every place that no other room wants.');});
test('a room is tried out inside itself',()=>none(ROOMS.flatMap(r=>(r.warm||[]).filter(([x,z])=>roomAt(x,z)?.id!==r.id).map(([x,z])=>`"warm" of the room "${r.id}" has the place ${x}, ${z}, which is in "${roomAt(x,z)?.id}".`)),'Put a place inside the room itself there, or an earlier room in the list takes this one\'s place.'));
test('a room behind a doorway says how the endless room is seen from it',()=>none(ROOMS.filter(r=>r.door&&!(Array.isArray(r.way)&&r.way.length&&r.way.every(w=>w.length===3&&w.every(Number.isFinite)))).map(r=>`The room "${r.id}" has a door but no "way".`),'Add way:[[x, half its width, height], ...] in rooms.js, one for each narrower place between the room and the endless room. Without it everything outside is drawn all the time.'));
test('every room has a place where its speed is checked',()=>{const at=PLACES.map(([n,x,z])=>[n,x===null?roomAt(0,9):roomAt(x,z),x]);
 none(ROOMS.filter(r=>r.id!=='open'&&!at.some(a=>a[1]===r)).map(r=>`Nobody checks the speed of the room "${r.id}".`),'Add at least one line for it to PLACES in tests/room-places.mjs, best where the most of it is in view, then run: npm run test:speed');
 none(at.filter(([,r,x])=>!r||r.id==='open'&&Math.abs(x)>HALF).map(([n])=>`The place "${n}" is in no room.`),'Correct its x and z in tests/room-places.mjs, or "has" of its room in rooms.js.');
 none(at.map(a=>a[0]).filter((n,i,a)=>a.indexOf(n)!==i).map(n=>`Two places are called "${n}".`),'Give each place in tests/room-places.mjs its own name.');});
test('every file that paints belongs to a room',()=>{const all=[...Object.values(OWN).flat(),...SHARED],shaders=FILES.find(f=>f[0]==='shaders.js')[1];
 none(FILES.filter(([f,t])=>/gl_Position|out vec4/.test(t)&&!all.includes(f.slice(0,-3))).map(([f])=>`${f} paints something, but nobody knows for which room.`),'Add it to OWN in tests/room-places.mjs, behind its room. Then the speed check notices when it is painted while that room can\'t be seen. Only what works in several rooms goes to SHARED.');
 none(ROOMS.filter(r=>!OWN[r.id]?.length).map(r=>`The room "${r.id}" has no files in OWN.`),'Add them in tests/room-places.mjs.');
 none(all.filter(n=>!FILES.some(([f])=>f===n+'.js')&&!shaders.includes('const '+n.toUpperCase()+'=[')).map(n=>`${n}.js is gone, but tests/room-places.mjs still names it.`),'Take it out there, or put the new name.');});
// A unit is a place on the chip that holds one picture. Two pictures on one unit push each other out: wrong colors, or a picture sent again in every frame.
test('no two pictures share a texture unit',()=>{const has=[],odd=[],claim=(n,f,what)=>has.push([+n,f+(what?' '+what:'')]);for(const [f,t] of FILES){
  const own=t.match(/\bUNIT=(\d+)\b(?!\.)/)?.[1];if(/TEXTURE0\+UNIT\b/.test(t)){if(own)claim(own,f);else odd.push(`${f} uses UNIT, but it isn't a plain number.`);}
  for(const m of t.matchAll(/\bload\(([^(){}]+?),(\d+),(?:true|false)/g))claim(m[2],f,m[1]);for(const m of t.matchAll(/\bpicture\(gl,(\d+),/g))claim(m[1],f,'picture');
  for(const m of t.matchAll(/activeTexture\(gl\.TEXTURE([1-9]\d*|0(?!\+))\);gl\.bindTexture\(/g))claim(m[1],f);
  for(const m of t.matchAll(/\bcreateBake\([^)]*?\bunit:\s*([\w.]+)/g)){if(/^\d+$/.test(m[1]))claim(m[1],f,'createBake');else if(!/^UNITS\.\w+$/.test(m[1]))odd.push(`${f} bakes a picture onto "${m[1]}".`);}
  if(f==='bake.js')for(const m of t.match(/UNITS=\{([^}]*)\}/)[1].matchAll(/(\w+):(\d+)/g))claim(m[2],f,m[1]);
  // room.js, light.js and bake.js have helpers that are handed the number; everyone else has to write it down.
  for(const m of t.matchAll(/activeTexture\(([^)]*)\)/g))if(!/^gl\.TEXTURE(\d+|0\+UNIT|0\+UNITS\.\w+)$/.test(m[1])&&!(m[1]==='gl.TEXTURE0+unit'&&['room.js','light.js','bake.js'].includes(f)))odd.push(`${f} picks its unit with "${m[1]}".`);}
 const baked=FILES.flatMap(([f,t])=>[...t.matchAll(/\bcreateBake\([^)]*?\bunit:UNITS\.(\w+)/g)].map(m=>[m[1],f]));
 none(odd,'Write the unit as a plain number (const UNIT=26) or as a name in UNITS in bake.js, so it can be checked that nobody else has it.');
 assert.ok(has.length>20,'This test no longer finds the units in shared/book/room; correct the patterns in tests/room-rooms.test.js.');
 // All units are taken, so these take turns: allowed only while each binds its own picture again at the start of its draw().
 const TURNS={30:['car-wash.js','fairy.js','frames.js','raia.js']},turns=n=>{const who=has.filter(h=>h[0]===n).map(h=>h[1]);return !!TURNS[n]&&who.length===TURNS[n].length&&who.every(f=>TURNS[n].includes(f)&&/\n\s*draw\((?:(?!drawElements|drawArrays|\n\s*shade\()[\s\S])*?activeTexture\(gl\.TEXTURE0\+UNIT\);gl\.bindTexture\(/.test(FILES.find(q=>q[0]===f)[1]));};
 // The first of these only needs its unit while the room loads: merge() copies its picture elsewhere, and hang() then puts the other's there for good.
 const AFTER={29:['cross.js','star.js']},handed=n=>{const who=has.filter(h=>h[0]===n).map(h=>h[1]),of=f=>FILES.find(q=>q[0]===f)[1];return !!AFTER[n]&&who.every(f=>AFTER[n].includes(f))&&/crosses\.merge\(\);starpool\.hang\(\);/.test(of('room.js'))&&!/\n\s*draw\([\s\S]*\bUNIT\b/.test(of('cross.js'))&&/\n\s*hang\(\)\{gl\.activeTexture\(gl\.TEXTURE0\+UNIT\)/.test(of('star.js'));};
 const free=[...Array(32).keys()].filter(n=>!has.some(h=>h[0]===n)),what=`Free units: ${free.join(', ')||'none, so put pictures together into one'}.`;
 none([...new Set(has.map(h=>h[0]))].filter(n=>has.filter(h=>h[0]===n).length>1&&!turns(n)&&!handed(n)).map(n=>`Unit ${n} is used by ${has.filter(h=>h[0]===n).map(h=>h[1]).join(' and by ')}.`),what+' Give the new one a free unit.');
 none(baked.filter(([n],i)=>baked.findIndex(b=>b[0]===n)!==i).map(([n,f])=>`${f} bakes onto UNITS.${n}, which another picture already has.`),'Add a new name to UNITS in bake.js. '+what);
 none(has.filter(h=>h[0]>31).map(h=>`${h[1]} uses unit ${h[0]}, but there are only 0 to 31.`),what);});
// One loop drives everything. A second one would go on while the room sleeps or while you sit at the desk, and nobody would see what it costs.
test('only room.js runs a frame loop',()=>{const allowed={'room.js':{requestAnimationFrame:Infinity},'index.js':{setInterval:1}},bad=[];
 for(const [f,t] of FILES)for(const n of ['requestAnimationFrame','setInterval','setAnimationLoop','requestVideoFrameCallback','requestIdleCallback']){const k=t.split(new RegExp('\\b'+n+'\\b')).length-1;if(k>(allowed[f]?.[n]||0))bad.push(`${f} starts a loop of its own (${n}).`);}
 none(bad,'Take it out and move the thing from "step" or "draw" of its room in rooms.js; room.js calls those once a frame, and only while the room can be seen.');});
