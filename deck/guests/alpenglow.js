/* ALPENGLOW, proposé par Soukaina : de face une montagne de cristal, de dessus une fleur de nacre à cinq pétales. Tout est calculé. */
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},
  lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=Math.PI/180;
export function alpenglow(k){
  const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(1987),J=()=>rnd()*2-1,H=k.hex;
  const gold={c:H(0xeda29a),r:.2,m:1,k:-9},pearl={c:H(0xe6d9ea),r:.24,k:-8},cryst={r:.07,k:-7};
  /* nappe fermée en u : normales calculées puis tournées vers l'extérieur */
  function mesh(f,nu,nv,o){const w=nu+1,P=[],N=[],c=[0,0,0];let s=0;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(i===nu?P[j*w]:f(i/nu,j/nv,i,j));
    for(const p of P)for(let i=0;i<3;i++)c[i]+=p[i]/P.length;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=P[j*w+(i+nu-1)%nu],b=P[j*w+(i+1)%nu],d=P[Math.max(0,j-1)*w+i],e=P[Math.min(nv,j+1)*w+i],n=nrm(cross(b.map((v,q)=>v-a[q]),e.map((v,q)=>v-d[q])));N.push(n);const o1=o.mid?o.mid(j/nv):c,p=P[j*w+i];s+=n[0]*(p[0]-o1[0])+n[1]*(p[1]-o1[1])+n[2]*(p[2]-o1[2])}
    for(const[j,q]of[[0,1],[nv,nv-1]]){const a=P[j*w],b=P[j*w+(nu>>1)];if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-3){const m=[0,0,0];for(let i=0;i<nu;i++)for(let c=0;c<3;c++)m[c]+=N[q*w+i][c];const n=nrm(m);for(let i=0;i<=nu;i++)N[j*w+i]=n}}
    const sg=s<0?-1:1,g=(A,u,v,c)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i;return(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b},at=(u,v)=>P[Math.round(v*nv)*w+Math.round(u*nu)];
    k.patch((u,v)=>[g(P,u,v,0),g(P,u,v,1),g(P,u,v,2),...nrm([0,1,2].map(c=>g(N,u,v,c)*sg))],nu,nv,{lod:1,...o,...(o.tint?{col:(u,v)=>o.tint(at(u,v))}:{}),...(o.glow?{e:(u,v)=>o.glow(at(u,v))}:{})});return P}
  /* fil de rayon variable le long d'une suite de points */
  function wire(p,r,n,o){let up=null;const F=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],t=nrm(b.map((v,c)=>v-a[c]));if(!up)up=Math.abs(t[1])<.8?[0,1,0]:[1,0,0];const d=up[0]*t[0]+up[1]*t[1]+up[2]*t[2];up=nrm(up.map((v,c)=>v-d*t[c]));return[q,up,cross(t,up)]}),m=p.length-1;
    mesh((u,v,i,j)=>{const[q,a,b]=F[j],A=u*Math.PI*2,R=typeof r==='function'?r(v):r;return q.map((x,c)=>x+(a[c]*Math.cos(A)+b[c]*Math.sin(A))*R)},n,m,{...gold,d:2.5,mid:v=>p[Math.round(v*m)],...o})}
  /* courbe lissée passant par quelques points */
  const curve=(p,n)=>Array.from({length:n+1},(_,j)=>{const t=j/n*(p.length-1),i=Math.min(p.length-2,t|0),f=t-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))});
  const ball=(x,y,z,r,o,n=20)=>k.at(x,y,z,()=>mesh((u,v)=>{const a=u*Math.PI*2,b=v*Math.PI;return[Math.sin(b)*Math.cos(a)*r,Math.cos(b)*r,Math.sin(b)*Math.sin(a)*r]},n,n>>1,o));

  /* ---------- socle de nacre, filet d'or rose, plaque ---------- */
  const slab=(w,d,R,pr,o)=>mesh((u,v,i,j)=>{const[q,y]=pr[j],a=u*Math.PI*2,c=Math.cos(a),s=Math.sin(a),X=w/2-R,Z=d/2-R;
    /* contour : rectangle à coins ronds, points répartis sur les coins et les côtés */
    const L=[X*2,Z*2],per=2*(L[0]+L[1])+2*Math.PI*R;let t=u*per,x,z,nx,nz;const seg=[[L[1],0],[R*Math.PI/2,1],[L[0],0],[R*Math.PI/2,1],[L[1],0],[R*Math.PI/2,1],[L[0],0],[R*Math.PI/2,1]];let e=0;while(e<7&&t>seg[e][0]){t-=seg[e][0];e++}
    const C=[[X,Z],[-X,Z],[-X,-Z],[X,-Z]];if(e%2){const m=e>>1,A=m*Math.PI/2+t/R;nx=Math.cos(A);nz=Math.sin(A);[x,z]=C[m]}else{const m=e>>1,A=m*Math.PI/2,p=C[(m+3)%4],n=C[m],f=t/seg[e][0];nx=Math.cos(A);nz=Math.sin(A);x=mix(p[0],n[0],f);z=mix(p[1],n[1],f)}
    x+=nx*R;z+=nz*R;return q<=1?[x-nx*q,y,z-nz*q]:[x*(3-q)/2*.82,y,z*(3-q)/2*.82]},96,pr.length-1,o);
  const arc=(r,y0,y1,n=6)=>[...Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI/2;return[r-r*Math.sin(a),y0+r-r*Math.cos(a)]}).map(([q,y])=>[q,y]),...Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI/2;return[r-r*Math.cos(a),y1-r+r*Math.sin(a)]})];
  slab(7.4,4.6,1.3,[...arc(.09,0,.2,3),[1.3,.2]].map(([q,y])=>[Math.min(q,1),y]),{...gold,d:4});
  slab(7.1,4.3,1.25,[...arc(.32,.18,1.5),[1,1.5],[1.6,1.5],[2.4,1.5],[3,1.5]],{...pearl,d:6,tint:()=>H(0xddd0e6)});
  k.at(0,.84,2.17,()=>{k.box(5.3,.96,.12,.03,{c:H(0xcfae9f),r:.34,m:.6,d:5});
    k.label(0,0,.085,5.1,.86,k.decal(612,103,(x,w,h)=>{x.fillStyle='#1c1220';x.textAlign='center';x.font='700 38px '+k.MONO;x.fillText('ALPENGLOW',w/2,44);x.font='600 21px '+k.MONO;x.fillText('The summit is lit before the day begins.',w/2,82)}),{c:H(0xcfae9f),r:.34,m:.6,d:5})},-.03);

  /* ---------- pétales ---------- */
  const A0=3*D,PY=5.72,L=4.2,lift=[1.3,1.2,1.3,1.02,.02],wid=[2.35,2.45,2.35,2.45,2.3],TT=.74;
  const petal=(n,t,s)=>{const e=Math.sqrt(Math.max(0,1-t**4.6)),w=wid[n]*Math.pow(t,.72)*e,nib=Math.exp(-(((1-t)/.045)**2))*(n===4?0:1),r=.3+t*L+nib*.16,q=s*w,
      y=PY+lift[n]*t**1.75+(n===4?.1:.3)*(s*s*e*e-.25)*t*(1-.35*t)+.12*s*e*t+.05*Math.sin(q*3.1+n*2)*t+nib*.24-(n===4?.12*ss(.75,1,t):0),a=A0+n*72*D+.05*Math.sin(t*3+n),c=Math.cos(a),z=-Math.sin(a);return[c*r-z*q,y,z*r+c*q]};
  const warm=petal(4,TT+.09,-.02),pA=H(0x8c6cc6),pB=H(0xd2a8da),pC=H(0xf0aec0);
  for(let n=0;n<5;n++)mesh((u,v)=>{const t=1-(1-v)**1.8,a=u*Math.PI*2,p=petal(n,Math.max(.02,t),Math.cos(a));p[1]+=.05*Math.sin(a)*(1-.7*t**6);return p},48,26,{...pearl,d:6,mid:v=>{const p=petal(n,cl(1-(1-v)**1.8,.02,1),0);return p},
    tint:p=>{const r=Math.hypot(p[0],p[2]);return lerp(lerp(pA,pB,ss(1.6,3.3,r)),pC,.75*ss(3.6,4.6,r))},glow:p=>n===4?.9*Math.exp(-((p[0]-warm[0])**2+(p[2]-warm[2])**2)/.3):0});
  const top=(n,t,s,h=.085)=>{const p=petal(n,t,s);p[1]+=h;return p};

  /* ---------- montagne : cinq arêtes de cristal, chacune dans l'axe d'un pétale ---------- */
  const PK=10.95,NC=50,NS=8,NF=11,spire=y=>.43*(PK-y)*(1+.05*(PK-y));
  const cols=Array.from({length:NC},(_,i)=>{const n=Math.floor((i+5)/10)%5,d=(i+5)%10-5,l=Math.cos(Math.PI*d/10)**2,R=mix(1.35,2.85,l**1.25),pt=petal(n,(R-.3)/L,0)[1],b=mix(PY+.1,pt,l)-.1,hs=PK-1.72-1.05*(1-l)+[.3,-.22,.12,-.3,.05,.0,.1,-.3,.16,-.2][(d+10)%10]+J()*.12;return{i,d,l,R,b,hs,a:A0+i*7.2*D}});
  const vert=cols.map(c=>{const o=[],put=(r,y,j)=>{const q=c.d===0?j*.25:j,a=c.a+J()*.055*q,R=Math.max(0,r*(1+J()*.09*q));o.push([Math.cos(a)*R,y+J()*.14*q,-Math.sin(a)*R])},fl=1+.13*Math.cos(5*(c.a-A0)),low=c.hs-.32;
    for(let j=0;j<=NS;j++){const y=mix(PK,low,(j/NS)**.9);put(spire(y)*fl,y,j?.25+.3*j/NS:0)}
    const rt=Math.max(mix(.8,1.42,c.l),spire(c.hs)*fl+.16);put(rt*.93,c.hs,.35);
    for(let j=1;j<=NF;j++){const f=j/NF,y=mix(c.hs-.12,c.b,f);put(rt+(c.R-rt)*f**1.9,y,j===NF?.2:.95)}return o});
  const cA=H(0x55456f),cB=H(0x9379bd),cC=H(0xcfa3dc),cD=H(0xf3aab4),cE=H(0xffbf9f);
  mesh((u,v,i,j)=>vert[i%NC][j],NC,NS+NF+1,{...cryst,d:7,mid:v=>[0,mix(PK,PY,v),0],tint:p=>{const y=p[1];return lerp(lerp(lerp(lerp(cA,cB,ss(6,8,y)),cC,ss(7.6,9.1,y)),cD,ss(8.8,9.9,y)),cE,ss(9.8,10.9,y))},glow:p=>ss(8.3,10.9,p[1])});
  /* les arêtes d'or descendent du sommet et deviennent les nervures des pétales */
  const out=(p,h)=>{const r=Math.hypot(p[0],p[2])||1;return[p[0]*(1+h/r),p[1]+h*.4,p[2]*(1+h/r)]};
  for(let n=0;n<5;n++){const c=vert[n*10],ridge=c.map((p,j)=>j?out(p,.02):p),e=(cols[n*10].R-.3)/L,vein=Array.from({length:17},(_,j)=>top(n,mix(e-.01,n===4?.985:1,j/16),.035*Math.sin(j*.9+n)*(1-j/16)));
    wire([...ridge,...vein],v=>.034-.012*v,6);
    /* nervures fines, deux de chaque côté */
    for(const s of[-.62,-.33,.33,.62])wire(Array.from({length:15},(_,j)=>{const f=j/14;return top(n,mix(.55,.9-.12*Math.abs(s),f),s*ss(-.35,.75,f)*(1+.05*Math.sin(f*7+n)))}),v=>.016*(1-.6*v),5,{d:2})}
  /* liseré des dents de cristal */
  wire(Array.from({length:NC+1},(_,i)=>out(vert[i%NC][NS+1],.012)),.018,5,{d:2});

  /* ---------- tente éclairée ---------- */
  {const p=top(4,TT,-.02,.05);k.at(p[0],p[1]-.02,p[2],()=>{const w=.47,h=.74,d=.46,face=(a,b,c,e,o)=>{const n=nrm(cross(b.map((v,i)=>v-a[i]),e.map((v,i)=>v-a[i])));k.patch((u,v)=>[...lerp(lerp(a,b,u),lerp(e,c,u),v),...n],1,1,{d:8,...o})},cloth={c:H(0xd8cfdc),r:.7},fire={c:[1,.5,.22],r:.6,e:-3};
      face([w,0,d],[w,0,-d],[0,h,-d],[0,h,d],cloth);face([-w,0,-d],[-w,0,d],[0,h,d],[0,h,-d],cloth);face([w,0,-d],[-w,0,-d],[0,h,-d],[0,h,-d],cloth);
      face([-w*.92,.02,d-.02],[w*.92,.02,d-.02],[0,h*.93,d-.02],[0,h*.93,d-.02],fire);
      for(const s of[-1,1])wire([[s*w,0,d],[0,h,d]],.02,5,{d:2});wire([[0,h,d],[0,h,-d]],.018,5,{d:2});wire([[0,0,d],[0,h,d]],.01,4,{d:2})},0,.28)}

  /* ---------- tige ---------- */
  {const p=curve([[.12,1.36,.05],[.22,1.75,.03],[.46,2.5,0],[.34,3.4,0],[-.14,4.35,0],[-.4,5.1,0],[-.2,5.62,0],[0,5.85,0]],44);
    wire(p,v=>.15+.1*(1-v)+.5*Math.exp(-((v/.085)**2))+.24*ss(.86,1,v),14,{d:4})}

  /* ---------- anneau solaire ---------- */
  const CY=6.72,RR=5.2,ring=(r,q,n,o)=>wire(Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI*2+1.5*Math.PI;return[Math.cos(a)*r,CY+Math.sin(a)*r,0]}),q,o.n,o);
  ring(RR,.095,120,{n:10,d:3});ring(RR-.27,.022,100,{n:5,d:2});
  {const n=96;k.patch((u,v)=>{const i=Math.round(u*n*4),q=i%4,a=((i>>2)+.5)/n*Math.PI*2+(q<2?-.0028:.0028),w=(q===1||q===2)?((i>>2)%4===0?.17:.1):0;return[Math.cos(a)*(RR-.25+w*v),CY+Math.sin(a)*(RR-.25+w*v),0,0,0,1]},n*4,1,{c:H(0xeda29a),r:.4,m:.4,d:2})}
  const cap=(t,x,y,al,col)=>{const w=t.length*.215+.1;k.label(x+(al==='l'?w/2:al==='r'?-w/2:0),y,.05,w,.42,k.decal(Math.round(w*100),42,(c,W,h)=>{c.fillStyle=col;c.font='700 34px '+k.MONO;c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,h/2+2)}),{c:H(0xffe3d6),r:.6,fl:1,d:1})};
  for(const[t,g,al]of[['FIRST GLOW',193,'r'],['SUNRISE',166,'r'],['ASCENT',132,'r'],['ZENITH',90,'c'],['AFTERGLOW',-20,'l']]){const a=g*D,sun=g===193,r=sun?.36:.2,x=Math.cos(a)*RR,y=CY+Math.sin(a)*RR,R=r+.1;
    ball(x,y,0,r,sun?{c:[1,.62,.34],r:.5,e:-3,d:3}:{...pearl,d:4});k.at(x,y,0,()=>wire(Array.from({length:33},(_,i)=>[Math.cos(i/16*Math.PI)*R,Math.sin(i/16*Math.PI)*R,0]),.024,6,{d:2}));
    const o=R+.16;cap(t,x+(al==='r'?-o:al==='l'?o:0),y+(al==='c'?o+.16:sun?-.06:al==='l'?-.1:.08),al,sun?'#ff9a5c':'#ffe6da')}
}
