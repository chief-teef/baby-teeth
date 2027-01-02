// The lawn: three layers of blades in tiles, planted around you as you go. Tiles out of view are skipped.
import {HALF,DESK,DOOR,BATHZ,MERZ,BEDZ,BEDFROM,CROSSZ,CROSSFROM,POOLZ,POOLFROM,WASHZ,WASHFROM,LAWN,LAWNLIGHT} from './shaders.js';
import {COUCH} from './couch-rig.js';
import {PLUSH} from './plush-rig.js';
import {DARREN} from './darren-rig.js';
import {between} from './see.js';
import {TRAIL} from './trail.js';
import {lawnPictures} from './light.js';
// All of a blade's light is worked out at its corners; the dots in between only mix it.
export const GRASS=[LAWNLIGHT+TRAIL+`layout(location=0) in vec2 v;layout(location=1) in vec4 a;layout(location=2) in vec4 b;uniform vec3 R,U,D;uniform vec2 tanF,span;uniform float layer;out vec3 col;
void main(){vec2 root=a.xy;
 // Each patch of lawn is moved along with you, so there is always more of it; its look comes from where it stands.
 if(layer<.5)root+=span*floor((eye.xz-root)/span+.5);else root.y+=span.y*floor((eye.z-root.y)/span.y+.5);
 vec2 away=root-eye.xz;float dist=length(away),reach=layer<.5?span.x*.5:span.y*.5,t=v.y,rim=min(${HALF}-abs(root.x),root.y);
 if(rim<.02||dist>reach||dot(vec3(away.x,-eye.y,away.y),D)<-.6){gl_Position=vec4(2,2,2,1);return;}
 // The two finer layers thin out blade by blade, and what is left gets wider. If they all ended together, the edge was a ring that came along with you.
 float left=layer>1.5?1.:clamp((1.-dist/reach)/.75,0.,1.),ends=reach*(.25+.75*fract(b.w*17.));if(layer<1.5&&dist>ends){gl_Position=vec4(2,2,2,1);return;}
 vec4 m=textureLod(lawnS,root/${LAWN}.,0.);vec2 w=wind(root);
 // Nothing grows wild in the doorway.
 float wild=exp(-rim*1.9)*smoothstep(${DOOR.half},${DOOR.half+.5},abs(root.y-${DOOR.z}.))*smoothstep(${DOOR.half},${DOOR.half+.5},abs(root.y-(root.x>0.?root.y>${CROSSFROM}.?${CROSSZ}.:root.y>${BEDFROM}.?${BEDZ}.:${BATHZ}.:root.y>${WASHFROM}.?${WASHZ}.:root.y>${POOLFROM}.?${POOLZ}.:${MERZ}.))),h=a.z*(.68+.64*m.g)*(1.+wild*(.5+2.7*m.a*m.a))*(layer>1.5?smoothstep(reach,reach*.6,dist):smoothstep(ends,ends*.8,dist));
 // Under the chair it is trodden down, so its wheels show.
 h*=mix(.26,1.,smoothstep(.3,.62,length(root-chairAt())));
 // None grows up through the couch, and in front of it the lawn is worn short.
 {vec2 c=abs(root-vec2(${COUCH.x},${COUCH.z.toFixed(2)}))-vec2(${COUCH.deep},${COUCH.wide});if(max(c.x+.06,c.y+.13)<0.){gl_Position=vec4(2,2,2,1);return;}float worn=smoothstep(.05,.85,length(max(c,0.)));
  // None under Darren's table; round it and at his feet it is worn too.
  float leaf=petals(root);if(leaf<.85){gl_Position=vec4(2,2,2,1);return;}worn=min(worn,smoothstep(1.,3.4,leaf));c=abs(root-vec2(${(DARREN.x+.45).toFixed(3)},${DARREN.z.toFixed(3)}))-vec2(.14,.2);h*=mix(.24,1.,worn)*mix(.45,1.,smoothstep(0.,.12,max(c.x,c.y)));}
 // None through the flower bed, and short where its petals bulge over the lawn.
 {vec2 c=(root-vec2(${PLUSH.x.toFixed(2)},${PLUSH.z.toFixed(2)}))/vec2(${PLUSH.deep.toFixed(2)},${PLUSH.wide.toFixed(2)});float l=dot(c,c);if(l<.55){gl_Position=vec4(2,2,2,1);return;}h*=mix(.30,1.,smoothstep(.6,1.35,l));}
 float push=smoothstep(.3,.85,w.x),blow=.16+.6*push+.13*sin(root.x*1.05+root.y*.45-time*1.9+2.*m.r)+(.05+.06*push)*sin(time*(3.+b.w*2.4)+b.w*40.);
 vec2 lean=vec2(cos(a.w),sin(a.w))*b.z+vec2(.94,.34)*blow;lean+=normalize(away+1e-4)*.7*exp(-dist*dist*2.)*smoothstep(1.3,.8,eye.y);vec2 by=root-who.xy;lean+=normalize(by+1e-4)*1.3*who.z*exp(-dot(by,by)*9.);by=root-pet.xy;float near_=pet.z*exp(-dot(by,by)*13.);lean+=normalize(by+1e-4)*1.2*near_;h*=1.-.45*near_;
 // Where you just walked they are still getting up again.
 vec2 path=trail(root);float down=min(1.,length(path));lean+=path*1.6;h*=1.-.25*down;float bend=min(length(lean),1.45),q=bend*t;vec2 dir=lean/max(length(lean),1e-4);
 // Seen from above, the desk top hides whole blades. When both the foot and the tip of one are behind it, nothing more is worked out for it.
 if(eye.y>${(DESK.h+.1).toFixed(2)}){float high=eye.y-${DESK.h.toFixed(2)};vec2 foot=eye.xz+away*high/eye.y,tip=eye.xz+(away+dir*sin(bend)*h)*high/(eye.y-min(cos(bend*.9)*h,.7)),hid=max(abs(foot-vec2(${DESK.x.toFixed(2)},${DESK.z.toFixed(2)})),abs(tip-vec2(${DESK.x.toFixed(2)},${DESK.z.toFixed(2)})));if(all(lessThan(hid,deskHalf-.03))){gl_Position=vec4(2,2,2,1);return;}}
 vec3 p=vec3(root.x,0,root.y)+vec3(dir.x*sin(q),cos(q*.9),dir.y*sin(q))*h*t;vec3 side=normalize(R+.55*vec3(cos(a.w*3.),0,sin(a.w*3.)));p+=side*v.x*max(b.x/max(left,.45),dist*tanF.y/size.y*.5)*(1.-t*t*.96);
 vec3 r=p-eye;float z=dot(r,D),far=length(r);gl_Position=vec4(dot(r,R)/tanF.x,dot(r,U)/tanF.y,z*1.0004-.08,z);
 // Far off, blades grow alike, so they don't sparkle.
 float one=1.-smoothstep(7.,30.,dist),k=.2+m.r*.6+(b.y*.35+wild*.1)*one,glow=(step(.93,b.w)*.25+wild*step(.62,fract(b.w*7.))*.3)*one;
 vec3 along=normalize(vec3(dir.x*sin(q),cos(q)+.05,dir.y*sin(q))),e=r/far,n=normalize(cross(vec3(cos(a.w*3.),0,sin(a.w*3.)),along)+along*.001);
 // Light comes down between the blades: little at the roots, all of it at the tips. A thin blade also glows with light from behind.
 float tip=mix(.62,.22+t*(.3+.38*t),.35+.65*one),sun=tip*w.y*thrown(root)*(.65+.65*m.b)*(1.-.3*wild);vec2 c=abs(root-vec2(${DESK.x},${DESK.z}))-deskHalf;if(max(c.x,c.y)<1.9)sun*=past(p);
 float back=max(0.,dot(e,SUN)*.6+.4),thru=back*back*back,shine=dot(along,normalize(SUN-e));shine=1.-shine*shine;shine*=shine;shine*=shine;
 vec3 base=mix(turf(k),vec3(.78,.12,.8),glow*(.35+.45*t));
 col=lit(base,mix(.52,1.,mix(.7,t,.4+.6*one))*mix(under(root),1.,t*.3)*(1.-.3*wild*(1.-t))*(1.-.2*down*(1.-.5*t)),sun*(1.-.12*down)*(.62+.3*abs(dot(n,SUN))))+sun*(base*vec3(1.35,.62,1.)*thru*.8+vec3(.09,.08,.09)*shine*(.6+.4*push)*one);
 col=grassHaze(grade(col)+spill(p)*(.3+.9*t),far);}`,
 `in vec3 col;out vec4 o;void main(){o=vec4(grain(col,.018),1);}`];
