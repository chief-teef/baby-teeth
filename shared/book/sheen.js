// The moving part of the opal finish: a rainbow and a soft glint that slide over a sprite as the light moves.
// Light comes from the mouse, a touch or device tilt, as on the cover. Frames run only until it settles.
import {ART} from './art-version.js';
import {screenTilt} from './foil.js';
export const OPAL=['jester','egg','tulip','pipe'],DETAILS=['jester','egg'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),REST=[-.25,-.3];
// The jester and egg are opal only in places, so their shimmer uses a mask of those details instead of the whole sprite.
export function addSheen(element,kind,base){
 const src=`${base}book/${kind}${DETAILS.includes(kind)?'-opal':''}.png?v=${ART}`;
 const layers=['opal-hue','opal-glint'].map(name=>{const s=document.createElement('span');s.className='opal-sheen '+name;s.ariaHidden='true';s.style.maskImage=s.style.webkitMaskImage=`url("${src}")`;return s;});
 element.querySelector('.prop-art').after(...layers);
}
export function mountSheen(root,objects,world){
 const events=new AbortController(),options={signal:events.signal,passive:true},items=OPAL.map(kind=>[objects[kind],world.bodies.get(kind)]);
 let x=REST[0],y=REST[1],tx=x,ty=y,frame=0,last=0,off=false,shown=new Map(),origin=null,sensorAt=-Infinity;
 // Each object meets the light at its own angle, so they never all flash together; turning or moving one shifts its colours.
 function draw(){const w=root.clientWidth||1,h=root.clientHeight||1;for(const [e,b] of items){const u=b.x/w*2-1,v=b.y/h*2-1,c=Math.cos(b.a),s=Math.sin(b.a),dx=x-u*.6,dy=y-v*.6,across=dx*c+dy*s,along=-dx*s+dy*c;const shine=clamp(.5+across*.34+along*.24,0,1).toFixed(3);if(shown.get(e)!==shine){shown.set(e,shine);e.style.setProperty('--shine',shine);}}}
 function tick(now){frame=0;if(off)return;const k=1-.86**clamp((now-last)/16.7,.5,4);last=now;x+=(tx-x)*k;y+=(ty-y)*k;const done=Math.hypot(tx-x,ty-y)<.004;if(done){x=tx;y=ty;}draw();if(!done)frame=requestAnimationFrame(tick);}
 function aim(nx,ny){if(off)return;tx=clamp(nx,-1,1);ty=clamp(ny,-1,1);if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
 const point=e=>{if(e.pointerType!=='mouse'&&performance.now()-sensorAt<600)return;const r=root.getBoundingClientRect();aim((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);};
 root.addEventListener('pointermove',point,options);root.addEventListener('pointerdown',point,options);
 window.addEventListener('deviceorientation',e=>{if(off||e.beta===null||e.gamma===null)return;const [side,forward]=screenTilt(e.beta,e.gamma,screen.orientation?.angle??window.orientation??0);if(!origin||Math.abs(side-origin[0])>70||Math.abs(forward-origin[1])>70)origin=[side,forward];origin[0]+=(side-origin[0])*.004;origin[1]+=(forward-origin[1])*.004;sensorAt=performance.now();const nx=REST[0]+(side-origin[0])/24,ny=REST[1]+(forward-origin[1])/24;if(Math.hypot(nx-tx,ny-ty)>.012)aim(nx,ny);},options);
 return {draw,pause(value){off=value;if(off){cancelAnimationFrame(frame);frame=0;}else aim(tx,ty);},dispose(){cancelAnimationFrame(frame);events.abort();}};
}
