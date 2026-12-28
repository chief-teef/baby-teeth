// Reader-only cat paw: it bats whatever lies in front of it, one swipe per press, or a wiggle in place when motion is reduced or paused.
import {ART} from './art-version.js';
const SWIPE=[{transform:'translateX(0)',easing:'cubic-bezier(.5,0,.8,.4)'},{transform:'translateX(9%) rotate(5deg)',offset:.2,easing:'cubic-bezier(.2,.7,.3,1)'},{transform:'translateX(-46%) rotate(-9deg)',offset:.42},{transform:'translateX(-40%) rotate(-3deg)',offset:.58,easing:'ease-in-out'},{transform:'translateX(0)'}];
const WIGGLE=[{transform:'rotate(0)'},{transform:'rotate(-8deg)',offset:.25},{transform:'rotate(7deg)',offset:.6},{transform:'rotate(0)'}];
export function mountPaw(root,base,bat=()=>{}){
 const events=new AbortController(),edge=document.createElement('div'),paw=document.createElement('button');let still=false,motion,timer;
 paw.type='button';paw.className='desk-paw';paw.ariaLabel='cat paw';paw.innerHTML=`<span class="paw-arm"><img class="prop-shadow" src="${base}book/paw-shadow.png?v=${ART}" alt=""><img src="${base}book/paw.png?v=${ART}" alt=""></span>`;edge.className='desk-paw-edge';edge.append(paw);root.append(edge);
 const stop=()=>{clearTimeout(timer);motion?.cancel();motion=null;};
 paw.addEventListener('click',()=>{stop();motion=paw.firstElementChild.animate(still?WIGGLE:SWIPE,{duration:620});if(!still)timer=setTimeout(()=>{const r=paw.getBoundingClientRect(),o=root.getBoundingClientRect();const k=o.width/root.clientWidth||1;bat((r.left-o.left-r.width*.1)/k,(r.top-o.top+r.height*.5)/k,r.width*.75/k);},190);motion.onfinish=()=>{motion=null;};},{signal:events.signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},{signal:events.signal});
 return {place(y,cam){paw.style.top=y+'px';paw.style.setProperty('--paw',Math.max(96,cam*471)+'px');},pause(value,reduced){still=value||reduced;if(still)stop();},dispose(){stop();events.abort();edge.remove();}};
}
