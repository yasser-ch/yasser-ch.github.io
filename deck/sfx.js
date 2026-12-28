/* Bruitages fabriqués en direct, sans aucun fichier : le changement d'édition (swap), et les scènes des objets (tick) : un coup, les lanternes qui toussent, le totem qui monte, l'éclat, les pixels qui retombent.
   Les instants viennent de show.js (cues), donc le son et l'image ne peuvent pas se décaler. */
import * as mus from './song.js';
const wanted=()=>!mus.wanted||mus.wanted();
const rnd=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const PENTA=[0,2,4,7,9],note=i=>220*Math.pow(2,(PENTA[i%5]+12*Math.floor(i/5))/12);/* la majeur, cinq notes */

/* bruits et écho de la pièce, calculés une seule fois : les refaire figerait l'image. grit : du bruit en gros grains, comme les vieilles consoles */
const STOCK=new WeakMap();
function stock(ac){let o=STOCK.get(ac);if(o)return o;const sr=ac.sampleRate,noise=hold=>{const b=ac.createBuffer(1,sr*2|0,sr),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%hold===0)v=Math.random()*2-1;d[i]=v}return b};
  const n=sr*2.2|0,room=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=room.getChannelData(c);let y=0;for(let i=0;i<n;i++){const k=i/n;y+=(Math.random()*2-1-y)*(.6-.45*k);d[i]=y*Math.pow(1-k,3)}}
  o={fine:noise(1),grit:noise(9),room};STOCK.set(ac,o);return o}

/* les outils ; z : instant du début de la scène sur l'horloge du son, ce qui est déjà passé est sauté */
function kit(ac,out,z){
  const{fine,grit,room}=stock(ac),verb=ac.createConvolver(),wet=ac.createGain();verb.buffer=room;wet.gain.value=.5;verb.connect(wet);wet.connect(out);
  const chain=(src,t,dur,v,{att=.004,pan=0,rev=.25,f,f2,type='lowpass',Q=.7,hold=0,wob}={})=>{
    const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);if(hold)g.gain.setValueAtTime(v,t+hold);g.gain.exponentialRampToValueAtTime(.0004,t+dur);let n=src;
    if(f){const l=ac.createBiquadFilter();l.type=type;l.Q.value=Q;l.frequency.setValueAtTime(f,t);if(f2)l.frequency.exponentialRampToValueAtTime(f2,t+dur);if(wob){/* filtre qui ondule : fréquence, profondeur */const w=ac.createOscillator(),d=ac.createGain();w.frequency.setValueAtTime(wob[0],t);w.frequency.exponentialRampToValueAtTime(wob[0]*.45,t+dur);d.gain.value=wob[1];w.connect(d);d.connect(l.frequency);w.start(t);w.stop(t+dur+.05)}n.connect(l);n=l}
    n.connect(g);n=g;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;n.connect(p);n=p}
    n.connect(out);if(rev){const r=ac.createGain();r.gain.value=rev;n.connect(r);r.connect(verb)}src.start(t);src.stop(t+dur+.05)};
  const ok=T=>z+T>=ac.currentTime-.03,at=T=>Math.max(ac.currentTime,z+T);
  const tone=(T,a,b,dur,v,type='sine',o)=>{if(!ok(T))return;const s=ac.createOscillator(),t=at(T);s.type=type;s.frequency.setValueAtTime(a,t);if(b!==a)s.frequency.exponentialRampToValueAtTime(b,t+dur);if(o&&o.fm){/* timbre métallique : rapport, force */const m=ac.createOscillator(),d=ac.createGain();m.frequency.value=a*o.fm[0];d.gain.setValueAtTime(a*o.fm[1],t);d.gain.exponentialRampToValueAtTime(a*.05,t+dur);m.connect(d);d.connect(s.frequency);m.start(t);m.stop(t+dur+.05)}chain(s,t,dur,v,o)},
    hiss=(T,dur,v,o={})=>{if(!ok(T))return;const s=ac.createBufferSource();s.buffer=o.grit?grit:fine;s.loop=true;chain(s,at(T),dur,v,o)},
    clank=(T,v,pan=0)=>[611,977,1483,2210].forEach((f,i)=>tone(T,f,f*.995,.34-.05*i,v/(1+i*.6),'triangle',{pan,rev:.5}));

  return{tone,hiss,clank}}

