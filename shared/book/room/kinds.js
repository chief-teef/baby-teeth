// One shader text that can paint every kind of surface in a room is easy to write but slow to run: the weak chips carry all of it along for every
// dot. Here it becomes a small painter for each kind (kind is then a fixed number, and the rest of the text falls away), with the same picture.
// Where things stand behind each other, before() first notes only how far off everything is, so nothing is painted that something else then covers.
import {samplers} from './bake.js';
const steady=v=>v.replace('void main(){','invariant gl_Position;void main(){');
// pair: the shader texts, with a "flat in int kind;" in the second. groups: which kinds go together, in the order they are drawn. maps: baked pictures they read, by name (bake.js). before: false when before() is never called, which saves a painter.
export function createKinds({gl,program},[V,F],groups,maps={},before=true){const v=steady(V),plain=before&&program(v,'void main(){}'),parts=groups.map(kinds=>({kinds,p:program(v,kinds.length>1?F:F.replace('flat in int kind;',`const int kind=${kinds[0]};`)),from:0,n:0}));let all=0;
 return {
  // Puts the triangles of a kind next to each other. of(i): the kind of corner i of the list.
  sort(ix,of){const lists=parts.map(()=>[]);for(let i=0;i<ix.length;i+=3){const k=Math.round(of(ix[i]));lists[parts.findIndex(p=>p.kinds.includes(k))].push(ix[i],ix[i+1],ix[i+2]);}lists.forEach((l,i)=>{parts[i].from=all;parts[i].n=l.length;all+=l.length;});return new Uint32Array(lists.flat());},
  // set: room.js's own, more(u): what this room's shaders need besides. The list must be bound.
  before(set,more){set(plain);more(plain.u);gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,all,gl.UNSIGNED_INT,0);gl.colorMask(true,true,true,true);},
  draw(set,more,want=()=>true){for(const {kinds,p,from,n} of parts)if(n&&want(kinds[0])){set(p);samplers(gl,p,maps);more(p.u);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from*4);}}};}
// Corners that are the same in every number become one, so the chip works each out once. size: how many numbers a corner has. Gives those that are left, and the list of triangles.
export function joined(d,size){const all=new Float32Array(d),bits=new Uint32Array(all.buffer),n=all.length/size,ix=new Uint32Array(n),table=new Int32Array(1<<Math.ceil(Math.log2(n*2+2))).fill(-1),mask=table.length-1;let kept=0;
 for(let i=0;i<n;i++){let h=0;for(let k=0;k<size;k++)h=Math.imul(h^bits[i*size+k],0x9E3779B1)^h>>>15;for(let s=h&mask;;s=s+1&mask){const at=table[s];if(at<0){table[s]=kept;if(kept!==i)bits.copyWithin(kept*size,i*size,i*size+size);ix[i]=kept++;break;}let same=true;for(let k=0;k<size&&same;k++)same=bits[at*size+k]===bits[i*size+k];if(same){ix[i]=at;break;}}}
 return {data:all.slice(0,kept*size),ix};}
