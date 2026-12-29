import {ART} from './art-version.js';
import {deskLayout,safeViewport,TOYS} from './camera.js';
import {mountLighter} from './lighter.js';
import {movableProp,propBody,paintBody} from './prop.js';
import {createWorld} from './physics.js';
import {mountMusicPlayer} from './music-player.js';
import {mountHerbs} from './herbs.js';
import {OPAL,addSheen,mountSheen} from './sheen.js';
import {mountCat} from './cat.js';
import {mountPaw} from './paw.js';
import {mountTurnKnob} from './turn-knob.js';
export function mountDesk(root,base,{bookRect=()=>null,wantDesk=()=>{}}={}){
 const desk=document.createElement('div');desk.className='book-desk';desk.ariaHidden='true';desk.innerHTML='<div class="desk-wood"></div>';root.prepend(desk);
 // Everything on the desk lives on one plane that the camera moves as a whole.
 const plane=document.createElement('div'),wood=desk.firstElementChild;plane.className='desk-plane';root.append(plane);let knob=null;
 const world=createWorld({bounds:()=>({w:root.clientWidth,h:root.clientHeight,s:scale}),book:bookRect,paint(b){paintBody(b);knob?.follow(b);}});let scale=1;
 const lighter=mountLighter(plane,base,world,b=>knob?.show(b)),props=[['lighter',lighter]],objects={};let player,herbs,compact=null,width=0,height=0;
 for(const [kind,label] of [['jar','Glass herb jar'],['grinder','Metallic pink herb grinder'],['pipe','Pink glass pipe'],['cat','Tortoiseshell cat with white socks'],['jester','Jester bunny'],['bear','Big bear'],['cub','Little bear'],['tulip','Potted tulip'],['egg','Egg on a brick wall'],['teeth','Jar of old bloodstained teeth'],['mp3','Pink MP3 player'],['narwhal','Narwhal'],['muscle','Yellow toy car'],['hotrod','Blue toy car'],['ashtray','Puppy ashtray'],['geekbar','Geek Bar vape']]){
  const element=document.createElement(TOYS.includes(kind)?'button':'div');element.className=`desk-prop desk-${kind}${TOYS.includes(kind)?' desk-toy':''}`;objects[kind]=element;
  if(element.tagName!=='BUTTON'){element.tabIndex=0;element.setAttribute('role','group');}
  element.innerHTML=`<img class="prop-art" src="${base}book/${kind}.png?v=${ART}" alt="">`;
  if(OPAL.includes(kind))addSheen(element,kind,base);
  if(kind==='grinder')element.insertAdjacentHTML('beforeend',`<img class="grinder-top" src="${base}book/grinder-top.png?v=${ART}" alt="">`);
  if(kind==='pipe')element.insertAdjacentHTML('beforeend',`<img class="pipe-herbs" src="${base}book/oregano.png?v=${ART}" alt="">`);
  if(kind==='narwhal')element.insertAdjacentHTML('beforeend',`<img class="narwhal-spout" src="${base}book/steam.png?v=${ART}" alt="">`);
  if(kind==='geekbar')element.insertAdjacentHTML('beforeend',`<img class="geekbar-screen" src="${base}book/geekbar-screen.png?v=${ART}" alt=""><img class="geekbar-vapor" src="${base}book/steam.png?v=${ART}" alt="">`);
  if(kind==='mp3'){const control=document.createElement('button');control.className='mp3-handle';control.textContent='♡';control.ariaLabel='Toggle music screen';control.setAttribute('aria-expanded',String(element.classList.contains('awake')));control.onclick=()=>{if(compact&&world.view.s!==1)wantDesk();element.classList.toggle('awake');control.setAttribute('aria-expanded',String(element.classList.contains('awake')));};element.append(control);player=mountMusicPlayer(element,base);}
  element.ariaLabel=`Pick up ${label} · arrow keys move · Escape puts down${kind==='cat'?' · P plays':''}`;plane.append(element);props.push([kind,movableProp(plane,element,element,{world,body:propBody(world,kind,element,base),pickup(){knob.show(world.bodies.get(kind));if(kind==='pipe')herbs.smoke();}})]);
 }
 herbs=mountHerbs(root,objects,base,lighter,world);const sheen=mountSheen(root,objects,world),cat=mountCat(objects.cat,world.bodies.get('cat'),world,base);knob=mountTurnKnob(root,plane,world);const paw=mountPaw(plane,base,(x,y,reach)=>world.shove(x,y,reach*.8,-reach*7.5,(Math.random()-.5)*reach*3));
 return {get turning(){return knob.open;},
  // Move the camera: the same translate, scale and timing as the book, so desk and book travel as one picture.
  view(v,ms=0,delay=0){Object.assign(world.view,v);const still=v.s===1&&!v.x&&!v.y,transform=still?'none':`translate(${v.x}px,${v.y}px) scale(${v.s})`;for(const e of [plane,wood]){e.style.transitionDuration=ms+'ms';e.style.transitionDelay=delay+'ms';e.style.transform=transform;}plane.style.setProperty('--unzoom',1/v.s);knob.place();if(!still&&compact&&objects.mp3.classList.contains('awake')){objects.mp3.classList.remove('awake');objects.mp3.querySelector('.mp3-handle').setAttribute('aria-expanded','false');}},update:post=>player.update(post),resize(w,h){if(w===width&&h===height)return;knob.hide();cat.stop();const layout=deskLayout(w,h);root.style.setProperty('--world',layout.cam);scale=layout.scale;if(layout.compact!==compact){compact=layout.compact;const {mp3}=objects;mp3.classList.toggle('compact',compact);mp3.classList.toggle('awake',!compact);mp3.querySelector('.mp3-handle').setAttribute('aria-expanded',String(!compact));}// The small player's music panel is fixed to the window, so its body may not be scaled or turned.
  Object.assign(world.bodies.get('mp3'),{box:compact?layout.sizes.mp3:[280,460],flat:compact,spin:!compact});if(compact){objects.mp3.style.width=layout.sizes.mp3[0]+'px';objects.mp3.style.height=layout.sizes.mp3[1]+'px';}else{objects.mp3.style.width=objects.mp3.style.height='';}width=w;height=h;herbs.resize();const safe=safeViewport(root);paw.place(layout.paw+safe.top,layout.cam);props.forEach(([kind,p])=>{const at=layout.positions[kind];if(objects[kind])objects[kind].hidden=!at;world.bodies.get(kind).hidden=!at;if(at)p.resize({x:at.x+safe.left,y:at.y+safe.top},layout.sizes[kind],layout);else p.cancel();});world.settleOverlaps();sheen.draw();},pause(value,reduced){sheen.pause(value||reduced||document.hidden);cat.pause(value||reduced);herbs.pause(value,reduced);paw.pause(value,reduced);world.pause(value||reduced||document.hidden);props.forEach(([,p])=>p.pause(value,reduced));},get world(){return world;},settle:()=>world.settleOverlaps(),dispose(){cat.dispose();sheen.dispose();world.dispose();knob.dispose();herbs.dispose();paw.dispose();props.forEach(([,p])=>p.dispose());plane.remove();desk.remove();}};
}