/* changement d'édition, première moitié : le courant tombe, la machine s'essouffle, puis le noir respire jusqu'au retour de la lumière */
export function dim(ac,out,z,ghost){
  const{tone,hiss}=kit(ac,out,z);
  tone(0,130,44,.3,.6,'sine',{att:.002,rev:.25});hiss(0,.05,.34,{att:.001,f:1700,f2:700,type:'bandpass',rev:.3});tone(0,820,790,.04,.1,'triangle',{att:.001,rev:.4});
  for(const[a,b,v,p]of[[236,34,.17,-.35],[238.5,33,.17,.35],[472,58,.08,0]])tone(.03,a,b,1.6,v,'sawtooth',{att:.03,hold:.75,f:1900,f2:130,pan:p,rev:.35});
  hiss(.03,1.5,.17,{att:.05,hold:.45,f:2300,f2:150,type:'bandpass',Q:.9,rev:.4});
  [.1,.19,.31,.4,.56,.75].forEach((d,i)=>{hiss(d,.03,.13-.014*i,{att:.001,f:3200-260*i,type:'bandpass',Q:2,pan:i%2?.5:-.5,rev:.5});tone(d,1500-120*i,1100-110*i,.04,.03,'triangle',{att:.001,pan:i%2?.5:-.5,rev:.5})});
  /* le noir : tenu long, coupé en douceur par la seconde moitié */
  for(const[f,v,p]of ghost?[[55,.13,0],[82.6,.05,-.4],[116.8,.035,.4]]:[[55,.12,0],[82.4,.05,0]])tone(1,f,f*1.012,14,v,'triangle',{att:1.1,hold:8,f:340,pan:p,rev:.3});
  if(ghost)[[.95,-.5],[1.35,.5]].forEach(([d,p])=>hiss(d,3.4,.08,{att:.8,hold:1.4,f:480,f2:1150,type:'bandpass',Q:3,pan:p,rev:.7}))}

