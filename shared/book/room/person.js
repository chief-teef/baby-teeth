// The person you walk around as: the author, from their own two drawings. Their shapes are modelled by scripts/room/person.mjs; here they are
// unpacked, posed (feet stay where they touch the ground), and painted: airbrushed colors, inked edges, a face that melts.
import {TUB} from './bath-way.js';
import {BONES,JOINTS,PARENT,KIND} from './person-rig.js';
import {HALF,DOOR,DESK,BATHZ,MERZ,BEDZ,BEDFROM,CROSSZ,CROSSFROM,POOLZ,POOLFROM,WASHZ,WASHFROM} from './shaders.js';
import {FROM} from './mermaid-way.js';
import {CROSSES} from './cross-way.js';
import {END} from './exit.js';
import {DEN,place} from './car-wash-way.js';
const GATE=place(DEN.u0,0).x;
import {LAMPS,shineStars} from './lamps.js';
import {SOFT2,UNITS,samplers} from './bake.js';
import {JOINTREST} from './darren-rig.js';
import {createJoint,hold,frame,cross} from './joint.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),K=Object.fromEntries(Object.entries(KIND).map(([k,n])=>[k,String(n)]));
// Seen through a doorway, nothing of a body shows beside it. at: the point, eye: where you look from.
export const GATES=`if(eye.x<${f(HALF)}&&at.x>${f(HALF+.001)}){vec3 g=eye+(at-eye)*(${f(HALF)}-eye.x)/(at.x-eye.x);if(abs(g.z-(at.z>18.&&at.x<60.?at.z>${f(CROSSFROM)}?${f(CROSSZ)}:at.z>${f(BEDFROM)}?${f(BEDZ)}:${f(BATHZ)}:${f(DOOR.z)}))>${f(DOOR.half)}||g.y>${f(DOOR.h)})discard;}
 if(eye.x>${f(-HALF)}&&at.x<${f(-HALF-.001)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);if(abs(g.z-(at.z>${f(WASHFROM)}?${f(WASHZ)}:at.z>${f(POOLFROM)}?${f(POOLZ)}:at.z>${f(FROM)}?${f(MERZ)}:${f(DOOR.z)}))>${f(DOOR.half)}||g.y>${f(DOOR.h)})discard;}`;
// The light of every room on a body: from at, foot (where it stands), its facing n, the way to your eye e, shade_ (how open the spot is), shadow and wrap. Gives l, and the pieces shine is made of.
export const LIGHT=` // Outside: the painted sky, the lawn's purple from below, the one sun. In the hall: neon from the floor and both walls.
 float below=step(60.,at.x)*step(at.x,200.),soap=smoothstep(${f(HALF-.9)},${f(HALF+.7)},-at.x),inside_=max(soap,smoothstep(${f(HALF-.9)},${f(HALF+.7)},at.x)*(1.-below)),face_=max(0.,dot(n,e)),s=dot(n,SUN);vec3 r=reflect(-e,n);
 float sun=smoothstep(-.18*wrap,.62,s)*mix(.35,1.,shade_);if(at.x<${HALF}&&max(abs(at.x-DESK.x)-deskHalf.x,abs(at.z-DESK.y)-deskHalf.y)<1.)sun*=past(at);sun*=wind(foot.xz).y*(1.-below);
 float dim=smoothstep(.12,.85,shade_);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*sun+vec3(.26,.24,.25)*face_*face_;
 float low=exp(-max(at.y,0.)*.75);vec3 night=vec3(.5,.42,.58)+vec3(.62,.05,.52)*(.5-.5*n.y)*(.3+low)+vec3(.02,.42,.52)*pow(max(0.,n.z),1.3)+vec3(.42,.12,.7)*pow(max(0.,-n.z),1.3)+vec3(.24,.2,.27)*face_*face_+vec3(.2,.16,.28)*max(0.,n.y);
 // Among the bubbles: pale light from above, the floor's blue from below, pink off the tiles.
 night=mix(night,vec3(.74,.70,.74)+vec3(.02,.24,.34)*(.5-.5*n.y)*(.35+low)+vec3(.2,.12,.14)*abs(n.z)+vec3(.24,.26,.22)*max(0.,n.y)+vec3(.12)*face_*face_,soap);
 // In the static behind the exit: hardly any light, and what there is is pink.
 night=mix(night,vec3(.46,.37,.45)+vec3(.24,.17,.23)*max(0.,dot(n,normalize(vec3(.74,.72,.20))))+vec3(.20,.17,.20)*face_*face_,soap*smoothstep(${f(END-.2)},${f(END+1.1)},at.z));
 // In the bathtub room: blue and teal off the glass tiles, violet from below.
 float bath=step(18.,at.z)*step(at.z,${f(BEDFROM)})*step(at.x,60.)*step(0.,at.x);night=mix(night,vec3(.56,.58,.74)+vec3(.30,.12,.40)*(.5-.5*n.y)*(.35+low)+vec3(.02,.26,.34)*pow(max(0.,n.z),1.3)+vec3(.10,.10,.42)*pow(max(0.,-n.z),1.3)+vec3(.2,.24,.26)*max(0.,n.y)+vec3(.18)*face_*face_,bath);
 // In the flooded graveyard: a blue night, cyan and turquoise up off the water, pink from the pool's side.
 float mer=step(${f(FROM)},at.z)*step(at.z,${f(POOLFROM)})*step(at.x,0.);night=mix(night,vec3(.46,.46,.66)+vec3(.05,.50,.56)*(.5-.5*n.y)*(.4+low)+vec3(.36,.06,.26)*pow(max(0.,-n.x),1.3)+vec3(.05,.12,.34)*pow(max(0.,n.x),1.3)+vec3(.14,.14,.30)*max(0.,n.y)+vec3(.16)*face_*face_,mer);
 // In the bedroom: even white light from the walls, most of it up off the white floor.
 float bed_=step(${f(BEDFROM)},at.z)*step(at.z,${f(CROSSFROM)})*step(at.x,60.)*step(0.,at.x);night=mix(night,vec3(.74,.73,.77)+vec3(.20,.19,.22)*(.5-.5*n.y)*(.4+low)+vec3(.10)*abs(n.z)+vec3(.06)*max(0.,n.y)+vec3(.12)*face_*face_,bed_);
 // In the bunny woman's room: nearly black, but for the light of the crosses, from their side and stronger the nearer you are.
 float cross_=step(${f(CROSSFROM)},at.z)*step(at.x,60.)*step(0.,at.x);night=mix(night,vec3(.120,.090,.165)*(.8+.2*n.y)+vec3(1.,.36,.90)*3.6/(1.+1.05*dot(at.xz-vec2(${f(CROSSES[0].x)},${f(CROSSES[0].z)}),at.xz-vec2(${f(CROSSES[0].x)},${f(CROSSES[0].z)})))*(.25+.75*max(0.,dot(n,normalize(vec3(${f(CROSSES[0].x)}-at.x,.3,${f(CROSSES[0].z)}-at.z))))),cross_);
 // By the star pool: blue off walls and carpet, green from above, orange and cyan from the glitch wall.
 float pool_=step(${f(POOLFROM)},at.z)*step(at.z,${f(WASHFROM)})*step(at.x,0.);night=mix(night,vec3(.42,.44,.84)*(.80-.20*n.y)+vec3(.12,.42,.16)*max(0.,n.y)+(at.y>1.1?vec3(.46,.20,.08):vec3(.06,.36,.42))*max(0.,-n.x)+vec3(.95,.45,.14)*(.25+.75*max(0.,-n.z))*step(at.x,${f(-HALF-8.25)})*1.1/(1.+.9*pow(at.z-${f(POOLZ-2.34)},2.))+vec3(.16)*face_*face_,pool_);bath=max(bath,max(mer,max(bed_,max(cross_,pool_))));
 // At the car wash: a colored night, mint and pink from the sign ahead, violet up off the wet ground, the pale sky on top.
 float wash_=step(${f(WASHFROM)},at.z)*step(at.x,0.);night=mix(night,vec3(.50,.42,.54)+vec3(.50,.16,.46)*(.5-.5*n.y)*(.35+low)+vec3(.08,.66,.54)*pow(max(0.,-n.x),1.4)*(1.+1.1*smoothstep(-8.,-17.,at.x))+vec3(.62,.06,.42)*pow(max(0.,-n.z),1.5)*(1.+.6*smoothstep(-8.,-17.,at.x))+vec3(.14,.34,.16)*pow(max(0.,n.z),1.5)+vec3(.22,.20,.24)*max(0.,n.y)+vec3(.16)*face_*face_,wash_);bath=max(bath,wash_);
 // Inside its bay the sign no longer reaches them.
 night*=1.-.38*wash_*(1.-smoothstep(${f(GATE+1.6)},${f(GATE+3.6)},at.x));
 // And in the small static room behind it, as behind the exit; the light comes over the right shoulder of whoever walks in.
 night=mix(night,vec3(.46,.37,.45)+vec3(.24,.17,.23)*max(0.,dot(n,normalize(vec3(-.20,.72,.74))))+vec3(.20,.17,.20)*face_*face_,wash_*(1.-smoothstep(${f(GATE-1.1)},${f(GATE+.2)},at.x)));
 // The water in the tub lights whoever stands by it, violet and teal by turns.
 {vec2 tub_=max(vec2(${f(TUB.x0)}-at.x,abs(at.z-${f(BATHZ)})-${f(TUB.half)}),0.);float off=length(tub_);vec2 to_=vec2(tub_.x,-sign(at.z-${f(BATHZ)})*tub_.y)/(off+.05);night+=bath*mix(vec3(.42,.12,.62),vec3(.02,.44,.52),.5+.5*sin(at.z*1.3+at.x*1.1+time*.4))*exp(-off*.8-max(0.,at.y-.75)*.9)*(.45+.55*max(0.,dot(n.xz,to_)));}
 // On the hill: a blue night from above, bands of violet behind the door, green off the grass.
 day=mix(day,vec3(.5,.5,.64)+vec3(.1,.12,.3)*n.y+vec3(.24,.06,.16)*max(0.,n.z)+vec3(.04,.24,.08)*max(0.,-n.y+.25)+vec3(.24,.23,.3)*face_*face_,below);
 // Airbrushed: the side away from the light melts into a colored dark.
 float turn=mix(smoothstep(-.55,.35,s),smoothstep(-.7,.5,n.y*.5+dot(n,normalize(vec3(-.4,.2,.6)))),max(inside_,below));vec3 l=mix(day,night,inside_)*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;
 // The colored lamps of the room, on top; the room's own even light steps back a little for them, so nothing burns out.
 vec3 hue_=lampsOn(at,n,inside_*(1.-bath),soap,below)*mix(.35,1.,dim);l=l*(1.-.45*min(1.,max(hue_.r,max(hue_.g,hue_.b))))+hue_*1.05;`;
