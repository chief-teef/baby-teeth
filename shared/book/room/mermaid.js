// The mermaid room and the hallway to it, after the author's picture (art/mermaid-coffin-pool.webp): a flooded graveyard at night. Its measures, and what stops you, are in mermaid-way.js.
import {HALF,DOOR,MERZ} from './shaders.js';
import {WAY,MER,WATER,BOTTOM,STEPS,GRAVES,SHAPES,POOL,CURRENT,SIDES,wet,afloat} from './mermaid-way.js';
import {createKinds,joined} from './kinds.js';
import {THROUGH,POOLED,HASH,STONE,MIST,MIST1} from './mermaid-parts.js';
import {lay,pile,WALL,ROCK,RUIN,GLINT} from './mermaid-wall.js';
import {createAir} from './mermaid-air.js';
import {createPool,tailAt,unpacked,SPLASH} from './mermaid-pool.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=MERZ,IN=HALF+DOOR.deep,MID=[(MER.x0+MER.x1)/2,Z];
// How high the blocks of the room's walls go: above that they are lost in the night.
const HIGH_=6;
const PLACE='float z=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);';
// The night around it, by direction only, so the walls of the box can't be seen. d: from the middle of the room.
const NIGHT=`${HASH}${MIST}vec3 night_(vec3 d){d=normalize(d);float h=max(0.,d.y);vec2 k=normalize(d.xz+1e-4);vec4 m=textureLod(lawnS,k*(.16+h*.1)+h*.12+vec2(time*.0009,0.),2.),q=textureLod(lawnS,k*.30+vec2(h*.45+time*.0012,-h*.4),2.);
 // Black at the water and up the walls; far above it a little blue and violet comes through, in shreds.
 float up=h+(m.r-.5)*.34;vec3 c=mix(BLACK,vec3(.020,.016,.045)+vec3(.012,.008,.026)*q.g,smoothstep(.05,.30,up));c=mix(c,mix(vec3(.035,.045,.20),vec3(.075,.022,.17),smoothstep(.42,.62,m.b)),smoothstep(.22,.62,up)*(.35+.65*smoothstep(.35,.65,q.r))*.55);
 // Behind the stones a dim violet and sea-green mist drifts low over the water, in torn shreds: the stones stand black against it.
 float low=smoothstep(-.02,.05,d.y)*exp(-h*4.6)*(.22+smoothstep(.36,.62,m.g*.55+q.b*.45));c+=mix(vec3(.33,.10,.66),vec3(.04,.29,.44),smoothstep(.44,.60,m.b))*low;return mix(c,vec3(.010,.006,.030),smoothstep(.62,.98,h));}`;
