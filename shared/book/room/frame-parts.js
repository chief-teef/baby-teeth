// The gold frames' measures, shared by the script that carves them (scripts/room/frames.mjs) and frames.js, which hangs them. Metres.
// BAND: a frame's side from its outermost leaf tips to the picture; EDGE: how far leaves reach over the moulding's own edge; RAIL: the moulding. DEEP: the height that counts as 1.
// STEP: how often its small ornaments repeat; every piece is a whole number of them long, so they meet.
export const EDGE=.085,RAIL=.2,BAND=EDGE+RAIL,DEEP=.105,STEP=.035;
// Where each piece lies on the carved strip, and how long it is.
export const PIECES={corner:{at:0,long:.42},run:{at:.45,long:.105},crest:{at:.585,long:.28},side:{at:.895,long:.21}};
// The picture of it: metres per dot, dots of margin, and its size. Four such rows under one another; frames.js puts the words of the plaques below them.
export const PX=.00075,PAD=14,WIDE=1536,ROW=Math.ceil(BAND/PX)+PAD*2;
