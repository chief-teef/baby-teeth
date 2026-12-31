// Otis, the author's orange cat, after their photos. scripts/room/otis.mjs models him; otis-way.js decides where he goes. Here he is posed, and painted:
// layers of fur over a soft body, a pale chin, a ringed tail.
import {BONES,JOINTS as J,PARENT,KIND,EYE,NOSE,SCALE} from './otis-rig.js';
import {ART} from '../art-version.js';
import {DESK} from './shaders.js';
import {GATES,LIGHT,mul,put,rx,ry,rz,add,sub,size,aim,spring,stride} from './person.js';
import {LAMPS,shineStars} from './lamps.js';
import {SOFT3,UNITS,samplers} from './bake.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),v2=a=>`vec2(${a.map(f)})`,v3=a=>`vec3(${a.map(f)})`;
const CAT=[`layout(location=0) in vec3 v;layout(location=1) in vec4 n;layout(location=2) in uvec4 b;layout(location=3) in vec4 w;layout(location=4) in vec4 more;
uniform vec3 R,U,D;uniform vec2 tanF;uniform vec4 bones[${BONES.length*3}];uniform vec3 foot;uniform float layer;out vec3 at,nor,rest,back;out vec2 q;out float long_;flat out int kind;
void main(){vec3 p=v*${f(32767/SCALE)};kind=int(more.x*255.+.5);rest=p;back=n.xyz;q=vec2(more.y,more.w);long_=more.z;
 // Hair lies back along the body, down the legs and out from the nose, and its tips hang a little.
 vec3 way=p.z>.24&&p.y>.29?p-${v3([0,NOSE[1],NOSE[2]+.01])}:p.y<.13?vec3(0,-1,-.15):vec3(0,-.35,-1);way-=n.xyz*dot(way,n.xyz);way=normalize(way+1e-4);
 p+=(n.xyz*layer*.62+way*layer*layer*.95)*more.z*.02;
 vec4 x=vec4(0),y=vec4(0),z=vec4(0);for(int i=0;i<4;i++){int k=int(b[i])*3;x+=bones[k]*w[i];y+=bones[k+1]*w[i];z+=bones[k+2]*w[i];}
 vec4 h=vec4(p,1);at=vec3(dot(x,h),dot(y,h),dot(z,h));nor=normalize(vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz)));
 // He is soft: what would sink into the floor spreads on it.
 at.y=max(at.y,foot.y+.003);
 vec3 r=at-eye;float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}`,
`in vec3 at,nor,rest,back;in vec2 q;in float long_;flat in int kind;out vec4 o;uniform float layer,thin,wide,drawn;uniform vec3 foot,from;uniform vec4 page;uniform sampler2D pawT;uniform vec2 lifts;
${SOFT3}
float bar(float x,float edge){return smoothstep(-edge,edge,sin(x*6.2832));}
// His coat: many oranges. Bands down the flanks, bars on the legs, rings on the tail, an M over the eyes, white only on the chin.
vec3 coat(vec3 p){float m=abs(p.x),n1=soft_(p*vec3(26.,18.,26.)),n2=soft_(p*vec3(60.)+7.);bool tail=p.z<-.275;
 float hair=p.y<.13&&!tail?soft_(p*vec3(420.,70.,420.)):p.z>.23?soft_(p*vec3(420.,300.,160.)):soft_(p*vec3(420.,330.,60.));
 vec3 gold=mix(vec3(.90,.57,.27),vec3(.82,.48,.20),n1),rust=mix(vec3(.62,.29,.10),vec3(.54,.24,.07),n2),cream=vec3(1.,.84,.64);
 float back_=smoothstep(.27,.34,p.y+.02*n1),low=smoothstep(.17,.09,p.y)*smoothstep(.07,.03,m),dark=0.;vec3 c=gold;
 if(tail){float ring=bar((p.z+.012*(n1-.5))/.053,.55);c=mix(vec3(.99,.79,.55),rust,ring);c=mix(c,rust*.9,smoothstep(-.585,-.605,p.z));}
 else{
  float leg=smoothstep(.17,.12,p.y)*smoothstep(.028,.045,m),head=smoothstep(.215,.25,p.z)*smoothstep(.29,.325,p.y);
  float flank=bar((p.z*1.+p.y*.22+.05*(n1-.5)+.02*(n2-.5))/.047,.8)*smoothstep(.1,.17,p.y)*(.35+.65*smoothstep(.25,.75,soft_(p*vec3(9.,14.,20.)+3.)));
  float bars=bar((p.y+.022*(n1-.5)+.12*(p.z-(p.z>0.?.13:-.16)))/.031,.7)*smoothstep(.02,.05,p.y);
  float neck=smoothstep(.14,.18,p.z)*smoothstep(.27,.22,p.z);
  float scarf=bar((p.z*.9-p.y*.7+.02*(n1-.5))/.034,.7);
  dark=mix(mix(flank*.78,scarf*.6,neck),bars*.72,leg);dark=max(dark,smoothstep(.03,.008,m)*smoothstep(.27,.3,p.y)*.7*(1.-head));
  c=mix(c,cream,.55*low*(1.-leg));c=mix(c,cream,.35*smoothstep(.035,.012,p.y));
  if(head>0.){vec3 h=mix(vec3(.90,.57,.28),vec3(.83,.49,.21),n1);float d=0.;
   // The M: lines that run from the brow back over the crown.
   float up=smoothstep(.383,.4,p.y);d=max(d,bar(m/(.0155+.05*max(0.,.33-p.z)*.3)+.02+.3*(n1-.5),.5)*up*smoothstep(.036,.026,m)*.85);
   d=max(d,bar((p.y+.35*(m-.05)+.006*(n1-.5))/.021+.2,.6)*smoothstep(.038,.052,m)*smoothstep(.4,.375,p.y)*.6);
   vec2 e=vec2(m-${f(EYE.x)},p.y-${f(EYE.y)});float front=smoothstep(.27,.3,p.z),ring=length(e*vec2(.8,1.));h=mix(h,vec3(.97,.80,.60),front*(1.-smoothstep(.0145,.023,ring)));
   // The bridge of the nose is plain gold; the cheeks beside it pale; the chin white.
   float muzzle=1.-smoothstep(.016,.03,length(vec3(m-.0125,p.y-.3345,(p.z-.338)*.6)));h=mix(h,vec3(1.,.84,.66),muzzle*.85);h=mix(h,rust,d*(1.-muzzle)*(1.-.8*front*(1.-smoothstep(.016,.024,ring))));
   float chin=smoothstep(.332,.3255,p.y+.25*max(0.,m-.012))*smoothstep(.29,.315,p.z)*smoothstep(.034,.018,m);h=mix(h,vec3(1.10,1.16,.98),chin);
   if(p.z>.325){float y=p.y,line=max((1.-smoothstep(.0004,.0014,m))*step(y,.3455)*step(.3345,y),(1.-smoothstep(.0005,.0016,abs(y-(.3345-.004*sin(min(m,.018)/.018*3.1416)+.002*m/.018))))*step(m,.02));h=mix(h,vec3(.42,.17,.12),line*.8);
    // Rows of small dark spots where the whiskers grow.
    vec2 g=vec2(m-.0095,y-.3318)/vec2(.0052,.0042);vec2 t=fract(g)-.5;h*=1.-.35*(1.-smoothstep(.12,.3,length(t)))*step(0.,g.x)*step(g.x,3.)*step(0.,g.y)*step(g.y,3.);}
   if(p.y>.404&&m>.018){float in_=smoothstep(.1,.45,back.z)*smoothstep(.405,.416,p.y);h=mix(mix(h,rust,.25),vec3(1.,.74,.66),in_*.92);dark=0.;}
   c=mix(c,h,head);dark*=1.-head;}
  c=mix(c,rust,dark);c=mix(c,c*vec3(.93,.85,.76),back_*.5*(1.-head));}
 return c*(.83+.34*hair);}
${LAMPS}
void main(){float away=0.;${GATES}
 float far=length(at-eye);if(thin<1.&&texelFetch(grainS,ivec2(gl_FragCoord.xy)&255,0).g>=thin)discard;away=eye.x>60.?0.:fogged(far);
 // While you sit down or get up his arm wears the page's own drawing of it, thrown onto it from where your eyes are when you sit.
 vec4 pic=vec4(0);if(drawn>0.&&rest.x>.025&&rest.z>.085&&rest.y<.17&&at.y>${f(DESK.h)}-.05){vec3 g=from+(at-from)*(${f(DESK.h)}-from.y)/(at.y-from.y);vec2 t=(g.xz-page.xy)/page.zw;float k=drawn*smoothstep(1.,.6,t.x);
  // Its outline starts as the drawing's own and grows out to his real one, and the drawing stretches with it.
  vec2 c=${v2([.62,.55])},u=c+(t-c)/(1.+1.4*(1.-drawn));if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)pic=texture(pawT,u*${v2([118/260,88/112])});if(t.x<.75&&pic.a<.5)discard;pic.a*=k;}
 vec3 n=normalize(nor),e=normalize(eye-at),shadow=vec3(.84,.68,.60),base,glow=vec3(0);float shade_=q.x,wrap=1.1,gloss=0.,hard=30.;
 if(kind==${KIND.fur}){
  if(layer>0.){if(long_<.14)discard;float s=soft_(rest*wide),t=soft_(rest*wide*2.1+9.);if(s*.7+t*.3<mix(.22,.74,layer))discard;}
  base=coat(rest);shade_*=long_<.14?1.:mix(.72,1.06,layer);}
 else if(kind==${KIND.eye}){float s=q.y>.5?1.:-1.;vec3 d=normalize(rest-vec3(s*${f(EYE.x)},${f(EYE.y)},${f(EYE.z)})),look=normalize(vec3(s*.22,.0,1.));float a=acos(clamp(dot(d,look),-1.,1.)),lid=mix(.58-.03*s*(d.x-s*.1),-1.1,lifts.x)-.45*(d.x-s*.15)*(d.x-s*.15),low=-.56+.55*(d.x-s*.15)*(d.x-s*.15);
  // Big dark pupils in a ring of green and gold.
  base=mix(vec3(.66,.60,.26),vec3(.36,.42,.20),smoothstep(.74,1.,a));base=mix(vec3(.03,.018,.02),base,smoothstep(.68,.76,a));base=mix(base,vec3(.12,.05,.03),smoothstep(.98,1.1,a));gloss=.8;hard=70.;
  float open=smoothstep(lid+.05,lid-.05,d.y)*smoothstep(low-.05,low+.05,d.y);glow=vec3(.9)*open*(1.-smoothstep(.12,.17,length(d-normalize(vec3(s*.22-.25,.2,1.)))));
  base=mix(mix(vec3(.93,.70,.48),vec3(.35,.14,.08),smoothstep(.16,.02,min(abs(d.y-lid),abs(d.y-low)))),base,open);gloss*=open;shade_=mix(.95,.55+.45*smoothstep(lid,lid-.5,d.y),open);}
 else if(kind==${KIND.nose}){base=mix(vec3(.90,.52,.50),vec3(.72,.33,.32),smoothstep(-.1,-.5,back.y));base*=1.-.6*(1.-smoothstep(.0008,.0017,length(vec2(abs(rest.x)-.0034,rest.y-${f(NOSE[1]-.0015)}))));gloss=.25;}
 else{base=vec3(.98,.93,.88);shade_=1.;}
${LIGHT}
 vec3 c=base*l;float rim=pow(1.-face_,2.5);
 c+=gloss*pow(max(0.,dot(r,mix(SUN,normalize(vec3(-.35,.8,.35)),inside_))),hard)*.8+gloss*.08*max(0.,r.y);
 c+=hue_*(.05+.34*rim)*shade_;
 // Light catches in the soft edge of his fur.
 if(kind==${KIND.fur})c+=rim*(base+.12)*mix(vec3(.55,.42,.30)*(.35+.65*sun),vec3(.42,.16,.4),inside_)*shade_*(.4+.6*layer);
 c+=mix(vec3(0),spill(at),(1.-inside_)*(1.-below))*.5+glow*.8;c=mix(c,grade(c),.8);
 o=vec4(grain(mix(c,gloom(away),away),mix(.03,.075,smoothstep(.0,.6,dot(c,vec3(.33))))),1);o.rgb=mix(o.rgb,pic.rgb,pic.a);}`];
