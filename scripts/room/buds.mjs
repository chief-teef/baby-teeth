// The four kinds of bud on Darren's table, each modelled once, its stem end at the bottom, +y up, in metres. stash.mjs sets them down; the page (stash.js, load) makes the copies.
// All earthy greens, dark and bright, with hints of orange and purple. 0 fat, frosty, rust-orange hairs all over; 1 chunky, dark olive, some pods dull purple, golden hairs; 2 tall and pointed, forest green, leaves dark purple at
// the tip; 3 clusters, bright green under white frost, orange hairs. Then two small nuggets for the heap and the jar, in kind 0's colors: the page gives each copy its own (c in stash.mjs).
// The author's photos show the kinds only: they are not theirs, nothing of them is used. A bud's points: {p,n,col,uv,ink,wear}; col: budCol in stash.js; uv: across, base to tip; wear: chance.
import {hypot,min,max,abs,sin,cos,PI,mix,add,sub,dot,cross,unit,A,noise,step,clamp} from './sculpt.mjs';
import {budCol} from '../../shared/book/room/stash.js';
const GOLD=2.39996,CALYX=0,HAIR=1,LEAF=2;
const out=(d,n)=>unit(add(n,d,-dot(n,d)));
// Sheets of triangles for three finenesses; hairs apart, since they get no ink line.
const fresh=()=>({pts:[],lists:[[],[],[]],hairs:[[],[],[]]});
// A tube along a line, closed to a point at its end: line, half its width at every ring, how flat, which way its flat side looks.
function tube(B,kind,line,wide,flat,face,n,{role,ink,wear,to,round=0}){const b=B.pts.length,m=line.length-1,at=(j,k)=>b+j*n+(k%n);
 for(let j=0;j<=m;j++){const d=unit(sub(line[min(m,j+1)],line[max(0,j-1)])),f=out(d,face),s=cross(f,d);if(j===m){B.pts.push({p:line[m],n:unit(add(d,face,round)),col:budCol(kind,role),uv:[.5,1],ink:ink*.5,wear});break;}
  for(let k=0;k<n;k++){const g=(k+.5)/n*PI*2,c=cos(g),q=sin(g),w=wide[j];B.pts.push({p:add(add(line[j],s,c*w),f,q*w*flat),n:unit(add(unit(add(add([0,0,0],s,c*flat),f,q)),face,round)),col:budCol(kind,role),uv:[.5+c*.5,j/m],ink,wear});}}
 const tris=use=>{const o=[];for(let i=0;i<use.length-1;i++){const j=use[i],q=use[i+1];for(let k=0;k<n;k++){if(q===m)o.push([at(j,k),at(j,k+1),at(m,0)]);else o.push([at(j,k),at(j,k+1),at(q,k)],[at(j,k+1),at(q,k+1),at(q,k)]);}}return o;};
 const all=Array.from({length:m+1},(_,i)=>i),L=role===HAIR?B.hairs:B.lists;to.forEach((use,i)=>use&&L[i].push(...tris(use==='all'?all:use)));}
