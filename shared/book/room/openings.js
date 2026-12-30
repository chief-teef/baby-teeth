// What can be seen through an opening (a doorway, the mouth of a hall, the mirror's glass): the box it takes up in the picture, so that what lies
// behind it is drawn only if some of it shows. Boxes are [left, bottom, right, top], from -1 to 1 across the picture; null means nothing of it is in the picture.
export const ALL=[-1,-1,1,1],NEAR=.02;
// corners: of something flat, in any order. cam: {eye,D,R,U,tx,ty}, as in room.js. What lies behind your eyes is cut off, so an opening right beside you still gives the true box.
export function boxOf(corners,{eye,D,R,U,tx,ty}){let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
 const seen=corners.map(p=>{const x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2];return [x*R[0]+y*R[1]+z*R[2],x*U[0]+y*U[1]+z*U[2],x*D[0]+y*D[1]+z*D[2]];}),put=(x,y,f)=>{const u=x/f/tx,v=y/f/ty;a=Math.min(a,u);c=Math.max(c,u);b=Math.min(b,v);d=Math.max(d,v);};
 seen.forEach((p,i)=>{if(p[2]>=NEAR)put(...p);for(let j=0;j<i;j++){const q=seen[j];if(p[2]>=NEAR===q[2]>=NEAR)continue;const k=(NEAR-p[2])/(q[2]-p[2]);put(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,NEAR);}});
 return meet([a,b,c,d],ALL);}
// What two boxes share. An opening seen through another one is the box they share.
export function meet(p,q){if(!p||!q)return null;const a=Math.max(p[0],q[0]),b=Math.max(p[1],q[1]),c=Math.min(p[2],q[2]),d=Math.min(p[3],q[3]);return a<c&&b<d?[a,b,c,d]:null;}
// An upright opening across the way into a room: at x, with its middle at z. A little is added all around.
export const gate=(x,z,half,h,more=.2)=>[-.1,h+more].flatMap(y=>[-half-more,half+more].map(o=>[x,y,z+o]));
// The box of such an opening. With your eyes in the doorway itself it can be all around you and too near for the cut above; then it is the whole picture.
export const through=(x,z,half,h,view)=>Math.abs(view.eye[0]-x)<.1&&Math.abs(view.eye[2]-z)<half+.3?ALL:boxOf(gate(x,z,half,h),view);
