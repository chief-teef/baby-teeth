import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validatePost,cleanPost} from '../shared/document.js';
import {validateBook,textDoc} from '../src/model.js';
import {renderNotebook} from '../shared/notebook-renderer.js';
import {geometryOverflow,assertPublicationGeometry,entryLabel,entryDate} from '../shared/notebook-format.js';
import {spreadFor,sideFor,BookController,orderedEntries} from '../shared/book/controller.js';
import {firstPageNumber} from '../shared/paper-colors.js';
import {fitCamera,clampBook} from '../shared/book/camera.js';
import {spotifyUrl,spotifyImage,validateMusic} from '../shared/music.js';
import {renderMusic} from '../shared/renderer.js';
const id='11111111-1111-4111-8111-111111111111';
const fixture=()=>({version:2,pageFormat:'notebook-900x1200-v1',id,title:'Remember',created:'2026-10-13T12:00:00Z',elements:[{id:'22222222-2222-4222-8222-222222222222',type:'text',x:0,y:0,w:400,h:100,rotation:0,doc:textDoc('All of the text survives.')} ]});
test('entry music survives cleaning and backup; rejects unsafe, mismatched and malformed fields',()=>{
 const url='https://open.spotify.com/artist/'+'a'.repeat(22),music={artists:[{name:' brakence ',url:url+'?si=test',image:'https://i.scdn.co/image/'+'a'.repeat(40)}],songs:[]};
 const p=fixture();p.music=music;const clean=cleanPost(p);assert.equal(clean.music.artists[0].name,'brakence');assert.equal(clean.music.artists[0].url,url);assert.equal(spotifyUrl(url.replace('/artist/','/intl-es/artist/')),url);assert.deepEqual(validateBook(JSON.parse(JSON.stringify({version:1,posts:[clean]}))).posts[0].music,clean.music);
 clean.music.artists[0].name='<script>bad()</script>';const html=renderMusic(clean);assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('spotify-icon.svg'));assert.ok(!html.includes('<script>'));
 for(const value of [null,0,{},'http://open.spotify.com/artist/'+'a'.repeat(22),'https://open.spotify.com.evil/artist/'+'a'.repeat(22),'https://user@open.spotify.com/artist/'+'a'.repeat(22),'https://spotify.link/test'])assert.throws(()=>spotifyUrl(value));
 for(const item of [{name:''},{name:'a',url:0},{name:'a',url:''},{name:'a',url:url.replace('artist','track')},{name:'a',image:false},{name:'a',url,image:'https://evil.test/image.jpg'}])assert.throws(()=>validateMusic({artists:[item],songs:[]}));
 assert.throws(()=>validateMusic({artists:Array(6).fill({name:'a'}),songs:[]}));assert.throws(()=>validateMusic([]));
 const art='/image/'+'a'.repeat(40);
 for(const host of ['i.scdn.co','image-cdn-fa.spotifycdn.com','image-cdn-ak.spotifycdn.com','image-cdn-eu-1.spotifycdn.com'])assert.ok(spotifyImage('https://'+host+art),host);
 for(const value of ['image-cdn-fa.spotifycdn.com.evil','image-cdn-x.spotifycdn.com.evil.com','evil-image-cdn-x.spotifycdn.com','evil.image-cdn-x.spotifycdn.com','image-cdn-x.evil.spotifycdn.com','image-cdn-.spotifycdn.com','image-cdn-x-.spotifycdn.com','image-cdn-xspotifycdn.com','image-cdn-x.evilspotifycdn.com','other.spotifycdn.com','spotifycdn.com','x.scdn.co','evil.com/image-cdn-x.spotifycdn.com','user@image-cdn-x.spotifycdn.com','image-cdn-x.spotifycdn.com:8443'].map(host=>'https://'+host+art).concat('http://image-cdn-ak.spotifycdn.com'+art,'https://image-cdn-ak.spotifycdn.com/other/'+'a'.repeat(40),'https://image-cdn-ak.spotifycdn.com/image/not-hex','https://image-cdn-ak.spotifycdn.com'+art+'?x=1','https://image-cdn-ak.spotifycdn.com'+art+'\n'))assert.equal(spotifyImage(value),false,value);
});
test('notebook v2 survives cleaning, archive export/import and repeated server round trips',()=>{
 const p=fixture();assert.deepEqual(cleanPost(cleanPost(p)),p);assert.equal(validateBook({version:1,posts:[JSON.parse(JSON.stringify(p))]}).posts[0].pageFormat,p.pageFormat);
});
test('dates are author text only; blank titles label by date text, then opening words',()=>{
 for(const title of ['','  \t\n ']){const p={...fixture(),title,publishedAt:'2026-10-16T18:00:00Z'};assert.doesNotThrow(()=>assertPublicationGeometry(p));assert.equal(cleanPost(p).title,'');assert.equal(entryDate(p),'');assert.doesNotMatch(entryLabel(p),/2026/);assert.equal(entryLabel({...p,dateText:' late october '}),'late october');}
 assert.equal(entryLabel({title:''}),'untitled');assert.equal(entryLabel({title:'',elements:[{type:'text',doc:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'one two'}]},{type:'paragraph',content:[{type:'text',text:'three four five six seven'}]}]}}]}),'one two three four five six…');
 assert.equal(cleanPost({...fixture(),title:' Remember '}).title,' Remember ');assert.equal(entryLabel(fixture()),'Remember');
 assert.equal(cleanPost({...fixture(),dateText:'spring, maybe'}).dateText,'spring, maybe');assert.equal('dateText' in cleanPost({...fixture(),dateText:'  '}),false);
 for(const dateText of [5,null,'x'.repeat(61),'a\nb'])assert.throws(()=>cleanPost({...fixture(),dateText}),/date text/);
 assert.doesNotMatch(renderNotebook({...fixture(),publishedAt:'2026-10-16T18:00:00Z'}),/notebook-date|2026/);assert.match(renderNotebook({...fixture(),dateText:'<b>soon'}),/<span class="notebook-date">&lt;b&gt;soon<\/span>/);
});
test('overflow drafts remain recoverable but cannot publish',()=>{const p=fixture();p.elements[0].y=1000;validateBook({version:1,posts:[p]});assert.equal(geometryOverflow(p).length,1);assert.throws(()=>assertPublicationGeometry(p));});
test('physical faces, odd/even endpapers and a single pending navigation intent',()=>{
 assert.deepEqual([0,1,2,3,4].map(spreadFor),[0,1,1,2,2]);assert.deepEqual([0,1,2,3].map(sideFor),['right','left','right','left']);const c=new BookController(Array.from({length:4},(_,i)=>({...fixture(),id:`0000000${i+1}-1111-4111-8111-111111111111`})),0);assert.deepEqual(c.pages.map(page=>page.faceIndex),[0,1,2,3]);assert.equal(c.pages[0].entryId,c.entries[0].id);c.state='open-idle';assert.equal(c.spreadNeighbor(1),2);c.state='turning';c.request(1);c.request(3);assert.equal(c.pending,3);assert.equal(c.index,0);
});
test('old and unknown formats reject without mutating recovery input',()=>{
 const p=fixture();delete p.pageFormat;p.version=1;p.elements[0].y=2400;assert.throws(()=>cleanPost(p));
 for(const change of [{version:3},{pageFormat:'future'},{version:1,pageFormat:'notebook-900x1200-v1'}]){const bad={...fixture(),...change},before=JSON.stringify(bad);assert.throws(()=>validatePost(bad));assert.throws(()=>validateBook({version:1,posts:[bad]}));assert.equal(JSON.stringify(bad),before);}
});
test('book clamps keep at least 120 screen pixels reachable independently of fit scale',()=>{for(const [w,h] of [[1440,900],[390,844],[320,568]])for(const open of [false,true]){const camera=fitCamera(w,h,open);for(const [x,y] of [[-10000,-10000],[10000,10000]]){const p=clampBook(x,y,camera,w,h,open),left=camera.x+p.x+(open?0:924*camera.scale),top=camera.y+p.y,right=left+(open?1912:988)*camera.scale,bottom=top+1280*camera.scale;assert.ok(right>=119.99&&left<=w-119.99&&bottom>=119.99&&top<=h-119.99);}}});

