import {movableProp,propBody} from './prop.js';
import {softSprite,stamp} from './glow.js';
// The flame is simulated on a 96x112 grid and drawn at three times that.
const FINE=3;
export function mountLighter(root,base,world,pickedUp=()=>{}){
 const button=document.createElement('button');button.className='desk-prop desk-lighter';button.ariaLabel='Pick up lighter · arrow keys move · Escape puts down';
 button.innerHTML=`<span class="lighter-rig" aria-hidden="true"><canvas width="${96*FINE}" height="${112*FINE}"></canvas><span class="lighter-shell prop-art"><img class="lighter-lid" src="${base}book/lighter-lid.png" alt=""><img class="lighter-body" src="${base}book/lighter.png" alt=""></span></span>`;
 root.append(button);const ctx=button.querySelector('canvas').getContext('2d'),particles=[];ctx.scale(FINE,FINE);const outer=softSprite([[0,'rgba(255,190,90,1)'],[.35,'rgba(255,126,40,.62)'],[1,'rgba(230,50,20,0)']]),inner=softSprite([[0,'rgba(255,255,236,1)'],[.45,'rgba(255,226,130,.75)'],[1,'rgba(255,170,60,0)']]),base0=softSprite([[0,'rgba(170,200,255,.95)'],[.5,'rgba(90,130,255,.5)'],[1,'rgba(70,90,255,0)']]);let held=false,paused=false,reduced=false,frame=0,last=0,credit=0,wind=0,tilt=0,ignition=0,flight=null;
 function clear(){cancelAnimationFrame(frame);frame=0;particles.length=0;credit=0;tilt=wind=0;ctx.clearRect(0,0,96,112);button.classList.remove('ignited');button.style.setProperty('--tilt','0deg');}
 function rest(){ctx.clearRect(0,0,96,112);if(!held)return;button.classList.add('ignited');stamp(ctx,outer,48,80,6,15,1);stamp(ctx,inner,48,84,3.2,9,1);stamp(ctx,base0,48,91,3,2.4,.9);ctx.globalAlpha=1;}
 function tick(now){frame=0;if(!held||paused||reduced||document.hidden)return;const dt=Math.min(.035,(now-last)/1000||1/60);last=now;if(now<ignition){frame=requestAnimationFrame(tick);return;}button.classList.add('ignited');credit=Math.min(6,credit+dt*120);
  while(credit>=1&&particles.length<90){credit--;const speed=40+Math.random()*30;particles.push({x:48+(Math.random()-.5)*2,y:91,vx:(Math.random()-.5)*6-Math.sin(tilt)*speed,vy:-Math.cos(tilt)*speed,age:0,life:.3+Math.random()*.4,size:2+Math.random()*2,phase:Math.random()*6});}
  ctx.clearRect(0,0,96,112);ctx.globalCompositeOperation='lighter';
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue;}p.vx+=(Math.sin(p.phase+p.age*19)*18+wind*.08-Math.sin(tilt)*35-p.vx*2)*dt;p.vy-=Math.cos(tilt)*35*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const heat=1-p.age/p.life;
   // Fade before any canvas boundary, including fast lateral drags.
   const edge=Math.max(0,Math.min(1,(p.x-13)/14,(83-p.x)/14,(p.y-14)/16,(104-p.y)/9)),lean=Math.atan2(p.vx,-p.vy),r=(1.2+p.size*1.15)*heat**.75;if(edge>0){stamp(ctx,outer,p.x,p.y,r*1.15,r*2.1,heat*.5*edge,lean);if(heat>.45)stamp(ctx,inner,p.x,p.y,r*.6,r*1.35,(heat-.45)*.95*edge,lean);}
  }
  stamp(ctx,base0,48,91,3.4,2.6,.85);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';wind*=Math.exp(-dt*4);button.style.setProperty('--flame-glow',String(.55+Math.sin(now*.004)*.05+Math.sin(now*.007)*.025));frame=requestAnimationFrame(tick);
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
