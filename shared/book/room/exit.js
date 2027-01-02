// The measures of the bubble room and its EXIT door, shared by bubble.js and girl.js. Metres, counted away from the endless room (out = -x).
import {HALF,DOOR} from './shaders.js';
export const IN=HALF+DOOR.deep,HALL={x0:-IN,x1:-IN-8.5,half:1.55,h:3.3},ROOM={x0:-IN-8.5,x1:-IN-20,half:5.1,h:4.3},EXIT={x:ROOM.x1+2.7,half:.62,h:2.35,deep:.5},END=DOOR.z+ROOM.half;
// The dark room behind it: nothing but static, a table and four chairs. z0 is where the doorway ends.
export const DARK={x0:EXIT.x-13,x1:EXIT.x+13,z0:END+EXIT.deep,z1:END+EXIT.deep+26,h:6};
export const isDark=(x,z)=>x<-HALF&&z>END+.02;
// The table and the chairs around it: x, z, and which way each faces (0 is away from the door), a little untidy as in the drawing. And what you walk around in there.
// turn: how the whole set is turned. There is a second one behind the car wash (car-wash-way.js).
export function setOf(X,Z,turn=0){const TABLE={x:X,z:Z,r:.52,h:.72},CHAIRS=[[.79,.98,-.1],[2.36,.93,.12],[-.76,1,.14],[-2.4,.95,-.16]].map(([b,d,off])=>{const a=b+turn;return {x:X+Math.sin(a)*d,z:Z+Math.cos(a)*d,turn:a+Math.PI+off};});
 return {TABLE,CHAIRS,ROUND:[...CHAIRS.map(c=>({x:c.x,z:c.z,a:.5,b:.5})),{x:X,z:Z,a:TABLE.r+.2,b:TABLE.r+.2}]};}
export const SET=setOf(EXIT.x,DARK.z0+13),{TABLE,CHAIRS,ROUND}=SET;
// The chair someone sits on: it is out of its place then, at most as far as out (sit.js), and never in the camera's way.
export const taken={chair:null,out:null};
// Is the camera out of the table and the chairs here?
export const clearSet=({TABLE,CHAIRS},x,y,z)=>!(y<TABLE.h+.2&&Math.hypot(x-TABLE.x,z-TABLE.z)<TABLE.r+.15)&&!(y<1.05&&CHAIRS.some(c=>c!==taken.chair&&Math.hypot(x-c.x,z-c.z)<.42));
export function clearDark(x,y,z){const m=.2,w=Math.abs(x-EXIT.x);if(y<.22)return false;if(z<DARK.z0+m)return w<EXIT.half-m&&y<EXIT.h-m;return x>DARK.x0+m&&x<DARK.x1-m&&z<DARK.z1-m&&y<DARK.h-m&&clearSet(SET,x,y,z);}
