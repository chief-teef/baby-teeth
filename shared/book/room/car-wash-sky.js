// The clouds over the car wash and the one its doorway opens out of. Each is a heap of round puffs, far and near ones behind each other, every puff turned to the eye and lit by the way its lumps face
// (pictures: the top of car-wash.webp). No drawn outlines: the author had them taken out. Where every puff is, is worked out here once; car-wash.js draws them.
import {HALF,DOOR,WASHZ} from './shaders.js';
import {place,BOOK} from './car-wash-way.js';
const f=n=>n<0?`(${n.toFixed(4)})`:n.toFixed(4),Z=WASHZ,IN=HALF+DOOR.deep,LIGHT=[.2,.95,.2];
// SOLID: how much of a puff nothing shows through.
const SOLID=.66;
// LIGHT: where shade falls from. What each puff shows is lit from above, a little from your side.
// A number for each puff: a: where its middle is and its radius; b: which picture, turn, flip, and nothing; c: haze, how much light reaches it, a number of its own, and 0 far, 1 behind the doorway's plane, 2 before it.
const PUFF=`layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;`,
 BREATHE=`vec3 m=a.xyz;float r=a.w*(1.+.025*sin(time*.21+c.z*40.));m.y+=a.w*.03*sin(time*.17+c.z*25.);vec3 F=eye-m;float d=length(F);F/=d;vec3 X=normalize(cross(vec3(0,1,0),F)),Y=cross(F,X);`;
// Their solid middles, for depth alone: what lies well behind them need not be painted.
export const core=(VIEW,THROUGH,BEHIND)=>[`layout(location=0) in vec3 v;${PUFF}${VIEW}out vec3 at;flat out float plane;void main(){plane=c.w>8.?2.:c.w>.5?1.:0.;
 // c.w 9: the plane around the doorway.
 if(c.w>8.){at=v;gl_Position=seen(v);return;}
 ${BREATHE}if(d<r*1.7+1.2||c.w>.5&&abs(a.z-${f(Z)})<${f(DOOR.half+.35)}+r&&a.y<${f(DOOR.h+.35)}+r){gl_Position=vec4(2,2,2,1);return;}at=m+(X*v.x+Y*v.y)*r*${f(SOLID*.97)};at=eye+(at-eye)*(1.+.5*r/d);gl_Position=seen(at);}`,`in vec3 at;out vec4 o;flat in float plane;void main(){${THROUGH}if(plane<1.5){${BEHIND}}if(plane>.5&&plane<1.5&&at.y<.75)discard;o=vec4(0);}`];
