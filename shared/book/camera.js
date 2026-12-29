import {PROPS,worldSize} from './sizes.js';
// The desk is laid out in book units (see sizes.js) and scaled once, so every object keeps its true size beside the book.
// This is the far view: the whole desk with room between things. bookView moves the camera in to read.
export const TOYS=['cat','jester','narwhal','egg','bear','cub','tulip','teeth'];
const BOOK_W=1912,BOOK_H=1280,RAIL=72,WIDE=[3900,2330],TALL=[2400,4300];
export function deskLayout(width,height){
 const tall=width/height<.95,kinds=Object.keys(PROPS),world=Object.fromEntries(kinds.map(k=>[k,worldSize(k)])),at={},[dw,dh]=tall?TALL:WIDE;let book,paw;
 const cam=Math.min(width/dw,(height-RAIL-12)/dh,.9),W=width/cam,H=(height-RAIL)/cam,sx=Math.max(0,W-dw),sy=Math.max(0,H-dh);
 // Standing figures share a floor line, so each whole body shows.
 const stand=(k,x,floor)=>{at[k]=[x,floor-world[k][1]];};
 if(tall){
  // Portrait: two rows of things above the open book and two below it.
  const l=sx*.5,g=sy*.2;
  [['jester',60],['tulip',460],['bear',800],['cub',1260],['cat',1620]].forEach(([k,x])=>stand(k,l+x,g*.5+660));
  at.jar=[l+110,g+800];at.grinder=[l+720,g+1040];at.narwhal=[l+1240,g+800];at.hotrod=[l+1890,g+840];at.muscle=[l+1500,g+1290];paw=g+1270;
  book={x:(W-BOOK_W)/2,y:g*1.6+1570};const low=book.y+BOOK_H+g*.6;
  at.lighter=[l+130,low+150];at.geekbar=[l+500,low+130];at.pipe=[l+990,low+220];at.mp3=[l+1800,low+120];at.ashtray=[l+530,low+840];at.teeth=[l+40,low+760];at.egg=[l+1480,low+970];
 }else{
  const l=sx*.22,r=W-994-sx*.22,g=sy*.4;
  book={x:(W-BOOK_W)/2,y:300+g};const low=book.y+BOOK_H;
  stand('jester',l+90,g+620);stand('tulip',l+580,g+620);stand('bear',l+80,g+1200);stand('cub',l+560,g+1200);
  at.jar=[l+90,low-250];at.grinder=[l+610,low-130];at.hotrod=[l+140,low+500];at.narwhal=[l+640,low+365];
  at.pipe=[book.x+330,low+270];at.cat=[book.x+1070,low+200];
  at.geekbar=[r+170,g+120];at.lighter=[r+610,g+140];at.egg=[r+30,g+790];at.mp3=[r+500,g+700];at.muscle=[r+560,low-40];at.ashtray=[r-330,low+310];at.teeth=[r+40,low-320];paw=low+400;
 }
 const sizes={},positions={};for(const k of kinds){const [w,h]=sizes[k]=world[k].map(v=>v*cam);positions[k]={x:Math.max(2,Math.min(width-w-2,at[k][0]*cam)),y:Math.max(2,Math.min(height-h-4,at[k][1]*cam))};}
 return {scale:cam*2,cam,compact:sizes.mp3[0]<125,positions,sizes,book:{x:book.x*cam,y:book.y*cam},frame:{x:book.x*cam,y:book.y*cam,width:BOOK_W*cam,height:BOOK_H*cam},paw:paw*cam};
}
// Where the camera goes to read: the whole spread (or the closed cover) as large as the window allows, above the menu.
// A view maps the desk plane to the screen as plane*s+(x,y); the desk itself is the identity view.
export function bookView(width,height,open,{cam,x,y}){const w=(open?BOOK_W:988)*cam,h=BOOK_H*cam,pad=width>=768?28:8,room=height-RAIL-20,s=Math.max(1,Math.min((width-pad*2)/w,room/h)),left=x+(open?0:924*cam);return {s,x:width/2-s*(left+w/2),y:8+(room-h*s)/2-s*y};}
// Zoomed by hand, the desk may slide only a little past its edge.
export function clampView({s,x,y},width,height){const mx=Math.min(80,(s-1)*width*.3),my=Math.min(80,(s-1)*height*.3);return {s,x:Math.max(width*(1-s)-mx,Math.min(mx,x)),y:Math.max(height*(1-s)-my,Math.min(my,y))};}
// Open or closed, the book keeps one scale on the desk: nothing else could stay true to it otherwise.
export function fitCamera(width,height,open=true){const {cam,book}=deskLayout(width,height);return {scale:cam,x:book.x-(open?0:462*cam),y:book.y};}
export function focusCamera(width,height,side,oneToOne=false){
 const padding=width>=768?24:12,scale=oneToOne?1:Math.min((width-padding*2)/900,1.2);
 return {scale,x:padding-(side==='left'?44:968)*scale,y:52-40*scale};
}
export function inversePoint(event,element,scale){const r=element.getBoundingClientRect();return {x:(event.clientX-r.left)/scale,y:(event.clientY-r.top)/scale};}
export function clampBook(x,y,camera,width,height,open){const w=(open?1912:988)*camera.scale,h=1280*camera.scale,left=camera.x+(open?0:924*camera.scale);return {x:Math.max(120-left-w,Math.min(width-120-left,x)),y:Math.max(120-camera.y-h,Math.min(height-120-camera.y,y))};}
export function safeViewport(root){const style=getComputedStyle(root),left=parseFloat(style.getPropertyValue('--safe-left'))||0,right=parseFloat(style.getPropertyValue('--safe-right'))||0,top=parseFloat(style.getPropertyValue('--safe-top'))||0,bottom=parseFloat(style.getPropertyValue('--safe-bottom'))||0;return {width:root.clientWidth-left-right,height:root.clientHeight-top-bottom,left,top,right,bottom};}
