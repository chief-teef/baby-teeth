// The fish-headed woman's arm and socks are painted from fish.webp. Phones (Safari) turn the color of fully see-through dots black, so those pieces must be solid.
import test from 'node:test';import assert from 'node:assert/strict';import sharp from 'sharp';import {PIECES,K} from '../shared/book/room/girl-lines.js';
test('her arm and socks are solid in fish.webp',async()=>{const {data,info}=await sharp('shared/book/room/fish.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(const [name,{to,box}] of Object.entries(PIECES)){let thin=0;for(let y=0;y<Math.round(box[3]*K);y++)for(let x=0;x<Math.round(box[2]*K);x++)if(data[((to[1]+y)*info.width+to[0]+x)*4+3]!==255)thin++;assert.equal(thin,0,name);}});
