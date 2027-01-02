// The measures of the star pool room and its hallway, in the left-hand wall past the mermaid: where it is, how the ground lies, where you can walk and where the camera fits.
// Metres, worked out from the author's picture. Its doorway is just like the others (DOOR), with its middle at POOLZ; nothing here may come nearer than POOLFROM.
// Everything stands in the room's own directions: u, how far in from the start of the room, and v, how far to the right of the middle as you come in.
import {HALF,DOOR,POOLZ,POOLFROM,WASHFROM} from './shaders.js';
const IN=HALF+DOOR.deep,Z=POOLZ;
export const WAY={x0:-IN,x1:-IN-8,half:1.5,h:3.3},ROOM={x0:-IN-8,x1:-IN-16,half:2.6,h:5};
export const place=(u,v)=>({x:ROOM.x0-u,z:Z-v}),inRoom=(x,z)=>[ROOM.x0-x,Z-z];
// The pool: an inflated star. The middle of its tube runs at mid + wave cos(5a) from the middle (a from straight in, towards the right); tube: how thick (half), water: how high it stands.
export const POOL={...place(4.6,0),mid:1.1,wave:.24,tube:.2,water:.22,bottom:.06};
const TAU=Math.PI*2,ring=a=>POOL.mid+POOL.wave*Math.cos(5*a),ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
// How far a place is outside the middle line of the tube (below zero: inside the star), measured straight across the tube, near enough.
export function rim(x,z){const p=POOL.x-x,q=POOL.z-z,r=Math.hypot(p,q),a=Math.atan2(q,p);return (r-ring(a))/Math.hypot(1,5*POOL.wave*Math.sin(5*a)/Math.max(r,.5));}
export const inPool=(x,z)=>isStar(x,z)&&rim(x,z)<-POOL.tube*.7;
// left of the wall, past the mermaid and before the car wash.
export const isStar=(x,z)=>x<-HALF&&z>POOLFROM&&z<=WASHFROM;
// The tube gives under your feet; inside, only its thin bottom.
export function shore(x,z){if(!isStar(x,z)||x>ROOM.x0)return 0;const d=rim(x,z);return d<0?POOL.bottom+(.2-POOL.bottom)*ease(1+d/.22):.2*ease(1-d/.24);}
// What stands about: the bottle, the row of candles, the balloons.
export const BOTTLE={...place(7.45,-2.08),r:.26,h:1.12},/* from the back corner to the front one, as far from the one as from the other */CANDLES=[7.45,6.3,5.15,4,2.85,1.7,.55].map(u=>({...place(u,2.34),h:1.35,r:.088})),/* how far above a candle its flame is brightest */FLAME=.15,BUNCH={...place(6.2,1.58),y:3.5};
export const STARZONES=[[-IN-.4,-HALF+.8,Z-DOOR.half+.3,Z+DOOR.half-.3],[WAY.x1-.45,WAY.x0-.35,Z-WAY.half+.35,Z+WAY.half-.35],[ROOM.x1+.35,ROOM.x0-.35,Z-ROOM.half+.55,Z+ROOM.half-.35]];
// What your feet slide around.
export const STARROUND=[{x:BOTTLE.x,z:BOTTLE.z,a:BOTTLE.r+.24,b:BOTTLE.r+.24}];
// Walking, Otis stays beside the rim (he leaps in: star-otis.js), and clear of the bottle and the candles.
export function asideStar(x,z){if(!isStar(x,z)||x>ROOM.x0)return [x,z];
 for(let i=0;i<3;i++){{const o=BOTTLE,a=.38,p=(x-o.x)/a,q=(z-o.z)/a,l=Math.hypot(p,q);if(l<1){x=o.x+(l?p/l:1)*a;z=o.z+(l?q/l:0)*a;}}
  const p=x-POOL.x,q=z-POOL.z,r=Math.hypot(p,q),far=ring(Math.atan2(-q,-p))+POOL.tube+.2;if(r<far){x=POOL.x+(r?p/r:1)*far;z=POOL.z+(r?q/r:0)*far;}z=Math.max(z,Z-ROOM.half+.45);}return [x,z];}
export function clearStar(x,y,z,m=.2){const w=Math.abs(z-Z);if(y<.22)return false;if(x>-IN-m-.05&&x<-HALF+m+.05)return w<DOOR.half-m&&y<DOOR.h-m;if(x<WAY.x0-m&&x>WAY.x1-m-.05)return w<WAY.half-m&&y<WAY.h-m;
 if(!(x<ROOM.x0-m&&x>ROOM.x1+m&&w<ROOM.half-m&&/* below the stars on their strings */y<3.45))return false;const [u,v]=inRoom(x,z);
 return !(y<.46&&rim(x,z)<.28)&&!(v>2.05&&y<1.9)&&!(y>2.45&&v>.55&&u>5.2&&u<7.2)&&!(y<BOTTLE.h+.1&&Math.hypot(x-BOTTLE.x,z-BOTTLE.z)<BOTTLE.r+.12);}
