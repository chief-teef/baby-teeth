// Iridescent foil for the closed cover. Color depends on surface angle and light direction, like thin film.
// Light comes from the mouse, a touch, or device tilt; frames run only while the light is settling.
export const FOIL_WIDTH=224,FOIL_HEIGHT=296;
const FILM=['#A9D0AC','#BDE6DA','#BFC6F8','#DDC4F5','#FFB9E4','#FFE2E8','#E9EFC2'].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],STEPS=256,GLINTS=420,TILT_RANGE=24;
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
// Seeded so the creases and sparkles never change between visits.
const seeded=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
export function createFoilSurface(w=FOIL_WIDTH,h=FOIL_HEIGHT){
 const count=w*h,nx=new Float32Array(count),ny=new Float32Array(count),base=new Float32Array(count),dither=new Float32Array(count),random=seeded(77);
 const height=(x,y)=>9*Math.sin(x/31+1.3*Math.sin(y/47))+7*Math.sin(y/26-x/58+Math.sin(x/39))+2.2*Math.sin(x/11+y/17)+1.4*Math.sin(y/9-x/21);
 // Shallow facets give the soft crinkle of foil.
 const facets=Array.from({length:64},()=>[random()*w,random()*h,(random()-.5)*.34,(random()-.5)*.34]);
 // Each height serves its own pixel and its four neighbours, so work them all out once, with a border.
 const row=w+2,heights=new Float64Array(row*(h+2));for(let y=-1,j=0;y<=h;y++)for(let x=-1;x<=w;x++)heights[j++]=height(x,y);
 const fx=Float64Array.from(facets,f=>f[0]),fy=new Float64Array(facets.length);
 for(let y=0,i=0;y<h;y++){facets.forEach((f,k)=>{fy[k]=(f[1]-y)**2;});for(let x=0;x<w;x++,i++){
  let near=Infinity,at=0;for(let k=0;k<fx.length;k++){const dx=fx[k]-x,d=dx*dx+fy[k];if(d<near){near=d;at=k;}}
  const facet=facets[at],j=(y+1)*row+x+1;
  nx[i]=(heights[j+1]-heights[j-1])*.9+facet[2];ny[i]=(heights[j+row]-heights[j-row])*.9+facet[3];
  base[i]=(x*.8+y*.6)/190+heights[j]*.028+8;dither[i]=(BAYER[(y%4)*4+x%4]+.5)/16;
 }}
 const palette=Array.from({length:STEPS},(_,i)=>{const at=i/STEPS*FILM.length,a=FILM[Math.floor(at)],b=FILM[(Math.floor(at)+1)%FILM.length];return a.map((v,c)=>v+(b[c]-v)*(at%1));}).flat(),fade=Float64Array.from({length:2560},(_,i)=>Math.exp(-i/64)),across1=Float64Array.from({length:w},(_,x)=>x/w*2-1);
 const glints=Array.from({length:GLINTS},()=>({at:Math.floor(random()*count),x:random()*2-1,y:random()*2-1}));
 // Runs for every frame the light moves, so the inner loop allocates and calls as little as it can.
 return {render(pixels,lx,ly){
  for(let y=0,i=0,p=0;y<h;y++){const v=y/h*2-1;for(let x=0;x<w;x++,i++,p+=4){
   const u=across1[x],a=nx[i],b=ny[i],facing=a*lx+b*ly,phase=base[i]+facing*.55+(u*lx+v*ly)*.2+lx*.32+ly*.24;
   const color=Math.floor((phase-Math.floor(phase))*STEPS)%STEPS*3;
   // A broad soft streak of reflected light, bent by the creases.
   const rx=u-lx*.95+a*.8,ry=v-ly*.95+b*.8,across=rx*.85+ry*.4,along=ry*.85-rx*.4,lean=facing*.1,q=across*across*7+along*along*1.1,k=(q*64+.5)|0,d=k/64-q; // fade: exp(-q) from a table, exact to under a millionth of a colour step
   const light=(k<2560?fade[k]*(1+d*(1+d*(.5+d/6))):0)*.7+(dither[i]-.5)*.012,shade=1+(lean<-.06?-.06:lean>.04?.04:lean);
   let tone=palette[color]*shade;if(tone>255)tone=255;pixels[p]=tone+(255-tone)*light;
   tone=palette[color+1]*shade;if(tone>255)tone=255;pixels[p+1]=tone+(255-tone)*light;
   tone=palette[color+2]*shade;if(tone>255)tone=255;pixels[p+2]=tone+(255-tone)*light;
   pixels[p+3]=255;
  }}
  for(const g of glints){const power=1-Math.hypot(g.x-lx,g.y-ly)*3.2;if(power<=0)continue;const x=g.at%w,y=(g.at-x)/w,reach=power>.6?1:0;
   for(let d=-reach;d<=reach;d++)for(const [i,j] of d?[[x+d,y],[x,y+d]]:[[x,y]]){if(i<0||j<0||i>=w||j>=h)continue;const p=(j*w+i)*4,mix=d?power*.55:.45+power*.55;for(let c=0;c<3;c++)pixels[p+c]+=(255-pixels[p+c])*mix;}}
 }};
}
// Convert sensor angles to screen-relative sideways/forward tilt in degrees.
export function screenTilt(beta,gamma,angle){
 return ({90:[beta,-gamma],180:[-gamma,-beta],270:[-beta,gamma]})[(angle%360+360)%360]||[gamma,beta];
}
export function mountFoil(root,isLive,onTiltNeeded=()=>{}){
 const holder=root.querySelector('.cover-foil'),canvas=document.createElement('canvas'),context=canvas.getContext('2d');
 const none={refresh(){},canAsk:false,async enableTilt(){return false;},dispose(){}};
 if(!context)return none; // The printed cover art remains.
 canvas.width=FOIL_WIDTH;canvas.height=FOIL_HEIGHT;holder.append(canvas);
 const events=new AbortController(),options={signal:events.signal,passive:true},image=context.createImageData(FOIL_WIDTH,FOIL_HEIGHT);
 const rest={x:-.25,y:-.3};let x=rest.x,y=rest.y,targetX=x,targetY=y,ease=.16,frame=0,last=0,origin=null,sensorAt=-Infinity,askTimer=0,sensing=false;
 // Built on first draw: books that start open (posts, studio preview) never wait for it.
 let surface=null;const draw=()=>{surface??=createFoilSurface();surface.render(image.data,x,y);context.putImageData(image,0,0);};
 function tick(now){
  frame=0;if(!isLive())return;
  const amount=1-(1-ease)**clamp((now-last)/16.7,.5,4);last=now;x+=(targetX-x)*amount;y+=(targetY-y)*amount;
  const settled=Math.hypot(targetX-x,targetY-y)<.004;if(settled){x=targetX;y=targetY;ease=.16;}draw();
  if(!settled)frame=requestAnimationFrame(tick);
 }
 function wake(){if(frame||!isLive())return;last=performance.now();frame=requestAnimationFrame(tick);}
 function aim(nextX,nextY){if(!isLive())return;nextX=clamp(nextX,-1,1);nextY=clamp(nextY,-1,1);if(Math.hypot(nextX-targetX,nextY-targetY)<.012)return;targetX=nextX;targetY=nextY;ease=.16;wake();}
 function point(e){if(e.pointerType!=='mouse'&&performance.now()-sensorAt<600)return;const box=root.getBoundingClientRect();aim((e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1);}
 root.addEventListener('pointermove',point,options);root.addEventListener('pointerdown',point,options);
 function tilt(e){
  if(e.beta===null||e.gamma===null)return;
  if(!sensing){sensing=true;clearTimeout(askTimer);onTiltNeeded(false);}
  if(!isLive())return;
  const [side,forward]=screenTilt(e.beta,e.gamma,screen.orientation?.angle??window.orientation??0);
  // Start from however the device is held, drift toward a new grip, and restart when an angle wraps.
  if(!origin||Math.abs(side-origin[0])>70||Math.abs(forward-origin[1])>70)origin=[side,forward];
  origin[0]+=(side-origin[0])*.004;origin[1]+=(forward-origin[1])*.004;sensorAt=performance.now();
  aim(rest.x+(side-origin[0])/TILT_RANGE,rest.y+(forward-origin[1])/TILT_RANGE);
 }
 // Some browsers offer requestPermission yet deliver readings without it, so listen first and ask only if none arrive.
 const Sensor=window.DeviceOrientationEvent,canAsk=typeof Sensor?.requestPermission==='function'&&matchMedia('(pointer:coarse)').matches;
 window.addEventListener('deviceorientation',tilt,options);
 if(canAsk)askTimer=setTimeout(()=>onTiltNeeded(true),1000);
 screen.orientation?.addEventListener?.('change',()=>{origin=null;},options);
 // One slow glide of light on arrival shows that the cover is reflective.
 // Wait until the book has mounted: one that opens at once draws its cover later, when the browser is idle.
 let idle=0;queueMicrotask(()=>{if(events.signal.aborted)return;if(isLive()){x=.95;y=.7;ease=.045;draw();wake();}else idle=setTimeout(()=>{if(!surface)draw();},2500);});
 return {canAsk,
  async enableTilt(){let answer;try{answer=await Sensor.requestPermission();}catch{return false;}if(answer!=='granted'||events.signal.aborted)return false;origin=null;return true;},
  refresh(reduced){if(reduced){cancelAnimationFrame(frame);frame=0;x=targetX=rest.x;y=targetY=rest.y;draw();}else wake();},
  dispose(){clearTimeout(askTimer);clearTimeout(idle);cancelAnimationFrame(frame);frame=0;events.abort();canvas.remove();}};
}
