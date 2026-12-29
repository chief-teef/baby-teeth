// Gathers the blog's own desk art into one picture (desk.webp) and its real layout into desk.json. Run after desk art or layout changes.
import sharp from 'sharp';import fs from 'node:fs';import {deskLayout} from '../../shared/book/camera.js';import {PROPS} from '../../shared/book/sizes.js';
const d='shared/book/room/',art=n=>`public/book/${n}.png`,W=3900,H=2330,layout=deskLayout(W/2,H/2+84),cam=layout.cam;
const stack=async(w,h,parts)=>sharp({create:{width:w,height:h,channels:4,background:'#0000'}}).composite(parts.map(([n,top])=>({input:art(n),left:0,top}))).png().toBuffer();
const special={grinder:await stack(92,92,[['grinder',0],['grinder-top',0]]),lighter:await stack(47,97,[['lighter-lid',0],['lighter',18]])};
const at={},tiles=[],pad=6;
const top=await sharp({create:{width:975,height:583,channels:4,background:'#000'}}).composite([{input:await sharp(art('desk-wood')).ensureAlpha().toBuffer(),tile:true,top:0,left:0}]).png().toBuffer();tiles.push({input:top,left:0,top:0});at.wood=[0,0,975,583];
const place=async(n,x,y)=>{const input=special[n]??await sharp(art(n==='cover'?'front-cover':n)).png().toBuffer(),m=await sharp(input).metadata();tiles.push({input,left:x,top:y});at[n]=[x,y,m.width,m.height];return x+m.width+pad;};
let x=await place('cover',0,590),start=x;
for(const [y,row] of [[590,['mp3','jar','jester','teeth','tulip','bear','cat']],[794,['egg','narwhal','pipe','ashtray','geekbar']],[912,['grinder','lighter','cub','muscle','hotrod']]]){x=start;for(const n of row)x=await place(n,x,y);if(x>1030)throw Error('row too wide '+x);}
for(const [n,c,px] of [['paper','#e9dfc0',900],['green','#2f6b48',930]]){tiles.push({input:{create:{width:24,height:24,channels:4,background:c}},left:px,top:950});at[n]=[px+8,958,8,8];}
await sharp({create:{width:1024,height:1024,channels:4,background:'#0000'}}).composite(tiles).webp({lossless:true}).toFile(d+'desk.webp');
// Everything in metres-to-be: x and y run 0..1 across the desk width, from its back left corner.
const u=v=>v/cam/W,items=Object.entries(PROPS).map(([n,p])=>{const [px,py]=[layout.positions[n].x,layout.positions[n].y],[w,h]=layout.sizes[n];return {n,uv:at[n],x:u(px),y:u(py),w:u(w),h:u(h),stand:!!p.tall};});
fs.writeFileSync(d+'desk.json',JSON.stringify({ratio:H/W,wood:at.wood,cover:at.cover,paper:at.paper,green:at.green,book:{w:988/W,h:1280/W,y:u(layout.book.y)},items}));console.log(items.map(i=>i.n+(i.stand?' stands':' lies')).join(', '),fs.statSync(d+'desk.webp').size>>10,'KB');
