// The measures of the bedroom and its hallway, on the DJ's side of the endless room, further down than the bathtub room: where it is, where you can stand and where the camera fits.
// Metres, worked out from the author's picture. Its doorway is just like the others (DOOR), with its middle at BEDZ; nothing here may come nearer than BEDFROM.
import {HALF,DOOR,BEDZ,BEDFROM,CROSSFROM} from './shaders.js';
const IN=HALF+DOOR.deep;
export const WAY={x0:IN,x1:IN+9,half:1.5,h:3.3},ROOM={x0:IN+9,x1:IN+16.5,half:2.7,h:5.6};
// The bed: its head against the back wall, left of the middle as you come in. half: half its width, over the posts.
export const BED={x0:ROOM.x1-2.24,x1:ROOM.x1-.03,z:BEDZ-.59,half:.935,head:.93,foot:.65,side:.5,base:.22};
export const isBed=(x,z)=>x>HALF&&x<60&&z>BEDFROM&&z<=CROSSFROM;
export const BEDZONES=[[HALF-.8,IN+.4,BEDZ-DOOR.half+.3,BEDZ+DOOR.half-.3],[WAY.x0+.35,WAY.x1+.45,BEDZ-WAY.half+.35,BEDZ+WAY.half-.35],[ROOM.x0+.35,ROOM.x1-.35,BEDZ-ROOM.half+.35,BEDZ+ROOM.half-.35]];
// What your feet slide along. It reaches into the wall behind, so you are always pushed out into the room.
export const BEDBOX={x:BED.x0-.28+3.5,z:BED.z,bx:3.5,bz:BED.half+.28};
export function clearBed(x,y,z,m=.2){const w=Math.abs(z-BEDZ);return y>.22&&(x>HALF-m-.05&&x<IN+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x>WAY.x0+m&&x<WAY.x1+m+.05&&w<WAY.half-m&&y<WAY.h-m||x>ROOM.x0+m&&x<ROOM.x1-m&&w<ROOM.half-m&&y<ROOM.h-m&&!(x>BED.x0-m*.6&&Math.abs(z-BED.z)<BED.half+m*.6&&y<1.15));}