test('book page numbers run straight through every post and close up after a removal',()=>{
 const entry=(n,day,count)=>({...fixture(),version:3,elements:undefined,id:`0000000${n}-1111-4111-8111-111111111111`,publishedAt:`2026-11-0${day}T12:00:00.000Z`,pages:Array.from({length:count},(_,i)=>({id:`0000000${n}-1111-4111-8111-00000000000${i}`,elements:[]}))});
 const posts=[entry(3,3,1),entry(1,1,2),entry(4,3,2),entry(2,2,3)],numbers=list=>new BookController(orderedEntries(list)).pages.map(page=>[page.entryId[7],page.pageIndex,page.pageNumber]);
 assert.deepEqual(numbers(posts),[['1',0,1],['1',1,2],['2',0,3],['2',1,4],['2',2,5],['3',0,6],['4',0,7],['4',1,8]]);
 assert.deepEqual(numbers(posts.filter(post=>post.id[7]!=='2')),[['1',0,1],['1',1,2],['3',0,3],['4',0,4],['4',1,5]]);
 const countOf=post=>post.pages.length;
 for(const post of posts)assert.equal(firstPageNumber(posts,post.id,countOf),numbers(posts).find(([id])=>id===post.id[7])[2]);
 assert.equal(firstPageNumber(posts,posts[2].id,post=>post.id===posts[3].id?undefined:countOf(post)),null,'An unknown earlier count is never guessed');
 assert.equal(firstPageNumber(posts,posts[1].id,()=>undefined),1,'Later unknown counts do not matter');
 assert.equal(new BookController([posts[1]],0,null).pages[0].pageNumber,null);
 assert.match(renderNotebook(posts[1],'/',{pageNumber:12}),/^<span class="page-number"[^>]*>12<\/span>/);assert.doesNotMatch(renderNotebook(posts[1]),/page-number/);
});
