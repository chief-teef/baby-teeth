import {ART} from './art-version.js';
import {PROPS,worldSize,UNITS_PER_CM} from './sizes.js';
// One pickup lifecycle for desk objects. The world (physics.js) owns motion; this file owns pointers, keys and drawing.
export function propBody(world,kind,element,base){
 const p=PROPS[kind],shadow=new Image();shadow.className='prop-shadow';shadow.alt='';shadow.src=`${base}book/${kind}-shadow.png?v=${ART}`;
 const fit=()=>{const unit=body.box[0]/worldSize(kind)[0]*4;shadow.style.width=shadow.naturalWidth*unit+'px';shadow.style.height=shadow.naturalHeight*unit+'px';};shadow.onload=fit;
 element.prepend(shadow);const body=world.add(kind,{fit,kind,element,box:p.base,k:1,tall:p.tall??0,thick:p.thick??.4,mass:p.mass,grip:p.grip,spin:!!p.spin,roll:!!p.roll});return body;
}
export function paintBody(b){
 const {style}=b.element,[w,h]=b.box,k=b.k*(1+b.lift*.05);style.left=b.x-w/2+'px';style.top=b.y-h/2+'px';style.scale=b.flat?'none':k;style.rotate=b.a&&!b.flat?b.a.toFixed(4)+'rad':'none';
 // The lamp does not turn with the object: undo the spin before offsetting its shadow.
 const reach=((b.tall?0:b.thick*.5)+b.lift*1.5)*UNITS_PER_CM*b.cam/k,c=Math.cos(b.a),s=Math.sin(b.a),x=reach*.8,y=reach;style.setProperty('--sx',(x*c+y*s).toFixed(1)+'px');style.setProperty('--sy',(-x*s+y*c).toFixed(1)+'px');
}
export function movableProp(root,element,handle,{pickup=()=>{},release=()=>{},move=()=>{},world,body}={}){
 const events=new AbortController(),options={signal:events.signal};let pointer=null,start,held=false,reduced=false,paused=false,vx=0,vy=0;
 const still=()=>reduced||paused,turns=()=>(body.spin||body.roll)&&!body.flat;
 function clamp(){const w=body.w/2,h=body.h/2;body.x=Math.max(Math.min(w,22),Math.min(root.clientWidth-Math.min(w,22),body.x));body.y=Math.max(Math.min(h,22),Math.min(root.clientHeight-Math.min(h,22),body.y));}
 function pressed(value){element.dataset.held=String(value);if(handle.tagName==='BUTTON')handle.setAttribute('aria-pressed',String(value));else handle.setAttribute('aria-description',value?'Picked up. Arrow keys move; square brackets turn; Escape puts down.':'Enter or Space picks up; arrow keys move.');}
 function down(){if(held)return;held=true;element.classList.add('held');pressed(true);if(!still())world.grab(body);pickup();}
 function up(thrown=false){if(!held&&pointer===null)return;held=false;const id=pointer;pointer=null;if(id!==null&&handle.hasPointerCapture(id))handle.releasePointerCapture(id);element.classList.remove('held');pressed(false);release();if(still()){body.held=false;body.lift=0;world.draw(body);}else{const quick=thrown&&performance.now()-start.time<80,cap=2600/Math.max(2600,Math.hypot(vx,vy));world.drop(body,quick?vx*cap:0,quick?vy*cap:0);}}
 pressed(false);
 handle.addEventListener('pointerdown',e=>{const control=e.target.closest('button,a,input,select,[data-prop-control]');if(e.button!==0||pointer!==null||control&&control!==handle)return;e.preventDefault();e.stopPropagation();handle.focus({preventScroll:true});pointer=e.pointerId;element.classList.add('pointer-focused');vx=vy=0;start={x:body.x,y:body.y,cx:e.clientX,cy:e.clientY,last:e.clientX,lastY:e.clientY,time:performance.now(),arm:e.clientY-world.view.y-body.y*world.view.s};handle.setPointerCapture(pointer);down();},options);
 handle.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const zoom=world.view.s,now=performance.now(),dt=Math.max(4,now-start.time),ix=(e.clientX-start.last)/zoom/dt*1000,iy=(e.clientY-start.lastY)/zoom/dt*1000;vx+=(ix-vx)*.55;vy+=(iy-vy)*.55;body.x=start.x+(e.clientX-start.cx)/zoom;body.y=start.y+(e.clientY-start.cy)/zoom;clamp();
  // Grabbed above or below its middle, a thing trails behind the hand.
  body.vx=vx;body.vy=vy;body.pull=vx*(start.arm>0?-1:1);if(still())world.draw(body);else world.wake();move(still()?0:ix/1000);start.last=e.clientX;start.lastY=e.clientY;start.time=now;},options);
 handle.addEventListener('pointerup',e=>{if(e.pointerId===pointer)up(true);},options);
 for(const event of ['pointercancel','lostpointercapture'])handle.addEventListener(event,e=>{if(e.pointerId===pointer)up();},options);
 handle.addEventListener('focus',()=>element.classList.remove('pointer-focused'),options);
 handle.addEventListener('keydown',e=>{if(e.target!==handle)return;element.classList.remove('pointer-focused');if(['[',']'].includes(e.key)&&turns()){e.preventDefault();e.stopPropagation();world.aim(body,body.home+(e.key===']'?1:-1)*Math.PI/12);return;}if(['Enter',' ','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.repeat&&['Enter',' '].includes(e.key))return;if(e.key==='Escape')up();else if(['Enter',' '].includes(e.key))held?up():down();else{const step=e.shiftKey?40:10;body.x+=(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0);body.y+=(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0);clamp();body.vx=body.vy=0;world.draw(body);if(!still()&&held)world.wake();}}},options);
 // While something is in the hand, the wheel turns it.
 handle.addEventListener('wheel',e=>{if(!held||!turns())return;e.preventDefault();e.stopPropagation();world.aim(body,body.home+Math.sign(e.deltaY)*Math.PI/18);},{...options,passive:false});
 handle.addEventListener('blur',()=>{if(pointer===null)up();},options);
 return {body,cancel(){up();},resize(position,size,layout){up();Object.assign(body,{x:position.x+size[0]/2,y:position.y+size[1]/2,w:size[0],h:size[1],cam:layout.cam,k:size[0]/body.box[0],a:0,home:0,vx:0,vy:0,va:0,lift:0,fall:0,awake:false,held:false});world.shape(body);body.fit();world.draw(body);},pause(value,resting){paused=value;reduced=resting;element.classList.toggle('still',value||resting);if(document.hidden)up();},dispose(){up();events.abort();element.remove();}};
}
