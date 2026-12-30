// What stands on Darren's table, and the table: tray, grinder, jar, ashtray, the leftovers, the glass bong with its water and smoke, the lighter and your joint.
// Shapes: scripts/room/stash.mjs, prints: stash-paint.mjs. Measures: darren-rig.js. In the DJ's ink and airbrush. Who holds what comes from darren.js and person.js.
import {TABLE,BONG,LIGHTER} from './darren-rig.js';
import {SOFT2,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),v3=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join();
// Its own unit; samplers() leaves the picture there.
const UNIT=27;
// The table's color: the author's swatch #cbdea6 (Butterfly), as it comes out on the page under this light.
export const SLAB=[.565,.635,.460];
export const WIDE={x:TABLE.x1-TABLE.x0,z:TABLE.z1-TABLE.z0},HERE=[TABLE.x,0,TABLE.z];
export const KIND={slab:0,side:1,art:2,shiny:3,plain:4,bud:5,ash:6,paper:7,ember:8,food:9,metal:10,print:11};
// What a point belongs to: the table, or one of the things that are picked up.
export const PART={still:0,bong:1,lighter:2,joint:3};
export const GLASS={wall:0,back:1,jar:2,jarback:3,flame:4};
// Places in stash.webp, in its own points (1024 square): the table top, and the prints.
export const MAP=[0,0,610,459],PRINT={bag:[484,464,704,724],cup:[0,760,480,960],wrap:[708,464,948,704],fries:[484,728,644,908],red:[0,464,240,608],mus:[240,464,480,608],papers:[772,728,952,808],fire:[904,812,1024,932],teeth:[612,0,1024,268]};
// The author's own teeth on the rolling tray: a drawing of 103 by 67 squares, each this many points wide in stash.webp.
export const SQUARE=4;
// Plain colors: how shiny each is after its number.
const PAL={plum:['#7a4a66',.1],tape:['#a9a7b8',.45],teal:['#3fb0a6',.5],pink:['#e8609f',.5],hot:['#d62f86',.6],violet:['#7a45b4',.6],white:['#f3eaf2',.12],cream:['#f1dfc2',.08],filter:['#e39a55',.05],fry:['#f0b64a',.12],fryend:['#cf8436',.1],bun:['#dd9048',.25],crumb:['#f3d7a0',.03],patty:['#6d3324',.2],cheese:['#ffb93a',.3],lettuce:['#7fbf5b',.15],tomato:['#d8413d',.5],sauce:['#c1263c',.8],kraft:['#d9a878',.03],silver:['#c9c6d8',1],dark:['#3b2a44',.3],lid:['#efe6f4',.55],stripe:['#e8609f',.4],milk:['#f3ebf5',.6],wine:['#74193f',.75],mint:['#6fe3b4',.6]};
// A bud's color number: which of the four kinds, and 0 pod, 1 hair, 2 leaf. 0 is ground weed. How one is turned: rolled about its own length, tipped, then turned about up, in degrees; three columns.
export const budCol=(kind,role)=>1+kind*3+role;
export const budTurn=(yaw,tip,roll)=>{const D=Math.PI/180,[a,b,c]=[yaw*D,tip*D,roll*D].map(g=>[Math.cos(g),Math.sin(g)]);return [[1,0,0],[0,1,0],[0,0,1]].map(([x,y,z])=>{let p=[x*c[0]+z*c[1],y,z*c[0]-x*c[1]];p=[p[0],p[1]*b[0]-p[2]*b[1],p[1]*b[1]+p[2]*b[0]];return [p[0]*a[0]+p[2]*a[1],p[1],p[2]*a[0]-p[0]*a[1]];});};
export const COL=Object.fromEntries(Object.keys(PAL).map((k,i)=>[k,i]));
// The beaker's outside, half its width at a height: a round foot that runs into the neck.
const LOW=.014,HIGH=.142;export const around=y=>{const t=Math.max(0,Math.min(1,(y-LOW)/(HIGH-LOW)));return BONG.neck+(BONG.foot-BONG.neck)*(1-t*t*(3-2*t))-.006*Math.max(0,1-y/LOW)**2;};
const FULL=.046;
const HEAD=`uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 parts[12];
vec3 put(int i,vec3 p){vec4 h=vec4(p,1);return vec3(dot(parts[i],h),dot(parts[i+1],h),dot(parts[i+2],h));}vec3 lean(int i,vec3 n){return vec3(dot(parts[i].xyz,n),dot(parts[i+1].xyz,n),dot(parts[i+2].xyz,n));}
vec4 seen(vec3 at){vec3 r=at-eye;float z=dot(r,D);return vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);}`,IN=`layout(location=0) in vec4 v;layout(location=1) in vec4 n;layout(location=2) in vec4 a;layout(location=3) in vec2 b;`;
const K=Object.fromEntries(Object.entries(KIND).map(([k,n])=>[k,String(n)]));
const SOLID=[`${IN}${HEAD}out vec3 at,nor,own;out vec2 q;out vec4 much;flat out int kind,part_,col;
void main(){int w=int(v.w+.5);kind=w&31;part_=w>>5;own=v.xyz/32000.;q=b/8000.;much=vec4(a.xy,n.w,a.w);col=int(a.z*255.+.5);at=put(part_*3,own);nor=lean(part_*3,n.xyz);gl_Position=seen(at);}`,
`in vec3 at,nor,own;in vec2 q;in vec4 much;flat in int kind,part_,col;out vec4 o;uniform sampler2D stashT;uniform vec4 parts[12],fire;uniform vec2 embers;uniform vec3 slab;
const vec4 PAL[${Object.keys(PAL).length}]=vec4[](${Object.values(PAL).map(([h,g])=>`vec4(${v3(h)},${f(g)})`).join()});
${SOFT2}
// How much a stick from a along u, l long and r thick, keeps the light from p.
float hid(vec3 p,vec3 a,vec3 u,float l,float r){vec3 w=p-a;float b=dot(SUN,u),d=dot(SUN,w),e=dot(u,w),t=clamp((e-b*d)/max(1.-b*b,.02),0.,l),s=max(0.,b*t-d);return 1.-smoothstep(r*.5,r+.012+.16*s,length(w+SUN*s-u*t));}
// The four buds: pods from their dark foot to a pale tip, hairs, leaves with a vein; frost is fine white dust, thickest at the tips. v: chance, one number for each piece.
void budPaint(int c,float v,vec2 u,vec3 p,inout vec3 base,inout float gloss,inout float sheen,inout vec3 shadow){int kind=c/3,role=c-kind*3;float t=u.y,x=abs(u.x-.5)*2.,a=soft_(p.xy*420.+p.z*330.),b=soft_(p.zy*1300.+p.x*1100.),fine=smoothstep(.0011,.0002,fwidth(p.x)+fwidth(p.y)+fwidth(p.z)),frost;vec3 low,mid,tip,hair,leaf_;
// Every pod its own green, from dark to bright; a few of some kinds are dull purple.
 float w=fract(v*7.3);vec3 plum=vec3(.27,.17,.29);low=vec3(.11,.18,.08);
 if(kind==0){mid=mix(vec3(.26,.38,.16),vec3(.46,.58,.27),w);tip=vec3(.70,.77,.50);hair=mix(vec3(.60,.24,.08),vec3(.88,.45,.15),w);leaf_=mix(vec3(.18,.36,.14),vec3(.36,.54,.24),t);frost=.60;}
 else if(kind==1){mid=mix(vec3(.17,.25,.12),vec3(.36,.45,.20),w);mid=mix(mid,plum,step(.74,v)*.85);tip=mix(mid*1.5,vec3(.60,.66,.42),.5);hair=mix(vec3(.62,.36,.13),vec3(.86,.62,.28),w);leaf_=mix(vec3(.12,.24,.12),vec3(.40,.54,.30),t);frost=.42;}
 else if(kind==2){mid=mix(vec3(.12,.27,.14),vec3(.30,.49,.21),w);mid=mix(mid,plum,step(.86,v)*.8);tip=mix(mid*1.45,vec3(.58,.70,.38),.45);hair=mix(vec3(.66,.34,.10),vec3(.90,.58,.22),w);leaf_=mix(vec3(.12,.30,.13),mix(vec3(.30,.50,.20),vec3(.34,.19,.36),step(.55,v)),t);frost=.32;}
 else{mid=mix(vec3(.28,.46,.17),vec3(.47,.66,.26),w);mid=mix(mid,vec3(.44,.34,.46),step(.88,v)*.7);tip=vec3(.76,.84,.56);hair=mix(vec3(.80,.34,.07),vec3(.96,.55,.16),w);leaf_=mix(vec3(.16,.38,.14),vec3(.38,.62,.25),t);frost=.75;}
 shadow=vec3(.38,.38,.36);
 if(role==1){base=hair*mix(.9,1.25,t);gloss=.12;sheen=.25;return;}
 if(role==2){base=leaf_*(.84+.3*a);base=mix(base,base*.5,smoothstep(.16,.05,x)*smoothstep(1.,.7,t)*.8);frost*=.7;}
 else{t=clamp(t+(a-.5)*.30,0.,1.);base=mix(low,mid,smoothstep(.0,.42,t));base=mix(base,tip,smoothstep(.35,1.25,t+(a-.5)*.5)*.85);}
 // Near: single grains. Far: the same amount of white, evenly.
 float dust=frost*smoothstep(.12,.8,t);base=mix(base,vec3(.97,.98,.95),mix(dust*.34,smoothstep(.70-dust*.32,.80-dust*.30,b)*.88*min(1.,dust*2.2),fine));base*=1.12+.30*smoothstep(.35,.9,w);gloss=.10+.22*frost;sheen=.35+.5*frost;}
void main(){float far=length(at-eye),away=fogged(far),ao=much.x,sun=much.y,edge=much.w,line=0.,sheen=.12,gloss=.05,hard=24.;vec3 n=normalize(nor),e=normalize(eye-at),base,glow=vec3(0),shadow=vec3(.46,.24,.46);vec4 flat_=PAL[min(col,${Object.keys(PAL).length-1})];
 if(kind==${K.slab}||kind==${K.side}){
  // One lacquered pink all over: the pale sky lies on it as a broad sheen, and its rounded edge catches a line of light.
  base=slab*(.985+.03*soft_(own.xz*26.+own.y*19.));gloss=.34;hard=38.;sheen=.5;shadow=vec3(.52,.56,.50);
  if(kind==${K.slab}){vec2 m=texture(stashT,q).rg;ao=mix(.2,1.,m.r);sun*=smoothstep(.25,.95,m.r);base*=1.-.10*m.g;vec3 F=vec3(parts[3].w,parts[4].w,parts[5].w),L=vec3(parts[6].w,parts[7].w,parts[8].w);
   sun*=1.-.62*hid(at,F,vec3(parts[3].y,parts[4].y,parts[5].y),.33,.030);sun*=1.-.7*hid(at,L,vec3(parts[6].y,parts[7].y,parts[8].y),.08,.010);
   float a=length(at.xz-F.xz),h=max(0.,F.y-at.y);ao*=1.-.62*smoothstep(.085+h,.050,a)*exp(-h*14.);glow+=vec3(.05,.22,.24)*sun*smoothstep(.07,.0,abs(length(at-F-vec3(.10,0.,.07))-.012))*.5*exp(-h*10.);}
  float look=1.-max(0.,dot(n,e));glow+=(vec3(.93,.95,1.)-base*.6)*(.05+.34*look*look*look)*max(0.,n.y)*smoothstep(.2,.9,ao)*(.7+.6*soft_(reflect(-e,n).xz*2.6+7.));}
 else if(kind==${K.art}||kind==${K.shiny}){base=texture(stashT,q).rgb;base*=base*.35+.65;gloss=kind==${K.shiny}?.55:.05;hard=kind==${K.shiny}?34.:14.;
  // Paper: soft from grease here and there, and lighter along its creases.
  if(kind==${K.art}){float s=smoothstep(.55,.78,soft_(own.xy*31.+own.z*23.)+edge*.35)*edge;base=mix(base,base*vec3(.70,.55,.50),s*.8);gloss+=.3*s;base*=.92+.16*soft_(own.xy*140.+own.z*90.);}
  else{gloss*=1.-.4*smoothstep(.6,.8,soft_(own.xz*90.));}}
 // The author's drawing: true squares, hard edges however near you are, no color of ours over them.
 else if(kind==${K.print}){vec2 g=vec2(${PRINT.teeth[0]}.,${PRINT.teeth[1]}.),p=(q*1024.-g)/${SQUARE}.,s=floor(p+.5);p=s+clamp((p-s)/max(fwidth(p),1e-4),-.5,.5);base=textureGrad(stashT,(p*${SQUARE}.+g)/1024.,dFdx(q),dFdy(q)).rgb;vec2 far_=abs(p/vec2(${(PRINT.teeth[2]-PRINT.teeth[0])/SQUARE}.,${(PRINT.teeth[3]-PRINT.teeth[1])/SQUARE}.)-.5);if(max(far_.x,far_.y)>.5)base=PAL[${COL.milk}].rgb;/* The lamp and the grade lift pale colors: taken down first, so that they come out as drawn. */base*=(base*.32+.68)*.88;gloss=.30;ao=1.;sun=1.;hard=44.;sheen=.12;shadow=vec3(.62,.50,.62);}
 else if(kind==${K.bud}&&col>0){budPaint(col-1,much.w,q,own,base,gloss,sheen,shadow);}
 else if(kind==${K.bud}){float a=soft_(own.xy*380.+own.z*290.),b=soft_(own.zy*900.+own.x*700.),h=soft_(vec2(own.x*300.+own.y*900.,own.z*340.-own.y*260.)+a*3.);
  base=mix(vec3(.10,.20,.10),vec3(.44,.66,.24),smoothstep(.15,.85,a*.6+b*.4));base=mix(base,vec3(.33,.20,.42),smoothstep(.62,.85,soft_(own.xz*120.+own.y*70.))*.6);base=mix(base,vec3(.93,.45,.16),smoothstep(.72,.80,h)*.9);base+=vec3(.5,.55,.42)*smoothstep(.80,.95,b);sheen=.7;shadow=vec3(.34,.30,.42);
  if(part_==1){float g=embers.x*smoothstep(.34,.86,a*.55+b*.45);base=mix(base,vec3(.10,.07,.09),.65*smoothstep(.0,.3,embers.x));glow+=mix(vec3(.85,.07,.03),vec3(1.,.56,.12),g*g)*(g+.12*embers.x)*1.35;}}
 else if(kind==${K.ash}){float a=soft_(own.xz*420.+own.y*300.),b=soft_(own.xz*1400.);base=mix(vec3(.30,.27,.33),vec3(.80,.77,.83),a*.7+b*.4);}
 else if(kind==${K.ember}){float a=soft_(own.xz*1500.+own.y*900.),g=(part_==3?embers.y:.45+.25*sin(time*1.7))*smoothstep(.1,.75,a+.2);base=mix(vec3(.62,.58,.62),vec3(.16,.12,.15),a);glow+=mix(vec3(.95,.13,.05),vec3(1.,.70,.22),g)*g*1.6;}
 else if(kind==${K.paper}){base=flat_.rgb*(.93+.12*soft_(own.xy*150.+own.z*110.));float s=smoothstep(.5,.8,soft_(own.xz*40.+own.y*31.)+edge*.3)*edge;base=mix(base,base*vec3(.80,.66,.58),s*.8);sheen=.2;shadow=vec3(.60,.46,.66);}
 else if(kind==${K.food}){float a=soft_(own.xy*420.+own.z*350.),b=soft_(own.zy*160.+own.x*130.);base=flat_.rgb*mix(.70,1.16,a*.55+b*.5);gloss=flat_.a;hard=16.;sheen=.3;shadow=vec3(.55,.28,.36);}
 else if(kind==${K.metal}){base=flat_.rgb;gloss=.95;hard=26.;if(edge>.5){float w=q.x*6.2832,k=cos(w)*smoothstep(.55,.2,fwidth(q.x));n=normalize(n+.55*k*normalize(cross(n,vec3(0.,1.,.01))));line=smoothstep(.7,1.,-sin(w))*.55*smoothstep(.55,.2,fwidth(q.x));}
  float band=.5+.5*sin(dot(reflect(-e,n),vec3(5.,3.2,4.))*2.2);base*=mix(.62,1.18,band);}
 else{base=flat_.rgb;gloss=flat_.a;hard=30.;sheen=.2;if(col==${COL.stripe}&&fract(q.y)>.5)base=vec3(.96,.91,.96);}
 // The endless room's light on a body, as in dj.js.
 float face_=max(0.,dot(n,e)),s=dot(n,SUN);vec3 r=reflect(-e,n);float lit=smoothstep(-.18,.62,s)*mix(.30,1.,sun)*wind(at.xz).y,dim=smoothstep(.08,.85,ao);vec3 hollow=mix(shadow,vec3(1),dim);
 vec3 day=mix(vec3(.56,.38,.56),vec3(.66,.72,.8),.5+.5*n.y)*.92+vec3(.6,.54,.46)*lit+vec3(.26,.24,.25)*face_*face_;float turn=smoothstep(-.55,.35,s);vec3 l=day*mix(shadow*.75+.25,vec3(1),.45+.55*turn)*hollow;l*=.87*mix(vec3(.62,.52,.68),vec3(1),smoothstep(0.,.28,at.y));
 // The flame, warm on whatever is near it.
 vec3 w=fire.xyz-at;float d2=dot(w,w);l+=vec3(1.5,.72,.26)*fire.w*(.35+.65*max(0.,dot(n,w)/sqrt(d2+1e-5)))/(1.+d2*420.)*(.6+.4*ao);
 vec3 c=base*l;float rim=pow(1.-face_,3.);c+=(r.y>0.?mix(vec3(.21,.3,.31),vec3(.42,.6,.62),r.y):mix(vec3(.17,.24,.25),vec3(.35,.14,.35),min(1.,-r.y*1.5)))*gloss*(.1+.55*rim)*ao;c+=vec3(1.,.95,.96)*gloss*pow(max(0.,dot(r,SUN)),hard)*(.3+.7*ao)*(lit+.2)*.8;
 c+=sheen*rim*vec3(.3,.26,.34)*(.35+.65*max(0.,s+.4))*(base+.15)*ao*1.6;c+=glow;c=mix(c,vec3(.035,.012,.04),line*.9);c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.03,.075,smoothstep(0.,.6,dot(c,vec3(.33))))),1);}`];
