// The mermaid room's stone walls and its fireflies: node --test tests/mermaid-air.test.js
import test from 'node:test';import assert from 'node:assert/strict';
import {pile} from '../shared/book/room/mermaid-wall.js';import {flyAt,FLIES} from '../shared/book/room/mermaid-flies.js';import {MER,WATER} from '../shared/book/room/mermaid-way.js';import {MERZ} from '../shared/book/room/shaders.js';
test('a wall of big blocks covers its piece of wall, 18 triangles a block, and never leaves it',()=>{const d=[];pile(d,{O:[2,1,3],U:[1,0,0],V:[0,1,0],N:[0,0,1],w:8,h:5,kind:6,seed:4});
 assert.equal(d.length%(7*3*18),0);let x0=9,x1=-9,y0=9,y1=-9,deep=0,joints=0;for(let i=0;i<d.length;i+=7){x0=Math.min(x0,d[i]);x1=Math.max(x1,d[i]);y0=Math.min(y0,d[i+1]);y1=Math.max(y1,d[i+1]);assert.ok(d[i+2]>=3&&d[i+2]<3.35);deep=Math.max(deep,d[i+2]-3);
  const l=Math.hypot(d[i+3],d[i+4],d[i+5]);assert.ok(Math.abs(l-1)<1e-6||Math.abs(l-.16)<1e-6);if(l<.5){joints++;assert.equal(d[i+2],3);}assert.ok(d[i+6]>=6&&d[i+6]<6.45);}
 assert.ok(Math.abs(x0-2)<1e-9&&Math.abs(x1-10)<1e-9&&Math.abs(y0-1)<1e-9&&Math.abs(y1-6)<1e-9);assert.ok(deep>.1&&joints>0);});
test('the same seed lays the same wall',()=>{const a=[],b=[],o={O:[0,0,0],U:[0,0,1],V:[0,1,0],N:[-1,0,0],w:5,h:3,kind:6,seed:9};pile(a,o);pile(b,o);assert.deepEqual(a,b);});
test('every firefly stays inside the room and over the water, whenever you look',()=>{let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<FLIES*20;i++){const a=[rnd(),rnd(),rnd(),rnd()],b=[rnd(),rnd(),rnd(),rnd()];for(const t of [0,4,37.5,900,86400]){const [x,y,z]=flyAt(a,b,t);assert.ok(x>MER.x1+.1&&x<MER.x0+.3,`x ${x}`);assert.ok(Math.abs(z-MERZ)<MER.half-.1,`z ${z}`);assert.ok(y>WATER+.1&&y<4);}}});
