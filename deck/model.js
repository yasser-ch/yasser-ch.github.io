/* Le cyberdeck, décrit en code. Unités : centimètres. x à droite, y en haut, z vers le visiteur.
   Partagé par l'affichage (deck.js) et par le calcul de lumière hors ligne : ne pas modifier sans recalculer light.webp. */
import {ITEMS} from './items.js';
export const ATLAS=2048;
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const mix=(a,b,t)=>a+(b-a)*t;
const hex=h=>[16,8,0].map(s=>Math.pow((h>>s&255)/255,2.2));
export const KEYS=[
 [['Escape','esc'],['Digit1','&'],['Digit2','é'],['Digit3','"'],['Digit4',"'"],['Digit5','('],['Digit6','-'],['Digit7','è'],['Digit8','_'],['Digit9','ç'],['Digit0','à'],['Minus',')'],['Equal','='],['Backspace','⌫',1.5]],
 [['Tab','⇥',1.5],['KeyQ','A'],['KeyW','Z'],['KeyE','E'],['KeyR','R'],['KeyT','T'],['KeyY','Y'],['KeyU','U'],['KeyI','I'],['KeyO','O'],['KeyP','P'],['BracketLeft','^'],['BracketRight','$'],['Backslash','*']],
 [['CapsLock','⇪',1.75],['KeyA','Q'],['KeyS','S'],['KeyD','D'],['KeyF','F'],['KeyG','G'],['KeyH','H'],['KeyJ','J'],['KeyK','K'],['KeyL','L'],['Semicolon','M'],['Quote','ù'],['Enter','↵',1.75]],
 [['ShiftLeft','⇧',2.1],['KeyZ','W'],['KeyX','X'],['KeyC','C'],['KeyV','V'],['KeyB','B'],['KeyN','N'],['KeyM',','],['Comma',';'],['Period',':'],['Slash','!'],['ShiftRight','⇧',2.4]],
 [['ControlLeft','ctrl',1.25],['MetaLeft','◆',1.25],['AltLeft','alt',1.25],['Space','',5.75],['AltRight','alt',1.25],['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['ArrowRight','→']]
];
/* les triangles ne servent qu'au calcul de lumière hors ligne */
const OFF=typeof document==='undefined';
/* ghost : édition à coque transparente, avec l'électronique visible à l'intérieur */
export function build(ghost){
  const P=[],N=[],D=[],C=[],M=[],I=[],J=[],F=[],Lo=[],GF=[],GL=[],MG=[],UV=[],VC=[],charts=[],decals=[],screens=[],hot=[],tris=[],DR=[],keyAt={};
  let T=[1,0,0,0,0,1,0,0,0,0,1,0];const st=[];
  const pt=(x,y,z)=>[T[0]*x+T[1]*y+T[2]*z+T[3],T[4]*x+T[5]*y+T[6]*z+T[7],T[8]*x+T[9]*y+T[10]*z+T[11]];
  const apply=(m,a)=>[m[0]*a[0]+m[1]*a[1]+m[2]*a[2]+m[3],m[4]*a[0]+m[5]*a[1]+m[6]*a[2]+m[7],m[8]*a[0]+m[9]*a[1]+m[10]*a[2]+m[11],
    m[0]*a[3]+m[1]*a[4]+m[2]*a[5],m[4]*a[3]+m[5]*a[4]+m[6]*a[5],m[8]*a[3]+m[9]*a[4]+m[10]*a[5]];
  const mul=b=>{const a=T,o=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.push(a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0));T=o};
  const at=(x,y,z,f,rx=0,ry=0,rz=0)=>{st.push(T);mul([1,0,0,x,0,1,0,y,0,0,1,z]);
    if(ry){const c=Math.cos(ry),s=Math.sin(ry);mul([c,0,s,0,0,1,0,0,-s,0,c,0])}
    if(rx){const c=Math.cos(rx),s=Math.sin(rx);mul([1,0,0,0,0,c,-s,0,0,s,c,0])}
    if(rz){const c=Math.cos(rz),s=Math.sin(rz);mul([c,-s,0,0,s,c,0,0,0,0,1,0])}
    f();T=st.pop()};
  /* étiquettes : dessinées dans une seule grande image au chargement */
  const decal=(w,h,draw)=>{const r=[0,0,w,h];decals.push({r,draw});return r};
  /* affiches : leur propre image, côte à côte sur 2048 de large ; repérées par x + 2 dans les coordonnées */
  const sheets=[];const sheet=(w,h,img)=>{const r=[0,0,w,h];r.wall=1;sheets.push({r,img});return r};
  /* tout est fait de carreaux f(u,v) : chacun reçoit son rectangle dans la carte de lumière */
  function patch(f,nu,nv,o){
    const m=T,g=(u,v)=>apply(m,f(u,v)),dens=o.d===undefined?5:o.d;
    let lu=0,lv=0;for(let i=0;i<8;i++){const a=g(i/8,.5),b=g((i+1)/8,.5),c=g(.5,i/8),d=g(.5,(i+1)/8);lu+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);lv+=Math.hypot(c[0]-d[0],c[1]-d[1],c[2]-d[2])}
    const alb=(o.c||[.03,.03,.03]),base=P.length/3,ci=charts.length,clear=ghost&&o.g||o.fl,gem=o.k<-6,X=o.fl>1?MG:clear?J:gem?GF:o.lod?F:I;/* fl:2 ruban de lumière, fl:3 étincelles (la normale porte la place dans le ruban, ou le coin et la taille) */
    const back=o.dec&&!o.solid?.019:0;/* une étiquette prend la lumière de la surface qui la porte */
    charts.push({g:back?(u,v)=>{const q=g(u,v);return[q[0]-q[3]*back,q[1]-q[4]*back,q[2]-q[5]*back,q[3],q[4],q[5]]}:o.lit?/* pièce qui tourne : sa lumière est prise ailleurs que sur elle-même */(u,v)=>apply(m,o.lit(f(u,v))):g,tu:Math.max(2,Math.min(700,Math.ceil(lu*dens)+1)),tv:Math.max(2,Math.min(700,Math.ceil(lv*dens)+1))});
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,q=g(u,v);if(o.fl>1)q.splice(3,3,...f(u,v).slice(3));
      P.push(q[0],q[1],q[2]);N.push(q[3],q[4],q[5]);UV.push(u,v);VC.push(ci);C.push(...(o.col?o.col(u,v):alb));
      M.push(o.r===undefined?.5:o.r,o.m||0,typeof o.e==='function'?o.e(u,v):o.e||0,o.fl?[0,-6,-6.4,-6.8][+o.fl]:clear?(o.dec&&!o.solid?-5:-4):o.k===undefined?-1:o.k);
      DR.push(o.dec||null);o.sub?D.push(o.sub[0]+u*o.sub[2],o.sub[1]+(1-v)*o.sub[3]):o.uv?D.push(...o.uv(u,v)):D.push(u,1-v)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;X.push(a,b,c,b,d,c)}
    /* version légère des objets détaillés, pour la vue d'ensemble : un point sur deux (lod:1) ou sur quatre (lod:2) */
    if(o.lod)for(let s=o.lod*2,j=0;j<nv;j+=s)for(let i=0;i<nu;i+=s){const e=Math.min(nu,i+s),k=Math.min(nv,j+s),w=nu+1,a=base+j*w+i,b=base+j*w+e,c=base+k*w+i,d=base+k*w+e;(gem?GL:Lo).push(a,b,c,b,d,c)}
    if(OFF&&!clear&&(!o.dec||o.solid))for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=(a,b)=>g((i+a)/nu,(j+b)/nv).slice(0,3);const n=g((i+.5)/nu,(j+.5)/nv).slice(3);tris.push({p:[q(0,0),q(1,0),q(0,1)],a:alb,ch:-1,n},{p:[q(1,0),q(1,1),q(0,1)],a:alb,ch:-1,n})}
  }
  const quad=(w,h,o)=>patch((u,v)=>[(u-.5)*w,(v-.5)*h,0,0,0,1],1,1,o);
  /* étiquette posée à plat sur une face qui regarde +z (ou +y avec flat) */
  const label=(x,y,z,w,h,dec,o={},flat)=>at(x,y,z,()=>quad(w,h,{d:o.d||2,...o,dec}),flat?-Math.PI/2:0,0,o.rot||0);
  function box(w,h,d,b,o){
    const H=[w/2,h/2,d/2],no=o.no||'',tp=o.taper||0;b=Math.min(b,H[0]*.98,H[1]*.98,H[2]*.98);
    const fx=(p,n)=>{const k=1-tp*(p[1]+H[1])/(2*H[1]);return[p[0]*k,p[1],p[2]*k,n[0],n[1],n[2]]};
    for(let a=0;a<3;a++){const e=(a+1)%3,c=(a+2)%3;for(const s of[1,-1]){
      if(no.includes('xyz'[a]+(s>0?'+':'-')))continue;
      const fo=o.top&&a===1&&s>0?{...o,...o.top}:o;
      patch((u,v)=>{const p=[0,0,0],n=[0,0,0];p[a]=s*H[a];n[a]=s;
        if(a===1){p[0]=(u*2-1)*(H[0]-b);p[2]=(1-v*2)*(H[2]-b)}else{p[e]=(u*2-1)*(H[e]-b);p[c]=(v*2-1)*(H[c]-b)}return fx(p,n)},1,1,fo)}}
    if(!b)return;const oo={...o,d:Math.min(o.d===undefined?5:o.d,3)};
    for(let a=0;a<3;a++){const e=(a+1)%3,c=(a+2)%3;for(const s of[1,-1])for(const t of[1,-1]){
      if(no.includes('xyz'[a]+(s>0?'+':'-'))||no.includes('xyz'[e]+(t>0?'+':'-')))continue;
      patch((u,v)=>{const p=[0,0,0],n=[0,0,0];p[a]=s*(H[a]-b*u);p[e]=t*(H[e]-b*(1-u));p[c]=(v*2-1)*(H[c]-b);n[a]=s*(1-u);n[e]=t*u;return fx(p,norm(n))},1,1,oo)}}
    if(w*h*d<1.5)return;
    for(const s of[1,-1])for(const t of[1,-1])for(const q of[1,-1]){
      if(no.includes('y-')&&t<0)continue;
      patch((u,v)=>{const w=[(1-u)*(1-v),u*(1-v),v];return fx([s*(H[0]-b*(1-w[0])),t*(H[1]-b*(1-w[1])),q*(H[2]-b*(1-w[2]))],norm([s*w[0],t*w[1],q*w[2]]))},1,1,{...o,d:0})}
  }
  function cyl(r,h,o){
    const n=o.n||20,b=o.b||0,r2=o.r2===undefined?r:o.r2,A=Math.PI*2,sl=(r-r2)/h;
    patch((u,v)=>{const a=u*A,q=mix(r,r2,v),k=norm([Math.sin(a),sl,Math.cos(a)]);return[Math.sin(a)*q,v*(h-b),Math.cos(a)*q,...k]},n,1,o);
    if(b)patch((u,v)=>{const a=u*A,q=r2-b*v,k=norm([Math.sin(a)*(1-v),v,Math.cos(a)*(1-v)]);return[Math.sin(a)*q,h-b+b*v,Math.cos(a)*q,...k]},n,1,{...o,d:0});
    if(!o.open)patch((u,v)=>{const a=u*A,q=(r2-b)*(1-v);return[Math.sin(a)*q,h,Math.cos(a)*q,0,1,0]},n,1,{...o,...(o.top||{}),d:Math.min(o.d||2,2)});
  }
  function tube(pts,r,o){
    const n=pts.length-1,cr=t=>{t=Math.min(n-1e-6,Math.max(0,t));const i=t|0,f=t-i,a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n,i+2)];
      return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
    const seg=o.seg||n*6,fr=[];let up=null;
    for(let i=0;i<=seg;i++){const p=cr(i/seg*n),q=cr(i/seg*n+.01),z=cr(i/seg*n-.01),t=norm([q[0]-z[0],q[1]-z[1],q[2]-z[2]]);
      if(!up)up=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];const k=up[0]*t[0]+up[1]*t[1]+up[2]*t[2];up=norm([up[0]-k*t[0],up[1]-k*t[1],up[2]-k*t[2]]);
      fr.push([p,up,[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]]])}
    patch((u,v)=>{const s=v*seg,i=Math.min(seg-1,s|0),f=s-i,A=fr[i],B=fr[i+1],a=u*Math.PI*2,c=Math.cos(a),q=Math.sin(a),e=[0,1,2].map(k=>mix(A[1][k],B[1][k],f)*c+mix(A[2][k],B[2][k],f)*q),m=norm(e);
      return[mix(A[0][0],B[0][0],f)+m[0]*r,mix(A[0][1],B[0][1],f)+m[1]*r,mix(A[0][2],B[0][2],f)+m[2]*r,...m]},o.n||7,seg,{d:1.2,...o});
  }
  /* dalle d'écran bombée, dans le plan local xy */
  function screen(id,w,h,ch,bulge=.25){
    const m=T,g=(u,v)=>{const x=u*2-1,y=v*2-1;return apply(m,[x*w/2,y*h/2,bulge*(1-x*x)*(1-y*y),...norm([x*bulge*2/w*2,y*bulge*2/h*2,1])])};
    const n=bulge?14:1,p=[],nn=[],uv=[],ix=[];
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const q=g(i/n,j/n);p.push(q[0],q[1],q[2]);nn.push(q[3],q[4],q[5]);uv.push(i/n,1-j/n)}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
    const c=pt(0,0,0),r=pt(1,0,0).map((v,i)=>v-c[i]),u=pt(0,1,0).map((v,i)=>v-c[i]),z=pt(0,0,1).map((v,i)=>v-c[i]);
    screens.push({id,w,h,c,r,u,n:z,p,nn,uv,ix});
    const q=(a,b)=>pt((a-.5)*w,(b-.5)*h,0);
    tris.push({p:[q(0,0),q(1,0),q(0,1)],a:[.02,.02,.02],ch},{p:[q(1,0),q(1,1),q(0,1)],a:[.02,.02,.02],ch});
  }
  const proxy=(w,h,d,x,y,z)=>at(x,y,z,()=>{const f=(a,b,c)=>pt(a*w/2,b*h/2,c*d/2),q=(A,B,Cc,Dd)=>tris.push({p:[A,B,Cc],a:[.05,.05,.05],ch:-1},{p:[A,Cc,Dd],a:[.05,.05,.05],ch:-1});
    q(f(-1,1,-1),f(1,1,-1),f(1,1,1),f(-1,1,1));for(const s of[1,-1]){q(f(-1,-1,s),f(1,-1,s),f(1,1,s),f(-1,1,s));q(f(s,-1,-1),f(s,-1,1),f(s,1,1),f(s,1,-1))}});

  /* ---------- matières ---------- */
  const shell=ghost?{c:hex(0x6f8792),r:.16,g:1}:{c:hex(0x33363a),r:.46},dark={c:hex(0x1d1f22),r:.55},rub={c:hex(0x17181a),r:.8},steel={c:hex(0x8d9298),r:.32,m:1},gun={c:hex(0x54585e),r:.36,m:1},
    brass={c:hex(0xd9a64a),r:.28,m:1},orange={c:hex(0xe8530c),r:.5},pcb={c:hex(0x10402c),r:.42},pcbk={c:hex(0x14181c),r:.38},chip={c:hex(0x1a1b1d),r:.35},white={c:hex(0xd8d6cf),r:.6};
  const corner=ghost?{c:hex(0xa8d4e4),r:.2,g:1}:orange,accent=ghost?{c:hex(0xb9d6e2),r:.4}:orange,AC=ghost?'#a9ecff':'#ff7a2a';
  const text=(s,col,font,al='left')=>(x,w,h)=>{x.fillStyle=col;x.font=font;x.textAlign=al;x.textBaseline='middle';x.fillText(s,al==='center'?w/2:al==='right'?w-2:2,h/2+1)};
  const DISP='"Chakra Petch",sans-serif',MONO='"JetBrains Mono",monospace';
  const screw=(x,y,z,flat,r=.32)=>at(x,y,z,()=>{at(0,0,0,()=>{cyl(r,.16,{...brass,n:12,b:.05,d:0});at(0,.165,0,()=>box(r*1.2,.02,.07,0,{c:[.01,.01,.01],r:.7,d:0,no:'y-'}),0,.6)},flat?0:Math.PI/2)});

  /* circuit imprimé garni, à plat (flat) ou face au visiteur */
  let bs=11;const R=()=>(bs=bs*16807%2147483647)/2147483647,trace=ghost&&decal(620,150,(x,w,h)=>{x.lineWidth=2;for(let i=0;i<70;i++){let a=R()*w,b=8+R()*(h-16);x.strokeStyle=R()<.3?'#c39a4e':'#3f8f8a';x.beginPath();x.moveTo(a,b);x.lineTo(a+=20+R()*80,b);const q=(R()-.5)*50;x.lineTo(a+=Math.abs(q),b+=q);x.lineTo(a+=20+R()*60,b);x.stroke();x.fillStyle='#e0bd70';x.beginPath();x.arc(a,b,3.4,0,7);x.fill()}});
  function board(x,y,z,w,h,flat){at(x,y,z,()=>{
    quad(w,h,{c:hex(0x0c2b33),r:.4,d:3,dec:trace,solid:1});
    const n=Math.max(4,Math.round(w*h/5.5));for(let i=0;i<n;i++){const a=(R()-.5)*(w-1.2),b=(R()-.5)*(h-1),t=R();
      if(t<.5)at(a,b,.1,()=>box(.5+R()*1.1,.4+R()*.7,.2,.03,{...chip,d:1}));
      else if(t<.68)at(a,b,0,()=>cyl(.2,.3,{...steel,n:10,b:.04,d:0}),Math.PI/2);
      else if(t<.86)at(a,b,.06,()=>box(.34,.17,.12,0,{...(i%2?brass:white),d:0}));
      else at(a,b,.08,()=>box(.24,.24,.14,.03,{c:i%3?[.25,.85,1]:[1,.55,.15],r:.3,e:-3-(i%5)*.8,d:0}))}
  },flat?-Math.PI/2:0)}

  /* ---------- la pièce ---------- */
  patch((u,v)=>[(u-.5)*260,0,(v-.5)*130+5,0,1,0],1,1,{c:hex(0x26221f),r:.2,m:0,k:-2,d:3.1});
  patch((u,v)=>[130+u*190,0,(v-.5)*130+5,0,1,0],1,1,{c:hex(0x26221f),r:.2,m:0,k:-2,d:.5});/* prolongement à droite, vu de près seulement */
  patch((u,v)=>[(u-.5)*640,v*130-2,-52,0,0,1],1,1,{c:hex(0x3c4046),r:.85,d:1,k:-3});

  /* ---------- base ---------- */
  at(0,0,0,()=>{
    for(const x of[-18,18])for(const z of[-9,12])at(x,0,z,()=>cyl(1.1,.9,{...rub,n:16,d:2}));
    at(0,2.2,1.5,()=>box(42,2.8,27,.45,{...shell,d:6}));
    at(0,1.95,1.5,()=>box(42.7,.5,27.7,.12,{...dark,d:3}));
    /* coins renforcés */
    for(const s of[1,-1])for(const z of[-11.6,14.6])at(s*20.7,2.2,z,()=>box(2.4,3.15,2,.4,{...corner,d:3}));
    /* cales latérales : aérations et prises */
    for(const s of[1,-1])for(let i=0;i<9;i++)at(s*21.05,2.35,-7+i*1.1,()=>box(.25,1.5,.5,.06,{...rub,d:1}));
    at(21.1,2.3,6.4,()=>box(.5,1.3,2.2,.1,{...steel,d:2}));at(21.32,2.3,6.4,()=>box(.12,.7,1.6,0,{c:[.004,.004,.004],r:.9,d:1}));
    at(21.1,2.3,10,()=>cyl(.62,.7,{...brass,n:16,b:.1,d:1}),0,0,-Math.PI/2);
    /* façade */
    const nm=decal(640,88,(x,w,h)=>{x.fillStyle=AC;x.font='700 62px '+DISP;x.textBaseline='middle';x.fillText('YCH//DECK',4,h/2+3);x.fillStyle=ghost?'#d8eef6':'#9aa0a6';x.font='600 25px '+MONO;x.fillText(ghost?'GHOST ED. 5/5 KEYS':'MK.II  MARRAKECH',372,h/2-15);x.fillText('S/N 2027-PFE-01',372,h/2+20)});
    at(0,2.55,15.02,()=>quad(9.6,1.32,{...shell,dec:nm,d:2,e:.5}));
    for(let i=0;i<14;i++)for(const s of[1,-1])at(s*(7.2+i*.75),2.5,15,()=>box(.36,1.35,.12,.05,{c:[.004,.004,.004],r:.9,d:1}));
    /* filet lumineux sous la façade */
    at(0,1.18,15.1,()=>box(36,.16,.2,.03,{c:[1,.1,.45],r:.5,e:-1,d:1}));

    /* puits du clavier */
    const Y=3.6;
    at(-.6,Y+.12,2.05,()=>{
      for(const s of[1,-1]){at(0,0,s*5.15,()=>box(30.2,.55,.6,.14,{...dark,d:3}));at(s*14.8,0,0,()=>box(.6,.55,9.7,.14,{...dark,d:3}))}
      at(0,-.1,0,()=>patch((u,v)=>[(u-.5)*29,0,(.5-v)*9.8,0,1,0],1,1,{c:hex(0x2a1408),r:.7,e:-2,d:4}));
      const U=1.92;let kid=0;
      KEYS.forEach((row,ri)=>{const tot=row.reduce((a,k)=>a+(k[2]||1),0),sc=28.6/(tot*U);let x=-14.3;row.forEach(k=>{const w=(k[2]||1)*U*sc,cx=x+w/2,z=-3.84+ri*U;x+=w;
        const acc=k[0]==='Escape'||k[0]==='Enter',px=Math.round(64*(w-.5)/1.42);
        const dc=decal(Math.min(300,px),64,(c,W,H)=>{c.fillStyle=acc?'#1a0800':ghost?'#c8f4ff':'#ffb066';c.font=(k[1].length>1?'600 25px ':'600 34px ')+MONO;c.textBaseline='middle';c.textAlign='left';c.fillText(k[1],7,k[1].length>1?26:26)});
        at(cx,.42,z,()=>box(w-.16,.86,U-.16,.13,{...(acc?accent:ri===4||k[2]?{c:hex(0x25272a),r:.5}:{c:hex(0x2f3236),r:.5}),taper:.14,no:'y-',d:0,k:kid,top:{dec:dc,solid:1,e:acc?0:1.1,d:1.2}}));
        keyAt[k[0]]=kid++})});
    });
    /* colonne droite : codeurs, interrupteurs, coup-de-poing */
    const lab=(s,x,z,w,c='#aeb4ba')=>{const d=decal(Math.round(w*52),30,text(s,c,'600 23px '+MONO,'center'));label(x,Y+.02,z,w,30/52,d,{...shell},1)};
    at(17.6,Y,-1.2,()=>{cyl(1.35,.25,{...dark,n:24,b:.06,d:2});at(0,.25,0,()=>{cyl(1.05,1.15,{...gun,n:28,b:.14,d:3});at(0,1.16,-.55,()=>box(.12,.03,.7,0,{...accent,e:.6,d:0}))})});
    hot.push({id:'glow',c:[17.6,Y+.9,-1.2],r:1.7});lab('HALO',17.6,.75,3);
    for(const [i,id,s] of[[0,'lamp','LAMPE'],[1,'fan','VENT.']]){const x=16.5+i*2.3;
      at(x,Y,2.7,()=>{box(1.5,.24,1.5,.07,{...dark,d:3});cyl(.42,.4,{...steel,n:14,b:.06,d:1});at(0,.3,0,()=>{cyl(.17,1.35,{...steel,n:10,b:.12,r2:.24,d:1})},-.42)});
      hot.push({id,c:[x,Y+.8,2.7],r:1.15});lab(s,x,4.1,2.3)}
    at(17.6,Y,6.6,()=>{box(3.6,.2,2.9,.08,{c:hex(0xe0a800),r:.5,d:3});at(0,.1,0,()=>{cyl(1.12,.35,{...dark,n:24,b:.05,d:2});at(0,.35,0,()=>cyl(.92,.5,{c:hex(0xc80d0d),r:.28,n:28,b:.2,d:2}))})});
    hot.push({id:'power',c:[17.6,Y+.8,6.6],r:1.5});lab('NE PAS TOUCHER',17.6,8.55,4.7,'#ff8d4d');
    /* colonne gauche : haut-parleur et glissières */
    at(-18.3,Y,-.2,()=>{box(3.5,.16,4.6,.06,{...dark,d:3});for(let i=0;i<7;i++)at(0,.09,-1.8+i*.6,()=>box(2.8,.06,.26,0,{c:[.003,.003,.003],r:.9,d:2}))});
    for(let i=0;i<3;i++)at(-19.4+i*1.1,Y,5,()=>{box(.5,.1,4,.03,{c:[.004,.004,.004],r:.8,d:2});at(0,.25,[-.9,.7,-.2][i],()=>box(.8,.55,.55,.08,{...(i===1?accent:steel),d:1}))});
    /* repose-poignets : pavé, autocollants */
    at(-.6,Y+.02,11,()=>box(10.2,.16,5.6,.06,{c:hex(0x1a1c1f),r:.3,d:5}));
    const stick=(x,z,w,h,rot,px,draw)=>label(x,Y+.03,z,w,h,decal(px,Math.round(px*h/w),draw),{...shell,r:.4,rot,d:3},1);
    if(!ghost){stick(-13.8,11.2,5.4,3.3,.09,330,(x,w,h)=>{x.fillStyle='#e9e6dc';x.beginPath();x.roundRect(2,2,w-4,h-4,18);x.fill();x.fillStyle='#14171a';x.font='700 47px '+DISP;x.fillText('BLUE TEAM',26,72);x.fillStyle='#0a6cff';x.fillRect(26,92,w-52,8);x.fillStyle='#14171a';x.font='600 25px '+MONO;x.fillText('log everything,',26,138);x.fillText('trust nothing',26,170)});
    stick(9.2,10.2,3.1,3.1,-.16,200,(x,w,h)=>{x.fillStyle='#ff5a0a';x.beginPath();x.arc(w/2,h/2,w/2-3,0,7);x.fill();x.strokeStyle='#150700';x.lineWidth=8;x.beginPath();x.arc(w/2,h/2,w/2-18,0,7);x.stroke();x.fillStyle='#150700';x.textAlign='center';x.font='700 62px '+DISP;x.fillText('SOC',w/2,h/2+12);x.font='600 20px '+MONO;x.fillText('24 / 7',w/2,h/2+42)});
    stick(12.9,12.2,3.4,2.1,.12,220,(x,w,h)=>{x.fillStyle='#0b2b20';x.beginPath();x.roundRect(2,2,w-4,h-4,12);x.fill();x.fillStyle='#3dff9a';x.font='600 26px '+MONO;x.fillText('$ whoami',18,48);x.fillText('> defender',18,90)});}
    for(const s of[1,-1])for(const z of[-2.6,13.6])screw(s*19.6,Y,z,1);

    if(ghost){
      /* plaque gravée */
      at(10.4,Y+.03,13.2,()=>box(6.4,.12,1.9,.04,{c:hex(0xc3d0d6),r:.35,d:3}));
      label(10.4,Y+.1,13.2,6,1.6,decal(420,112,(x,w,h)=>{x.fillStyle='#15191c';x.textAlign='center';x.font='700 43px '+DISP;x.fillText('GHOST EDITION',w/2,48);x.font='600 24px '+MONO;x.fillText('5 / 5 KEYS FOUND',w/2,88)}),{c:hex(0xc3d0d6),r:.35},1);
      const y=2.24;board(10.8,y,11.1,11.6,7,1);board(17.8,y,2,5.6,10.6,1);board(-18.3,y,1.2,4.6,11.4,1);board(-8.6,y,11.1,4.6,7,1);
      /* accumulateurs */
      for(let i=0;i<4;i++)at(-19.6,2.86,8.7+i*1.55,()=>{cyl(.66,6.9,{c:hex(i%2?0x1f7fb0:0x2b95c8),r:.3,n:18,b:.06,d:3});at(0,6.9,0,()=>cyl(.3,.16,{...steel,n:12,d:0}))},0,0,-Math.PI/2);
      tube([[-12.4,2.9,8.7],[-11.6,3.1,9.4],[-11.2,2.8,10.2],[-10.2,2.6,10.4]],.11,{c:hex(0xd02a1c),r:.4,n:6,seg:12});
      tube([[-12.4,2.9,13.3],[-11.5,3.1,12.6],[-11,2.8,11.6],[-10.2,2.6,11.3]],.11,{c:hex(0x0c0d0e),r:.4,n:6,seg:12});
      /* turbine et caloduc de cuivre */
      at(17.8,2.3,11.6,()=>{cyl(2.5,.22,{...dark,n:32,d:3});at(0,.2,0,()=>cyl(.8,.75,{...gun,n:20,b:.1,d:3}));for(let i=0;i<13;i++)at(0,.55,0,()=>at(1.6,0,0,()=>box(1.5,.6,.1,.02,{...dark,c:hex(0x4a545b),d:3}),0,.5),0,i*Math.PI*2/13)});
      const cu={c:hex(0xc9743a),r:.26,m:1};
      tube([[15.6,2.95,9.4],[13,2.95,8.5],[9.6,2.95,8.9],[8.4,2.95,10.4]],.24,{...cu,n:9,seg:26,d:3});tube([[15.6,2.95,10.2],[13,2.95,9.3],[10.2,2.95,9.7],[9,2.95,10.8]],.24,{...cu,n:9,seg:26,d:3});
      at(8.6,2.45,10.9,()=>box(2.6,.7,2.6,.08,{...cu,r:.34,d:4}));
    }

    /* pupitre incliné : terminal et contact */
    at(0,3.5,-7.6,()=>{
      at(0,.75,0,()=>{
        if(ghost)board(0,.4,0,39.6,7.4,1);
        at(0,-.35,0,()=>box(41,2.2,8.4,.35,{...shell,d:5}));
        at(0,.75,0,()=>{
          const frame=(cx,w,h)=>{for(const s of[1,-1]){at(cx,.14,s*(h/2+.28),()=>box(w+1.1,.5,.56,.13,{...dark,d:4}));at(cx+s*(w/2+.28),.14,0,()=>box(.56,.5,h,.13,{...dark,d:4,no:'z+z-'}))}};
          frame(-6,24,5.8);at(-6,.1,0,()=>screen('term',24,5.8,3,.08),-Math.PI/2);
          frame(13.4,9.4,5.8);at(13.4,.1,0,()=>screen('contact',9.4,5.8,-1,.05),-Math.PI/2);
          for(const s of[1,-1])for(const z of[-3.5,3.5])screw(s*19.85,.02,z,1,.26);
        });
      },.3);
    });
  });
  /* charnières */
  for(const x of[-15,15])at(x,5.2,-12.6,()=>{at(-3,0,0,()=>cyl(1.05,6,{...gun,n:24,b:.12,d:3}),0,0,-Math.PI/2);for(const s of[-1.4,1.4])at(s-.15,0,0,()=>cyl(1.13,.3,{...dark,n:24,d:2}),0,0,-Math.PI/2)});

  /* ---------- couvercle ---------- */
  at(0,5.4,-12.8,()=>{
    at(0,14,-1.3,()=>box(41,27.6,1.4,.4,{...shell,d:5}));
    const F={...shell,d:6};
    /* écran principal : cadre en relief */
    const cx=6,cy=14.6,W=25.6,Hh=17.1;
    if(ghost){board(cx,cy+Hh/2+1.55,-.5,27.6,2.5);board(cx,cy-Hh/2-1.75,-.5,27.6,2.9);for(const s of[1,-1])board(cx+s*(W/2+.78),cy,-.5,1.05,Hh)}
    at(cx,cy+Hh/2+1.55,0,()=>box(W+3,3,1.5,.28,F));
    at(cx,cy-Hh/2-1.75,0,()=>box(W+3,3.4,1.5,.28,F));
    for(const s of[1,-1])at(cx+s*(W/2+.75),cy,0,()=>box(1.5,Hh+.1,1.5,.28,{...F,no:'y+y-'}));
    for(const s of[1,-1]){
      patch((u,v)=>{const k=1-v*.045;return[cx+(u*2-1)*W/2*k,cy+s*(Hh/2-v*.5),.55-v*.75,0,-s*.8,.6]},1,1,{...rub,r:.35,d:4});
      patch((u,v)=>{const k=1-v*.058;return[cx+s*(W/2-v*.56),cy+(u*2-1)*Hh/2*k,.55-v*.75,-s*.8,0,.6]},1,1,{...rub,r:.35,d:4});
    }
    at(cx,cy,-.2,()=>screen('main',W-1,Hh-.9,3,.45));
    /* bandeau sous l'écran */
    const zf=.77,yb=cy-Hh/2-1.75;
    label(cx-8.6,yb+.1,zf,6.6,1.2,decal(400,72,(x,w,h)=>{x.fillStyle=ghost?AC:'#ff6a14';x.fillRect(0,8,12,h-16);x.fillStyle='#d9dde0';x.font='700 46px '+DISP;x.textBaseline='middle';x.fillText('YASSER.CH',30,h/2+2)}),{...shell});
    at(cx+3.6,yb+.05,zf-.05,()=>{box(4.6,1.7,.3,.1,{...dark,d:3})});
    at(cx+3.6,yb+.05,zf+.13,()=>screen('temp',4,1.2,-1,0));
    for(let i=0;i<4;i++)at(cx+7.6+i*1,yb+.1,zf-.05,()=>{cyl(.24,.2,{c:[[.05,1,.3],[.05,1,.3],[1,.5,.05],[1,.06,.03]][i],r:.25,n:12,b:.08,e:-3-i,d:0})},Math.PI/2);
    at(cx+12,yb+.1,zf-.05,()=>cyl(.62,.35,{...gun,n:20,b:.1,d:1}),Math.PI/2);
    label(cx,cy+Hh/2+1.6,zf,12,.62,decal(660,34,text('CYBERDEFENSE · SOC · NETWORK SECURITY',ghost?'#f2fbff':'#8b9197','600 25px '+MONO,'center')),{...shell});
    at(cx+11.4,cy+Hh/2+1.6,zf-.1,()=>{cyl(.75,.35,{...dark,n:24,b:.08,d:2});at(0,.36,0,()=>cyl(.42,.06,{c:[.01,.012,.03],r:.06,n:20,b:.04,d:1}))},Math.PI/2);
    for(const s of[1,-1])for(const y of[yb,cy+Hh/2+1.6])screw(cx+s*(W/2+.8),y,zf-.02,0,.3);

    /* baie technique, à gauche */
    const bx=-14.1;
    for(const s of[1,-1])at(bx+s*5.6,14,-.1,()=>box(.8,27,1.3,.2,{...F,d:4}));
    at(bx,27.1,-.1,()=>box(10.6,.9,1.3,.2,{...F,d:4}));at(bx,.95,-.1,()=>box(10.6,.9,1.3,.2,{...F,d:4}));
    at(bx,14,-.55,()=>quad(10.6,26,{...pcbk,d:7}));
    /* pistes du circuit */
    label(bx,14,-.53,10.6,26,decal(560,1372,(x,w,h)=>{let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;x.lineWidth=2.2;for(let i=0;i<95;i++){x.strokeStyle=R()<.25?'#8a5a1e':'#2a4a44';let a=20+R()*(w-40),b=20+R()*(h-40);x.beginPath();x.moveTo(a,b);const d=R()<.5?-1:1,l=30+R()*170;x.lineTo(a,b+=l*.6);x.lineTo(a+=d*26,b+=26);x.lineTo(a,b+=l*.5);x.stroke();x.fillStyle='#caa04a';for(const q of[[a,b]]){x.beginPath();x.arc(q[0],q[1],4,0,7);x.fill()}}x.fillStyle='#b9c2c4';x.font='600 17px '+MONO;['U1','R12','C7','NDR-PROBE rev 2.1','J3','Q4','zeek0'].forEach((t,i)=>x.fillText(t,30+(i*173)%400,330+i*140))}),{...pcbk,r:.42,m:.15});
    at(bx,23.9,.05,()=>box(9,4,1.1,.18,{...dark,d:4}));at(bx,23.9,.62,()=>screen('clock',8.2,3.1,-1,0));
    /* module LED */
    at(bx-2.6,19.2,-.25,()=>box(3.7,3.7,.55,.08,{...chip,d:4}));at(bx-2.6,19.2,.04,()=>screen('matrix',3.4,3.4,-1,0));
    /* processeur, mémoire, dissipateur */
    at(bx+2.5,19.3,-.3,()=>{box(4,4,.5,.06,{...pcb,d:4});at(0,0,.3,()=>box(2.7,2.7,.3,.1,{...steel,r:.4,d:4}));label(0,0,.46,2.3,1.5,decal(150,98,(x,w,h)=>{x.fillStyle='#2b2f33';x.font='700 25px '+DISP;x.textAlign='center';x.fillText('YCH-SoC',w/2,34);x.font='600 17px '+MONO;x.fillText('8C / 16T',w/2,62);x.fillText('2027',w/2,86)}),{...steel,r:.4})});
    at(bx-.2,12.6,-.35,()=>{box(9.4,6.2,.4,.06,{...brass,c:hex(0xb9772f),d:4});for(let i=0;i<17;i++)at(-4.4+i*.55,0,.75,()=>box(.16,5.9,1.2,.03,{...brass,c:hex(0xc98a3a),r:.36,d:2.5,no:'z-'}))});
    for(let i=0;i<4;i++)at(bx-3.6+i*2.35,7.6,-.3,()=>{box(1.8,1.5,.5,.05,{...chip,d:2});label(0,0,.26,1.4,.6,decal(74,32,text(['ZEEK','WZH','SURI','MISP'][i],'#8f979c','600 24px '+MONO,'center')),{...chip})});
    for(let i=0;i<6;i++)at(bx-4+i*1.55,16.4,-.5,()=>cyl(.3,.62,{...(i%2?steel:{c:hex(0x15356e),r:.35}),n:12,b:.05,d:0}),Math.PI/2);
    at(bx,3.2,-.3,()=>box(9.2,.9,.7,.08,{...white,d:2}));
    for(const s of[1,-1])for(const y of[1.05,27])screw(bx+s*5.55,y,.54,0,.26);
    /* nappe multicolore vers le pupitre */
    const rc=[0xc22a1c,0xe07818,0xe5c21c,0x2e9e44,0x1d6fd0,0x7a3fc0,0x9aa0a4,0xe8e6e0,0x5a3a22,0xc22a1c,0xe07818,0xe5c21c,0x2e9e44];
    rc.forEach((c,i)=>{const x=bx-3.9+i*.62;tube([[x,3.2,.05],[x,2.9,1.1],[x+.05,1.5,1.9],[x+.2,-.4,2.05],[x+.3,-2,1.7]],.2,{c:hex(c),r:.42,n:7,seg:14})});
    /* coins et poignée */
    for(const s of[1,-1])for(const y of[.9,27])at(s*20,y,-.9,()=>box(1.9,2,2.5,.35,{...corner,d:3}));
    at(0,27.9,-1.4,()=>{for(const s of[1,-1])at(s*6.5,.6,0,()=>box(1.2,1.6,1.1,.2,{...gun,d:2}));at(0,1.45,0,()=>box(14.4,.7,1.3,.28,{...rub,d:3}))});
    /* antennes */
    for(const [x,h,t] of[[13.5,17,-.05],[17,13,.12]])at(x,27.6,-1.4,()=>{cyl(.62,.5,{...brass,n:6,d:0});at(0,.5,0,()=>cyl(.5,.8,{...brass,n:18,b:.05,d:0}));at(0,1.3,0,()=>{cyl(.55,2,{...rub,n:16,b:.12,d:1});at(0,2,0,()=>cyl(.36,h-3,{...rub,r2:.27,n:14,b:.15,d:1}))})},0,0,t);

    /* ---------- écran gauche : compétences (portrait) ---------- */
    at(-20.6,17,-1.6,()=>{at(-1.4,0,0,()=>box(4,2.6,.8,.2,{...gun,d:3}));at(-1.4,-4.5,0,()=>box(4,2.6,.8,.2,{...gun,d:3}));at(-3.4,-6.4,0,()=>cyl(.6,8.6,{...steel,n:18,b:.1,d:2}))});
    at(-24.3,14.8,-1.4,()=>at(-7.6,0,0,()=>{
      box(15,21.8,1.5,.4,{...shell,d:5});if(ghost)board(0,0,.2,14,20.8);
      const w=13,h=17.2,y=1;at(0,y,.9,()=>{for(const s of[1,-1]){at(0,s*(h/2+.45),0,()=>box(w+1.8,.9,.7,.2,{...dark,d:4}));at(s*(w/2+.45),0,0,()=>box(.9,h,.7,.2,{...dark,d:4,no:'y+y-'}))}at(0,0,-.05,()=>screen('left',w,h,4,.2))});
      label(-3.6,-9.35,.77,5.4,.75,decal(330,46,text('SKILLS.MOD','#ffb347','700 33px '+DISP)),{...shell,e:.25});
      for(let i=0;i<3;i++)at(2.6+i*1.7,-9.35,.72,()=>{cyl(.52,.55,{...gun,n:18,b:.1,d:1})},Math.PI/2);
      for(const s of[1,-1])for(const v of[1,-1])screw(s*6.9,v*10.25,.74,0,.24);
    }),0,.52);
    /* câble de l'écran gauche */
    tube([[-25,5.2,-2.2],[-24.5,2.5,-2.6],[-22.5,1,-2.4],[-20.4,2.2,-2]],.28,{...rub,n:8});

    /* ---------- écran droit : parcours (paysage) ---------- */
    at(20.6,17.5,-1.6,()=>{at(1.4,0,0,()=>box(4,2.6,.8,.2,{...gun,d:3}));at(3.4,-2.6,0,()=>cyl(.6,5.2,{...steel,n:18,b:.1,d:2}))});
    at(24.3,17.5,-1.4,()=>at(9.9,0,0,()=>{
      box(19.6,15.6,1.5,.4,{...shell,d:5});if(ghost)board(0,0,.2,18.6,14.6);
      const w=17.6,h=11.4,y=.9;at(0,y,.9,()=>{for(const s of[1,-1]){at(0,s*(h/2+.45),0,()=>box(w+1.8,.9,.7,.2,{...dark,d:4}));at(s*(w/2+.45),0,0,()=>box(.9,h,.7,.2,{...dark,d:4,no:'y+y-'}))}at(0,0,-.05,()=>screen('right',w,h,5,.2))});
      label(-5.6,-6.35,.77,6,.75,decal(360,46,text('PARCOURS.LOG','#6fe3ff','700 33px '+DISP)),{...shell,e:.25});
      for(let i=0;i<9;i++)at(3.2+i*.6,-6.35,.72,()=>box(.28,.9,.1,.03,{c:[.004,.004,.004],r:.9,d:1}));
      for(const s of[1,-1])for(const v of[1,-1])screw(s*9.2,v*7.2,.74,0,.24);
    }),0,-.5);
    tube([[27,10.6,-2],[26,6,-3],[23.5,3,-3],[20.4,3.4,-2]],.28,{...rub,n:8});
    tube([[28,10.4,-2.1],[27.4,4.6,-3.4],[24,1.4,-3],[20.4,2.2,-2]],.2,{...orange,n:8});
  },-.2);

  /* ---------- sur le bureau ---------- */
  /* YCH Zero : couches de son image, empilées ; ici seulement son volume pour l'ombre */
  const zero={c:[33,.15,12],rot:-.2,w:13.2,h:21,t:1.5};
  at(zero.c[0],0,zero.c[2],()=>{const k=zero.w/440;proxy(300*k,1.4,335*k,0,.8,(210-350)*k);proxy(345*k,1.4,190*k,0,.8,(560-350)*k);for(const x of[52,390])proxy(12*k,.9,310*k,(x-220)*k,.9,(190-350)*k)},0,zero.rot);
  /* câble spiralé vers le deck */
  {const pts=[],a=[21.9,2.3,6.4],b=[25.6,.75,9.6],e=[29.6,.9,13.4];for(let i=0;i<=230;i++){const t=i/230,x=mix(mix(a[0],b[0],t),mix(b[0],e[0],t),t),y=mix(mix(a[1],b[1],t),mix(b[1],e[1],t),t),z=mix(mix(a[2],b[2],t),mix(b[2],e[2],t),t),k=Math.min(1,Math.min(t,1-t)*7)*.42,w=t*Math.PI*2*21;pts.push([x+Math.cos(w)*k*.7,Math.max(.2,y)+Math.sin(w)*k,z-Math.cos(w)*k*.7])}tube(pts,.13,{...orange,n:6,seg:460,d:.8})}
  /* objets des visiteurs */
  /* solide de révolution : profil [[rayon,hauteur],…] lissé, normales comprises */
  const lathe=(pr,o)=>{const n=pr.length-1,c=(t,k)=>{t=Math.min(n-1e-6,Math.max(0,t));const i=t|0,f=t-i,a=pr[Math.max(0,i-1)][k],b=pr[i][k],e=pr[i+1][k],d=pr[Math.min(n,i+2)][k];return .5*(2*b+(e-a)*f+(2*a-5*b+4*e-d)*f*f+(3*b-a-3*e+d)*f*f*f)};
    patch((u,v)=>{const a=u*Math.PI*2+Math.PI/* couture au dos */,t=v*n,R=Math.max(0,c(t,0)),y=c(t,1),dr=c(t+.02,0)-c(t-.02,0),dy=c(t+.02,1)-c(t-.02,1),q=norm([Math.sin(a)*dy,-dr,Math.cos(a)*dy]);return[Math.sin(a)*R,y,Math.cos(a)*R,...q]},o.n||32,o.seg||n*6,{d:2.5,...o})};
  /* pièce mobile d'un objet : ses points et son centre, sans rien changer à la forme */
  const mark=(n,f)=>{const v=P.length;f();const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=v;i<P.length;i++){lo[i%3]=Math.min(lo[i%3],P[i]);hi[i%3]=Math.max(hi[i%3],P[i])}vr[n]=[v/3,P.length/3,...lo.map((a,i)=>(a+hi[i])/2)]};
  const kit={mark,at,box,cyl,tube,quad,patch,lathe,label,decal,sheet,text,hex,norm,DISP,MONO,ghost,magic:1,mat:{shell,dark,rub,steel,gun,brass,orange,pcb,chip,white}};
  const part={},vr={};for(const it of ITEMS){const a=[Lo.length,F.length],v0=P.length/3;at(...it.at,()=>it.make(kit),0,it.rot||0);part[it.id]=[...a,Lo.length,F.length];vr[it.id]=[v0,P.length/3]/* ses points, pour pouvoir le soulever */}
  /* rangement des étiquettes, de la plus haute à la plus basse */
  let AH=0,PH=1;/* hauteur de l'image : selon ce qu'il y a à ranger */
  {/* chacune à l'endroit le plus haut où elle tient, par colonnes de 4 px */const n=ATLAS/4-1,sk=new Int32Array(n).fill(4);for(const d of[...decals].sort((a,b)=>b.r[3]-a.r[3])){const r=d.r,w=Math.ceil((r[2]+4)/4);let bx=0,by=1e9;for(let x=0;x+w<=n;x++){if(x&&sk[x]===sk[x-1])continue;let y=0;for(let i=x;i<x+w&&y<by;i++)y=Math.max(y,sk[i]);if(y<by){by=y;bx=x}}r[0]=4+bx*4;r[1]=by;sk.fill(by+r[3]+4,bx,bx+w);AH=Math.max(AH,by+r[3]+4)}if(AH>4096)throw Error('atlas')
    {let x=0,y=0,q=0;for(const{r}of sheets){if(x+r[2]>2048){x=0;y+=q;q=0}r[0]=x;r[1]=y;x+=r[2];q=Math.max(q,r[3]);PH=Math.max(PH,y+q)}}
    DR.forEach((r,i)=>{if(r&&r.wall){D[i*2]=2+(r[0]+D[i*2]*r[2])/2048;D[i*2+1]=(r[1]+D[i*2+1]*r[3])/PH}else if(r){D[i*2]=(r[0]+D[i*2]*r[2])/ATLAS;D[i*2+1]=(r[1]+D[i*2+1]*r[3])/AH}else D[i*2]=D[i*2+1]=-1})}
  /* ---------- carte de lumière : rangement des rectangles ---------- */
  const LM=1360/* trois côte à côte doivent tenir dans 4096 */,ord=charts.map((c,i)=>i).sort((a,b)=>charts[b].tv-charts[a].tv||charts[b].tu-charts[a].tu);
  /* étagères, avec réemploi de la place restante */
  const sh=[];let top=0;
  for(const i of ord){const c=charts[i];let s=sh.find(s=>s.h>=c.tv&&s.x+c.tu<=LM&&(s.h<=c.tv*1.25+2));if(!s){if(top+c.tv>LM)s=sh.find(s=>s.h>=c.tv&&s.x+c.tu<=LM);if(!s){s={x:0,y:top,h:c.tv};top+=c.tv;sh.push(s)}}c.x=s.x;c.y=s.y;s.x+=c.tu}
  if(top>LM)throw Error('light map '+top);
  const L=new Float32Array(UV.length);
  for(let i=0;i<VC.length;i++){const c=charts[VC[i]];L[i*2]=(c.x+.5+UV[i*2]*(c.tu-1))/LM;L[i*2+1]=(c.y+.5+UV[i*2+1]*(c.tv-1))/LM}
  /* empreinte de la mise en page des lumières : une forme et une lumière d'âges différents ne se mélangent jamais */
  let sig=2166136261;const mixIn=v=>{sig=Math.imul(sig^v,16777619)>>>0};for(const c of charts){mixIn(c.x);mixIn(c.y);mixIn(c.tu);mixIn(c.tv)}for(const ch of JSON.stringify(ITEMS.map(i=>[i.id,i.at,i.rot])))mixIn(ch.charCodeAt(0));sig=sig.toString(36);
  return{sig,AH,P:new Float32Array(P),N:new Float32Array(N),D:new Float32Array(D),C:new Float32Array(C),M:new Float32Array(M),L,I:new Uint32Array([I,Lo,F,J,GL,GF,MG].flat()),solid:I.length+Lo.length,base:I.length,fine:F.length,clear:J.length,part,vr,gem:[GL.length,GF.length],magic:MG.length,charts,decals,sheets,PH,screens,hot,tris,keyAt,zero,LM,used:top,
    /* sources : centre, demi-axes ; partagées avec le calcul hors ligne et les reflets */
    lamps:[{c:[-38,66,44],x:[22,0,14],y:[-5.4,14.5,8.5],p:1},{c:[62,48,-34],x:[7,0,13],y:[-6,15,3],p:.8}]};
}
