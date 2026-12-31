// The measures of the bunny woman's room and its hallway, on the DJ's side of the endless room, past the bedroom: where it is, where you can stand and where the camera fits.
// Metres, worked out from the author's picture. Its doorway is just like the others (DOOR), with its middle at CROSSZ; nothing here may come nearer than CROSSFROM.
import {HALF,DOOR,CROSSZ,CROSSFROM} from './shaders.js';
const IN=HALF+DOOR.deep;
export const WAY={x0:IN,x1:IN+8,half:1.5,h:3.3},ROOM={x0:IN+8,x1:IN+16,half:3.6,h:3.6};
// Where the picture was painted from: stand here, turned TURN from straight in towards the right, and you see it.
export const SPOT={x:ROOM.x0+2.3,z:CROSSZ-.1,yaw:114};
// The crosses all face that way. half: right half of the outline from the top down (metres to the side, height), thick: how deep it is, rim: how wide the glowing rim that stands out around it is, back: how far from its middle plane the dark middle lies, r: the room it takes up on the floor.
const a=24*Math.PI/180;export const FACE=[-Math.cos(a),-Math.sin(a)];
export const CROSSES=[
 {x:ROOM.x1-1.58,z:CROSSZ+2.5,thick:.30,rim:.074,back:.075,r:.24,half:[[0,2.936],[.24,2.756],[.16,2.58],[.165,2.34],[.35,2.35],[.49,2.438],[.657,2.258],[.48,2.07],[.35,2.132],[.17,2.12],[.167,-.1]]},
 {x:ROOM.x1-.6,z:CROSSZ+2.35,thick:.17,rim:.030,back:.045,r:.14,half:[[0,1.106],[.058,1.106],[.06,1.05],[.14,1.05],[.14,.941],[.066,.941],[.066,.79],[.15,.80],[.19,.882],[.215,.76],[.297,.723],[.215,.69],[.19,.57],[.15,.655],[.07,.662],[.082,-.1]]},
 {x:ROOM.x1-1.47,z:CROSSZ+3.2,thick:.17,rim:.030,back:.045,r:.14,half:[[0,1.075],[.087,1.075],[.082,.785],[.282,.80],[.27,.618],[.08,.645],[.075,-.1]]}];
// The window in the back wall: z from, to, height from, to.
export const PANE=[CROSSZ+1.12,CROSSZ+2.62,.98,3.02];
// Where she sits (cross-her.js), which way her body faces, and the room she and her chair take up.
export const HER={x:ROOM.x1-2.7,z:CROSSZ+.5,face:[-.788,.615],r:.62,h:1.75};
export const isCross=(x,z)=>x>HALF&&x<60&&z>CROSSFROM;
export const CROSSZONES=[[HALF-.8,IN+.4,CROSSZ-DOOR.half+.3,CROSSZ+DOOR.half-.3],[WAY.x0+.35,WAY.x1+.45,CROSSZ-WAY.half+.35,CROSSZ+WAY.half-.35],[ROOM.x0+.35,ROOM.x1-.35,CROSSZ-ROOM.half+.35,CROSSZ+ROOM.half-.35]];
// What your feet slide around.
export const CROSSROUND=[{x:HER.x,z:HER.z,a:HER.r+.15,b:HER.r+.15},...CROSSES.map(c=>({x:c.x,z:c.z,a:c.r+.22,b:c.r+.22}))];
// The nearest place for Otis clear of her chair and the crosses.
const CATROUND=[{x:HER.x,z:HER.z,r:HER.r-.05},...CROSSES.map(c=>({x:c.x,z:c.z,r:c.r+.08}))];
export function asideCross(x,z){if(isCross(x,z))for(const o of CATROUND){const p=x-o.x,q=z-o.z,l=Math.hypot(p,q);if(l<o.r){x=o.x+(l?p/l:-1)*o.r;z=o.z+(l?q/l:0)*o.r;}}return [x,z];}
export function clearCross(x,y,z,m=.2){const w=Math.abs(z-CROSSZ);if(!(y>.22&&(x>HALF-m-.05&&x<IN+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x>WAY.x0+m&&x<WAY.x1+m+.05&&w<WAY.half-m&&y<WAY.h-m||x>ROOM.x0+m&&x<ROOM.x1-m&&w<ROOM.half-m&&y<ROOM.h-m)))return false;
 if(y<HER.h+.12&&Math.hypot(x-HER.x,z-HER.z)<HER.r-.05)return false;
 for(const c of CROSSES){const p=x-c.x,q=z-c.z,out=Math.abs(p*FACE[0]+q*FACE[1]),side=Math.abs(p*FACE[1]-q*FACE[0]),wide=Math.max(...c.half.filter(([,h])=>h>y-.35&&h<y+.35).map(([u])=>u),.17);if(y<c.half[0][1]+.1&&out<c.thick/2+.13&&side<wide+.13)return false;}return true;}
