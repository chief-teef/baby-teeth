// Bung Bung, the cat in the middle of the torn couch. Her measures are the couch's own: x along it (to the right as you look at it), y up, z towards you.
import {COUCH} from './couch-rig.js';
// Where the middle of her head is, how large it is beside Otis's, how it leans; what it turns on; the height of the cloth she sits on.
export const HEAD={mid:[0,.36,.27],at:[-.02,.840,-.128],size:1.02,tilt:-.17,roll:-.045},NECK=[-.02,.790,-.16],CLOTH=.415;
export const EYES={x:.0282,y:.3670,z:.3108,r:.0204};
// Her middle in the room, and how far she reaches from it.
export const BUNG={x:COUCH.x-.02,y:.63,z:COUCH.z-.03,wide:.45};
// Soft shade on the cloth and on the back behind her: x, z (or y on the back), half as wide, half as deep, how dark.
export const SHADE=[[-.01,-.04,.25,.24,.80],[-.15,.16,.15,.13,.62],[.20,.13,.16,.15,.66],[-.21,-.06,.11,.07,.50],[.25,-.03,.13,.11,.60]],BEHIND=[-.01,.64,.17,.25,.5];
// Whether the camera has room at a point: not inside her, head, body or outstretched legs.
export const clearBung=(x,y,z,m=.12)=>{const a=COUCH.z-z,b=x-COUCH.x,h=y-CLOTH;if(h>.56+m||h<-.1||Math.abs(a-.03)>.33+m||b<-.35||b>.26+m)return true;return h>.2+m&&Math.hypot(a+.02,b+.13)>.13+m;};
const [c,s,k,l]=[Math.cos(HEAD.tilt),Math.sin(HEAD.tilt),Math.cos(HEAD.roll),Math.sin(HEAD.roll)],M=[[k,l,0],[-l*c,k*c,s],[l*s,-k*s,c]],turn=(A,v)=>A.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),back=(A,v)=>[0,1,2].map(i=>A[0][i]*v[0]+A[1][i]*v[1]+A[2][i]*v[2]);
// From the couch's measures to those of Otis's head, and back.
export const from=p=>turn(M,p.map((x,i)=>x-HEAD.at[i])).map((x,i)=>x/HEAD.size+HEAD.mid[i]),to=q=>back(M,q.map((x,i)=>(x-HEAD.mid[i])*HEAD.size)).map((x,i)=>x+HEAD.at[i]);
export const ROWS=M.flatMap((r,i)=>[...r.map(x=>x/HEAD.size),HEAD.mid[i]-(r[0]*HEAD.at[0]+r[1]*HEAD.at[1]+r[2]*HEAD.at[2])/HEAD.size]);
