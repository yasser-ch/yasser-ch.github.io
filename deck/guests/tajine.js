/* Tajine d'agneau aux pruneaux, proposé par Khalil. Tout est calculé : terre cuite tournée, viande, pruneaux, amandes, sauce. */
const nrm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]},mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let f=x-a,g=y-b,h=z-c;f*=f*(3-2*f);g*=g*(3-2*g);h*=h*(3-2*h);
  const q=k=>mix(mix(hs(a,b,c+k),hs(a+1,b,c+k),f),mix(hs(a,b+1,c+k),hs(a+1,b+1,c+k),f),g);return mix(q(0),q(1),h)};
const fbm=(x,y,z)=>vn(x,y,z)*.55+vn(x*2.1+7,y*2.1,z*2.1)*.29+vn(x*4.3,y*4.3+5,z*4.3)*.16;
const ridge=(x,y,z)=>1-Math.abs(vn(x,y,z)*2-1);
/* courbe lissée, points répartis à distance égale */
const curve=(p,n)=>{const o=[],L=[0],K=24,m=p.length-1,at=t=>{const i=Math.min(m-1,t|0),f=t-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(m,i+2)];return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
  let q=at(0);for(let i=1;i<=m*K;i++){const r=at(i/K);L.push(L[i-1]+Math.hypot(r[0]-q[0],r[1]-q[1]));q=r}
  for(let j=0,i=0;j<=n;j++){const s=L[m*K]*j/n;while(i<m*K-1&&L[i+1]<s)i++;o.push(at((i+(s-L[i])/(L[i+1]-L[i]||1))/K))}return o};
