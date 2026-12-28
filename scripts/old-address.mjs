// Pages for the blog's previous address: every old link lands on the same page at the new one.
import fs from 'node:fs';
import path from 'node:path';
import {validateSettings} from '../shared/settings.js';
const settings=validateSettings(JSON.parse(fs.readFileSync('config/blog.json','utf8'))),old=new URL(settings.previousUrls[0]).pathname,out='dist-old';
const page=(to,exact)=>`<!doctype html><html lang="en"><meta charset="utf-8"><title>bbyteeth has moved</title><link rel="canonical" href="${to}"><script>location.replace(${exact?`${JSON.stringify(to)}+location.search+location.hash`:`${JSON.stringify(settings.publicUrl)}+location.pathname.slice(${old.length})+location.search+location.hash`})</script><meta http-equiv="refresh" content="1;url=${to}"><p>bbyteeth has moved to <a href="${to}">${to}</a>.</p></html>`;
const write=(file,html)=>{const target=path.join(out,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);};
const posts=fs.readdirSync('content/posts').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join('content/posts',f),'utf8'))).filter(p=>p.status==='published');
for(const at of ['','archive/','about/',...posts.map(p=>`posts/${p.id}/`)])write(at+'index.html',page(settings.publicUrl+at,true));
write('404.html',page(settings.publicUrl,false));console.log(`${posts.length} posts redirect to ${settings.publicUrl}`);
