/* Baguette proposée par Saad Chaoulid : bois sculpté, bande de runes, spirale de bits. Elle flotte au-dessus d'un bassin de pierre ;
   à son pied, un petit terminal lance le sort. Tout est calculé. */
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},T=Math.PI*2,
  nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),
  hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},
  n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
/* silhouette relevée sur l'image : hauteur, axe, rayon (pixels, de la pointe au pied) */
const PR=[[57,393,.6],[60,393.2,2.6],[70,394,4.8],[100,396.5,6.6],[130,398,8.2],[148,399,9.8],[158,399,10.6],[166,399.6,10],[172,400,8],[200,402,8],[240,403.5,8.6],[262,405,11],[280,406,15],[290,406.6,15.6],[302,407.2,12.5],[315,408.5,10],[360,410,10.2],[400,412,10.8],[418,412,14],[436,413,19],[446,413.2,19.2],[458,413.7,16.5],[472,414.5,12],[520,417,12],[580,418,13],[597,419,17.5],[612,420,22],[640,420.5,22.5],[650,421,18],[656,421.3,13.4],[690,422.3,13],[724,424,12.6],[750,425,14.5],[776,426,18],[788,426,26],[800,426.2,29],[830,426.6,29.5],[842,427,25],[852,427,16],[900,427,14.5],[925,427.5,19.5],[948,428,26],[974,428,26.5],[988,428,18.5],[1000,428,14.5],[1020,428,19],[1038,428.4,29],[1048,429,32.5],[1054,429,31],[1057,429,26]];
const curve=(y,k)=>{let i=0;while(i<PR.length-2&&PR[i+1][0]<y)i++;const b=PR[i],c=PR[i+1],a=PR[Math.max(0,i-1)],d=PR[Math.min(PR.length-1,i+2)],h=c[0]-b[0],t=cl((y-b[0])/h),
  /* pentes limitées : la courbe ne dépasse jamais les points relevés */
  s=(c[k]-b[k])/h,m=(p,q,r)=>{const u=(q[k]-p[k])/(q[0]-p[0]||1),v=(r[k]-q[k])/(r[0]-q[0]||1);return u*v<=0?0:2*u*v/(u+v)},m0=i?m(a,b,c):s,m1=i<PR.length-2?m(b,c,d):s,t2=t*t,t3=t2*t;
  return b[k]*(2*t3-3*t2+1)+m0*h*(t3-2*t2+t)+c[k]*(3*t2-2*t3)+m1*h*(t3-t2)};
