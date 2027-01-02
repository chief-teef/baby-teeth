// Raia's measures, shared by the page (raia.js) and the script that models her (scripts/room/raia.mjs). She lies on her right side on the velvet flower bed,
// propped on her right hand, scrolling on the phone in her left. Barefoot to the top of the skull she is 1.524 m (5'0"); you 1.575, Darren 1.676, the DJ 1.829.
// Her own measures: metres, x along the wall (her head is towards -x), y up, z towards the hall; the same as the bed's (plush-rig.js). `inRoom` sets a point of hers in the room.
// Where she rests on the cushion, seen from above (x,z): elbow, side, hip, knee, boots. The velvet is dark and gives a little along it (plush.js).
export const RESTS=[[-.68,.06],[-.40,-.01],[.05,.04],[.27,.16],[.70,.02]];
// lift: the finished cushion is 4 to 6 cm higher than the formula below says; she is raised this much, so she presses into it 1 to 3 cm.
export const RAIA={x:5.02,z:39,tall:1.524,y:.62,lift:.038};
export const inRoom=([x,y,z])=>[RAIA.x-z,y+RAIA.lift,RAIA.z+x],ofHer=([x,y,z])=>[z-RAIA.z,y-RAIA.lift,RAIA.x-x];
// Two balls of .62 m that hold all of her, wherever her arm is: her head's half and her legs' half (one ball round her whole length was drawn when she was out of the picture).
export const LYING=[inRoom([-.42,.55,.12]),inRoom([.42,.50,.10])];
// Her left arm moves: fore0 to fore3 are her forearm, each turned a third further with the hand, so the sleeve twists slowly; f0 to f3 her fingers from the knuckles, t0 to t3 from their middle joints.
export const BONES=['still','chest','head','thumb','arm','fore0','fore1','fore2','fore3','hand','f0','f1','f2','f3','t0','t1','t2','t3','phone','pen'];
// Her bones: the author's character (person-rig.js) times .968.
export const UPPER=.250,FORE=.222,THIGH=.360,SHIN=.322;
// The bed's cushion where nobody lies on it, without its pleats (cushion() in plush.mjs).
export const cushion=(x,z)=>{const r=Math.min(1,Math.hypot(x/1.14,z/.90));return .235+.185*(1-r**3.2)**.55;};
// Her head: O is level with her chin, in the middle of it; L her left, U up, F ahead. CM: one centimetre of a head as modelled.
// Her head turns on the palm that holds it (PALM, in centimetres of the head), and is bowed by DOWN towards her phone.
const a=55*Math.PI/180,s=Math.sin(a),c=Math.cos(a),t=.10,DOWN=.21;
export const PALM=[-6,5,0];
export const CM=.0102,HEAD={O:[-.490,.657,.018],L:[s*Math.cos(t),c*Math.cos(t),-Math.sin(t)],U:[-c,s,0],F:[s*Math.sin(t),c*Math.sin(t),Math.cos(t)]};
{const {O,L,U,F}=HEAD,u=U.map((n,i)=>n*Math.cos(DOWN)+F[i]*Math.sin(DOWN)),f=F.map((n,i)=>n*Math.cos(DOWN)-U[i]*Math.sin(DOWN));HEAD.O=O.map((n,i)=>n+((U[i]-u[i])*PALM[1]+(F[i]-f[i])*PALM[2])*CM);HEAD.U=u;HEAD.F=f;}
export const ofHead=p=>{const d=p.map((n,i)=>n-HEAD.O[i]);return [HEAD.L,HEAD.U,HEAD.F].map(v=>(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/CM);},toHead=q=>HEAD.O.map((n,i)=>n+(HEAD.L[i]*q[0]+HEAD.U[i]*q[1]+HEAD.F[i]*q[2])*CM);
// Her phone: c its middle, n the way its screen looks (at her eyes), y up along it, x to her right. half: half its width, height and thickness.
export const PHONE=(()=>{const c=[-.425,.600,.335],e=toHead([0,10.85,7]),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a);return a.map(n=>n/l);},n=unit(e.map((v,i)=>v-c[i])),y=unit(HEAD.U.map((v,i)=>v-n[i]*d(HEAD.U,n)));return {c,n,y,x:[y[1]*n[2]-y[2]*n[1],y[2]*n[0]-y[0]*n[2],y[0]*n[1]-y[1]*n[0]],half:[.0355,.0745,.0045],eye:e};})();
export const onPhone=([x,y,z])=>PHONE.c.map((v,i)=>v+PHONE.x[i]*x+PHONE.y[i]*y+PHONE.n[i]*z);
// Her left thumb: its four points on the phone (across, up, out of the screen). It turns about the second.
export const THUMB=[[-.052,-.034,-.015],[-.0495,-.012,.013],[-.030,.003,.0205],[-.008,.010,.0150]];
// Two bones between two points, bent towards `pole`.
const V3={add:(a,b,k=1)=>a.map((n,i)=>n+b[i]*k),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit:a=>{const l=Math.hypot(...a);return a.map(n=>n/l);},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
export const bend=(s,w,a,b,pole)=>{const {add,dot,unit}=V3,d=add(w,s,-1),l=Math.min(Math.hypot(...d),a+b-.002),u=unit(d),x=(a*a-b*b+l*l)/(2*l),y=Math.sqrt(Math.max(0,a*a-x*x)),n=unit(add(pole,u,-dot(pole,u)));return add(add(s,u,x),n,y);};
// Her left arm as modelled, holding the phone: shoulder, elbow, wrist, and her hand: d where it points, n where the palm faces, s the thumb's side.
export const ARM=(()=>{const {add,dot,unit}=V3,s=[-.35157,.71925,.012],w=onPhone([-.041,-.046,-.0215]),d=unit(add(PHONE.y.map(n=>n*.81),PHONE.x,.58)),n=unit(add(PHONE.n,d,-dot(PHONE.n,d))),t=add(PHONE.y.map(n=>n*.58),PHONE.x,-.81),q=add(t,d,-dot(t,d));return {s,w,d,n,t:unit(add(q,n,-dot(q,n))),e:bend(s,w,UPPER,FORE,[1,.04,.08])};})();
// Her weed pen where it lies on the bed in front of her: c its middle, t towards its mouthpiece, n up from the bed; long: how long it is.
export const PEN=(()=>{const {add,dot,unit}=V3,t=unit([-1,-.0875,0]),n=[0,1,.215];return {c:[-.22,.4405,.37],t,n:unit(add(n,t,-dot(n,t))),long:.106};})();
export const KIND={skin:0,face:1,hair:2,hoodie:3,rib:4,shorts:5,tights:6,steel:7,cord:8,sole:9,fur:10,phone:11,screen:12,pen:13};
// The face art is laid round her head: across, 0 in the middle, `wide` to either side; up from the chin, from `low` to `top`. The eyes are drawn in the shader.
export const FACE={wide:13,low:-3,top:19},EYES={u:3.15,y:10.85,size:1.14};
