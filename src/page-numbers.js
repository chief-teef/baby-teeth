import {entryPages} from '../shared/notebook-format.js';
import {firstPageNumber} from '../shared/paper-colors.js';
// The online list carries pageCount for entries saved since page numbers arrived. Older ones
// are read once per revision and remembered for the session.
export function createPageNumbers(getEntry){
 const counts=new Map(),key=entry=>entry.id+':'+(entry.revision||entry.updatedAt);
 const countOf=entry=>entry.pageCount??counts.get(key(entry));
 return {
  // null when unknown. provisional: true only once published at this position.
  place(post,list,fresh){
   const prior=list?.find(entry=>entry.id===post.id);
   if(!list||!fresh||prior?.status==='trashed'||(post.cloud?.status||post.status)==='trashed')return null;
   const entries=list.filter(entry=>entry.status==='published'&&entry.id!==post.id);
   entries.push({...post,publishedAt:post.publishedAt||post.cloud?.publishedAt||prior?.publishedAt||new Date().toISOString()});
   const first=firstPageNumber(entries,post.id,countOf);
   return first===null?null:{first,provisional:prior?.status!=='published'};
  },
  async load(list){
   const missing=list.filter(entry=>entry.status==='published'&&!Number.isSafeInteger(countOf(entry)));
   for(let i=0;i<missing.length;i+=4)await Promise.all(missing.slice(i,i+4).map(async entry=>{
    try{const result=await getEntry(entry.id);if(!entry.revision||result.revision===entry.revision)counts.set(key(entry),entryPages(result.post).length);}catch{/* Unknown stays unnumbered. */}
   }));
   return missing.length>0;
  },
 };
}
