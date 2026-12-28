import {ART} from './art-version.js';
import {movableProp,propBody} from './prop.js';
import {flamePainter} from './fire.js';
// The flame lives in a 96x112 box, painted at three times that so its shading stays fine.
const FINE=3;
export function mountLighter(root,base,world,pickedUp=()=>{}){
 const button=document.createElement('button');button.className='desk-prop desk-lighter';button.ariaLabel='Pick up lighter · arrow keys move · Escape puts down';
 button.innerHTML=`<span class="lighter-rig" aria-hidden="true"><canvas width="${96*FINE}" height="${112*FINE}"></canvas><span class="lighter-shell prop-art"><img class="lighter-lid" src="${base}book/lighter-lid.png?v=${ART}" alt=""><img class="lighter-body" src="${base}book/lighter.png?v=${ART}" alt=""></span></span>`;
 root.append(button);const ctx=button.querySelector('canvas').getContext('2d'),flame=flamePainter(96*FINE,112*FINE,48.5*FINE,91*FINE);let held=false,paused=false,reduced=false,frame=0,last=0,lean=0,wind=0,tilt=0,ignition=0,flight=null;
 function clear(){cancelAnimationFrame(frame);frame=0;tilt=wind=lean=0;ctx.clearRect(0,0,96*FINE,112*FINE);button.classList.remove('ignited');button.style.setProperty('--tilt','0deg');}
 function draw(time,grow=1){ctx.clearRect(0,0,96*FINE,112*FINE);ctx.drawImage(flame.paint({time,height:31*FINE*grow*(1-Math.min(.25,Math.abs(lean)*.3)),width:6.2*FINE*(.6+.4*grow),lean}),0,0);}
 function rest(){lean=0;ctx.clearRect(0,0,96*FINE,112*FINE);if(!held)return;button.classList.add('ignited');draw(1.7);}
 function tick(now){frame=0;if(!held||paused||reduced||document.hidden)return;const dt=Math.min(.035,(now-last)/1000||1/60);last=now;if(now<ignition){frame=requestAnimationFrame(tick);return;}button.classList.add('ignited');// The rig tilts with the hand, but hot air still rises and lags behind the movement.
  lean+=(Math.max(-.75,Math.min(.75,-Math.tan(tilt)*.9-wind*.006))-lean)*Math.min(1,dt*9);const age=(now-ignition)/1000,flare=age<.45?Math.min(1,age/.09)*(1+.22*Math.sin(Math.min(1,age/.45)*Math.PI)):1;draw(now/1000,flare*(.96+.04*Math.sin(now*.011)));
  wind*=Math.exp(-dt*4);button.style.setProperty('--flame-glow',String(.55+Math.sin(now*.004)*.05+Math.sin(now*.007)*.025));frame=requestAnimationFrame(tick);
 }
 function light(spin=true){held=true;if(paused||reduced)rest();else{last=performance.now();ignition=last+(spin?420:0);frame=requestAnimationFrame(tick);}}
 function putDown(){held=false;clear();}
 const prop=movableProp(root,button,button,{world,body:propBody(world,'lighter',button,base),pickup(){light();pickedUp(prop.body);},release:putDown,move(v){wind=Math.max(-90,Math.min(90,v*70));const degrees=Math.max(-25,Math.min(25,v*16));tilt=degrees*Math.PI/180;button.style.setProperty('--tilt',degrees+'deg');}});
 async function lightPipe(pipe,onLight,signal){
  if(signal.aborted)return;prop.cancel();const b=prop.body,bowl=pipe(),cos=Math.cos(b.a),sin=Math.sin(b.a),local=(x,y)=>[(x*cos+y*sin)/b.k,(-x*sin+y*cos)/b.k],reach=local(bowl.x-b.x,bowl.y-b.y),dx=reach[0],dy=reach[1]+54,up=local(0,-70*b.k);
  button.disabled=true;button.classList.add('automatic','held');button.setAttribute('aria-busy','true');
  const cancel=()=>{flight?.cancel();putDown();};signal.addEventListener('abort',cancel,{once:true});
  const travel=async frames=>{flight?.cancel();button.style.zIndex='70';flight=button.animate(frames,{duration:380,easing:'cubic-bezier(.2,1.1,.35,1)',fill:'forwards'});await flight.finished;};const at=`translate(${dx}px,${dy}px)`,arc=`translate(${dx*.5+up[0]}px,${dy*.5+up[1]}px)`;
  try{await travel([{transform:'translate(0,0)'},{transform:arc,offset:.5},{transform:at}]);if(signal.aborted)return;light(false);flight.cancel();flight=button.animate([{transform:at},{transform:at}],{duration:300,fill:'forwards'});onLight();await flight.finished;putDown();await travel([{transform:at},{transform:arc,offset:.5},{transform:'translate(0,0)'}]);}
  catch(error){if(error.name!=='AbortError')throw error;}
  finally{signal.removeEventListener('abort',cancel);flight?.cancel();flight=null;putDown();button.classList.remove('automatic','held');button.disabled=false;button.style.removeProperty('z-index');button.removeAttribute('aria-busy');}
 }
 return {lightPipe,body:prop.body,resize:prop.resize,cancel:prop.cancel,pause(value,resting){prop.pause(value,resting);paused=value;reduced=resting;cancelAnimationFrame(frame);frame=0;if(paused||reduced)rest();else if(held){last=performance.now();frame=requestAnimationFrame(tick);}},dispose(){flight?.cancel();prop.dispose();clear();}};
}
