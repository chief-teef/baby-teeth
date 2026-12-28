// The desk cat plays when tapped: zoomies one time, a roll onto her back the next. She is an ordinary prop otherwise,
// so dragging still picks her up. While she runs the world sees a fast body and everything in her way gets pushed.
import {ART} from './art-version.js';
const RUN_MS=1900,ROLL_MS=2300;
export function mountCat(element,body,world,base){
 const events=new AbortController(),options={signal:events.signal},act=document.createElement('span'),sheet=document.createElement('span');
 act.className='cat-act';act.ariaHidden='true';act.append(sheet);element.append(act);for(const name of ['run','roll'])element.style.setProperty(`--cat-${name}`,`url("${new URL(`${base}book/cat-${name}.png?v=${ART}`,document.baseURI)}")`);
 let still=false,frame=0,timer=0,turn=0,down=null,motion=null,playing='';
 function stop(){cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0;motion?.cancel();motion=null;if(!playing)return;if(playing==='run'){body.vx*=.25;body.vy*=.25;}playing='';element.classList.remove('cat-running','cat-rolling','cat-right');}
 function run(){
  // One loop that ends near where it began: out to the roomier side, round, and back.
  const plane=element.offsetParent,w=plane?.clientWidth||1000,h=plane?.clientHeight||700,side=body.x<w/2?1:-1,room=side>0?w-body.x:body.x,reach=Math.min(body.w*2.1,room*.8),drop=(body.y+body.h*.9<h-body.h*.4?1:-1)*body.h*.3,start=performance.now(),turnRate=Math.PI*2/(RUN_MS/1000);
  playing='run';element.classList.add('cat-running');
  const tick=now=>{const t=(now-start)/RUN_MS;if(t>=1||document.hidden){stop();return;}const a=t*Math.PI*2,vx=side*reach*turnRate*Math.cos(a);
   body.vx=vx;body.vy=drop*turnRate*Math.sin(a);body.a=body.va=0;body.awake=true;world.wake();if(Math.abs(vx)>20)element.classList.toggle('cat-right',vx>0);frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
 }
 function roll(){
  playing='roll';element.classList.add('cat-rolling');
  if(!still){motion=sheet.animate([{transform:'rotate(62deg) translateY(-14%)',easing:'cubic-bezier(.3,.7,.4,1)'},{transform:'rotate(-7deg)',offset:.13},{transform:'rotate(5deg)',offset:.3},{transform:'rotate(-5deg)',offset:.5},{transform:'rotate(4deg)',offset:.7},{transform:'rotate(-2deg)',offset:.88,easing:'cubic-bezier(.6,0,.8,.5)'},{transform:'rotate(48deg) translateY(-10%)'}],{duration:ROLL_MS});
   world.shove(body.x,body.y+body.h*.2,body.w*.75,0,0);}
  timer=setTimeout(stop,ROLL_MS);
 }
 // With motion reduced or paused she only shows her tummy for a moment.
 function play(){stop();if(still||turn++%2)roll();else run();}
 element.addEventListener('pointerdown',e=>{if(e.button===0){stop();down={x:e.clientX,y:e.clientY,at:performance.now(),far:false};}},{...options,capture:true});
 element.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.far=true;},options);
 element.addEventListener('click',e=>{const tap=e.detail===0||down&&!down.far&&performance.now()-down.at<450;down=null;if(tap)play();},options);
 element.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();if(element.dataset.held!=='true')play();}else if(playing&&e.key!=='Tab'&&e.key!=='Shift')stop();},options);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},options);
 return {stop,get playing(){return playing;},pause(value){if(value!==still)stop();still=value;},dispose(){stop();events.abort();}};
}
