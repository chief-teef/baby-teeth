// The letters over the car wash, as outlines: the neon tubes follow them (car-wash.js), and scripts/room/car-wash.mjs measures how far every spot of the wall is from them (the glow).
const turn=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)];});
// A stroke of even width along a line of points, closed at both ends.
function stroke(p,w){const side=s=>p.map(([x,y],i)=>{const [a,b]=p[Math.max(0,i-1)],[c,d]=p[Math.min(p.length-1,i+1)],l=Math.hypot(c-a,d-b);return [x-(d-b)/l*w*s,y+(c-a)/l*w*s];});return [...side(1),...side(-1).reverse()];}
// Each letter: its width and its closed lines, in letter heights.
const LETTERS={
 C:[.86,[stroke(turn(.49,.5,.395,52,308,20),.105)]],
 A:[.92,[[[0,0],[.34,1],[.58,1],[.92,0],[.69,0],[.63,.2],[.29,.2],[.23,0]],[[.35,.38],[.57,.38],[.46,.74]]]],
 R:[.8,[[[0,0],[0,1],...turn(.47,.7,.3,90,-62,10),[.8,0],[.55,0],[.38,.37],[.21,.37],[.21,0]],[[.21,.56],[.21,.82],...turn(.46,.69,.13,90,-90,7)]]],
 W:[1.28,[[[0,1],[.25,0],[.49,0],[.64,.6],[.79,0],[1.03,0],[1.28,1],[1.06,1],[.9,.34],[.75,1],[.53,1],[.38,.34],[.22,1]]]],
 S:[.76,[stroke([...turn(.39,.715,.19,38,262,12),...turn(.37,.3,.205,82,-142,13)],.1)]],
 H:[.8,[[[0,0],[0,1],[.21,1],[.21,.61],[.59,.61],[.59,1],[.8,1],[.8,0],[.59,0],[.59,.4],[.21,.4],[.21,0]]]]};
const GAP=.17,SPACE=.52;
// Every line of the sign, its middle at 0, its height 1; WIDE: how wide all of it is.
export const [LINES,WIDE]=(()=>{let x=0;const all=[];for(const c of 'CAR WASH'){if(c===' '){x+=SPACE-GAP;continue;}const [w,l]=LETTERS[c];for(const line of l)all.push(line.map(([a,b])=>[a+x,b-.5]));x+=w+GAP;}x-=GAP;return [all.map(l=>l.map(([a,b])=>[a-x/2,b])),x];})();
// The map of distances in the picture: how much wall it covers (in letter heights, from the middle) and how far it counts.
export const SPAN=[WIDE/2+.8,1.1],FAR=.8;