// The page's drawing of his paw and its shadow, lying on the desk where the page has them.
const PAGE=['layout(location=0) in vec2 v;uniform vec3 R,U,D;uniform vec4 page,uv4;uniform vec2 tanF;uniform float wide;out vec2 q;void main(){vec2 k=v*.5+.5;q=uv4.xy+uv4.zw*k;vec3 r=vec3(page.x+page.z*k.x,'+f(DESK.h)+'+wide,page.y+page.w*k.y)-eye;float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.08,d);}','in vec2 q;out vec4 o;uniform sampler2D pawT;uniform float card;void main(){o=texture(pawT,q)*card;}'];
// The dark patch under him, on floors that aren't grass.
const SPOT=['layout(location=0) in vec2 v;uniform vec3 R,U,D,foot;uniform vec2 tanF,turn_;uniform float wide;out vec2 q;out vec3 at;void main(){q=v;vec2 p=v*vec2(.24,.4)*wide;at=foot+vec3(p.x*turn_.x+p.y*turn_.y,.012,-p.x*turn_.y+p.y*turn_.x);vec3 r=at-eye;float d=dot(r,D);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,d*1.0004-.082,d);}',`in vec2 q;in vec3 at;out vec4 o;uniform float thin,lie;void main(){float away=0.;${GATES}if(lie>0.&&any(greaterThan(abs(at.xz-DESK),deskHalf+.012)))discard;float a=1.-smoothstep(.15,1.,length(q));o=vec4(vec3(.05,.01,.07)*a*a,a*a)*.5*thin;}`];
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),len=(a,b)=>size(sub(J[a],J[b]));
const ARM=[len('armL','foreL'),len('foreL','handL')],HIND=[len('thighL','shinL'),len('shinL','footL')],PAW=.155,SHELLS=11,REACH=.55;
// When each foot comes down, as a part of the round: walking, trotting, running. Left hind, left fore, right hind, right fore.
const BEAT=[[0,.25,.5,.75],[0,.5,.5,1],[0,.47,.08,.6]];
// How far one round takes him, and for how much of it a foot is down: no longer than a leg can stay on its spot (TREAD to each side), so his paws never slide.
const TREAD=.125,gait=v=>{const long=.34+.2*v;return {long,down:Math.min(mix(.64,.32,clamp(v/2.6)),TREAD*2/long)};};
export function createOtis({gl,program,ground,afloat=()=>0}){const paint=program(...CAT),spot=program(...SPOT),sheet=program(...PAGE),M=new Float32Array(BONES.length*12);let mesh=null,flat=null;
 const s={/* how the ground lies under his hind and fore feet, the speed his weight still has, how he tips because of it, and his tail's own swing */under:[0,0],late:0,rock:[0,0],whip:[0,0],phase:0,go:0,clock:0,look:0,nod:0,blink:0,next:2,flick:0,vy:0,was:null,bend:0,yaw:0,low:0,swim:0,stroke:0,x:0,y:0,z:0,feet:[],paw:[0,0,0],on:0};
 // The two halves of a leg from hip to ankle, bending towards ax.
 function limb(hip,want,[A,B],ax){let to=sub(want,hip);const l0=size(to),l=clamp(l0,Math.abs(A-B)+.012,(A+B)*.995),d=to.map(n=>n/(l0||1)),bend=Math.acos(clamp((A*A+l*l-B*B)/(2*A*l),-1,1)),dd=ax[0]*d[0]+ax[1]*d[1]+ax[2]*d[2];ax=sub(ax,d.map(n=>n*dd));const la=size(ax)||1;return {knee:add(hip,d.map((n,j)=>(n*Math.cos(bend)+ax[j]/la*Math.sin(bend))*A)),ankle:add(hip,d.map(n=>n*l))};}
 // desk: where his paw goes (room.js, reach). As the page takes over, the paw grows to the size it is drawn there.
 function pose(w,still,desk){const stood=desk?w.rear||0:0,up=ease(0,.85,stood),on=ease(.4,1,stood),big=desk?desk.big*on:0,grow=1+.12*up,K={handL:1+.72*big,foreL:1+.95*big,armL:1+.45*big};
  const phi=Math.PI-w.yaw,C=Math.cos(phi),S=Math.sin(phi),v=w.speed,{long,down}=gait(v),swim=s.swim*(1-w.air),on_=1-swim,go=still?0:s.go*(1-w.air)*on_,sit=ease(0,1,w.sit)*on_,t=s.clock,air=w.air,run=ease(2.6,4.4,v)*go,k=v<1.6?ease(.7,1.6,v):1+ease(2.8,4.2,v),B={},a=down*long/2,trot=ease(.8,1.7,v)*go*(1-run);
  // Swimming he rides up and down a little; reduced motion: he lies still in the water.
  if(swim)w={...w,y:w.y+swim*(.011*Math.sin(t*2.1)+.005*Math.sin(4*Math.PI*s.stroke))};
  const high=(x,z)=>air===1?0:(1-air)*clamp(ground(w.x+x*C+z*S,w.z-x*S+z*C)-w.y,-.22*on_,.22+.2*swim),dip=w.dip||0,wave=2*Math.PI*s.phase;
  const feet=['L','R'].flatMap((side,i)=>['hind','fore'].map((which,j)=>{const g=i?-1:1,n=i*2+j,at=mix(BEAT[Math.floor(Math.min(1,k))][n],BEAT[Math.min(2,Math.floor(Math.min(1,k))+1)][n],k-Math.floor(Math.min(1,k))),p=((s.phase+at)%1+1)%1,hold=p<down;let off,lift=0,tip=0;
   if(hold){const u=p/down;off=a*(1-2*u);tip=.5*ease(.6,1,u);}else{const u=(p-down)/(1-down);off=stride(u,a,-2*a/down*(1-down));lift=Math.sin(Math.PI*u**.85)**1.3*mix(mix(.032,.048,trot),j?.075:.06,run);tip=u<.3?mix(.5,mix(.9,1.15,run),ease(0,.3,u)):mix(mix(.9,1.15,run),-.25,ease(.3,.92,u));}
   const x0=j?.064:.07,z0=j?PAW:J.toeL[2],x=g*mix(mix(x0,x0*.72,go),j?.042:.108,sit),z=mix(z0,j?.13:.075,sit)+off*go+air*((j?.09:-.1)+.028*Math.sin(t*8+n*1.7)),y=high(x,z)+lift*go+air*(j?.06:.04);
   // In the water: round and round, two and two crosswise, reaching out in front and pushing back below.
   const c=2*Math.PI*(s.stroke+(i===j?0:.5)),kick=j?[.055+.075*Math.cos(c),.085+.050*Math.sin(c),.55-.55*Math.sin(c-.6)]:[-.05+.065*Math.cos(c),.050+.040*Math.sin(c),.75-.45*Math.sin(c-.6)];
   return {g,side,j,off:off*go,hold:hold||!go,tip:mix(tip*go+air*(j?.5:.9),kick[2],swim),at:[x,y+swim*kick[1],z+swim*kick[0]]};}));
  const rear=s.under[0]*(1-air),fore=s.under[1]*(1-air),slope=clamp(Math.atan2(fore-rear,.32),-.6,.6)*(1-air)+clamp(s.vy*.28,-.75,.75)*air+swim*(.13+.02*Math.sin(t*2.1-.9));
  // Up at the desk: the hind feet step in, the front ones leave the floor.
  if(stood)for(const o of feet){const [x,y,z]=o.at,u=ease(o.g>0?0:.15,o.g>0?.55:.7,stood);o.tip*=1-up;o.at=o.j?[mix(x,o.g*.05,up),mix(y,.52,up),mix(z,.27,up)]:[mix(x,o.g*.062,up),y+.035*Math.sin(Math.PI*u),mix(z,-.03,u)];}
  // Body: the shoulders carry it; behind them it follows, and when he sits it comes down.
  // Running, his back does half the work: it bends as the hind feet reach under him and stretches out once they have pushed off. pit: his front rises on that push and dips as it lands.
  const at_=n=>Math.cos(wave-2*Math.PI*n),gallop=-run*at_(.9),pit=run*.1*at_(.16)+s.rock[0]*(1-sit)*(1-air),two=Math.cos(2*(wave-Math.PI*down)),breath=(1-go)*Math.sin(t*1.7)*.012,roll=go*(1-run)*.06*Math.sin(wave+.5)+swim*.045*Math.sin(2*Math.PI*s.stroke),sway=go*(1-run)*.075*Math.cos(wave)+swim*.07*Math.cos(2*Math.PI*s.stroke);
  const lean=1-up,pc=-1.12*up-lean*(slope+sit*.55+gallop*.2+pit+breath),ps=-1.16*up-lean*(slope+sit*.98+breath*.5+pit-gallop*.05),ph=-1.08*up-lean*(slope+sit*1.02+pit-gallop*.4),turn=s.bend;
  const place=(n,m,from)=>{const o=B[from];B[n]={m,at:add(o.at,put(o.m,sub(J[n],J[from])))};};
  const tall=(y,z,p)=>[p[0],mix(p[1],y+breath*.3,up),mix(p[2],z,up)],spread=1-.2*sit+.3*up+.07*gallop;
  B.chest={m:mul(ry(-sway*.6+turn*.5),mul(rz(roll),rx(pc))),at:tall(.665,.147,[0,mix(J.chest[1],.272,sit)+fore*(1-air)-.075*dip-go*.008-(1-run)*go*mix(.004,.012,trot)*two+run*(.02*at_(.3)+.008*at_(.3)**2-.012),mix(J.chest[2],.105,sit)])};
  const ms=mul(ry(sway*.2),rx(ps)),mh=mul(ry(sway-turn*.6),mul(rz(-roll),rx(ph))),sp=sub(B.chest.at,put(ms,sub(J.chest,J.spine).map(n=>n*spread)));B.spine={m:ms,at:sp};B.hips={m:mh,at:sub(sp,put(mh,sub(J.spine,J.hips).map(n=>n*spread)))};
  const look=s.look,nod=s.nod;place('neck',mul(ry(look*.45+turn*.5-swim*.05*Math.cos(2*Math.PI*s.stroke)),rx(-(slope*.5+swim*.16+sit*.12+nod*.35+up*.5)+go*.12-run*.05-pit*.5-gallop*.1)),'chest');place('head',mul(ry(look+turn*.6),mul(rx(-(slope*.25+nod-pit*.45-gallop*.09)+go*.04+trot*.03*Math.cos(2*(wave-Math.PI*down)-.8)+.012*Math.sin(t*1.7)*(1-go)),rz(s.tilt||0))),'neck');
  for(const [i,g] of [['L',1],['R',-1]])place('ear'+i,mul(B.head.m,mul(ry(g*(.12*run+(s.ear===g?s.flick*.5:0))),rx(-.35*run-.2*air-s.whip[0]*.25+run*.1*at_(.45)+trot*.05*Math.cos(2*wave-1.5)))),'head');
  // Tail: up when he walks with you, streaming when he runs, laid round his feet when he sits.
  const UP=[.55,1.,1.25,1.32,1.2,.75],OUT=[.25,.3,.24,.14,.06,.04],DOWN=[-1.15,-1.25,-1.1,-.6,-.15,.1],LIE=[-.25,-.05,.02,.02,.02,.05],REST=[-.15,-.2,-.05,.2,.4,.5],ROUND=[.25,.75,1.35,1.95,2.45,2.85],/* swimming it lies on the water and its end stands up */FLOAT=[.02,.06,.14,.34,.62,.90];
  for(let i=0;i<6;i++){const e=(mix(mix(mix(REST[i],UP[i],s.go),OUT[i],Math.max(run,air)),LIE[i],sit)*on_+FLOAT[i]*swim)*lean+DOWN[i]*up-slope*on_*(1-sit)*.5*lean-pit*.5*lean+(run*.13*at_(.2+i*.1)+trot*.05*Math.cos(2*wave-1-i*.6))*(i?1:.4)*lean,yaw=mix((.05*i+swim*.10)*Math.sin(t*(1.4+2*go+1.2*swim)-i*.55)+(i>2?.12*(1-go)*Math.sin(t*.9):0),ROUND[i]+(i>3?.22*Math.sin(t*1.1-i)*Math.max(0,Math.sin(t*.37)):0),sit);place('tail'+i,mul(ry(yaw+(i?s.whip[1]*.13*(1-sit)*lean:turn*-.4)),rx(e-s.whip[0]*.05*i*(1-sit)*lean+(i>3?sit*.12*Math.max(0,Math.sin(t*1.1)):0))),i?'tail'+(i-1):'hips');}
  s.feet=[];
  for(const o of feet){const {side,g,j}=o;let T=rx(o.tip);if(j){const glide=clamp(o.off/TREAD,-1.2,1.2)*lean,hip=add(add(B.chest.at,put(B.chest.m,sub(J['arm'+side],J.chest))),[0,-.012*glide*glide,.03*glide]),paw=[g*J.handL[0],0,PAW];let want=add(add(o.at,[0,.0,0]),put(T,sub(J['hand'+side],[paw[0],0,PAW+.02])).map((n,i)=>i===2?n+.02:n)),k=g>0?[K.armL,K.foreL]:[1,1];
    // The left paw lies on the desk; the right one holds on to its edge.
    if(on){const p=g>0?desk.left(grow*K.handL,big):desk.right(grow),q=put(ry(-phi),sub(p,[w.x,w.y,w.z])).map(n=>n/grow);want=want.map((n,i)=>mix(n,q[i],on)+(i===1?.05*Math.sin(Math.PI*on):0));T=mul(ry(-(phi-desk.phi)*on),rx(mix(.9*up,g>0?0:.25,on)));if(g>0)s.paw=p;}
    const {knee,ankle}=limb(hip,want,[ARM[0]*k[0],ARM[1]*k[1]],[g*(.12+.5*up),-.3*up,-1]);
    B['arm'+side]={m:aim(sub(J['fore'+side],J['arm'+side]),sub(knee,hip)),at:hip};B['fore'+side]={m:aim(sub(J['hand'+side],J['fore'+side]),sub(ankle,knee)),at:knee};B['hand'+side]={m:T,at:ankle};s.feet.push(ankle);}
   else{const hip=add(B.hips.at,put(B.hips.m,sub(J['thigh'+side],J.hips))),toe=add(o.at,[0,J.toeL[1]+Math.max(0,o.tip)*.012,0]),flat=mul(ry(g*.25*sit),rx(o.tip*.55-1.12*sit)),want=add(toe,put(flat,sub(J['foot'+side],J['toe'+side]))),{knee,ankle}=limb(hip,want,HIND,[g*(.1+.35*sit),.35*sit,1]);
    B['thigh'+side]={m:aim(sub(J['shin'+side],J['thigh'+side]),sub(knee,hip)),at:hip};B['shin'+side]={m:aim(sub(J['foot'+side],J['shin'+side]),sub(ankle,knee)),at:knee};B['foot'+side]={m:flat,at:ankle};B['toe'+side]={m:mul(ry(g*.25*sit),rx(Math.max(0,o.tip)*.4)),at:add(ankle,put(flat,sub(J['toe'+side],J['foot'+side])))};s.feet.push(ankle);}}
  const Y=ry(phi);BONES.forEach((n,i)=>{const {m,at}=B[n],z=grow*(K[n]||1),r=mul(Y,m).map(v=>v*z),o=sub(add([w.x,w.y,w.z],put(Y,at).map(v=>v*grow)),put(r,J[n]));for(let j=0;j<3;j++){M[i*12+j*4]=r[j*3];M[i*12+j*4+1]=r[j*3+1];M[i*12+j*4+2]=r[j*3+2];M[i*12+j*4+3]=o[j];}});
  s.head=add([w.x,w.y,w.z],put(Y,B.head.at).map(v=>v*grow));s.on=on;s.low=air?-9:w.y+Math.min(0,...feet.map(o=>o.at[1]-(o.hold?0:.03)));Object.assign(s,{x:w.x,y:w.y,z:w.z,yaw:w.yaw,sit,air});}
 return {state:s,
  async load({got,url,base='/'}){const [drawing,shadow]=await Promise.all(['paw','paw-shadow'].map(async n=>createImageBitmap(await (await got(base+'book/'+n+'.png?v='+ART)).blob(),{premultiplyAlpha:'premultiply'})));gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,260,112);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,drawing);gl.texSubImage2D(gl.TEXTURE_2D,0,118,0,gl.RGBA,gl.UNSIGNED_BYTE,shadow);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
   const packed=await got(url),raw=await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),u=new Uint8Array(raw),long=new DataView(raw).getUint32(0,true),{n,t,parts}=JSON.parse(new TextDecoder().decode(u.subarray(4,4+long)));let o=4+long;
   const take=(count,wide,bytes)=>{const out=bytes===2?new Uint16Array(count*wide):new Uint8Array(count*wide);for(let k=0;k<wide;k++){let was=0;for(let i=0;i<count;i++){was=was+u[o+i]+(bytes===2?u[o+count+i]<<8:0)&(bytes===2?65535:255);out[i*wide+k]=was;}o+=count*bytes;}return out;};
   const pos=take(n,3,2),rest=[take(n,4,1),take(n,4,1),take(n,4,1),take(n,4,1)],ix=take(t,3,2),B=24,all=new ArrayBuffer(n*B),a=new Uint16Array(all),b=new Uint8Array(all);for(let i=0;i<n;i++){a.set(pos.subarray(i*3,i*3+3),i*12);rest.forEach((d,j)=>b.set(d.subarray(i*4,i*4+4),i*B+8+j*4));}
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.SHORT,true,B,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,B,8);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,B,12);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,B,16);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,B,20);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
   flat=gl.createVertexArray();gl.bindVertexArray(flat);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);mesh={vao,parts};},
  // One step in time. w: his way (otis-way.js). face: where your face is, for him to look at.
  step(dt,w,face,still=false,desk=null){const k=r=>1-Math.exp(-dt*r),d=angle(w.yaw-s.yaw);s.swim=afloat(w.x,w.y-(w.air?Math.max(0,w.y-ground(w.x,w.z)):0),w.z);if(!still)s.stroke=(s.stroke+dt*(.85+.55*Math.min(2.4,w.speed)))%2;s.vy+=((dt?clamp((w.y-s.y)/dt,-6,6):0)-s.vy)*k(14);s.bend+=(clamp(dt&&!still?-d/dt*.09:0,-.45,.45)-s.bend)*k(7);
   if(!still)s.clock+=dt;s.go+=((w.speed>.08?1:0)-s.go)*k(10);if(s.go<.003)s.go=0;if(!s.go)s.phase=.1;/* stopping, he patters to a stand */s.phase=(s.phase+(w.way+(w.speed>.08||w.air?0:dt*.7*s.go))/gait(w.speed).long)%1;
   {const p=Math.PI-w.yaw,c=Math.cos(p),n=Math.sin(p),lie=z=>[-.06,.06].reduce((h,x)=>h+clamp(ground(w.x+x*c+z*n,w.z-x*n+z*c)-w.y,-.22,.22)/2,0),q=still||!dt||w.air===1?1:k(18);if(w.air<1)[-.17,.13].forEach((z,i)=>{s.under[i]+=(lie(z)-s.under[i])*q;});}
   // His weight: the front lifts as he shoots off and dips as he stops, and the tail swings after him.
   if(still||w.rear||!dt){s.late=w.speed;s.rock=[0,0];s.whip=[0,0];s.lash=[0,0];}else{s.late+=(w.speed-s.late)*k(6);spring(s.rock,clamp((w.speed-s.late)*.075,-.2,.2),.05,dt,.8);s.lash=s.lash||[0,0];const up_=[s.whip[0],s.lash[0]],to_=[s.whip[1],s.lash[1]];spring(up_,clamp(s.vy*.5+(w.speed-s.late)*.3,-1,1),.09,dt,1.6);spring(to_,clamp(-s.bend*2.2,-1,1),.09,dt,1.6);s.whip=[up_[0],to_[0]];s.lash=[up_[1],to_[1]];}
   // He looks up at you when he stops, and glances now and then on the way.
   const h=s.head||[w.x,w.y+.35,w.z],to=face?sub(face,h):[0,0,1],rel=face?angle(w.yaw-Math.atan2(to[0],-to[2])):0,see=(1-s.go*.8)*(Math.abs(rel)<2?1:0);s.look+=(clamp(rel,-1.05,1.05)*see-s.look)*k(4);s.nod+=(clamp(Math.atan2(to[1],Math.hypot(to[0],to[2])),-.3,.4)*see-s.nod)*k(4);
   // Slow blinks, and an ear that turns.
   s.next-=dt;if(s.next<0){s.next=2.5+Math.random()*4;s.slow=Math.random()<.35?1.1:.22;s.shut=s.slow;s.ear=Math.random()<.5?1:-1;s.flickT=.35;}if(s.shut>0){s.shut=Math.max(0,s.shut-dt);s.blink=still?0:Math.sin(Math.PI*s.shut/s.slow)**.6;}else s.blink=0;s.flickT=Math.max(0,(s.flickT||0)-dt);s.flick=still?0:Math.sin(Math.PI*s.flickT/.35);
   if(desk&&w.rear)s.go=0;pose(w,still,desk);},
  reach:REACH,
  // thin: how much of him is there. dots: how many on the screen to a metre of him. shade: whether the floor needs a dark patch from us.
  draw({set,time=0},{thin=1,dots=300,shade=false,drawn=0,page=null,from=null}={}){if(!mesh||thin<=0)return;if(shade!=='only'){const m=mesh.parts[dots<300?2:dots<520?1:0];set(paint);shineStars(gl,paint.u,s.x,s.z,time);gl.uniform4fv(paint.u.bones,M);gl.uniform3f(paint.u.foot,s.x,s.low,s.z);gl.uniform1f(paint.u.thin,thin);gl.uniform2f(paint.u.lifts,s.blink,0);gl.uniform1f(paint.u.wide,clamp(dots*.42,120,380));samplers(gl,paint,{softS:UNITS.softS,pawT:15});gl.uniform1f(paint.u.drawn,drawn);if(drawn){gl.uniform4f(paint.u.page,page.x,page.z,page.w,page.h);gl.uniform3f(paint.u.from,from.x,from.y,from.z);}gl.bindVertexArray(mesh.vao);gl.enable(gl.CULL_FACE);
   const go=(a,b)=>gl.drawElements(gl.TRIANGLES,(b-a)*3,gl.UNSIGNED_SHORT,a*6),many=dots<90?2:dots<200?4:dots<300?5:dots<520?7:SHELLS;
   // The tips first: what they cover is then not painted again underneath.
   for(let i=many;i>0;i--){gl.uniform1f(paint.u.layer,i/many);go(m[0],m[1]);}gl.uniform1f(paint.u.layer,0);go(m[0],m[3]);gl.disable(gl.CULL_FACE);}
   if(shade){set(spot);gl.uniform3f(spot.u.foot,s.x,s.y,s.z);gl.uniform2f(spot.u.turn_,Math.cos(Math.PI-s.yaw),Math.sin(Math.PI-s.yaw));gl.uniform1f(spot.u.thin,thin*(1-(s.air||0))*(1-s.swim));gl.uniform1f(spot.u.wide,1);gl.uniform1f(spot.u.lie,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(flat);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);gl.disable(gl.BLEND);}},
  // On the desk, blended over what lies there: the dark under his paw (dark), and the page's drawing of it (card).
  onDesk({set},{dark=0,card=0,page}){if(!mesh)return;gl.bindVertexArray(flat);gl.enable(gl.DEPTH_TEST);
   if(dark>0){set(spot);gl.uniform3f(spot.u.foot,s.paw[0]-.02,DESK.h-.009,s.paw[2]);gl.uniform2f(spot.u.turn_,0,1);gl.uniform1f(spot.u.thin,dark);gl.uniform1f(spot.u.wide,.24);gl.uniform1f(spot.u.lie,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
   if(card>0){set(sheet);gl.uniform1i(sheet.u.pawT,15);gl.uniform1f(sheet.u.card,card);// The shadow stays under his arm; the drawing goes over everything.
    for(const [w,h,uv,up] of [[1.18,1.24,[118/260,0,142/260,1],.002],[1,1,[0,0,118/260,88/112],0]]){if(!up)gl.disable(gl.DEPTH_TEST);gl.uniform1f(sheet.u.wide,up);gl.uniform4f(sheet.u.page,page.x,page.z,page.w*w,page.h*h);gl.uniform4f(sheet.u.uv4,...uv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}gl.enable(gl.DEPTH_TEST);}}
 };}
