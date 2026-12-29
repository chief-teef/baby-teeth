// The person's measures, shared by the page (person.js) and the script that models them (scripts/room/person.mjs).
// Metres in platform boots, facing +z, +x is their left, arms a little out from the sides. 1.575 m barefoot, and the soles add 5 cm.
export const BONES=['pelvis','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const side=(x,y,z)=>({L:[x,y,z],R:[-x,y,z]}),arm=side(.142,1.248,-.004),fore=side(.24,1.014,-.004),hand=side(.32,.802,.012),thigh=side(.09,.835,-.004),shin=side(.088,.462,.002),foot=side(.086,.128,-.012);
export const JOINTS={pelvis:[0,.835,0],spine:[0,.93,0],chest:[0,1.08,0],neck:[0,1.3,-.008],head:[0,1.385,.0]};
for(const s of ['L','R'])Object.assign(JOINTS,{['arm'+s]:arm[s],['fore'+s]:fore[s],['hand'+s]:hand[s],['thigh'+s]:thigh[s],['shin'+s]:shin[s],['foot'+s]:foot[s]});
export const PARENT={spine:'pelvis',chest:'spine',neck:'chest',head:'neck'};
for(const s of ['L','R'])Object.assign(PARENT,{['arm'+s]:'chest',['fore'+s]:'arm'+s,['hand'+s]:'fore'+s,['thigh'+s]:'pelvis',['shin'+s]:'thigh'+s,['foot'+s]:'shin'+s});
export const KIND={skin:0,face:1,hair:2,knit:3,rib:4,silk:5,net:6,boot:7,sole:8,lace:9,metal:10,star:11,ink:12,nail:13};
