// The measures of the bubble room and its EXIT door, shared by bubble.js and girl.js. Metres, counted away from the endless room (out = -x).
import {HALF,DOOR} from './shaders.js';
export const IN=HALF+DOOR.deep,HALL={x0:-IN,x1:-IN-8.5,half:1.55,h:3.3},ROOM={x0:-IN-8.5,x1:-IN-20,half:5.1,h:4.3},EXIT={x:ROOM.x1+2.7,half:.62,h:2.35,deep:.5},END=DOOR.z+ROOM.half;