// The same light for what never leaves the endless room's left side: the hill, the bathtub room and the colored lamps are always nothing there, so they are left out.
export const indoors=light=>[[/float below=[^;]*?\),soap/,'float below=0.,soap'],[/float bath=[^;]*;/,'float bath=0.;'],[/float mer=[^;]*;/,'float mer=0.;'],[/float bed_=[^;]*;/,'float bed_=0.;'],[/float cross_=[^;]*;/,'float cross_=0.;'],[/float pool_=[^;]*;/,'float pool_=0.;'],[/float wash_=[^;]*;/,'float wash_=0.;'],[/ \{vec2 tub_=.*\n/,''],[/lampsOn\([^)]*\(1\.-bath\)[^)]*\)/,'vec3(0)']].reduce((s,[a,b])=>{if(!a.test(s))throw Error('indoors: '+a);return s.replace(a,b);},light);
// Where the eyes are, standing: as high as the author's own, in these boots.
export const LOOK=[0,1.495,.1];
// How far the eyes come down in a full crouch.
export const DUCK=.55;
export const PERSON=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec2 a;layout(location=5) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}];uniform vec3 swing,foot;const float ink=0.;out vec3 at,nor,rest,back;out vec2 q;out vec3 tone;flat out int kind;
void main(){vec3 p=v*(32767./16000.);kind=int(more.x*255.+.5);q=a*(32767./4000.);rest=p;tone=vec3(more.y,more.z,more.w*1.25);back=n.xyz;
 // The star's lower points stretch and draw back as they run.
 if(kind==${K.star})p.y-=more.y*(.004+.004*sin(time*.9+p.x*40.));
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<4;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));
 // Hair and hems trail behind; what lies against the body doesn't swing into it.
 if(kind!=${K.star}&&more.y>0.){vec2 out_=normalize(at.xz-foot.xz+1e-4);vec3 s=swing;float in_=min(0.,dot(s.xz,out_));s.xz-=out_*in_*.85;at+=s*more.y*more.y*(kind==${K.hair}?1.:.5);if(kind==${K.hair})at.xz+=out_*more.y*.006*sin(time*1.3+p.x*17.+p.y*9.);}
 vec3 r=at-eye;float far=length(r);
 // The inked edge: the same shape, a little fatter, seen from inside. It is as uneven as a brush.
 if(ink>0.){float fat=clamp(far*tanF.y/size.y*2.5,.0009,.02)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28);if(kind==${K.ink}||kind==${K.metal}||kind==${K.lace}||kind==${K.nail})fat*=.45;if(kind==${K.star})fat*=.75;at+=nor*fat;r=at-eye;}
 float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}`,
`in vec3 at,nor,rest,back;in vec2 q;in vec3 tone;flat in int kind;out vec4 o;uniform float thin;uniform sampler2D faceT;uniform vec3 foot;
${LAMPS}
float hash(vec2 p){return texelFetch(grainS,ivec2(floor(p))&255,0).r;}
${SOFT2}
// A brush line along x that swells, thins out and breaks.
float brush(float d,float along,float wide,float seed){float s=soft_(vec2(along,seed*7.3)),w=wide*smoothstep(.38,.8,s);float aa=fwidth(d)+1e-5;return (1.-smoothstep(w-aa,w+aa,abs(d)))*step(.38,s)*min(1.,w/aa*1.5);}
void main(){
 float away=0.;${GATES}
 float far=length(at-eye);if(thin<1.&&texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).g>=thin)discard;away=eye.x>60.?0.:fogged(far);
 vec3 n=normalize(nor),e=normalize(eye-at),base=vec3(.5),glow=vec3(0),shadow=vec3(.42,.2,.44);float gloss=0.,hard=40.,line=0.,bump=0.,wrap=1.,sheen=0.,fine=max(length(dFdx(rest)),length(dFdy(rest)));
 if(kind==${K.hair}){float v=q.y,u=q.x;
  // Pastel pink where it grows, dark pink at the ends.
  float m=v+.08*(soft_(vec2(u*2.,v*6.))-.5);base=mix(vec3(1.08,.74,.87),vec3(1.05,.5,.71),smoothstep(.07,.32,m));base=mix(base,vec3(.86,.13,.43),smoothstep(.28,.58,m));base=mix(base,vec3(.45,.02,.2),smoothstep(.55,.88,m));base*=tone.z;
  float strand=soft_(vec2(u*46.,v*4.)),fine=soft_(vec2(u*150.,v*5.));base*=.72+.36*strand+.2*fine;
  float cell=floor(u*2.2+.25);line=brush(fract(u*2.2+.25)-.5+.1*sin(v*9.+cell),v*3.6+cell*3.,.05,cell+3.)*.85;cell=floor(u*3.7);line=max(line,brush(fract(u*3.7)-.5+.16*sin(v*7.+cell*2.),v*5.+cell*5.,.034,cell+40.)*.7);line*=smoothstep(.015,.06,v);
  shadow=mix(vec3(.62,.26,.5),vec3(.34,.08,.3),v);gloss=.24;hard=14.;sheen=.5;}
 else if(kind==${K.face}||kind==${K.skin}){
  if(kind==${K.face}){vec3 paint=texture(faceT,q).rgb;base=mix(vec3(.93,.82,.86),paint*paint*(1.55-.55*paint),smoothstep(-.12,.3,back.z));float dark=1.-dot(base,vec3(.34));gloss=.1+.25*smoothstep(.6,.95,dark)*step(rest.y,1.46);hard=30.;shadow=vec3(.6,.36,.56);
   // White paint ends under the jaw.
   {float rub=soft_(vec2(atan(rest.x,rest.z)*9.,rest.y*26.)),wipe=soft_(vec2(atan(rest.x,rest.z)*30.,rest.y*34.+rub*3.)),e_=rest.y+(rest.z-.055)*.62+(rub-.5)*.03+(wipe-.5)*.014,on=smoothstep(1.345,1.432,e_);base=mix(vec3(.86,.6,.54),mix(vec3(.88,.56,.58),base,smoothstep(.25,1.,on)),smoothstep(0.,.6,on)*(.86+.14*wipe));}}
  else{base=vec3(.91,.63,.55);base=mix(base,vec3(.93,.42,.5),.5*smoothstep(.75,.69,rest.y));gloss=.12;hard=18.;shadow=vec3(.56,.26,.36);}}
 else if(kind==${K.knit}||kind==${K.rib}){vec2 q=vec2(q.x>2.?q.x-2.5:atan(rest.x,rest.z)*.18511,q.y),g=kind==${K.knit}?vec2(q.x*92.,q.y*74.):vec2(q.x*105.,q.y*60.);float w=fine*150.,near=1.-smoothstep(.5,1.5,w);
  // Every stitch is a small v; ribs run straight up.
  float k=fract(g.x)-.5,t=fract(g.y+abs(k)*1.1)-.5,st=kind==${K.knit}?(1.-smoothstep(.12,.5,abs(t)))*(.35+.65*smoothstep(.02,.16,abs(k))):smoothstep(.5,.12,abs(k));float cloud=soft_(q*9.);
  base=mix(vec3(.13,.085,.17),vec3(.2,.13,.25),cloud);base*=mix(1.,.62+.62*st,near);if(kind==${K.rib})base*=.86;float stray=soft_(q*vec2(420.,390.));base+=vec3(.13,.09,.15)*smoothstep(.8,1.,stray)*near;bump=st*near*.0016+cloud*.004;
  shadow=vec3(.3,.2,.45);sheen=.55;wrap=1.15;
  float c=floor(q.y*13.+q.x*3.);line=brush(fract(q.y*13.+q.x*3.)-.5+.3*sin(q.x*17.+c),q.x*13.+c*3.,.035,c+11.)*.75*step(.55,hash(vec2(c,3.)));}
 else if(kind==${K.silk}){vec2 q=vec2(atan(abs(rest.x)-.092,rest.z+.006)*.0955,rest.y);float s=soft_(vec2(q.x*110.,q.y*5.)),c=soft_(q*13.);{
  // Black and white gingham: black where both stripes cross, grey where one runs alone, the grey with a fine slant to it.
  vec2 g=q/.03,w=vec2(fine/.03+1e-4),t=clamp((abs(fract(g)-.5)-.25)/w+.5,0.,1.);t=mix(t,vec2(.5),smoothstep(.5,1.2,w));float slant=.5+.5*sin((g.x+g.y)*50.),fine_=1.-smoothstep(.3,1.,max(w.x,w.y)*8.);vec3 half_=mix(vec3(.2),mix(vec3(.05),vec3(.5),slant),fine_*.7);base=mix(mix(vec3(.86,.83,.86),half_,max(t.x,t.y)),vec3(.03,.022,.035),t.x*t.y);base*=.82+.25*(c*.5+s*.5);}bump=s*.003;gloss=.06;hard=9.;shadow=vec3(.42,.27,.5);sheen=.2;
  float l=floor(q.x*62.);line=brush(fract(q.x*62.)-.5+.2*sin(q.y*30.+l),q.y*22.+l*5.,.1,l+31.)*.8*step(.45,hash(vec2(l,9.)))*(1.-smoothstep(.80,.86,rest.y));if(rest.y<.741){base*=1.12;float edge=rest.y-.686;line=max(line,(1.-smoothstep(.0014,.003,abs(edge)))*.8);}else base*=1.-.45*exp(-(rest.y-.741)*90.);}
 else if(kind==${K.net}){base=vec3(.91,.63,.55);base=mix(base,vec3(.93,.45,.47),.45*exp(-pow((rest.y-.468)/.03,2.))*step(0.,back.z));shadow=vec3(.56,.26,.36);gloss=.1;hard=16.;
  // Fishnet: two sets of threads crossing, tighter where the leg is thin.
  vec2 g=vec2(atan(abs(rest.x)-.089,rest.z)*2.2281692,q.y*26.),d=abs(fract(vec2(g.x+g.y,g.x-g.y))-.5);d=.5-d;vec2 fw=vec2(fine*44.);vec2 t=(1.-smoothstep(vec2(.055),vec2(.055)+fw*1.1+.012,d))*min(vec2(1),.09/fw+.25);float knot=1.-smoothstep(.1,.17,length(d));float net=max(max(t.x,t.y),knot*(1.-smoothstep(.2,.6,fw.x)));base*=1.-.35*(1.-smoothstep(.0,.22,min(d.x,d.y)));base=mix(base,vec3(.035,.02,.045),net);gloss*=1.-net;}
 else if(kind==${K.boot}){bool cap=q.x>1.;float x=cap?q.x-2.:q.x;base=vec3(.075,.05,.085);float c=soft_(vec2(x,q.y)*70.);bump=c*.0007;gloss=.75;hard=26.;shadow=vec3(.3,.2,.5);wrap=.8;
  // Seams: the back strip, the lace panel, the cuff; stitched in pink.
  float s=min(abs(x+.028-.12*(q.y-.12)*step(q.y,.2)),9.);float up=abs(q.y-.262);if(!cap){float d=min(q.y>.075?s:9.,up);line=(1.-smoothstep(.0006,.0018,d))*.9;float dash=step(.4,fract((q.y+x)*150.))*(1.-smoothstep(.3,.9,fwidth((q.y+x)*150.)));base=mix(base,vec3(.85,.3,.55),dash*(1.-smoothstep(.0005,.0014,abs(d-.0045)))*.85);}else line=(1.-smoothstep(.0006,.002,abs(x-.075-(q.y-.05)*.25-.002)))*.9;}
 else if(kind==${K.sole}){float y=q.y;base=vec3(.1,.07,.115)*(.8+.3*sin(y*420.)*step(.036,y));gloss=.18;hard=12.;shadow=vec3(.3,.2,.45);float dash=step(.42,fract(q.x*95.));if(y>.0495&&back.y>.5)base=mix(base,vec3(.88,.34,.58),dash*.8*(1.-smoothstep(.3,.9,fwidth(q.x*95.))));line=(1.-smoothstep(.0008,.0022,abs(y-.033)))*.9;base*=mix(.55,1.,smoothstep(0.,.03,y));}
 else if(kind==${K.lace}){base=vec3(.2,.12,.2);float g=fract((rest.y*2.+rest.x)*220.);bump=g*.0004;}
 else if(kind==${K.metal}){vec3 r=reflect(-e,n);base=mix(vec3(.3,.28,.36),vec3(.95,.92,.98),smoothstep(-.3,.6,r.y+.3*sin(r.x*7.)));gloss=1.;hard=60.;shadow=vec3(.6,.55,.7);}
 else if(kind==${K.star}){float h=q.y;base=mix(vec3(.8,.27,.03),vec3(.95,.52,.09),smoothstep(.2,.95,h+.12*sin(q.x*14.)));float run=fract(h*1.3+time*.11);base+=vec3(.25,.2,.08)*exp(-pow((run-.5)*9.,2.))*step(h,.62);glow=base*.38;gloss=.8;hard=34.;shadow=vec3(.8,.45,.3);line=0.;}
 else if(kind==${K.nail}){base=mix(vec3(.3,.01,.1),vec3(.85,.12,.42),smoothstep(0.,.6,q.y));gloss=.9;hard=30.;}
 else{base=vec3(.02,.008,.022);gloss=.25;hard=20.;}
 float shade_=tone.y;
 {vec3 dx=dFdx(at),dy=dFdy(at),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);if(bump!=0.)n=normalize(abs(det)*n-sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2)+n*1e-9);}