export function tajine(k){
  const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(4711),H=h=>k.hex(h),lerp=(a,b,t)=>[0,1,2].map(i=>mix(a[i],b[i],t));
  /* nappe de points avec normales calculées ; wrap : fermée en u ; out : sens de la normale */
  function mesh(f,nu,nv,o){const w=nu+1,P=[],N=[],wr=o.wrap;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(wr&&i===nu?P[j*w]:f(i/nu,j/nv));
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=j*w+(wr?(i+nu-1)%nu:Math.max(0,i-1)),r=j*w+(wr?(i+1)%nu:Math.min(nu,i+1)),a=P[l],b=P[r],c=P[Math.max(0,j-1)*w+i],d=P[Math.min(nv,j+1)*w+i],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],g=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];N.push(nrm(e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]))}
    if(o.poles)for(const[j,q]of[[0,1],[nv,nv-1]]){const m=[0,0,0];for(let i=0;i<nu;i++)for(let c=0;c<3;c++)m[c]+=N[q*w+i][c];const n=nrm(...m);for(let i=0;i<=nu;i++)N[j*w+i]=n}
    const sg=o.sg||1,g=(A,u,v,c)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i;return(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b};
    const cc=o.tint&&((u,v)=>{const q=Math.round(v*nv)*w+Math.round(u*nu);return o.tint(P[q],N[q],u,v)});
    k.patch((u,v)=>[g(P,u,v,0),g(P,u,v,1),g(P,u,v,2),...nrm(g(N,u,v,0)*sg,g(N,u,v,1)*sg,g(N,u,v,2)*sg)],nu,nv,{lod:1,...o,...(cc?{col:cc}:{})})}
  /* ---------- terre cuite ---------- */
  const clay=H(0x7f412b),deep=H(0x562718),pale=H(0x975a40);
  const terra=s=>(p,n)=>{const a=fbm(p[0]*.7+s,p[1]*1.6,p[2]*.7),b=vn(p[0]*6,p[1]*9,p[2]*6+s);return lerp(lerp(deep,clay,ss(.22,.6,a+.12)),pale,.32*ss(.58,.85,a)+.1*b)};
  const spin=(pts,nv,wob)=>{const c=curve(pts,nv);return(u,v)=>{const[r,y]=c[Math.round(v*nv)],a=(u+.5)*Math.PI*2,q=r+(r>.4?wob*Math.sin(y*17+Math.sin(a)*.5)+wob*1.6*(vn(Math.sin(a)*1.5+3,y*.8,Math.cos(a)*1.5)-.5):0);return[Math.sin(a)*q,y,Math.cos(a)*q]}};
  const mat={r:.3,c:clay};
  /* le plat : pied, flanc évasé, lèvre ronde, intérieur */
  mesh(spin([[0,.12],[2.6,.12],[3,0],[3.25,.06],[3.4,.35],[4.05,.95],[4.62,1.6],[4.86,2],[4.98,2.2],[4.95,2.38],[4.78,2.45],[4.6,2.36],[4.46,2.12],[4.3,1.8],[4.1,1.35]],72,.008),112,72,{...mat,wrap:1,sg:SG.dish,d:6,tint:terra(2)});
  const RI=4.36,SY=1.92;
  /* ---------- la viande : chaque morceau est un volume bosselé, fibreux ---------- */
  const meats=[
    {c:[-1.75,2.15,-1.35],s:[1.55,1.1,1.25],q:.5,n:1},{c:[1.55,2.15,-1.6],s:[1.65,1.12,1.2],q:-.35,n:9},
    {c:[2,2.05,1.2],s:[1.4,1,1.2],q:.7,n:17},{c:[-.75,2.25,1.1],s:[1.75,1.2,1.25],q:-.65,n:25,shank:1}];
  for(const m of meats){const c=Math.cos(m.q),s=Math.sin(m.q);m.f=(dx,dy,dz)=>{const x=dx*m.s[0],y=dy*m.s[1],z=dz*m.s[2],
      lump=(vn(x*1.05+m.n,y*1.05,z*1.05)-.5)*.62,fib=(ridge(x*1.3+m.n,y*4.6+lump*3,z*4.6)-.5)*.17+(ridge(x*2.4+m.n,y*10+lump*5,z*10)-.5)*.07,fine=(fbm(x*5+m.n,y*8,z*8)-.5)*.13,e=1+lump+fib+fine;return[m.c[0]+(x*c+z*s)*e,m.c[1]+y*e,m.c[2]+(-x*s+z*c)*e]}}
  const sph=(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,r=Math.sin(b);return[Math.sin(a)*r,Math.cos(b),Math.cos(a)*r]};
  const mA=H(0x64361a),mB=H(0x261006),mC=H(0x8d5f30);
  for(const m of meats)mesh((u,v)=>m.f(...sph(u,v)),104,64,{wrap:1,poles:1,sg:SG.ball,r:.3,c:H(0x55301a),d:9,tint:(p,n)=>{const a=fbm(p[0]*2.2+m.n,p[1]*3.4,p[2]*2.2),b=ridge(p[0]*3+m.n,p[1]*7,p[2]*5);return lerp(lerp(mB,mA,ss(.28,.64,a*.75+b*.22)),mC,.55*ss(.6,.8,a)*b)}});
  /* hauteur de ce qui dépasse en (x,z), pour y poser le reste */
  const top=(x,z)=>{let y=SY,g=[0,1,0];for(const m of meats){const c=Math.cos(m.q),s=Math.sin(m.q),X=x-m.c[0],Z=z-m.c[2],a=(X*c-Z*s)/m.s[0],b=(X*s+Z*c)/m.s[2];let q=1-a*a-b*b;if(q<=.02)continue;q=Math.sqrt(q);
      /* deux corrections suffisent pour tomber sur la surface bosselée */
      let dx=a,dz=b,p;for(let i=0;i<5;i++){const r=Math.sqrt(Math.max(.02,1-dx*dx-dz*dz)),l=Math.hypot(dx,r,dz);p=m.f(dx/l,r/l,dz/l);const ex=(x-p[0]),ez=(z-p[2]);dx=cl(dx+(ex*c-ez*s)/m.s[0]*.8,-.97,.97);dz=cl(dz+(ex*s+ez*c)/m.s[2]*.8,-.97,.97)}
      if(p[1]>y&&Math.hypot(x-p[0],z-p[2])<.25){y=p[1];g=nrm((a*c+b*s)/m.s[0],q/m.s[1],(-a*s+b*c)/m.s[2])}}return{y,g}};
  /* l'os du jarret, dressé vers l'arrière */
  {const A=[-.55,2.5,.95],B=[1.05,5.15,-.35],d=nrm(B[0]-A[0],B[1]-A[1],B[2]-A[2]),x=nrm(d[1],-d[0],0),z=[x[1]*d[2]-x[2]*d[1],x[2]*d[0]-x[0]*d[2],x[0]*d[1]-x[1]*d[0]],L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
    const pr=curve([[.8,-.2],[.66,.35],[.42,.85],[.29,1.4],[.27,2],[.33,2.6],[.47,L-.1],[.46,L+.14],[.3,L+.24],[0,L+.2]],56);
    mesh((u,v)=>{const[r,y]=pr[Math.round(v*56)],a=u*Math.PI*2,t=ss(L-1,L,y),q=r*(1+.3*t*Math.cos(2*a+.5)+(1-ss(.5,1.3,y))*(fbm(Math.sin(a)*2,y*2.5,Math.cos(a)*2)-.5)*.9+.12*(vn(Math.sin(a)*2+5,y*2,Math.cos(a)*2)-.5)),h=y-.09*t*Math.cos(2*a+.5)**2*(r<.4?2:1),c=Math.cos(a)*q,s=Math.sin(a)*q;return[0,1,2].map(i=>A[i]+d[i]*h+x[i]*c+z[i]*s)},48,56,{wrap:1,sg:SG.bone,r:.34,c:H(0xc79a58),d:9,
      tint:(p,n,u,v)=>{const y=pr[Math.round(v*56)][1],a=fbm(p[0]*3,p[1]*3,p[2]*3),m=ss(1.25,.7,y+(a-.5)*1.2);return lerp(lerp(H(0xb88a5e),H(0x824a28),ss(.42,.7,a)*.8),lerp(mB,mA,a*1.2),m)}})}
  /* ---------- sauce : lisse, brillante, remontée autour de la viande ---------- */
  mesh((u,v)=>{const r=RI*Math.sqrt(v)*(v>.999?1.02:1),a=(u+.5)*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;return[x,SY+(fbm(x*1.6,3,z*1.6)-.5)*.2+Math.max(0,fbm(x*4.2,8,z*4.2)-.56)*.7+.06*ss(3.9,4.4,r),z]},150,54,{wrap:1,sg:SG.sauce,r:.17,c:H(0x4a270d),d:8,
    tint:p=>{const a=fbm(p[0]*1.3+4,1,p[2]*1.3),b=fbm(p[0]*5,6,p[2]*5);return lerp(lerp(H(0x2c1406),H(0x5c3210),ss(.3,.62,a)),H(0x8a581f),.6*ss(.55,.72,b))}});
  /* ---------- pruneaux : noirs, brillants, ridés ---------- */
  const place=(x,z,lift,turn,tip,f)=>{const{y,g}=top(x,z),fx=Math.atan2(g[2],g[1])*.75,fz=-Math.asin(cl(g[0],-1,1))*.75;k.at(x,y+lift,z,()=>k.at(0,0,0,f,tip,turn),fx,0,fz)};
  const prunes=[[-3.3,.35],[-2.75,1.6],[.75,2.35],[3.3,-.2],[.05,-.65],[-.15,-2.9],[-3.05,-2.35],[3.25,-2.05],[-1.3,3.2],[2.35,2.95],[.75,-1.0,1]];
  prunes.slice(0,10).forEach(([x,z],n)=>{const a=.66+rnd()*.12,b=.44+rnd()*.07,c=.54+rnd()*.08,t=rnd()*6;place(x,z,.12,t,(rnd()-.5)*.4,()=>mesh((u,v)=>{const[dx,dy,dz]=sph(u,v),w=vn(dx*1.6+n*5,dy*1.6,dz*1.6)*1.4,e=1-.17*ridge(dx*2.1+w+n*3,dy*3.4+w,dz*3.6)**3-.07*ridge(dx*5+w*2,dy*6+n,dz*6+w)**2+.1*(vn(dx*1.3+n,dy,dz*1.3)-.5);return[dx*a*e,dy*b*e,dz*c*e]},60,38,{wrap:1,poles:1,sg:SG.ball,r:.2,c:H(0x1a0f12),d:9,tint:p=>lerp(H(0x0b0709),H(0x35191a),ss(.45,.8,fbm(p[0]*3+n,p[1]*3,p[2]*3))*.7)}))});
  /* ---------- amandes : mondées, dorées, une pointe et un côté rond ---------- */
  const al=[],far=(x,z,d)=>al.every(q=>Math.hypot(q[0]-x,q[1]-z)>d)&&prunes.every(q=>Math.hypot(q[0]-x,q[1]-z)>.74);
  for(let i=0;i<900&&al.length<30;i++){const r=3.95*Math.sqrt(rnd()),a=rnd()*6.2832,x=Math.sin(a)*r,z=Math.cos(a)*r;if(far(x,z,.72)&&Math.hypot(x+.3,z-.7)>.75)al.push([x,z])}
  al.forEach(([x,z],n)=>{const s=.82+rnd()*.18,t=rnd()*6.28,g=rnd();place(x,z,.09,t,(rnd()-.5)*.35,()=>mesh((u,v)=>{const y=v*2-1,r=Math.sqrt(Math.max(0,1-y*y))*(1-.34*y-.12*y*y),a=u*Math.PI*2,q=1+.02*Math.sin(a*9);return[Math.sin(a)*r*.27*q*s,Math.cos(a)*r*.155*q*s,y*.46*s]},20,16,{wrap:1,poles:1,sg:SG.nut,r:.36,c:H(0xb07a40),d:9,tint:p=>{const e=ss(.1,.46,Math.abs(p[2]));return lerp(lerp(H(0xc48f50),H(0xa3602a),g*.8),H(0x6f3512),e*.55+.25*ss(.5,.75,fbm(p[0]*8+n,p[1]*8,p[2]*8)))}}))});
  /* ---------- couvercle : cône peint, appuyé sur le bord du plat ---------- */
  const lid=k.decal(384,420,(x,w,h)=>{const y=t=>h*(1-t);x.strokeStyle='#160b08';x.fillStyle='#160b08';x.lineCap='round';x.lineJoin='round';
    const line=(t,l)=>{x.lineWidth=l;x.beginPath();x.moveTo(-4,y(t));x.lineTo(w+4,y(t));x.stroke()};
    line(.165,7);line(.2,2.5);line(.44,2.5);line(.47,6);line(.735,6);line(.76,2.5);
    for(let i=0;i<2;i++){const c=w*(i+.5)/2,q=w/4;
      /* grandes pointes et leurs échos */
      for(const[d,l]of[[0,6],[.035,2.5],[.07,2.5]]){x.lineWidth=l;x.beginPath();x.moveTo(c-q,y(.205));x.lineTo(c,y(.435-d));x.lineTo(c+q,y(.205));x.stroke()}
      x.beginPath();x.moveTo(c,y(.325));x.lineTo(c+17,y(.265));x.lineTo(c,y(.215));x.lineTo(c-17,y(.265));x.fill();
      for(const s of[-1,1])for(let j=0;j<4;j++){x.beginPath();x.arc(c+s*(q-6),y(.32+j*.03),5-j*.7,0,7);x.fill()}
      /* étage du haut : palmes */
      x.lineWidth=5;x.beginPath();x.moveTo(c,y(.475));x.lineTo(c,y(.7));x.stroke();
      for(let j=0;j<5;j++)for(const s of[-1,1]){x.lineWidth=4;x.beginPath();x.moveTo(c,y(.5+j*.036));x.quadraticCurveTo(c+s*(40-j*5),y(.505+j*.036),c+s*(56-j*7),y(.55+j*.036));x.stroke()}
      for(const s of[-1,1]){x.lineWidth=3;x.beginPath();x.moveTo(c+s*q,y(.48));x.lineTo(c+s*(q-12),y(.6));x.lineTo(c+s*q,y(.72));x.stroke()}}});
  const inn=[[.05,4.7],[.8,4.3],[2.6,2.1],[3.95,.4],[4.1,.08],[4.22,0]],outp=[[4.22,0],[4.4,.06],[4.44,.3],[4.38,.52],[4.12,.72],[3.35,1.75],[2.45,3.1],[1.6,4.5],[1.08,5.4],[.9,5.72],[.93,5.95],[1.12,6.35],[1.2,6.68],[1.12,6.84],[.92,6.8],[.6,6.66],[0,6.6]];
  /* bord avant posé sur la lèvre, bord arrière sur la table */
  const tilt=-Math.asin(2.3/8.75);
  k.at(-1.5,2.42,-4.15,()=>k.at(0,0,-4.38,()=>{
    mesh(spin(inn,30,0),72,30,{...mat,r:.6,wrap:1,sg:SG.inn,d:4,tint:terra(8)});
    const o=spin(outp,84,.008);for(let q=0;q<4;q++)mesh((u,v)=>o((u+q)/4,v),34,84,{...mat,sg:SG.lid,d:6,dec:lid,solid:1,tint:terra(5)})
  }),tilt,-.18);
}
/* sens des normales selon la nappe */
const SG={dish:1,ball:-1,bone:-1,sauce:-1,nut:-1,inn:1,lid:1};
