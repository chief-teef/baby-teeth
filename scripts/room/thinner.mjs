// The same figure from fewer triangles, with a promise: no point of the full one ends up further from it than the given error, and neither do the
// things painted on it. Points are only ever dropped, never moved, so the finest shape and this one share their points and only the list differs.
// V: points {p,n,uv,b,ao,shade,hang,kind}; ix: corners, three to a triangle. most: metres. pull(v): how many metres one unit of [facing, pattern] counts for.
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function thinner(V,ix,most,pull){const T=[],of=new Map(),pts=[],N=ix.length/3,alive=new Uint8Array(N).fill(1);for(let t=0;t<N;t++){T.push([ix[t*3],ix[t*3+1],ix[t*3+2]]);pts.push([]);for(const v of T[t]){if(!of.has(v))of.set(v,new Set());of.get(v).add(t);}}
 // Points at the same place (where a sheet closes on itself) go together.
 const key=v=>V[v].p.map(n=>Math.round(n*1e6)).join(),same=new Map();for(const v of of.keys()){const k=key(v);if(!same.has(k))same.set(k,[]);same.get(k).push(v);}
 const facing=t=>{const [a,b,c]=T[t].map(v=>V[v].p);return cross(sub(b,a),sub(c,a));};
 // How far off point v would be, read from triangle [a,b,c].
 function off(v,[a,b,c]){const A=V[a],B=V[b],C=V[c],o=V[v],u=sub(B.p,A.p),w=sub(C.p,A.p),d=sub(o.p,A.p),uu=dot(u,u),uw=dot(u,w),ww=dot(w,w),du=dot(d,u),dw=dot(d,w),k=uu*ww-uw*uw;if(k<1e-22)return 9;let y=(ww*du-uw*dw)/k,z=(uu*dw-uw*du)/k,x;y=Math.max(0,y);z=Math.max(0,z);if(y+z>1){const s=y+z;y/=s;z/=s;}x=1-y-z;
  const at=(f)=>f(A)*x+f(B)*y+f(C)*z,[pn,pu]=pull(o);let far=Math.hypot(...[0,1,2].map(i=>at(q=>q.p[i])-o.p[i]));if(far>most)return 9;const nn=[0,1,2].map(i=>at(q=>q.n[i])),l=Math.hypot(...nn)||1;far=Math.max(far,Math.hypot(...nn.map((n,i)=>n/l-o.n[i]))*pn,Math.hypot(at(q=>q.uv[0])-o.uv[0],at(q=>q.uv[1])-o.uv[1])*pu,Math.abs(at(q=>q.ao)-o.ao)*.016,Math.abs(at(q=>q.shade)-o.shade)*.016,Math.abs(at(q=>q.hang)-o.hang)*.03);
  if(far>most)return 9;let turn=0;const bones=new Set([A,B,C,o].flatMap(q=>q.b.map(([i])=>i)));for(const i of bones){const g=q=>q.b.reduce((s,[j,w])=>s+(j===i?w:0),0);turn+=Math.abs(at(g)-g(o));}return Math.max(far,turn*.012);}
 // Tries to let point a run into its neighbour b. Gives the error and what changes, or null.
 function attempt(a,b,limit){const ring=[...of.get(a)],gone=ring.filter(t=>T[t].includes(b)),left=ring.filter(t=>!T[t].includes(b));if(!gone.length||gone.length>2||!left.length)return null;
  // No two sheets may grow together: a and b share exactly the far corners of the triangles between them.
  const next=v=>new Set([...of.get(v)].flatMap(t=>T[t])),A=next(a),B=next(b);let shared=0;for(const v of A)if(v!==a&&v!==b&&B.has(v))shared++;if(shared!==gone.length)return null;
  const now=left.map(t=>T[t].map(v=>v===a?b:v));for(let i=0;i<left.length;i++){const was=facing(left[i]),[x,y,z]=now[i].map(v=>V[v].p),n=cross(sub(y,x),sub(z,x)),l=Math.hypot(...n),L=Math.max(Math.hypot(...sub(y,x)),Math.hypot(...sub(z,x)),Math.hypot(...sub(z,y)));if(dot(was,n)<.5*l*Math.hypot(...was)||l<L*L*.09)return null;}
  let worst=0;const where=[];for(const v of [a,...ring.flatMap(t=>pts[t])]){let best=9,to=0;for(let i=0;i<now.length;i++){const e=off(v,now[i]);if(e<best){best=e;to=i;}}if(best>limit)return null;worst=Math.max(worst,best);where.push([v,left[to]]);}return {worst,a,b,gone,left,where};}
 function apply({a,b,gone,left,where}){for(const t of gone){alive[t]=0;pts[t]=[];for(const v of T[t])of.get(v).delete(t);}for(const t of left){pts[t]=[];T[t]=T[t].map(v=>v===a?b:v);of.get(b).add(t);}of.delete(a);for(const [v,t] of where)pts[t].push(v);}
 for(const part of [.08,.2,.4,.7,1]){const limit=most*part;for(let round=0;round<12;round++){let dropped=0;for(const group of same.values()){const [a,a2]=group;if(!a&&a!==0||group.length>2||!of.has(a)||a2!==undefined&&!of.has(a2))continue;const kind=V[a].kind,near=new Set([...of.get(a)].flatMap(t=>T[t]));near.delete(a);if([...near].some(v=>V[v].kind!==kind))continue;
    // Along an open edge or a corner nothing is dropped.
    const closed=v=>{const n=new Map();for(const t of of.get(v))for(const w of T[t])if(w!==v)n.set(w,(n.get(w)||0)+1);return [...n.values()].filter(k=>k!==2).length;};if(a2===undefined&&closed(a))continue;
    let best=null;for(const b of near){const twins=same.get(key(b));if(a2===undefined){const r=attempt(a,b,limit);if(r&&(!best||r.worst<best[0].worst))best=[r];}
     else{const b2=twins.length===2&&twins.find(v=>v!==b);if(b2===undefined||b2===false||!of.has(b2)||closed(a)!==2||closed(a2)!==2)continue;if(![...of.get(a2)].some(t=>T[t].includes(b2)))continue;const r=attempt(a,b,limit);if(!r||r.gone.length!==1)continue;const q=attempt(a2,b2,limit);if(!q||q.gone.length!==1)continue;if(!best||Math.max(r.worst,q.worst)<best[0].worst)best=[r,q];}}
    if(best){for(const r of best)apply(r);dropped++;}}
   if(dropped<same.size*.002)break;}}
 return T.filter((_,t)=>alive[t]).flat();}
