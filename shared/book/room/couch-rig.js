// Where the torn couch stands: against the left-hand wall, across from the DJ and DOWN metres further along towards the mermaid room's doorway, facing the far wall. x, z: its middle; wide, deep: half of what it takes up.
// Darren, Bung Bung, the flower table, the smoke, the seats, the shadows and the worn grass all hang off COUCH, so this one number moves the whole corner.
export const DOWN=2.5;
import {DJ} from './dj-rig.js';
export const COUCH={x:-5.97,z:DJ.z+DOWN,wide:1.38,deep:.5,h:.86,arm:.68,seat:.42};
// How much longer each half is than the couch was first modelled (couch.mjs): room for Bung Bung between two people.
export const LONGER=.24;
// You slide along this; it reaches far into the wall, so you never come out behind it.
export const COUCHBOX={x:COUCH.x-2,z:COUCH.z,bx:2+COUCH.deep+.24,bz:COUCH.wide+.24};
// Whether the camera has room at a point: over the seat it may come lower than over the arms and the back.
export const clearCouch=(x,y,z,m=.12)=>{const a=x-COUCH.x,b=Math.abs(z-COUCH.z);return !(a<COUCH.deep+m&&b<COUCH.wide+m&&y<(a<-.17+m?COUCH.h:b>1.07-m?COUCH.arm:COUCH.seat+.03)+m);};
