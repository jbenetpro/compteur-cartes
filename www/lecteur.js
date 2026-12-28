/* Lecture des cartes (Uno, 6 qui prend) dans l'appareil : aucun envoi sur Internet.
   1. repère les cartes, 2. recadre chacune, 3. l'identifie. Un modèle par jeu, voir LISEZMOI pour leurs sources. */
window.lecteurCartes=M=>{
  const raw=Uint8Array.from(atob(M.w),c=>c.charCodeAt(0));let off=0;
  const load=l=>{const n=l.o*l.i*l.k[0]*l.k[1],s=new Float32Array(raw.slice(off,off+4*l.o).buffer);off+=4*l.o;const b=new Float32Array(raw.slice(off,off+4*l.o).buffer);off+=4*l.o;const q=new Int8Array(raw.buffer,off,n);off+=n;const w=new Float32Array(n),m=n/l.o;for(let i=0;i<n;i++)w[i]=q[i]*s[i/m|0];return{...l,w,b}};
  const D={};for(const k in M.det)D[k]=M.det[k].map(load);const C=M.cls.map(load);
  const conv=(t,l)=>{const{d,c,h,w}=t,[kh,kw]=l.k,s=l.s,p=l.p,H=((h+2*p-kh)/s|0)+1,W=((w+2*p-kw)/s|0)+1,N=H*W,o=new Float32Array(l.o*N),dw=l.g>1;
    for(let z=0;z<l.o;z++){const O=z*N,e=O+N;o.fill(l.b[z],O,e);
      for(let y=dw?z:0,yn=dw?z+1:c;y<yn;y++){const I=y*h*w,wb=dw?z*kh*kw:(z*c+y)*kh*kw;
        for(let a=0;a<kh;a++)for(let b=0;b<kw;b++){const v=l.w[wb+a*kw+b];if(!v)continue;
          if(kh===1&&s===1){for(let i=0;i<N;i++)o[O+i]+=v*d[I+i];continue}
          const x0=Math.max(0,Math.ceil((p-b)/s)),x1=Math.min(W-1,Math.floor((w-1+p-b)/s)),y0=Math.max(0,Math.ceil((p-a)/s)),y1=Math.min(H-1,Math.floor((h-1+p-a)/s));
          for(let j=y0;j<=y1;j++){let u=I+(j*s+a-p)*w+x0*s+b-p,r=O+j*W+x0;for(let x=x0;x<=x1;x++,u+=s)o[r++]+=v*d[u]}}}
      if(l.r)for(let i=O;i<e;i++)if(o[i]<0)o[i]=0}
    return{d:o,c:l.o,h:H,w:W}};
  const run=(t,ls)=>ls.reduce(conv,t);
  const up=(a,b)=>{const o=new Float32Array(b.d);for(let z=0;z<b.c;z++)for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)o[(z*b.h+y)*b.w+x]+=a.d[(z*a.h+(y>>1))*a.w+(x>>1)];return{...b,d:o}};
  const planes=(px,w,h)=>{const n=w*h,d=new Float32Array(3*n);for(let i=0;i<n;i++)for(let k=0;k<3;k++)d[k*n+i]=px[4*i+k]/255;return{d,c:3,h,w}};
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
  const halve=(src,w,h,W,H)=>{let c=src,a=w,b=h;while(a>W*2){const[d,x]=canvas(a>>1,b>>1);x.drawImage(c,0,0,a>>1,b>>1);c=d;a>>=1;b>>=1}const[d,x]=canvas(W,H);x.imageSmoothingQuality='high';x.drawImage(c,0,0,W,H);return x.getImageData(0,0,W,H)};
  /* transformation du carré unité vers un quadrilatère */
  const homo=q=>{const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,z=a*d-b*c||1e-9,g=(sx*d-b*sy)/z,h=(a*sy-sx*c)/z;return(u,v)=>{const w=g*u+h*v+1;return[((x1-x0+g*x1)*u+(x3-x0+h*x3)*v+x0)/w,((y1-y0+g*y1)*u+(y3-y0+h*y3)*v+y0)/w]}};
  const cut=(I,q)=>{const[W,H]=M.taille||[64,96],f=homo(q),n=W*H,d=new Float32Array(3*n),{data:p,width:w,height:h}=I,s=Math.max(1,Math.min(5,Math.round(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])/H)));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0;for(let j=0;j<s;j++)for(let i=0;i<s;i++){let[X,Y]=f((x+(i+.5)/s)/W,(y+(j+.5)/s)/H);X=Math.max(0,Math.min(w-1.001,X-.5));Y=Math.max(0,Math.min(h-1.001,Y-.5));const a=X|0,c=Y|0,u=X-a,v=Y-c,k=4*(c*w+a),A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,E=u*v,l=4*w;r+=A*p[k]+B*p[k+4]+C*p[k+l]+E*p[k+l+4];g+=A*p[k+1]+B*p[k+5]+C*p[k+l+1]+E*p[k+l+5];b+=A*p[k+2]+B*p[k+6]+C*p[k+l+2]+E*p[k+l+6]}
      const o=y*W+x,m=s*s*255;d[o]=r/m;d[n+o]=g/m;d[2*n+o]=b/m}return{d,c:3,h:H,w:W}};
  const soft=l=>{const m=Math.max(...l),e=l.map(x=>Math.exp(x-m)),s=e.reduce((a,x)=>a+x);return e.map(x=>x/s)};
  const nv=M.v.length,nc=M.col.length,ask=(I,q)=>{const o=[...run(cut(I,q),C).d],f=homo(q),r=o.slice(nv+nc);return{v:soft([...o.slice(0,nv)].map((x,i)=>allow&&i<nv-1&&!allow.has(M.v[i])?-99:x)),c:soft(o.slice(nv,nv+nc)),q:[[0,0],[1,0],[1,1],[0,1]].map(([u,v],i)=>f(u+r[2*i]/5,v+r[2*i+1]/5))}};
  const pause=()=>new Promise(r=>setTimeout(r));
  const find=(src,w,h,L)=>{const k=L/Math.max(w,h),W=Math.max(1,Math.round(w*k/32))*32,H=Math.max(1,Math.round(h*k/32))*32,t=planes(halve(src,w,h,W,H).data,W,H),a=run(t,D.a),b=run(a,D.b),c=run(b,D.c),o=run(up(run(up(run(c,D.lc),run(b,D.lb)),D.m),run(a,D.la)),D.h),n=o.h*o.w,r=[],P=i=>1/(1+Math.exp(-o.d[i]));
    for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const i=y*o.w+x,v=o.d[i];if(v<TH)continue;let top=true;for(let j=-1;j<2&&top;j++)for(let e=-1;e<2;e++)if(y+j>=0&&y+j<o.h&&x+e>=0&&x+e<o.w&&o.d[i+j*o.w+e]>v){top=false;break}if(!top)continue;
      const g=k=>o.d[k*n+i];r.push({p:P(i),x:(x+.5+g(1))*8*w/W,y:(y+.5+g(2))*8*h/H,w:Math.exp(g(3))*32*w/W,h:Math.exp(g(4))*48*h/H,a:Math.atan2(g(6),g(5))/2})}return r};
  const TH=Math.log(.25/.75);
  const quad=d=>{const c=Math.cos(d.a),s=Math.sin(d.a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[d.x+i*d.w/2*c-j*d.h/2*s,d.y+i*d.w/2*s+j*d.h/2*c])};
  const mid=q=>[0,1].map(k=>q.reduce((t,p)=>t+p[k],0)/4),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let allow=null;
  return async(src,w,h,opt={})=>{allow=opt.ok?new Set(opt.ok):null;const[cv,x]=canvas(w,h);x.drawImage(src,0,0,w,h);const I=x.getImageData(0,0,w,h);let l=[];for(const L of opt.L||[512,320]){l.push(...find(cv,w,h,L));await pause()}
    l.sort((a,b)=>b.p-a.p);const out=[];let n=0;
    for(const d of l.slice(0,60)){if(out.some(o=>dist([d.x,d.y],o.m)<.3*o.w))continue;let q=quad(d),r=ask(I,q);if(r.v[nv-1]>.9)continue;q=r.q;r=ask(I,q);const m=mid(r.q),W=(dist(r.q[0],r.q[1])+dist(r.q[2],r.q[3]))/2,H=(dist(r.q[0],r.q[3])+dist(r.q[1],r.q[2]))/2;
      if(++n%4===0)await pause();const i=r.v.indexOf(Math.max(...r.v)),j=r.c.indexOf(Math.max(...r.c));if(i===nv-1||r.v[i]<.4||H/W<(M.ratio||[1.05])[0]||H/W>(M.ratio||[0,2.2])[1])continue;
      const e={v:M.v[i],c:M.col[j],sur:r.v[i]>.8&&r.c[j]>.7&&d.p>.5,s:r.v[i],sc:r.c[j],p:d.p,m,w:W,h:H,q:r.q},z=out.findIndex(o=>dist(o.m,m)<.5*Math.min(o.w,W));if(z<0)out.push(e);else if(e.s*e.p>out[z].s*out[z].p)out[z]=e}
    /* sens de lecture : ligne par ligne, de gauche à droite */
    out.sort((a,b)=>a.m[1]-b.m[1]);const rows=[];for(const e of out){const r=rows[rows.length-1];if(r&&e.m[1]-r[r.length-1].m[1]<.45*Math.min(e.h,r[0].h))r.push(e);else rows.push([e])}
    return rows.flatMap(r=>r.sort((a,b)=>a.m[0]-b.m[0]))}};
