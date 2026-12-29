// "My entries": every entry in one place, whether it is open on this computer, saved online, on the blog or in the trash.
import {entryLabel,entryPages} from '../shared/notebook-format.js';
import {parseMediaPath} from '../shared/document.js';
import {pagePicture} from './page-thumbs.js';
export function mountEntryShelf({root,dialog,getLocal,getOnline,getActiveId,isSignedIn,colorOf,stateOf,fetchEntry,fetchPhoto,onOpen,onOpenOnline,onLifecycle}){
 const cards=new Map(),pictures=new Map(),waiting=[];let filter='all',running=0,openMenu=null;
 const newCard=root.querySelector('.new-card'),note=dialog.querySelector('.shelf-note'),filters=[...dialog.querySelectorAll('[data-filter]')];
 filters.forEach(button=>button.onclick=()=>{filter=button.dataset.filter;openMenu=null;refresh();});
 dialog.addEventListener('close',()=>{openMenu=null;});
 function items(){const online=new Map((getOnline()||[]).map(entry=>[entry.id,entry])),local=getLocal(),known=new Set(local.map(entry=>entry.id));
  return [...local.map(entry=>({id:entry.id,local:entry,online:online.get(entry.id),time:entry.cloud?.publishedAt||online.get(entry.id)?.publishedAt||entry.created})),...[...online.values()].filter(entry=>!known.has(entry.id)).map(entry=>({id:entry.id,online:entry,time:entry.publishedAt||entry.updatedAt}))]
   .map(item=>({...item,status:item.local?.cloud?.status==='trashed'?'trashed':item.online?.status||item.local?.cloud?.status||'draft'})).sort((a,b)=>new Date(b.time||0)-new Date(a.time||0));}
 const shown=item=>filter==='trash'?item.status==='trashed':item.status!=='trashed'&&(filter==='all'||(filter==='blog')===(item.status==='published'));
 function pump(){while(running<3&&waiting.length){running++;waiting.shift()().catch(()=>{}).finally(()=>{running--;pump();});}}
 function picture(item,card){const key=item.local?`${item.local.localVersion||0}:${item.local.title}:${colorOf(item)}`:`${item.online.revision}:${colorOf(item)}`;if(card.pictureKey===key)return;card.pictureKey=key;
  const place=node=>{if(card.pictureKey!==key)return;card.frame.replaceChildren(node);};
  if(item.local){pagePicture(item.local,0,{color:colorOf(item)}).then(place,()=>{});return;}
  const id=item.id+key;if(pictures.has(id)){place(pictures.get(id).cloneNode(true));return;}
  waiting.push(async()=>{if(!dialog.open||!card.node.isConnected){card.pictureKey=null;return;}try{const entry=await fetchEntry(item.id),node=await pagePicture(entry,0,{color:colorOf(item),photo:src=>{if(!parseMediaPath(src))throw Error('Invalid online photo reference.');return fetchPhoto(src);}});pictures.set(id,node);place(node.cloneNode(true));card.pages=entryPages(entry).length;}catch{card.pictureKey=null;}});pump();
 }
 function make(id){const node=document.createElement('div'),open=document.createElement('button'),frame=document.createElement('span'),name=document.createElement('span'),state=document.createElement('small'),more=document.createElement('button'),actions=document.createElement('div');
  node.className='shelf-card';open.className='entry';open.dataset.entry=id;frame.className='card-picture';name.className='card-name';more.className='card-more';more.textContent='•••';actions.className='card-actions';open.append(frame,name,state);node.append(open,more,actions);
  more.onclick=()=>{openMenu=openMenu===id?null:id;refresh();};return {node,open,frame,name,state,more,actions};}
 function refresh(){if(!dialog.open)return;filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===filter)));newCard.hidden=filter==='trash'||filter==='blog';
  const list=items().filter(shown),live=new Set(list.map(item=>item.id));for(const [id,card] of cards)if(!live.has(id)){card.node.remove();cards.delete(id);}
  let at=newCard.nextElementSibling;for(const item of list){let card=cards.get(item.id);if(!card){card=make(item.id);cards.set(item.id,card);}if(card.node===at)at=at.nextElementSibling;else root.insertBefore(card.node,at);
   const label=entryLabel(item.local||item.online),trashed=item.status==='trashed',current=item.id===getActiveId();card.name.textContent=label;card.state.textContent=trashed?'In the trash':item.local?stateOf(item.local):item.status==='published'?'On the blog':'Draft';card.node.dataset.place=item.status==='published'?'blog':'draft';
   card.open.classList.toggle('selected',current);if(current)card.open.setAttribute('aria-current','true');else card.open.removeAttribute('aria-current');card.open.disabled=trashed;card.open.onclick=()=>item.local?onOpen(item.id):onOpenOnline(item.id);
   const actions=[];if(item.online&&item.local&&!trashed)actions.push(['Open the online copy',()=>onOpenOnline(item.id)]);if(item.online)actions.push(trashed?['Restore as draft',()=>onLifecycle(item.online)]:['Move to trash',()=>onLifecycle(item.online)]);
   const menuOpen=openMenu===item.id;card.more.hidden=!actions.length;card.more.setAttribute('aria-label',`Options for ${label}`);card.more.setAttribute('aria-expanded',String(menuOpen));card.actions.hidden=!menuOpen;if(menuOpen)card.actions.replaceChildren(...actions.map(([text,run])=>{const button=document.createElement('button');button.textContent=text;button.onclick=run;return button;}));
   picture(item,card);}
  note.textContent=!isSignedIn()?'Sign in to see the entries you saved online.':getOnline()===null?'Looking for your online entries…':list.length?'':filter==='trash'?'The trash is empty.':'Nothing here yet.';
 }
 return {refresh};
}
