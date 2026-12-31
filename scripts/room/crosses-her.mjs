// The bunny woman of the crosses room and her tulip chair, after the author's picture: a white fur bunny head, black hair, a strait jacket dress whose sleeves hug her and buckle behind, bare legs, pink platform shoes.
// node scripts/room/crosses-her.mjs [quick] writes shared/book/room/cross-her.bin, read by cross-her.js. Metres; she faces +z, her left is +x, the ground is y 0. The parts, in order: see KINDS in cross-her.js.
import {V,part,solid,sweep,curve,wire,stack,cone,egg,ball,smin,smax,noise,slimmer,packed,grad,add,sub,cross,unit,clamp,mix,step,A,abs,min,max,hypot,sin,cos,PI,atan2} from './sculpt.mjs';
const quick=process.argv.includes('quick'),H=quick?1.5:1,bones=()=>[[0,1]],kin={kind:0,bones};
// How open each point is.
const shade=(was,f,more)=>{for(let i=was;i<V.length;i++){const v=V[i],at=s=>f(add(v.p,v.n,s))/s;v.ao=clamp(.06+.28*clamp(at(.018))+.33*clamp(at(.06))+.36*clamp(at(.14)));v.a=0;v.b2=0;if(more)more(v);}};
const mirror=(f,p)=>min(f(p),f([-p[0],p[1],p[2]]));
// ---- Her body in the jacket.
const TORSO=stack([[.47,.150,.115,-.05],[.53,.172,.135,-.05],[.60,.165,.128,-.06],[.69,.138,.105,-.07],[.78,.146,.110,-.075],[.88,.162,.112,-.075],[.955,.145,.094,-.08],[1.005,.072,.062,-.075],[1.05,.054,.054,-.068],[1.10,.052,.052,-.06]]);
const chain=(pts,rs)=>p=>{let d=1e9;for(let i=1;i<pts.length;i++)d=smin(d,cone(p,pts[i-1],pts[i],rs[i-1],rs[i]),.018);return d;};
// Her right sleeve lies low across her lap and ends under the other elbow; her left one goes up over it and round her right arm.
const UPR=[[-.158,.950,-.075],[-.205,.82,-.045],[-.212,.700,.005]],UPL=[[.158,.950,-.075],[.208,.84,-.040],[.215,.745,.010]];
const LOWR=curve([[-.212,.700,.005],[-.165,.668,.085],[-.05,.662,.128],[.08,.660,.122],[.172,.655,.075]],14),LOWL=curve([[.215,.745,.010],[.165,.745,.095],[.04,.785,.128],[-.09,.836,.100],[-.190,.872,.030],[-.244,.890,-.045]],16);
const upR=chain(UPR,[.066,.062,.060]),upL=chain(UPL,[.066,.062,.060]),r_=(n,a,b)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n)),lowR=chain(LOWR,r_(14,.058,.043)),lowL=chain(LOWL,r_(16,.058,.040));
const ridge=(x,y,z)=>{const n=1-abs(noise(x,y,z));return n*n*n;};
// Folds: across each sleeve, deepest at the elbows.
const folds=(p,line,seed)=>{let best=9,t=0;for(let i=1;i<line.length;i++){const d=cone(p,line[i-1],line[i],0,0);if(d<best){best=d;const e=sub(line[i],line[i-1]),q=sub(p,line[i-1]);t=i-1+clamp((q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/(e[0]**2+e[1]**2+e[2]**2));}}
 const u=t/(line.length-1);return (.0105*ridge(u*8+seed+p[1]*7,p[0]*5+seed,p[2]*9)+.006*ridge(u*17+p[1]*13,seed,p[0]*7))*(.45+.8*Math.exp(-u*5)+.3*Math.exp(-(1-u)*6));};
const skirt=p=>{const one=q=>cone(q,[.080,.552,-.05],[.066,.568,.24],.096,.086);return smin(one(p),one([-p[0],p[1],p[2]]),.20);},hem=p=>p[2]-.135-.42*(p[1]-.55);
const cloth=p=>{let body=smin(TORSO(p),smax(skirt(p),hem(p),.012),.07);body=smax(body,p[1]-1.052,.01);
 // Pulled tight round her waist, and creased where she bends.
 if(p[1]>.46&&p[1]<1.02)body-=.006*ridge(p[0]*7+3,p[1]*17+p[0]*6,p[2]*7)*step(1.0,.9,p[1])+.007*ridge(p[0]*5,p[1]*26,2)*Math.exp(-((p[1]-.635)**2)/.002);
 const R=smin(upR(p),lowR(p)-folds(p,LOWR,1.3),.03)-.006*ridge(p[1]*16+p[0]*5,p[2]*8,4)*step(.93,.8,p[1]),L=smin(upL(p),lowL(p)-folds(p,LOWL,7.7),.03)-.006*ridge(p[1]*15-p[0]*6,p[2]*8,9)*step(.93,.82,p[1]);
 return smin(min(smin(body,upR(p),.05),smin(body,upL(p),.05)),min(R,L),.010);};
// Everything she is, to lay things on and to shade by.
// Her foot stands on its toes: ankle, heel, instep, ball and toes, on the bed of the shoe (BED: how high that is).
const BED=z=>mix(.195,.085,step(.515,.655,z));
const FOOT=p=>{let d=smin(ball(p,[.052,.268,.546],.028),ball(p,[.052,.222,.528],.027),.03);d=smin(d,cone(p,[.052,.262,.553],[.053,.112,.655],.026,.024),.02);d=smin(d,cone(p,[.052,.222,.528],[.054,.107,.645],.025,.020),.02);d=smin(d,egg(p,[.054,.107,.655],[.034,.022,.034]),.015);return smin(d,egg(p,[.053,.101,.688],[.030,.016,.032]),.015);};
const LEG=q=>{const p=[abs(q[0]),q[1],q[2]];let d=smin(cone(p,[.080,.548,0],[.061,.569,.40],.078,.059),ball(p,[.0585,.570,.418],.0565),.03);d=smin(d,smin(cone(p,[.0575,.545,.434],[.056,.43,.466],.050,.053),cone(p,[.056,.43,.466],[.052,.275,.542],.053,.0285),.02),.03);return p[1]<.36?smin(d,FOOT(p),.02):d;};
const HEADC=[0,1.205,-.040],EARS=[[[-.066,1.300,-.050],[-.158,1.445,-.060],[-.236,1.548,-.045]],[[.058,1.305,-.050],[.092,1.455,-.066],[.118,1.605,-.050]]];
// An ear: flat, hollow in front, widest in its middle. Gives how far off, how far along it, and how far across.
const ear=(p,[a,b,c])=>{let best=[9,0,0];const n=8,at=t=>[0,1,2].map(i=>(1-t)*(1-t)*a[i]+2*t*(1-t)*b[i]+t*t*c[i]);for(let i=0;i<n;i++){const u=at(i/n),v=at((i+1)/n),e=sub(v,u),q=sub(p,u),t=clamp((q[0]*e[0]+q[1]*e[1])/(e[0]**2+e[1]**2)),m=add(u,e,t),l=hypot(e[0],e[1]),x=((p[0]-m[0])*e[1]-(p[1]-m[1])*e[0])/l,y=((p[0]-m[0])*e[0]+(p[1]-m[1])*e[1])/l,z=p[2]-m[2],s=(i+t)/n,w=.046*Math.sqrt(clamp(1.02-((s-.42)/.60)**2,.02,1)),k=x/w,back=-.020*(1-k*k),d=max(hypot(max(0,abs(x)-w),y),0),thick=.011*Math.sqrt(max(.12,1-k*k*.8));
  const D=hypot(d,max(0,abs(z-back)-thick))+min(0,max(abs(x)-w,abs(z-back)-thick));if(D<best[0])best=[D,s,k,z-back];}return best;};
const skull=q=>{const p=sub(q,HEADC),m=[abs(p[0]),p[1],p[2]];let d=egg(p,[0,.020,-.012],[.112,.108,.112]);d=smin(d,egg(m,[.058,-.048,.020],[.066,.066,.074]),.05);d=smin(d,egg(p,[0,-.038,.052],[.050,.046,.048]),.045);return smin(d,egg(m,[.056,.030,.068],[.030,.026,.028]),.03);};
const head=p=>{let d=skull(p);if(p[1]>1.24)for(const e of EARS)d=smin(d,ear(p,e)[0],.030);return d;};
// ---- The chair: one shell with arms, a thin stem, a wide round foot.
const CZ=-.03,WALL=stack([[.49,.268,.255,0],[.56,.283,.264,0],[.64,.305,.270,-.004],[.71,.330,.276,-.012],[.80,.335,.285,-.030],[.92,.33,.29,-.05]],0,CZ),bowl=p=>p[1]<.5?egg(p,[0,.5,CZ],[.268,.105,.255]):WALL(p);
const rimAt=p=>{const g=abs(atan2(p[0],p[2]-CZ));return mix(mix(.492,.675,step(.50,1.22,g)),.775,step(1.75,2.75,g));};
const shell=p=>smax(abs(bowl(p)+.004)-.0085,(p[1]-rimAt(p))*.82,.012),stem=stack([[0,.232,.232],[.014,.234,.234],[.030,.205,.205],[.052,.135,.135],[.085,.066,.066],[.14,.037,.037],[.24,.029,.029],[.33,.035,.035],[.385,.070,.070],[.415,.125,.125]],0,CZ),chair=p=>p[1]>.43?shell(p):smin(p[1]>.36?shell(p):9,stem(p),.03),cushion=p=>egg(p,[0,.452,CZ+.01],[.232,.040,.226]);
// ---- Her shoes, made around her foot: a high platform, a long thin heel, and an upper that is the foot itself a little thicker, cut low at the sides, high at the heel and closed over the toes.
const box=(x,z,cx,cz,hx,hz,r)=>{const a=abs(x-cx)-hx+r,b=abs(z-cz)-hz+r;return hypot(max(a,0),max(b,0))+min(max(a,b),0)-r;};
// Below zero where the upper covers the foot.
const cut=p=>(p[1]-BED(p[2])-.030-.045*step(.545,.505,p[2])-.2*step(.652,.670,p[2]+20*(p[0]-.053)**2))*.7;
const shoe=q=>{const p=[abs(q[0]),q[1],q[2]],[x,y,z]=p,bed=BED(z),top=(y-bed-.003)*.65,front=box(x,z,.053,.673,.0405,.056,.040),shank=box(x,z,.052,.573,.0225,.072,.0215);
 const sole=smin(smax(front,max(top,-y),.006),smax(shank,max(top,(bed-.014-y)*.65),.005),.012),heel=max(min(cone(p,[.052,.182,.523],[.052,.075,.508],.0225,.0110),cone(p,[.052,.075,.508],[.052,-.02,.504],.0110,.0130)),max(top,-y));
 return smin(smin(sole,heel,.014),smax(FOOT(p)-.0055,cut(p),.003),.004);};
const all=p=>{let d=min(cloth(p),chair(p));d=min(d,LEG(p),cushion(p));if(p[1]<.32&&p[2]>.42)d=min(d,shoe(p));if(p[1]>.98)d=min(d,head(p)-.012);return d;};
const mesh=(name,f,box,h,more)=>{const was=V.length,go=Date.now();solid(f,box,h*H,kin);shade(was,all,more);console.log(name,V.length-was,'points',Date.now()-go,'ms');};
// On the jacket: the nearest point of it, held off by some.
const onto=(p,off)=>{for(let k=0;k<6;k++)p=add(p,grad(cloth,p),-(cloth(p)-off)*.9);return p;};
const strap=(pts,n,w,t=.0030,off=.0026,back=0)=>{const was=V.length,line=curve(pts,n).map(p=>onto(p,off));sweep(line.map(p=>({p,out:grad(cloth,p,.012),w:w/2,t})),10,{...kin,shape:g=>1/max(abs(cos(g)),abs(sin(g)))**.75});for(let i=was;i<V.length;i++){const v=V[i];v.a=1;v.b2=(i-was)%11/10;v.ao=clamp(.45+3*max(0,all(add(v.p,v.n,.05))/.05-.5))*(1-back);}return line;};
// A buckle: a square ring lying on a strap, with its tongue. along: which way the strap runs.
const buckle=(at,along,w)=>{const was=V.length,p=onto(at,.0075),out=grad(cloth,p,.012),side=unit(cross(out,along)),dir=unit(cross(side,out)),q=(x,y)=>add(add(p,dir,x),side,y),l=w*.42,h=w*.66,round=[];for(let i=0;i<=24;i++){const g=i/24*2*PI,c=cos(g),s=sin(g),k=1/max(abs(c),abs(s))**.8;round.push(q(l*c*k,h*s*k));}
 sweep(round.map(p=>({p,out,w:.0034,t:.0030})),7,kin);sweep([q(-l,0),q(0,0),q(l*1.15,0)].map(p=>({p,out,w:.0022,t:.0022})),6,kin);for(let i=was;i<V.length;i++)Object.assign(V[i],{a:2,b2:0,ao:.95});};
part('cloth',()=>{mesh('jacket',cloth,[[-.34,.42,-.24],[.34,1.09,.26]],.0072);
 // Down her back: the seam it closes with, and a buckled strap across it at each height. The sleeves' own straps meet lower down, in the biggest buckle.
 strap([[0,1.035,-.2],[0,.95,-.2],[0,.85,-.2],[0,.72,-.2],[0,.60,-.25]],22,.030,.0016,.0010,.25);
 for(const y of [.955,.885]){strap([[-.095,y+.004,-.2],[0,y,-.25],[.095,y+.004,-.2]],14,.024,.0032,.0040);buckle([.022,y,-.25],[1,0,0],.026);}
 strap([[-.246,.888,-.06],[-.235,.880,-.13],[-.15,.840,-.19],[0,.800,-.22],[.03,.795,-.22]],22,.034,.0034,.0046);strap([[.180,.655,.060],[.225,.672,-.01],[.200,.720,-.12],[.12,.772,-.18],[0,.800,-.22],[-.045,.805,-.22]],26,.034,.0034,.0042);buckle([0,.800,-.25],[1,-.12,0],.040);
 for(const y of [.705,.630]){strap([[-.12,y,-.2],[0,y-.004,-.25],[.12,y,-.2]],14,.024,.0032,.0040);buckle([.022,y,-.25],[1,0,0],.026);}
 // The closed ends of the sleeves: a stitched cuff where each becomes a strap, with a buckle you see from the front.
 strap([[-.205,.925,.03],[-.215,.880,.075],[-.200,.825,.07]],10,.022,.0030,.0030);buckle([-.212,.880,.08],[0,1,.1],.026);strap([[.150,.705,.10],[.150,.665,.135],[.150,.61,.11]],10,.022,.0030,.0030);buckle([.150,.662,.14],[0,1,0],.026);
 // The collar, with its buckle in front.
 const was=V.length,ring=[];for(let i=0;i<=30;i++){const g=i/30*2*PI;ring.push([sin(g)*.0665,1.040-.016*cos(g),-.066+cos(g)*.0665]);}sweep(ring.map(p=>({p,out:unit([p[0],.012,p[2]+.066]),w:.0165,t:.0050})),10,{...kin,shape:g=>1/max(abs(cos(g)),abs(sin(g)))**.7});for(let i=was;i<V.length;i++)Object.assign(V[i],{a:3,b2:(i-was)%11/10,ao:clamp(.35+.6*V[i].n[2]*.5+.35)});});
// Under the upper the skin is drawn in a little, so that it can never show through.
const bare=q=>LEG(q)+(q[1]<.32&&q[2]>.45?.005*step(-.004,-.012,cut([abs(q[0]),q[1],q[2]])):0);
part('skin',()=>mesh('legs',bare,[[-.17,.06,-.02],[.17,.67,.75]],.0062,v=>{if(cloth(v.p)<.02&&v.p[2]<.24)v.ao*=.55;}));
part('shoes',()=>{mesh('shoes',shoe,[[-.115,-.012,.45],[.115,.30,.76]],.0042);
 for(const s of [-1,1]){const was=V.length,ring=[];for(let i=0;i<=20;i++){const g=i/20*2*PI,way=[sin(g),-.30*cos(g),cos(g)],c=[.052,.279,.540];let r=.015;while(r<.06&&LEG(add(c,way,r))<.0015)r+=.0005;const [x,y,z]=add(c,way,r);ring.push([s*x,y,z]);}sweep(ring.map(p=>({p,out:unit([p[0]-s*.052,0,p[2]-.540]),w:.0062,t:.0030})),8,kin);for(let i=was;i<V.length;i++)Object.assign(V[i],{a:1,b2:0,ao:.9});}});
part('chair',()=>{mesh('shell',chair,[[-.37,-.006,-.36],[.37,.80,.27]],.0088);mesh('cushion',cushion,[[-.25,.40,-.27],[.25,.51,.23]],.011,v=>{v.a=1;});});
// ---- Her hair: long and silky, a little tangled. Locks from under the head, over her chest, under the sleeves and down into her lap, and as many down her back. a: how much a point follows her head; b2: across the lock.
const chest=p=>{let d=TORSO(p);d=smin(d,min(upR(p),upL(p)),.05);if(p[1]<.74)d=smin(d,smax(skirt(p),hem(p),.012),.05);return d;},lay=(p,off,hug)=>{for(let k=0;k<6;k++){const d=chest(p);if(d<off||hug)p=add(p,grad(chest,p),-(d-off)*.9);}return p;};
// Hair over the sleeves: at each height it lies on whatever is furthest out before her, and hangs down from there.
const over=(line,off)=>{let z=-1;const deep=line.map((p,i)=>{let o=.30;while(o>.02&&cloth([p[0],p[1],o])>off)o-=.004;const at=Math.max(p[1]>1.0?p[2]:o,z-.35*(i?line[i-1][1]-p[1]:0));return z=at;});for(let r=0;r<5;r++)for(let i=1;i<deep.length-1;i++)deep[i]=Math.max(deep[i],(deep[i-1]+deep[i+1])/2);return line.map((p,i)=>[p[0],p[1],deep[i]]);};
const LOCKS=[];part('hair',()=>{
 // side: 1 before her, -1 behind. wave: how far it swings; knot: how much of that is a small quick tangle halfway down.
 const lock=(side,x0,y0,z0,x1,y1,off,w,t,wave,knot=0,out_=false)=>{const ph=A(0,6),kn=A(.35,.8),b=side<0,Z=b?-.125:.055,pts=[[x0,y0,z0],[mix(x0,x1,.25)*1.08,mix(y0,.99,.6),b?min(z0,-.085)-.012:max(z0,.0)+.012],[mix(x0,x1,.55),mix(y0,y1,.42),Z],[mix(x0,x1,.8),mix(y0,y1,.7),Z],[x1,y1,Z]],n=30,raw=curve(pts,n).map((p,i)=>{const s=i/n,q=lay(p,off+.004,b&&p[1]<1.0),k=knot*Math.exp(-(((s-kn)/.10)**2));return [q[0]+wave*sin(ph+s*5.5)*s+k*sin(ph+s*46),q[1]+k*.5*cos(ph+s*46),q[2]+side*(off*.3*sin(ph+s*4)+k*.35)];});
  const line=out_?over(raw,off*.6+.004):raw,was=V.length,taper=s=>(.55+.45*step(0,.15,s))*(1-.90*step(.66,1,s));sweep(line.map((p,i)=>({p,out:unit([p[0]*1.8,.05,side]),w:w*taper(i/n),t:t*taper(i/n)})),6,kin);for(let i=was;i<V.length;i++){const v=V[i],s=(i-was)/7|0;Object.assign(v,{a:step(1.0,1.10,v.p[1]),b2:(i-was)%7/6,ao:clamp(.30+.5*(off/.022)+.3*v.n[2]*side)*(1-.5*step(1.03,1.10,v.p[1]))});if(!v.fine)v.fine=s;}LOCKS.push(was);};
 // Before her: a full layer beneath, the middle coming out from under the collar, then looser ones on top and at her neck's sides.
 for(let i=0;i<13;i++){const u=i/6-1;lock(1,u*.075,abs(u)>.55?1.09:1.022,.004-.05*u*u,u*.090+A(-.005,.005),.560+A(-.02,.03)+.03*abs(u),.006,.0128,.0040,.004);}
 for(let i=0;i<11;i++){const u=i/5-1+A(-.06,.06);lock(1,u*.088,abs(u)>.5?1.10:1.020,-.002-.05*u*u,u*.096,.56+A(-.03,.06),.014,.0080,.0052,.010);}
 for(const s of [-1,1])for(let i=0;i<6;i++){const u=i/5;lock(1,s*(.080+.030*u),1.115,-.005-.075*u,s*(.074+.040*u)+A(-.006,.006),.625+A(-.01,.06),.018+.004*u,.0095,.0048,.012,0,true);}
 for(let i=0;i<18;i++){const s=i%2?1:-1;lock(1,s*A(.07,.112),1.10,-.02,s*A(.060,.140),A(.62,.80),A(.014,.030),.0022,.0018,.026,i%3?0:.007,true);}
 // Down her back: one full fall from side to side (the author wanted no gap in the middle), with looser locks on top.
 for(let i=0;i<14;i++){const u=i/6.5-1,m=abs(u);lock(-1,u*.080,1.10,-.105+.055*u*u,u*.128+A(-.006,.006),.70+A(-.03,.04)+.05*(1-m),.008,.0135,.0040,.007);}
 for(let i=0;i<10;i++){const s=i%2?1:-1,u=(i>>1)/4;lock(-1,s*(.045+.055*u),1.105,-.100+.050*u,s*(.060+.075*u)+A(-.008,.008),.70+A(-.03,.08),.016,.0085,.0050,.013);}
 for(let i=0;i<9;i++){const u=i/4-1;lock(-1,u*.040,1.105,-.108,u*.062+A(-.006,.006),.69+A(-.03,.06),.017,.0105,.0048,.010,i%4===1?.005:0);}
 for(let i=0;i<16;i++){const s=i%2?1:-1;lock(-1,s*A(.02,.10),1.10,-.085,s*A(.02,.145),A(.70,.90),A(.014,.026),.0022,.0018,.028,i%3?0:.007);}});
// ---- Fur. a: how long it is here (1 is 4 cm), b2: 0 the head, else an ear, 1 to 2 her right one and 3 to 4 her left one from its root to its tip; inner: the bare hollow.
part('fur',()=>mesh('head',head,[[-.30,1.04,-.18],[.19,1.64,.13]],quick?.0085:.0074,v=>{const p=v.p;let long=.66+.60*step(1.24,1.10,p[1]);if(p[2]>.03)long*=mix(1,.50,step(.10,.03,hypot(p[0]*.8,p[1]-1.215)));const own=EARS.map(e=>ear(p,e)),k=own[0][0]<own[1][0]?0:1,[d,s,x,z]=own[k];if(p[1]>1.29&&d<.014){v.b2=(1+2*k+clamp(s))/4.001;long=mix(.62,.40,step(.0,.3,s));const inn=step(.80,.45,abs(x))*step(.10,.24,s)*step(.96,.82,s)*step(.2,.6,v.n[2]);v.inner=inn;long*=1-.85*inn;}v.a=long;v.ao=clamp(.35+.65*clamp(head(add(p,v.n,.06))/.06))*(1-.55*step(1.10,1.05,p[1]));}));
const pull=v=>v.p[1]>1.03&&v.inner!==undefined?[.02,0]:[.012,0],thin=(m,k)=>slimmer(m,v=>[k,0]);
const near=thin(.0014,.0060),far=quick?{ix:[...near.ix],parts:near.parts}:thin(.0060,.0150);
packed(new URL('../../shared/book/room/cross-her.bin',import.meta.url),[near,far],16000,v=>[v.ao*255,v.a*80,v.b2*255,(v.inner||0)*255]);
