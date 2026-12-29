// Small deterministic sprite renderer for the V2 artwork.
// Objects are modelled as solids (signed distances), lit from the upper left, then reduced to
// hand-picked color ramps so every sprite shares one light and stays recognizably pixel art.
// Units are the original sprite pixels: x right, y down, z toward the viewer.
export const hex=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v)),mix=(a,b,t)=>a+(b-a)*t;
// Continuous color along a hand-picked ramp.
export const shade=(ramp,t)=>{const v=clamp(t,0,1)*(ramp.length-1),i=Math.min(ramp.length-2,Math.floor(v)),a=ramp[i],b=ramp[i+1]||a;return a.map((n,c)=>Math.round(mix(n,b[c],v-i)));};
const unit=([x,y,z])=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};
const LIGHT=unit([-.55,-.7,.75]),HALF=unit([LIGHT[0],LIGHT[1],LIGHT[2]+1]);
// Solids: each returns the distance from p to its surface.
export const sphere=(x,y,z,r)=>p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)-r;
export const ellipsoid=(x,y,z,a,b,c)=>p=>{const X=p[0]-x,Y=p[1]-y,Z=p[2]-z,k=Math.hypot(X/a,Y/b,Z/c),g=Math.hypot(X/a/a,Y/b/b,Z/c/c);return g?k*(k-1)/g:-Math.min(a,b,c);};
// Box by center and half sizes; r rounds the edges.
export const box=(x,y,z,a,b,c,r=.5)=>p=>{const X=Math.abs(p[0]-x)-a+r,Y=Math.abs(p[1]-y)-b+r,Z=Math.abs(p[2]-z)-c+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;};
export const capsule=(a,b,r,r2=r)=>p=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2||1),0,1);return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-mix(r,r2,t);};
// Cylinder by center, radius and half height along an axis.
export const cylinder=(x,y,z,r,h,edge=.4,axis='y')=>p=>{const q=[p[0]-x,p[1]-y,p[2]-z],i={x:0,y:1,z:2}[axis],[u,v]=[0,1,2].filter(n=>n!==i),A=Math.hypot(q[u],q[v])-r+edge,B=Math.abs(q[i])-h+edge;return Math.min(Math.max(A,B),0)+Math.hypot(Math.max(A,0),Math.max(B,0))-edge;};
export const torus=(x,y,z,r,t,axis='y')=>p=>{const q=[p[0]-x,p[1]-y,p[2]-z],i={x:0,y:1,z:2}[axis],[u,v]=[0,1,2].filter(n=>n!==i);return Math.hypot(Math.hypot(q[u],q[v])-r,q[i])-t;};
// Flat outline (list of [x,y]) pushed out in z, with rounded edges.
export const extrude=(points,z,depth,r=.4)=>p=>{let d=Infinity,inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,ay]=points[i],[bx,by]=points[j],ex=bx-ax,ey=by-ay,wx=p[0]-ax,wy=p[1]-ay,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1),0,1);d=Math.min(d,Math.hypot(wx-ex*t,wy-ey*t));if(ay>p[1]!==by>p[1]&&p[0]<(bx-ax)*(p[1]-ay)/(by-ay)+ax)inside=!inside;}const X=(inside?-d:d)+r,Z=Math.abs(p[2]-z)-depth+r;return Math.min(Math.max(X,Z),0)+Math.hypot(Math.max(X,0),Math.max(Z,0))-r;};
export const union=(...s)=>p=>{let d=Infinity;for(const f of s)d=Math.min(d,f(p));return d;};
export const blend=(k,...s)=>p=>{let d=s[0](p);for(let i=1;i<s.length;i++){const e=s[i](p),h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25;}return d;};
export const cut=(a,...holes)=>p=>{let d=a(p);for(const h of holes)d=Math.max(d,-h(p));return d;};
export const intersect=(...s)=>p=>{let d=-Infinity;for(const f of s)d=Math.max(d,f(p));return d;};
// Rotate a solid by degrees around a point and axis.
export const turn=(shape,degrees,[x,y,z],axis='z')=>{const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a),i={x:0,y:1,z:2}[axis],u=(i+1)%3,v=(i+2)%3,o=[x,y,z];return p=>{const q=[p[0]-x,p[1]-y,p[2]-z],r=[...q];r[u]=q[u]*c+q[v]*s;r[v]=-q[u]*s+q[v]*c;return shape([r[0]+o[0],r[1]+o[1],r[2]+o[2]]);};};
export const noise=(x,y,seed=0)=>{const h=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+seed*74.7)*43758.5453;return v-Math.floor(v);},i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return mix(mix(h(i,j),h(i+1,j),s),mix(h(i,j+1),h(i+1,j+1),s),t);};
// parts: [{shape, ramp:[dark..light hex], gloss 0..1, shine power, rim 0..1, glow, paint(p,n)=>ramp|null, bump(p)=>height}]
// tilt looks slightly down on the object (degrees). Returns raw RGBA at width*density x height*density.
// Rendered at twice the size and averaged down, so silhouettes and highlights have clean edges.
export function renderSolid(options){
 const big=solidPass({...options,density:(options.density||2)*2}),W=big.width/2,H=big.height/2,out=Buffer.alloc(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;const c=[0,0,0];for(let k=0;k<4;k++){const o=((y*2+(k>>1))*big.width+x*2+(k&1))*4,v=big.data[o+3];a+=v;for(let q=0;q<3;q++)c[q]+=big.data[o+q]*v;}const o=(y*W+x)*4;if(a)for(let q=0;q<3;q++)out[o+q]=Math.round(c[q]/a);out[o+3]=Math.round(a/4);}
 return {data:out,width:W,height:H};
}
function solidPass({width,height,density=2,parts,tilt=0,alpha=1,outline=null,far=60,ambient=.3,shadow=.45,seams=null}){
 const W=Math.round(width*density),H=Math.round(height*density),out=Buffer.alloc(W*H*4),ids=seams&&new Int16Array(W*H),a=tilt*Math.PI/180,ct=Math.cos(a),st=Math.sin(a),cy=height/2;
 const view=(x,y,z)=>[x,cy+(y-cy)*ct-z*st,(y-cy)*st+z*ct],ramps=new Map(),colors=r=>{let v=ramps.get(r);if(!v)ramps.set(r,v=r.map(hex));return v;};
 const solids=parts.map(part=>part.bump?p=>part.shape(p)-part.bump(p):part.shape);
 const field=p=>{let d=Infinity;for(const s of solids)d=Math.min(d,s(p));return d;};
 const world=unit([LIGHT[0],LIGHT[1]*ct-LIGHT[2]*st,LIGHT[1]*st+LIGHT[2]*ct]),half=unit([HALF[0],HALF[1]*ct-HALF[2]*st,HALF[1]*st+HALF[2]*ct]),eye=[0,-st,ct];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=(i+.5)/density,y=(j+.5)/density;let z=far,p,hit=false;
  for(let s=0;s<140&&z>-far;s++){p=view(x,y,z);const d=field(p);if(d<.012){hit=true;break;}z-=Math.max(d*.8,.01);}
  if(!hit)continue;
  const e=.06,n=unit([field([p[0]+e,p[1],p[2]])-field([p[0]-e,p[1],p[2]]),field([p[0],p[1]+e,p[2]])-field([p[0],p[1]-e,p[2]]),field([p[0],p[1],p[2]+e])-field([p[0],p[1],p[2]-e])]);
  let k=0,best=Infinity;solids.forEach((s,index)=>{const d=s(p);if(d<best){best=d;k=index;}});const part=parts[k];if(ids)ids[j*W+i]=k+1;
  let open=0;for(let s=1;s<=4;s++){const l=s*.9;open+=(l-Math.max(0,field([p[0]+n[0]*l,p[1]+n[1]*l,p[2]+n[2]*l])))/l/(s+1);}const occlusion=clamp(1-open*.55,.3,1);
  let lit=1;if(shadow)for(let t=.5;t<14;){const d=field([p[0]+world[0]*t,p[1]+world[1]*t,p[2]+world[2]*t]);if(d<.02){lit=0;break;}lit=Math.min(lit,7*d/t);t+=clamp(d,.25,1.5);}
  const diffuse=Math.max(0,n[0]*world[0]+n[1]*world[1]+n[2]*world[2])*mix(1-shadow,1,lit),facing=Math.max(0,n[0]*eye[0]+n[1]*eye[1]+n[2]*eye[2]);
  const spec=(part.gloss||0)*Math.max(0,n[0]*half[0]+n[1]*half[1]+n[2]*half[2])**(part.shine||28)*lit,rim=(part.rim??.12)*(1-facing)**3*(.5-.5*n[1]);
  const ramp=colors(part.paint?.(p,n)||part.ramp),tone=part.glow?1:clamp((ambient+diffuse*.78)*occlusion+rim+spec,0,1);
  const c=shade(ramp,tone),o=(j*W+i)*4;
  out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];out[o+3]=Math.round(255*(typeof part.alpha==='function'?part.alpha(n,facing,spec):part.alpha??alpha));
 }
 // seams: a dark line wherever one part passes in front of another, so piled things stay separate.
 if(ids){const ink=hex(seams),t=Math.max(1,Math.round(density/5));for(let y=0;y<H-t;y++)for(let x=0;x<W-t;x++){const v=ids[y*W+x],r=ids[y*W+x+t],b=ids[(y+t)*W+x];if(v&&(r&&r!==v||b&&b!==v)){const o=(y*W+x)*4;for(let c=0;c<3;c++)out[o+c]=Math.round(mix(out[o+c],ink[c],.8));}}}
 if(outline)drawOutline(out,W,H,hex(outline),.8,Math.max(1,Math.round(density/5)));
 return {data:out,width:W,height:H};
}
// Recolor the silhouette's own edge pixels, so the sprite never grows past its box.
export function drawOutline(data,W,H,color,strength=.8,t=1){const solid=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&source[(y*W+x)*4+3]>100,source=Buffer.from(data);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(solid(x,y)&&(!solid(x-t,y)||!solid(x+t,y)||!solid(x,y-t)||!solid(x,y+t))){const o=(y*W+x)*4;for(let c=0;c<3;c++)data[o+c]=Math.round(mix(source[o+c],color[c],strength));}}
// Paint one image over another of the same size.
export function over(base,top){const data=Buffer.from(base.data);for(let o=0;o<data.length;o+=4){const a=top.data[o+3]/255,b=data[o+3]/255,t=a+b*(1-a);if(!t)continue;for(let c=0;c<3;c++)data[o+c]=Math.round((top.data[o+c]*a+data[o+c]*b*(1-a))/t);data[o+3]=Math.round(t*255);}return {...base,data};}