// A pod: fat below, pointed above, its tip bent back in towards the bud's own tip.
const pod=(B,kind,c,d,nor,l,w,o={})=>{const up=o.up||[0,1,0],bend=o.bend??.15,line=[0,.42,1].map(t=>add(add(add(c,d,l*t),up,l*bend*t*t),nor,l*.16*sin(t*PI)));tube(B,kind,line,[w*.92,w],.85,nor,4,{role:CALYX,round:.75,ink:o.thin!==undefined?.10:.22,wear:A(0,1),to:['all',o.thin?null:[0,2],o.skip?null:[0,2]]});};
const hair=(B,kind,c,d,l,r,skip)=>{let q=unit(d),p=c;const line=[p],turn=unit([A(-1,1),A(-1,1),A(-1,1)]),curl=A(.35,.95);for(let i=0;i<5;i++){p=add(p,q,l/5);line.push(p);q=unit(add(add(q,cross(turn,q),curl),[0,1,0],.05));}tube(B,kind,line,[1,1,1,.9,.75].map(x=>x*r),1,turn,3,{role:HAIR,ink:0,wear:A(0,1),to:['all',skip?null:[0,2,5],null]});};
const leaf=(B,kind,c,d,nor,l,w,{saw=0,bend=-.2}={})=>{const m=saw?8:4,line=[],wide=[];for(let i=0;i<=m;i++){const t=i/m;line.push(add(add(c,d,l*t),nor,l*bend*t*t));if(i<m)wide.push(w*sin(PI*min(1,.16+t*.86)**.8)*(saw&&i%2?1-saw:1)+.0002);}tube(B,kind,line,wide,.16,nor,4,{role:LEAF,ink:.55,wear:A(0,1),to:['all',saw?[0,2,4,6,8]:[0,2,4],[0,saw?4:2,m]]});};
// The lump the pods grow out of, dark: seen only between them.
const core=(B,kind,R,l,{n=8,m=5,at=[0,0,0]}={})=>{const b=B.pts.length;for(let j=0;j<=m;j++)for(let k=0;k<n;k++){const t=j/m,g=k/n*PI*2,r=R(t)*.90*sin(PI*min(1,max(0,t*.93+.055)))**.42;B.pts.push({p:add([sin(g)*r,l*(t*.95+.015),cos(g)*r],at),n:unit([sin(g),(t-.45)*1.5,cos(g)]),col:budCol(kind,CALYX),uv:[.5,.05],ink:.45,wear:.3});}
 const o=[],P=(j,k)=>b+j*n+(k%n);for(let j=0;j<m;j++)for(let k=0;k<n;k++)o.push([P(j,k),P(j,k+1),P(j+1,k)],[P(j,k+1),P(j+1,k+1),P(j+1,k)]);for(let k=1;k<n-1;k++)o.push([b,b+k+1,b+k],[P(m,0),P(m,k),P(m,k+1)]);for(const L of B.lists)L.push(...o);};
const stem=(B,kind,l,r)=>tube(B,kind,[[0,.002,0],[.0004,-l*.5,0],[.001,-l,.0004]],[r*1.3,r],1,[1,0,0],5,{role:LEAF,ink:.5,wear:.5,to:['all','all',null]});
// Small stubby pods, close over one another and every which way, in lumps: R(t) how thick, lean(t) how far they lie along the bud. Hairs come out in tufts between them and lie over them.
const about=(g,t,R,l)=>{const o=[sin(g),0,cos(g)],r=R(t);return {o,c:[o[0]*r,l*t*.95,o[2]*r],side:[cos(g),0,-sin(g)]};};
function spiral(B,kind,{l,R,n,size,fat=.5,lean,lumps=.20,tufts=0,per=3,hl=.010,hr=.0005,leaves=0,ll=.012,lw=.003,lb,thin}){core(B,kind,R,l,thin?{n:6,m:3}:{});const seed=A(0,99),lump=(o,t)=>1+lumps*noise(o[0]*2.3+seed,t*l*150,o[2]*2.3);
 for(let i=0;i<n;i++){const t=min(.985,max(.015,(i+.5)/n+A(-.04,.04))),g=i*GOLD+A(-.4,.4),q=about(g,t,R,l),h=lump(q.o,t),c=add([0,q.c[1],0],[q.c[0],0,q.c[2]],h*A(.84,.98)),k=min(.96,max(.05,lean(t)+A(-.3,.3))),d=unit(add(add(q.o.map(x=>x*(1-k)),[0,1,0],k),q.side,A(-.6,.6))),s=size*A(.70,1.25)*(1.08-.2*t);pod(B,kind,c,d,out(d,add(q.o,[0,1,0],.2)),s,s*fat*A(.85,1.2),{skip:i%3,thin:thin?i%4===3:undefined,bend:A(-.1,.3)});}
 for(let i=0;i<tufts;i++){const t=min(1,(i+A(.2,.8))/tufts),{o,c,side}=about(i*GOLD*1.7+A(0,1),t,x=>R(x)*1.04+size*.28,l);for(let q=0;q<per;q++)hair(B,kind,add(c,side,A(-.002,.002)),unit(add(add(o.map(x=>x*A(.1,.6)),[0,1,0],A(-.8,.9)),side,A(-1.2,1.2))),hl*A(.6,1.3),hr*A(.85,1.2),thin?q:q%2);}
 for(let i=0;i<leaves;i++){const t=mix(.03,.88,(i+.3)/leaves),{o,c}=about(i*GOLD+.9,t,x=>R(x)*.9,l),d=unit(add(o,[0,1,0],A(.5,1.5)));leaf(B,kind,c,d,out(d,[0,1,0]),ll*(1.15-.4*t)*A(.75,1.25),lw,{bend:lb??A(-.3,.3)});}}