// a: what it is. 0 the night, 1 the hallway's walls and the doorway's own sides, 2 its ceiling, 3 the doorway's step, 4 the bottom, 5 stepping stones, 6 the room's own walls. What is over a whole number is a block's own key.
// soft: on the blocks, what changes slowly is worked out at their corners only: the mist, how much of the room's light gets there, how much of the water's, and how damp it is.
const SHELL=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in float a;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor,lit;out vec4 soft;flat out int kind;flat out float key;${MIST}${GLINT}void main(){at=v;nor=n;lit=vec3(0);kind=int(a+.5);key=(a-float(kind))/.45;soft=vec4(0);if(kind==1||kind==2){float up=max(0.,v.y-(${f(WATER)}));soft=vec4(mist_(v),(.40+.84/(1.+max(0.,v.x-(${f(WAY.x1)}))*.32))*(normalize(n).x<-.7&&v.x<${f(MER.x0+.25)}?.22:1.),exp(-up*.62),exp(-up*1.1));}else if(kind==6){float up=max(0.,v.y-(${f(WATER)}));soft=vec4(mist_(v),0.,exp(-up*.55),exp(-up*1.1));lit=glint_(v,n);}vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor,lit;in vec4 soft;flat in int kind;flat in float key;out vec4 o;${NIGHT}${STONE}
// The lines of light the water throws up.
float cast_(vec2 p){float n=textureLod(lawnS,p*.11+.045*sin(p.yx*1.7+vec2(time*.31,-time*.23))+.02*sin(p.yx*4.3-time*.4)-vec2(time*.003,time*.002),1.).r;return smoothstep(.075,.0,abs(n-.5));}
${WALL}${ROCK}${RUIN}
void main(){${THROUGH}float far=length(at-eye);vec3 c;
 if(kind==0)c=night_(at-vec3(${f(MID[0])},0,${f(MID[1])}));
 else if(kind==4)c=vec3(.015,.13,.24);
 else if(kind==3)c=stone_(at.xz,.5,.25,far)*.8+vec3(.0,.13,.17)*smoothstep(0.,.25,${f(-HALF)}-at.x);
 else{vec3 n=normalize(nor);vec2 p=abs(n.y)>.5?at.xz:abs(n.x)>.5?at.zy:at.xy;
  if(kind==5)c=rock_(at,n,key,far);
  // The room's walls stand with their feet in the black mist and are lost in the night higher up.
  else if(kind==6){float gone=smoothstep(3.2,4.9,at.y+(key-.5)*1.3),top=at.y-${f(HIGH_-1)};c=gone<.995&&soft.x<.97?mix(ruin_(at,p,key,length(nor),far,soft,lit),BLACK,soft.x*.93):BLACK;c=mix(c,vec3(.017,.013,.040),gone);if(top>0.)c=mix(c,night_(at-vec3(${f(MID[0])},0,${f(MID[1])})),top);}
  else c=wall_(at,n,p,key,length(nor),far,kind==2?1.:0.);

 }
 if(kind!=0&&kind!=6)c=mix(c,BLACK,(kind==1?soft.x*.62:kind==2?soft.x*.80:mist_(at)*(kind==5?.55:1.)));
 c=mix(c,gloom(away),away);o=vec4(grain(c,.07),1);}`];
// The water, over everything: airbrushed clouds of color that turn slowly round the pool and round you, with thin pale lines wandering through. Cyan near the pool, deep blue and violet further off.
// cat: the same for Otis as he swims (0 on a stone); nose: which way he swims.
// wade: where you are, how much you stir it up (0 on a stone), and how fast you go.
const FLOOD=[`layout(location=0) in vec3 v;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at;void main(){at=v;vec3 r=v-eye;${PLACE}}`,
`in vec3 at;out vec4 o;uniform vec4 wade,cat;uniform vec2 rings,nose;${POOLED}${MIST1}
void main(){float pool_=pooled(at.xz);if(pool_<-.30)discard;${THROUGH}float dark=mist_(at);
 // Where the mist is thick nothing else shows, so nothing else is worked out.
 if(dark>.95){o=vec4(grain(mix(BLACK,gloom(away),away),.075),1);return;}
 vec3 e=normalize(eye-at);float far=length(eye-at),room=smoothstep(${f(WAY.x1+2)},${f(WAY.x1-2)},at.x);
 vec2 mid=vec2(${f(POOL.x+POOL.ax*POOL.long/2)},${f(POOL.z+POOL.az*POOL.long/2)}),g=at.xz-mid,w=at.xz,lift=vec2(0);float l=length(g),turn=1.5*exp(-l*l*.035)*sin(time*.021+.6)+.9*exp(-l*.22);w+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*g-g;
 vec2 h=at.xz-wade.xy;float k=dot(h,h),near_=0.;if(k<16.&&wade.z>.002){k=sqrt(k);near_=exp(-k*k*1.4)*wade.z;turn=2.2*near_;w+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*h-h;lift+=h/(k+.1)*sin(k*13.-time*5.5)*exp(-k*1.15)*smoothstep(4.,3.,k)*wade.z*(.10+.22*wade.w);}
 // Otis: small rings from his chest, a pale edge where the water meets his fur, and a wake that opens behind him.
 float foam=0.;h=at.xz-cat.xy;if(cat.z>0.&&dot(h,h)<5.){float u=dot(h,nose),v=dot(h,vec2(-nose.y,nose.x)),q=length(vec2(u*.42,v))-.085,b=.16-u,arm=abs(v)-.07-max(0.,b)*.30,w_=cat.z*cat.w*smoothstep(0.,.16,b)*exp(-b*1.5);k=max(0.,q);near_=max(near_,cat.z*exp(-k*k*30.)*.8);
  lift+=h/(length(h)+.1)*(sin(k*34.-time*6.)*exp(-k*4.2)*cat.z*(.10+.10*cat.w))+nose*w_*exp(-arm*arm*220.)*.34*vec2(1.)-nose*w_*smoothstep(.12,.0,abs(v))*.10*sin(b*22.+time*9.);
  foam=cat.z*(smoothstep(.030,.004,abs(q-.012+.008*sin(atan(v,u)*5.+time*2.3)))*.55+w_*exp(-arm*arm*420.)*.60);}
 // Rings from where her fin went in, and from the flick.
 if(max(rings.x,rings.y)>=0.){vec2 j=at.xz-vec2(${f(SPLASH[0])},${f(SPLASH[1])});float m_=length(j),ring=0.;for(int i=0;i<2;i++){float ago=rings[i];if(ago>=0.){float g=m_-.15-ago*.95,s=exp(-g*g*14.)*exp(-ago*1.15)*(i==0?.5:1.);ring+=s*sin(g*24.);}}lift+=j/(m_+.1)*ring*.34;}
 // Small round rings run out from the pool, where the water laps at it.
 if(pool_>-.05&&pool_<2.6)lift+=g/(l+.1)*sin(pool_*17.-time*2.1+l*1.5)*exp(-pool_*1.5)*.11*room;
 // Its skin: a slow swell and quick small ripples, both running with the current. m: the way it leans there; the colors are looked up through it, so they lie under a moving surface.
 vec2 run=time*vec2(${f(CURRENT[0]/1.5)},${f(CURRENT[1]/1.5)});vec4 u=textureLod(lawnS,(at.xz-run*1.5)*vec2(.12,.085),1.6+log2(1.+far*.06)),y=textureLod(lawnS,(at.zx-run.yx*2.6)*vec2(.17,.27)+u.rg*.10,1.7+log2(1.+far*.16));float calm=1./(1.+far*.035);
 vec3 m=normalize(vec3((u.r-u.b)*.50+(y.r-y.g)*.62*calm+lift.x,1.,(u.g-u.b)*.50+(y.b-y.g)*.62*calm+lift.y));w+=m.xz*1.35-run*.6;
 vec2 p=w*.07;float t=time*.0022;vec4 a=textureLod(lawnS,p*.8+vec2(t,-t*.7),3.),b=textureLod(lawnS,p*1.6+(a.rg-.5)*.32+vec2(-t*.8,t)+.31,2.5),d=textureLod(lawnS,p*1.2+(b.gr-.5)*.36+vec2(t*.6,t*1.1)+.67,2.);
 float A=b.r*.65+d.g*.35,B=d.r*.6+a.g*.4,C=b.g*.5+d.r*.5,off=smoothstep(1.,8.5,pool_+(A-.5)*5.)*room+(1.-room)*.55;
 vec3 c=mix(vec3(.03,.62,.80),vec3(.22,.88,.90),smoothstep(.40,.62,A));c=mix(c,mix(vec3(.05,.13,.62),vec3(.23,.09,.62),smoothstep(.42,.6,B)),off*.92);c=mix(c,vec3(.04,.26,.86),smoothstep(.50,.64,B)*.75*(1.-off));
 c=mix(c,vec3(.10,.66,.36),smoothstep(.55,.68,d.b)*.6*(1.-.5*off));c=mix(c,vec3(.84,.12,.72),smoothstep(.53,.65,C)*.8);
 // Deep and dark; the neon glows out of it.
 c*=mix(vec3(.34,.40,.62),vec3(1.05,1.06,1.10),smoothstep(.38,.58,a.b*.5+d.r*.5+.10*(1.-off)));
 // Thin pale lines, as drawn: where two drifting hills of color meet. Wider and fainter far off, so they never flicker.
 vec2 s=w;float n=textureLod(lawnS,s*.085+(d.rg-.5)*.24+vec2(-t,t*1.3),1.).r,thin=.012+far*.0016,line=smoothstep(thin*2.4,thin*.4,abs(n-.5))/(1.+far*.045),glow_=smoothstep(.085,.0,abs(n-.5));
 c+=vec3(.16,.42,.46)*glow_*(1.-.45*off)*.24;c=mix(c,vec3(.80,.98,.98),max(line*.26*(1.-.35*off),foam));
 // The further from the pool, the darker, (The pale mist that creeps over it is the sheet in mermaid-air.js.)
 float deep=smoothstep(1.2,8.,pool_)*room;c*=1.-.58*deep-.22*(1.-room);
 // The pool glows pink into it.
 c+=vec3(1.,.08,.52)*exp(-max(0.,pool_)*1.7)*.62*room;
 // What it mirrors: a dark violet night with pale shreds in it, the glows of the room low along the walls, and the pool, drawn out into long shaking streaks of pink. More of it the flatter you look along the water. Then glitter: many sharp sparks that come and go where the small ripples cross, thickest on the way to a light.
 float seen=1.-max(0.,dot(m,e));vec3 v=reflect(-e,m);v.y=abs(v.y);vec4 k_=textureLod(lawnS,v.xz/(v.y+.45)*.16+.2,1.5);vec3 sky=mix(vec3(.030,.018,.12),vec3(.26,.16,.78),smoothstep(.50,.68,k_.r));sky=mix(sky,vec3(.30,.86,1.),smoothstep(.58,.70,k_.g)*.8);
 float low_=1.-v.y;low_*=low_;sky+=mix(vec3(.50,.09,.74),vec3(.06,.46,.78),smoothstep(.40,.60,k_.b))*low_*low_*.60*room;vec3 to=normalize(vec3(mid.x,1.0,mid.y)-at);sky+=vec3(1.,.10,.58)*pow(max(0.,dot(v,to)),14.)*1.25*room;float seen2=seen*seen;c=mix(c*(1.-.34*seen),sky*1.25,.08+.88*seen2);
 vec3 h1=normalize(e+vec3(-.45,.80,-.30)),h2=normalize(e+to);float s1=max(0.,dot(m,h1)),s2=max(0.,dot(m,h2)),spark=smoothstep(.65,.76,textureLod(lawnS,(at.xz-run*2.2)*vec2(3.1,2.1)+m.xz*.5,log2(1.+far*.45)).g*.66+y.r*.34);s1*=s1;s1*=s1;s1*=s1;s2*=s2;s2*=s2;s2*=s2;
 c+=vec3(.75,.88,1.)*(pow(s1,64.)*.95+spark*s1*s1*s1*.95)+vec3(1.,.55,.86)*(pow(s2,46.)*.75+spark*s2*s2*s2*.85)*room+vec3(.4,.6,.62)*clamp(dot(lift,vec2(.7,-.4))*4.,-.18,.7);seen=seen2;
 // The black mist lies thick on it along the walls.
 c=mix(c,vec3(.115,.070,.27),smoothstep(.5,5.,pool_)*room*.22);c=mix(c,BLACK,dark);line*=1.-dark;
 float solid=max(mix(.70,.97,min(1.,seen*1.3+far*.03+line*.4))-.18*near_,dark);c=mix(c,gloom(away),away);o=vec4(grain(c,.075),solid);}`];
// The gravestones. l: the place on the stone itself, so the grey, the cracks and the moss lean with it. tone: how light a grey; open_: 0 deep in a crack.
const GRAVE=[`layout(location=0) in vec3 v;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec3 l;uniform vec3 R,U,D;uniform vec2 tanF;out vec3 at,nor,own;out vec3 is;void main(){at=v;nor=n;own=l;is=a.xyz;vec3 r=v-eye;${PLACE}}`,
`in vec3 at,nor,own,is;out vec4 o;${MIST1}${STONE}
void main(){${THROUGH}float far=length(at-eye),open_=is.x;vec3 n=normalize(nor),e=(eye-at)/far;vec2 p=vec2(own.x+own.z*.8,own.y+own.z*.6)+is.z*23.;
 float rough=textureLod(lawnS,p*1.1,log2(1.+far*.5)).r,low=exp(-max(0.,at.y)*1.3),damp=.30+.42*exp(-max(0.,at.y-.1)*2.2)+.30*max(0.,n.y)-.16*open_+.12*is.z;
 vec4 g=textureLod(lawnS,p*3.7,log2(1.+far*1.6)),q=vec4(.5);if(far<5.)q=mix(textureLod(lawnS,p.yx*9.+.3,log2(1.+far*4.)),q,smoothstep(3.,5.,far));float near_=1./(1.+far*.12),pit=smoothstep(.40,.30,g.r*.6+q.g*.4)*near_;
 // Pitted and gritty up close; the moss is in tufts.
 damp+=(q.b-.5)*.22+(g.g-.5)*.30;vec3 c=stone_(p,is.y,damp,far)*(.74+.52*rough)*(1.+((g.b-.5)*.75+(q.r-.5)*.8)*near_)*(1.-.55*pit);c*=mix(.10,1.,smoothstep(.04,.85,open_));
 // Wet and dark where the water has been.
 c*=mix(vec3(.34,.44,.52),vec3(1),smoothstep(${f(WATER)},${f(WATER+.13)},at.y+(rough-.5)*.12));
 // Lit by the pool, pale and pink, by the water from below, and by a little violet night from above.
 vec3 to=vec3(${f(POOL.x+POOL.ax*POOL.long/2)},.9,${f(POOL.z+POOL.az*POOL.long/2)})-at;float d=length(to);to/=d;float lit=max(0.,dot(n,to)*.8+.2)/(1.+d*d*.035);
 vec3 lamp=vec3(.30,.27,.40)*(.55+.45*n.y)+vec3(.62,.60,.78)*max(0.,dot(n,normalize(vec3(.55,.62,.35))))+vec3(1.05,.92,1.12)*lit+vec3(.10,.62,.72)*low*(.65-.35*n.y);
 // Away from the pool they sink into the night, and only a violet edge of them is left.
 float gone=smoothstep(2.5,9.,d);lamp*=1.-.62*gone;c=c*lamp*vec3(.86,.80,.98)+vec3(.17,.07,.36)*pow(1.-max(0.,dot(n,e)),2.5)*(.35+.5*gone)*open_+vec3(.05,.22,.27)*pow(1.-max(0.,dot(n,e)),4.)*low*open_;
 c=mix(c,vec3(.016,.011,.034),mist_(at)*.80);c=mix(c,gloom(away),away);o=vec4(grain(c,.07),1);}`];
export function createMermaid({gl,program,fill}){const shell=createKinds({gl,program},SHELL,[[5],[1],[2],[3],[6,0],[4]],{}),pool=createPool({gl,program,fill}),flood=program(...FLOOD),grave=program(...GRAVE),air=createAir({gl,program,fill});let stones=null;let hot=0,went=0,when=null,swum=0;
 const quads=(()=>{const d=[],quad=(kind,n,[a,b,c,e])=>{for(const p of [a,b,c,a,c,e])d.push(...p,...n,kind);},{x0,x1,half:W,h:H}=MER,{half:w,h:L}=WAY,A=Z-W,B=Z+W,h=DOOR.half,T=DOOR.h,Y=BOTTOM,I=-IN,O=-HALF;
  // The room's walls are stone as in the hallway, up to S; over that the night.
  const S=HIGH_,B1=WATER-.22;quad(0,[0,0,1],[[x0,S,A],[x1,S,A],[x1,H,A],[x0,H,A]]);quad(0,[0,0,-1],[[x0,S,B],[x1,S,B],[x1,H,B],[x0,H,B]]);quad(0,[1,0,0],[[x1,S,A],[x1,S,B],[x1,H,B],[x1,H,A]]);quad(0,[-1,0,0],[[x0,S,A],[x0,S,B],[x0,H,B],[x0,H,A]]);
  pile(d,{O:[x1,B1,A],U:[1,0,0],V:[0,1,0],N:[0,0,1],w:x0-x1,h:S-B1,kind:6,seed:41});pile(d,{O:[x1,B1,B],U:[1,0,0],V:[0,1,0],N:[0,0,-1],w:x0-x1,h:S-B1,kind:6,seed:42});pile(d,{O:[x1,B1,A],U:[0,0,1],V:[0,1,0],N:[1,0,0],w:2*W,h:S-B1,kind:6,seed:43});
  for(const m of [-1,1])pile(d,{O:[x0,B1,Z+(m<0?-W:w+.6)],U:[0,0,1],V:[0,1,0],N:[-1,0,0],w:W-w-.6,h:S-B1,kind:6,seed:45+m});pile(d,{O:[x0,L+.55,Z-w-.6],U:[0,0,1],V:[0,1,0],N:[-1,0,0],w:2*w+1.2,h:S-L-.55,kind:6,seed:48});quad(0,[0,-1,0],[[x0,H,A],[x1,H,A],[x1,H,B],[x0,H,B]]);
  // Walls with an opening: the room's around the hallway (a frame of blocks, then night), and the hallway's around the doorway.
  const holed=(kind,x,o,top,wide,high,open=1)=>{for(const [a,b,y] of [[-wide,-o,Y],[o,wide,Y],[-o,o,top]])quad(kind,[-open,0,0],[[x,y,Z+a],[x,y,Z+b],[x,high,Z+b],[x,high,Z+a]]);};holed(1,x0,w,L,w+.6,L+.55,.1);holed(1,I,h,T,w,L,.1);
  for(const s of [-1,1])quad(1,[0,0,-s*.1],[[I,Y,Z+s*w],[x0,Y,Z+s*w],[x0,L,Z+s*w],[I,L,Z+s*w]]);quad(2,[0,-.1,0],[[I,L,Z-w],[x0,L,Z-w],[x0,L,Z+w],[I,L,Z+w]]);
  // The blocks, a little out from those flat walls, which only show, dark, through a chink.
  const B0=WATER-.22,X=[-1,0,0],UP=[0,1,0],F=[0,0,1];
  for(const s of [-1,1]){lay(d,{O:[x0,B0,Z+s*w],U:[1,0,0],V:UP,N:[0,0,-s],w:I-x0,h:L-B0,kind:1,seed:3+s});lay(d,{O:[I,0,Z+s*h],U:[1,0,0],V:UP,N:[0,0,-s],w:O-I,h:T,kind:1,deep:.045,seed:13+s});}
  lay(d,{O:[x0,L,Z-w],U:[1,0,0],V:F,N:[0,-1,0],w:I-x0,h:2*w,kind:2,high:.68,wide:1.05,seed:7});lay(d,{O:[I,T,Z-h],U:[1,0,0],V:F,N:[0,-1,0],w:O-I,h:2*h,kind:1,deep:.045,seed:8});
  const face=(x,o,top,wide,high,seed)=>{for(const m of [-1,1])lay(d,{O:[x,B0,Z+(m<0?-wide:o)],U:F,V:UP,N:X,w:wide-o,h:high-B0,kind:1,wide:.55,seed:seed+m});lay(d,{O:[x,top,Z-o],U:F,V:UP,N:X,w:2*o,h:high-top,kind:1,wide:.55,seed:seed+4});};face(x0,w,L,w+.6,L+.55,20);face(I,h,T,w,L,30);
  quad(4,[0,1,0],[[I,Y,Z-w],[x0,Y,Z-w],[x0,Y,Z+w],[I,Y,Z+w]]);quad(4,[0,1,0],[[x0,Y,A],[x1,Y,A],[x1,Y,B],[x0,Y,B]]);
  quad(3,[0,1,0],[[O,0,Z-h],[I,0,Z-h],[I,0,Z+h],[O,0,Z+h]]);quad(3,[-1,0,0],[[I,Y,Z-h],[I,Y,Z+h],[I,0,Z+h],[I,0,Z-h]]);quad(1,[0,-.1,0],[[O,T,Z-h],[I,T,Z-h],[I,T,Z+h],[O,T,Z+h]]);for(const s of [-1,1])quad(1,[0,0,-s*.1],[[O,0,Z+s*h],[I,0,Z+s*h],[I,T,Z+s*h],[O,T,Z+s*h]]);
  // Stepping stones: slabs of broken rock. Each has a few straight sides, a top that is nearly flat, one or two corners broken off, and is wider below the water. Tops stay as high and about as wide as s says: people stand on them.
  STEPS.forEach((s,k)=>{const N=20,T=s.top,rnd=(a,b=0)=>{const v=Math.sin(k*127.1+a*311.7+b*74.7+3.3)*43758.5453;return v-Math.floor(v);},round=[[0,T+.010],[.48,T+.010],[.82,T+.004],[.95,T-.012],[1.0,T-.045],[1.03,T-.12],[1.02,WATER+.02],[1.08,WATER-.08],[1.25,BOTTOM]],L=round.length-1,M=6+(rnd(1)>.5?1:0),sides=Array.from({length:M},(_,m)=>[(m+.55*rnd(2,m))/M*Math.PI*2,.84+.17*rnd(3,m)]),chips=[0,1].map(m=>[rnd(4,m)*Math.PI*2,.05+.05*rnd(5,m)]),turn_=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),
    at=(i,j)=>{const g=i/N*Math.PI*2,out=Math.min(1.13,...sides.map(([a,w])=>{const c=Math.cos(g-a);return c>.2?w/c:9;}))*(1+(rnd(i,j+9)-.5)*(j>3?.055:.02)),w=round[j][0]*out;let y=round[j][1];if(j&&j<7){y+=(rnd(i,j+20)-.5)*(j<3?.012:.020);for(const [a,deep] of chips)y-=deep*Math.max(0,1-turn_(g,a)/.55)*(j<2?0:j===2?.25:j<6?1:.3);}return [s.x+Math.cos(g)*s.r*w,Math.max(y,j<7?WATER+.012:-9),s.z+Math.sin(g)*s.r*w];},
    P=Array.from({length:N},(_,i)=>round.map((_,j)=>at(i,j))),nor=(i,j)=>{if(!j)return [0,1,0];const u=P[(i+1)%N][j],v=P[(i+N-1)%N][j],a=P[i][j-1],b=P[i][Math.min(L,j+1)],p=u.map((n,c)=>n-v[c]),q=b.map((n,c)=>n-a[c]),n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=Math.hypot(...n)*(n[0]*(P[i][j][0]-s.x)+n[1]*.5+n[2]*(P[i][j][2]-s.z)<0?-1:1);return n.map(c=>c/l);},key=5+.44*rnd(6);
   for(let i=0;i<N;i++)for(let j=0;j<L;j++)for(const t of [[[i,j],[i+1,j+1],[i,j+1]],[[i,j],[i+1,j],[i+1,j+1]]]){if(!j&&t[1][1]===0)continue;for(const [a,b] of t)d.push(...P[a%N][b],...nor(a%N,b),key);}});
  // Every triangle turned to face the way it looks, so the far sides of the blocks need not be painted.
  for(let i=0;i<d.length;i+=21){const e=k=>[0,1,2].map(c=>d[i+k*7+c]-d[i+c]),[a,b]=[e(1),e(2)],n=c=>d[i+3+c]+d[i+10+c]+d[i+17+c];if((a[1]*b[2]-a[2]*b[1])*n(0)+(a[2]*b[0]-a[0]*b[2])*n(1)+(a[0]*b[1]-a[1]*b[0])*n(2)<0)for(let c=0;c<7;c++)[d[i+7+c],d[i+14+c]]=[d[i+14+c],d[i+7+c]];}return d;})();
 const room=gl.createVertexArray();{const {data,ix}=joined(quads,7);gl.bindVertexArray(room);fill(data);[[0,3,0],[1,3,12],[2,1,24]].forEach(([i,n,at])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,at);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,shell.sort(ix,i=>data[i*7+6]),gl.STATIC_DRAW);gl.bindVertexArray(null);}
 const flat=(()=>{const d=[];for(const [a,b,w] of [[-IN,MER.x0,WAY.half],[MER.x0,MER.x1,MER.half]])for(const [x,z] of [[a,-w],[b,-w],[b,w],[a,-w],[b,w],[a,w]])d.push(x,WATER,Z+z);return d;})(),sea=gl.createVertexArray();gl.bindVertexArray(sea);fill(flat);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 // Every gravestone in its own place, over one list of points; near: the fine and the coarse triangles of each.
 async function load({got,url}){const m=await unpacked(got,url,1),{P,N,lists}=m,open_=m.more[0],names=Object.keys(SHAPES),B=28,parts=[],ix=[],first=[],count=[];
  names.forEach((_,j)=>{[first[j],count[j]]=m.points(j);});
  const all=new ArrayBuffer(GRAVES.reduce((s,g)=>s+count[names.indexOf(g.shape)],0)*B),F=new Float32Array(all),I=new Int8Array(all),C=new Uint8Array(all),S=new Int16Array(all);let base=0;
  GRAVES.forEach((g,i)=>{const j=names.indexOf(g.shape),[ca,sa,cb,sb,cy,sy]=[g.back,g.side,g.yaw].flatMap(t=>[Math.cos(t),Math.sin(t)]),turn=(x,y,z)=>{[y,z]=[y*ca+z*sa,z*ca-y*sa];[x,y]=[x*cb-y*sb,y*cb+x*sb];return [x*cy+z*sy,y,z*cy-x*sy];};
   for(let q=0;q<count[j];q++){const v=first[j]+q,w=base+q,l=P.map(p=>p[v]/10000),p=turn(...l.map(t=>t*g.size));F[w*7]=g.x+p[0];F[w*7+1]=BOTTOM+p[1];F[w*7+2]=g.z+p[2];turn(...N.map(t=>t[v])).forEach((t,c)=>I[w*B+12+c]=t);C.set([open_[v],g.tone*255,i*37%256,0],w*B+16);l.forEach((t,c)=>S[w*14+10+c]=t*10000);}
   parts.push([0,1].map(l=>{const [s,c]=m.span(l,j),from=ix.length;for(let t=s;t<s+c;t++)ix.push(lists[l][t]-first[j]+base);return [from*4,c];}));base+=count[j];});
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);[[3,gl.FLOAT,false,0],[3,gl.BYTE,true,12],[4,gl.UNSIGNED_BYTE,true,16],[3,gl.SHORT,true,20]].forEach(([c,type,whole,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,type,whole,B,from);});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);stones={vao,parts};}
 const HIGH=GRAVES.map(g=>SHAPES[g.shape][2]*g.size);
 // The strip of wall around the doorway, as at the others.
 const rim=gl.createVertexArray();gl.bindVertexArray(rim);{const a=.5,h=DOOR.half,T=DOOR.h,d=[];for(const [z0,z1,y0,y1] of [[-h-a,-h,-.05,T+a],[h,h+a,-.05,T+a],[-h,h,T,T+a]])for(const [z,y] of [[z0,y0],[z1,y0],[z1,y1],[z0,y0],[z1,y1],[z0,y1]])d.push(-HALF,y,Z+z);fill(d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);}
 // How far in past its doorway anything can show from outside, seen at a slant: from far down the endless room that is only the frame. Everything, once you are in or right before it.
 const deep=eye=>{const off=Math.abs(eye[2]-Z)-DOOR.half;return eye[0]<=-HALF||off<=.05?1e9:(DOOR.half+WAY.half+.1)*(eye[0]+HALF)/off;};
 return {load:o=>Promise.all([load(o),pool.load({got:o.got,url:o.her})]),rim(){gl.bindVertexArray(rim);gl.drawArrays(gl.TRIANGLES,0,18);},
  draw({set,you,cat,eye,inView,t=0,tall=600}){
   if(when!==t){const go=1-Math.exp(-Math.min(.1,Math.max(0,t-(when??t)))*6);when=t;hot+=(wet(you.x,you.z)-hot)*go;went+=(Math.min(1,Math.hypot(you.vx||0,you.vz||0)/2)-went)*go;swum+=(Math.min(1,cat().speed/1.6)-swum)*go;}
   const far=deep(eye),hall=far>IN-HALF-.02,room_=far>-HALF-MER.x0-.1;
   if(stones&&room_){set(grave);gl.bindVertexArray(stones.vao);gl.enable(gl.CULL_FACE);GRAVES.forEach((g,i)=>{const h=HIGH[i];if(!inView(g.x,BOTTOM+h*.55,g.z,h*.62))return;const [from,n]=stones.parts[i][eye[0]<-IN&&tall/Math.max(.5,Math.hypot(eye[0]-g.x,eye[1]-1,eye[2]-g.z))>130?0:1];gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from);});gl.disable(gl.CULL_FACE);}
   const now=tailAt(t);if(room_)pool.solid({set,eye,inView,tall,now});
   gl.bindVertexArray(room);const stony=k=>k===1||k===2;// In the hallway the depth goes first, so no stone is painted that another covers.
   if(hall){if(eye[0]<-HALF&&eye[0]>MER.x0)shell.before(set,()=>{});gl.enable(gl.CULL_FACE);shell.draw(set,()=>{},stony);gl.disable(gl.CULL_FACE);}if(room_){gl.enable(gl.CULL_FACE);shell.draw(set,()=>{},k=>k===6);gl.disable(gl.CULL_FACE);}shell.draw(set,()=>{},k=>!stony(k)&&k!==6&&(k===3||(k===0?room_:hall)));if(!hall)return;
   // The water last, for it is seen through.
   set(flood);gl.uniform4f(flood.u.wade,you.x,you.z,hot,went);{const o=cat();gl.uniform4f(flood.u.cat,o.x,o.z,o.thin?afloat(o.x,o.y,o.z):0,swum);gl.uniform2f(flood.u.nose,Math.sin(o.yaw),-Math.cos(o.yaw));}gl.uniform2f(flood.u.rings,now.dipped,now.flicked);gl.bindVertexArray(sea);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,flat.length/3);if(room_)pool.clear({set,inView,now,eye,tall});
   // What hangs in the air, last: only from inside, growing as you come down the hallway.
   if(room_&&eye[0]<-IN-1){const much=Math.min(1,(-IN-1-eye[0])/4);air.draw(set,much);}gl.disable(gl.BLEND);}};}