// tools: gl and the small helpers from room.js. program is GRASS, linked.
export function createLawn({gl,program,buffer,fill,rnd,A}){
lawnPictures(gl);
const lite=matchMedia('(pointer:coarse)').matches?.45:1;
function lawn(count,[w,l],wide,[lo,hi],seg){count=count*lite|0;const vao=gl.createVertexArray();gl.bindVertexArray(vao);const s=[];for(let i=0;i<seg;i++)s.push(-1,i/seg,1,i/seg);s.push(0,1);fill(s);buffer(0,0,2,0,0);const d=new Float32Array(count*8),nx=Math.ceil(w/(w<8?1.2:3.3)),nz=Math.ceil(l/(w<8?1.2:l<30?2.8:7.5)),each=Math.ceil(count/(nx*nz)),tiles=[];for(let i=0;i<nx*nz;i++)tiles.push({x:((i%nx+.5)/nx-.5)*w,z:((i/nx|0)+.5)/nz*l,at:i*each,n:Math.max(0,Math.min(each,count-i*each))});for(let i=0,o=0,t;i<count;i++){t=tiles[i/each|0];d[o++]=t.x+A(-.5,.5)*w/nx;d[o++]=t.z+A(-.5,.5)*l/nz;d[o++]=A(lo,hi);d[o++]=A(0,6.283);d[o++]=wide*A(.6,1.4);d[o++]=A(-.24,.27);d[o++]=A(.05,.75);d[o++]=rnd();}const b=fill(d);buffer(0,1,4,32,0,1);buffer(0,2,4,32,16,1);const near=gl.createBuffer();
 // reach: how far off each blade can still be seen (ends in the shader; the last layer has no such thinning). far: the blades of every tile, those seen from furthest off first.
 const top=(w<13?w:l)/2,thins=l<30,reach=Float32Array.from({length:count},(_,i)=>thins?top*(.25+.75*(Math.fround(d[i*8+7]*17)%1))+.01:top),far=new Uint32Array(count).map((_,i)=>i);for(const t of tiles)far.subarray(t.at,t.at+t.n).sort((a,b)=>reach[b]-reach[a]);
 return {vao,b,near,d,far,reach,ends:new Float32Array(count),out:new Float32Array(count*8),thick:0,tiles,order:tiles.map((_,i)=>i),half:[w/nx/2,l/nz/2],top,r:Math.hypot(w/nx,l/nz)/2+.75,n:s.length/2,span:[w,l]};}
// The blades that this thickness leaves standing are always the first of their tile as they were planted; near holds the same ones, furthest seen first. Done again only when the thickness changes.
function sorted(l,thick){if(l.thick===thick)return;l.thick=thick;const {d,out,far,reach,ends}=l;for(const t of l.tiles){t.some=Math.ceil(t.n*thick);const most=t.at+t.some;let o=t.at;for(let i=t.at;i<t.at+t.n;i++){const k=far[i];if(k>=most)continue;ends[o]=reach[k];for(let j=0,a=o*8,b=k*8;j<8;j++)out[a+j]=d[b+j];o++;}}
 gl.bindBuffer(gl.ARRAY_BUFFER,l.near);if(!l.held){l.held=true;gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);}else gl.bufferSubData(gl.ARRAY_BUFFER,0,out);}
