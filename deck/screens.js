/* Ce que montrent les écrans quand on ne les lit pas de près. Tout vient du contenu de la page. */
const D='"Chakra Petch",sans-serif',M='"JetBrains Mono",monospace';
const t_=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const all=(q,r=document)=>[...r.querySelectorAll(q)];
/* forme animée d'un projet, reprise de la page */
const clouds={};
export function shape(x,id,cx,cy,R,t,n=620,px=2){
  const C=window.CyShapes;if(!C||!C.at[id])return;let c=clouds[id];
  if(!c){c=clouds[id]=[];const j=C.thick[id]||.02;for(let i=0;i<700;i++){const a=Math.random()*6.283,b=Math.random()*6.283;c.push([Math.random(),Math.cos(a)*Math.cos(b)*j,Math.sin(a)*Math.cos(b)*j,Math.sin(b)*j])}}
  const yaw=Math.sin(t*.5+id.charCodeAt(1))*.75,cy_=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(.2),sp=Math.sin(.2),tint=C.tint[id];
  for(let i=0;i<n;i++){const d=c[i],g=C.at[id](d[0],i,t),a=g[0]+d[1],b=g[1]+d[2],e=g[2]+d[3],X=a*cy_-e*sy,Z=a*sy+e*cy_,Y=b*cp-Z*sp,z=b*sp+Z*cp,m=1/(1-z*.22);
    x.globalAlpha=Math.max(.35,Math.min(1,.78+z*.35));x.fillStyle=tint[i%4===0?1:0];x.fillRect(cx+X*R*m,cy+Y*R*m,px*m,px*m)}
  x.globalAlpha=1}