/* seconde moitié : z est l'instant où le courant revient. up : écrans allumés un à un ; lampe : la lampe, en dernier */
const UP=[.85,1,1.22,1.34,1.6,2.05,2.35,2.6],LAMP=2.2;
export function rise(ac,out,z,ghost){
  const{tone,hiss}=kit(ac,out,z),click=(T,v,p)=>{hiss(T,.03,.24*v,{att:.001,f:2500,type:'bandpass',Q:1.6,pan:p,rev:.3});tone(T,180,95,.07,.3*v,'sine',{att:.001,pan:p,rev:.2})};
  if(ghost){
    /* la fumée : les vannes lâchent, le jet part des deux côtés, puis il s'étale et s'éteint en même temps qu'elle */
    tone(0,74,33,1.3,.46,'sine',{att:.015,rev:.25});click(0,1,0);
    for(const p of[-1,1]){hiss(.02+.03*p,1.5,.42,{att:.035,hold:.3,f:6400,f2:1500,type:'bandpass',Q:.5,pan:.35*p,rev:.35});hiss(.12,5.2,.27,{att:.45,hold:1.2,f:2600,f2:480,type:'bandpass',Q:.6,pan:.75*p,rev:.55});hiss(.9+.35*p,8.6,.14,{att:1.6,hold:3.4,f:950,f2:230,type:'bandpass',Q:.8,pan:.55*p,rev:.7})}
    hiss(.05,3.2,.26,{att:.12,hold:.5,f:420,f2:110,rev:.3});
    /* le tube au néon bégaie, accroche, puis bourdonne */
    [[.05,.05],[.14,.03],[.21,.07],[.33,.03]].forEach(([d,l])=>{tone(d,100,100,l,.2,'sawtooth',{att:.001,hold:l*.7,f:2600,type:'bandpass',Q:.8,rev:.25});hiss(d,l,.16,{grit:1,att:.001,f:4200,type:'bandpass',Q:1.2,rev:.25})});
    for(const p of[-1,1])tone(.42,100+p*.4,100+p*.4,3.4,.1,'sawtooth',{att:.01,hold:.5,f:2300,f2:700,type:'bandpass',Q:1.1,pan:.4*p,rev:.25});
    /* une basse sale qui gronde, filtre qui ondule de moins en moins vite */
    for(const[f,v,p]of[[41.2,.115,-.3],[41.75,.115,.3],[82.9,.075,0]])tone(.4,f,f*.985,4.6,v,'sawtooth',{att:.35,hold:1.9,f:520,f2:150,Q:6,wob:[7.5,330],pan:p,rev:.2});
  }else{
    /* retour à l'édition d'origine : la machine reprend son souffle, un accord franc et chaud */
    click(0,1,0);for(const[a,b,v,p]of[[38,176,.19,-.3],[38.4,177.5,.19,.3]])tone(.02,a,b,1.7,v,'sawtooth',{att:1.1,f:160,f2:1100,pan:p,rev:.3});
    hiss(.02,2.1,.17,{att:1.2,f:260,f2:1900,type:'bandpass',Q:.9,rev:.35});
    for(const p of[-1,1])tone(1.2,55+p*.3,55+p*.3,3,.15,'sawtooth',{att:.4,hold:.9,f:420,f2:140,Q:3,pan:.3*p,rev:.2});
  }
  /* les écrans, chacun à sa place, puis la lampe */
  UP.forEach((T,i)=>{const p=[0,-.3,0,-.3,.05,-.7,.7,.3][i],n=ghost?4+i%3:2;
    /* une rafale de données : des bips au hasard, sans mélodie, et un claquement électrique */
    hiss(T,.07,.17,{grit:1,att:.001,f:2900,f2:1200,type:'bandpass',Q:1.4,pan:p,rev:.25});
    for(let k=0;k<n;k++){const a=260*Math.pow(11,rnd(i*9+k)),b=a*(.45+1.3*rnd(i*9+k+40));tone(T+.03+k*(.022+.02*rnd(i+k+70)),a,b,.03,ghost?.095:.06,'square',{att:.001,hold:.018,f:4600,pan:p*(k%2?-1:1),rev:.18})}
    if(ghost&&i%3===1)tone(T+.02,2700,75,.16,.07,'sawtooth',{att:.001,f:5200,f2:300,pan:p,rev:.35})});
  /* tout est en ligne : un servo monte et s'éteint */
  tone(LAMP+.3,62,205,.5,ghost?.09:.058,'sawtooth',{att:.3,hold:.42,f:700,f2:1900,type:'bandpass',Q:3,pan:.2,rev:.25});
  click(LAMP,.8,.25);[0,.09].forEach((d,i)=>hiss(LAMP+.05+d,.03,.06,{grit:1,att:.001,f:2600,type:'bandpass',Q:2,pan:.25}))}