export const clouds=(VIEW,THROUGH)=>[`layout(location=0) in vec2 v;${PUFF}${VIEW}out vec3 at;out vec2 q,hue;flat out vec3 X2,Y2,F2,sky_;flat out vec4 k,l;void main(){${BREATHE}float t=b.y+.05*sin(time*.11+c.z*30.),C=cos(t),S=sin(t);X2=(X*C+Y*S)*b.z;Y2=Y*C-X*S;F2=F;q=v*.96;at=m+(X2*q.x+Y2*q.y)*r;{vec3 h=at*(c.w<.5?.011:.07);hue=vec2(textureLod(lawnS,h.zy+h.x,2.).r,textureLod(lawnS,h.yz*1.7+.4,2.).r);}k=c;{vec2 g=normalize(vec2(${f(-IN-8)},${f(Z)})-a.xz);sky_=normalize(vec3(g.x*.42-g.y*.28,.80,g.y*.42+g.x*.28));}l=vec4(b.x,b.w,r,d);gl_Position=seen(at);
 // Those at the opening's edge lie before its plane, however you look at them.
 if(c.w>1.5){vec4 s=seen(at+F*min(.3,d*.5));gl_Position.z=s.z/s.w*gl_Position.w;}}`,
`in vec3 at;in vec2 q,hue;flat in vec3 X2,Y2,F2,sky_;flat in vec4 k,l;out vec4 o;uniform sampler2D wash;
void main(){${THROUGH}float open=1.;
 if(eye.x>${f(-HALF)}){if(at.x>${f(-HALF)})discard;}
 // What stands behind the doorway's plane does not hang in the opening.
 else if(k.w<1.5&&at.x>${f(-IN)}){vec3 g=eye+(at-eye)*(${f(-HALF)}-eye.x)/(at.x-eye.x);open=smoothstep(.0,.16,max(abs(g.z-${f(Z)})-${f(DOOR.half)},g.y-${f(DOOR.h)}));}
 vec2 cell=vec2(mod(l.x,4.),floor(l.x*.25));vec4 t=texture(wash,(cell*256.+128.+clamp(vec2(q.x,-q.y),-.985,.985)*128.)/vec2(1024,${BOOK.h}));float far=length(q),cover=far>.985?0.:min(1.,t.a*1.03);
 if(cover<.01)discard;
 vec3 n=t.rgb/max(t.a,.02);float open_=n.b;n.xy=n.xy*2.-1.;
 // Close by, finer curls.
 float near=smoothstep(7.,2.,l.w)*.55;if(near>0.){vec2 z=q*l.z*.42+k.z*5.;vec4 g=textureLod(lawnS,z,0.),h=textureLod(lawnS,z*2.3+.3,0.);n.xy+=near*(vec2(g.r,g.g)+.5*vec2(h.r,h.g)-.75)*.9;}
 vec3 N=normalize(X2*n.x+Y2*n.y+F2*sqrt(max(.04,1.-dot(n.xy,n.xy))));
 float sun=dot(N,sky_),lit=clamp(.47+.37*sun+.16*N.y,0.,1.)*(.50+.50*k.y)+(open_-.5)*.22+.02;
 float a=hue.x,b=hue.y;
 vec3 c=mix(vec3(.43,.29,.53),vec3(.80,.47,.74),smoothstep(.12,.40,lit));c=mix(c,vec3(.93,.72,.85),smoothstep(.34,.56,lit));c=mix(c,vec3(1.,.91,.94),smoothstep(.50,.76,lit));
 c=mix(c,c*vec3(.98,.66,.94),smoothstep(.50,.66,a)*.34);c=mix(c,c*vec3(.70,.90,.92)+vec3(0,.03,.03),smoothstep(.54,.68,b)*.34);
 // Thin edges let the light of the sky through.
 c+=vec3(.20,.12,.16)*(1.-cover)*smoothstep(.2,.6,lit);
 c=mix(c,vec3(.80,.52,.76),k.x);
 if(k.w<.5){c=mix(c,vec3(.14,.05,.13),smoothstep(8.,-1.,at.y)*.8);c+=(vec3(.10,.34,.10)*exp(-pow((at.z-${f(Z+11)})/9.,2.))+vec3(.34,.02,.30)*exp(-pow((at.z-${f(Z-12)})/10.,2.)))*exp(-max(at.y-2.,0.)*.16)*step(at.x,-40.);}
 else{c=mix(c,c*vec3(.60,.42,.66),smoothstep(1.3,-.1,at.y)*.75);cover*=smoothstep(.12,.5,length(at-eye))*smoothstep(-.12,.62,at.y+(t.r-.5)*.5*t.a);if(k.w>1.5)cover*=1.-smoothstep(${f(-IN-.5)},${f(-HALF)},eye.x);}
 cover*=open;o=vec4(grain(mix(c,gloom(away),away),.04)*cover,cover);}`];
// Heaps. put: from across (along the cloud), up and deep (away from you) to u, v, y. tops: [where, how wide, how high] of its peaks.
function heap(R,{wide,high,tops,put,small,big,n,thick,haze=0,kind=0,y0=0}){const top=s=>high*tops.reduce((m,[at,w,y])=>Math.max(m,y*Math.exp(-(((s-at)/w)**2))),0)*Math.min(1,s/.1,(1-s)/.1),l=[];
 const add=(s,y,deep,r)=>{const [u,v,Y]=put((s-.5)*wide,y+y0,deep),m=place(u,v);l.push({x:m.x,y:Y,z:m.z,r});};
 // Along the top, then the body, fatter towards its middle and its foot.
 for(let s=.03;s<.97;){const r=R(...small)*(.8+.5*R());add(s,Math.max(r*.2,top(s)-r*.8),R(-.35,.35)*thick,r);s+=r*R(.75,1.15)/wide;}
 for(let i=0;i<n;i++){const s=.05+.90*(i+.5+R(-.2,.2))/n,h=top(s);for(let y=R(0,.3)*small[0];;){const k=Math.min(1,y/(h+.01)),r=Math.min(big[0]+(big[1]-big[0])*R()*(1-k*.5),h*.5+small[0]*.5);if(y>h-r*.8)break;add(s+R(-.35,.35)/n,y,-thick*Math.sqrt(1-k*k)*R(.1,1),r);y+=r*R(.85,1.15);}}
 const L=Math.hypot(...LIGHT),[a,b,c]=LIGHT.map(x=>x/L);
 return l.map(p=>{let shade=0;for(const o of l)if(o!==p){const x=o.x-p.x,y=o.y-p.y,z=o.z-p.z,t=x*a+y*b+z*c;if(t>0)shade+=Math.max(0,1-Math.sqrt(Math.max(0,x*x+y*y+z*z-t*t))/o.r)*Math.min(1,t/p.r);}return {...p,haze,kind,light:Math.exp(-.30*shade)};});}
