// Everything that moves you once you are up: keys, the mouse, touch, walking and bumping into the desk.
import {DESK,CHAIR} from './shaders.js';
import {within,BOX,PIT} from './castle.js';
import {BUNNYAT} from './bunny.js';
import {SOLID} from './below.js';
import {GIRL,HAND} from './girl.js';
import {ROUND as OLDROUND,isDark} from './exit.js';
import {DENSET,isDen} from './car-wash-way.js';
import {isBounce} from './bounce.js';
import {TABLEBOX,ROUNDDJ} from './dj-rig.js';
import {FAIRY} from './fairy-parts.js';
import {TUBBOX} from './bath-way.js';
import {BEDBOX} from './bed-way.js';
import {CROSSROUND} from './cross-way.js';
import {STARROUND} from './star-way.js';
import {isMermaid,aside,wet} from './mermaid-way.js';
import {COUCHBOX} from './couch-rig.js';
import {ROUNDPLUSH} from './plush-rig.js';
import {TABLE,FEET,DARREN} from './darren-rig.js';
import {createHop} from './hop.js';
const ROUND=[...OLDROUND,...DENSET.ROUND];
// Metres and radians per second, how quickly each settles (per second), and radians per point of mouse or finger.
const WALK=2.5,RUN=4.8,LOW=1.2,TURN=1.9,START=25,STOP=35,MOUSE=.0024,FINGER=.005;
// Darren's table and his feet: its petals, its middle and he, each a round you slide along. Several times, for out of one you may come into the next.
const PETALS=[...TABLE.petals.map(([x,z])=>({x,z,a:TABLE.rx+FEET,b:TABLE.rz+FEET})),{x:TABLE.x,z:TABLE.z,a:TABLE.core[0]+FEET,b:TABLE.core[1]+FEET},{x:DARREN.x+.38,z:DARREN.z,a:.46,b:.5}],FLOWER=[1,2,3].flatMap(()=>PETALS),into=(x,z,m=1)=>PETALS.filter(o=>Math.hypot((x-o.x)/o.a,(z-o.z)/o.b)<m).length;
// seated(): are you at the desk; depth(): how deep the desk is; sitDown and hint are called from here. act(): does what the prompt on the screen says; false when there is none, and then Space jumps.
export function createControls({canvas,pad,signal,you,seated,depth,sitDown,act,hint,keep,flying}){
const keys=new Set(),on=(...k)=>k.some(c=>keys.has(c)),listen=(to,names,f)=>{for(const n of names.split(' '))to.addEventListener(n,f,{signal});};
// live: the room answers to you, so not while you are getting up or sitting down. ahead and side are your speed as you face, so it turns with you.
let live=false,ahead=0,side=0,spin=0,lookX=0,lookY=0,stepped=0,sway=0,grab=null,asking=false,freed=-1e9,usual=0,odd=null,shortcut=false;const leap=createHop(),low=new Set();
const locked=()=>document.pointerLockElement===canvas,letGo=()=>{grab=null;canvas.classList.remove('held');},unlock=()=>{if(locked())document.exitPointerLock();};
// Windows can lose the release of one Shift when both were held, so every event is asked whether Shift is really down.
const shift=e=>{if(!e.shiftKey){keys.delete('ShiftLeft');keys.delete('ShiftRight');}};
// Ducking: C and both Controls; low holds the ones that are down. No page can stop Control+W from closing the tab, and W walks: so while Control is down the browser is told to ask first.
const ctrl=new Set(),warn=e=>{e.preventDefault();e.returnValue='';};let warned=false;
function guard(){const on=!!ctrl.size;if(on!==warned){warned=on;window[on?'addEventListener':'removeEventListener']('beforeunload',warn);}}
const sink=c=>{if(!low.size)shortcut=false;low.add(c);leap.crouch(true);},rise=(c,tap=true)=>{if(low.delete(c)&&!low.size)leap.crouch(false,tap&&!shortcut);},
 // Control is not down after all: its release got lost, or it was only the Alt Gr key, which Windows reports as Control and Alt.
 noCtrl=()=>{for(const c of ctrl)rise(c,false);ctrl.clear();guard();},lose=()=>{keys.clear();low.clear();leap.lose();},away=()=>{lose();noCtrl();};signal.addEventListener('abort',noCtrl);
listen(window,'keydown',e=>{if(seated()||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 // A Mac sends no release for keys let go while Command is held.
 if(e.metaKey)lose();if(!e.ctrlKey||e.altKey||e.code==='AltRight')noCtrl();if(e.metaKey||e.altKey)return;shift(e);
 if(e.code.startsWith('Control')){if(!e.repeat){ctrl.add(e.code);guard();if(live)sink(e.code);}return;}
 // With Control down the keys of the room go on working, and don't save, search or bookmark the page. Everything else is the browser's, and then Control was no tap.
 if(e.ctrlKey){if(!/^(Key[WASDQEFV]|Space|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)){shortcut=true;return;}e.preventDefault();}
 if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;
  // The press that frees the mouse is the browser's own. Some browsers also pass it on, before or after; it must not sit you down too.
  if(locked())unlock();else if(performance.now()-freed>300)sitDown();freed=-1e9;}
 else if(/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)){keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();}
 else if(e.code==='KeyC'){if(live&&!e.repeat)sink('KeyC');}
 // One press does one thing: what the prompt says, or a jump. It never scrolls the page or presses a button that has the focus (Enter does).
 // The press that brought you into the bounce house is still down when you arrive, and doesn't count.
 else if(e.code==='Space'){e.preventDefault();if(e.repeat||!live)return;if(act())canvas.focus({preventScroll:true});else leap.space(true);}});
