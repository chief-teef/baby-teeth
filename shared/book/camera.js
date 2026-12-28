import {PROPS,worldSize} from './sizes.js';
// The desk is laid out in book units (see sizes.js) and scaled once, so every object keeps its true size beside the book.
export const HUDDLE=['po','figurine','dipsy','tinky'];
const BOOK_W=1912,BOOK_H=1280,RAIL=72;
export function deskLayout(width,height){
 const tall=width/height<.95,kinds=Object.keys(PROPS),world=Object.fromEntries(kinds.map(k=>[k,worldSize(k)])),at={};let cam,book,paw;
 const huddle=(x,y,dx,dy)=>HUDDLE.forEach((k,i)=>{at[k]=[x+i*dx,y+(HUDDLE.length-1-i)*dy+world.tinky[1]-world[k][1]];});
 if(tall){
  // Portrait: two shelves of things above the open book and two below it.
  cam=Math.min(width/2030,(height-RAIL-12)/3560,.72);const W=width/cam,H=(height-RAIL)/cam,spare=Math.max(0,H-3560),pad=30+spare*.12,left=(W-2030)/2;
  huddle(left+30,pad,58,48);at.jar=[left+640,pad+20];at.grinder=[left+1150,pad+250];at.note=[left+1590,pad+40];
  at.thomas=[left+560,pad+800+spare*.1];at.muscle=[left+1080,pad+720+spare*.1];at.hotrod=[left+1110,pad+960+spare*.1];
  book={x:(W-BOOK_W)/2,y:pad+1170+spare*.3};const low=book.y+BOOK_H;
  at.mp3=[left+1520,low+80+spare*.12];at.lighter=[left+60,low+70+spare*.12];at.geekbar=[left+320,low+80+spare*.12];at.pipe=[left+800,low+110+spare*.12];
  at.ashtray=[left+420,low+530+spare*.25];paw=pad+960+spare*.1;
 }else{
  cam=Math.min(width/2904,(height-RAIL-16)/1665,.9);
  // When the menu reaches under the side columns, everything has to end above it.
  if((width-478)/2<900*cam)cam=Math.min(cam,(height-RAIL-8)/1850);const W=width/cam,H=(height-RAIL)/cam,spare=Math.max(0,H-1665),side=(W-BOOK_W)/2;
  book={x:side,y:20+spare*.35};const low=book.y+BOOK_H,l=(side-484)*.2,r=W-484-(side-484)*.2;
  huddle(l+4,book.y-14,56,92);at.jar=[l+16,book.y+712];at.grinder=[l+10,low+72];
  at.hotrod=[Math.min(l+410,side+40),low+14];at.thomas=[l+392,low+166];
  at.note=[side+410,low+3];at.pipe=[side+810,low+18];
  at.geekbar=[r+34,book.y-2];at.lighter=[r+296,book.y+14];at.mp3=[r+14,book.y+452];at.muscle=[side+1385,low+6];at.ashtray=[W-884,low+92];paw=book.y+1440;
 }
 const sizes={},positions={};for(const k of kinds){const [w,h]=sizes[k]=world[k].map(v=>v*cam);positions[k]={x:Math.max(2,Math.min(width-w-2,at[k][0]*cam)),y:Math.max(2,Math.min(height-h-4,at[k][1]*cam))};}
 return {scale:cam*2,cam,compact:sizes.mp3[0]<200,positions,sizes,book:{x:book.x*cam,y:book.y*cam},frame:{x:book.x*cam,y:book.y*cam,width:BOOK_W*cam,height:BOOK_H*cam},paw:paw*cam};
}
// Open or closed, the book keeps one scale: nothing else on the desk could stay true to it otherwise.
export function fitCamera(width,height,open=true){const {cam,book}=deskLayout(width,height);return {scale:cam,x:book.x-(open?0:462*cam),y:book.y};}
export function focusCamera(width,height,side,oneToOne=false){
 const padding=width>=768?24:12,scale=oneToOne?1:Math.min((width-padding*2)/900,1.2);
 return {scale,x:padding-(side==='left'?44:968)*scale,y:52-40*scale};
}
export function inversePoint(event,element,scale){const r=element.getBoundingClientRect();return {x:(event.clientX-r.left)/scale,y:(event.clientY-r.top)/scale};}
export function clampBook(x,y,camera,width,height,open){const w=(open?1912:988)*camera.scale,h=1280*camera.scale,left=camera.x+(open?0:924*camera.scale);return {x:Math.max(120-left-w,Math.min(width-120-left,x)),y:Math.max(120-camera.y-h,Math.min(height-120-camera.y,y))};}
export function safeViewport(root){const style=getComputedStyle(root),left=parseFloat(style.getPropertyValue('--safe-left'))||0,right=parseFloat(style.getPropertyValue('--safe-right'))||0,top=parseFloat(style.getPropertyValue('--safe-top'))||0,bottom=parseFloat(style.getPropertyValue('--safe-bottom'))||0;return {width:root.clientWidth-left-right,height:root.clientHeight-top-bottom,left,top,right,bottom};}
