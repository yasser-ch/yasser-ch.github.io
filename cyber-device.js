/* YCH Zero : grand écran dessiné sur un canvas, menu à la croix directionnelle, petit écran 1 bit, dauphins. */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  var dv=$('dv'),cv=$('dvCv');
  if(!dv||!cv)return;
  var T=CyLang.T,S=window.CySound,x=cv.getContext('2d'),scr=$('dvScreen'),state=$('dvState');
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=264,H=198,TOP=17,SEA=183; /* taille logique de l'écran */
  /* phosphore : [clair, moyen, sombre, fond, petites étiquettes] */
  var PH=[['#ffc45c','#ff9d1c','#8a4a08','#1b0d02','#d18a22'],['#b6ff9a','#3dff6e','#12702e','#02140a','#2fc45b'],['#b5f4ff','#22d3ff','#0b5f7a','#021119','#1fa3cc']];
  var STYLES=[['ASCII','ASCII'],['TRAME','DITHER'],['PHOTO','PHOTO']];
  var ph=2,style=0,page=0,power='off',since=0,now=0,toast='',toastEnd=0,noise=0,granted=false;
  var P;
  var fx=function(n){S.play(n)};
  var ease=function(t){return t<0?0:t>1?1:t*t*(3-2*t)};

  /* ---------- portrait ---------- */
  var img=$('dvImg'),PW=152,PHT=158,CW=4,CH=5.64,cols=PW/CW|0,rows=PHT/CH|0,lum=null,soft=[],art=document.createElement('canvas'),artAt=-1;
  var RAMP=' .:-=+*csoxXO0#%@';
  function sample(w,h){
    var c=document.createElement('canvas');c.width=w;c.height=h;
    var k=c.getContext('2d',{willReadFrequently:true}),r=PW/PHT;
    k.imageSmoothingQuality='high';k.drawImage(img,240*(1-r)/2,0,240*r,240,0,0,w,h);
    var d=k.getImageData(0,0,w,h).data,o=new Float32Array(w*h);
    for(var i=0;i<o.length;i++)o[i]=d[i*4]/255;
    return o;
  }
  function prepare(){
    lum=sample(cols,rows).map(function(v){return v<.04?0:Math.max(.07,Math.min(1,Math.pow(Math.max(0,v-.12)*1.18,1.55)))});var fine=sample(PW,PHT);
    /* une image dessous par couleur, et une trame 1 bit (diffusion d'erreur) */
    soft=PH.map(function(p){
      var rgb=[1,3,5].map(function(i){return parseInt(p[0].substr(i,2),16)});
      return[0,1].map(function(bit){
        var c=document.createElement('canvas'),w=PW,h=PHT;c.width=w;c.height=h;
        var k=c.getContext('2d'),im=k.createImageData(w,h),e=Float32Array.from(fine);
        for(var y=0;y<h;y++)for(var q=0;q<w;q++){
          var i=y*w+q,v=e[i],a=v;
          if(bit){a=v>.5?1:0;var d=(v-a)/8;if(q+1<w)e[i+1]+=d;if(q+2<w)e[i+2]+=d;if(y+1<h){if(q)e[i+w-1]+=d;e[i+w]+=d;if(q+1<w)e[i+w+1]+=d}if(y+2<h)e[i+2*w]+=d}
          im.data[i*4]=rgb[0];im.data[i*4+1]=rgb[1];im.data[i*4+2]=rgb[2];im.data[i*4+3]=255*a;
        }
        k.putImageData(im,0,0);return c;
      });
    });
  }
  /* noise : part de caractères au hasard, reveal : hauteur déjà lue par le faisceau */
  function ascii(t,mess,reveal){
    var d=dpr*1;
    if(art.width!==Math.round(PW*d)){art.width=Math.round(PW*d);art.height=Math.round(PHT*d)}
    var k=art.getContext('2d');k.setTransform(d,0,0,d,0,0);k.clearRect(0,0,PW,PHT);
    k.globalAlpha=.5*(1-mess);k.drawImage(soft[ph][1],0,0);
    k.font='800 6.8px "JetBrains Mono",monospace';k.textBaseline='top';k.textAlign='center';k.fillStyle=P[0];
    for(var r=0;r<rows;r++){
      var wave=Math.sin(r*.55-t*2.2);
      for(var c=0;c<cols;c++){
        var v=lum[r*cols+c],rnd=Math.random();
        if(mess&&(r/rows>reveal||rnd<mess*.25))v=rnd*.5;
        else if(v<.03){if(rnd<.004)v=.18;else continue}
        else v=Math.max(0,Math.min(1,v+wave*.035+(rnd<.012?(Math.random()-.5)*.6:0)));
        var g=RAMP[Math.min(RAMP.length-1,v*RAMP.length|0)];if(g===' ')continue;
        k.globalAlpha=Math.min(1,.16+v*1.1);k.fillText(g,(c+.5)*CW,r*CH);
      }
    }
    k.globalAlpha=1;
  }

  /* ---------- dauphin (22 x 10 pixels, tête à droite) ---------- */
  var DOL=[
    ['.........##...........','.........###..........','.......#######........','#....############.....','##.################...','.##############.####..','##..#################.','#.....############.###','.........##...........','..........##..........'],
    ['.........##...........','.........###..........','.......#######........','.....############.....','...################...','.##############.####..','######################','###...############.###','##.......##...........','#.........##..........']
  ];
  var dol={x:-20,jump:-1,say:0,next:4};
  function sprite(px,py,f,s,a){
    x.save();x.translate(px,py);x.rotate(a||0);x.scale(s,s);x.translate(-11,-5);x.fillStyle=P[0];
    DOL[f].forEach(function(row,j){for(var i=0;i<row.length;i++)if(row[i]==='#')x.fillRect(i,j,1.06,1.06)});
    x.restore();
  }
  function sea(t,dt){
    /* vagues en gros pixels */
    x.fillStyle=P[2];
    for(var i=0;i<W;i+=4){var y=SEA+7+Math.round(Math.sin(i*.09+t*1.6)*1.6+Math.sin(i*.05-t)*1.2);x.fillRect(i,y,3,1.5);if((i/4|0)%5===0)x.fillRect(i,y+4,3,1)}
    if(still){sprite(214,SEA+3,0,1.4);return}
    dol.x+=dt*19;if(dol.x>W+24)dol.x=-24;
    if(dol.jump<0&&t>dol.next)jump(t);
    var y0=SEA+6,a=0,f=(t*4|0)%2;
    if(dol.jump>=0){
      var q=(t-dol.jump)/1.25;
      if(q>=1)dol.jump=-1;
      else{
        y0-=Math.sin(q*Math.PI)*30;a=(q-.5)*1.5;f=0;
        x.fillStyle=P[1];
        if(q<.25||q>.8){var s=q<.25?q*4:(q-.8)*5;for(i=-2;i<3;i++)x.fillRect(dol.x+(q<.25?-8:2)+i*(2+s*5),SEA+6-Math.abs(s*(1-s)*4)*(7-Math.abs(i)*2),1.6,1.6)}
      }
    }
    sprite(dol.x,y0,f,1.4,a);
    if(t<dol.say){var bx=Math.max(4,Math.min(W-54,dol.x+10)),by=y0-26;x.fillStyle=P[3];x.fillRect(bx-2,by-2,54,17);x.fillStyle=P[0];x.fillRect(bx,by,50,13);x.fillRect(bx+2,by+13,3,3);text('EEE-EE!',bx+3,by-1,P[3])}
  }
  function jump(t){dol.jump=t;dol.next=t+7+Math.random()*8;if(dol.x<12)dol.x=12;if(dol.x>W-30)dol.x=W-30}

  /* ---------- dessin ---------- */
  var dpr=1;
  function text(s,px,py,col,size,al){
    x.font=(size||16)+'px VT323,"JetBrains Mono",monospace';x.textBaseline='top';x.textAlign=al||'left';x.fillStyle=col||P[1];x.fillText(s,px,py);
  }
  function plate(s,px,py,w,h){x.fillStyle=P[1];x.fillRect(px,py,w,h||15);text(s,px+w/2,py-.5,P[3],16,'center')}
  function keys(){try{return JSON.parse(localStorage.getItem('ych_keys')||'[]').length}catch(e){return 0}}

  function pageId(t,dt){
    var scan=power==='scan',q=scan?(t-since)/1.9:1,beam=q%1;
    if(!lum){text(T('CHARGEMENT…','LOADING…'),12,60)}
    else{
      if(scan||style===0){
        if(still||artAt<0||t-artAt>.085||scan){ascii(t,scan?1-ease(q-.35):0,scan?q*1.25:1);artAt=t}
        x.drawImage(art,4,TOP+3,PW,PHT);
      }else x.drawImage(soft[ph][style===1?1:0],4,TOP+3);
    }
    if(scan){x.fillStyle=P[0];x.fillRect(4,TOP+3+beam*PHT,PW,2);x.globalAlpha=.18;x.fillRect(4,TOP+3+beam*PHT-16,PW,16);x.globalAlpha=1}
    /* repères */
    x.fillStyle=P[1];[[4,TOP+3,1,1],[PW+4,TOP+3,-1,1]].forEach(function(c){x.fillRect(c[0],c[1],c[2]*10,1.5);x.fillRect(c[0],c[1],c[2]*1.5,10)});
    var L=164,R=W-6;
    text(T('NOM','NAME'),L,20,P[4]);text('YASSER',L,32,P[0],19);text('CHETTOUR',L,46,P[0],19);
    text(T('BASE','BASE'),L,66,P[4]);text('ENSA MARRAKECH',L,78,P[1],15);
    text(T('ROLE','ROLE'),L,94,P[4]);text(T('SOC / RESEAU','SOC / NETWORK'),L,106,P[1],15);
    /* pouls */
    x.strokeStyle=P[1];x.lineWidth=1.2;x.beginPath();
    for(var i=0;i<=R-L;i+=2){var u=((i-t*34)%47+47)%47,h=u<4?-u*2.6:u<8?(u-6)*5:u<11?(11-u)*1.5:0;x[i?'lineTo':'moveTo'](L+i,134+h)}x.stroke();
    if(scan){text(T('ANALYSE','SCANNING')+'...'.slice(0,1+(t*4|0)%3),L,152,P[0])}
    else{plate(T('ACCES','ACCESS'),L,149,R-L,15);plate(T('AUTORISE','GRANTED'),L,163,R-L,15)}
  }
  function pageSignal(t){
    var lv=S.levels(),n=26,w=9,base=150;
    text((S.volume()?T('ECOUTE','LISTENING'):S.waiting()?T('PRET : CLIQUEZ','READY: CLICK'):T('SON COUPE','SOUND OFF')),8,20,P[0],19);
    text('CH 0'+((S.channelIndex?S.channelIndex():0)+1)+' '+S.channel(),W-8,20,P[1],19,'right');
    for(var i=0;i<n;i++){
      var v=lv?lv[2+Math.floor(Math.pow(i/n,1.7)*90)]/255:(.06+.05*Math.sin(t*1.4+i*.5));
      if(noise>t)v=Math.max(v,Math.random()*.8);
      var k=Math.round(v*24);
      for(var j=0;j<24;j+=1){if(j<k){x.fillStyle=j>17?P[0]:P[1];x.fillRect(8+i*(w+.6),base-j*4.6,w-1.6,3.2)}else if(j===0){x.fillStyle=P[2];x.fillRect(8+i*(w+.6),base,w-1.6,1.5)}}
    }
    text(S.volume()?'VOL '+'|'.repeat(S.volume()*2):T('TOURNEZ LA MOLETTE VOL','TURN THE VOL DIAL'),8,158,P[1]);
    if(S.volume())text('SCAN = '+T('CANAL','CHANNEL'),W-8,158,P[4],16,'right');
  }
  function pageKeys(t){
    var n=keys();
    text(T('CLES CACHEES','HIDDEN KEYS'),8,20,P[0],19);text(n+'/5',W-8,20,P[0],19,'right');
    for(var i=0;i<5;i++){
      var kx=8+i*50.4;x.strokeStyle=i<n?P[0]:P[2];x.lineWidth=1.5;x.strokeRect(kx+.5,44,45,58);
      if(i<n){x.fillStyle=P[0];var o=still?0:Math.sin(t*2.4+i)*2;x.fillRect(kx+15,54+o,16,14);x.fillStyle=P[3];x.fillRect(kx+20,58+o,6,6);x.fillStyle=P[0];x.fillRect(kx+21,68+o,4,24);x.fillRect(kx+25,80+o,6,3);x.fillRect(kx+25,87+o,6,3)}
      else text('?',kx+23,58,P[2],32,'center');
    }
    if(n>=5){text(T('TOUTES TROUVEES.','ALL FOUND.'),8,114,P[0]);text(T('CYBERDECK GHOST DEBLOQUE','GHOST CYBERDECK UNLOCKED'),8,130)}
    else{text(T('CINQ CLES DORMENT DANS LA PAGE.','FIVE KEYS SLEEP IN THIS PAGE.'),8,114);text(T('TROUVEZ-LES : UN CYBERDECK','FIND THEM ALL FOR A'),8,130);text(T('RARE EN RECOMPENSE.','RARE CYBERDECK.'),8,146)}
  }
  var pick=0,pickAt=0,ids=[1,2,3,4,5,6,7,8,9];
  var blip=function(i){var a=i*2.399+.5,r=22+((i*37)%40);return[78+Math.cos(a)*r,98+Math.sin(a)*r,a]};
  function pageSonar(t){
    if(!still&&t-pickAt>3.2){pick=(pick+1)%9;pickAt=t}
    x.strokeStyle=P[2];x.lineWidth=1.2;[24,48,72].forEach(function(r){x.beginPath();x.arc(78,98,r,0,7);x.stroke()});
    x.beginPath();x.moveTo(6,98);x.lineTo(150,98);x.moveTo(78,26);x.lineTo(78,170);x.stroke();
    var a=t*1.5;for(var i=0;i<16;i++){x.globalAlpha=(1-i/16)*.55;x.strokeStyle=P[1];x.beginPath();x.moveTo(78,98);x.lineTo(78+Math.cos(a-i*.045)*72,98+Math.sin(a-i*.045)*72);x.stroke()}
    x.globalAlpha=1;
    ids.forEach(function(_,i){
      var b=blip(i),d=(((a-b[2])%6.283)+6.283)%6.283,on=i===pick;
      x.globalAlpha=on?1:Math.max(.3,1-d/6);x.fillStyle=on?P[0]:P[1];x.fillRect(b[0]-2.5,b[1]-2.5,5,5);
      if(on){x.strokeStyle=P[0];x.strokeRect(b[0]-6,b[1]-6,12,12)}
    });
    x.globalAlpha=1;
    text(T('PROJET','PROJECT')+' 0'+(pick+1),160,20,P[0],19);
    /* titre coupé en lignes */
    var words=plain(CyProjects.title('p'+(pick+1))).toUpperCase().split(/\s+/),line='',y=42;
    x.font='15px VT323,monospace';
    words.forEach(function(w){if(x.measureText(line+' '+w).width>98&&line){if(y<128)text(line,160,y,P[1],15);y+=14;line=w}else line=line?line+' '+w:w});
    if(y<128)text(line,160,y,P[1],15);
    plate(T('OK = OUVRIR','OK = OPEN'),160,154,98,16);
  }
  var plain=function(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
  /* compte à rebours, puis invasion de dauphins */
  var panic=0;
  function pagePanic(t){
    var q=t-panic,i;
    if(q<3){
      if(still||(q*4|0)%2===0){x.fillStyle=P[1];x.fillRect(0,0,W,20);x.fillRect(0,H-20,W,20);text(T('AUTODESTRUCTION','SELF-DESTRUCT'),W/2,1,P[3],19,'center');text(T('NE PAS PANIQUER','DO NOT PANIC'),W/2,H-20,P[3],19,'center')}
      text(String(3-(q|0)),W/2,24,P[0],170,'center');return;
    }
    text(T('INVASION DE DAUPHINS','DOLPHIN INVASION'),W/2,4,P[0],22,'center');
    for(i=0;i<16;i++){
      var u=((q-3)*(.22+(i%5)*.035)+i*.137)%1,px=still?20+(i%4)*70:u*(W+60)-30,py=48+(i%8)*20+(still?0:Math.sin(q*4+i)*9);
      sprite(px,py,(q*5+i|0)%2,1.2+(i%4)*.55,still?0:Math.cos(q*4+i)*.35);
    }
  }
  var PAGES=[pageId,pageSignal,pageKeys,pageSonar];

  function draw(t,dt){
    var w=scr.clientWidth,h=scr.clientHeight;if(!w)return;
    dpr=Math.min(3,(devicePixelRatio||1)*w/W);
    var cw=Math.round(W*dpr),chh=Math.round(H*dpr);if(cv.width!==cw||cv.height!==chh){cv.width=cw;cv.height=chh;artAt=-1}
    P=PH[ph];x.setTransform(cw/W,0,0,chh/H,0,0);x.globalAlpha=1;
    x.fillStyle=power==='off'?'#0b0806':P[3];x.fillRect(0,0,W,H);
    if(power==='off'){
      var q=(t-since)/.4;
      if(!still&&q<1){x.fillStyle=P[0];var k=1-q;x.fillRect(W/2-W/2*k,H/2-1,W*k,2)}
      return;
    }
    if(power==='boot'){
      var L=['YCH ZERO / ROM 02.27','MEM 640K ......... OK',T('ANTENNE A4 ....... OK','ANTENNA A4 ....... OK'),T('DAUPHIN .......... OK','DOLPHIN .......... OK'),T('IDENTITE ......... ?','IDENTITY ......... ?')];
      if(!still)L.slice(0,1+((t-since)/.24|0)).forEach(function(s,i){text(s,12,20+i*20,i?P[1]:P[0],18)});
      if(t-since>1.5||still)setPower('scan');
      if(!still)return;
    }
    if(power==='scan'&&(still||t-since>1.9))setPower('ok');
    if(panic&&power==='ok'){pagePanic(t);return}
    text(t<toastEnd?toast:'YCH ZERO',6,1,P[0]);
    x.fillStyle=P[1];x.strokeStyle=P[1];x.lineWidth=1.2;
    for(var i=0;i<5;i++)if(i<(noise>t?1+Math.random()*4:4))x.fillRect(W-58+i*4,12-i*2,2.5,2+i*2);
    x.strokeRect(W-32,4,22,9);x.fillRect(W-9.5,6.500,2.5,4);x.fillRect(W-30,6,15,5);
    x.fillStyle=P[2];x.fillRect(4,TOP-1,W-8,1);
    PAGES[page](t,dt);
    sea(t,dt);
    if(noise>t)for(i=0;i<60;i++){x.globalAlpha=Math.random()*.5;x.fillStyle=P[0];x.fillRect(Math.random()*W,Math.random()*H,Math.random()*26,1.4)}
    x.globalAlpha=1;
    if(!still){x.globalAlpha=.05;x.fillStyle=P[0];x.fillRect(0,(t*46)%(H+40)-40,W,40);x.globalAlpha=1}
  }

  /* ---------- horloge : 24 images/s suffisent et font plus ancien ---------- */
  var visible=true,prev=0;
  new IntersectionObserver(function(e){visible=e[0].isIntersecting;document.documentElement.classList.toggle('dv-on',visible);if(visible&&still)redraw()}).observe(dv);
  function redraw(){if(still)draw(now=performance.now()/1000,0)}
  if(!still){
    (function loop(ms){
      requestAnimationFrame(loop);
      var t=(ms||0)/1000;if(!visible||t-prev<.04)return;
      var dt=Math.min(.2,t-prev);prev=now=t;draw(t,dt);
    })(0);
  }

  /* ---------- états ---------- */
  function setPower(p){
    if(p==='off')panic=0;
    power=p;since=performance.now()/1000;dv.classList.toggle('off',p==='off');
    $('dvPwr').setAttribute('aria-pressed',p!=='off');
    if(p==='scan'){page=0;artAt=-1;fx('scan')}
    if(p==='ok'){granted=true;artAt=-1;fx('granted')}
    say();
  }
  function say(){
    state.textContent=panic&&power==='ok'?T('Fausse alerte : invasion de dauphins','False alarm: dolphin invasion'):power==='off'?T('Appareil éteint','Device off'):power==='ok'?[T('Accès autorisé : Yasser Chettour','Access granted: Yasser Chettour'),T('Signal : ','Signal: ')+S.channel(),T('Clés trouvées : ','Keys found: ')+keys()+'/5',T('Sonar : ','Sonar: ')+CyProjects.title('p'+(pick+1))][page]:T('Analyse…','Scanning…');
  }
  function flash(s){toast=s;toastEnd=performance.now()/1000+1.8;redraw()}
  function go(p){page=p;artAt=-1;pickAt=now;say();redraw()}
  /* un appui sur un appareil éteint l'allume */
  function awake(){if(power==='off'){setPower('boot');redraw();return false}if(power!=='ok'){setPower('ok')}return true}
  function on(id,f,free){$(id).addEventListener('click',function(){fx('press');if(free||awake())f.call(this);redraw()})}
  function openProject(){CyProjects.go('p'+(pick+1))}
  function enter(){
    if(page===0)setPower('scan');
    else if(page===1){noise=now+.7;fx('ping');flash('PING...')}
    else if(page===2)flash(T('INDICE : SURVOLEZ, TAPEZ, CLIQUEZ','HINT: HOVER, TYPE, CLICK'));
    else openProject();
  }
  on('dvPwr',function(){setPower(power==='off'?'boot':'off')},true);
  function mode(){if(page)go(0);style=(style+1)%3;flash('MODE: '+T(STYLES[style][0],STYLES[style][1]))}
  function talk(){var t=performance.now()/1000;jump(t);dol.say=t+1.6;fx('dolphin');flash(T('DAUPHIN: ','DOLPHIN: ')+'EEE-EE!')}
  on('dvEsc',function(){go(0)});
  on('dvAnt',function(){noise=performance.now()/1000+.8;flash(T('PARASITES','STATIC'))},true);
  var menu=$('dvMenu');
  var colour=function(){scr.style.setProperty('--ph',PH[ph][1]);menu.style.setProperty('--ph',PH[ph][1]);artAt=-1};
  on('dvRight',function(){ph=(ph+1)%3;colour();try{localStorage.setItem('ych_ph',ph)}catch(e){}flash(T('ECRAN: ','SCREEN: ')+[T('AMBRE','AMBER'),T('VERT','GREEN'),'CYAN'][ph])});
  on('dvLeft',mode);
  scr.addEventListener('click',function(e){
    var r=scr.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,py=(e.clientY-r.top)/r.height*H;
    fx('press');if(!awake())return;
    if(page===3&&px<156){var best=0,bd=1e9;ids.forEach(function(_,i){var b=blip(i),d=Math.hypot(b[0]-px,b[1]-py);if(d<bd){bd=d;best=i}});pick=best;pickAt=now+4;say()}
    else if(py>SEA-14)talk();
    else enter();
    redraw();
  });

  /* ---------- menu : la croix choisit, OK lance ; relancer un écran déjà affiché déclenche son action ---------- */
  var show=function(p){return function(){page===p&&power==='ok'?enter():go(p)}};
  var to=function(id){return function(){$(id).scrollIntoView({behavior:still?'auto':'smooth'})}};
  var ITEMS=[['Identité','Identity',show(0)],['Analyseur de signal','Signal analyser',show(1)],['Sonar des projets','Project sonar',show(3)],['Clés cachées','Hidden keys',show(2)],
    ['Compétences','Skills',to('skills')],['Projets','Projects',to('projects')],['Certifications','Certifications',to('certs')],
    ['Télécharger le CV','Download my CV',function(){document.querySelector('[data-cv]').click()}],['Proposer un entretien','Propose an interview',function(){document.querySelector('[data-meet]').click()}],
    ['Musique : marche / arrêt','Music: on / off',function(){S.setVolume(S.volume()?0:5);flash(S.volume()?T('MUSIQUE: ON','MUSIC: ON'):T('SON COUPE','SOUND OFF'))}],
    ['Musique : autre ambiance','Music: next mood',function(){S.nextChannel();go(1);flash(T('CANAL: ','CHANNEL: ')+S.channel())}],['Parler au dauphin','Talk to the dolphin',talk]];
  var sel=0,ran=-1e9,swim=0;
  ITEMS.forEach(function(m,i){var b=document.createElement('button');b.type='button';b.addEventListener('click',function(){sel=i;run()});menu.appendChild(b)});
  function paintMenu(){
    [].forEach.call(menu.children,function(b,i){b.textContent=T(ITEMS[i][0],ITEMS[i][1]);b.classList.toggle('on',i===sel)});
    menu.scrollTop=menu.children[Math.max(0,Math.min(ITEMS.length-5,sel-2))].offsetTop-menu.children[0].offsetTop;
  }
  function run(){fx('press');paintMenu();if(!awake())return;ran=performance.now();ITEMS[sel][2]();redraw()}
  function move(n){fx('tick');if(power==='off'){awake();return}sel=(sel+n+ITEMS.length)%ITEMS.length;swim=1;paintMenu()}
  $('dvUp').addEventListener('click',function(){move(-1)});
  $('dvDown').addEventListener('click',function(){move(1)});
  $('dvOk').addEventListener('click',run);

  /* ---------- petit écran 128 x 64, un bit par pixel ---------- */
  var tz=null;try{tz=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Casablanca'})}catch(e){}
  var l=$('dvLcd').getContext('2d',{willReadFrequently:true}),lcdAt=0;
  function swimmer(X,Y,t){
    var w=Math.sin(t*(5+swim*8))*4;l.save();l.translate(X,Y);l.rotate(Math.sin(t*1.7)*.1);l.scale(.84,.84);
    l.beginPath();l.moveTo(-27,2+w*.5);l.quadraticCurveTo(-12,-12,3,-12);l.bezierCurveTo(13,-13,20,-9,21,-3);l.quadraticCurveTo(27,-3,30,-1);l.quadraticCurveTo(31,2,27,3);l.quadraticCurveTo(23,4,19,5);l.quadraticCurveTo(4,13,-12,7);l.quadraticCurveTo(-20,5,-27,2+w*.5);l.fill();
    l.beginPath();l.moveTo(-6,-10);l.quadraticCurveTo(-7,-19,-13,-21);l.quadraticCurveTo(0,-20,5,-12);l.fill();l.beginPath();l.moveTo(4,6);l.lineTo(-4,17);l.lineTo(-4,6);l.fill();
    l.beginPath();l.moveTo(-24,2+w*.5);l.lineTo(-37,-6+w);l.lineTo(-33,2+w);l.lineTo(-37,10+w);l.fill();
    l.fillStyle='#fff';l.fillRect(12,-6,3,3);l.restore();
  }
  function lcd(ms){
    var t=ms/1000,r=(ms-ran)/900,i,j,q;
    if(power==='off'){l.fillStyle='#1c0b03';l.fillRect(0,0,128,64);return}
    l.fillStyle='#fff';l.fillRect(0,0,128,64);l.fillStyle='#000';l.font='16px VT323';l.textBaseline='alphabetic';swim*=.93;
    l.fillRect(0,0,128,12);l.fillStyle='#fff';l.textAlign='left';l.fillText('YCH ZERO',3,10);l.textAlign='right';if(tz)l.fillText(tz.format(new Date()),126,10);l.textAlign='left';l.fillStyle='#000';
    if(!still&&r<1){l.fillText(T(ITEMS[sel][0],ITEMS[sel][1]).slice(0,17),5,32);l.fillRect(5,42,118,10);l.fillStyle='#fff';l.fillRect(6,43,116,8);l.fillStyle='#000';l.fillRect(8,45,112*Math.min(1,r*1.15),4)}
    else{
      for(j=0;j<2;j++)for(i=0;i<128;i++)if((i+j*3)%4<3)l.fillRect(i,Math.round(55+j*5+Math.sin(i*.09+t*(1.5+j*.5)+j)*1.6),1,1);
      swimmer(36+Math.sin(t*.4)*2,34+Math.sin(t*1.3)*2.5,t);
      for(j=0;j<3;j++){q=(t*.5+j*.33)%1;l.fillRect(66+j,Math.round(36-q*20),2,2)}
      q=T(['STAGE','FEV 2027'],['INTERN','FEB 2027']);l.fillText(q[0],74,29);l.fillText(q[1],74,43);
    }
    var im=l.getImageData(0,0,128,64),p=im.data;
    for(i=0;i<p.length;i+=4){j=p[i]<140;p[i]=j?38:255;p[i+1]=j?14:255;p[i+2]=j?2:255}
    l.putImageData(im,0,0);
  }
  if(still)setInterval(function(){lcd(performance.now())},1000);
  else (function tick(ms){requestAnimationFrame(tick);if(!visible||!ms||ms-lcdAt<50)return;lcdAt=ms;lcd(ms)})(0);

  /* ---------- langue, clés, inclinaison ---------- */
  function labels(){
    dv.querySelectorAll('[data-lfr]').forEach(function(b){var s=T(b.dataset.lfr,b.dataset.len);b.setAttribute('aria-label',s);b.title=s});
    cv.setAttribute('aria-label',T('Écran de l’appareil : portrait de Yasser Chettour','Device screen: portrait of Yasser Chettour'));paintMenu();say();redraw();
  }
  CyLang.on(labels);
  var collect=window.collectKey;
  if(collect)window.collectKey=function(){var a=keys();collect.apply(this,arguments);if(keys()>a){fx('key');if(power==='ok'){go(2);flash(T('CLE TROUVEE !','KEY FOUND!'))}}};

  /* ---------- interrupteurs ---------- */
  function sw(id,f){$(id).addEventListener('click',function(){var v=this.getAttribute('aria-checked')!=='true';this.setAttribute('aria-checked',v);fx('press');f(v);redraw()})}
  sw('dvNeon',function(v){dv.classList.toggle('neon',v);flash('NEON: '+(v?'ON':'OFF'))});
  var auto=null;
  sw('dvAuto',function(v){clearInterval(auto);if(v)auto=setInterval(function(){if(visible&&power==='ok'&&!panic)go((page+1)%4)},5000);flash('AUTO: '+(v?'ON':'OFF'))});

  /* ---------- le bouton rouge ---------- */
  on('dvRed',function(){
    if(panic)return;
    panic=performance.now()/1000;fx('alarm');say();
    setTimeout(function(){fx('dolphin');redraw()},3000);setTimeout(function(){fx('dolphin')},4600);
    setTimeout(function(){panic=0;artAt=-1;flash(T('FAUSSE ALERTE. DESOLE.','FALSE ALARM. SORRY.'));say()},8500);
  });
  try{var c=localStorage.getItem('ych_ph');if(c==='0'||c==='1'||c==='2')ph=+c}catch(e){}
  colour();labels();lcd(performance.now());
  (img.decode?img.decode():Promise.resolve()).then(prepare,prepare).then(function(){artAt=-1;redraw()});
  if(document.fonts&&document.fonts.load)document.fonts.load('16px VT323').then(redraw,function(){});
  /* démarre une fois l'écran de démarrage de la page parti */
  (function wait(){if($('boot')&&!$('boot').classList.contains('done'))return setTimeout(wait,200);setTimeout(function(){if(power==='off'){setPower('boot');redraw()}},400)})();
})();