/* écrit toute la scène d'avance */
export function compose(ac,out,z,q){
  const{tone,hiss,clank}=kit(ac,out,z);
  /* Conquest of Aldemere : le dé roule, ralentit, se pose ; un accord, une fanfare pour un 20, un soupir pour un 1 */
  if(q.play==='die'){
    const L=q.land,N=21,tk=(T,v,p,i)=>{const f=900+700*rnd(i+3);hiss(T,.04,.34*v,{att:.001,f:f*2.4,f2:f,type:'bandpass',Q:1.3,pan:p,rev:.25});tone(T,f,f*.93,.05,.13*v,'triangle',{att:.001,pan:p,rev:.3});tone(T,230+90*rnd(i),150,.05,.22*v,'sine',{att:.001,pan:p,rev:.1})};
    hiss(.02,L*.9,.13,{att:.3,f:1500,f2:280,type:'bandpass',Q:1,rev:.35});for(let i=0;i<N;i++){const k=i/N;tk(.1+(L-.3)*(1-Math.pow(1-k,.62)),.55+.4*rnd(i+20),Math.sin(i*2.1)*.45,i)}
    tone(L,150,52,.4,.7,'sine',{att:.002,rev:.15});tk(L,1.5,0,40);tk(L+.13,.7,.1,41);tk(L+.22,.35,-.1,42);
    if(q.n===20){hiss(L+.05,1.6,.16,{att:.03,f:6000,f2:500,rev:.7});[0,3,5,7,8,10].forEach((n,i)=>{const f=note(n),p=(i-2.5)*.24;for(const d of[.9965,1.0035])tone(L+.08,f*d,f*d,3-.15*i,.044-.0036*i,'sawtooth',{att:.06,hold:.9,f:700+180*i,f2:300+60*i,rev:.7,pan:d<1?p:-p})});for(let i=0;i<20;i++)tone(L+.15+2.4*Math.pow(rnd(i),1.3),note(15+(rnd(i+50)*10|0)),note(15+(rnd(i+50)*10|0)),.3,.05,'sine',{rev:.8,pan:rnd(i+80)*1.6-.8})}
    else if(q.n===1){tone(L+.15,110,41,1.6,.32,'sawtooth',{att:.03,f:420,f2:90,rev:.4});tone(L+.15,116.5,43,1.6,.16,'triangle',{att:.03,rev:.5})}
    else[5,7+(q.n>10?1:0)].forEach((n,i)=>tone(L+.1+i*.11,note(n),note(n),1.4,.07,'triangle',{rev:.7,pan:i?.2:-.2}));return}
  /* From zero to Hero : le pion saute de pavé en pavé, chaque bond une note plus haut ; le miroir s'éveille, la reine paraît */
  if(q.play==='pawn'){
    const tap=(T,v,n,pan)=>{tone(T,215,118,.11,.5*v,'sine',{att:.002,rev:.12,pan});tone(T,1240,1190,.05,.13*v,'triangle',{att:.001,rev:.3,pan});tone(T,2310,2270,.035,.05*v,'triangle',{att:.001,rev:.3,pan});hiss(T,.045,.3*v,{att:.001,f:2100,f2:900,type:'bandpass',Q:1.1,pan,rev:.2});
      const f=note(n);tone(T+.012,f,f,1.1,.075*v,'sine',{rev:.7,pan});tone(T+.012,f*2,f*2,.5,.022*v,'triangle',{rev:.7,pan})};
    q.hops.forEach((h,i)=>{const p=.3-.1*i;hiss(h+.03,q.hop*.85,.05,{att:q.hop*.4,f:700,f2:1500,type:'bandpass',Q:1.4,pan:p});tap(h+q.hop,1.25+.09*i,5+i,p)});
    /* la brume se lève : un souffle qui s'ouvre, des notes de verre de plus en plus serrées */
    const P=q.peak,W=P-q.wake;hiss(q.wake,W+.5,.17,{att:W*.92,f:320,f2:3400,type:'bandpass',Q:1.1,rev:.5});tone(q.wake,55,82.4,W+.4,.16,'sine',{att:W*.9,rev:.2});
    for(let i=0;i<11;i++){const k=i/11,f=note(8+i);tone(q.wake+W*(1-Math.pow(1-k,1.6)),f,f,.45,.022+.035*k,'sine',{rev:.8,pan:Math.sin(i*1.7)*.6})}
    /* le sacre : un souffle grave, un accord large et chaud, comme un choeur au loin */
    tone(P,98,41,1.5,.5,'sine',{att:.012,rev:.2});hiss(P,1.4,.13,{att:.02,f:5200,f2:420,rev:.7});
    [0,3,5,7,8,10].forEach((n,i)=>{const f=note(n),pn=(i-2.5)*.24;for(const d of[.9965,1.0035])tone(P-.05,f*d,f*d,4.6-.25*i,.07-.006*i,'sawtooth',{att:.42,hold:1.3,f:430+130*i,f2:260+60*i,rev:.8,pan:d<1?pn:-pn})});
    [10,12,13,15].forEach((n,i)=>{const f=note(n);tone(P+.06+i*.11,f,f,2.4,.095-.01*i,'sine',{rev:.9,pan:(i-1.5)*.3});tone(P+.06+i*.11,f*2.76,f*2.76,.5,.014,'sine',{rev:.8})});
    /* les étincelles sortent du miroir et retombent */
    for(let i=0;i<26;i++){const d=.25+3.4*Math.pow(rnd(i),1.3),f=note(15+(rnd(i+50)*10|0));tone(P+d,f,f,.22+.2*rnd(i+9),.055*(1-d/4.4),'sine',{rev:.8,pan:rnd(i+80)*1.6-.8})}
    /* le reflet se défait, le pion repart d'où il vient, à pas feutrés */
    hiss(q.fall,1.7,.09,{att:.5,f:2600,f2:300,type:'bandpass',Q:1,rev:.6});[13,12,10,8,7].forEach((n,i)=>{const f=note(n);tone(q.fall+.12+i*.2,f,f,.9,.038-.004*i,'sine',{rev:.9,pan:.4-.2*i})});
    q.back.forEach((h,i)=>tap(h+q.step,.65-.06*i,7-i,0+.1*i));return}
  /* le coup */
  tone(q.hit,170,46,.24,.75,'sine',{rev:.1});tone(q.hit,260,84,.13,.16,'square',{f:1500});hiss(q.hit,.12,.42,{grit:1,f:1900,f2:500,type:'bandpass'});clank(q.hit+.03,.06,-.15);
  /* les lanternes toussent, puis s'éteignent */
  [.16,.42,.74,1.02,1.34,1.6].forEach((d,i)=>hiss(q.hit+d,.15+.03*i,.55-.045*i,{grit:1,f:1700-190*i,f2:420,type:'bandpass',Q:1.2,pan:i%2?-.4:.4}));
  hiss(q.dark,.5,.42,{f:2400,f2:170,type:'bandpass',Q:1,att:.03,rev:.5});tone(q.dark,380,92,.55,.16,'triangle',{rev:.5});
  /* le noir : un grondement tenu ; l'armure grince en basculant */
  {const T=q.dark-.3,d=q.boom-T;[55,55.45,82.4].forEach((f,i)=>tone(T,f,f*1.02,d,i>1?.045:.065,'sawtooth',{att:d*.8,f:120,f2:420,rev:.3}))}
  [.9,1.55,2.1,2.5].forEach((d,i)=>{const T=q.hit+.7+d;tone(T,150-14*i,112-12*i,.17,.2,'sawtooth',{f:620,type:'bandpass',Q:5});clank(T+.05,.03,-.3)});
  /* le totem s'élève : des notes de plus en plus serrées, un souffle qui tourne */
  {const n=17,L=q.boom-q.leave;for(let i=0;i<n;i++){const k=i/n,T=q.leave+L*(1-Math.pow(1-k,1.75)),f=note(i+1),v=.07+.1*k;tone(T,f,f,.3,v,'triangle',{pan:Math.sin(i*1.3)*.5,rev:.6});tone(T,f*2,f*2,.09,v*.3,'square',{f:5200,pan:-Math.sin(i*1.3)*.5})}
    hiss(q.leave,L,.13,{f:500,f2:5200,type:'bandpass',Q:1.6,att:L*.93,rev:.4})}
  /* l'éclat */
  tone(q.boom,120,31,1.15,.85,'sine',{rev:.1});hiss(q.boom,.95,.5,{f:7500,f2:260,rev:.5});hiss(q.boom,.3,.28,{grit:1,f:3000,f2:600});
  [5,7,8,10,12,15].forEach((n,i)=>{const f=note(n),p=(i-2.5)*.22;tone(q.boom+i*.045,f,f,2.5-i*.12,.105,'triangle',{pan:p,rev:.7});tone(q.boom+i*.045,f*1.004,f*1.004,.5,.035,'square',{f:3600,pan:-p,rev:.5})});
  /* les flammes reviennent, il se redresse */
  for(const[d,p]of[[.08,.4],[.2,-.4]]){hiss(q.boom+d,.6,.16,{f:260,f2:1300,type:'bandpass',att:.09,pan:p,rev:.3})}
  clank(q.boom+.34,.07,-.2);clank(q.boom+.72,.035,.1);
  /* les pixels retombent */
  for(let i=0;i<34;i++){const d=.75+2.1*Math.pow(rnd(i),1.25),f=note(12+(rnd(i+50)*9|0));tone(q.boom+d,f,f*.8,.05+.03*rnd(i+9),.12*(1-d/3.8),'square',{pan:rnd(i+80)*1.6-.8,f:4200,rev:.35})}
  /* le totem revient en tournant, et retrouve la main */
  for(let i=0;i<5;i++)hiss(q.back+.05+i*.34,.34,.2-.022*i,{f:900,f2:1700-150*i,type:'bandpass',Q:1.5,att:.15,pan:.3});
  tone(q.home-.06,300,150,.08,.14,'triangle');[10,14].forEach((n,i)=>tone(q.home+i*.13,note(n),note(n),1.5,.075,'triangle',{rev:.8}));
}