const nugget=(l,r,n)=>{const B=fresh();spiral(B,0,{l,R:t=>r*(.72+.45*sin(PI*min(1,.12+t*.8))),n,size:.0062,fat:.58,lean:t=>.2+.6*t,lumps:.42,tufts:4,per:2,hl:.0095,hr:.0008,thin:true});return B;};
export function makeBuds(){const all=[],one=(kind,o,st)=>{const B=fresh();spiral(B,kind,o);stem(B,kind,...st);all.push(B);};
 one(0,{l:.046,R:t=>.0165*(.66+.52*sin(PI*min(1,.16+t*.72)))*(t>.9?.85:1),n:104,size:.0080,lean:t=>.25+.55*t,tufts:26,per:3,hl:.0110,hr:.00074,leaves:5,ll:.010,lw:.0028},[.005,.0017]);
 one(1,{l:.040,R:t=>.0190*(1-.40*t)*(.86+.18*sin(t*15+1)),n:96,size:.0082,lean:t=>.15+.6*t,lumps:.36,tufts:16,per:3,hl:.0105,hr:.00064,leaves:9,ll:.0115,lw:.0020,lb:.35},[.007,.0021]);
 one(2,{l:.070,R:t=>mix(.0190,.0045,t**.95)*(1+.13*sin(t*21)),n:122,size:.0080,fat:.44,lean:t=>.30+.5*t,lumps:.28,tufts:16,per:2,hl:.0090,hr:.00050,leaves:18,ll:.0135,lw:.0030,lb:-.05},[.006,.0022]);
 {const B=fresh();core(B,3,t=>.0150*(1-.3*t),.028);const K=[[0,.024,0,1.2],[.0140,.015,.004,1],[-.0125,.016,.007,1.08],[.003,.013,-.0150,1],[.002,.010,.0160,.95],[-.0125,.007,-.009,.85]];
  for(const [x,y,z,s] of K){core(B,3,t=>.0070*s*(1-.45*t),.0125*s,{n:6,m:3,at:[x,y-.004,z]});const ax=unit([x*.8,.014+y*.35,z*.8]),u=unit(cross(abs(ax[1])>.95?[1,0,0]:[0,1,0],ax)),v=cross(ax,u),c0=[x,y,z];for(let i=0;i<19;i++){const t=i/18,g=i*GOLD+x*300+A(-.4,.4),o=add(u.map(q=>q*cos(g)),v,sin(g)),k=mix(.15,.92,t)+A(-.15,.05),d=unit(add(o.map(q=>q*(1-k)),ax,k)),c=add(add(c0,o,.0066*s*(1-t*t)),ax,(-.005+.0125*t)*s);pod(B,3,c,d,out(d,add(o,ax,.15)),.0074*s*A(.75,1.2),.0034*s,{up:ax,skip:i%3});}
   for(let i=0;i<8;i++){const g=i*2.1+z*200,o=add(u.map(q=>q*cos(g)),v,sin(g));hair(B,3,add(add(c0,o,.0055*s),ax,.0080*s),unit(add(ax,o,A(.6,2))),.0105*A(.7,1.3),.00052,i%2);}}
  for(const [g,l,w] of [[.6,.026,.0060],[2.9,.018,.0042]]){const o=[sin(g),0,cos(g)],d=unit([o[0],.10,o[2]]);leaf(B,3,[o[0]*.009,.004,o[2]*.009],d,out(d,[0,1,0]),l,w,{saw:.34,bend:-.10});}stem(B,3,.004,.0018);all.push(B);}
 all.push(nugget(.0225,.0076,30),nugget(.0180,.0084,26));return all;}