function clear(x,w,h,c){x.globalAlpha=1;x.fillStyle=c;x.fillRect(0,0,w,h);x.textBaseline='alphabetic';x.textAlign='left'}
function wrap(x,s,w){const o=[];let l='';for(const k of s.split(' ')){if(x.measureText(l+' '+k).width>w&&l){o.push(l);l=k}else l=l?l+' '+k:k}o.push(l);return o}
const fit=(x,s,w)=>{if(x.measureText(s).width<=w)return s;while(s.length>3&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'};
export const painters={
  main:{w:1024,h:674,every:.07,lines:.6,gain:1.75,draw(x,w,h,t,{T,P,hov}){
    clear(x,w,h,'#03100b');const cs=all('#projects .pcard'),i=P.sel<cs.length?P.sel:Math.floor(t/7)%cs.length,c=cs[i];
    x.fillStyle='#0a3524';x.fillRect(0,0,w,58);x.fillStyle='#eafff2';x.font='700 34px '+D;x.fillText(T('PROJETS','PROJECTS'),28,41);x.font='600 20px '+M;x.fillStyle='#5dd39a';x.textAlign='right';x.fillText(hov?T('▸ OUVRIR','▸ OPEN'):cs.length+T(' dossiers',' files'),w-28,38);x.textAlign='left';
    cs.forEach((e,j)=>{const y=84+j*62,on=j===i;if(on){x.fillStyle='#00d873';x.fillRect(20,y,430,52)}x.fillStyle=on?'#02160b':'#2f8f63';x.font='600 19px '+M;x.fillText('0'+(j+1),36,y+33);x.fillStyle=on?'#02160b':'#c9f0dc';x.font='600 23px '+D;x.fillText(fit(x,t_(e.querySelector('h3')).replace(/ [—–-] .*/,''),350),78,y+34)});
    x.strokeStyle='#0e4a31';x.lineWidth=2;x.beginPath();x.moveTo(476,76);x.lineTo(476,h-20);x.stroke();
    shape(x,c.id,744,270,168,t,620,3);
    x.fillStyle='#fff';x.font='700 31px '+D;const L=wrap(x,t_(c.querySelector('h3')),500).slice(0,2);L.forEach((l,k)=>x.fillText(l,504,508+k*36));
    x.fillStyle='#4fe0ff';x.font='500 18px '+M;x.fillText(fit(x,t_(c.querySelector('.psub')),500),504,512+L.length*36);
    x.font='600 17px '+M;let X=504;for(const k of all('.chip',c)){const s=t_(k),W=x.measureText(s).width+22;if(X+W>w-20)break;x.strokeStyle='#1c7a50';x.strokeRect(X,h-58,W,32);x.fillStyle='#b8f5d4';x.fillText(s,X+11,h-36);X+=W+10}}},
  left:{w:512,h:677,every:.16,lines:.6,gain:1.7,draw(x,w,h,t,{T,hov}){
    clear(x,w,h,'#120900');x.fillStyle='#3a1f00';x.fillRect(0,0,w,54);x.fillStyle='#fff2dc';x.font='700 32px '+D;x.fillText(T('COMPÉTENCES','SKILLS'),22,39);
    const cs=all('#skills .skill-card'),n=Math.floor(t/2.6)%cs.length;let y=74;
    cs.forEach((c,j)=>{const on=j===n,ch=all('.chip',c).map(t_);x.fillStyle=on?'#ffb300':'#b87514';x.font='700 24px '+D;x.fillText(fit(x,t_(c.querySelector('h3 span[data-fr]')||c.querySelector('h3')),390),22,y+22);x.textAlign='right';x.font='600 20px '+M;x.fillText(String(ch.length).padStart(2,'0'),w-22,y+22);x.textAlign='left';
      x.font='500 17px '+M;let X=22,Y=y+34,r=0;for(const s of ch){const W=x.measureText(s).width+18;if(X+W>w-18){X=22;Y+=33;if(++r>1)break}x.fillStyle=on?'#4a2a00':'#241300';x.fillRect(X,Y,W,27);x.fillStyle=on?'#ffe2b0':'#c98f3c';x.fillText(s,X+9,Y+19);X+=W+7}y+=119})}},
  right:{w:840,h:544,every:.25,lines:.6,gain:1.7,draw(x,w,h,t,{T}){
    clear(x,w,h,'#010c14');x.fillStyle='#06304a';x.fillRect(0,0,w,54);x.fillStyle='#eafaff';x.font='700 32px '+D;x.fillText(T('PARCOURS','BACKGROUND'),24,39);
    const it=[...all('#experience .tl-item'),...all('#education .tl-item')].slice(0,4);x.strokeStyle='#1686b4';x.lineWidth=3;x.beginPath();x.moveTo(42,84);x.lineTo(42,h-24);x.stroke();
    const k=(t*.35%1)*(h-108);x.fillStyle='#8fe9ff';x.fillRect(39,84+k,6,18);
    it.forEach((e,i)=>{const y=100+i*108;x.fillStyle='#010c14';x.beginPath();x.arc(42,y-7,11,0,7);x.fill();x.strokeStyle='#39cbff';x.stroke();x.fillStyle='#5ccff5';x.font='600 19px '+M;x.fillText(fit(x,t_(e.querySelector('.date')),700),78,y);x.fillStyle='#fff';x.font='600 26px '+D;x.fillText(fit(x,t_(e.querySelector('h3')),w-110),78,y+32);x.fillStyle='#8fb8c8';x.font='500 18px '+M;x.fillText(fit(x,t_(e.querySelector('.org')),w-110),78,y+59)})}},
  term:{w:1024,h:248,every:.12,lines:.35,gain:1.9,draw(x,w,h,t){
    clear(x,w,h,'#010a05');x.font='500 21px '+M;const out=document.getElementById('ltOut'),L=out?out.textContent&&all('.line',out).flatMap(l=>l.textContent.split('\n')).slice(-6):[];
    (L||[]).forEach((l,i)=>{x.fillStyle=l.startsWith('visitor')?'#7dffb0':'#38c878';x.fillText(l.slice(0,78),20,36+i*29)});
    const v=(document.getElementById('ltInput')||{}).value||'';x.fillStyle='#8dffbb';x.fillText('visitor@yasser-ch:~$ '+v,20,h-20);if(t%1<.55)x.fillRect(20+x.measureText('visitor@yasser-ch:~$ '+v).width+4,h-38,12,23)}},
  contact:{w:512,h:316,every:.5,lines:.35,gain:1.6,draw(x,w,h,t,{T}){
    clear(x,w,h,'#140500');x.fillStyle='#ff7a22';x.fillRect(0,0,w,50);x.fillStyle='#1a0600';x.font='700 30px '+D;x.fillText('CONTACT',20,36);
    x.fillStyle='#ffd9bd';x.font='700 40px '+D;x.fillText(T('STAGE PFE','INTERNSHIP'),20,112);x.fillStyle='#ff9a50';x.fillText(T('FÉVRIER 2027','FEBRUARY 2027'),20,158);
    x.font='500 22px '+M;x.fillStyle='#e8a477';x.fillText(T('Partout au Maroc','Anywhere in Morocco'),20,204);if(t%2<1.4){x.fillStyle='#ffd9bd';x.fillText(T('▸ écrire à Yasser','▸ write to Yasser'),20,268)}}},
  temp:{w:256,h:77,every:1,gain:1.6,draw(x,w,h,t,{fan}){clear(x,w,h,'#021006');x.fillStyle='#4dff8c';x.font='400 58px VT323';x.fillText((fan?38+Math.round(Math.sin(t*.1)*1.4):61)+'°C',12,56);x.font='400 34px VT323';x.fillText(fan?'FAN ON':'FAN --',144,50)}},
  clock:{w:384,h:145,every:.5,gain:2,draw(x,w,h,t){clear(x,w,h,'#0c0101');const d=new Date(),s=[d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0'));
    const seg=[0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b,0x25,0x7f,0x6f],dig=(n,X,Y,W,H,b)=>{const S=[[0,0,1,0],[0,0,0,1],[1,0,1,1],[0,1,1,1],[0,1,0,2],[1,1,1,2],[0,2,1,2]];S.forEach((q,i)=>{x.strokeStyle=seg[n]>>i&1?'#ff3322':'#2a0605';x.lineWidth=b;x.lineCap='round';const g=b*.75,v=q[0]===q[2];x.beginPath();x.moveTo(X+q[0]*W+(v?0:g),Y+q[1]*H/2+(v?g:0));x.lineTo(X+q[2]*W-(v?0:g),Y+q[3]*H/2-(v?g:0));x.stroke()})};
    [...s[0]+s[1]].forEach((c,i)=>dig(+c,22+i*66+(i>1?26:0),28,40,88,10));x.fillStyle=t%1<.5?'#ff3322':'#400';x.fillRect(153,50,11,11);x.fillRect(153,86,11,11);[...s[2]].forEach((c,i)=>dig(+c,316+i*32,76,18,42,5));x.fillStyle='#ff5a44';x.font='600 15px '+M;x.fillText('LOCAL',308,42)}},
  matrix:{w:160,h:160,every:.12,gain:2,draw(x,w,h,t){clear(x,w,h,'#050302');const n=16,c=10;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const lv=5+4*Math.sin(i*.55+t*1.7)+3*Math.sin(i*.23-t*1.1)+2,on=n-1-j<lv;x.fillStyle=on?(j<4?'#ff4a1c':j<8?'#ffab1f':'#ff7a18'):'#1d0f07';x.beginPath();x.arc(i*c+5,j*c+5,3.7,0,7);x.fill()}}}
};