listen(window,'keyup',e=>{keys.delete(e.code);if(e.code==='Space'){leap.space(false);if(!seated()&&e.target.closest?.('button'))e.preventDefault();}
 rise(e.code);if(ctrl.delete(e.code))guard();if(!e.ctrlKey)noCtrl();if(e.key==='Meta')lose();shift(e);if(e.code==='Escape')freed=-1e9;});
listen(window,'blur',()=>{away();letGo();});listen(document,'visibilitychange',away);window.addEventListener('wheel',e=>{if(e.ctrlKey)shortcut=true;},{signal,passive:true});
listen(canvas,'contextmenu',e=>{if(locked())e.preventDefault();else lose();});
// A click hands the mouse to the room. Refused or not possible (browsers wait a second after Escape): holding the button and moving looks around instead.
async function capture(){if(asking||!canvas.requestPointerLock)return;asking=true;try{try{await canvas.requestPointerLock({unadjustedMovement:true});}catch(e){if(e.name!=='NotSupportedError')throw e;await canvas.requestPointerLock();}}catch{}finally{asking=false;}}
listen(document,'pointerlockchange',()=>{if(locked()){usual=0;odd=null;letGo();if(!live)unlock();}else{freed=performance.now();lose();}});
// Now and then Chrome on Windows reports one huge leap. A leap out of nowhere waits for the next report and counts only if that one goes on the same way.
function mouse(x,y){const far=Math.hypot(x,y);if(!far)return;
 if(odd){if(odd.x*x+odd.y*y>0&&far>odd.far/4){lookX+=odd.x*MOUSE;lookY-=odd.y*MOUSE;usual=odd.far;}odd=null;}
 if(far>250&&far>usual*6){odd={x,y,far};return;}
 usual=far;lookX+=x*MOUSE;lookY-=y*MOUSE;}
