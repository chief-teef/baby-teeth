// Jumping and ducking: what Space and Control (or C, or the buttons) ask for, and the plain jump off any floor. No keys and no drawing in here.
// In the giant bounce house the floor does the throwing (bounce.js); there this only says what is asked for.
// Metres and seconds: how high and how long a jump is, how early the next press may come, how short a tap is, how long getting down takes, and from when on Space counts as held.
export const TALL=.55,LONG=.65,SOON=.12,TAP=.3,DOWN=.15,HELD=.25;
const G=8*TALL/LONG**2,V=G*LONG/2,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function createHop(){
 // soon: how long a press still counts; ask: a press the bounce house has yet to answer; since: how long Space has been down.
 // low: a duck key is down, and for how long (lowFor); latch: a tap keeps you down; was: so it was before this press; hush: a jump came after it and goes first.
 let high=0,speed=0,up=false,soon=0,ask=false,held=false,since=0,low=false,lowFor=0,latch=false,was=false,hush=false,duck=0;
 const clear=()=>{held=low=latch=was=hush=ask=false;soon=0;};
 function space(on){held=on;if(!on)return;since=0;soon=SOON;ask=hush=true;latch=false;/* a duck key let go after this is no tap */lowFor=TAP;was=false;}
 // tap: false when the press was part of a shortcut or its end got lost; then nothing changes.
 function crouch(on,tap=true){if(on){if(low)return;low=true;lowFor=0;was=latch;hush=ask=false;soon=0;/* a held Space is over, until pressed anew */since=-1e9;}else if(low){low=false;latch=tap?lowFor<TAP&&!was:was;}}
 return {space,crouch,clear,
  // Everything back on the floor at once.
  stop(){clear();high=speed=duck=0;up=false;},
  // The window lost you: whatever is held no longer is.
  lose(){held=false;crouch(false,false);},
  // Where a jump has you by now, exactly, however the time is cut into frames. pit: inside the giant bounce house; sat: sitting down, so nothing is asked.
  step(dt,{pit=false,sat=false}={}){if(sat)clear();if(held)since+=dt;if(low)lowFor+=dt;
   if(pit){high=speed=soon=0;up=false;if(!ask&&!held)hush=false;}
   else{ask=false;for(let left=dt;;){if(!up){if(!soon)break;soon=0;up=true;speed=V;}
     const T=(speed+Math.sqrt(speed*speed+2*G*high))/G;if(T>left){high+=speed*left-G*left*left/2;speed-=G*left;soon=Math.max(0,soon-left);break;}
     left-=T;soon=T>=soon?0:soon-T;high=speed=0;up=false;}
    if(!up)hush=false;}
   const to=(low||latch)&&!hush?1:0;duck=to?Math.min(1,duck+dt/DOWN):Math.max(0,duck-dt/DOWN);},
  // high: metres off the floor; air: how much of you is, 0 to 1; duck: how far down you are, 0 to 1.
  get high(){return high;},get air(){return ease(high/.2);},get duck(){return ease(duck);},get low(){return (low||latch)&&!hush;},
  // For the bounce house: a press to answer (used() once it is), and Space held down for real.
  get ask(){return ask;},used(){ask=false;},get long(){return held&&since>=HELD;}};}
