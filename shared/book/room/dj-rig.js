// The DJ's measures, shared by the page (dj.js), whatever must not walk through him, and the script that models him (scripts/room/dj.mjs).
// He stands at DJ in the endless room, past the two doorways, square to his table against the right-hand wall. turn: where he faces, 0 towards +z.
// back: how far he steps away from the table when he turns round to talk.
// Everything below is measured from the grass right under him, along the room's own directions; +x is towards the wall.
export const DJ={x:5.66,z:17.5,turn:Math.PI/2,back:.24,h:1.9,near:2};
export const TABLE={x0:.20,x1:.81,z0:-.685,z1:.755,h:.88},DECK={x0:.215,x1:.735,z0:-.465,z1:.535,h:.95};
// The two big wheels: across the deck and down it (0 to 1, as the operator sees it), and how large.
const wheel=(u,v)=>[DECK.x1+(DECK.x0-DECK.x1)*v,DECK.h,DECK.z0+(DECK.z1-DECK.z0)*u];
export const WHEELS=[wheel(.165,.32),wheel(.83,.32)],WHEEL=.134;
export const BONES=['still','hips','chest','head','armL','handR','wheelA','wheelB','foreL','handL','cupL','armR','foreR','feet'];
// The body itself is measured facing +z with +x to his left, then turned.
const C=Math.cos(DJ.turn),S=Math.sin(DJ.turn);
export const turned=([x,y,z])=>[x*C+z*S,y,z*C-x*S],unturned=([x,y,z])=>[x*C-z*S,y,x*S+z*C];
export const NECK=[0,1.597,-.014],WAIST=[0,1.02,0],SHOULDER=[.216,1.486,-.01];
// His left arm, modelled hanging: elbow, wrist, and which way the fingers and the back of the hand point. CUP is the middle of the left ear cup, HINGE the top of the band.
export const ELBOW=[.292,1.182,-.030],WRIST=[.306,.922,.035],HANDL={d:[-.10,-1,.14],out:[1,0,0]},CUP=[.104,1.709,.008],HINGE=[0,1.867,.007];
// Where an arm of two lengths bends to get from the shoulder s to the wrist w, the elbow towards pole.
export function bend(s,w,pole,upper,fore){const d=w.map((n,i)=>n-s[i]),l=Math.hypot(...d),u=d.map(n=>n/l),x=(l*l+upper*upper-fore*fore)/2/l,o=pole[0]*u[0]+pole[1]*u[1]+pole[2]*u[2],k=pole.map((n,i)=>n-u[i]*o),h=Math.sqrt(Math.max(0,upper*upper-x*x))/Math.hypot(...k);if(l>upper+fore)throw Error('Too far to reach: '+l);return s.map((n,i)=>n+u[i]*x+k[i]*h);}
// His right arm, modelled at work: the hand lies on the near rim of the wheel at his right, HUB is the middle of that wheel's top.
export const HUB=unturned([WHEELS[1][0],WHEELS[1][1]+.034,WHEELS[1][2]]),SHOULDERR=[-SHOULDER[0],SHOULDER[1],SHOULDER[2]];
const X=HUB[0]-SHOULDERR[0],Z=HUB[2]-SHOULDERR[2],L=Math.hypot(X,Z);
export const POLER=[-.6,-.5,-.75],WRISTR=[HUB[0]-X/L*.235,HUB[1]+.052,HUB[2]-Z/L*.235],ELBOWR=bend(SHOULDERR,WRISTR,POLER,.315,.283),HANDR={d:[X/L,-.20,Z/L],out:[0,1,0]};
export const KIND={skin:0,face:1,hair:2,shirt:3,pants:4,shoe:5,sole:6,white:7,pink:8,black:9,art:10,metal:11,white2:12};
// Where each painted piece lies in dj.webp: left, top, right, bottom, from 0 to 1.
export const ART=Object.fromEntries(Object.entries({face:[0,0,1024,1280],text:[1040,8,1264,1448],spots:[1288,8,1512,1776],top:[8,1296,1008,1816],front:[8,1836,1008,1906],label:[1536,8,1664,136],wheel:[1536,160,1896,520],n:[1700,8,1828,136]}).map(([k,a])=>[k,a.map(n=>n/2048)]));
// Where the middle of a trouser leg is at a height, for his left leg.
export const LEG={x0:.152,x1:.100,z0:-.012,z1:-.008,top:.9};
// Is a point clear of him and his table, with m to spare? For the camera and for Otis.
export const clearDj=(x,y,z,m=.12)=>{const a=x-DJ.x,b=z-DJ.z;return !(y<DJ.h+m&&Math.hypot(a+Math.max(0,Math.min(DJ.back,-a)),b)<.3+m)&&!(y<DECK.h+.06+m&&a>TABLE.x0-m&&b>TABLE.z0-m&&b<TABLE.z1+m&&a<2);};
// What stops you, as controls.js wants it: a box for the table and a round for him, wide enough for his step back.
export const TABLEBOX={x:DJ.x+(TABLE.x0+TABLE.x1)/2,z:DJ.z+(TABLE.z0+TABLE.z1)/2,bx:(TABLE.x1-TABLE.x0)/2+.2,bz:(TABLE.z1-TABLE.z0)/2+.2},ROUNDDJ={x:DJ.x-DJ.back/2,z:DJ.z,a:.40+DJ.back/2,b:.42};
