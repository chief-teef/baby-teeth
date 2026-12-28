// A small handle beside the thing last picked up: drag it around to point the thing where you want it.
export function mountTurnKnob(root,plane,world){
 const events=new AbortController(),options={signal:events.signal},knob=document.createElement('button');let body=null,from=null;
 knob.type='button';knob.className='turn-knob';knob.hidden=true;knob.innerHTML='<svg viewBox="0 0 15 15" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 2h5v1h2v2h1V3h1v5H8V7h2V6H9V4H5v1H4v1H3v3h1v1h1v1h4v-1h2v1h-1v1H9v1H5v-1H3v-1H2V9H1V6h1V4h1V3h1z"/></svg>';plane.append(knob);
 function place(){if(!body)return;const gap=body.h/2+34/world.view.s,put=side=>[body.x+Math.sin(body.a)*gap*side,body.y-Math.cos(body.a)*gap*side],inside=([x,y])=>x>20&&y>20&&x<plane.clientWidth-20&&y<plane.clientHeight-20;let at=put(1);if(!inside(at)&&!from)at=put(-1);knob.style.left=at[0]+'px';knob.style.top=at[1]+'px';}
 function hide(){body=null;from=null;knob.hidden=true;}
 const angle=e=>{const r=root.getBoundingClientRect(),{s,x,y}=world.view;return Math.atan2(e.clientY-r.top-y-body.y*s,e.clientX-r.left-x-body.x*s);};
 knob.addEventListener('pointerdown',e=>{if(e.button!==0||from)return;e.preventDefault();e.stopPropagation();knob.focus({preventScroll:true});knob.setPointerCapture(e.pointerId);from={id:e.pointerId,hand:angle(e),a:body.a};},options);
 knob.addEventListener('pointermove',e=>{if(from?.id!==e.pointerId)return;let a=from.a+angle(e)-from.hand;if(e.shiftKey)a=Math.round(a/(Math.PI/12))*Math.PI/12;world.aim(body,a);},options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])knob.addEventListener(type,()=>{from=null;place();},options);
 knob.addEventListener('keydown',e=>{const way={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(way){e.preventDefault();e.stopPropagation();world.aim(body,body.home+way*Math.PI/24);}else if(e.key==='Escape'){e.stopPropagation();const back=body.element;hide();back.focus({preventScroll:true});}},options);
 // Touching anything else puts the handle away.
 root.addEventListener('pointerdown',e=>{if(body&&!knob.contains(e.target)&&!body.element.contains(e.target))hide();},{...options,capture:true});
 return {show(b){if(!(b.spin||b.roll)||b.flat){hide();return;}body=b;knob.hidden=false;knob.ariaLabel='Turn '+(b.element.ariaLabel??'').replace(/^Pick up /,'').replace(/ ·.*/,'');place();},follow(b){if(b===body)place();},place,hide,get open(){return !!body;},dispose(){events.abort();knob.remove();}};
}
