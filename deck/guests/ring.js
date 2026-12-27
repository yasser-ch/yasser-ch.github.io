/* L'Anneau : une pièce du propriétaire du bureau. Un jonc d'or lisse au-dessus d'un éclat de lave ; l'inscription ne se voit que dans le feu (deck.js, show.js).
   Lettres elfiques tracées ici à la plume, sans police : « One root to rule them all », une lettre par son, les voyelles posées au-dessus de la consonne qui suit. */
const T=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,
  nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},
  n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
/* ---------- les lettres : courbes de Bézier, hauteur d'x = 1, ligne de base = 0 ---------- */
const down=[[0,1.04],[.05,.5],[.02,-.45],[-.22,-1.42]],high=[[.2,1.95],[.06,1.45],[.03,.6],[.03,0]],low=[[0,1.04],[.04,.7],[.03,.35],[.03,0]],
  arch=(x,w,end)=>[[[x+.03,.72],[x+w*.3,1.12],[x+w*.98,1.14],[x+w,.6]],end?[[x+w,.6],[x+w,.2],[x+w*.75,-.02],[x+w*.42,.05]]:[[x+w,.6],[x+w,.35],[x+w,.2],[x+w,0]]],
  two=[...arch(0,.56),...arch(.56,.6,1)];
const dot=(x,y)=>[[x-.06,y+.07],[x-.02,y+.03],[x+.02,y-.03],[x+.06,y-.07]];
const G={/* t */t:{w:.74,s:[down,...arch(0,.74,1)]},n:{w:1.16,s:[low,...two]},/* th sonore */d:{w:1.16,s:[high,...two]},
  m:{w:1.16,s:[low,...arch(0,.56),...arch(.56,.6),[[1.16,.05],[.8,-.05],[.4,-.05],[.0,.03]]]},
  r:{w:.72,s:[[[0,1.0],[-.02,.45],[.2,.02],[.62,.32]],[[.72,1.05],[.74,.3],[.45,-.75],[-.32,-1.4]]]},
  l:{w:.86,s:[[[0,.72],[.12,1.18],[.84,1.2],[.84,.6]],[[.84,.6],[.82,.1],[.12,.35],[.1,-.2]],[[.1,-.2],[.1,-.72],[.6,-.78],[1.0,-.5]]]},
  i:{w:.1,s:[[[.05,1.04],[.09,.7],[.08,.3],[.02,0]]]}},
  /* signes : o, oo, u, a, e ; e muet, consonne double */
  S={o:c=>[[[c-.1,1.42],[c+.3,1.5],[c+.34,1.95],[c-.06,1.9]]],oo:c=>[...S.o(c-.24),...S.o(c+.2)],u:c=>[[[c+.12,1.42],[c-.3,1.5],[c-.32,1.95],[c+.08,1.9]]],e:c=>[[[c+.08,1.4],[c+.07,1.6],[c+.06,1.8],[c+.04,2.0]]],
    a:c=>[[-.2,1.5],[.2,1.5],[0,1.85]].map(([x,y])=>dot(c+x,y)),_:c=>[dot(c,-.42)],'=':c=>[[[c-.1,-1.02],[c+.1,-.9],[c+.3,-1.12],[c+.5,-1.0]]]};
