export const PAPER_COLORS=Object.freeze({cream:'#F6F2DC',blush:'#F9DFE8',mint:'#E3EDCF',blue:'#DDEBF0',lavender:'#EBE2F2'});
export const orderedEntries=entries=>[...entries].sort((a,b)=>Date.parse(a.publishedAt||a.cloud?.publishedAt||a.created)-Date.parse(b.publishedAt||b.cloud?.publishedAt||b.created)||a.id.localeCompare(b.id));
export const paperColor=index=>Object.values(PAPER_COLORS)[((index%5)+5)%5];
// The book is numbered straight through from the oldest entry. Page numbers are derived
// from order and never stored; an unknown earlier page count gives null, not a guess.
export function firstPageNumber(entries,id,countOf){let next=1;for(const entry of orderedEntries(entries)){if(entry.id===id)return next;const count=countOf(entry);if(!Number.isSafeInteger(count)||count<1)return null;next+=count;}return null;}