// The outline: thinner on small things, wavering like the DJ's.
const INKED=[`${IN}${HEAD}out vec3 at;void main(){int w=int(v.w+.5),k=(w>>5)*3;vec3 p=v.xyz/32000.;at=put(k,p);float far=length(at-eye),fat=clamp(far*tanF.y/size.y*2.3,.0006,.012)*(.62+.62*sin(p.x*61.+p.y*47.+sin(p.y*31.+p.z*53.)*2.)*sin(p.y*23.+p.z*37.)+.28)*n.w;at+=lean(k,n.xyz)*fat;gl_Position=seen(at);}`,
'in vec3 at;out vec4 o;void main(){float away=fogged(length(at-eye));o=vec4(mix(vec3(.035,.012,.04),gloom(away),away),1);}'];
// ---- Glass, drawn after everything solid. The bong is looked into: from where a line of sight enters it, a few steps through water and smoke.
const SEEN=[`${IN}${HEAD}uniform vec4 flame;out vec3 at,nor,own;out vec2 q;flat out int kind;flat out vec3 eyeB;
void main(){kind=int(v.w+.5);{vec3 w=eye-vec3(parts[3].w,parts[4].w,parts[5].w);eyeB=parts[3].xyz*w.x+parts[4].xyz*w.y+parts[5].xyz*w.z;}own=v.xyz/32000.;q=b/8000.;int k=kind<2?3:0;
 if(kind==${GLASS.flame}){k=6;at=put(6,vec3(${LIGHTER.flame.map(f)}));vec3 s=normalize(vec3(R.x,0.,R.z));at+=(s*(q.x*.016+flame.z*q.y*q.y*.012)+vec3(0.,1.,0.)*(q.y*.062*(.8+.2*flame.y)-.007)+vec3(flame.xw,0.).xzy*q.y*q.y*.03)*flame.y;nor=vec3(0);gl_Position=seen(at);return;}
 at=put(k,own);nor=lean(k,n.xyz);gl_Position=seen(at);}`,
`in vec3 at,nor,own;in vec2 q;flat in int kind;flat in vec3 eyeB;out vec4 o;uniform vec4 parts[12],air,fire;uniform vec3 level;
${SOFT2}
float wide(float y){float t=smoothstep(${f(LOW)},${f(HIGH)},y);return mix(${f(BONG.foot)},${f(BONG.neck)},t);}
void main(){float far=length(at-eye),away=fogged(far);
 if(kind==${GLASS.flame}){float y=q.y,x=q.x+.18*sin(y*5.-time*19.)*y,w=.62*pow(max(0.,1.-y),.7)*smoothstep(-.02,.24,y),d=abs(x)/max(w,.01),a=smoothstep(1.,.72,d)*step(0.,y);if(a<=0.)discard;float core=smoothstep(.75,.1,d+y*.55);
  vec3 c=mix(vec3(1.,.42,.14),vec3(1.,.90,.55),core);c=mix(vec3(.30,.38,1.),c,smoothstep(.05,.30,y));c=mix(c,vec3(.75,.12,.12),smoothstep(.80,.95,d)*.7);o=vec4(c*a*1.05,a*mix(.55,.95,core));return;}
 vec3 n=normalize(nor),e=(eye-at)/far;float g=dot(n,e),face_=abs(g),px=far*2./size.y*.62;vec3 r=reflect(-e,g<0.?-n:n);
 bool jar=kind>=${GLASS.jar};float back=kind==${GLASS.back}||kind==${GLASS.jarback}?1.:0.,bend_=jar?.04:max(.021,wide(own.y));
 // Aqua at the mouthpiece, running into pink at the foot; the jar has only a breath of green.
 float t=smoothstep(.02,.20,own.y);vec3 tint=jar?vec3(.72,.90,.86):mix(vec3(.90,.30,.62),vec3(.20,.74,.76),t);
 float edge=pow(1.-face_,2.2),lit=smoothstep(-.2,.8,dot(n,SUN));vec3 deep=tint*tint*.55+tint*.1;
 // One soft bright window on the glass, one thin line of light beside it.
 float side=dot(n,normalize(cross(vec3(0.,1.,0.),e))),shine=smoothstep(.10,.05,abs(side+.52))*smoothstep(-.9,-.2,-abs(n.y))*.75+smoothstep(.035,.012,abs(side-.70))*.55,spark=pow(max(0.,dot(r,SUN)),70.);
 shine*=.55+.45*smoothstep(.3,.6,soft_(vec2(own.y*34.+4.,side*3.)));
 float ink=smoothstep(1.35,.55,face_*face_*bend_*.5/max(px*1.5,.00035));
 if(back>.5){float a=clamp((jar?.05:.22)+.5*edge*(jar?.5:1.),0.,.8);vec3 c=mix(deep,tint*1.15,lit*.7);a=max(a,shine*.25);c=mix(c,vec3(1.),shine*.5);c=mix(c,vec3(.05,.015,.06),ink*.6);a=max(a,ink*.55);c=mix(c,gloom(away),away);o=vec4(grain(c,.03)*a,a);return;}
 vec3 c=vec3(0);float a=0.;
 if(!jar){
  vec3 d=normalize(own-eyeB);float big=own.y<.165||d.y<-.55?${f(BONG.foot-.003)}:${f(BONG.neck-.002)},A_=dot(d.xz,d.xz),B_=dot(own.xz,d.xz),C_=dot(own.xz,own.xz)-big*big,l=(-B_+sqrt(max(0.,B_*B_-A_*C_)))/max(A_,1e-4);l=min(l,.21);
  if(d.y<0.)l=min(l,(own.y-.004)/-d.y);else l=min(l,(.338-own.y)/max(d.y,1e-4));l=max(l,0.);
  float ds=l/9.,j=texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).r,fog=0.,wet=0.,first=-1.,shade_=0.;vec3 pw=own;
  for(int i=0;i<9;i++){vec3 p=own+d*ds*(float(i)+.25+.5*j);float rad=length(p.xz),in_=step(rad,wide(p.y));if(in_<.5)continue;float h=dot(p-vec3(0.,${f(FULL)},0.),level);
   if(h<0.){wet+=ds;if(first<0.){first=float(i);pw=p;}continue;}
   // The smoke: thick low down first, its top uneven; it turns slowly, and is drawn out long as it goes up the neck. air: fill, bubbles, clearing, how far it has moved.
   vec2 s=vec2(p.x*.8+p.z*.6,p.y);float turn=soft_(vec2(s.x*46.+sin(p.y*40.+air.w*3.)*.8,(p.y-air.w*.13)*mix(44.,15.,air.z))+p.z*20.),curl=soft_(vec2(s.x*105.-turn*2.6,(p.y-air.w*.16)*mix(95.,30.,air.z))+p.z*37.);
   float top=mix(${f(FULL-.03)},.40,mix(sqrt(air.x),1.,air.z)),dens=smoothstep(top+.012,top-.055,p.y+(turn-.5)*.075)*mix(.30+.95*air.x,air.x*1.15,air.z)*(.22+1.25*smoothstep(.22,.80,turn*.6+curl*.4));dens*=mix(1.,smoothstep(0.,.10,p.y-${f(FULL)}-.12*(1.-air.x)+.05),air.z);
   fog+=dens*ds;shade_+=dens*ds*(turn*.6+curl*.4);}
  float thick_=1.-exp(-fog*105.);float tone=fog>1e-5?shade_/fog:.5;
  vec3 milk=mix(vec3(.50,.40,.68),vec3(1.,.985,1.),smoothstep(.36,.66,tone+.10*lit));milk=mix(milk,milk*tint*1.35,.10);
  // Water, seen through what smoke is before it; the line of its surface; round bubbles with a drawn edge.
  float w=1.-exp(-wet*17.);vec3 sea=mix(vec3(.24,.42,.55),vec3(.62,.78,.86),.35+.4*lit)*mix(vec3(1.),tint,.45);
  if(wet>0.){vec3 X=normalize(cross(vec3(0.,1.,0.),d)+1e-4);vec2 s=vec2(dot(pw,X),pw.y);float froth=0.,rings=0.;
   for(int k=0;k<2;k++){float z=k==0?.0125:.0075;vec2 u=vec2(s.x/z+float(k)*.37,s.y/z-air.w*(k==0?5.:7.)-float(k)*3.),i=floor(u);vec4 h=texelFetch(grainS,ivec2(i*vec2(3.,7.)+float(k)*40.)&255,0);float d_=length(u-i-.5-(h.xy-.5)*.42),b=.16+.20*h.z;if(h.w<.12+air.y*.75){rings=max(rings,smoothstep(.09,.03,abs(d_-b)));froth=max(froth,smoothstep(b,b-.06,d_));}}
   froth*=air.y;rings*=air.y;sea=mix(sea,vec3(.90,.97,1.),froth*.55+rings*.45);w=max(w,froth*.55);
   float line=smoothstep(.0042,.0012,abs(dot(own-vec3(0.,${f(FULL)},0.),level)));sea=mix(sea,vec3(.93,.98,1.),line*.75);w=max(w,line*.7);}
  float before=first<0.?1.:0.;a=w*(1.-thick_*before);c=sea*a;c=c*(1.-thick_)+milk*thick_;a=a*(1.-thick_)+thick_;}
 // The wall itself, over all of it.
 float wall=clamp((jar?.05:.20)+(jar?.38:.66)*edge,0.,.9);vec3 glass_=mix(deep,tint*1.12,.35+.55*lit);c=c*(1.-wall)+glass_*wall;a=a*(1.-wall)+wall;
 vec3 w3=fire.xyz-at;c+=vec3(1.,.5,.18)*fire.w*(.10+.35*edge+.5*a)/(1.+dot(w3,w3)*260.);
 shine=min(1.,shine*(jar?.6:.8)+spark);c=c*(1.-shine)+vec3(1.,.985,1.)*shine;a=a*(1.-shine)+shine;
 c=c*(1.-ink)+vec3(.05,.015,.06)*ink;a=a*(1.-ink)+ink;c=mix(c,gloom(away)*a,away);o=vec4(grain(c/max(a,.01),.045)*a,a);}`];
