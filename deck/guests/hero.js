/* « From zero to Hero », proposé par Salah eddine : un pion au bout d'un chemin pavé, devant un miroir gothique qui lui montre une reine.
   Le reflet est un vrai décor, posé derrière la glace et découpé par elle dans deck.js (k:-11 les pièces, k:-12 le sol et le fond). Tout est calculé. */
const T=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,
  nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},
  n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
/* repères : hauteur du sol, plan de la glace, ouverture (demi-largeur, bas, naissance de l'arc, décalage des centres) ; les mêmes dans deck.js */
export const HERO={y:1.75,zm:-1.75,a:1.5,yb:.6,ys:4.1,c:.35};
/* le chemin, du devant jusqu'au pied du miroir ; le pion y avance de case en case (show.js) */
const WAY=[[1.75,3.1],[1.6,2.25],[1.0,1.35],[.05,.7],[-.25,-.02],[.3,-.72],[.15,-1.6]],
  way=t=>{const n=WAY.length-1;t=cl(t)*n;const i=Math.min(n-1,t|0),f=t-i,a=WAY[Math.max(0,i-1)],b=WAY[i],c=WAY[i+1],d=WAY[Math.min(n,i+2)];return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
export const STEPS=[.15,.31,.47,.63,.79].map(way);
const PATH=[];{let s=0,o=null;for(let i=0;i<=90;i++){const p=way(i/90);if(o)s+=Math.hypot(p[0]-o[0],p[1]-o[1]);PATH.push([...p,s]);o=p}}
/* le sol : pavés du chemin, dalles et mousse autour. Rend hauteur et couleur */
const STONE=[.06,.062,.064],DARK=[.007,.006,.006],MOSS=[.024,.027,.009],COB=[.082,.073,.062];
function soil(x,z){
  let bd=1e9,bi=0;for(let i=0;i<PATH.length;i++){const d=(PATH[i][0]-x)**2+(PATH[i][1]-z)**2;if(d<bd){bd=d;bi=i}}
  const a=PATH[Math.max(0,bi-1)],b=PATH[Math.min(90,bi+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,ex=x-PATH[bi][0],ez=z-PATH[bi][1],s=PATH[bi][2]+ex*tx+ez*tz,w=ex*tz-ez*tx,on=1-ss(.72,.86,Math.abs(w)+.1*(n2(x*3,z*3)-.5));
  /* pavés : rangées en quinconce */
  const r=Math.floor(s/.27),fs=s/.27-r,q=w/.42+(r&1)*.5+20,c=Math.floor(q),fc=q-c,k=ss(0,.2,Math.min(fs,1-fs))*ss(0,.14,Math.min(fc,1-fc)),h1=hs(r,c),hp=.03+k*(.085+.05*h1),
    pc=COB.map((v,i)=>mix(DARK[i],v*(.6+.65*h1),k));
  /* dalles : cellules */
  const X=x*.95+7,Z=z*.95+7,i=Math.floor(X),j=Math.floor(Z);let d1=9,d2=9,id=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const px=i+u+.15+.7*hs(i+u,j+v),pz=j+v+.15+.7*hs(j+v+40,i+u),d=Math.hypot(px-X,pz-Z);if(d<d1){d2=d1;d1=d;id=hs(i+u+3,j+v+9)}else if(d<d2)d2=d}
  const e=ss(.02,.13,d2-d1),m=ss(.5,.72,n2(x*1.1+30,z*1.1+4)*.75+.25*n2(x*4,z*4+8)+.22*(1-e)),hg=.05+e*(.07+.07*id)+.05*(n2(x*3+5,z*3)-.5)+m*(.07+.09*n2(x*9,z*9)),
    gc=STONE.map((v,i)=>mix(mix(DARK[i],v*(.55+.7*id+.3*(n2(x*5,z*5+3)-.5)),e),MOSS[i]*(.6+.9*n2(x*11,z*11+2)),m));
  return[mix(hg,hp,on),gc.map((v,i)=>mix(v,pc[i],on))]}
/* bords de l'ouverture, écartés de d ; u : du bas à gauche au bas à droite. Point et direction vers l'extérieur */
const RA=HERO.a+HERO.c,TH=Math.acos(HERO.c/RA),VL=HERO.ys-HERO.yb,AL=RA*TH,UL=VL/(VL+AL);
const edge=(u,d)=>{const m=u>.5?1:-1,t=(u>.5?1-u:u)*2;if(t<UL)return[m*(HERO.a+d),mix(HERO.yb,HERO.ys,t/UL),m,0];const q=(t-UL)/(1-UL)*Math.acos(HERO.c/(RA+d)),R=RA+d;return[m*(R*Math.cos(q)-HERO.c),HERO.ys+R*Math.sin(q),m*Math.cos(q),Math.sin(q)]};
const GW=1.98,gab=x=>{const s=1-Math.min(1,Math.abs(x)/GW);return 4.9+2.7*(.8*Math.pow(s,.6)+.2*Math.pow(s,6))},
  arch=x=>{x=Math.abs(x);const R=RA+.3;return x>=HERO.a+.3?HERO.ys:HERO.ys+Math.sqrt(Math.max(0,R*R-(x+HERO.c)**2))};
const QUEEN=[[.02,0],[.98,0],[1.0,.09],[.98,.19],[.84,.26],[.88,.44],[.9,.62],[.84,.82],[.68,1.0],[.68,1.06],[.76,1.13],[.68,1.22],[.55,1.32],[.45,1.65],[.38,2.1],[.36,2.5],[.4,2.8],[.46,2.9],[.64,2.96],[.66,3.05],[.62,3.13],[.44,3.18],[.52,3.27],[.5,3.35],[.38,3.4],[.38,3.5],[.45,3.8],[.55,4.06],[.5,4.08],[.4,3.98],[.33,4.12],[.22,4.27],[.1,4.33],[.07,4.37],[.15,4.45],[.16,4.52],[.1,4.62],[0,4.65]],
  PAWN=[[.02,0],[.52,0],[.54,.06],[.52,.13],[.44,.18],[.48,.3],[.47,.42],[.38,.54],[.38,.58],[.43,.63],[.37,.69],[.27,.78],[.21,1.0],[.19,1.2],[.22,1.28],[.33,1.32],[.34,1.38],[.23,1.43],[.24,1.47],[.33,1.6],[.36,1.77],[.32,1.94],[.2,2.07],[.07,2.12],[.06,2.15],[0,2.18]];

export function hero(k){
  const H=k.hex,Y=HERO.y,ZM=HERO.zm,ZF=ZM+.27,br={c:H(0x57493a),r:.44,m:.8,lod:1},hi={c:H(0x94785a),r:.4,m:.9},dk={c:H(0x332a22),r:.55,m:.7};
  /* dessinés un peu réduits : la planche d'étiquettes est presque pleine */
  const Q=.9,small=(w,h,f)=>k.decal(Math.round(w*Q),Math.round(h*Q),(x,W,h)=>{x.save();x.scale(Q,Q);f(x,W/Q,h/Q);x.restore()});
  /* creux sombre, relief en métal */
  const cut=(f,lw)=>(x,W,h)=>{x.fillStyle='rgba(6,4,2,.84)';x.fillRect(0,0,W,h);x.globalCompositeOperation='destination-out';x.strokeStyle=x.fillStyle='#000';x.lineWidth=lw;x.lineCap=x.lineJoin='round';f(x,W,h);x.globalCompositeOperation='source-over'},
    curl=(x,cx,cy,R,q,s,n=8)=>{x.beginPath();for(let a=0;a<=44;a++){const t=a/44,A=q+s*t*n,z=R*(1-t*.85);x.lineTo(cx+Math.cos(A)*z,cy+Math.sin(A)*z)}x.stroke()},leaf=(x,a,b,l,w,t)=>{x.save();x.translate(a,b);x.rotate(t);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w,-l*.5,0,-l);x.quadraticCurveTo(-w,-l*.5,0,0);x.fill();x.restore()};
  /* un quart de tour des pièces : le fût (0 à 150), le pied (150 à 220), la tête (220 à 272) */
  const scr=small(208,272,cut((x,W)=>{const c=W/2;
      for(const m of[-1,1]){x.beginPath();x.moveTo(c+m*8,146);x.bezierCurveTo(c+m*84,128,c+m*70,82,c+m*22,70);x.bezierCurveTo(c+m*2,64,c+m*10,28,c+m*60,8);x.stroke();curl(x,c+m*66,112,17,m>0?3.1:0,m);curl(x,c+m*42,40,15,m>0?2.4:.7,-m);leaf(x,c+m*88,64,40,9,m*.25);leaf(x,c+m*92,140,34,8,-m*.5);for(const[q,l]of[[.45,36],[.95,30],[1.45,22]])leaf(x,c,126,l,7,m*q)
        curl(x,c+m*56,186,17,m>0?3.4:-.3,-m);x.beginPath();x.moveTo(c+m*4,214);x.quadraticCurveTo(c+m*30,214,c+m*40,190);x.stroke();for(const[q,l]of[[.5,34],[1,28]])leaf(x,c,212,l,7,m*q);leaf(x,c+m*92,214,46,9,-m*.2)
        x.beginPath();x.moveTo(c+m*52,268);x.quadraticCurveTo(c+m*44,240,c+m*98,226);x.stroke();x.beginPath();x.arc(c+m*74,254,5,0,7);x.fill()}
      leaf(x,c,126,52,9,0);leaf(x,c,60,40,9,0);leaf(x,c,212,44,8,0);x.fillRect(0,0,W,4);x.fillRect(0,148,W,5);x.fillRect(0,217,W,5);x.beginPath();x.moveTo(c,226);x.lineTo(c+13,246);x.lineTo(c,267);x.lineTo(c-13,246);x.closePath();x.stroke();x.beginPath();x.arc(c,246,4,0,7);x.fill()},4.6)),
    bar=k.decal(420,56,cut((x,W,h)=>{for(const s of[-1,1]){x.beginPath();for(let i=0;i<=W;i+=3)x.lineTo(i,h/2+s*Math.sin(i/W*Math.PI*8)*h*.3);x.stroke()}for(let i=0;i<8;i++){const c=(i+.5)*W/8;x.beginPath();x.moveTo(c-11,h/2);x.lineTo(c,h/2-7);x.lineTo(c+11,h/2);x.lineTo(c,h/2+7);x.fill()}x.fillRect(0,0,W,4);x.fillRect(0,h-4,W,4)},4)),
    /* fronton : les volutes suivent la bande entre l'arc et le faîte */
    trac=k.decal(400,328,cut((x,W,h)=>{const e=W/(2*GW),X=q=>W/2+q*e,Y=q=>h-(q-4.4)*e;
      for(const m of[-1,1]){let t=0;for(const q of[.36,.72,1.04,1.33,1.58,1.8]){const a=arch(q),b=gab(q),c=(a+b)/2,R=Math.min(.2,(b-a)*.36)*e;curl(x,X(m*q),Y(c),R,(m>0?2.6:.5)+(t&1?2.2:0),(t&1?-1:1)*m,7);leaf(x,X(m*(q+.17)),Y(c-.12),R*1.1,6,m*(t&1?.4:1.6));t++}
        x.beginPath();for(let q=0;q<=1.9;q+=.05)x.lineTo(X(m*q),Y(arch(q)+.09));x.stroke();x.beginPath();for(let q=0;q<=1.9;q+=.05)x.lineTo(X(m*q),Y(gab(q)-.14));x.stroke()}
      const c=(arch(0)+gab(0))/2;x.beginPath();x.moveTo(X(0),Y(c+.4));x.lineTo(X(.15),Y(c));x.lineTo(X(0),Y(c-.4));x.lineTo(X(-.15),Y(c));x.closePath();x.stroke();x.beginPath();x.ellipse(X(0),Y(c),5,12,0,0,7);x.fill()},4));
  /* nappe avec normales calculées ; sg : sens */
  function mesh(f,nu,nv,o){const w=nu+1,P=[],N=[],wr=o.wrap;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(wr&&i===nu?P[j*w]:f(i/nu,j/nv,i,j));
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=P[j*w+(wr?(i+nu-1)%nu:Math.max(0,i-1))],r=P[j*w+(wr?(i+1)%nu:Math.min(nu,i+1))],a=P[Math.max(0,j-1)*w+i],b=P[Math.min(nv,j+1)*w+i];N.push(nrm(cross(r.map((v,c)=>v-l[c]),b.map((v,c)=>v-a[c]))).map(v=>v*(o.sg||1)))}
    const g=(A,u,v)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i;return[0,1,2].map(c=>(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b)},id=(u,v)=>Math.round(v*nv)*w+Math.round(u*nu);
    k.patch((u,v)=>[...g(P,u,v),...nrm(g(N,u,v))],nu,nv,{...o,...(o.tint?{col:(u,v)=>o.tint(P[id(u,v)])}:{})})}
  const ball=(x,y,z,r,o,n=12)=>k.at(x,y,z,()=>k.patch((u,v)=>{const a=u*T,b=(v-.5)*Math.PI,c=Math.cos(b),n=[Math.sin(a)*c,Math.sin(b),Math.cos(a)*c];return[...n.map(q=>q*r),...n]},n,n>>1,{d:1.5,...o}));

  /* ---------- socle de bois noir, à deux marches, et sa plaque ---------- */
  k.lathe([[4.72,0],[4.74,.04],[4.76,.12],[4.76,.62],[4.74,.98],[4.7,1.04],[4.58,1.08],[4.5,1.12],[4.46,1.2],[4.46,1.26],[4.5,1.32],[4.5,1.42],[4.42,1.52],[4.3,1.56],[4.1,1.57]],{c:H(0x120e0c),r:.36,n:96,seg:42,d:3,lod:1});
  {const RP=4.79,A=.5,y0=.16,y1=.96,on=(a,y,h=0)=>[Math.sin(a)*(RP+h),y,Math.cos(a)*(RP+h)];
    k.at(0,0,0,()=>{
      k.patch((u,v)=>{const a=(u-.5)*2*A;return[...on(a,mix(y0,y1,v)),Math.sin(a),0,Math.cos(a)]},20,1,{c:H(0xb08a46),r:.34,m:1,d:6,solid:1,dec:k.decal(560,94,(x,w,h)=>{
        x.fillStyle='rgba(40,26,6,.2)';for(let i=0;i<60;i++){x.globalAlpha=.4*hs(i,4);x.beginPath();x.arc(hs(i,1)*w,hs(i,2)*h,5+hs(i,3)*24,0,7);x.fill()}x.globalAlpha=1;
        x.strokeStyle='#2a1a06';x.lineWidth=2;x.beginPath();x.moveTo(22,6);x.lineTo(w-22,6);x.quadraticCurveTo(w-20,20,w-6,22);x.lineTo(w-6,h-22);x.quadraticCurveTo(w-20,h-20,w-22,h-6);x.lineTo(22,h-6);x.quadraticCurveTo(20,h-20,6,h-22);x.lineTo(6,22);x.quadraticCurveTo(20,20,22,6);x.stroke();
        x.textAlign='center';x.textBaseline='middle';x.font='700 46px "Segoe UI",Arial,sans-serif';const t='FROM ZERO TO HERO',s=w*.74/x.measureText(t).width;x.save();x.translate(w/2,h*.43);x.scale(s,1);x.fillStyle='rgba(255,230,160,.5)';x.fillText(t,0,2);x.fillStyle='#160d03';x.fillText(t,0,0);x.restore();
        x.fillStyle=x.strokeStyle='#1c1104';x.lineWidth=2;for(const m of[-1,1]){x.beginPath();x.moveTo(w/2+m*14,h*.79);x.lineTo(w/2+m*120,h*.79);x.stroke();x.beginPath();x.ellipse(w/2+m*30,h*.79,11,3.4,0,0,7);x.fill()}x.beginPath();x.moveTo(w/2,h*.7);x.lineTo(w/2+6,h*.79);x.lineTo(w/2,h*.88);x.lineTo(w/2-6,h*.79);x.fill()})});
      for(const m of[-1,1])k.at(...on(m*(A-.035),(y0+y1)/2,.01),()=>ball(0,0,0,.075,{...hi,r:.22}),0,m*A)
    },0,.2)}

  k.at(0,Y,0,()=>{
    /* ---------- le sol ---------- */
    const RG=4.22,round=(u,v)=>{const a=u*T,r=Math.pow(v,.72)*RG*(1+.012*Math.sin(a*7)+.01*Math.sin(a*17+2));return[Math.sin(a)*r,Math.cos(a)*r]},C=new Map();
    const land=(sz,q)=>(u,v)=>{const[x,z]=round(u,v),[h,c]=soil(x,z),p=[x,h*(1-ss(.985,1,v))-.24*ss(.97,1,v),sz(z)];C.set(q+p.map(v=>v.toFixed(4)),c);return p};
    mesh(land(z=>z,'a'),288,104,{wrap:1,sg:-1,r:.8,k:-13,lod:1,d:6.5,tint:p=>Math.hypot(p[0],p[2])>4.12?[.018,.018,.02]:C.get('a'+p.map(v=>v.toFixed(4)))});
    /* son reflet, sans relief fin */
    mesh(land(z=>2*ZM-z,'b'),160,56,{wrap:1,r:.8,k:-12,lod:1,d:2.2,dec:scr,tint:p=>C.get('b'+p.map(v=>v.toFixed(4)))});
    k.patch((u,v)=>[(u-.5)*13,v*9.5-.4,2*ZM-3.9,0,0,1],1,1,{c:[.02,.03,.04],r:1,k:-12,e:1,d:.6,dec:scr});
    /* rochers : des volumes taillés, faces franches */
    const rock=(x,z,s,sy,q)=>{const F=Array.from({length:17},(_,i)=>{const y=1-2*(i+.5)/17,a=i*2.39996+q,r=Math.sqrt(1-y*y);return[nrm([Math.cos(a)*r+(hs(i,q)-.5)*.5,y+(hs(i,q+1)-.5)*.4,Math.sin(a)*r+(hs(i,q+2)-.5)*.5]),.74+.26*hs(i,q+3)]});
      k.at(x,.02,z,()=>k.patch((u,v)=>{const a=u*T,b=(v*.62+.38)*Math.PI-Math.PI/2,c=Math.cos(b),d=[Math.sin(a)*c,Math.sin(b),Math.cos(a)*c];let t=9,n=F[0][0];for(const[f,w]of F){const e=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];if(e>.05&&w/e<t){t=w/e;n=f}}return[d[0]*t*s,d[1]*t*s*sy,d[2]*t*s,...nrm([n[0],n[1]/sy,n[2]])]},56,30,{c:H(0x4c4d50),r:.62,d:5,lod:1,col:(u,v)=>{const a=u*T,b=(v*.62+.38)*Math.PI-Math.PI/2,c=Math.cos(b),d=[Math.sin(a)*c,Math.sin(b),Math.cos(a)*c];let t=9,s2=9,i=0;F.forEach(([f,w],j)=>{const e=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];if(e>.05){if(w/e<t){s2=t;t=w/e;i=j}else if(w/e<s2)s2=w/e}});const g=(.35+.75*hs(i,q+9))*(.8+.4*n2(u*22+q,v*13))+.7*(1-ss(.0,.035,s2-t));return[.034*g,.038*g,.046*g]}}))};
    rock(2.85,-1.0,.74,1.15,3);rock(3.25,.25,.5,.85,11);rock(2.55,.15,.2,.9,19);rock(-1.75,2.35,.66,.85,27);rock(-.7,2.75,.3,.75,35);rock(-1.05,3.25,.2,.8,43);rock(-2.9,-.35,.42,1,51);rock(3.45,1.15,.2,.8,59);
    /* touffes d'herbe : une seule nappe, chaque brin tient entre deux points de sa racine */
    {const B=[];[[-2.2,1.6],[-1.2,2.0],[-3.1,.4],[2.2,-.5],[2.9,.8],[-2.6,-.9],[3.5,-.5],[-2.35,2.85],[-3.4,1.5],[1.9,-1.3],[-1.6,-.6],[.3,3.6]].forEach(([x,z],i)=>{for(let j=0;j<11;j++){const a=hs(i,j)*T,r=.26*Math.sqrt(hs(i,j+20));B.push([x+Math.cos(a)*r,z+Math.sin(a)*r,.16+.24*hs(i,j+40),hs(i,j+60)*T,.05+.17*hs(i,j+80)])}});
      const n=B.length,pt=(i,v)=>{const b=B[Math.min(n-1,i/3|0)],s=i%3,h=soil(b[0],b[1])[0]-.02,c=Math.cos(b[3]),q=Math.sin(b[3]);return s===1?[b[0]+c*b[4]*v*v,h+b[2]*v,b[1]+q*b[4]*v*v]:[b[0]+(s?1:-1)*-q*.026,h,b[1]+(s?1:-1)*c*.026]};
      k.patch((u,v)=>{const x=Math.min(3*n-1,u*(3*n-1)),i=Math.min(3*n-2,Math.floor(x)),f=x-i,a=pt(i,v),b=pt(i+1,v);return[...a.map((q,c)=>mix(q,b[c],f)),...nrm([.2*Math.sin(i),1,.4])]},3*n-1,3,{c:H(0x4a4a22),r:.9,d:.3,dec:scr,uv:()=>[-1,-1],col:(u,v)=>[.022+.035*v,.027+.03*v,.008+.008*v]})}

    /* ---------- le cadre ---------- */
    const sweep=(d,r,z,o)=>mesh((u,v)=>{const[x,y,nx,ny]=edge(v,d),a=u*T;return[x+nx*Math.cos(a)*r,y+ny*Math.cos(a)*r,z+Math.sin(a)*r]},10,84,{wrap:1,sg:1,d:3,lod:1,...o});
    sweep(.08,.115,ZF+.02,hi);sweep(.31,.055,ZF+.03,hi);sweep(.205,.035,ZF+.01,br);
    mesh((u,v)=>{const[x,y]=edge(v,mix(.05,.33,u));return[x,y,ZF-.02]},2,84,{...dk,d:3,sg:-1});
    /* épaisseur du cadre, vers la glace */
    mesh((u,v)=>{const[x,y]=edge(v,.0);return[x,y,mix(ZF,ZM-.12,u)]},2,84,{...dk,d:3,sg:-1});
    /* fronton : ajouré de rinceaux, bordé d'un jonc, planté de crochets */
    {const X=u=>(u-.5)*2*GW,f=(u,v)=>{const x=X(u);return[x,mix(arch(x),gab(x),v),ZF-.06]};
      k.patch((u,v)=>[...f(u,v),0,0,1],56,6,{...br,d:4,solid:1,dec:trac,uv:(u,v)=>{const p=f(u,v);return[p[0]/(2*GW)+.5,cl(1-(p[1]-4.4)/3.25)]}});
      k.patch((u,v)=>{const p=f(1-u,v);return[p[0],p[1],ZM-.2,0,0,-1]},28,2,{...dk,d:1.5});
      for(const[r,z,o]of[[.1,ZF-.02,hi],[.12,ZM-.05,br]])mesh((u,v)=>{const x=X(v),e=.01,sl=(gab(x+e)-gab(x-e))/(2*e),n=nrm([-sl,1,0]),a=u*T;return[x+n[0]*Math.cos(a)*r,gab(x)+n[1]*Math.cos(a)*r,z+Math.sin(a)*r]},10,60,{wrap:1,sg:1,d:3,lod:1,...o});
      for(const m of[-1,1])for(const q of[.3,.62,.98,1.36,1.72]){const x=m*q,sl=(gab(x+.01)-gab(x-.01))/.02,g=Math.atan2(sl,1);k.at(x,gab(x)+.05,ZF-.1,()=>k.lathe([[.1,0],[.09,.06],[.05,.16],[.01,.34]],{...hi,n:8,seg:6,d:0}),0,0,g*.8+m*-.12)}
      k.at(0,gab(0),ZF-.08,()=>k.lathe([[.14,-.05],[.13,.05],[.07,.12],[.11,.2],[.06,.3],[.01,.52]],{...hi,n:12,seg:14,d:1.5}));ball(0,arch(0)+.02,ZF+.08,.11,hi)}
    /* seuil sculpté */
    k.at(0,.36,ZM+.04,()=>k.box(3.5,.38,.52,.07,{...br,d:4}));k.at(0,.36,ZF+.05,()=>k.quad(3.2,.24,{...br,d:3,solid:1,dec:bar}));k.at(0,.1,ZM+.02,()=>k.box(3.7,.22,.62,.05,{...dk,d:3}));
    /* piliers, chapiteaux, pinacles, pieds en volute */
    for(const m of[-1,1])k.at(m*2.28,0,ZM,()=>{
      k.at(0,2.75,0,()=>k.box(.5,4.7,.52,.05,{...br,d:4,no:'y-'}));
      k.at(0,2.9,.268,()=>k.quad(.3,3.7,{...br,d:4,solid:1,dec:bar,uv:(u,v)=>[v,u]}));k.at(m*.258,2.9,0,()=>k.quad(.32,3.7,{...br,d:3,solid:1,dec:bar,uv:(u,v)=>[v,u]}),0,m*Math.PI/2);k.at(-m*.258,2.9,0,()=>k.quad(.32,3.7,{...br,d:3,solid:1,dec:bar,uv:(u,v)=>[v,u]}),0,-m*Math.PI/2);
      for(const[y,w,h,o]of[[.18,.86,.36,dk],[.46,.74,.16,hi],[.68,.64,.12,br],[4.92,.6,.1,br],[5.06,.7,.12,hi],[5.2,.6,.1,br]])k.at(0,y,0,()=>k.box(w,h,w,.035,{...o,d:3}));
      k.at(0,5.6,0,()=>k.box(.46,.74,.46,.04,{...br,d:3}));
      for(const q of[0,1,2,3])k.at(0,5.25,0,()=>{k.patch((u,v)=>[(u-.5)*.56*(1-v),.55+.5*v,.25,0,.2,.98],2,1,{...hi,d:2});k.at(0,.32,.236,()=>k.patch((u,v)=>[(u-.5)*.2*(v>.99?.02:1),(v-.5)*.5,.004,0,0,1],2,4,{c:[.006,.005,.004],r:.8,d:0}))},0,q*Math.PI/2);
      k.at(0,5.97,0,()=>k.cyl(.3,1.05,{...br,n:4,r2:.03,d:3}),0,Math.PI/4);
      for(const q of[0,1,2,3])for(const[y,r]of[[6.16,.245],[6.4,.18],[6.64,.115]])ball(Math.sin(q*Math.PI/2+.785)*r,y,Math.cos(q*Math.PI/2+.785)*r,.052,{...hi,d:0},8);
      k.at(0,6.98,0,()=>k.lathe([[.05,-.03],[.1,.05],[.06,.12],[.07,.17],[.01,.36]],{...hi,n:10,seg:10,d:0}));
      {const z=v=>.26+.78*Math.pow(1-v,2.3)+.09*Math.sin(v*Math.PI*2.2)*(1-v),y=v=>1.45*v,w=.23;
        mesh((u,v)=>[mix(-w,w,u),y(v),z(v)],2,24,{...dk,d:4});for(const s of[-1,1])mesh((u,q)=>{const a=u*T;return[s*w+Math.cos(a)*.045,y(q),z(q)+.01+Math.sin(a)*.045]},8,24,{...hi,wrap:1,d:1.5,sg:-1});k.at(-w,.1,z(.05)-.02,()=>k.cyl(.13,w*2,{...hi,n:16,d:2}),0,0,-Math.PI/2);
        for(const s of[-1,1])k.patch((u,v)=>[s*w,y(v),mix(.2,z(v),u),s,0,0],1,24,{...br,d:3});
        for(const s of[-1,1])k.at(s*.24,.17,.86,()=>k.cyl(.15,.03,{...hi,n:14,d:0}),0,0,-s*Math.PI/2)}
    });

    /* ---------- les pièces ---------- */
    const old=g=>(u,v)=>{const q=.55+.6*n2(u*9+g,v*13),d=1-.45*n2(u*21+g,v*31+g);return[.27*q*d,.21*q*d,.14*q*d]},piece={r:.42,m:.6,lod:1};
    /* tournée par quarts de tour ; bandes gravées : [début, fin (en points du profil), haut et bas du motif] */
    const turned=(pr,bands,o,n,s)=>{const N=pr.length-1,c=(t,k)=>{t=cl(t,0,N-1e-6);const i=t|0,f=t-i,a=pr[Math.max(0,i-1)][k],b=pr[i][k],e=pr[i+1][k],d=pr[Math.min(N,i+2)][k];return .5*(2*b+(e-a)*f+(2*a-5*b+4*e-d)*f*f+(3*b-a-3*e+d)*f*f*f)};
      let p=0;const B=[];for(const b of bands){if(b[0]>p)B.push([p,b[0]]);B.push(b);p=b[1]}if(p<N)B.push([p,N]);
      for(let q=0;q<4;q++)B.forEach(([a,b,y0,y1],i)=>k.patch((u,v)=>{const A=(q+u)*T/4+T/8,t=mix(a,b,v),R=Math.max(0,c(t,0)),dr=c(t+.02,0)-c(t-.02,0),dy=c(t+.02,1)-c(t-.02,1);return[Math.sin(A)*R,c(t,1),Math.cos(A)*R,...nrm([Math.sin(A)*dy,-dr,Math.cos(A)*dy])]},n,Math.max(2,Math.round((b-a)*s/2)*2),{...o,col:old(q*3+i),dec:scr,uv:y1===undefined?()=>[-1,-1]:(u,v)=>[u,mix(y1,y0,v)/272]}))};
    const pawn=(o,z)=>k.at(STEPS[0][0],.1,z,()=>turned(PAWN,[[4,7,152,218],[10,13,4,146],[18,22,222,270]],{...piece,...o,d:4},14,4));
    k.mark('hero.pawn',()=>pawn({k:-14},STEPS[0][1]));
    k.mark('hero.echo',()=>pawn({k:-11,e:0,d:2},2*ZM-STEPS[0][1]));
    k.at(-.12,.06,2*ZM-STEPS[4][1]-.35,()=>{const q={...piece,k:-11,e:1,d:3};turned(QUEEN,[[4,8,152,218],[12,17,4,146],[25,27,222,270]],q,18,4);
      /* couronne évasée, à neuf pointes perlées */
      const tri=u=>{const f=(u*9)%1;return Math.abs(f*2-1)},cr=(u,v,s)=>{const A=u*T,h=.16+.46*Math.pow(tri(u),1.3),R=.45+.24*v*h/.62*1.25+(s?-.035:0);return[Math.sin(A)*R,3.82+h*v,Math.cos(A)*R]};
      for(const s of[0,1])k.patch((u,v)=>{const p=cr(u,v,s),A=u*T,z=s?-1:1;return[...p,...nrm([Math.sin(A)*z,-.35*z,Math.cos(A)*z])]},72,5,{...q,dec:null,d:2,col:(u,v)=>{const e=.35+.75*v;return[.2*e,.155*e,.1*e]}});
      for(let i=0;i<9;i++){const A=i/9*T;ball(Math.sin(A)*.695,4.48,Math.cos(A)*.695,.082,{...q,dec:null,d:0,col:old(i)},10)}});
  });
}