export function sfx(){
  let ac=null,comp=null,run=null,dark=null;
  const quiet=v=>window.CySound&&CySound.duck&&CySound.duck(v);/* la musique du site baisse, puis revient */
  const cut=()=>{if(!run)return;const r=run;run=null;const t=ac.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,.09);setTimeout(()=>r.g.disconnect(),700);quiet(1)};
  const wake=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;ac=new A();comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination)}return true},
    bus=()=>{const g=ac.createGain(),v=window.CySound&&CySound.volume?CySound.volume():0;g.gain.value=.6*(v?Math.max(.3,Math.min(1.5,v/5)):1);g.connect(comp);return g},
    fade=(g,k)=>{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,k);setTimeout(()=>g.disconnect(),k*8000)};
  return{
    /* changement d'édition : on = false quand tout s'éteint, true quand le courant revient */
    swap(on,ghost){
      if(dark&&ac){fade(dark,.22);dark=null}
      if(document.hidden||!wanted()||!wake()){if(on)quiet(1);return}
      const g=bus();if(ac.state!=='running'){ac.resume();setTimeout(()=>{if(ac&&ac.state!=='running')g.disconnect()},400)}/* pas de geste, pas de son : rien ne doit sortir en retard */
      (on?rise:dim)(ac,g,ac.currentTime+.02,ghost);if(on)setTimeout(()=>{g.disconnect();if(!run&&!dark)quiet(1)},ghost?11500:6500);else{dark=g;quiet(.25)}},
    /* à chaque image : la scène en cours (ou rien) et l'instant où elle en est */
    tick(q,T){
      if(q&&q.loop&&T>0)T%=q.loop;/* une scène qui recommence */
      if(!q||document.hidden||!wanted())return cut();
      if(run){if(run.q!==q||T<run.T-.5)cut();else{run.T=T;if(!run.end&&T>q.home+2){run.end=true;quiet(1)}return}}
      if(T>q.home)return;
      if(!wake())return;
      if(ac.state!=='running'){ac.resume();return}/* le navigateur attend un geste : on n'écrit rien tant que l'horloge du son est arrêtée */
      const g=bus();run={q,T,g,end:false};quiet(.25);compose(ac,g,ac.currentTime-T,q)},
    state:()=>run?'on':'off',
    dispose(){cut();if(dark&&ac)fade(dark,.09);quiet(1);dark=null;const a=ac;ac=null;a&&setTimeout(()=>a.close(),800)}
  };
}
