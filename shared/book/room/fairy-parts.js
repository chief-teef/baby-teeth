// What the statue's sculptor (scripts/room/fairy.mjs) and her painter (fairy.js) share, and what everybody who must keep out of her way needs.
// In the author's drawing: how many dots a metre is, the dot under her middle and the one she stands on; and the piece of it that holds the wings (x, y, wide, high).
export const DOT=810,MID=765,GROUND=1965,CROP=[300,1040,960,680];
// Left of the mirror as you face it, looking into the room.
export const FAIRY={x:-1.95,z:.82,up:.72,r:.40,top:2.1,wide:.60};
// Her plinth is turned: its middle, and rows of [how far out, how high, whether the edge there is soft], from its top down to the ground.
export const PLINTH={x:.0,z:.03,rows:[[0,0],[.318,0],[.332,-.006,1],[.338,-.020,1],[.332,-.034,1],[.318,-.040],[.306,-.040],[.300,-.056,1],[.284,-.072,1],[.268,-.080],[.268,-.092],[.258,-.092],[.258,-.500],[.270,-.500],[.274,-.512,1],[.270,-.524],[.282,-.530],[.310,-.560,1],[.326,-.600],[.350,-.600],[.350,-.72]]};
export const KIND={skin:0,hair:1,tooth:2,upper:3,lower:4,rock:5,plinth:6};
// Where the camera must not go.
export const clearFairy=(x,y,z)=>{const a=x-FAIRY.x,b=z-FAIRY.z,h=y-FAIRY.up;return h>FAIRY.top+.2||Math.hypot(a,b)>(h>1.05?.44:.50)&&!(h>.3&&h<1.2&&Math.abs(a)<FAIRY.wide+.14&&b<.12);};
