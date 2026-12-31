// The measures of the bathtub room and its hallway, on the DJ's side of the endless room and further down than him: where it is, where you can stand and where the camera fits.
// Metres. Its doorway is just like the other two (DOOR), with its middle at BATHZ. Everything is a whole number of tiles (TILE).
import {HALF,DOOR,BATHZ,BEDFROM} from './shaders.js';
const IN=HALF+DOOR.deep;
export const TILE=.45,HALLWAY={x0:IN,x1:IN+26*TILE,half:4*TILE,h:8*TILE},BATH={x0:HALLWAY.x1,x1:HALLWAY.x1+27*TILE,half:10*TILE,h:10*TILE};
// The giant tub: its far end stands against the back wall, with a wide ledge there for the two dry cats. The water is what lies inside in0, in1 and wet.
export const TUB={x0:BATH.x1-8.5,x1:BATH.x1,half:2.7,h:.8,water:.68,in0:BATH.x1-8.1,in1:BATH.x1-1.2,wet:2.28};
// The four cats of the picture, where the middle of each head is and how far it is turned (0 looks at the doorway).
// They are sculpted where they lie in the tub (scripts/room/bath-cats.mjs): run it again after a change here, but not when the whole room moves.
export const CATS={brown:{x:TUB.x0+2.1,z:BATHZ-1.05,y:.875,turn:-.12},black:{x:TUB.in1+.31,z:BATHZ-2.05,y:1.17,turn:.10},grey:{x:TUB.in1+.30,z:BATHZ+1.20,y:1.17,turn:-.05},orange:{x:TUB.x0+3.5,z:BATHZ+1.0,y:.84,turn:.1}};
// A head, in Otis's measures: its middle, and how many times larger than his it is. at: how far the head is moved, tilt: how far it is lifted, roll: how far it leans, all as drawn.
export const HEAD={mid:[0,.36,.27],size:3.7},POSE={brown:{at:[0,-.12,0],tilt:.10,roll:.12},black:{at:[0,-.085,.02],tilt:.10,roll:.24},grey:{at:[0,-.10,.02],tilt:-.02,roll:-.05},orange:{at:[0,0,0],tilt:.05,roll:-.06}};
export const EYES={brown:{x:.0290,y:.3685,z:.3125,r:.0165},black:{x:.0290,y:.3680,z:.3125,r:.0165},grey:{x:.0280,y:.3650,z:.3120,r:.0165,shut:true},orange:{x:.0280,y:.3650,z:.3120,r:.0165,shut:true}};
// Between a head's own measures and its cat's: to() sets a point of the head in place, from() goes back, rows is from() as three rows for a shader.
export function headOf(name){const {at,tilt,roll}=POSE[name],[c,s,k,l]=[Math.cos(tilt),Math.sin(tilt),Math.cos(roll),Math.sin(roll)],M=[[k,-l,0],[c*l,c*k,s],[-s*l,-s*k,c]],K=HEAD.size,m=HEAD.mid;
 const to=p=>{const q=p.map((n,i)=>(n-m[i])*K);return M.map((r,i)=>r[0]*q[0]+r[1]*q[1]+r[2]*q[2]+at[i]);},from=p=>{const q=p.map((n,i)=>n-at[i]);return [0,1,2].map(i=>(M[0][i]*q[0]+M[1][i]*q[1]+M[2][i]*q[2])/K+m[i]);};
 return {to,from,rows:[0,1,2].flatMap(i=>[M[0][i]/K,M[1][i]/K,M[2][i]/K,from([0,0,0])[i]])};}
// The teeth in the water: x from the tub's near end, z, how it is turned, how wide it is.
export const TEETH=[[0.95,.35,.2,.25],[1.2,-1.55,1.1,.22],[1.1,1.6,2.3,.26],[2.6,.1,.7,.24],[2.3,1.75,1.9,.21],[3.4,-1.75,.3,.25],[3.8,-.35,2.6,.23],[4.6,-1.1,1.5,.24],[4.95,.35,.5,.26],[5.3,1.65,2.9,.22],[5.7,-1.8,.9,.23],[6.1,-.5,2.1,.24],[6.5,.75,.1,.22],[6.8,-1.15,1.3,.2]].map(([x,z,turn,wide])=>({x:TUB.x0+x,z:BATHZ+z,turn,wide}));
// The bounce house lies along the same wall and ends well before this.
export const isBath=(x,z)=>x>HALF&&x<60&&z>18&&z<=BEDFROM;
export const BATHZONES=[[HALF-.8,IN+.4,BATHZ-DOOR.half+.3,BATHZ+DOOR.half-.3],[HALLWAY.x0+.35,HALLWAY.x1+.45,BATHZ-HALLWAY.half+.35,BATHZ+HALLWAY.half-.35],[BATH.x0+.35,BATH.x1-.35,BATHZ-BATH.half+.35,BATHZ+BATH.half-.35]];
// What your feet slide along. It reaches into the wall behind, so you are always pushed out into the room.
export const TUBBOX={x:TUB.x0-.28+7,z:BATHZ,bx:7,bz:TUB.half+.28};
// Over the tub the camera stays above the cats' ears.
export function clearBath(x,y,z,m=.2){const w=Math.abs(z-BATHZ);return y>.22&&(x>HALF-m-.05&&x<IN+m+.05&&w<DOOR.half-m&&y<DOOR.h-m||x>HALLWAY.x0+m&&x<HALLWAY.x1+m+.05&&w<HALLWAY.half-m&&y<HALLWAY.h-m||x>BATH.x0+m&&x<BATH.x1-m&&w<BATH.half-m&&y<BATH.h-m&&!(x>TUB.x0-m*.6&&w<TUB.half+m*.6&&y<1.6));}
