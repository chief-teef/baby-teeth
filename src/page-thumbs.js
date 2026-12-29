// Small live pictures of pages, for the page strip and the My entries shelf. They never change the entry.
import {renderNotebook} from '../shared/notebook-renderer.js';
import {entryPages} from '../shared/notebook-format.js';
const small=new Map();
export async function smallImage(source,width=360){
 if(typeof source==='string'&&small.has(source))return small.get(source);
 const work=(async()=>{const url=typeof source==='string'?source:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(source);});
  const image=new Image();image.src=url;await image.decode();const ratio=Math.min(1,width/image.naturalWidth),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.8);})();
 if(typeof source==='string'){small.set(source,work);work.catch(()=>small.delete(source));if(small.size>240)small.delete(small.keys().next().value);}
 return work;
}
// photo(src) returns what smallImage should read: the local data URL, or a promise of a blob for an online photo.
export async function pagePicture(entry,pageIndex=0,{color,photo=src=>src}={}){
 const frame=document.createElement('span'),template=document.createElement('template');frame.className='page-thumb';frame.inert=true;frame.setAttribute('aria-hidden','true');
 template.innerHTML=`<article class="notebook-page">${renderNotebook(entry,'',{pageIndex})}</article>`;
 await Promise.all([...template.content.querySelectorAll('img')].map(async image=>{const src=image.getAttribute('src');image.removeAttribute('src');image.removeAttribute('srcset');try{image.src=await smallImage(await photo(src));}catch{image.style.visibility='hidden';}}));
 if(color)template.content.firstChild.style.setProperty('--page-color',color);frame.append(template.content);return frame;
}
export function mountPageStrip({root,getEntry,getColor,onPick,onAdd}){
 const made=new Map();let timer,generation=0;const add=document.createElement('button');add.id='add-page';add.textContent='+ Page';add.setAttribute('aria-label','Add a page');add.onclick=onAdd;
 const papers=()=>[...document.querySelectorAll('#stage .paper-page:not(.candidate-page)')];
 function mark(){const middle=innerHeight/2;let best=null,distance=Infinity;for(const paper of papers()){const r=paper.getBoundingClientRect(),d=middle<r.top?r.top-middle:middle>r.bottom?middle-r.bottom:0;if(d<distance){distance=d;best=paper.dataset.pageId;}}for(const [id,item] of made)if(id===best)item.button.setAttribute('aria-current','page');else item.button.removeAttribute('aria-current');}
 async function draw(){const turn=++generation,entry=getEntry(),pages=entryPages(entry),color=getColor(),live=new Set(pages.map(page=>page.id));for(const [id,item] of made)if(!live.has(id)){item.button.remove();made.delete(id);}
  pages.forEach((page,index)=>{let item=made.get(page.id);if(!item){const button=document.createElement('button'),label=document.createElement('b');button.className='page-pick';button.append(label);button.onclick=()=>onPick(page.id);item={button,label};made.set(page.id,item);}item.label.textContent=index+1;item.button.setAttribute('aria-label',`Go to page ${index+1}`);if(root.children[index]!==item.button)root.insertBefore(item.button,root.children[index]||null);});
  root.append(add);mark();
  for(const [index,page] of pages.entries()){const item=made.get(page.id),look=color+index+(index?'':entry.title+(entry.dateText||''))+JSON.stringify(page.elements);if(item.look===look)continue;const picture=await pagePicture(entry,index,{color}).catch(()=>null);if(turn!==generation)return;if(!picture)continue;item.look=look;item.button.querySelector('.page-thumb')?.remove();item.button.prepend(picture);}
 }
 let frame=0;addEventListener('scroll',()=>{frame||=requestAnimationFrame(()=>{frame=0;mark();});},{passive:true});
 // Pictures wait for a pause, so writing and dragging never pay for them.
 return {refresh(now=false){clearTimeout(timer);timer=setTimeout(draw,now?0:500);}};
}
