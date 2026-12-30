// The way from the desk into the endless room, and back. Used by the public blog only (blog/src/reader.js), never by the studio.
// Nothing of the room is loaded until the button is pointed at or pressed. If anything is missing or breaks, the journal comes back and the button goes.
const HTML=`<canvas class="room-view" hidden tabindex="0" role="application" aria-label="An endless room with cloud walls, purple grass and the bbyteeth desk. A doorway in the right-hand wall leads down a hall to a room with a bounce house and a hole in the floor. The bounce house has a spiral door; in front of it, Space jumps through, into a giant bounce house where holding Space bounces you higher each time, until you fly out of the top. Beside the hole, Space jumps in; down there, pink steps climb a hill to a white door, and Space goes through it, back to the desk. Past both doorways a DJ stands at the turntables by the right-hand wall; near him, Space makes him say something, and again for the next thing. Further down the same wall, a doorway leads down a hallway of swirled glass tiles to a bathroom of the same tiles with a giant bathtub, where two cats swim slowly round and teeth bob on blue and pink water, two more cats doze on the edge, and a faucet with two knobs stands at the far end. The doorway in the left-hand wall leads to a room of bubbles, and its EXIT door to a big dark room with a table and four chairs in the middle; beside a chair, Space sits down at the table, and Space or a walking key gets up again. W A S D or the arrow keys walk and turn, Shift goes faster. Click to look around with the mouse, or drag. V switches between seeing the person you walk as and seeing through their eyes; stand still and look around to see their face. F sits down when you are near the desk. Escape frees the mouse, then sits down."></canvas>
<div class="room-hint"><span class="room-keys">Walk with W A S D or the arrow keys · click or drag to look around · V for your own eyes</span><span class="room-touch">Walk with the arrows · drag to look around</span><br>turn around and keep walking</div>
<div class="room-pad"><button type="button" data-k="KeyW" aria-label="Walk forward">↑</button><button type="button" data-k="KeyS" aria-label="Walk backward">↓</button><button type="button" class="room-eyes" aria-pressed="false" aria-label="See through their eyes">V</button></div>
<button type="button" class="room-seat" hidden>Get up</button>
<button type="button" class="room-jump" hidden></button>
<div class="room-say" role="status" aria-live="polite" hidden></div>
<div class="room-dark" hidden></div>`;
export function mountRoomButton(root,scene,{base='/'}={}){
 if(!window.WebGL2RenderingContext||!window.DecompressionStream)return null;
 const layer=document.createElement('div');layer.className='room-layer';layer.innerHTML=HTML;document.body.append(layer);
 const seat=layer.querySelector('.room-seat'),pad=layer.querySelector('.room-pad'),hint=layer.querySelector('.room-hint'),eyes=layer.querySelector('.room-eyes'),jump=layer.querySelector('.room-jump'),dark=layer.querySelector('.room-dark'),say=layer.querySelector('.room-say'),touch=matchMedia('(pointer:coarse)');
 let room=null,loading=false,events=null,losses=0,code=null,wasSeated=true;
 const get=()=>code||=import('./room.js').catch(error=>{code=null;throw error;});
 // Reading fills the window with the book, so the button waits until you are back at the whole desk.
 const free=()=>scene.controller.camera==='desk'&&['closed','open-idle'].includes(scene.controller.state)&&!root.querySelector('.book-contents:not([hidden]),.compact.awake');
 function show(){const s=room?.state(),up=!!s&&!s.seated;eyes.setAttribute('aria-pressed',!!s?.eyes&&up);layer.classList.toggle('up',up&&!s.busy);
  seat.textContent=loading?'Getting up…':up?document.pointerLockElement?'Press F to sit down':'Sit at the desk':'Get up';const hide=!!s?.busy||(up?!s.near:!free());if(seat.hidden!==hide)seat.hidden=hide;
  const spot=up&&!s.busy?s.spot:'';if(jump.hidden!==!spot)jump.hidden=!spot;if(spot)jump.textContent=spot==='talk'?touch.matches?'Talk':'Press Space to talk':spot==='sit'||spot==='stand'?touch.matches?spot==='sit'?'Sit down':'Stand up':'Press Space to '+(spot==='sit'?'sit down':'stand up'):spot==='hop'?touch.matches?'Hold to bounce out':'Hold Space to bounce higher and get out':(touch.matches?'':'Press Space to ')+(spot==='portal'?touch.matches?'Jump in the portal':'jump in the portal':spot==='hole'?touch.matches?'Jump in the hole':'jump in the hole':touch.matches?'Back to the desk':'go back to the desk');
  const seated=!up&&!s?.busy;if(seated&&!wasSeated&&!seat.hidden)seat.focus({preventScroll:true});wasSeated=seated;}
 function drop(){events?.abort();events=null;const old=layer.querySelector('.room-view'),fresh=old.cloneNode();fresh.hidden=true;fresh.className='room-view';old.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();old.replaceWith(fresh);room=null;}
 function remove(error){console.warn('The room is not available here.',error);clearInterval(timer);loading=false;drop();layer.remove();}
 // Pointing at the button already prepares the room, so the press itself starts at once.
 let opening=null;const open=()=>opening||=build().finally(()=>{opening=null;});
 async function build(){events=new AbortController();try{
   const {createRoom}=await get();room=await createRoom({root,scene,base,canvas:layer.querySelector('.room-view'),pad,dark,say,hint,signal:events.signal,onChange:show,
    // A phone may take the picture away while the page is in the background; that is worth another try, twice.
    onBreak(error){if(++losses>2)remove(error);else{drop();show();}}});
   show();}catch(error){remove(error);}}
 seat.addEventListener('click',async()=>{if(loading)return;if(room&&!room.state().seated){room.sitDown();return;}if(!room){loading=true;show();await open();loading=false;if(room)show();}if(room&&free())room.getUp();});
 for(const type of ['pointerenter','focus'])seat.addEventListener(type,()=>{if(!room)open();});
 // Nobody falls by walking: the hole and the door each wait for this button or a fresh press of Space.
 const go=()=>{room?.jump();layer.querySelector('.room-view').focus({preventScroll:true});};jump.addEventListener('click',()=>{if(!hops())go();});
 // In the bounce house the same button is held down instead.
 const hops=()=>room?.state().spot==='hop',let_=()=>room?.hop(false);
 jump.addEventListener('pointerdown',e=>{if(!hops())return;e.preventDefault();jump.setPointerCapture(e.pointerId);room.hop(true);});for(const type of ['pointerup','pointercancel','lostpointercapture'])jump.addEventListener(type,let_);jump.addEventListener('contextmenu',e=>{if(hops())e.preventDefault();});
 addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!room?.state().spot||hops())return;e.preventDefault();go();});
 // While the room has the mouse nothing can be clicked, so a key sits down too, wherever the button shows.
 document.addEventListener('pointerlockchange',show);
 addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const s=room?.state();if(s&&!s.seated&&!s.busy&&s.near){e.preventDefault();room.sitDown();}});
 // Seeing yourself from behind, or seeing through your own eyes.
 const look=()=>{const s=room?.state();if(!s||s.seated)return;const on=room.look();eyes.setAttribute('aria-pressed',on);};
 eyes.addEventListener('click',look);
 addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;look();});
 const timer=setInterval(()=>{if(!document.hidden&&(!room||room.state().seated&&!room.state().busy))show();},150);show();
 return {get room(){return room;}};
}