export function createStash({gl,program}){const solid=program(...SOLID),inked=program(...INKED),seen=program(...SEEN),parts=new Float32Array(48),fire=new Float32Array(4),flame=new Float32Array(4),air=new Float32Array(4),level=[0,1,0],lag=[0,1,0],was={x:0,y:0,z:0,on:false};
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){parts[i*12+j*4+j]=1;parts[i*12+j*4+3]=HERE[j]-(i&&j===1?9:0);}
 let mesh=null,lists=null,emberB=0,emberJ=0,clock=0,near=false;
 const at=(p,names)=>p.at||(p.at=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)])));
 function hold(i,{m,p}){for(let j=0;j<3;j++){const k=i*12+j*4;parts[k]=m[j*3];parts[k+1]=m[j*3+1];parts[k+2]=m[j*3+2];parts[k+3]=p[j];}}
 const clamp=x=>Math.max(0,Math.min(1,x||0));
 return {
  async load({got,url,art}){const raw=await new Response((await got(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,t,...rest]=new Uint32Array(raw,0,16),[words,own]=rest.slice(10),u=new Uint8Array(raw,64);let o=0;const row=m=>{const a=new Uint16Array(m);let was=0;for(let i=0;i<m;i++)a[i]=was=was+u[o+i]+(u[o+m+i]<<8)&65535;o+=m*2;return a;};
   // 20 bytes a point: place and kind (32 for each part), direction and how thick its outline is, shade, light, color, wear, then its place on the print.
   const all=new ArrayBuffer(n*20),wide=new Uint16Array(all),bytes=new Uint8Array(all);for(const c of [0,1,2,3,8,9]){const a=row(n);for(let i=0;i<n;i++)wide[i*10+c]=a[i];}for(let c=8;c<16;c++){const a=row(n);for(let i=0;i<n;i++)bytes[i*20+c]=a[i];}
   const main=row(t),{shapes,put,inks,see}=JSON.parse(new TextDecoder().decode(u.subarray(o,o+words)));
   // The buds: every one a copy of its kind's points, turned and set down; their hairs come last in a list, where the ink line stops.
   let total=own;for(const q of put){q.at=total;total+=q.n=shapes[q.k].upto[q.l];}const whole=new ArrayBuffer(total*20),W=new Uint16Array(whole),S=new Int16Array(whole),B=new Uint8Array(whole),I=new Int8Array(whole);W.set(wide.subarray(0,own*10));const from=new Int16Array(all),turn=new Int8Array(all);
   for(const q of put){const {i}=shapes[q.k],c=q.n,m=budTurn(...q.g);for(let j=0;j<c;j++){const a=(i+j)*10,b=(q.at+j)*10;W.set(wide.subarray(a,a+10),b);for(let k=0;k<3;k++){S[b+k]=Math.round((m[0][k]*from[a]+m[1][k]*from[a+1]+m[2][k]*from[a+2])*q.s+q.p[k]*32000);I[b*2+8+k]=Math.round(m[0][k]*turn[a*2+8]+m[1][k]*turn[a*2+9]+m[2][k]*turn[a*2+10]);}
     // Darker towards what it lies on.
     const h=Math.min(1,Math.max(0,(S[b+1]/32000-q.y)/.016));B[b*2+12]*=.35+.65*h;B[b*2+14]+=3*q.c;}}
   // Of the nuggets, only what can be seen from somewhere (free in stash.mjs): a row of bits for each of a nugget's lists.
   const bits=atob(see);let row_=0;for(const q of put)if(q.k>3)for(const l of new Set([q.l,2])){(q.see||=[])[l]=row_;row_+=shapes[q.k].body[l][1]/3;}const seen_=n=>bits.charCodeAt(n>>3)>>(n&7)&1;
   const ix=[],out=[];for(let l=0;l<5;l++){const at=ix.length;const add=(a,n,off)=>{for(let i=0;i<n;i++)ix.push(main[a+i]+off);};
    // Only the big buds get an ink line.
    const part=(k,some)=>{for(const [j,q] of put.entries())if(some(q,j)){const s=shapes[q.k],f=Math.min(2,l+q.l),[a,n]=s[k][f],off=q.at-s.i,at=k==='body'&&q.see?q.see[f]:-1;if(at<0)add(a,n,off);else for(let i=0;i<n;i+=3)if(seen_(at+i/3))add(a+i,3,off);}},big=q=>q.k<4,small=q=>q.k>3,from=rest[l*2],own=rest[l*2+1];
    if(l>2){add(from,own,0);out.push(at,own,0);continue;}add(from,inks[l],0);part('body',big);const ink=ix.length-at;add(from+inks[l],own-inks[l],0);part("body",l<2?small:(q,i)=>small(q)&&i%2);part("hair",()=>true);out.push(at,ix.length-at,ink);}
   const m=gl.createVertexArray();gl.bindVertexArray(m);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,whole,gl.STATIC_DRAW);[[4,gl.SHORT,false,0],[4,gl.BYTE,true,8],[4,gl.UNSIGNED_BYTE,true,12],[2,gl.SHORT,false,16]].forEach(([c,type,whole,from],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,type,whole,20,from);});
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);
   const i=await createImageBitmap(await(await got(art)).blob(),{colorSpaceConversion:'none'}),x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const more=gl.getExtension('EXT_texture_filter_anisotropic');if(more)gl.texParameterf(gl.TEXTURE_2D,more.TEXTURE_MAX_ANISOTROPY_EXT,4);i.close();
   lists=out;mesh=m;},
  step(dt,darren,you,still){const {bong,lighter}=darren,J=you.joint;hold(1,bong);hold(2,lighter);hold(3,J);clock+=still?0:dt;
   const k=still?1:1-Math.exp(-dt*9),on=clamp(lighter.on),m=bong.m,l=lighter.m,flick=still?0:Math.sin(clock*23)*.5+Math.sin(clock*41+1)*.3;
   // The water leans after the bong as it is moved, and comes to rest level.
   const p=bong.p,go=was.on&&dt>0&&!still?1/Math.max(dt,.004):0,s=1-Math.exp(-dt*7);lag[0]+=((p[0]-was.x)*go*.35-lag[0])*(still?1:s);lag[2]+=((p[2]-was.z)*go*.35-lag[2])*(still?1:s);was.x=p[0];was.y=p[1];was.z=p[2];was.on=true;
   const a=Math.max(-.5,Math.min(.5,lag[0])),c=Math.max(-.5,Math.min(.5,lag[2])),h=Math.hypot(a,1,c);for(let i=0;i<3;i++)level[i]=(m[i]*a+m[3+i]+m[6+i]*c)/h;
   air[0]=clamp(bong.fill);air[1]+=(clamp(bong.bubble)-air[1])*k;air[2]+=(clamp(darren.clearing)-air[2])*(still?1:1-Math.exp(-dt*5));if(!still)air[3]=(air[3]+dt*(.16+.55*air[1]+2.2*air[2]))%512;
   emberB+=(clamp(bong.ember)-emberB)*k;emberJ=clamp(J.ember);const F=LIGHTER.flame;for(let j=0;j<3;j++)fire[j]=l[j*3]*F[0]+l[j*3+1]*(F[1]+.018)+l[j*3+2]*F[2]+lighter.p[j];fire[3]=on*(1+.14*flick);
   flame[1]=on*(1+.10*flick);flame[2]=flick;flame[0]=0;flame[3]=0;},
  // dots: picture points to a metre at its distance.
  draw({set},dots=999){if(!mesh)return;const l=(dots>560?0:dots>230?1:2)*3;near=dots>230;gl.bindVertexArray(mesh);gl.enable(gl.CULL_FACE);
   set(solid);samplers(gl,solid,{softS:UNITS.softS,stashT:UNIT});let u=at(solid,['parts','fire','embers','slab']);gl.uniform4fv(u.parts,parts);gl.uniform4fv(u.fire,fire);gl.uniform2f(u.embers,emberB,emberJ);gl.uniform3fv(u.slab,SLAB);gl.drawElements(gl.TRIANGLES,lists[l+1],gl.UNSIGNED_INT,lists[l]*4);
   set(inked);u=at(inked,['parts']);gl.uniform4fv(u.parts,parts);gl.cullFace(gl.FRONT);gl.drawElements(gl.TRIANGLES,lists[l+2],gl.UNSIGNED_INT,lists[l]*4);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);},
  // eye: from where it is seen. The glass farther off comes first: its triangles are there in both orders.
  glass({set,eye},dots=999){if(!mesh)return;const dx=eye?eye[0]-parts[15]:0,dz=eye?eye[2]-parts[23]:0,j=eye&&(eye[0]-HERE[0]-JAR[0])**2+(eye[2]-HERE[2]-JAR[1])**2<dx*dx+dz*dz?1:0;gl.bindVertexArray(mesh);set(seen);samplers(gl,seen,{softS:UNITS.softS});const u=at(seen,['parts','fire','flame','air','level']);gl.uniform4fv(u.parts,parts);gl.uniform4fv(u.fire,fire);gl.uniform4fv(u.flame,flame);gl.uniform4fv(u.air,air);gl.uniform3f(u.level,level[0],level[1],level[2]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.drawElements(gl.TRIANGLES,lists[10+j*3],gl.UNSIGNED_INT,lists[9+j*3]*4);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);}};}
// The jar's middle, from the middle of the table.
export const JAR=[.247,.362];