// Of a tile whose nearest point is this far off, how many blades can still be seen: they come first.
function many(l,t,off){let a=t.at,b=t.at+t.some;while(a<b){const m=a+b>>1;if(l.ends[m]>=off)a=m+1;else b=m;}return a-t.at;}
const lawns=[lawn(52000,[7,7],.0055,[.16,.4],4),lawn(60000,[13,22],.0095,[.2,.46],3),lawn(46000,[13,90],.022,[.26,.52],2)];
// pane: the box of the picture where grass can show. coarse: for the mirror, less than half as many blades.
let E,F,G,H,P,tx,ty_;const seen=(l,x,z)=>{if(z<-l.r||Math.abs(x)>HALF+l.r)return false;const a=x-E[0],b=.3-E[1],c=z-E[2],f=a*F[0]+b*F[1]+c*F[2];return f>-l.r&&between(a*G[0]+c*G[2],f,P[0]*tx,P[2]*tx,l.r)&&between(a*H[0]+b*H[1]+c*H[2],f,P[1]*ty_,P[3]*ty_,l.r);};
// How far it is to the nearest point of a tile along one side of the lawn, which repeats every span.
const gap=(at,eye,span,half)=>{const o=(eye-at)/span;return Math.max(0,Math.abs(o-Math.floor(o+.5))*span-half);};
return {draw({set,eye,D,R,U,ty,w,h,thick,coarse=false,pane}){const grass=program;E=eye;F=D;G=R;H=U;P=pane;ty_=ty;tx=ty*w/h;set(grass);
 for(let i=0;i<lawns.length;i++){const l=lawns[i],[sw,sl]=l.span,{tiles,order}=l;if(!coarse)sorted(l,thick);gl.uniform1f(grass.u.layer,i);gl.uniform2fv(grass.u.span,l.span);gl.bindVertexArray(l.vao);gl.bindBuffer(gl.ARRAY_BUFFER,coarse?l.b:l.near);
  // Nearest tiles first, so blades behind them are hidden before they are painted. The order hardly changes from one picture to the next.
  for(const t of tiles)t.off=Math.hypot(i?Math.max(0,Math.abs(eye[0]-t.x)-l.half[0]):gap(t.x,eye[0],sw,l.half[0]),gap(t.z,eye[2],sl,l.half[1]));
  for(let a=1;a<order.length;a++){const k=order[a],off=tiles[k].off;let b=a-1;while(b>=0&&tiles[order[b]].off>off){order[b+1]=order[b];b--;}order[b+1]=k;}
  // Nothing grows behind the walls, so tiles there are skipped. A tile is looked for where it is drawn, and on both sides when the edge of the lawn runs through it.
  for(const k of order){const t=tiles[k];if(t.off>l.top)break;const x=i?t.x:t.x+sw*Math.floor((eye[0]-t.x)/sw+.5),z=t.z+sl*Math.floor((eye[2]-t.z)/sl+.5),X=x+(x<eye[0]?sw:-sw),Z=z+(z<eye[2]?sl:-sl);if(!(seen(l,x,z)||seen(l,x,Z)||!i&&(seen(l,X,z)||seen(l,X,Z))))continue;
   const n=coarse?Math.ceil(t.n*(thick*.45)):many(l,t,t.off);if(!n)continue;gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,t.at*32);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,t.at*32+16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,l.n,n);}}
 }};}
