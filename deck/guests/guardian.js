/* The Last Guardian, proposé par AIT OURAJLI Mohamed : porte-armure de Minecraft en Netherite, ornements d'or et de diamant,
   épée et Totem d'immortalité, debout sur un petit bout de terrain (herbe, pierre), entre deux lanternes des âmes. Tout est en cubes ; U = un pixel du jeu. */
const U=.3,hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const S=1;/* taille sur le bureau */
export function guardian(K){
  const k={...K,at:(x,y,z,...a)=>K.at(x*S,y*S,z*S,...a),box:(w,h,d,b,o)=>K.box(w*S,h*S,d*S,b*S,o),quad:(w,h,o)=>K.quad(w*S,h*S,o),label:(x,y,z,w,h,...a)=>K.label(x*S,y*S,z*S,w*S,h*S,...a)};
  const H=k.hex,PY=1.75,mark=K.mark||((n,f)=>f());
  /* textures en gros pixels, posées en voile sur la matière */
  const pixels=(w,h,s,seed,bev)=>k.decal(w*s,h*s,(x)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=hs(i+seed,j*1.7+seed);x.fillStyle=q<.5?`rgba(8,5,9,${(.5-q)*.75})`:`rgba(150,138,146,${(q-.5)*.36})`;x.fillRect(i*s,j*s,s,s)}
    if(bev){x.fillStyle='rgba(170,158,166,.3)';x.fillRect(0,0,w*s,s*.8);x.fillStyle='rgba(6,4,8,.5)';x.fillRect(0,h*s-s*.8,w*s,s*.8)}});
  /* textures de blocs, 16 x 16, en palettes de Minecraft */
  const tex=(seed,f)=>k.decal(96,96,(x)=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=f(i,j,hs(i+seed,j*1.7+seed),hs((i>>1)+seed*3,(j>>1)+seed));x.fillRect(i*6,j*6,6,6)}}),
    of=(q,...c)=>c[Math.min(c.length-1,q*c.length|0)],
    green=(q,w)=>of(q*.6+w*.4,'#50752f','#5d8639','#6a9542','#78a34d','#89b35c'),dirt=(q,w)=>q>.93?'#9a958c':of(q*.55+w*.45,'#573d29','#6b4c34','#7f5d42','#927053'),
    grey=(q,w)=>of(q*.35+w*.65,'#66666a','#747478','#808084','#8c8c90'),
    /* pierres rondes : la plus proche de neuf graines, joint sombre entre deux, arête claire en haut à gauche */
    SD=[[2,2],[7,1],[12,3],[4,6],[10,7],[15,8],[1,11],[7,12],[12,13]],near=(i,j)=>{let a=99,b=99,n=0;SD.forEach(([x,y],k)=>{const u=Math.abs(i-x),v=Math.abs(j-y),d=Math.hypot(Math.min(u,16-u),Math.min(v,16-v)*1.25);if(d<a){b=a;a=d;n=k}else if(d<b)b=d});return[n,b-a]},
    cob=(i,j,q)=>{const[n,e]=near(i,j);return e<1?of(q,'#48484c','#56565a'):near((i+15)%16,(j+15)%16)[1]<1?of(q,'#a2a2a6','#b0b0b4'):of(q*.4+hs(n,3)*.6,'#717175','#7e7e82','#8d8d91')};
  const n10=pixels(10,10,12,3,1),n5=pixels(5,6,12,17,1);
  const nether={c:H(0x655a62),r:.34,m:.6,solid:1,d:5},big={...nether,dec:n10},lim={...nether,dec:n5},
    gold={c:H(0xf2b632),r:.26,m:1,d:1.5,e:.1},dia={c:H(0x4fe3dc),r:.14,d:1.5,e:.3},lapis={c:H(0x1d49c8),r:.3,d:1.5,e:.1},wood={c:H(0x8a6236),r:.7,d:3},iron={c:H(0x2b303b),r:.42,m:.5,d:2};
  const B=(x,y,z,w,h,d,o,b=.025)=>k.at(x*U,y*U,z*U,()=>k.box(w*U,h*U,d*U,b,o));
  /* dessin en pixels mis en relief : une boîte par suite de même couleur, sans les faces cachées */
  const pix=(rows,s,th,pal,flat)=>{const nx=rows[0].length,ny=rows.length;rows.forEach((r,j)=>{for(let i=0;i<nx;){const c=r[i];if(!pal[c]){i++;continue}let e=i;while(e<nx&&r[e]===c)e++;
    const full=q=>{if(!q)return false;for(let a=i;a<e;a++)if(!pal[q[a]])return false;return true};
    k.at(((i+e)/2-nx/2)*s,(ny/2-j-.5)*s,flat?th/2:0,()=>k.box((e-i)*s,s,th,0,{...pal[c],no:(flat?'z-':'')+(full(rows[j-1])?'y+':'')+(full(rows[j+1])?'y-':'')+(pal[r[i-1]]?'x-':'')+(pal[r[e]]?'x+':'')}));i=e}})};
  const G={g:gold,d:dia,l:lapis},trim=(x,y,z,rows,ry=0,s=1)=>k.at(x*U,y*U,z*U,()=>pix(rows,U*s,.085,G,1),0,ry);

  /* ---------- un bout de terrain ---------- */
  const Q=2.35,top=[5,23,41].map(n=>tex(n,(i,j,q,w)=>green(q,w))),sideG=[7,29].map(n=>tex(n,(i,j,q,w)=>j<3+(hs(i+n,2)*3|0)?green(q*.8,w):dirt(q,w))),sto=tex(11,(i,j,q,w)=>grey(q,w)),cb=tex(13,(i,j,q)=>cob(i,j,q)),
    mos=tex(19,(i,j,q,w)=>w>.56?of(q,'#4d6b2c','#5f8238','#6f9644'):cob(i,j,q)),
    /* g herbe, s pierre, c pierres taillées, m moussues ; le chiffre suivant : hauteur */
    MAP=[['','s2','m1','g1',''],['c1','g1','g1','g1','m0'],['g1','g1','g1','g1','g1'],['g1','g1','g1','s1','c0'],['','c0','g1','g1','']],HT=[.8,PY,PY+1.15],
    tall=(i,j)=>{const c=MAP[j]&&MAP[j][i];return c?HT[+c[1]]:0};
  MAP.forEach((row,j)=>row.forEach((c,i)=>{if(!c)return;const h=HT[+c[1]],n=i*3+j,m={solid:1,d:4,r:.85,c:H(0x777777)},t={g:[sideG[n%2],top[n%3]],s:[sto,sto],c:[cb,cb],m:[mos,mos]}[c[0]];
    const no=(tall(i-1,j)>=h?'x-':'')+(tall(i+1,j)>=h?'x+':'')+(tall(i,j-1)>=h?'z-':'')+(tall(i,j+1)>=h?'z+':'');
    k.at((i-2)*Q,h/2,(j-2)*Q,()=>k.box(Q,h,Q,0,{...m,dec:t[0],no,top:{dec:t[1]}}))}));
  /* hautes herbes et coquelicot : deux dessins croisés */
  const leaf=c=>({c:H(c),r:.8,d:1}),PL={a:leaf(0x4f8a2c),b:leaf(0x6fae3e),r:leaf(0xd81f1f),R:leaf(0x8e0f14),k:leaf(0x1b1512)},
    plant=(x,z,rows,s,y=PY)=>{for(const a of[.78,-.78])k.at(x,y+rows.length*s/2,z,()=>pix(rows,s,.05,PL),0,a)},
    weed=['..b...b..','b.b..ab.b','ab.b.a.ab','.ab.bab.a','.aab.a.ab','..ab.aab.','..aabaa..'],low=['.b....b.','ab.b.ab.','.a.bba.b','.aabaab.'];
  plant(2.75,-3.5,weed,.2);plant(-4.5,.35,low,.2);plant(-2.1,4.1,weed,.17);plant(4.6,.3,low,.2);plant(-.4,4.9,low,.17);
  plant(1.75,4.5,['.rrr.','rrRrr','rRkRr','.rrr.','..a..','b.a..','.ba.b','..ab.','..a..'],.17);

  /* ---------- lanternes des âmes ---------- */
  const flame=k.decal(96,96,(x)=>{const R=['tttttttt','ttmmmmtt','tmmccmmt','tmcwwcmt','tmcwwcmt','tmccccmt','ttmccmtt','tttmmttt'],C={t:'#1c93a3',m:'#36c9d3',c:'#8ff6f5',w:'#f2ffff'};R.forEach((r,j)=>[...r].forEach((c,i)=>{x.fillStyle=C[c];x.fillRect(i*12,j*12,12,12)}))}),halos=[];
  const lantern=(x,y,z)=>{k.at(x,y,z,()=>{const q=.29,b=(X,Y,Z,w,h,d,o,v=.02)=>k.at(X*q,Y*q,Z*q,()=>k.box(w*q,h*q,d*q,v,o));
      b(0,.5,0,6.4,1,6.4,iron);b(0,6.6,0,6.4,1,6.4,iron);for(const s of[-1,1])for(const t of[-1,1])b(s*2.7,3.5,t*2.7,.9,5.4,.9,iron);
      b(0,3.55,0,4.9,5.2,4.9,{c:H(0x0a3a42),r:.4,solid:1,dec:flame,e:.85,d:2,no:'y+y-'},0);
      b(0,7.9,0,4.2,1.7,4.2,iron);b(0,9,0,2,.6,2,gold);for(const s of[-1,1])b(s*.75,10,0,.45,1.6,.45,iron,0);b(0,10.9,0,1.95,.45,.45,iron,0)});halos.push([x,y+1.05,z])};
  lantern(-2.45,HT[2],-4.65);lantern(3.2,PY,2.1);

  /* ---------- le porte-armure ---------- */
  k.at(0,PY,-.25,()=>{
    B(0,.5,0,12,1,12,{c:H(0x8f8f90),r:.6,solid:1,dec:n10,d:5});
    mark('guardian.body',()=>{/* tout ce qui bascule avec lui */
    for(const s of[-1,1]){const x=s*2.45;B(x,6,0,2,10,2,wood);
      B(x,1.95,.55,4.9,1.9,6.6,lim);B(x,4.3,-.1,4.7,3.2,5.1,lim);trim(x,5.35,2.46,['ggggg'],0,.93);trim(x,2.1,3.86,['g.d.g','.ggg.'],0,.85);trim(x+s*2.36,4.1,0,['.g.','ggg','.g.'],s*Math.PI/2,.9);
      B(x,9.5,0,4.3,6.8,4.5,lim);B(x,8.6,.35,3.5,2.6,4.7,lim);trim(x,8.6,2.72,['g.g','.d.','g.g'],0,.85);trim(x,11.6,2.26,['g..g','.gg.'],0,.95);trim(x+s*2.16,9.6,0,['g..g','.gg.','.gg.','g..g'],s*Math.PI/2,.95)}
    /* ceinture, buste */
    B(0,13.7,0,9.9,2.1,5.3,lim);trim(0,13.7,2.66,['gllgddgllg'],0,.95);trim(0,13.7,-2.66,['gllggggllg'],Math.PI,.95);
    B(0,16.3,0,8.3,3.6,4.7,big);trim(0,16.4,2.36,['..g..g..','...gg...','..g..g..'],0,.95);
    B(0,21,0,9.9,6.6,6,big);const chest=['gg......gg','.gg....gg.','g.gg..gg.g','gg.gddg.gg','.gg.dd.gg.','..gg..gg..','...gggg...'];
    trim(0,21,3.01,chest,0,.93);trim(0,21,-3.01,chest,Math.PI,.93);B(0,24.7,0,5.6,1,4.6,lim);
    /* tête : casque creux, regard bleu dans l'ombre */
    k.at(0,28.9*U,0,()=>{const hB=(x,y,z,w,h,d,o=big)=>B(x,y,z,w,h,d,o);
      hB(0,-.2,-.2,7.2,7,7.2,{c:H(0x050407),r:.9,d:2});
      hB(0,4,0,9.6,1.3,9.6);hB(0,-.3,-4.2,9.6,7.4,1.2);for(const s of[-1,1]){hB(s*4.2,-.3,0,1.2,7.4,7.4);hB(s*3.1,-2.2,4.2,3.4,3.6,1.2,lim);hB(s*4.35,.4,4.2,.9,1.7,1.2,lim);
        trim(s*3.1,-2.4,4.81,['ggg',s<0?'..g':'g..',s<0?'.gg':'gg.'],0,.95);trim(s*4.81,-.1,0,['g.....g','gg...gg','.ggdgg.','...g...'],s*Math.PI/2,1);
        k.at(s*1.75*U,.45*U,3.66*U,()=>k.quad(1.5*U,.62*U,{c:[.05,.5,.55],r:.5,e:-3,d:0}));halos.push([s*1.75*U,PY+29.35*U,4.4*U-.25,.55])}
      hB(0,2.35,4.2,9.6,2.2,1.2);hB(0,.7,4.3,1.5,2.2,1.2,lim);trim(0,2.5,4.81,['g...d...g','gg.ggg.gg','.ggg.ggg.'],0,1);
      /* crête */
      B(0,5,.2,1.5,.9,8.6,gold);B(0,5.3,3.6,1.9,1.6,1.6,gold);B(0,5.4,4.45,1,1,.3,dia,0);for(const s of[-1,1])for(const z of[3.6,-3.6])B(s*4.1,5.1,z,1.1,1.1,1.1,gold)},0,0,0);

    /* bras : bois, manches, épaulières */
    const arm=(s,a,out,item)=>k.at(s*7.35*U,23*U,0,()=>{B(0,-6,0,2,10.6,2,wood);B(0,-3.6,0,4.7,5.4,4.9,lim);B(0,.6,0,5.9,4.2,6.2,lim);B(s*.3,2.9,0,5.1,.9,5.2,lim);
        trim(0,.6,3.11,['g.g.g','.gdg.','ggggg'],0,1);trim(s*2.96,.6,0,['ggggg','g.l.g','ggggg'],s*Math.PI/2,1);trim(0,-5.6,2.46,['gggg'],0,1.05);trim(s*2.36,-4,0,['g..g','.gg.','gggg'],s*Math.PI/2,1);
        k.at(0,-11.4*U,0,()=>k.at(0,0,0,item,-a),0,0,-out)/* la main penche, l'objet reste droit */},a,0,out);
    /* épée de Netherite, main droite */
    const o={c:H(0x3c3339),r:.35,m:.5,d:1.5},SW={o,a:{c:H(0xd2c6cc),r:.2,m:.8,d:1.5},b:{c:H(0x9a8c93),r:.24,m:.8,d:1.5},c:{c:H(0x6b5f66),r:.28,m:.7,d:1.5},w:{c:H(0x7a4d22),r:.7,d:1.5},g:gold};
    arm(-1,-.95,-.3,()=>k.at(0,0,0,()=>k.at(4.35*U*.92,4.35*U*.92,1.5*U,()=>pix([
      '.............ooo','............oabo','...........oabco','..........oabco.','.........oabco..','........oabco...','.......oabco....','..oo..oabco.....','..oboaabco......','...obabco.......','...oobbo........','....gcobo.......','...wgoobbo......','..wwo...oo......','oowo............','ooo.............'],U*.92,U*.95,SW)),0,0,.86));
    /* totem d'immortalité, main gauche */
    const tt=(c,o={})=>({c:H(c),r:.34,m:.25,d:1.5,e:.06,...o}),TT={a:tt(0xa05a1e),b:tt(0xe6d282),c:tt(0x823c0a),d:tt(0xfafae6),e:tt(0xf0e6a0),f:tt(0xc8a05a),i:tt(0xbe823c),g:tt(0x3ce678,{e:.9,m:0}),h:tt(0x00b446,{e:.7,m:0})};
    arm(1,-.8,.34,()=>k.at(0,3*U,1.9*U,()=>mark('guardian.totem',()=>pix(['.....aaaaaa.....','....abbbbbba....','....cbddeebc....','....cffebffc....','....cdgffdgc....','....cghdeghc....','....cifebfic....','.aaaacibbicaaaa.','.abfcbfiificifc.','..ccaedebbfacc..','....abffffic....','....caaaaaac....','.....cfiiic.....','.....cfiifc.....','......cccc......'],U*.78,U*1.4,TT)),0,0,-.07));
    });
  });
  /* ---------- le trésor, à ses pieds ---------- */
  const ingot=(x,z,r,y=0)=>k.at(x,PY+y,z,()=>k.at(0,.15,0,()=>k.box(1,.3,.5,.05,{...gold,taper:.16,d:4})),0,r);
  ingot(-.75,2.75,.3);ingot(.45,2.95,-.3);ingot(-.12,2.85,.06,.3);k.at(-1.55,PY+.17,2.35,()=>k.box(.36,.36,.36,.04,dia),.6,.5,.3);

  /* halos des lanternes et du regard : lumière pure, ajoutée à l'image */
  if(!k.magic)return;
  const n=halos.length;k.patch((u,v)=>{const q=Math.min(n*4-1,Math.round(u*(n*4-1))),s=halos[q>>2],c=q&3;return[s[0]*S,s[1]*S,s[2]*S,c<2?-1:1,c===1||c===2?v*2-1:0,(s[3]||2.1)*S]},n*4-1,1,{fl:3,d:0,col:u=>{const s=halos[Math.round(u*(n*4-1))>>2],f=s[3]?.3:.2;return[.1*f,.8*f,.95*f]},e:()=>1.02});
}
