// Raia's measures, shared by the page (raia.js) and the script that models her (scripts/room/raia.mjs). She lies on her right side on the velvet flower bed,
// propped on her right hand, facing the hall. Barefoot to the top of the skull she is 1.524 m (5'0"); you 1.575, Darren 1.676, the DJ 1.829.
// Her own measures: metres, x along the wall (her head is towards -x), y up, z towards the hall; the same as the bed's (plush-rig.js). `inRoom` sets a point of hers in the room.
// lift: the finished cushion is 4 to 6 cm higher than the formula below says; she is raised this much, so she presses into it 1 to 3 cm.
export const RAIA={x:5.02,z:39,tall:1.524,y:.62,lift:.038};
export const inRoom=([x,y,z])=>[RAIA.x-z,y+RAIA.lift,RAIA.z+x],ofHer=([x,y,z])=>[z-RAIA.z,y-RAIA.lift,RAIA.x-x];
export const BONES=['still','chest','head'];
// Her bones: Darren's times .909.
export const UPPER=.263,FORE=.229,THIGH=.366,SHIN=.350;
// The bed's cushion where nobody lies on it, without its pleats (cushion() in plush.mjs).
export const cushion=(x,z)=>{const r=Math.min(1,Math.hypot(x/1.14,z/.90));return .235+.185*(1-r**3.2)**.55;};
// Her head: O is level with her chin, in the middle of it; L her left, U up, F ahead. CM: one centimetre of a head as modelled.
const a=55*Math.PI/180,s=Math.sin(a),c=Math.cos(a),t=.10;
export const CM=.0102,HEAD={O:[-.490,.657,.018],L:[s*Math.cos(t),c*Math.cos(t),-Math.sin(t)],U:[-c,s,0],F:[s*Math.sin(t),c*Math.sin(t),Math.cos(t)]};
export const ofHead=p=>{const d=p.map((n,i)=>n-HEAD.O[i]);return [HEAD.L,HEAD.U,HEAD.F].map(v=>(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/CM);},toHead=q=>HEAD.O.map((n,i)=>n+(HEAD.L[i]*q[0]+HEAD.U[i]*q[1]+HEAD.F[i]*q[2])*CM);
// Her head turns on the palm that holds it, in centimetres of the head.
export const PALM=[-6,5,0];
export const KIND={skin:0,face:1,hair:2,tee:3,rib:4,jeans:5,sock:6,steel:7,cord:8,pendant:9};
// The face art is laid round her head: across, 0 in the middle, `wide` to either side; up from the chin, from `low` to `top`. The eyes are drawn in the shader.
export const FACE={wide:13,low:-3,top:19},EYES={u:3.15,y:10.85,size:1.14};