/* one · root · to · rule · them · all */
const TEXT=[['n','o','_'],0,['r'],['t','oo'],0,['t'],['i','o'],0,['r'],['l','u','_'],0,['d'],['m','e'],0,['l','a','='],1];
function engrave(x,W,H){
  x.fillStyle='#000';x.fillRect(0,0,W,H);
  const GAP=.13,SP=.34,line=TEXT;let L=0;for(const t of line)L+=t===0?SP:t===1?1.5:G[t[0]].w+GAP;
  const k=H*.185,kx=W/L,base=H*.575,all=[];let p=GAP/2;
  for(const t of line){if(t===0){p+=SP;continue}if(t===1){all.push(dot(p+.75,.4));p+=1.5;continue}
    const g=G[t[0]];for(const s of g.s)all.push(s.map(q=>[q[0]+p,q[1]]));for(const m of t.slice(1))for(const s of S[m](g.w*.52))all.push(s.map(q=>[q[0]+p,q[1]]));p+=g.w+GAP}
  /* plume large tenue de biais : pleins et déliés */
  const path=()=>{x.beginPath();const nx=k*.07,ny=-k*.06;for(const s of all){let o=null;for(let i=0;i<=22;i++){const t=i/22,m=1-t,q=[0,1].map(c=>m*m*m*s[0][c]+3*m*m*t*s[1][c]+3*m*t*t*s[2][c]+t*t*t*s[3][c]),X=(q[0]+.3*(q[1]-.5))*kx,Y=base-q[1]*k;
      if(o){const a=[[o[0]-nx,o[1]-ny],[o[0]+nx,o[1]+ny],[X+nx,Y+ny],[X-nx,Y-ny]];let A=0;for(let j=0;j<4;j++){const b=a[(j+1)%4];A+=a[j][0]*b[1]-b[0]*a[j][1]}if(A<0)a.reverse();a.forEach((b,j)=>j?x.lineTo(...b):x.moveTo(...b));x.closePath()}o=[X,Y]}}};
  /* rouge : le trait ; vert : son halo */
  path();x.lineJoin='round';x.lineWidth=k*.035;x.shadowColor='#0f0';x.fillStyle=x.strokeStyle='#0f0';for(const b of[k*.7,k*.32]){x.shadowBlur=b;x.globalAlpha=.6;x.fill()}x.globalAlpha=1;x.shadowBlur=0;x.shadowColor='transparent';
  x.globalCompositeOperation='lighter';x.fillStyle=x.strokeStyle='#f00';x.fill();x.stroke();x.globalCompositeOperation='source-over';
}
const SZ=.68;/* taille : une bague posée là, pas un accessoire de scène */
export const RING={c:[0,4.8*SZ,0],rx:.2,rz:-.13,R:2.92*SZ};
export function ring(k){
  const H=k.hex,{c,rx,rz,R}=RING,W=.86*SZ,TH=.4*SZ,IN=.2*SZ,EX=.84,gold=H(0xd9a441),strip=k.decal(1020,300,engrave);
  /* le jonc : deux faces, dehors et dedans ; l'inscription y tient une fois par quart de tour, répétée par deck.js (M.z : demi-tours, +8 dedans) */
  k.mark('ring.band',()=>k.at(...c,()=>{for(const inn of[0,1])
    k.patch((u,v)=>{const a=u*T+(inn?0:Math.PI)/* couture là où on ne la voit pas */,f=(v-.5)*Math.PI*(inn?-1:1),s=Math.sin(f),q=Math.cos(f),y=W*Math.sign(s)*Math.pow(Math.abs(s),EX),b=(inn?-IN:TH)*Math.pow(q,EX),
        n=nrm([(inn?-1:1)*Math.pow(q+1e-4,2-EX)/(inn?IN:TH),Math.sign(s)*Math.pow(Math.abs(s),2-EX)/W])/* jonc bombé dehors, à peine creusé dedans, sans arête */,r=R+b;return[Math.sin(a)*r,y,Math.cos(a)*r,Math.sin(a)*n[0],n[1],Math.cos(a)*n[0]]},128,32,
      {c:gold,r:.07,m:1,k:-10,lod:1,d:4.6,dec:strip,solid:1,e:u=>inn?8+(316-u*360)/180+2:(u*360-180+62)/180+2/* début d'écriture : au bord gauche, vu de la caméra */,
       /* même sens de lecture dehors et dedans */uv:(u,v)=>{const s=Math.sin((v-.5)*Math.PI),y=Math.sign(s)*Math.pow(Math.abs(s),EX)*(inn?-1:1);return[0,.5-y*.5]}})},rx,0,rz));
  /* ---------- l'éclat de lave, encore tiède dans ses fentes ---------- */
  const crack=(X,Z)=>{const a=n2(X*1.3+9,Z*1.3+4)-.5,b=n2(X*1.1+40,Z*1.1+31)-.5;return Math.abs(n2(X*.8+a*1.3+20,Z*.8+b*1.3+7)-.5)},
    nu=160,nv=48,w=nu+1,P=[],N=[],C=[],E=[],cold=H(0x15110f),ash=H(0x2c2623),hot=H(0xff5a12);
  const pt=(u,v)=>{const a=u*T,X0=Math.sin(a),Z0=Math.cos(a),e=1+.13*Math.sin(a*3+.7)+.08*Math.sin(a*5+2)+.05*Math.sin(a*9),r=(1-v)*3.4*e,X=X0*r,Z=Z0*r,t=1-v,dome=1.45*Math.pow(1-Math.pow(t,3.2),.62),
      fac=(Math.floor(n2(X*1.5+3,Z*1.5+8)*5)/5-.4)*.55+(n2(X*3.2,Z*3.2+5)-.5)*.3,k0=1-ss(.012,.05,crack(X,Z));return[[X,Math.max(0,(dome+fac*ss(0,.3,v)-.3*Math.exp(-r*r*.5))*ss(0,.06,v)-k0*.1*ss(.05,.2,v)),Z].map(q=>q*SZ),k0*ss(.08,.25,v)]};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[p,q]=pt((i%nu)/nu,Math.pow(j/nv,.85));P.push(p);E.push(q);const g=n2(p[0]*3.5+60,p[2]*3.5+p[1]*3);C.push([0,1,2].map(c=>mix(mix(cold[c],ash[c],g*g),hot[c],q*q)))}
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=P[j*w+(i%nu+nu-1)%nu],r=P[j*w+(i%nu+1)%nu],a=P[Math.max(0,j-1)*w+i],b=P[Math.min(nv,j+1)*w+i],n=nrm(cross(r.map((v,c)=>v-l[c]),b.map((v,c)=>v-a[c])));N.push(j===nv?[0,1,0]:n[1]<-.2?n.map(v=>-v):n)}
  const id=(u,v)=>Math.round(v*nv)*w+Math.round(u*nu);
  k.mark('ring.rock',()=>k.patch((u,v)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i,g=A=>[0,1,2].map(c=>(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b);return[...g(P),...nrm(g(N))]},nu,nv,
    {r:.62,d:4.4,lod:1,col:(u,v)=>C[id(u,v)],e:(u,v)=>{const q=E[id(u,v)];return q>.12?.51+q*.45:0}}));
}
export const _engrave=engrave;
