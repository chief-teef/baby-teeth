// Cuts the glass tiles for the bathtub room out of the author's picture: node scripts/room/bath-tiles.mjs path/to/bathtub-cats-teeth.webp
// Writes shared/book/room/bath-tiles.webp: 16 tiles of 256, four across. Only whole tiles that nothing stands in front of; bath.js turns them at random.
import sharp from 'sharp';
const P=process.argv[2],OUT=process.argv[3]||'shared/book/room/bath-tiles.webp',S=256;if(!P)throw Error('Which picture?');
const X=[25,160,290,425,552,688],W=128,ROWS=[[0,94],[102,120],[230,120]],hidden=new Set(['2,3','2,4']),IN=9,list=[];
ROWS.forEach(([t,h],r)=>X.forEach((l,c)=>{if(!hidden.has(r+','+c))list.push({left:l+IN,top:t+(r?IN:2),width:W-IN*2,height:h-IN-(r?IN:2)});}));
if(list.length!==16)throw Error('Not 16 tiles');
const parts=await Promise.all(list.map(async(box,i)=>({input:await sharp(await sharp(P).removeAlpha().extract(box).median(3).blur(.8).png().toBuffer()).resize(S,S,{fit:'fill',kernel:'cubic'}).png().toBuffer(),left:i%4*S,top:(i>>2)*S})));
await sharp({create:{width:S*4,height:S*4,channels:3,background:'#000'}}).composite(parts).webp({quality:82}).toFile(OUT);
