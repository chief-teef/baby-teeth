import {TURN_MS,RETURN_MS} from './timing.js';
// A leaf is cut into upright bands that are hinged edge to edge, so the paper bows as it is pulled, trails behind the
// hand and flops over the spine. The page itself stays real HTML; bands hold inert copies only while a leaf is moving.
const W=924,H=1200,BANDS=14,BAND=W/BANDS,TAU=Math.PI;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
export function createPageTurn(root,pages,{onFlip=()=>{},onState=()=>{}}={}){
 let index=0,turn=null,frame=0,disposed=false,state='read';const spread=i=>Math.floor(i/2);
 pages.forEach((page,i)=>page.classList.add(i%2?'--right':'--left'));
 function show(left=index,right=index){pages.forEach((page,i)=>{const on=i===spread(left)*2||i===spread(right)*2+1;page.style.display=on?'block':'none';page.style.zIndex='1';});}
 function setState(value){if(state!==value){state=value;onState(value);}}
 // Faces show the real page; 'blank' leaves are the loose sheets that riffle by on a long jump.
 function makeLeaf(front,back,blank=false){
  const leaf=document.createElement('div');leaf.className='turn-leaf';leaf.inert=true;leaf.ariaHidden='true';const bands=[];
  for(let i=0;i<BANDS;i++){const band=document.createElement('div');band.className='turn-band';band.style.width=BAND+'px';
   for(const side of ['front','back']){const face=document.createElement('div');face.className='turn-face '+side;const source=side==='front'?front:back;
    if(source&&!blank){const copy=source.cloneNode(true);copy.removeAttribute('id');copy.classList.add('turn-copy');copy.style.cssText='display:block;z-index:auto';copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));copy.style.left=-(side==='front'?i:BANDS-1-i)*BAND+'px';face.append(copy);}else face.classList.add('blank');
    const shade=document.createElement('i');shade.className='turn-shade';face.append(shade);band.append(face);band[side]=shade;}
   leaf.append(band);bands.push(band);}
  root.append(leaf);return {leaf,bands};
 }
 function begin(target,direction,kind){
  const from=spread(index),to=spread(target),front=direction>0?pages[from*2+1]:pages[to*2+1],back=direction>0?pages[to*2]:pages[from*2];
  // Under the moving leaf: the page it uncovers and the page it will land on.
  if(direction>0)show(index,target);else show(target,index);
  const cast=document.createElement('div');cast.className='turn-cast';root.append(cast);
  const extra=kind==='turn'?Math.min(3,Math.abs(to-from)-1):0,leaves=[makeLeaf(front,back)];for(let i=0;i<extra;i++)leaves.push(makeLeaf(null,null,true));
  turn={target,direction,kind,leaves,cast,tip:direction>0?0:TAU,root:direction>0?0:TAU,vt:0,vr:0,lean:0,aim:null,start:performance.now(),ms:TURN_MS};
 }
 // Angles run from 0 (lying right) to PI (lying left). The free edge has angle tip, the hinge has angle base.
 function pose({leaf,bands},base,tip,lean,lift=0){
  let x=W,z=lift,far=0;const bend=tip-base;
  bands.forEach((band,i)=>{const u=(i+.5)/BANDS,a=clamp(base+bend*u**1.25,-.12,TAU+.12),light=Math.cos(a-.55),front=a<TAU/2;
   band.style.transform=`translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a).toFixed(4)}rad)`;
   // Six flat tones, like the rest of the art; no airbrushed gradients on the paper.
   const curve=Math.abs(Math.sin(a)),dark=Math.round(clamp((front?1-light:1+light)*.5*curve+Math.abs(bend)*.05*u)*6)/6;band.front.style.opacity=dark*.5;band.back.style.opacity=dark*.42;
   x+=Math.cos(a)*BAND;z+=Math.sin(a)*BAND;if(i===BANDS-1)far=x;});
  leaf.style.transform=lean?`rotateZ(${lean.toFixed(4)}rad)`:'';return {far,height:z};
 }
 function draw(now=performance.now()){
  const t=turn;if(!t)return;let first;
  if(t.kind==='turn'){t.leaves.forEach((leaf,i)=>{const at=clamp((now-t.start-i*t.ms*.13)/(t.ms*(1-.13*(t.leaves.length-1)))),lead=ease(clamp(at*1.16)),lag=ease(clamp(at*1.16-.16)),dir=v=>t.direction>0?v*TAU:TAU-v*TAU,p=pose(leaf,dir(lag),dir(lead),t.direction*Math.sin(at*TAU)*.012,i*-1.5);if(!i)first=p;});}
  else first=pose(t.leaves[0],t.root,t.tip,t.lean);
  const left=Math.min(first.far,W),width=Math.abs(first.far-W),up=clamp(first.height/W);t.cast.style.transform=`translateX(${left+up*70}px) scaleX(${Math.max(.02,(width+up*60)/W)})`;t.cast.style.opacity=.5-.28*up;
 }
 function finish(done){const t=turn;turn=null;t.leaves.forEach(({leaf})=>leaf.remove());t.cast.remove();if(done)index=t.target;show();if(done)onFlip(index);setState('read');}
 function tick(now){
  frame=0;const t=turn;if(disposed||!t||document.hidden)return;const dt=Math.min(.032,(now-(t.last||now-16))/1000);t.last=now;
  if(t.kind==='turn'){draw(now);if(now-t.start>=t.ms){finish(true);return;}}
  else{
   // The held edge answers at once; the hinge follows on a softer spring, which is what bends the sheet.
   const goal=t.aim??(t.direction>0?0:TAU),free=t.kind==='release',k=free?t.stiff:t.kind==='peek'?150:900,c=2*Math.sqrt(k)*(free?.86:1);
   for(let n=0;n<4;n++){const h=dt/4;t.vt+=((goal-t.tip)*k-t.vt*c)*h;t.tip+=t.vt*h;const soft=free?k*.62:t.kind==='peek'?0:95,home=t.kind==='peek'?(t.direction>0?0:TAU):t.tip;t.vr+=((home-t.root)*(soft||150)-t.vr*2*Math.sqrt(soft||150)*.95)*h;t.root+=t.vr*h;}
   t.lean+=((free||t.kind==='peek'?0:t.tilt||0)-t.lean)*Math.min(1,dt*14);draw(now);
   if(free&&(Math.abs(goal-t.tip)<.02&&Math.abs(goal-t.root)<.02&&Math.abs(t.vt)<.5||now-t.start>t.ms*2.2)){finish(t.commit);return;}
   if(t.kind==='peek'&&t.leaving&&Math.abs(goal-t.tip)<.012){finish(false);return;}
   if(t.kind==='peek'&&!t.leaving&&Math.abs(goal-t.tip)<.002&&Math.abs(t.vt)<.01)return;
  }
  wake();
 }
 function wake(){if(!disposed&&!frame&&turn)frame=requestAnimationFrame(tick);}
 function drop(){if(turn)finish(false);}
 show();
 return {
  get active(){return !!turn&&turn.kind!=='peek';},get index(){return index;},get leaves(){return turn?.leaves.length??0;},
  turnTo(next){drop();index=clamp(next,0,pages.length-1);show();},
  turn(next,ms=TURN_MS){drop();next=clamp(next,0,pages.length-1);if(spread(next)===spread(index)){index=next;show();queueMicrotask(()=>onState('read'));return;}begin(next,next>index?1:-1,'turn');turn.ms=ms;state='flipping';draw();wake();},
  // A finger holds the paper at `grip` (0 hinge, 1 free edge); that spot stays under the finger.
  grab(direction,grip=1){const peek=turn?.kind==='peek'&&turn.direction===direction?turn:null;if(!peek){drop();const next=clamp((spread(index)+direction)*2+(direction>0?0:1),0,pages.length-1);if(spread(next)===spread(index))return false;begin(next,direction,'drag');}turn.kind='drag';turn.leaving=false;turn.grip=clamp(grip,.35,1);turn.aim=turn.tip;state='user_fold';wake();return true;},
  fold({x,y}){if(!turn||turn.kind!=='drag')return;const reach=clamp((x-W)/(W*turn.grip),-1,1);turn.aim=Math.acos(reach);turn.tilt=clamp((y-H/2)/H,-.5,.5)*.05*Math.sin(turn.aim)*(turn.direction>0?-1:1);wake();},
  get progress(){return turn?(turn.direction>0?turn.tip:TAU-turn.tip)/TAU:0;},
  release(commit,speed=0){const t=turn;if(!t||t.kind!=='drag')return;t.kind='release';t.commit=commit;t.aim=(t.direction>0)===commit?TAU:0;t.start=performance.now();t.ms=commit?TURN_MS:RETURN_MS;t.stiff=commit?95+Math.min(140,Math.abs(speed)*70):260;t.vt+=(t.aim?1:-1)*Math.min(9,Math.abs(speed)*3);wake();},
  peek(direction){if(turn&&turn.kind!=='peek')return;if(!direction){if(turn){turn.leaving=true;turn.aim=turn.direction>0?0:TAU;wake();}return;}if(turn&&turn.direction===direction){turn.leaving=false;turn.aim=direction>0?.3:TAU-.3;wake();return;}drop();const next=(spread(index)+direction)*2+(direction>0?0:1);if(next<0||next>=pages.length)return;begin(next,direction,'peek');turn.aim=direction>0?.3:TAU-.3;draw();wake();},
  settle(){if(turn)finish(turn.kind==='turn'||turn.kind==='release'&&turn.commit);},
  dispose(){disposed=true;cancelAnimationFrame(frame);if(turn){turn.leaves.forEach(({leaf})=>leaf.remove());turn.cast.remove();turn=null;}}
 };
}