export const [FAR,NEAR,RIM]=(()=>{let s=4177;const R=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647;},
 P=[[[.5,.17,1],[.32,.15,.66],[.73,.15,.70],[.14,.10,.38],[.90,.09,.34]],[[.25,.17,.72],[.60,.20,.90],[.84,.12,.52],[.43,.12,.55]]],
 pack=l=>l.map((p,i)=>[p.x,p.y,p.z,p.r,Math.floor(R(0,8)),R(-.7,.7),R()<.5?-1:1,0,p.haze,p.light,R(),p.kind]),
 far=[];
 // u v y, width, which peaks, mirrored, how deep in the haze.
 for(const [u,v,y0,wide,which,flip,haze] of [[92,-74,-5,98,1,1,.24],[92,72,-5,100,0,1,.24],[76,5,-4,124,0,0,.05],[40,-88,-4,76,0,0,.26],[36,86,-4,78,1,0,.26],[56,-46,-4,58,1,0,.06],[52,46,-4,62,1,1,0],[-50,-66,-5,82,1,1,.24],[-62,4,-4,90,0,1,.24],[-44,68,-5,80,1,0,.24]]){
  const d=Math.hypot(u-8,v),a=(u-8)/d,b=v/d,l=heap(R,{wide,high:wide*.36,tops:P[which].map(([at,w,h])=>[flip?1-at:at,w,h]),small:[wide*.036,wide*.056],big:[wide*.06,wide*.10],n:13,thick:wide*.13,haze,y0,put:(s,y,deep)=>[u-b*s+a*deep,v+a*s+b*deep,y]});far.push(...pack(l));}
 // The cloud around the doorway. Nothing of it reaches to where you walk.
 const l=heap(R,{wide:25,high:8.2,tops:[[.40,.13,1],[.56,.12,.80],[.24,.11,.60],[.73,.12,.66],[.10,.08,.34],[.90,.08,.36]],small:[.62,1.0],big:[1.2,2.1],n:16,thick:1.5,kind:1,put:(s,y,deep)=>[-1.9-deep*.9,s,y]}).map(p=>{const u=-IN-p.x;return {...p,x:p.x+Math.max(0,u+p.r*.62)};}),near=pack(l);
 // Small puffs all round the opening, over its edge.
 const h=DOOR.half,rim=[],by=(k,t,a,b,far)=>{const r=R(a,b),o=r*R(.38,.66)+far;rim.push(k?[R(.02,.14),k*(h+o),t,r]:[R(.02,.14),t,DOOR.h+o,r]);};
 for(const [a,b,far,gap] of [[.26,.62,0,.30],[.55,1.05,.35,.55]]){for(const k of [-1,1])for(let y=.1;y<DOOR.h+.6;y+=gap*R(.7,1.3))by(k,y,a,b,far);for(let v=-h-.3;v<h+.4;v+=gap*R(.7,1.3))by(0,v,a,b,far);}
 const hem=pack(rim.map(([u,v,y,r])=>({...place(u,v),y,r,haze:0,light:R(.45,.85),kind:2})));
 return [far,near,hem];})();
// A heap of puffs to draw, always the farthest first.
export function createHeap(gl,puffs){const N=12,n=puffs.length,at=new Float32Array(puffs.flat()),out=new Float32Array(n*N),way=new Float32Array(n),order=Uint16Array.from({length:n},(_,i)=>i),buffer=gl.createBuffer(),
  make=d=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,N*4,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);return vao;};
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,out.byteLength,gl.DYNAMIC_DRAW);const round=make(Array.from({length:10},(_,i)=>[Math.cos(i*Math.PI/5),Math.sin(i*Math.PI/5)]).flat());let first=true;
 const sort=eye=>{// The mirrored floor looks from under the ground: the same order does for both, so nothing is sent twice.
  const up=Math.abs(eye[1]);for(let i=0;i<n;i++){const o=i*N;way[i]=Math.hypot(at[o]-eye[0],at[o+1]-up,at[o+2]-eye[2]);}let moved=first;for(let i=1;i<n;i++){const k=order[i],d=way[k];let j=i-1;if(way[order[j]]>=d)continue;moved=true;for(;j>=0&&way[order[j]]<d;j--)order[j+1]=order[j];order[j+1]=k;}
  if(moved){first=false;for(let i=0;i<n;i++)out.set(at.subarray(order[i]*N,order[i]*N+N),i*N);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,out);}};
 return {sort,draw(){gl.bindVertexArray(round);gl.drawArraysInstanced(gl.TRIANGLE_FAN,0,10,n);}};}