listen(canvas,'pointerdown',e=>{if(!live||grab||locked()||e.button)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('held');if(e.pointerType==='mouse')capture();});
listen(canvas,'pointermove',e=>{if(!live)return;shift(e);if(ctrl.size&&!e.ctrlKey)noCtrl();
 if(locked()){if(e.pointerType!=='mouse')return;
  // One event can hold several reports. They are used only when they add up to it, so nothing is lost or counted twice.
  const all=e.getCoalescedEvents?.()||[],sum=k=>all.reduce((n,p)=>n+p[k],0),whole=all.length&&Math.abs(sum('movementX')-e.movementX)<1&&Math.abs(sum('movementY')-e.movementY)<1;for(const p of whole?all:[e])mouse(p.movementX,p.movementY);return;}
 if(grab?.id!==e.pointerId)return;
 // The mouse turns your head the way it goes; a finger pulls the room along with it.
 const k=e.pointerType==='mouse'?MOUSE:-FINGER;lookX+=(e.clientX-grab.x)*k;lookY-=(e.clientY-grab.y)*k;grab.x=e.clientX;grab.y=e.clientY;});
listen(canvas,'pointerup pointercancel lostpointercapture',e=>{if(grab?.id===e.pointerId)letGo();});
for(const b of pad.querySelectorAll('[data-k]')){const k=b.dataset.k,press=on=>{if(k==='Jump'){if(live||!on)leap.space(on);}else if(k==='Duck'){if(!on)rise(k);else if(live)sink(k);}else if(on)keys.add(k);else keys.delete(k);};
 listen(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(true);});listen(b,'pointerup pointercancel lostpointercapture',()=>press(false));listen(b,'contextmenu',e=>e.preventDefault());
 // Enter on the button is a tap.
 if(k==='Jump'||k==='Duck')listen(b,'click',e=>{if(!e.detail){press(true);press(false);}});}
