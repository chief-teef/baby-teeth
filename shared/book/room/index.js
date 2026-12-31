// The way from the desk into the endless room, and back. Used by the public blog only (blog/src/reader.js), never by the studio.
// Nothing of the room is loaded until the button is pointed at or pressed. If anything is missing or breaks, the journal comes back and the button goes.
const HTML=`<canvas class="room-view" hidden tabindex="0" role="application" aria-label="An endless room with cloud walls, purple grass and the bbyteeth desk. Around every doorway stands an ornate carved gold frame. A doorway in the right-hand wall leads down a hall to a room with a bounce house and a hole in the floor. The bounce house has a spiral door; in front of it, Space jumps through, into a giant bounce house where Space jumps, holding it bounces you higher each time, until you fly out of the top, and ducking brings you to rest. Beside the hole, Space jumps in; down there, pink steps climb a hill to a white door, and Space goes through it, back to the desk. Past both doorways a DJ stands at the turntables by the right-hand wall; near him, Space makes him say something, and again for the next thing. Across from him, against the left-hand wall, stands a torn pastel couch, where Darren sits and smokes at a coffee table; at its free end, Space sits down beside him, Space again makes him say something, and a walking key gets up again. Further down the DJ's wall, a doorway leads down a hallway of swirled glass tiles to a bathroom of the same tiles with a giant bathtub, where two cats swim slowly round and teeth bob on blue and pink water, two more cats doze on the edge, and a faucet with two knobs stands at the far end. Further still along the same wall, a white hallway leads to an all white bedroom with a purple and blue wooden bed. Past that, a doorway leads to a room with scratched pink walls, black grass, a window on a starry night and three glowing crosses, where a woman with the head of a white bunny, in a strait jacket dress and pink platform shoes, sits on a tulip chair and turns her red eyes after you. Further down the left-hand wall, past Darren, a doorway leads along stepping stones through knee-deep blue and pink water to a misty graveyard room, where stone hands and lily pads stand in the water. In its middle floats a pink blow-up pool in the shape of a coffin, and a mermaid with grey-blue skin, webbed fin ears and long, wavy, wet magenta hair leans on its edge under a shimmering cloth, looking up at you, while her pink tail flicks at the far end. Step off the stones to wade; Otis the cat swims after you. The first doorway in the left-hand wall leads to a room of bubbles, and its EXIT door to a big dark room with a table and four chairs in the middle; beside a chair, Space sits down at the table, and Space or a walking key gets up again. W A S D or the arrow keys walk and turn, Shift goes faster. Space jumps wherever nothing else is offered. Hold Control or C to duck, or tap it to stay down. Click to look around with the mouse, or drag. V switches between seeing the person you walk as and seeing through their eyes; stand still and look around to see their face. F sits down when you are near the desk. Escape frees the mouse, then sits down."></canvas>
<div class="room-hint"><span class="room-keys">Walk with W A S D or the arrow keys · Space to jump, Ctrl or C to duck · click or drag to look around · V for your own eyes</span><span class="room-touch">Walk with the arrows · drag to look around</span><br>turn around and keep walking</div>
<div class="room-pad"><button type="button" data-k="KeyW" aria-label="Walk forward">↑</button><button type="button" data-k="KeyS" aria-label="Walk backward">↓</button><button type="button" class="room-eyes" aria-pressed="false" aria-label="See through their eyes">V</button></div>
<div class="room-pad room-moves"><button type="button" data-k="Jump" aria-label="Jump">Jump</button><button type="button" data-k="Duck" aria-pressed="false" aria-label="Duck: tap to stay down, or hold">Duck</button></div>
<button type="button" class="room-seat" hidden>Get up</button>
<button type="button" class="room-jump" hidden></button>
<button type="button" class="room-rise" hidden></button>
<div class="room-say" role="status" aria-live="polite" hidden></div>
<div class="room-dark" hidden></div>`;
export function mountRoomButton(root,scene,{base='/'}={}){
 if(!window.WebGL2RenderingContext||!window.DecompressionStream)return null;
 const layer=document.createElement('div');layer.className='room-layer';layer.innerHTML=HTML;document.body.append(layer);
 const seat=layer.querySelector('.room-seat'),hint=layer.querySelector('.room-hint'),eyes=layer.querySelector('.room-eyes'),jump=layer.querySelector('.room-jump'),rise=layer.querySelector('.room-rise'),dark=layer.querySelector('.room-dark'),say=layer.querySelector('.room-say'),duck=layer.querySelector('[data-k=Duck]'),touch=matchMedia('(pointer:coarse)');
 let room=null,loading=false,events=null,losses=0,code=null,wasSeated=true;
 const get=()=>code||=import('./room.js').catch(error=>{code=null;throw error;});
 // Reading fills the window with the book, so the button waits until you are back at the whole desk.
 const free=()=>scene.controller.camera==='desk'&&['closed','open-idle'].includes(scene.controller.state)&&!root.querySelector('.book-contents:not([hidden]),.compact.awake');
 function show(){const s=room?.state(),up=!!s&&!s.seated;eyes.setAttribute('aria-pressed',!!s?.eyes&&up);layer.classList.toggle('up',up&&!s.busy);
  // Asked every 150 ms, so write only what changed: setting the same words again still lays the page out.
  const words=loading?'Getting up…':up?document.pointerLockElement?'Press F to sit down':'Sit at the desk':'Get up';if(seat.textContent!==words)seat.textContent=words;const hide=!!s?.busy||(up?!s.near:!free());if(seat.hidden!==hide)seat.hidden=hide;
  duck.setAttribute('aria-pressed',!!s?.low&&up);
  const spot=up&&!s.busy?s.spot:'';// On the couch Space talks, so getting up has a button of its own.
  const sat=spot==='talk'&&s.sat==='seated';const both=spot==='sit'&&s.chat;layer.classList.toggle('sits',sat);layer.classList.toggle('both',both);layer.classList.toggle('asks',sat||['hop','hole','portal','stand'].includes(spot));if(rise.hidden===(sat||both))rise.hidden=!(sat||both);if(sat||both)rise.textContent=both?touch.matches?'Talk':'Press T to talk':touch.matches?'Stand up':'Press W to stand up';if(jump.hidden!==!spot)jump.hidden=!spot;if(spot)jump.textContent=spot==='talk'?touch.matches?'Talk':'Press Space to talk':spot==='sit'||spot==='stand'?touch.matches?spot==='sit'?'Sit down':'Stand up':'Press Space to '+(spot==='sit'?'sit down':'stand up'):spot==='hop'?touch.matches?'Jump, hold to go out':'Space to jump, hold it to go higher and out':(touch.matches?'':'Press Space to ')+(spot==='portal'?touch.matches?'Jump in the portal':'jump in the portal':spot==='hole'?touch.matches?'Jump in the hole':'jump in the hole':touch.matches?'Back to the desk':'go back to the desk');
  const seated=!up&&!s?.busy;if(seated&&!wasSeated&&!seat.hidden)seat.focus({preventScroll:true});wasSeated=seated;}
 function drop(){events?.abort();events=null;const old=layer.querySelector('.room-view'),fresh=old.cloneNode();fresh.hidden=true;fresh.className='room-view';old.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();old.replaceWith(fresh);room=null;}
 function remove(error){console.warn('The room is not available here.',error);clearInterval(timer);loading=false;drop();layer.remove();}
 // Pointing at the button already prepares the room, so the press itself starts at once.
 let opening=null;const open=()=>opening||=build().finally(()=>{opening=null;});
 async function build(){events=new AbortController();try{
   const {createRoom}=await get();room=await createRoom({root,scene,base,canvas:layer.querySelector('.room-view'),pad:layer,dark,say,hint,signal:events.signal,onChange:show,
    // A phone may take the picture away while the page is in the background; that is worth another try, twice.
    onBreak(error){if(++losses>2)remove(error);else{drop();show();}}});
   show();}catch(error){remove(error);}}
 seat.addEventListener('click',async()=>{if(loading)return;if(room&&!room.state().seated){room.sitDown();return;}if(!room){loading=true;show();await open();loading=false;if(room)show();}if(room&&free())room.getUp();});
 for(const type of ['pointerenter','focus'])seat.addEventListener(type,()=>{if(!room)open();});
 // Nobody falls by walking: the hole and the door each wait for this button or a fresh press of Space (controls.js).
 const go=()=>{room?.jump();layer.querySelector('.room-view').focus({preventScroll:true});};rise.addEventListener('click',()=>{if(room?.state().chat)room.talk();else room?.rise();layer.querySelector('.room-view').focus({preventScroll:true});});jump.addEventListener('click',e=>{if(!hops())go();else if(!e.detail){room.hop(true);room.hop(false);}});
 // In the bounce house the same button is Space: tapped or held down.
 const hops=()=>room?.state().spot==='hop',let_=()=>room?.hop(false);
 jump.addEventListener('pointerdown',e=>{if(!hops())return;e.preventDefault();jump.setPointerCapture(e.pointerId);room.hop(true);});for(const type of ['pointerup','pointercancel','lostpointercapture'])jump.addEventListener(type,let_);jump.addEventListener('contextmenu',e=>{if(hops())e.preventDefault();});
 // While the room has the mouse nothing can be clicked, so a key sits down too, wherever the button shows.
 document.addEventListener('pointerlockchange',show);
 addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.repeat||e.metaKey||e.altKey)return;const s=room?.state();if(s&&!s.seated&&!s.busy&&s.near){e.preventDefault();room.sitDown();}});
 // Seeing yourself from behind, or seeing through your own eyes.
 const look=()=>{const s=room?.state();if(!s||s.seated)return;const on=room.look();eyes.setAttribute('aria-pressed',on);};
 eyes.addEventListener('click',look);
 addEventListener('keydown',e=>{if(e.code!=='KeyT'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;room?.talk();});
 addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;look();});
 const timer=setInterval(()=>{if(!document.hidden&&(!room||room.state().seated&&!room.state().busy))show();},150);show();
 return {get room(){return room;}};
}
