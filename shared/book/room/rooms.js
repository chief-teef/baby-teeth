// Every room there is, as a list of plain objects. room.js walks through this list and does the rest by itself: it draws a room only while you are in it or see
// it through its doorway, lets it sleep otherwise, tries it out before you get up, and finds the quality this device manages in it (quality.js).
// To add a room: write its own file, put one entry here, and add its places and files to tests/room-places.mjs (PLACES and OWN).
//  id      its name.
//  has     is this place (x, z) in it? The first entry that says yes counts; the endless room is last and has everything else.
//  door    the doorway to the endless room: which wall (side, 1 right or -1 left) and where along it (z). Without one the endless room can't be seen from there.
//  way     what the endless room is seen through besides the doorway, from inside: [x, half its width, height] of each narrower place on the way to it.
//  back    the doorway you start from when you sit down in there, if it isn't its own door.
//  beyond  the room you look out through from here, while the way to it is open (its painter says so: open).
//  yard    outdoors: no walls hide what is beside its doorway, so the endless room is kept inside the doorway's box.
//  apart   it is a world of its own, far off: nothing of the endless room is drawn with it. sky: the color behind everything.
//  floor   how high the ground is.
//  warm    where to try it out while everything loads: [x, z]; you look away from the endless room, or as a third number says (yaw). Put the dearest view in.
//  draw    paints it, from the front to the back. over: what is seen through (bubbles, mist) and comes after everything else. through: how it is drawn when seen
//          through its doorway, or mirrored in its own floor, if that is not just draw.
//  gloss   the floor shines: back, the color where nothing stands over it, and always, if it stays when the glow is given up for speed.
//  late    whoever stands in here is painted after the room instead of before it: the stars on the bubble room's floor lie a hair above it and would cover the soles.
//  step    moves it on by a moment. catchUp: how many seconds of that it makes up for, at most, when it wakes up. rest: does everything
//          in it stand still? Only then may it fall asleep.
//  keeps   rooms that stay awake while you are in this one. The neon floor's give also lowers the camera a little in the bath.
//  budget  the most it may cost, in ms on the weak chip at the finest quality. tests/room-budget.mjs says so when a place costs more.
// a holds what a painter needs (set, inView, eye, t ...), and every module by its name (castle, soap ...).
import {HALF,DOOR,BATHZ,MERZ,BEDZ,CROSSZ,POOLZ,WASHZ} from './shaders.js';
import {HALL,ROOM} from './castle.js';
import {HALL as SOAPHALL,EXIT,DARK,TABLE,isDark} from './exit.js';
import {isBath,HALLWAY,BATH} from './bath-way.js';
import {isBed,WAY as BEDWAY,ROOM as BEDROOM} from './bed-way.js';
import {isCross,WAY as CROSSWAY,ROOM as CROSSROOM} from './cross-way.js';
import {isStar,shore,WAY as STARWAY,ROOM as STARROOM} from './star-way.js';
import {isWash,isDen,DENSET,HOUSE} from './car-wash-way.js';import {deadFloor} from './car-wash-dead.js';
import {isMermaid,bed,WAY,MER} from './mermaid-way.js';
import {isBelow,ground,LAND} from './below.js';
import {isBounce,MIDDLE} from './bounce.js';
import {COUCH} from './couch-rig.js';
const Z=DOOR.z,IN=HALF+DOOR.deep,airs=a=>{a.mist('den');a.light('den');a.specks(3);};
export const ROOMS=[
 {id:'pit',apart:true,sky:[.009,.004,.028],back:{side:1,z:Z},has:x=>isBounce(x),floor:(x,z,a)=>a.bounce.floor(x,z),warm:[[MIDDLE.x,MIDDLE.z]],budget:27,
  draw(a){a.bounce.draw(a.set);a.mist('pit');a.light('pit');}},
 {id:'hill',apart:true,back:{side:1,z:Z},has:x=>isBelow(x),floor:(x,z)=>ground(x,z),warm:[[LAND.x,LAND.z]],budget:18,
  draw(a){a.below.draw(a);a.light('hill');a.mist('hill');a.specks(1);}},
 {id:'bath',door:{side:1,z:BATHZ},way:[[IN,DOOR.half,DOOR.h],[HALLWAY.x1,HALLWAY.half,HALLWAY.h]],has:isBath,floor:()=>0,warm:[[HALF+4,BATHZ],[BATH.x0+1.5,BATHZ]],budget:24,keeps:['neon'],
  gloss:{back:[.06,.04,.14]},rim:a=>a.bath.rim(),draw:a=>a.bath.draw(a)},
 {id:'bedroom',door:{side:1,z:BEDZ},way:[[IN,DOOR.half,DOOR.h],[BEDWAY.x1,BEDWAY.half,BEDWAY.h]],has:isBed,floor:()=>0,warm:[[HALF+4,BEDZ],[BEDROOM.x0+1.5,BEDZ]],budget:18,
  rim:a=>a.bedroom.rim(),draw:a=>a.bedroom.draw(a)},
 {id:'crosses',door:{side:1,z:CROSSZ},way:[[IN,DOOR.half,DOOR.h],[CROSSWAY.x1,CROSSWAY.half,CROSSWAY.h]],has:isCross,floor:()=>0,warm:[[HALF+4,CROSSZ],[CROSSROOM.x0+1.5,CROSSZ]],budget:24,
   rim:a=>a.crosses.rim(),draw:a=>a.crosses.draw(a),step:(dt,a)=>a.crosses.step(dt,a.you,a.still()),over:a=>a.crosses.over(a),through(a){a.crosses.draw(a);a.crosses.over(a);}},
 // Before the dark room and the bubble room, which claim everything left of the wall.
 {id:'mermaid',door:{side:-1,z:MERZ},way:[[-IN,DOOR.half,DOOR.h],[WAY.x1,WAY.half,WAY.h]],has:isMermaid,floor:bed,warm:[[-HALF-4,MERZ],[MER.x0-1.5,MERZ]],budget:24,
  rim:a=>a.mermaid.rim(),draw:a=>a.mermaid.draw(a)},
 {id:'starpool',door:{side:-1,z:POOLZ},way:[[-IN,DOOR.half,DOOR.h],[STARWAY.x1,STARWAY.half,STARWAY.h]],has:isStar,floor:shore,warm:[[-HALF-4,POOLZ],[STARROOM.x0-1.5,POOLZ]],budget:24,
  rim:a=>a.starpool.rim(),draw:a=>a.starpool.draw(a),step:(dt,a)=>a.starpool.step(dt,a.you,a.still()),over:a=>a.starpool.over(a),through(a){a.starpool.draw(a);a.starpool.over(a);}},
 // The small copy of the dark room, behind the strips in the car wash. Whoever goes through them sees both at once (open).
 {id:'den',beyond:'carwash',back:{side:-1,z:WASHZ},sky:[.03,.008,.03],has:isDen,floor:()=>0,warm:[[DENSET.TABLE.x+1.9,DENSET.TABLE.z]],budget:15,
  draw:a=>a.carwash.draw(a),over(a){if(a.carwash.open(a))a.carwash.over(a);airs(a);}},
 {id:'carwash',door:{side:-1,z:WASHZ},way:[[-IN,DOOR.half,DOOR.h]],yard:true,has:isWash,floor:deadFloor,warm:[[-HALF-1.2,WASHZ],[-HALF-HOUSE.u+5,WASHZ]],budget:24,
  gloss:{back:[.10,.07,.12]},rim:a=>a.carwash.rim(),draw:a=>a.carwash.draw(a),over(a){a.carwash.over(a);if(a.carwash.open(a))airs(a);},through(a){a.carwash.draw(a);if(!(a.sheen<0))a.carwash.over(a,true);}},
 {id:'neon',door:{side:1,z:Z},way:[[IN,DOOR.half,DOOR.h],[HALL.x1,HALL.half,HALL.h]],has:x=>x>HALF,floor:(x,z,a)=>a.castle.floorAt(x,z),warm:[[HALF+6,Z],[ROOM.x0+2,Z]],budget:24,catchUp:1.5,
  gloss:{back:[.06,.04,.14]},rim:a=>a.castle.rim(),draw:a=>a.castle.draw(a),step:(dt,a)=>a.castle.step(dt,a.you,a.still()),rest:a=>Object.values(a.castle.moves()).flat().every(n=>Math.abs(n)<1e-7)},
 {id:'dark',back:{side:-1,z:Z},has:isDark,floor:(x,z,a)=>a.soap.floorAt(x,z),warm:[[TABLE.x+2,TABLE.z]],budget:15,
  draw:a=>a.soap.draw(a),over(a){a.soap.air(a);a.mist('dark');a.light('dark');a.specks(2);}},
 {id:'bubble',door:{side:-1,z:Z},way:[[-IN,DOOR.half,DOOR.h],[SOAPHALL.x1,SOAPHALL.half,SOAPHALL.h]],has:x=>x<-HALF,floor:(x,z,a)=>a.soap.floorAt(x,z),warm:[[-HALF-10,Z]],budget:24,
  gloss:{back:[.5,.36,.4],always:true},late:true,rim:a=>a.soap.rim(),draw:a=>a.soap.draw(a),through(a){a.soap.draw(a);a.soap.air(a);},
  over(a){a.soap.air(a);if(a.eye[0]<-HALF-6&&a.inView(EXIT.x,EXIT.h/2,DARK.z0,1.4))a.specks(2);}},
 {id:'open',has:()=>true,floor:(x,z,a)=>x<-HALF?a.soap.floorAt(x,z):a.castle.floorAt(x,z),warm:[[HALF-3,Z],[-HALF+3.6,COUCH.z,-Math.PI/2]],budget:18}];
export const DOORS=ROOMS.filter(r=>r.door);
export const roomAt=(x,z)=>ROOMS.find(r=>r.has(x,z));
// The doorway that leads back to the endless room from here.
export const wayOut=(x,z)=>{const r=roomAt(x,z);return r.door||r.back||{side:Math.sign(x),z:Z};};
// Runs step() for every room that is awake. A room nobody is in or sees sleeps; when it wakes up it first makes up for a little of what it missed, so nothing in it jumps.
export function createSleep(rooms=ROOMS){const slept=new Map(rooms.map(r=>[r,0]));
 return (dt,a,awake)=>{for(const r of rooms){if(!r.step)continue;if(!awake(r)&&(!r.rest||r.rest(a))){slept.set(r,slept.get(r)+dt);continue;}
  for(let left=Math.min(slept.get(r),r.catchUp||0);left>1e-6;){const d=Math.min(.05,left);r.step(d,a);left-=d;}slept.set(r,0);r.step(dt,a);}};}
