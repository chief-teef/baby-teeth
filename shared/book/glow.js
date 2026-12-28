// Soft round sprites for flame and smoke, drawn once and stamped per particle.
export function softSprite(stops,size=64){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
 for(const [at,color] of stops)g.addColorStop(at,color);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);return canvas;
}
export function stamp(ctx,sprite,x,y,rx,ry,alpha,angle=0){ctx.globalAlpha=alpha;if(!angle){ctx.drawImage(sprite,x-rx,y-ry,rx*2,ry*2);return;}ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(sprite,-rx,-ry,rx*2,ry*2);ctx.restore();}