/* alvéoles : [haut, bas, nombre par tour, pas vertical, profondeur] */
const PIT=[[145,170,9,7,1],[260,304,11,8,1.7],[416,466,13,8.5,2.2],[594,653,15,9,2.6],[780,848,15,12,3.4],[846,996,14,10,2.9]];
export function wand(k){
  const H=k.hex,SC=.0126,FAT=1.6,FL=2.98,mg=k.magic;
  /* ---------- la baguette ---------- */
  const pit=(a,y)=>{let h=0,c=0;for(const[y0,y1,n,st,dp]of PIT){const w=ss(y0-3,y0+7,y)*(1-ss(y1-6,y1+3,y));if(!w)continue;const Y=(y-y0)/st,X=(a/T+.5)*n;let m=9;
      for(let j=Math.floor(Y)-1;j<Math.floor(Y)+3;j++){const o=j&1?.5:0;for(let i=Math.floor(X-o);i<Math.floor(X-o)+2;i++){const q=((i%n)+n)%n,dx=X-(i+o+(hs(q,j+y0)-.5)*.42),dy=Y-(j+(hs(q+9,j+y0)-.5)*.42);m=Math.min(m,dx*dx*1.15+dy*dy)}}
      const d=Math.sqrt(m),v=1-ss(.16,.56,d);h-=dp*v*w;c=Math.max(c,v*w)}return[h,c]};
  const rad=(a,y,h)=>{let r=curve(y,2);const f=ss(996,1030,y),up=ss(724,770,y)*(1-ss(776,790,y));
      r+=(h===undefined?pit(a,y)[0]:h)+f*(1.9*Math.cos(a*7+.6)+.9*Math.cos(a*4+y*.02))*(1-ss(1046,1056,y))+up*1.1*(n2(a*2.4+20,y*.09)-.5)*2;
      if(y<590)r*=1+.05*Math.cos(a*3+y*.013)*(1-ss(560,590,y));if(y>780&&y<850)r*=1+.045*Math.cos(a*5+1);return r},
    pt=(a,y,h)=>{const r=rad(a,y,h)*FAT*SC,x=(curve(y,1)-421)*SC;return[x+Math.sin(a)*r,FL+(1057-y)*SC,Math.cos(a)*r+.05*Math.sin(y*.011)]};
  const dark=H(0x1a0f0b),red=H(0x33231b),amb=H(0x6b482e),brn=H(0x3b2d22),deep=H(0x0d0705);
  const wood=(a,y,p)=>{const g=n2(a*4+30,y*.018)*.6+n2(a*9+60,y*.05)*.4;let c=lerp(red,amb,ss(400,560,y)*(1-ss(600,690,y)));c=lerp(c,brn,ss(600,730,y));
      c=lerp(c,dark,.72*(ss(140,152,y)*(1-ss(166,176,y))+ss(256,272,y)*(1-ss(298,312,y))+ss(410,426,y)*(1-ss(456,470,y))));c=lerp(c,dark,.42*ss(850,960,y)*(1-ss(990,1012,y)));
      c=c.map(v=>v*(.55+.95*g));if(y>770&&y<1000)c=lerp(c,amb,.5*ss(.62,.85,n2(a*1.6+3,y*.03)));return lerp(c,deep,p*.88)};
  /* tronçons : fins sur les nœuds, légers sur les tiges */
  const sec=(y0,y1,nu,nv,o)=>{const w=nu+1,P=[],N=[],C=[],Y=j=>cl(mix(y1,y0,j/nv),57,1057),p1=[];
    for(let j=-1;j<=nv+1;j++)for(let i=0;i<nu;i++){const a=(i/nu-.5)*T,y=Y(j),q=pit(a,y);p1.push(pt(a,y,q[0]));if(!o&&j>=0&&j<=nv)C.push(wood(a,y,q[1]))}
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const h=(i%nu),g=(a,b)=>p1[(b+1)*nu+(a+nu)%nu],q=g(h+1,j),b=g(h-1,j),u=g(h,j+1),d=g(h,j-1);P.push(g(h,j));N.push(nrm(cross(q.map((v,c)=>v-b[c]),u.map((v,c)=>v-d[c]))))}
    const g=(A,u,v)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i;return[0,1,2].map(c=>(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b)};
    k.patch((u,v)=>[...g(P,u,v),...nrm(g(N,u,v))],nu,nv,{r:.3,d:7,k:70,lod:2,col:(u,v)=>C[Math.round(v*nv)*nu+Math.round(u*nu)%nu],e:(u,v)=>.2*Math.exp(-(((mix(y1,y0,v)-600)/22)**2))*(.35+.65*Math.max(0,Math.sin((u-.5)*T+.5))),...o})};
  for(const[a,b,n,m]of[[57,145,16,16],[145,174,40,12],[174,258,16,12],[258,308,56,24],[308,412,20,12],[412,470,72,28],[470,590,24,12],[590,656,88,32],[724,780,48,20],[780,850,96,32],[850,1000,96,64],[1000,1057,72,20]])sec(a,b,n,m);
  /* dessous du pied */
  k.patch((u,v)=>{const a=(.5-u)*T,p=pt(a,1057),c=(429-421)*SC;return[mix(p[0],c,v),p[1]-.03*v,p[2]*(1-v),0,-1,0]},24,1,{c:brn,r:.4,d:3,k:70});
  /* bande de parchemin et ses signes */
  sec(656,724,32,4,{c:H(0xd9d2b4),col:null,e:0,r:.72,k:70,solid:1,dec:k.decal(440,280,(x,w,h)=>{
    x.fillStyle='rgba(120,88,40,.35)';for(let i=0;i<60;i++){x.globalAlpha=.3*hs(i,4);x.beginPath();x.arc(hs(i,1)*w,(hs(i,2)<.5?hs(i,3)*.12:1-hs(i,3)*.12)*h,4+hs(i,5)*16,0,7);x.fill()}x.globalAlpha=1;
    x.strokeStyle='#1c130b';x.lineCap='round';x.lineJoin='round';
    const X=(q,c)=>w*(c+Math.asin(cl((q-360)/178,-.97,.97))/T),Y=q=>(q-118)/930*h,
      G=(c,l,s)=>{x.lineWidth=l;x.beginPath();s.forEach(([a,b],i)=>i?x.lineTo(X(a,c),Y(b)):x.moveTo(X(a,c),Y(b)));x.stroke()};
    for(const c of[.5,.17,.83]){const f=c===.5?1:.9;
      x.lineWidth=5*f;x.beginPath();x.ellipse(X(262,c),Y(272),(X(312,c)-X(214,c))/2,24,0,0,7);x.stroke();x.fillStyle='#1c130b';x.beginPath();x.arc(X(264,c),Y(285),3,0,7);x.fill();
      G(c,5*f,[[318,240],[400,244],[492,238],[470,268],[488,306],[452,330],[318,286]]);G(c,5*f,[[466,330],[482,380],[474,470],[430,540],[380,585]]);G(c,7*f,[[396,410],[420,460],[470,500],[505,555]]);G(c,7*f,[[474,585],[466,632]]);
      G(c,11*f,[[270,425],[268,560],[284,720],[278,868]]);G(c,5*f,[[210,664],[388,650]]);G(c,6*f,[[218,738],[402,722]]);G(c,6*f,[[222,810],[404,796]]);G(c,5*f,[[236,862],[404,862]]);G(c,6*f,[[278,868],[238,920],[222,985]]);G(c,10*f,[[278,868],[350,930],[446,1018]])}})});

  /* ---------- le bassin de pierre moussue ---------- */
  const RR=2.95,RI=2.12,WY=1.18,edge=a=>1+.05*Math.sin(a*3+1)+.035*Math.sin(a*7+2)+.03*Math.sin(a*11),lift=a=>.36*ss(-.1,.95,-Math.cos(a))+.16*Math.sin(a*5+1)*ss(-.6,.3,-Math.cos(a));
  const stone=(u,v)=>{const a=(u-.5)*T,E=edge(a),g=(n2(Math.sin(a)*4+9,Math.cos(a)*4+v*7)-.5)*2,q=(n2(Math.sin(a)*11+40,Math.cos(a)*11+v*19)-.5)*2;let r,y;
      if(v<.5){const t=v/.5;r=mix(RR,RR*.965,t)+.13*Math.sin(t*Math.PI);y=mix(0,1.3+lift(a),t)}
      else if(v<.8){const t=(v-.5)/.3,m=t*Math.PI/2;r=mix(RR*.965,(RR+RI)/2,Math.sin(m));y=1.3+lift(a)+.17*Math.sin(t*Math.PI*.5+.0)}
      else{const t=(v-.8)/.2;r=mix((RR+RI)/2,RI-.12,t);y=mix(1.47+lift(a),WY-.22,t*t*(3-2*t))}
      const w=v<.03?.3:1;r=r*E+(g*.11+q*.045)*w;y+=v<.03?0:(g*.1+q*.05)*ss(.1,.5,v);return[Math.sin(a)*r,Math.max(0,y),Math.cos(a)*r]};
  const surf=(f,nu,nv,o,tint)=>{const w=nu+1,P=[],N=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i===nu?0:i/nu,j/nv));
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=P[j*w+(i%nu+nu-1)%nu],r=P[j*w+(i%nu+1)%nu],a=P[Math.max(0,j-1)*w+i],b=P[Math.min(nv,j+1)*w+i];N.push(nrm(cross(r.map((v,c)=>v-l[c]),b.map((v,c)=>v-a[c]))))}
    const g=(A,u,v)=>{const x=u*nu,y=v*nv,i=Math.min(nu-1,x|0),j=Math.min(nv-1,y|0),a=x-i,b=y-j,q=j*w+i;return[0,1,2].map(c=>(A[q][c]*(1-a)+A[q+1][c]*a)*(1-b)+(A[q+w][c]*(1-a)+A[q+w+1][c]*a)*b)};
    k.patch((u,v)=>[...g(P,u,v),...nrm(g(N,u,v))],nu,nv,{lod:1,...o,col:(u,v)=>{const q=Math.round(v*nv)*w+Math.round(u*nu);return tint(P[q],N[q])}})};
  const st1=H(0x30343a),st2=H(0x5b6066),m1=H(0x232e1b),m2=H(0x505c34),glow=[.05,.5,.18];
  const rock=(p,n)=>{const a=n2(p[0]*3+20,p[2]*3+p[1]*4+20),b=n2(p[0]*9+50,p[2]*9+p[1]*7+50);let c=lerp(st1,st2,cl(a*.7+b*.5-.1)).map(v=>v*(.7+.5*b));
      const m=ss(.42,.75,n[1]*.75+a*.55-.12+.1*ss(1.3,1.9,p[1]))*ss(.9,1.35,p[1]);c=lerp(c,lerp(m1,m2,cl(b*1.5-.35)),m*.95);return c};
  surf(stone,120,44,{r:.78,d:7},rock);
  /* pierres posées sur la berge */
  for(const[a,r,s,f,i]of[[2.75,2.5,.56,.8,1],[3.55,2.55,.72,.85,2],[4.25,2.6,.42,.8,3],[2.1,2.62,.4,.75,4],[5.05,2.62,.3,.8,5],[1.45,2.66,.26,.8,6],[3.12,2.72,.36,1,7]]){const x=Math.sin(a)*r,z=Math.cos(a)*r,y=1.42+lift(a);
    surf((u,v)=>{const A=(u-.5)*T,B=(1-v)*Math.PI,d=[Math.sin(B)*Math.sin(A),Math.cos(B),Math.sin(B)*Math.cos(A)],q=s*(1+.32*(n2(d[0]*1.7+i*7,d[2]*1.7+d[1]*1.3+i*3)-.5)*2+.1*(n2(d[0]*5+i,d[2]*5+d[1]*4)-.5)*2);return[x+d[0]*q,y+d[1]*q*f,z+d[2]*q]},22,14,{r:.8,d:5},rock)}
  /* eau sombre : des cercles partent sous la baguette, la lumière s'y pose */
  k.patch((u,v)=>{const a=u*T,r=(RI+.2)*v,h=.05*Math.exp(-r*.9)*Math.cos(r*9),s=-.45*Math.exp(-r*.9)*Math.sin(r*9);return[Math.cos(a)*r,WY+h,-Math.sin(a)*r,...nrm([-Math.cos(a)*s,1,Math.sin(a)*s])]},56,36,{r:.07,d:5,lod:1,col:(u,v)=>{const r=(RI+.2)*v,g=Math.exp(-((r/.95)**2))*(.6+.4*Math.cos(r*9));return lerp(H(0x0b2230),glow,cl(g*.55))},e:(u,v)=>{const r=(RI+.2)*v;return .02+.5*Math.exp(-((r/.75)**2))*(.75+.25*Math.cos(r*9))}});

  /* ---------- le terminal ---------- */
  k.at(0,.02,RR+.34,()=>{k.at(0,.74,0,()=>{k.box(5.1,1.46,.34,.1,{c:H(0x202326),r:.42,d:5});k.box(4.74,1.14,.36,.02,{c:H(0x060a09),r:.2,d:4});
      k.label(0,0,.19,4.62,1.06,k.decal(610,140,(x,w,h)=>{x.textBaseline='middle';x.font='600 37px '+k.MONO;x.fillStyle='#58b98a';x.fillText('saad@desk:~$ cast',14,40);x.fillStyle='#7dffb4';x.font='700 40px '+k.MONO;x.translate(14,102);x.scale(538/x.measureText('wingardium leviosarrrrr').width,1);x.fillText('wingardium leviosarrrrr',0,0)}),{c:H(0x060a09),r:.2,e:mg?1.5:1.1,d:2});
      k.at(2.0,-.245,.2,()=>k.quad(.17,.33,{c:[.2,1,.5],r:.5,e:-4,d:0}));
      for(const s of[-1,1])k.at(s*2.45,.62,.17,()=>k.cyl(.045,.03,{c:H(0xc99a4a),r:.3,m:1,n:10,d:0}),Math.PI/2)});
    k.at(0,.16,-.35,()=>k.box(3.6,.3,.6,.06,{c:H(0x17191b),r:.6,d:3}))},-.24);

  /* ---------- la magie : lumière pure, ajoutée à l'image et animée par le moteur ---------- */
  if(!mg)return;
  const y0=FL-1.1,y1=FL+9.9,path=(t,s)=>{const a=-1.9+t*T*1.72+s*.16,r=(1.5+.45*Math.sin(t*7+1))*Math.pow(Math.sin(Math.PI*cl(.06+t*.9)),.42)*(1+.1*s*Math.sin(t*9+s));return[Math.sin(a)*r,mix(y0,y1,t)+.55*Math.sin(t*8+2)+.14*s*Math.sin(t*6+s*2),Math.cos(a)*r]};
  /* chaque filet : décalage, largeur, force, torsion */
  [[0,1,.62,0],[.8,.8,.42,2],[-.9,.9,.4,4],[2,.7,.26,1.3],[.3,.45,.7,1],[-.4,.4,.5,3],[1.5,.5,.3,5]].forEach(([s,w,p,q],i)=>k.patch((u,v)=>{const c=path(v,s),z=(u-.5)*w*(.35+Math.sin(Math.PI*v)),b=v*9+q,a=-1.9+v*T*1.72;return[c[0]+Math.sin(a)*Math.cos(b)*z*.8,c[1]+z*(.55+.45*Math.sin(b)),c[2]+Math.cos(a)*Math.cos(b)*z*.8,u,v,i]},6,150,{fl:2,d:0,
    col:(u,v)=>{const e=Math.pow(Math.sin(Math.PI*v),.8)*p,h=Math.exp(-(((v-.52)/.13)**2));return[.05*e*(1+h),.5*e*(1+h),.15*e*(1+h)]},e:1}));
  /* bits : [x,y,z,taille,force,place sur la spirale] ; les deux premiers sont des éclats */
  const sp=[[.42,FL+(1057-604)*SC,.5,.5,1.1,.02],[-.35,FL+12.62,.05,.45,.25,.02]],NB=42;
  for(let i=0;i<NB*2;i++){const t=(Math.floor(i/2)+.5+(i%2)/2)/NB,c=path(t,i%2?2.6:-.6);sp.push([...c,.135+.025*hs(i,8),i%2?.6:.95,.05+.9*t])}
  for(let i=0;i<44;i++){const t=hs(i,1),a=hs(i,2)*T,r=1+2*Math.pow(hs(i,3),1.3)*(1-.5*t);sp.push([Math.sin(a)*r,FL-.6+t*12,Math.cos(a)*r,.09+.06*hs(i,4),.8,.02])}
  const n=sp.length;k.patch((u,v)=>{const q=Math.min(n*4-1,Math.round(u*(n*4-1))),s=sp[q>>2],c=q&3;return[s[0],s[1],s[2],c<2?-1:1,c===1||c===2?v*2-1:0,s[3]]},n*4-1,1,{fl:3,d:0,col:u=>{const s=sp[Math.round(u*(n*4-1))>>2][4];return[.05*s,s,.25*s]},e:u=>{const i=Math.round(u*(n*4-1))>>2;return i+1+sp[i][5]}});
}