${LIGHT}
 vec3 c=base*l;float rim=pow(1.-face_,3.);
 vec3 skyc=mix(vec3(.42,.6,.62),mix(mix(vec3(.95,.12,.8),vec3(.95,.8,.85),soap),vec3(.36,.32,.8),below),max(inside_,below)),low_=mix(mix(vec3(.5,.2,.5),vec3(.1,.34,.14),below),mix(vec3(.95,.1,.75),vec3(.4,.82,1.),soap),inside_);c+=(r.y>0.?mix(skyc*.5,skyc,r.y):mix(skyc*.4,low_*.7,min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*shade_;
 vec3 lamp_=mix(SUN,normalize(vec3(-.35,.8,.35)),inside_);c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,lamp_)),hard)*(.3+.7*shade_)*mix(sun+.2,mix(.8,.4,below),max(inside_,below))*.8;
 if(kind==${K.knit}||kind==${K.rib}){float lit=mix(smoothstep(-.25,.75,s)*mix(.45,1.,sun),smoothstep(-.5,.7,n.y*.5+dot(n,normalize(vec3(-.4,.2,.6)))),max(inside_,below));c*=mix(vec3(.95,.86,1.1),mix(vec3(1.42,1.22,1.3),vec3(1.35,1.2,1.45),inside_),lit)*mix(.5,1.,dim);}
 // Dark wool and leather hardly show color, so it also catches on their surface.
 c+=hue_*(.10+.34*min(rim,.55)+.25*gloss)*shade_;
 c+=sheen*rim*mix(vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4)),vec3(.5,.12,.55),inside_)*(base+.15)*shade_*1.6;
 c+=mix(vec3(0),spill(at),(1.-inside_)*(1.-below))*.6+glow;c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.035,.085,smoothstep(.0,.6,dot(c,vec3(.33))))),1);}`];
// The inked edge has a painter of its own that knows only its one color: the same points, moved out (ink in the text above).
const INKED=[PERSON[0].replace('const float ink=0.;','const float ink=1.;'),`in vec3 at;out vec4 o;uniform float thin;void main(){float away=0.;${GATES}
 if(thin<1.&&texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).g>=thin)discard;away=eye.x>60.?0.:fogged(length(at-eye));o=vec4(mix(vec3(.035,.012,.04),gloom(away),away),1);}`];
// Small matrices: nine numbers, row by row.
export const mul=(a,b)=>{const o=Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return o;},put=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
export const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,c,-s,0,s,c];},ry=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,s,0,1,0,-s,0,c];},rz=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,-s,0,s,c,0,0,0,1];},add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],size=a=>Math.hypot(a[0],a[1],a[2]);
// The smallest turn that takes direction a to b.
export function aim(a,b){const la=size(a),lb=size(b),x=a.map(n=>n/la),y=b.map(n=>n/lb),v=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],c=x[0]*y[0]+x[1]*y[1]+x[2]*y[2],k=1/(1+c);return [v[0]*v[0]*k+c,v[0]*v[1]*k-v[2],v[0]*v[2]*k+v[1],v[1]*v[0]*k+v[2],v[1]*v[1]*k+c,v[1]*v[2]*k-v[0],v[2]*v[0]*k-v[1],v[2]*v[1]*k+v[0],v[2]*v[2]*k+c];}
// Smoking along: where the lips meet, how far they lean to the ashtray and reach with that shoulder, how the joint lies between the lips and the fingers there; and the arm as it is modelled.
const LIPS=[0,1.4235,.1115],LEAN=1.23,SWING=.62,LIPTO=[-.16,-.10,1],LIPD=[.72,.62,.1],unit=a=>{const l=size(a);return a.map(n=>n/l);},whole=(a,b)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>b[0][i]*a[0][j]+b[1][i]*a[1][j]+b[2][i]*a[2][j]));
const ARM=(()=>{const J=JOINTS,a=sub(J.foreR,J.armR),b=sub(J.handR,J.foreR),d=unit(b),out=cross(d,[0,0,1]);return {a:size(a),b:size(b),upper:frame(a,[-1,0,0]),fore:frame(b,[-1,0,0]),hand:frame(out,d)};})();
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const J=JOINTS,THIGH=size(sub(J.shinL,J.thighL)),SHIN=size(sub(J.footL,J.shinL)),REACH=(THIGH+SHIN)*.994,BALL=.088,HEEL=-.055,
 // Sitting: how high the hips are, where the wrists rest from there (to the side, up, forward), and how far the palms turn down.
 SEAT=.505,
 // Crouching: how high the hips are and how far back, how much the back leans, and how close a hip and an ankle may come.
 SQUAT=.355,BACK=.22,BOW=.62,FOLD=.27,LAP=[.088,.095,.2],TWIST=-1.35,ANKLE=J.footL[1];
// A weight on a spring, the same however many pictures a second: q [place, speed] goes towards goal, half way there in about half seconds. ring: how much it swings past (0 not at all).
export function spring(q,goal,half,dt,ring=0){const y=1.386/half,w=y*ring,x=q[0]-goal,v=q[1],e=Math.exp(-y*dt);if(!w){const j=v+y*x;q[0]=goal+e*(x+j*dt);q[1]=e*(v-y*j*dt);}else{const c=Math.cos(w*dt),s=Math.sin(w*dt),j=(v+y*x)/w;q[0]=goal+e*(x*c+j*s);q[1]=e*((j*w-y*x)*c-(x*w+y*j)*s);}return q[0];}
// A foot in the air, from -a behind to a in front, u: how far along. It leaves the ground and meets it again at the speed the ground goes by (m), so it never snatches or skids.
export function stride(u,a,m){const W=.45,far=u<W?u*(1-u/W)**3:0,near=1-u<W?-(1-u)*(1-(1-u)/W)**3:0;return a*(2*u*u*u*(u*(6*u-15)+10)-1)+m*(far+near);}
// How far two steps take you at each speed, and for how much of that a foot is on the ground. Its way back under you is exactly the way you go.
const level=v=>v<2.5?{long:mix(.8,1.75,v/2.5),down:mix(.62,.4,v/2.5)}:{long:mix(1.75,2.6,Math.min(1.2,(v-2.5)/2.3)),down:mix(.4,.27,Math.min(1.2,(v-2.5)/2.3))};
// On the hill the steps are shorter, or the hips would drop at every stair.
const gait=(v,hill)=>{const g=level(v);return hill?{long:g.long*.7,down:g.down}:g;};
// Crouched they are shorter, with one foot always on the ground.
const creep=(v,hill,duck)=>{const g=gait(v,hill);return {long:g.long*(1-.3*duck),down:mix(g.down,Math.max(g.down,.56),duck)};};
// Unpacks a figure written by scripts/room/sculpt.mjs. t, few, least: how many corners the full set of triangles has, the coarser one and the coarsest, which lie one after the other. mid: those of the one between (thinner.mjs), last of all.
export async function mold(gl,got,url){const packed=await got(url),raw=await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),u=new Uint8Array(raw),long=new DataView(raw).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(u.subarray(4,4+long)));let o=4+long;const {n,t}=head;
   // Every row of numbers was stored as steps from the one before, its bytes sorted by size.
   const take=(count,wide,bytes,out)=>{let j=o;for(let c=0;c<wide;c++){let was=0;for(let i=c;i<count;i+=wide){let d=u[j];if(bytes>1)d|=u[j+count]<<8;if(bytes>2)d|=u[j+count*2]<<16;was=was+d&(bytes===1?255:bytes===2?65535:16777215);out[i]=was;j++;}}o+=count*bytes;return out;};
   const ix=take(t,3,3,new Uint32Array(t)),pos=take(n*3,3,2,new Uint16Array(n*3)),uv=take(n*2,2,2,new Uint16Array(n*2)),nor=take(n*4,4,1,new Uint8Array(n*4)),bn=take(n*4,4,1,new Uint8Array(n*4)),wt=take(n*4,4,1,new Uint8Array(n*4)),more=take(n*4,4,1,new Uint8Array(n*4)),few=take(head.far.t,3,3,new Uint32Array(head.far.t)),least=take(head.tiny.t,3,3,new Uint32Array(head.tiny.t)),mid=take(head.mid?.t||0,3,3,new Uint32Array(head.mid?.t||0)),/* small shapes fit in half the room */size=n<65536?2:4,every=new (size===2?Uint16Array:Uint32Array)(t+few.length+least.length+mid.length),B=28,all=new ArrayBuffer(n*B),a=new Uint16Array(all),b=new Uint8Array(all);
   for(let i=0;i<n;i++){a.set(pos.subarray(i*3,i*3+3),i*14);a.set(uv.subarray(i*2,i*2+2),i*14+4);for(const [d,at] of [[nor,12],[bn,16],[wt,20],[more,24]])for(let k=0;k<4;k++)b[i*B+at+k]=d[i*4+k];}
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);for(let i=0;i<6;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.SHORT,true,B,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,B,12);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,B,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,B,20);gl.vertexAttribPointer(4,2,gl.SHORT,true,B,8);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,true,B,24);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());every.set(ix);every.set(few,t);every.set(least,t+few.length);every.set(mid,t+few.length+least.length);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,every,gl.STATIC_DRAW);gl.bindVertexArray(null);return {vao,size,type:size===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,t,few:few.length,every:t+few.length+least.length,mid:mid.length,head};}
// tools: gl and the helpers from room.js. floorAt(x,z) says how high the ground is there.
export function createPerson({gl,program,floorAt}){const paint=program(...PERSON),inked=program(...INKED),M=new Float32Array(BONES.length*12);let mesh=null,face=null;
 const puff=createJoint(),smoking={joint:{m:[...aim([0,1,0],JOINTREST.to)],p:[...JOINTREST.p],ember:.14},mouth:[0,LIPS[1],0],aim:[0,0,1],exhale:0};let laid=1;
 const s={yaw:0,phase:0,go:0,run:0,clock:0,look:0,nod:0,push:0,low:0,tail:null,tv:[0,0,0],swing:[0,0,0],feet:[],eyes:[0,LOOK[1],0],turn:0,hill:false,stride:null,aloft:0,give:0,/* the way they go (it swings round, so feet don't leap), the speed their weight still has, and how the body leans because of it: forward, to their left */way:[0,-1],late:[0,0],tilt:[[0,0],[0,0]],turning:[0,0]};
 // Other steps while someone walks (as they crouch): only while at most one foot is down, and so that this foot stays exactly where it is.
 function restride(want,share){const now=s.stride,d=now.down,p=[s.phase,(s.phase+.5)%1],held=p.map((n,i)=>n<d?i:-1).filter(i=>i>=0);if(held.length>1)return;
  for(const q of [share,share/2,share/4]){const long=mix(now.long,want.long,q),down=mix(now.down,want.down,q);if(!held.length){if(p.every(n=>n>=down)){s.stride={long,down};return;}continue;}
   const i=held[0],at=down/2-(d/2-p[i])*now.long/long;if(at<0||at>=down||(at+.5)%1<down)continue;s.phase=(at+i*.5)%1;s.stride={long,down};return;}}
 // The joint as it lies in the ashtray, or on its way back there by itself (k).
 function lay(k=1){const {joint}=smoking,to=k<1?unit(put(joint.m,[0,1,0]).map((n,i)=>mix(n,JOINTREST.to[i],k))):JOINTREST.to;joint.p=joint.p.map((n,i)=>mix(n,JOINTREST.p[i],k));joint.m=aim([0,1,0],to);joint.ember=mix(joint.ember,.14,k);smoking.exhale=0;}
 // Everything about the body for this moment, straight from s; nothing here remembers anything.
 function pose(you,vx,vz,calm,up=null,air=0,sit=null,duck=0){const low_=sit?sit.k:0;const fast=Math.hypot(vx,vz),{long,down}=s.stride||gait(fast,s.hill),phi=Math.PI-s.yaw,C=Math.cos(phi),S=Math.sin(phi),toBody=(x,z)=>[x*C-z*S,x*S+z*C],go=(calm?0:s.go)*(1-air),run=s.run*go,[dx,dz]=toBody(s.way[0],s.way[1]),a=down*long/2,t=s.clock,idle=calm?0:1-go;
  // up: how high they are on the hill, or in the air, smoothed; on the level it is simply the floor.
  const hill=up!==null,groundAt=(x,z)=>calm&&!hill?floorAt(you.x,you.z):floorAt(you.x+x*C+z*S,you.z-x*S+z*C),base=hill?up:groundAt(0,0),step=(1-down)*long,
   // A boot can't stand inside the next step: the highest point under it carries it.
   under=(x,z)=>hill?Math.max(groundAt(x,z+BALL),groundAt(x,z+HEEL)):groundAt(x,z);
  const feet=['L','R'].map((k,i)=>{const p=(s.phase+i*.5)%1,hold=p<down,rest=J['foot'+k];let off,lift=0,tip=0,u=0,near=1,g1=0,meet=0;
   if(hold){u=p/down;off=a*(1-2*u);tip=u<.22?-.24*(1-u/.22):.62*ease(.5,1,u)*(u>.5?1:0);}
   else{u=(p-down)/(1-down);near=1-ease(0,.4,u);off=stride(u,a,-2*a/down*(1-down));/* the heel kicks up behind first, then the knee brings it through */const kick=mix(.95,1.55,run);lift=Math.sin(Math.PI*u**.78)**1.4*mix(.1,.32,run);tip=u<.38?mix(.62,kick,ease(0,.38,u)):mix(kick,-.24,ease(.38,.96,u));}
   off*=go;lift*=go*(1-.35*duck);tip*=go;if(air){lift+=air*(i?.13:.24);tip=mix(tip,.55,air);}if(dz<-.3)tip=-tip*.6;else tip*=Math.max(.35,Math.abs(dz));
   // The sole's touching point stays put while the foot rolls over heel and toe.
   const sx=rest[0]*(1-.35*go+.25*air),sz=rest[2]+(i?-.012:.022)*idle+(i?-.13:.07)*air,x=sx+dx*off,z=sz+dz*off,edge=tip>0?BALL:HEEL,real=(()=>{g1=0;if(!hill||hold||go<.02)return under(x,z);
    // On its way it rises or sinks evenly from the ground it left to the ground it will come down on, and over the edges between.
    const o=-a-u*step,e=a+(1-u)*step,g0=under(sx+dx*o*go,sz+dz*o*go);g1=under(sx+dx*e*go,sz+dz*e*go);meet=g1+(g0-g1)*(1-u)*(1-down);lift+=Math.abs(g1-g0)*.05*Math.sin(Math.PI*u)*go;return mix(g0,g1,ease(-.1,1,u));})(),g=mix(real,base,air),c=Math.cos(tip),q=Math.sin(tip),ay=ANKLE,az=-edge;
   return {k,hold:(hold||go<.02)&&air<.3,near:hold||go<.02?1:near*go,next:hold||go<.02?null:[meet,ease(0,1,u)*go*(1-air)],tip,x,g:real,at:[x,g+lift+ay*c+edge*q,z+edge+az*c+ay*q],touch:[x,g+lift,z+edge],out:(i?1:-1)*(.12*idle+.04)};});
  // Sitting: the feet are where they were put (sit.js, in the room), flat on the floor.
  if(sit)feet.forEach((o,i)=>{const w=sit.feet[i],[fx,fz]=toBody(w.x-you.x,w.z-you.z),m=calm?1:sit.sure;o.tip=mix(o.tip,w.tip||0,m);o.x=mix(o.x,fx,m);o.at=[o.x,mix(o.at[1],base+ANKLE+w.lift,m),mix(o.at[2],fz,m)];o.touch=[o.x,mix(o.touch[1],base+w.lift,m),mix(o.touch[2],fz-.012,m)];o.hold=true;});
  // The hips are as high as the legs allow, a little lower with each landing.
  const wave=2*Math.PI*s.phase,mid=wave+(.5-down)*Math.PI,sway=idle*(1-low_)*.02*(1+.12*Math.sin(t*.7))+go*(1-.5*run)*.022*Math.sin(mid),/* the hip over the standing foot is the high one */roll=idle*(1-low_)*.045-go*mix(.075,.05,run)*Math.sin(mid),twist=go*mix(.15,.2,run)*Math.cos(wave);
  // They sink onto each foot and fly a little between two, in one unbroken curve; with a foot always down (slowly, crouched) they rise over it instead.
  const half_=(s.phase%.5+.5)%.5,fly=mix(.003,.017,run),hop=clamp((.49-down)/.07),slope=4*fly/Math.max(.05,.5-down),bounce=mix(.012*Math.cos(2*(wave-Math.PI*down)),half_<down?-slope*down/Math.PI*Math.sin(Math.PI*half_/down):4*fly*(half_-down)*(.5-half_)/(.5-down)**2,hop);
  // As high as the leg that comes down in front can reach with its knee still soft.
  const ride=Math.min(0,.137+Math.sqrt(REACH*REACH-Math.max(0,a-.04)**2)-mix(-.014,.004,run)-J.pelvis[1]),[lf,ls]=calm?[0,0]:[s.tilt[0][0]*(1-low_)*(1-.7*air),s.tilt[1][0]*(1-low_)*(1-.7*air)];
  const hipsAt=y=>{const m=mul(rz(-roll),ry(-twist));return ['L','R'].map(k=>add([sway+ls*.22,y,lf*.22],put(m,sub(J['thigh'+k],J.pelvis))));};
  let top=J.pelvis[1]-.006+base+go*(ride+bounce)+idle*.0015*Math.sin(t*1.5);if(hill){const h=hipsAt(top);let low=0;for(const [i,o] of feet.entries()){/* a swinging foot reaches a little past where it comes down; that needn't pull */const far=Math.hypot(o.at[0]-h[i][0],o.at[2]-h[i][2]),flat=o.hold?far:Math.min(far,a+.02);low=Math.max(low,(h[i][1]-o.at[1]-Math.sqrt(Math.max(.05,REACH*REACH-flat*flat)))*o.near);/* they sink towards the next stair in good time, less what the way there still takes them down */if(o.next)low=Math.max(low,(h[i][1]-o.next[0]-ANKLE-Math.sqrt(REACH*REACH-(a+.02)**2))*o.next[1]);}/* pulled down at once, but up again no faster than legs can push */low=Math.max(low,s.low);s.low=low;top-=low;}
  else{const h=hipsAt(top);for(const [i,o] of feet.entries())if(o.hold){const flat=Math.hypot(o.at[0]-h[i][0],o.at[2]-h[i][2]),most=o.at[1]+Math.sqrt(Math.max(.05,REACH*REACH-flat*flat));top-=Math.max(0,h[i][1]-most);h[0][1]-=0;}}
  // On the seat. On the way there they bend forward a little.
  if(sit)top=mix(top,base+(sit.high||SEAT)+idle*.002*Math.sin(t*1.5),low_);
  // Crouching: hips down and back over the feet, but never so low that a leg folds into itself. In the air that draws the knees up.
  const tall=top,back=-BACK*(1-.3*go)*duck;if(duck){let low=Math.min(top,base+SQUAT+.05*go+.1*air);for(const o of feet){const flat=Math.hypot(o.at[0]-J['thigh'+o.k][0],o.at[2]-back);low=Math.max(low,o.at[1]+Math.sqrt(Math.max(0,FOLD*FOLD-flat*flat)));}top=mix(top,Math.min(top,low),duck);}
  const bow=puff.busy?puff.sway():0,sigh=puff.busy?puff.back:0,breath=idle*Math.sin(t*1.5),lean=go*mix(.06,.2,run)*mix(-.4,1,ease(-.6,.2,dz))+lf+.75*Math.sin(Math.PI*low_)-.03*low_+BOW*duck+LEAN*bow,B={};
  const place=(n,turn,from=PARENT[n])=>{const o=B[from];B[n]={m:mul(o.m,turn),at:add(o.at,put(o.m,sub(J[n],J[from])))};};
  const after=go*mix(.17,.25,run)*Math.cos(wave-.45),nod_=go*mix(.022,.03,run)*Math.cos(2*mid-.9);
  B.pelvis={m:mul(rz(-roll-ls*.3),mul(ry(-twist),rx(lean*.4))),at:[sway+ls*.22,top,back+lf*.22]};
  place('spine',mul(rz(roll*.8-ls*.4),mul(ry(twist*.95),rx(lean*.35-.01*breath))));place('chest',mul(rz(roll*.65+idle*-.02-ls*.3),mul(ry(after+SWING*bow),rx(lean*.25-.02*breath-nod_))));
  place('neck',mul(ry(s.look*.4-after*.45-SWING*.5*bow),rx(-lean*.4+s.nod*.35+.03*idle+nod_*.6-.1*sigh)));place('head',mul(mul(ry(s.look*.6-after*.4),rx(-lean*.5+s.nod*.65+.012*breath+nod_+.3*bow-.12*sigh)),rz(idle*.075-roll*go*.45+ls*.7)));
  // The arms fly out in the bounce house and in a long fall, half as far in a small jump.
  const wings=air&&you.x<200?mix(.55,1.05,ease(.6,1.3,Math.abs(base-groundAt(0,0)))):1.05;
  // Each arm swings from the shoulder; the elbow follows a moment later and the hand after that. In front the elbow closes and the hand comes in, behind it opens. The right one does a little less.
  for(const [k,g,much,o] of [['L',1,1,0],['R',-1,.9,Math.PI]]){const w=Math.cos(wave-.25+o),w2=Math.cos(wave-.8+o),w3=Math.sin(wave-1.3+o),ahead=.5-.5*w2,swingBy=go*(mix(.44,.6,run)*w*much+.1*run);
   place('arm'+k,mul(rx(swingBy*(1-.45*duck)+idle*(.04+.015*breath)-go*.05-(BOW+.12)*duck),rz(g*(-.235+.05*run+go*.05*ahead+.012*breath+wings*air*(1-.4*duck)+.02*duck))));
   place('fore'+k,mul(rx(-(.5*duck+.2*idle+.5*air+go*(mix(.42,1.2,run)+mix(.42,.36,run)*ahead*much)*(1-.75*duck))),rz(g*(-.03-.1*run-go*mix(.12,.24,run)*ahead))));
   place('hand'+k,mul(rx(-.1+go*mix(.2,.16,run)*w3),rz(g*(-.1))));}
  // Their hands go to their lap: elbows out and back, and everything turned only as far as it needs to be.
  if(low_)for(const [k,g] of [['L',1],['R',-1]]){const S_=B['arm'+k].at,E=B['fore'+k].at,W=B['hand'+k].at,A1=size(sub(E,S_)),A2=size(sub(W,E)),q=ease(.15,1,low_),lap=sit?.lap||LAP,goal=[g*lap[0],top+lap[1]+.002*breath,lap[2]],want=W.map((n,j)=>mix(n,goal[j],q)),to=sub(want,S_),l=Math.min((A1+A2)*.995,size(to)),d=to.map(n=>n/size(to)),c=clamp((A1*A1+l*l-A2*A2)/(2*A1*l),-1,1),was=sub(E,S_),out=[g*.75,-.1,-.8];
   let ax=was.map((n,j)=>mix(n/A1,out[j],q));const dd=ax[0]*d[0]+ax[1]*d[1]+ax[2]*d[2];ax=sub(ax,d.map(n=>n*dd));const la=size(ax)||1,sn=Math.sqrt(1-c*c),elbow=add(S_,d.map((n,j)=>(n*c+ax[j]/la*sn)*A1)),wrist=add(S_,d.map(n=>n*l)),fore=mul(aim(sub(W,E),sub(wrist,elbow)),B['fore'+k].m),R_=J['hand'+k],tip=sub(R_,J['fore'+k]),hand=mul(fore,ry(g*TWIST*q)),now=put(hand,tip),flat=[-g*.045,-.03,.21];
   B['arm'+k]={m:mul(aim(was,sub(elbow,S_)),B['arm'+k].m),at:S_};B['fore'+k]={m:mul(fore,ry(g*TWIST*.45*q)),at:elbow};B['hand'+k]={m:mul(aim(now,now.map((n,j)=>mix(n,flat[j],q))),hand),at:wrist};}
  // The arm that smokes: from its lap to the ashtray and to the lips, always bent so that two fingers hold the joint.
  if(puff.busy){const body=p=>{const [x,z]=toBody(p[0]-you.x,p[2]-you.z);return [x,p[1],z];},[tx_,tz_]=toBody(JOINTREST.to[0],JOINTREST.to[2]),lip=add(B.head.at,put(B.head.m,sub(LIPS,J.head))),now=puff.place({tray:{p:body(JOINTREST.p),to:[tx_,JOINTREST.to[1],tz_],d:[.35,-.52,.78]},lips:{p:lip,to:put(B.head.m,LIPTO),d:put(B.head.m,LIPD)}}),
   {h,w}=hold(now),S_=B.armR.at,to=sub(w,S_),l=clamp(size(to),.12,(ARM.a+ARM.b)*.998),d=unit(to),pole=[-.42,-.9,-.2],along=pole[0]*d[0]+pole[1]*d[1]+pole[2]*d[2],ax=unit(pole.map((n,j)=>n-along*d[j])),c=clamp((ARM.a**2+l*l-ARM.b**2)/(2*ARM.a*l),-1,1),sn=Math.sqrt(1-c*c),E=d.map((n,j)=>(n*c+ax[j]*sn)*ARM.a),F=sub(d.map(n=>n*l),E),n=unit(cross(E,F)),much=puff.w;
   // Between the lap and this, each piece turns on its own; the wrist and the elbow follow from that.
   const part=(k,m,at)=>{const o=B[k+'R'].m,a=o.map((v,j)=>mix(v,m[j],much)),x=unit([a[0],a[3],a[6]]),y=[a[1],a[4],a[7]],dot=x[0]*y[0]+x[1]*y[1]+x[2]*y[2],Y_=unit(y.map((v,j)=>v-x[j]*dot)),z=cross(x,Y_);B[k+'R']={m:[x[0],Y_[0],z[0],x[1],Y_[1],z[1],x[2],Y_[2],z[2]],at};},end=(k,next)=>add(B[k+'R'].at,put(B[k+'R'].m,sub(J[next+'R'],J[k+'R'])));
   s.short=Math.max(0,size(to)-l);s.elbow=add(S_,E);part('arm',whole(ARM.upper,frame(E,n)),S_);part('fore',whole(ARM.fore,frame(F,add(n,h[0]))),end('arm','fore'));part('hand',whole(ARM.hand,h),end('fore','hand'));}
  for(const [i,o] of feet.entries()){const {k}=o,hip=add(B.pelvis.at,put(B.pelvis.m,sub(J['thigh'+k],J.pelvis))),to=sub(o.at,hip),l=Math.min(REACH,Math.max(.2,size(to))),d=to.map(n=>n/size(to)),bend=Math.acos(clamp((THIGH*THIGH+l*l-SHIN*SHIN)/(2*THIGH*l),-1,1)),kn=(i?-1:1)*(.1*idle+.03+.3*duck);
   // Knees go forward, a touch outward.
   // With the legs stretched out on the ground (pole) they go up.
   let ax=[kn,sit?.pole||0,1];const dd=ax[0]*d[0]+ax[1]*d[1]+ax[2]*d[2];ax=sub(ax,d.map(n=>n*dd));const la=size(ax),knee=add(hip,d.map((n,j)=>(n*Math.cos(bend)+ax[j]/la*Math.sin(bend))*THIGH)),ankle=add(hip,d.map(n=>n*l)),T=aim(sub(J['shin'+k],J['thigh'+k]),sub(knee,hip)),H=aim(sub(J['foot'+k],J['shin'+k]),sub(ankle,knee)),yaw=ry(-o.out);
   B['thigh'+k]={m:mul(T,ry(-o.out*.5)),at:hip};B['shin'+k]={m:mul(H,yaw),at:knee};B['foot'+k]={m:mul(yaw,rx(o.tip)),at:ankle};}
  const Y=ry(phi),world=p=>add([you.x,0,you.z],put(Y,p));
  BONES.forEach((n,i)=>{const {m,at}=B[n],r=mul(Y,m),o=sub(world(at),put(r,J[n]));for(let j=0;j<3;j++){M[i*12+j*4]=r[j*3];M[i*12+j*4+1]=r[j*3+1];M[i*12+j*4+2]=r[j*3+2];M[i*12+j*4+3]=o[j];}});
  s.head=world(add(B.head.at,put(B.head.m,[0,.1,0])));if(!bow)s.upright=B.head.at;s.crane=bow&&s.upright?[B.head.at[2]-s.upright[2],B.head.at[1]-s.upright[1]]:null;
  {const {joint}=smoking;smoking.mouth=world(add(B.head.at,put(B.head.m,sub(LIPS,J.head))));smoking.aim=put(Y,put(B.head.m,[0,-.06,.998]));smoking.exhale=puff.busy?puff.exhale:0;
   // In the hand it goes where the hand goes; let go, it lies still.
   if(puff.held){const h=B.handR,x=put(h.m,ARM.hand[0]),y=put(h.m,ARM.hand[1]),z=put(h.m,ARM.hand[2]),w=hold.grip;joint.p=world(h.at.map((n,j)=>n+x[j]*w[0]+y[j]*w[1]+z[j]*w[2]));joint.m=aim([0,1,0],put(Y,x));joint.ember=puff.ember;laid=0;}
   else if(!laid){laid=1;lay();}else joint.ember=.14;}s.top=top;s.tall=tall;s.base=base;s.feet=feet.map((o,i)=>{const w=world(o.touch);return {x:w[0],y:w[1],z:w[2],ground:o.g,down:o.hold&&air<.02,ankle:world(B['foot'+o.k].at),want:world(o.at)};});}
 return {
  async load({got,url,art}){const {vao,t,few,every,mid,head}=await mold(gl,got,url);
   const i=await createImageBitmap(await (await got(art)).blob(),{premultiplyAlpha:'none'});face=gl.createTexture();gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,face);gl.texStorage2D(gl.TEXTURE_2D,11,gl.RGBA8,i.width,i.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close();gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);
   const body=l=>l.find(p=>p[0]==='body')[1];mesh={vao,near:{from:0,end:t,body:body(head.parts)},far:{from:t,end:t+few,body:t+body(head.far.parts)},tiny:{from:t+few,end:every,body:t+few+body(head.tiny.parts)},mid:{from:every,end:every+mid,body:every+body(head.mid.parts)}};},
  // up: how high their feet are, null for the floor. air: how much they are off the ground; it has to be 0 whenever a foot can touch it. duck: 0 to 1.
  // One step in time. way: how far you really came. facing: which way to turn, or null to stay. look, nod: where the head turns, from the body.
  step(dt,you,{way=0,facing=null,look=0,nod=0,still=false,snap=false,up=null,air=0,sit=null,duck=0,smoke=''}){if(sit)duck=0;if(still||!sit)puff.rest();else puff.step(dt,!!smoke,smoke==='go');const vx=you.vx,vz=you.vz,fast=Math.hypot(vx,vz),k=r=>snap?1:1-Math.exp(-dt*r);
   if(facing===null)s.turning[1]=0;else{const d=angle(facing-s.yaw);if(still||snap){s.yaw=angle(facing);s.turning[1]=0;}else{s.turning[0]=-d;s.yaw=angle(facing+spring(s.turning,0,.085,dt));}}
   // The way they go turns quickly but not at once, so that turning back brings the feet round under them. Standing, it stays what it was.
   if(fast>.05){const q=snap||still||s.go<.05?1:k(26);s.way[0]+=(vx/fast-s.way[0])*q;s.way[1]+=(vz/fast-s.way[1])*q;}
   // Their weight is slower than their feet: they lean into a start and a turn, and back when they stop.
   {if(snap||still||sit){s.late=[vx,vz];s.tilt=[[0,0],[0,0]];}else{const q=k(5.5),x=vx-s.late[0],z=vz-s.late[1],p=Math.PI-s.yaw,c=Math.cos(p),n=Math.sin(p),l=.062/Math.max(1,Math.hypot(x,z)*.062/.3);s.late[0]+=x*q;s.late[1]+=z*q;spring(s.tilt[0],(x*n+z*c)*l,.055,dt,.75);spring(s.tilt[1],(x*c-z*n)*l,.055,dt,.75);}}
   // Which steps they take is settled on the ground; a jump on the level doesn't make them hill steps.
   if(!air||snap)s.hill=up!==null;
   // The knees give a little after an ordinary jump (the bounce house and the long falls have their own landing).
   if(air)s.aloft+=dt;else{if(s.aloft>.15&&s.aloft<1.2&&!still&&!snap&&you.x<200)s.give=.3;s.aloft=0;}
   s.give=snap||still?0:Math.max(0,s.give-dt);if(s.give)duck=Math.max(duck,.24*Math.sin(Math.PI*(1-s.give/.3)**.75));
   if(still){s.stride=null;s.go=s.run=s.look=s.nod=0;s.phase=0;s.push=s.low=0;s.tail=null;s.swing=[0,0,0];pose(you,0,0,true,up,air,sit,duck);return;}
   s.low=snap?0:Math.max(0,s.low-dt*1.1);s.clock+=dt;const going=fast>.15;s.go+=((going?1:0)-s.go)*k(going?14:9);if(s.go<.002)s.go=0;/* stopping, they patter to a stand */if(!going&&!air)way+=dt*2.2*s.go;s.run+=(ease(2.6,4.6,fast)-s.run)*k(9);s.look+=(clamp(look,-1.05,1.05)-s.look)*k(6);s.nod+=(clamp(nod,-.45,.5)-s.nod)*k(6);
   // From standing, the first step begins at once with a foot already moving.
   if(s.go===0)s.phase=.02;{const plain=gait(fast,s.hill);if(duck||s.stride){const want=creep(fast,s.hill,duck);if(!s.stride)s.stride=plain;if(snap||s.go<.05||air>.9)s.stride=want;else restride(want,k(14));if(!duck&&Math.abs(s.stride.long-plain.long)<.01&&Math.abs(s.stride.down-plain.down)<.005)s.stride=null;}
    s.phase=(s.phase+way/(s.stride||plain).long)%1;}const {down}=gait(fast);s.push=s.go*(1+s.run)*Math.max(0,Math.sin(Math.PI*2*(2*s.phase-.02)))*(down>0?1:0);
   pose(you,vx,vz,false,up,air,sit,duck);
   // Hair is pulled along behind the head like a weight on a soft spring.
   if(!s.tail||size(sub(s.tail,s.head))>.6||snap){s.tail=[...s.head];s.tv=[vx,0,vz];}const v=[vx,0,vz];for(let n=0;n<3;n++){const h=dt/3;for(let j=0;j<3;j++){s.tv[j]+=((s.head[j]-s.tail[j])*95+(v[j]*.68-s.tv[j])*9)*h;s.tail[j]+=s.tv[j]*h;}}const o=sub(s.tail,s.head),l=size(o),g=l>.15?.15/l:1;s.swing=o.map((n,j)=>n*g*(j===1?.7:1));},
  state:()=>({yaw:s.yaw,phase:s.phase,go:s.go,run:s.run,clock:s.clock,swing:[...s.swing],feet:s.feet,head:s.head,hips:s.top,smoke:{busy:puff.busy,held:puff.held,w:puff.w,short:s.short||0,elbow:s.elbow}}),
  // The joint, their breath: what stash.js and smoke.js draw. leave: they want to get up; free: nothing in their hand (any more). putBack: it goes back by itself, when nobody poses them any longer.
  smoking,leave(){puff.leave();},get free(){return puff.free;},putBack(dt=9){puff.rest();if(!laid)lay(1-Math.exp(-dt*9));if(dt>=9)laid=1;},
  // How far the head has come forward and down with the body, when they reach for the ashtray.
  get crane(){return s.crane;},
  get feet(){return s.feet;},get yaw(){return s.yaw;},set yaw(v){s.yaw=v;},get push(){return s.push;},get head(){return s.head;},get bob(){return s.go*(s.tall-s.base-J.pelvis[1]+.03);},
  // thin: how much of them is there, 1 all. eyes: seen through their own eyes, so without the head. dots: how many on the screen to a metre of them.
  draw({set,time=0},you,thin=1,eyes=false,dots=999){if(!mesh||thin<=0)return;gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);
   /* fading, with the camera pushed up close: the finest one would cost the most there and hardly shows */const m=dots<230?mesh.tiny:dots<300?mesh.far:dots<450||thin<.98&&!eyes?mesh.mid:mesh.near,from=eyes?m.body:m.from,go=p=>{set(p);gl.uniform4fv(p.u.bones,M);gl.uniform3fv(p.u.swing,s.swing);gl.uniform3f(p.u.foot,you.x,0,you.z);gl.uniform1f(p.u.thin,thin);if(p===paint){samplers(gl,p,{softS:UNITS.softS,faceT:11});shineStars(gl,p.u,you.x,you.z,time);}gl.drawElements(gl.TRIANGLES,m.end-from,gl.UNSIGNED_INT,from*4);};
   go(paint);gl.cullFace(gl.FRONT);go(inked);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);}
 };}
