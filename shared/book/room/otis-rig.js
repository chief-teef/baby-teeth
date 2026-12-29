// Otis's bones, shared by scripts/room/otis.mjs (which models him) and otis.js (which moves him). Metres, standing on y=0, facing +z; +x is his left.
const sides=(o)=>Object.fromEntries(Object.entries(o).flatMap(([k,[x,y,z]])=>[[k+'L',[x,y,z]],[k+'R',[-x,y,z]]]));
export const JOINTS={hips:[0,.245,-.17],spine:[0,.262,-.01],chest:[0,.252,.12],neck:[0,.275,.2],head:[0,.352,.262],tail0:[0,.268,-.25],tail1:[0,.262,-.31],tail2:[0,.256,-.37],tail3:[0,.252,-.43],tail4:[0,.25,-.49],tail5:[0,.25,-.55],
 ...sides({arm:[.058,.215,.13],fore:[.066,.135,.112],hand:[.064,.04,.135],thigh:[.06,.215,-.16],shin:[.074,.14,-.105],foot:[.07,.078,-.21],toe:[.07,.02,-.185],ear:[.04,.418,.262]})};
export const BONES=Object.keys(JOINTS);
export const PARENT={spine:'hips',chest:'spine',neck:'chest',head:'neck',tail0:'hips',tail1:'tail0',tail2:'tail1',tail3:'tail2',tail4:'tail3',tail5:'tail4',earL:'head',earR:'head'};
export const EYE={x:.0262,y:.3675,z:.3165,r:.0132},NOSE=[0,.3475,.3525];
// How far he reaches from the middle, for deciding whether he is in the picture.
export const KIND={fur:0,eye:1,nose:2,whisker:3},SCALE=16000;
