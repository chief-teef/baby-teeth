// Darren's measures, shared by the page (darren.js), the couch, the table (stash.js), whatever must not walk through them, and the script that models him (scripts/room/darren.mjs).
// He sits in the far hollow of the torn couch; the seat at his left is yours. Heights, barefoot to the top of the skull: he 1.676 m (5'6"), the DJ 1.829 (6'0"), you 1.575 (5'2").
import {COUCH} from './couch-rig.js';
// The point on the ground under his hips. turn: where he faces, 0 towards +z; he looks at the DJ.
export const DARREN={x:COUCH.x+.17,z:COUCH.z+.62,turn:Math.PI/2,tall:1.676,near:2};
// His own measures: metres from that point, facing +z, +x to his left. `turned` sets them in the room (add DARREN.x, DARREN.z).
const C=Math.cos(DARREN.turn),S=Math.sin(DARREN.turn);
export const turned=([x,y,z])=>[x*C+z*S,y,z*C-x*S],unturned=([x,y,z])=>[x*C-z*S,y,x*S+z*C];
export const inRoom=p=>{const [x,y,z]=turned(p);return [x+DARREN.x,y,z+DARREN.z];},ofHim=([x,y,z])=>unturned([x-DARREN.x,y,z-DARREN.z]);
export const BONES=['still','hips','chest','head','jaw','armL','foreL','handL','gripL','armR','foreR','handR','gripR','thighL','shinL','footL','thighR','shinR','footR'];
// Bone lengths of a 1.676 m man (the DJ's times .918): upper arm, forearm, thigh, shin; the ankle's height.
export const UPPER=.289,FORE=.252,THIGH=.403,SHIN=.385,ANKLE=.075;
// As he is modelled: sitting upright, feet flat. Left side; the right one is its mirror.
export const JOINTS={hips:[0,.485,0],chest:[0,.60,0],neck:[0,1.045,.012],chin:[0,1.053,.10],crown:[0,1.298,.01],shoulder:[.196,.964,.005],thigh:[.092,.485,0],knee:[.150,.470,.398],ankle:[.150,.085,.398]};
export const KIND={skin:0,face:1,hair:2,beard:3,shirt:4,rib:5,button:6,jeans:7,seam:8,sock:9,stripe:10};
// The coffee table, in the room: one slab like a five-petal flower, one petal towards the DJ, two towards the couch (yours and Darren's). x, z: its middle. Each petal is an oval rx by rz round its own middle; core: the oval that fills the middle.
// x0..z1: the edges of all of it together, h: its top, thick: the slab.
const F={x:COUCH.x+1.415,z:COUCH.z,rx:.255,rz:.33,far:.36,wide:.85,long:1.1};
export const TABLE={x:F.x,z:F.z,h:.40,thick:.075,rx:F.rx,rz:F.rz,core:[.17,.22],petals:[0,1,2,3,4].map(i=>{const a=i*Math.PI*.4;return [F.x+Math.cos(a)*F.far*F.wide,F.z+Math.sin(a)*F.far*F.long];}),x0:COUCH.x+.912,x1:COUCH.x+1.976,z0:COUCH.z-.707,z1:COUCH.z+.707};
// Whether a place, seen from above, is on the flower or within m of it (minus m: well inside its edge).
export const onTable=(x,z,m=0)=>{const oval=(cx,cz,a,b)=>((x-cx)/(a+m))**2+((z-cz)/(b+m))**2<1;return oval(TABLE.x,TABLE.z,...TABLE.core)||TABLE.petals.some(([a,b])=>oval(a,b,TABLE.rx,TABLE.rz));};
// The bong, in its own measures: up is +y from the middle of its foot, its bowl sticks out towards +z. lip: the middle of the mouthpiece. grip: where the left hand closes round the neck. bowl: the top of the bowl.
export const BONG={h:.340,neck:.023,foot:.062,lip:[0,.340,0],grip:[0,.215,0],bowl:[0,.150,.105]};
// Where it stands between two hits, and the lighter lies, in the room.
export const REST={bong:[COUCH.x+1.05,TABLE.h,COUCH.z+.37],lighter:[COUCH.x+1.07,TABLE.h,COUCH.z+.475]};
export const clearDarren=(x,y,z,m=.12)=>{const a=x-DARREN.x,b=Math.abs(z-DARREN.z);return !(y<1.32+m&&b<.30+m&&a>-.25-m&&a<.30+m)&&!(y<.62+m&&b<.26+m&&a>0&&a<.62+m)&&!(y<TABLE.h+.12+m&&onTable(x,z,m));};
// What stops your feet at the table: use onTable(x,z,FEET) and slide round the petals, no box.
export const FEET=.2;
// His arms as modelled, left side (the right one mirrors it): elbow, wrist, and the fist: closed round something upright, its middle at fist, the thumb on top. d: along the fingers' knuckles, out: the back of the hand.
// The hand is modelled closed. knuckle: where gripL/gripR hinge, about the up axis, to open the fingers. The left fist closes round the bong's neck, the right one round the lighter.
export const ARM={elbow:[.2597,.6977,.0976],wrist:[.2218,.6724,.3455],fist:[.1825,.6649,.4193],knuckle:[.2170,.6640,.4290],d:[-.1505,-.1004,.9835],out:[1,0,.153],held:{L:BONG.neck,R:.012}};
// Where the lips meet, and where the jaw hinges.
export const MOUTH=[0,1.100,.122],JAW=[0,1.135,.020];
// Lighter: +y up from the middle of its bottom; grip: the middle of the fist, flame: where the flame starts. Joint: +y from the end you smoke to the end that glows.
export const LIGHTER={h:.080,r:.012,grip:[0,.040,0],flame:[0,.084,0]},JOINT={long:.085,r:.0042};
// The ashtray's middle on the table, and the joint lying in its rim, the smoking end towards the one who sits at Darren's left.
export const ASHTRAY=[COUCH.x+1.06,TABLE.h,COUCH.z-.34],JOINTREST={p:[COUCH.x+.985,TABLE.h+.034,COUCH.z-.405],to:[.72,.05,.69]};
