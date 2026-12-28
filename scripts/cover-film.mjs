// Printed iridescent cover art, shown before or without the live foil (shared/book/foil.js).
const film=['#BAD6B5','#CBEBDD','#CDD0F9','#E6CFF6','#FFC9EB','#FFF0F1','#EEF3CF'];
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const threshold=(x,y)=>(bayer[(y%4)*4+x%4]+.5)/16;
// Paint a w by h field in cell-sized pixels, merging equal neighbours into one path per color.
function paint(x0,y0,w,h,cell,pick,opacity=1){
 const runs=new Map();
 for(let j=0;j<h/cell;j++)for(let i=0;i<w/cell;){
  const color=pick(i,j);let end=i+1;while(end<w/cell&&pick(end,j)===color)end++;
  if(color)runs.set(color,(runs.get(color)||'')+`M${x0+i*cell} ${y0+j*cell}h${(end-i)*cell}v${cell}h-${(end-i)*cell}z`);
  i=end;
 }
 return [...runs].map(([color,d])=>`<path d="${d}" fill="${color}" fill-opacity="${opacity}"/>`).join('');
}
export function coverFilm(x,y,w,h){
 return paint(x,y,w,h,2,(i,j)=>{
  const t=(i*.9+j*.65)/58+.42*Math.sin(j/19+i/37)+.3*Math.sin(i/15-j/27)+2,position=(t%1)*film.length,index=Math.floor(position);
  return film[(index+(position-index>threshold(i,j)?1:0))%film.length];
 });
}