function release(){live=false;letGo();away();leap.stop();unlock();}
// From speed v towards the wanted one: the new speed and the way covered, the same however the time is cut into frames.
const ease=(v,want,rate,dt)=>{const k=Math.exp(-dt*rate);return [want+(v-want)*k,want*dt+(v-want)*(1-k)/rate];};
return {
 // Sitting down in the middle of a jump still lets you land.
 reset(){live=false;letGo();away();leap.clear();unlock();ahead=side=spin=lookX=lookY=sway=you.vx=you.vz=0;},
 release,
 // Stops you and lets go of the keys, but keeps the mouse: for when something else moves you for a moment.
 pause(){live=false;letGo();keys.clear();low.clear();leap.clear();ahead=side=spin=lookX=lookY=sway=you.vx=you.vz=0;},
 leap,
 // One step in time. Returns how much your head sways, 0 to 1.
 // sat: you only look around; walks says whether you ask to walk.
 get walks(){return on('KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown');},
 step(dt,sat=false){live=true;dt=Math.min(.1,dt);if(sat)low.clear();leap.step(dt,{pit:isBounce(you.x),sat});const fast=on('ShiftLeft','ShiftRight')?RUN:WALK,pace=flying()?fast*1.7:leap.high?fast:(fast+(LOW-fast)*leap.duck)*(1-.3*wet(you.x,you.z));
 const f=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),s=on('KeyD')-on('KeyA'),turn=on('ArrowRight','KeyE')-on('ArrowLeft','KeyQ'),v=pace/(Math.hypot(f,s)||1),rate=f||s?START:STOP;
 let turned,df,ds;[spin,turned]=ease(spin,turn*TURN,turn?START:STOP,dt);[ahead,df]=ease(ahead,f*v,rate,dt);[side,ds]=ease(side,s*v,rate,dt);
 you.yaw+=lookX+turned;you.pitch=Math.max(-1.1,Math.min(1.1,you.pitch+lookY));lookX=lookY=0;if(sat){ahead=side=sway=you.vx=you.vz=0;return 0;}
 const mid=you.yaw-turned/2,S=Math.sin(mid),C=Math.cos(mid),X=you.x+S*df+C*ds,Z=you.z-C*df+S*ds;
 const pit=isBounce(X)?keep(X,Z):null;let [x,z]=pit||within(X,Z);
 // You slide along the desk, the bounce house, the bathtub, the bed, the door on the hill and its clock instead of through them.
 for(const o of [{x:DESK.x,z:DESK.z,bx:DESK.w/2+.28,bz:depth()/2+.28},/* back to the wall: nobody fits behind her */{x:FAIRY.x,z:0,bx:FAIRY.r+.18,bz:FAIRY.z+FAIRY.r+.18},TABLEBOX,COUCHBOX,TUBBOX,BEDBOX,BOX,...SOLID]){const ox=o.bx-Math.abs(x-o.x),oz=o.bz-Math.abs(z-o.z);if(ox>0&&oz>0){if(ox<oz)x=o.x+(x<o.x?-o.bx:o.bx);else z=o.z+(z<o.z?-o.bz:o.bz);}}
 const hitX=!pit&&x!==X,hitZ=!pit&&z!==Z;
 // The hole in the floor stops you at its rim, and the chair, the bunny woman and the crosses stop you too; you slide around them.
 let rx=pit?pit[2]:0,rz=pit?pit[3]:0;const round=CHAIR.r+.22;for(const o of [PIT,{x:DESK.x+CHAIR.x,z:DESK.z+depth()/2+CHAIR.out,a:round,b:round},{x:HAND.x,z:HAND.z,a:HAND.r,b:HAND.r},{x:GIRL.x,z:GIRL.z,a:GIRL.r,b:GIRL.r},ROUNDDJ,ROUNDPLUSH,...FLOWER,{x:BUNNYAT.x,z:BUNNYAT.z,a:BUNNYAT.r,b:BUNNYAT.r},...CROSSROUND,...STARROUND,...ROUND]){const a=(x-o.x)/o.a,b=(z-o.z)/o.b,l=Math.hypot(a,b);if(l<1){const k=l||1;x=o.x+(l?a/k:-1)*o.a;z=o.z+b/k*o.b;rx=(l?a:-1)/o.a;rz=b/o.b;const n=Math.hypot(rx,rz);rx/=n;rz/=n;}}
 // The coffin pool and the gravestones.
 if(isMermaid(x,z)){const o=aside(x,z);if(o.push){const [a,b]=within(o.x,o.z);x=a;z=b;[rx,rz]=o.push;}}
 // Wedged between a chair and the table: you stay where you were.
 if((isDark(x,z)||isDen(x,z))&&ROUND.some(o=>Math.hypot(x-o.x,z-o.z)<o.a-.004)){x=you.x;z=you.z;}
 // The same between the DJ and his table.
 if(Math.abs(x-TABLEBOX.x)<TABLEBOX.bx-.004&&Math.abs(z-TABLEBOX.z)<TABLEBOX.bz-.004){x=you.x;z=you.z;}
 // And where two petals meet, or between them and the couch: there you stand still instead of being pushed to and fro.
 if(into(x,z,.99)||into(X,Z)>1&&Math.hypot(x-you.x,z-you.z)<.35*Math.hypot(X-you.x,Z-you.z)||into(x,z,1.01)&&Math.abs(x-COUCHBOX.x)<COUCHBOX.bx-.004&&Math.abs(z-COUCHBOX.z)<COUCHBOX.bz-.004){x=you.x;z=you.z;}
 // Whatever stopped you takes the speed that went into it and leaves the rest.
 const sn=Math.sin(you.yaw),cs=Math.cos(you.yaw);let vx=sn*ahead+cs*side,vz=sn*side-cs*ahead;if(hitX)vx=0;if(hitZ)vz=0;{const into=Math.min(0,vx*rx+vz*rz);vx-=into*rx;vz-=into*rz;}if(!f&&!s&&Math.hypot(vx,vz)<.01)vx=vz=0;ahead=sn*vx-cs*vz;side=cs*vx+sn*vz;you.vx=vx;you.vz=vz;
 const way=Math.hypot(x-you.x,z-you.z);you.x=x;you.z=z;stepped+=way;you.step+=way*.55;if(stepped>3)hint();
 // The sway fades by itself, or your head would drop when you stop.
 sway+=(Math.min(1,Math.hypot(vx,vz)/WALK)-sway)*(1-Math.exp(-dt*12));if(sway<.002)sway=0;return sway;}
};}
