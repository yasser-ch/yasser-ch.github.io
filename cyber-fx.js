/* Son d'ambiance, vues de compétences et formes de projets. Aucune bibliothèque externe. */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU=Math.PI*2;
  var mouse={x:0,y:0}; /* -1 … 1 */
  addEventListener('pointermove',function(e){mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1},{passive:true});

  /* Dessine seulement ce qui est à l'écran. Sans animation : une image fixe à chaque changement. */
  var scenes=[];
  var seen=new IntersectionObserver(function(es){es.forEach(function(e){
    scenes.forEach(function(s){if(s.el===e.target){s.on=e.isIntersecting;if(still&&s.on)s.draw(1.2,true)}});
  })},{rootMargin:'80px'});
  function scene(el,draw){var s={el:el,draw:draw,on:false};scenes.push(s);seen.observe(el);return s}
  /* ease(v) : fraction du chemin à parcourir pendant cette image, quel que soit le débit d'images */
  var dt=.016,prev=0;
  function ease(v){return 1-Math.exp(-v*dt)}
  if(!still)(function loop(ms){
    dt=Math.min(.25,Math.max(.001,((ms||0)-prev)/1000));prev=ms||0;
    for(var i=0;i<scenes.length;i++)if(scenes[i].on)scenes[i].draw((ms||0)/1000,false);
    requestAnimationFrame(loop);
  })();
  function fit(c){
    var d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;
    if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    return{x:x,w:w,h:h};
  }

  /* ================= MUSIQUE =================
     Nappes lentes et chaudes écrites pour ce site, jouées en direct : accords de neuvième, basse douce,
     pluie lointaine, quelques notes de clavier avec écho. */
  var CHANNELS=[
    {fr:'NEON',en:'NEON',air:1500,chords:[[38,57,61,64,66],[35,57,61,62,66],[31,57,59,62,66],[33,57,59,62,64]],scale:[69,71,74,76,78,81]},
    {fr:'PLUIE',en:'RAIN',air:2600,chords:[[29,55,57,60,64],[38,53,57,60,64],[34,53,57,60,62],[36,53,55,60,62]],scale:[67,69,72,74,76,79]},
    {fr:'OCEAN',en:'OCEAN',air:600,chords:[[39,55,58,62,65],[36,55,58,63,65],[32,55,58,60,63],[34,53,58,60,63]],scale:[67,70,72,74,77,79]}
  ];
  var hz=function(m){return 440*Math.pow(2,(m-69)/12)};
  function Music(ac,dest){
    var self=this;this.ac=ac;this.ch=0;this.step=0;this.chordAt=0;this.leadAt=0;this.group=null;
    /* grande réverbération sombre */
    var len=ac.sampleRate*5|0,buf=ac.createBuffer(2,len,ac.sampleRate);
    for(var c=0;c<2;c++){var d=buf.getChannelData(c),y=0;for(var i=0;i<len;i++){var k=i/len;y+=((Math.random()*2-1)-y)*(.5-.42*k);d[i]=y*Math.pow(1-k,2.4)*Math.min(1,i/900)}}
    var verb=this.verb=ac.createConvolver();verb.buffer=buf;
    var wet=ac.createGain();wet.gain.value=.8;verb.connect(wet);wet.connect(dest);
    this.dry=ac.createGain();this.dry.gain.value=.5;this.dry.connect(dest);
    this.filt=ac.createBiquadFilter();this.filt.type='lowpass';this.filt.frequency.value=620;this.filt.Q.value=.3;
    this.pan=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
    this.filt.connect(this.pan);this.pan.connect(this.dry);this.pan.connect(verb);
    /* écho du clavier */
    var dl=ac.createDelay(2),fb=ac.createGain(),df=ac.createBiquadFilter();
    dl.delayTime.value=.62;fb.gain.value=.42;df.type='lowpass';df.frequency.value=1700;
    this.echo=dl;dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(this.dry);df.connect(verb);
    /* souffle : pluie ou vagues selon l'ambiance */
    var nb=ac.createBuffer(1,ac.sampleRate*6|0,ac.sampleRate),nd=nb.getChannelData(0),z=0,n=nd.length,f=ac.sampleRate*.5|0;
    for(i=0;i<n;i++){z+=((Math.random()*2-1)-z)*.25;nd[i]=z}
    for(i=0;i<f;i++)nd[i]=nd[i]*Math.sqrt(i/f)+nd[n-f+i]*Math.sqrt(1-i/f); /* boucle sans raccord audible */
    var ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;ns.loopEnd=(n-f)/ac.sampleRate;
    this.air=ac.createBiquadFilter();this.air.type='lowpass';this.air.frequency.value=CHANNELS[0].air;this.air.Q.value=.2;
    var ag=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();ag.gain.value=.03;l.frequency.value=.085;lg.gain.value=.014;l.connect(lg);lg.connect(ag.gain);
    ns.connect(this.air);this.air.connect(ag);ag.connect(dest);ns.start();l.start();
    this.chord=function(t){
      var C=CHANNELS[self.ch].chords,notes=C[self.step++%C.length],g=ac.createGain(),dur=13;
      if(self.group){var og=self.group.gain;og.cancelScheduledValues(t);og.setTargetAtTime(0,t+1,1.9)}
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+4.5);g.connect(self.filt);self.group=g;
      notes.forEach(function(m,i){
        (i?[['sawtooth',-5,.05],['sawtooth',5,.05],['triangle',0,.075]]:[['sine',0,.34],['triangle',3,.09]]).forEach(function(v){
          var o=ac.createOscillator(),q=ac.createGain();o.type=v[0];o.frequency.value=hz(m);o.detune.value=v[1];q.gain.value=v[2];
          o.connect(q);q.connect(g);o.start(t);o.stop(t+dur+12);
        });
      });
      self.chordAt=t+dur;
    };
    this.bell=function(m,t,vol){
      [[1,1,3.2],[2,.22,1.4],[3.01,.05,.6]].forEach(function(p){
        var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz(m)*p[0];
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*p[1],t+.03);g.gain.setTargetAtTime(0,t+.03,p[2]/4);
        o.connect(g);g.connect(self.dry);g.connect(self.echo);g.connect(verb);o.start(t);o.stop(t+p[2]*2);
      });
    };
    /* prépare tout ce qui doit sonner avant l'instant « until » */
    this.schedule=function(until){
      while(self.chordAt<until)self.chord(Math.max(self.chordAt,ac.currentTime));
      while(self.leadAt<until){
        var S=CHANNELS[self.ch].scale,t=Math.max(self.leadAt,ac.currentTime),i=Math.random()*S.length|0;
        if(self.leadAt>0){self.bell(S[i],t,.05);if(Math.random()<.4)self.bell(S[(i+2)%S.length],t+1.24,.035)}
        self.leadAt=t+5+Math.random()*6;
      }
    };
    /* nouvel accord tout de suite, fondu avec l'ancien */
    this.next=function(ch){if(ch!=null){self.ch=ch;self.step=0;self.air.frequency.setTargetAtTime(CHANNELS[ch].air,ac.currentTime,1)}self.chord(ac.currentTime+.05)};
  }
  window.CyMusic=Music;

  window.CySound=(function(){
    var btn=$('soundBtn'),AC=window.AudioContext||window.webkitAudioContext,ac,out,mus,an,bins,on=false,waiting=false,vol=4,low=1,ch=0,built=false,last=0,speed=0,travel=0,moved=0,hooks=[];
    if(!AC||!btn){if(btn)btn.hidden=true;return{ok:false,play:function(){},on:function(){},volume:function(){return 0},setVolume:function(){},channel:function(){return''},nextChannel:function(){},levels:function(){return null},waiting:function(){return false}}}
    try{var v0=+localStorage.getItem('ych_vol');if(v0>0&&v0<=10)vol=v0}catch(e){}
    var gain=function(){return on?.85*low*Math.pow(vol/10,1.6):0};
    function build(){
      if(!ac)ac=new AC();
      built=true;
      var comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;comp.connect(ac.destination);
      out=ac.createGain();out.gain.value=0;out.connect(comp);
      an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.8;bins=new Uint8Array(an.frequencyBinCount);out.connect(an);
      mus=new Music(ac,out);mus.ch=ch;mus.air.frequency.value=CHANNELS[ch].air;
      setInterval(function(){
        if(!on)return;
        mus.schedule(ac.currentTime+3);speed*=.85;
        /* le curseur ouvre doucement le son et le déplace dans l'espace */
        mus.filt.frequency.setTargetAtTime(480+(1-(mouse.y+1)/2)*420+Math.min(speed,60)*8,ac.currentTime,.7);
        if(mus.pan.pan)mus.pan.pan.setTargetAtTime(mouse.x*.35,ac.currentTime,.8);
      },120);
      addEventListener('pointermove',function(e){
        var d=Math.hypot(e.movementX||0,e.movementY||0),t=performance.now();
        speed=Math.min(80,speed+d*.12);travel+=d;
        if(on&&travel>1100&&t-moved>1400){travel=0;moved=t;var S=CHANNELS[ch].scale;mus.bell(S[Math.min(S.length-1,(1-(mouse.y+1)/2)*S.length|0)],ac.currentTime,.022)}
      },{passive:true});
      var room=null,changed=0;
      var rooms=new IntersectionObserver(function(es){es.forEach(function(e){
        if(!e.isIntersecting||e.target.id===room)return;
        var first=room===null,t=performance.now();room=e.target.id;
        if(on&&!first&&t-changed>5000){changed=t;mus.next()}
      })},{rootMargin:'-45% 0px -45% 0px'});
      document.querySelectorAll('section[id]').forEach(function(s){rooms.observe(s)});
    }
    function deg(n){var S=CHANNELS[ch].scale;return S[(n||0)%S.length]}
    function sweep(a,b,at,dur,v,type){
      var t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';
      o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.25);g.gain.linearRampToValueAtTime(0,t+dur);
      o.connect(g);g.connect(mus.dry);g.connect(mus.verb);o.start(t);o.stop(t+dur+.02);
    }
    var now=function(){return ac.currentTime};
    var FX={
      tick:function(n){mus.bell(deg(n)-12,now(),.05)},
      hover:function(n){var t=performance.now();if(t-last<140)return;last=t;mus.bell(deg(n),now(),.012)},
      open:function(){mus.bell(deg(0)-12,now(),.05);mus.bell(deg(2)-12,now()+.12,.045)},
      press:function(){sweep(190,90,0,.06,.16,'triangle')},
      scan:function(){for(var i=0;i<5;i++)mus.bell(deg(i)-12,now()+i*.26,.028)},
      granted:function(){mus.bell(deg(0),now(),.05);mus.bell(deg(3),now()+.14,.05)},
      key:function(){[0,2,3,5].forEach(function(n,i){mus.bell(deg(n),now()+i*.1,.06)})},
      pad:function(n){var S=CHANNELS[ch].scale;mus.bell(S[n%S.length]+(n>=S.length?12:0)-12,now(),.11)},
      alarm:function(){for(var i=0;i<3;i++){sweep(440,415,i,.35,.05,'triangle');sweep(330,311,i+.4,.35,.05,'triangle')}},
      ping:function(){sweep(980,940,0,.9,.05)},
      dolphin:function(){[[1500,2700],[2100,3300],[1700,2900],[2900,1600]].forEach(function(p,i){sweep(p[0],p[1],i*.13,.11,.035)});for(var i=0;i<6;i++)sweep(2600,1900,.6+i*.045,.022,.03,'triangle')}
    };
    var tell=function(){hooks.forEach(function(f){f()})};
    function set(v,save){
      if(v&&!built)build();
      on=v;waiting=false;btn.classList.remove('wait');btn.setAttribute('aria-pressed',v);
      if(v)ac.resume();
      if(built)out.gain.setTargetAtTime(gain(),ac.currentTime,v?.9:.2);
      if(save)try{localStorage.setItem('ych_music',v?'1':'0')}catch(e){}
      tell();
    }
    btn.addEventListener('click',function(e){e.stopPropagation();set(!on,true)});
    document.addEventListener('visibilitychange',function(){if(ac&&on)document.hidden?ac.suspend():ac.resume()});
    /* musique coupée d'office : elle ne revient que chez un visiteur qui l'a allumée. Les navigateurs bloquent le son
       avant un premier geste : si c'est le cas, elle démarre au premier clic ou à la première touche. */
    var pref;try{pref=localStorage.getItem('ych_music')}catch(e){}
    if(pref==='1'){
      waiting=true;btn.classList.add('wait');
      var first=function(e){
        if(e&&e.isTrusted&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;
        ['click','keydown'].forEach(function(n){document.removeEventListener(n,first,true)});
        if(waiting&&!(e&&btn.contains(e.target)))set(true);
      };
      ['click','keydown'].forEach(function(n){document.addEventListener(n,first,true)});
      ac=new AC();
      if(ac.state==='running')first();else ac.onstatechange=function(){if(waiting&&ac.state==='running')first()};
    }
    document.addEventListener('pointerover',function(e){
      if(!on||!e.target.closest)return;
      var b=e.target.closest('a,button,.chip');
      if(b&&!b.contains(e.relatedTarget))FX.hover(b.classList.contains('sk-tile')?+b.dataset.c:b.textContent.length);
    });
    return{ok:true,
      play:function(n,a){if(on&&FX[n])FX[n](a)},
      on:function(f){hooks.push(f)},
      duck:function(v){low=v;if(built)out.gain.setTargetAtTime(gain(),ac.currentTime,.45)},/* s'efface devant la chanson d'un objet */
      volume:function(){return on?vol:0},waiting:function(){return waiting},
      setVolume:function(v){
        v=Math.max(0,Math.min(10,Math.round(v)));
        if(!v)return set(false,true);
        vol=v;try{localStorage.setItem('ych_vol',v)}catch(e){}
        if(!on)set(true,true);else{out.gain.setTargetAtTime(gain(),ac.currentTime,.15);tell()}
      },
      channel:function(){return CyLang.T(CHANNELS[ch].fr,CHANNELS[ch].en)},channelIndex:function(){return ch},
      nextChannel:function(){ch=(ch+1)%CHANNELS.length;if(built){if(on)mus.next(ch);else{mus.ch=ch;mus.step=0;mus.chordAt=0;mus.air.frequency.value=CHANNELS[ch].air}}tell()},
      levels:function(){if(!on)return null;an.getByteFrequencyData(bins);return bins}
    };
  })();

  /* ================= COMPÉTENCES ================= */
  (function(){
    var root=$('skView'),grid=document.querySelector('.skills-grid');
    if(!root||!grid)return;
    var T=CyLang.T,stage=$('skStage'),cv=$('skCanvas'),info=$('skInfo');
    var COL=['#00ff66','#ff5fa2','#22e0ff','#ffb000','#b9c7ff'];
    var CATS=[['SOC','SOC'],['Offensif','Offensive'],['Forensique','Forensics'],['Réseau','Network'],['Dev','Dev']];
    /* outil -> projets où il apparaît réellement */
    var USED={
      'Wazuh SIEM':['p1'],'Zeek':['p1'],'Arkime':['p1'],'Suricata IDS/IPS':['p1','p7'],'pfSense':['p1','p7'],'ELK Stack':['p7'],
      'OpenSearch':['p1'],'Shuffle SOAR':['p1'],'TheHive':['p1'],'MISP':['p1'],'Cortex':['p1'],'Phishing':['p5'],'MITRE ATT&CK':['p3'],
      'VPN IPsec IKEv2':['p7'],'VLAN 802.1Q':['p7'],'GNS3':['p7'],'Docker':['p3','p6','p9'],'Ansible':['p9'],'Linux':['p9'],
      'Python':['p2','p3','p5','p8'],'Django':['p8'],'HTML / CSS / JS':['s1']
    };
    var tiles=[];
    grid.querySelectorAll('.skill-card').forEach(function(card,c){
      card.querySelectorAll('.chip').forEach(function(chip){
        var b=document.createElement('button');
        b.type='button';b.className='sk-tile';b.textContent=chip.textContent;b.dataset.c=c;b.style.setProperty('--c',COL[c]);
        b.setAttribute('aria-pressed','false');
        var t={el:b,chip:chip,name:chip.textContent,c:c,p:[0,0,0],show:true,i:0};
        b.addEventListener('click',function(){pick(t);if(chip.id==='mitreChip'||b.id==='mitreChip')mitreClick()});
        chip.addEventListener('click',function(){pick(t)});
        stage.appendChild(b);tiles.push(t);
      });
    });
    document.documentElement.classList.add('js-sk');
    var mitre=tiles.filter(function(t){return t.chip.id==='mitreChip'})[0];
    var narrow=function(){return stage.clientWidth<560};
    var view='matrix',cat=narrow()?0:-1,list=[],cur=null,sweep=0;

    /* positions en -1…1, z vers le visiteur */
    function rings(n){var r=n>30?[.3,.54,.77,1]:n>8?[.5,1]:[.8],s=r.reduce(function(a,b){return a+b},0),out=[],left=n;
      r.forEach(function(q,i){var k=i===r.length-1?left:Math.round(n*q/s);left-=k;out.push([q,k])});return out}
    var LAY={
      matrix:function(t){
        if(cat<0){var col=list.filter(function(o){return o.c===t.c}),j=col.indexOf(t);return[(t.c-2)*.47,-.8+j*.143,0]}
        var n=narrow()?3:4,rows=Math.ceil(list.length/n);return[((t.i%n)-(n-1)/2)*(narrow()?.68:.5),((t.i/n|0)-(rows-1)/2)*.24,0];
      },
      radar:function(t){
        var i=t.i,rs=rings(list.length),k=0;while(i>=rs[k][1]){i-=rs[k][1];k++}
        var a=i/rs[k][1]*TAU+k*.45;return[Math.cos(a)*rs[k][0]*.9,Math.sin(a)*rs[k][0]*.9,0];
      },
      tunnel:function(t,s){
        var per=narrow()?4:8,ring=t.i/per|0,n=Math.ceil(list.length/per),z=((ring/n+s*.045)%1)*2-1,a=(t.i%per)/per*TAU+ring*.4+s*.1;
        return[Math.cos(a)*.8,Math.sin(a)*.78,z];
      },
      shield:function(t,s){
        var g=Math.sin(s*.45)*.3+mouse.x*.35;
        return[t.sx*Math.cos(g),t.sy,t.sx*Math.sin(g)*.8];
      },
      map:function(t){
        return[t.mx,t.my,0];
      }
    };
    var hubs=[];
    function layout(){
      if(narrow()&&cat<0){cat=0;press($('skCats'),$('skCats').querySelector('[data-c="0"]'))}
      list=tiles.filter(function(t){t.show=cat<0||t.c===cat;return t.show});
      hubs=CATS.map(function(){return{n:0}});
      list.forEach(function(t,i){t.i=i;t.k=hubs[t.c].n++});
      var a=-Math.PI/2;hubs.forEach(function(h){h.a0=a;a+=h.n/list.length*TAU;h.a1=a});
      tiles.forEach(function(t){t.w=t.el.offsetWidth;t.h=t.el.offsetHeight;t.el.tabIndex=t.show?0:-1;t.el.style.visibility=t.show?'':'hidden'});
      packShield();spreadMap();
      if(still)render(1.2,true);
    }
    /* bouclier : rangées de plus en plus courtes, tuiles posées selon leur largeur réelle */
    var SW=function(){return Math.min(stage.clientWidth/2-(narrow()?40:58),narrow()?170:330)};
    function packShield(){
      var m=1,cap=function(m){return m*4+m*(m-1)/2};while(cap(m)<list.length)m++;
      var skip=cap(m)-list.length,rows=[],n=0,k=0,w;
      for(var r=0;n<list.length;r++){w=(r<4?m:m-(r-3));if(r===0)w-=skip;if(w>0)rows.push(list.slice(n,n+w));n+=Math.max(w,0)}
      rows.forEach(function(row,y){
        var sum=row.reduce(function(a,t){return a+t.w+8},-8),x=-sum/2;
        row.forEach(function(t){t.sx=(x+t.w/2)*.92/SW();t.sy=rows.length<2?0:(y/(rows.length-1)*2-1)*.86-.04;x+=t.w+8});
      });
    }
    /* topologie : chaque famille autour de son nœud, puis on écarte ce qui se chevauche */
    function spreadMap(){
      var W=stage.clientWidth/2,H=stage.clientHeight/2,sx=W-(narrow()?40:58),sy=H-24,all=cat<0,i,j,q;
      var pts=list.map(function(t){
        var g=hubs[t.c],i=t.k,a=all?g.a0+(g.a1-g.a0)*((i+.5)/g.n):i/g.n*TAU,r=all?[.62,.81,1][i%3]:[.62,.95][i%2];
        return{t:t,x:Math.cos(a)*r*.92*sx,y:Math.sin(a)*r*.92*sy,w:t.w*.88+8,h:t.h*.88+6};
      });
      hubs.forEach(function(g){if(!g.n)return;var a=(g.a0+g.a1)/2;pts.push({x:all?Math.cos(a)*.3*sx:0,y:all?Math.sin(a)*.34*sy:0,w:96,h:32})});
      for(q=0;q<120;q++)for(i=0;i<pts.length;i++)for(j=i+1;j<pts.length;j++){
        var a=pts[i],b=pts[j],ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=(a.h+b.h)/2-Math.abs(a.y-b.y);
        if(ox<=0||oy<=0||(!a.t&&!b.t))continue;
        var ax=ox<oy?'x':'y',d=Math.min(ox,oy)*(a[ax]<b[ax]?1:-1)/2,f=a.t&&b.t?1:2;
        if(a.t)a[ax]-=d*f;if(b.t)b[ax]+=d*f;
        [a,b].forEach(function(p){if(p.t){p.x=Math.max(p.w/2-W,Math.min(W-p.w/2,p.x));p.y=Math.max(p.h/2-H,Math.min(H-p.h/2,p.y))}});
      }
      pts.forEach(function(p){if(p.t){p.t.mx=p.x/sx;p.t.my=p.y/sy}});
    }
    function render(s,snap){
      var f=fit(cv),x=f.x,W=f.w,H=f.h;if(!W)return;
      var nar=narrow(),sx=W/2-(nar?40:58),sy=H/2-24,mid=[W/2,H/2];
      if(view==='matrix'&&cat<0)sy=H/2-14;
      sweep=(s*.8)%TAU;
      list.forEach(function(t){
        var g=LAY[view](t,s),p=t.p,wrap=view==='tunnel'&&Math.abs(g[2]-p[2])>1.2;
        for(var k=0;k<3;k++)p[k]=snap||wrap?g[k]:p[k]+(g[k]-p[k])*ease(6);
        var m=view==='tunnel'?1/(1.75-p[2]*.95):view==='shield'?1/(1-p[2]*.18):1;
        t.x=mid[0]+p[0]*sx*m;t.y=mid[1]+p[1]*sy*m;
        if(view==='shield'||view==='matrix')t.x=mid[0]+p[0]*SW()*m;
        if(view==='tunnel'){t.x-=mouse.x*24*(1-m);t.y-=mouse.y*18*(1-m)}
        t.o=view==='tunnel'?Math.max(.08,Math.min(1,(p[2]+1.1)*.75))*(p[2]>.86?(1-p[2])/.14:1):1;
        if(view==='radar'){var a=Math.atan2(p[1],p[0]),d=(sweep-a+TAU*2)%TAU;t.o=.5+.5*Math.max(0,1-d/2.6)}
        t.s=view==='tunnel'?Math.min(1.35,.35+m*.75):view==='radar'?(list.length>30?.86:1):view==='map'?.88:view==='shield'||(view==='matrix'&&cat<0)?.92:1;
      });
      back(x,W,H,sx,sy,s);
      list.forEach(function(t){
        var st=t.el.style;
        st.transform='translate('+(t.x-t.w/2).toFixed(1)+'px,'+(t.y-t.h/2).toFixed(1)+'px) scale('+t.s.toFixed(3)+')';
        st.opacity=t.o.toFixed(2);st.zIndex=100+Math.round(t.p[2]*90);
      });
    }
    function back(x,W,H,sx,sy,s){
      var cx=W/2,cy=H/2,i;x.lineWidth=1;x.font='700 12px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';
      if(view==='matrix'&&cat<0){
        for(i=0;i<5;i++){var px=cx+(i-2)*.47*Math.min(sx,330);x.fillStyle=COL[i];x.fillText(T(CATS[i][0],CATS[i][1]),px,cy-.93*sy)}
      }
      if(view==='radar'){
        x.strokeStyle='#17462f';
        rings(list.length).forEach(function(r){x.beginPath();x.ellipse(cx,cy,r[0]*.9*sx,r[0]*.9*sy,0,0,TAU);x.stroke()});
        x.beginPath();x.moveTo(cx-sx,cy);x.lineTo(cx+sx,cy);x.moveTo(cx,cy-sy);x.lineTo(cx,cy+sy);x.stroke();
        for(i=0;i<26;i++){var a=sweep-i*.025;x.strokeStyle='rgba(0,255,102,'+(.5*(1-i/26)).toFixed(3)+')';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*sx,cy+Math.sin(a)*sy);x.stroke()}
      }
      if(view==='tunnel'){
        for(i=0;i<9;i++){var z=((i/9+s*.045)%1)*2-1,m=1/(1.75-z*.95);x.strokeStyle='rgba(34,224,255,'+(.05+.22*(z+1)/2).toFixed(3)+')';
          x.beginPath();x.ellipse(cx-mouse.x*24*(1-m),cy-mouse.y*18*(1-m),sx*m*.95,sy*m*.95,0,0,TAU);x.stroke()}
      }
      if(view==='shield'){
        var w=Math.min(sx,340)*1.02*Math.cos(Math.sin(s*.45)*.3+mouse.x*.35)+26,h=sy+16;
        x.strokeStyle='#0a9d4a';x.fillStyle='#00ff660a';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy-h);x.lineTo(cx+w,cy-h*.94);x.lineTo(cx+w,cy-h*.1);
        x.quadraticCurveTo(cx+w*.8,cy+h*.6,cx,cy+h);x.quadraticCurveTo(cx-w*.8,cy+h*.6,cx-w,cy-h*.1);x.lineTo(cx-w,cy-h*.94);x.closePath();x.fill();x.stroke();
      }
      if(view==='map'){
        var H2=hubs.map(function(g){var a=(g.a0+g.a1)/2;return cat>=0?[cx,cy]:[cx+Math.cos(a)*.3*sx,cy+Math.sin(a)*.34*sy]});
        var link=function(ax,ay,bx,by,c,k){x.strokeStyle=c+'40';x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();x.fillStyle=c;x.fillRect(ax+(bx-ax)*k-1.5,ay+(by-ay)*k-1.5,3,3)};
        list.forEach(function(t){var h=H2[t.c];link(h[0],h[1],t.x,t.y,COL[t.c],(s*.35+t.i*.17)%1)});
        hubs.forEach(function(g,c){if(!g.n)return;var h=H2[c];if(cat<0)link(cx,cy,h[0],h[1],COL[c],(s*.6+c*.2)%1);
          var l=T(CATS[c][0],CATS[c][1]),w=x.measureText(l).width+16;x.fillStyle='#060b0d';x.strokeStyle=COL[c];x.beginPath();x.rect(h[0]-w/2,h[1]-11,w,22);x.fill();x.stroke();x.fillStyle=COL[c];x.fillText(l,h[0],h[1])});
        if(cat<0){x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,5,0,TAU);x.fill()}
      }
    }
    function pick(t){
      cur=t;tiles.forEach(function(o){o.el.setAttribute('aria-pressed',o===t)});
      CySound.play('tick',t.c);panel();
    }
    function panel(){
      info.textContent='';
      var add=function(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;info.appendChild(e);return e};
      if(!cur){add('h3','',T('Choisissez un outil','Pick a tool'));add('p','n',T('Cliquez sur un outil pour voir les projets où je l’ai utilisé.','Click a tool to see the projects where I used it.'));return}
      var u=USED[cur.name]||[];info.style.setProperty('--c',COL[cur.c]);
      add('div','k',T(CATS[cur.c][0],CATS[cur.c][1]));add('h3','',cur.name);
      add('p','n',u.length?T('Projets liés :','Related projects:'):T('Pas encore de projet publié ici avec cet outil.','No project published here with this tool yet.'));
      u.forEach(function(id){var b=add('button','',CyProjects.title(id));b.type='button';var a=document.createElement('span');a.textContent='→';a.setAttribute('aria-hidden','true');b.appendChild(a);b.addEventListener('click',function(){CyProjects.go(id)})});
    }
    function press(bar,b){bar.querySelectorAll('button').forEach(function(o){o.setAttribute('aria-pressed',o===b)})}
    $('skViews').addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;press(this,b);view=b.dataset.v;
      root.classList.toggle('list',view==='list');
      /* la clé cachée part de l'élément visible */
      if(mitre){mitre.chip.id=view==='list'?'mitreChip':'';mitre.el.id=view==='list'?'':'mitreChip'}
      if(view==='list'){grid.querySelectorAll('.reveal').forEach(function(c){c.classList.add('in')});view='list'}else layout();
      CySound.play('tick',2);
    });
    $('skCats').addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;press(this,b);cat=+b.dataset.c;
      grid.querySelectorAll('.skill-card').forEach(function(c,i){c.style.display=cat<0||cat===i?'':'none'});
      layout();CySound.play('tick',cat+1);
    });
    if(mitre){mitre.chip.id='';mitre.el.id='mitreChip'}
    press($('skCats'),$('skCats').querySelector('[data-c="'+cat+'"]'));
    CyLang.on(function(){setTimeout(function(){panel();if(still)render(1.2,true)},0)});
    var layList=LAY;layList.list=function(t){return t.p};
    addEventListener('resize',layout);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
    layout();panel();
    scene(stage,function(s,snap){if(view!=='list')render(s,snap)});
  })();

  /* ================= FORMES DES PROJETS ================= */
  (function(){
    var N=innerWidth<861?380:620;
    /* point au hasard le long d'une suite de segments [ax,ay,az,bx,by,bz] */
    function along(segs){
      var L=segs.map(function(s){return Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])}),sum=L.reduce(function(a,b){return a+b},0);
      return function(u){var d=u*sum,i=0;while(i<L.length-1&&d>L[i]){d-=L[i];i++}var k=L[i]?d/L[i]:0,s=segs[i];return[s[0]+(s[3]-s[0])*k,s[1]+(s[4]-s[1])*k,s[2]+(s[5]-s[2])*k]};
    }
    function box(x,y,z,a,b,c){
      var o=[];[-1,1].forEach(function(i){[-1,1].forEach(function(j){
        o.push([x-a,y+i*b,z+j*c,x+a,y+i*b,z+j*c],[x+i*a,y-b,z+j*c,x+i*a,y+b,z+j*c],[x+i*a,y+j*b,z-c,x+i*a,y+j*b,z+c])})});return o;
    }
    var node=[0,1,2,3,4].map(function(i){var a=i/5*TAU-Math.PI/2;return[Math.cos(a)*.82,Math.sin(a)*.82,(i%2?.35:-.35)*(i===4?0:1)]});
    var mesh=[];node.forEach(function(a,i){node.forEach(function(b,j){if(j>i)mesh.push(a.concat(b))})});mesh=along(mesh);
    var bricks=[];for(var r=0;r<5;r++)for(var q=0;q<3;q++){
      var bx=-.6+q*.6+(r%2?.15:-.15),by=-.72+r*.36,L=bx-.26,R=bx+.26,U=by-.14,D=by+.14;
      bricks.push([L,U,0,R,U,0],[R,U,0,R,D,0],[R,D,0,L,D,0],[L,D,0,L,U,0]);
    }
    bricks=along(bricks);
    var cage=[],at=function(a,b,c){return[a*.52+b*.14,b*.6,c*.52]};
    [-1,0,1].forEach(function(a){[-1,0,1].forEach(function(b){cage.push(at(-1,a,b).concat(at(1,a,b)),at(a,-1,b).concat(at(a,1,b)),at(a,b,-1).concat(at(a,b,1)))})});
    cage=along(cage);
    var chain=along([].concat(box(-.68,-.42,0,.25,.25,.25),box(0,0,0,.25,.25,.25),box(.68,.42,0,.25,.25,.25),[[-.43,-.27,0,-.25,-.15,0],[.25,.15,0,.43,.27,0]]));
    var phone=along(box(0,0,0,.46,.88,.07).concat(box(0,0,0,.4,.72,.07)));
    var lock=along(box(0,.36,0,.58,.44,.2).concat([[0,.28,.2,0,.5,.2]]));
    var SHAPE={
      p1:function(u,i){if(i%3===0){var n=node[i%5],a=i*2.4,b=Math.acos(1-2*((i*.618)%1));return[n[0]+Math.sin(b)*Math.cos(a)*.13,n[1]+Math.sin(b)*Math.sin(a)*.13,n[2]+Math.cos(b)*.13]}return mesh(u)},
      p2:function(u,i,t){var c=cage(u),w=Math.sin(t*1.3+c[0]*3+c[1]*2)*.05;return[c[0]+w,c[1],c[2]+w]},
      p3:function(u,i,t){var k=i%7,d=((k/7+t*.07)%1),a=u*TAU*7,r=.25+.68*d;return[Math.cos(a)*r,-.85+d*1.7,Math.sin(a)*r]},
      p4:function(u,i,t){if(i%4===0){var x=u*2-1;return[x*.36,Math.sin(x*11+t*3)*.2*Math.cos(x*3),.07]}return phone(u)},
      p5:function(u,i){var a;if(i%9===0){a=i;return[.3+Math.cos(a)*.12,-.86+Math.sin(a)*.12,0]}if(u<.42)return[.3,-.74+u/.42*1.1,0];if(u<.84){a=(u-.42)/.42*Math.PI*1.08;return[-.14+.44*Math.cos(a),.36+.48*Math.sin(a),0]}a=(u-.84)/.16;return[-.57+a*.24,.26-.34*(1-Math.abs(a*2-1)*.5)+(a>.5?(a-.5)*.7:0),0]},
      p6:function(u){return chain(u)},
      p7:function(u,i,t){return bricks(u)},
      p8:function(u){var a;if(u<.5){a=u*TAU*3;return[-.52+.36*Math.cos(a),.36*Math.sin(a),0]}if(u<.8)return[-.16+(u-.5)/.3*1.08,0,0];if(u<.9)return[.62,(u-.8)*3.3,0];return[.88,(u-.9)*4,0]},
      p9:function(u,i){if(i%3===0){var a=Math.PI+u*Math.PI,s=u<.12||u>.88;return s?[(u<.5?-1:1)*.38,-.08-((u<.5?u:1-u)/.12)*.3,0]:[Math.cos(Math.PI+(u-.12)/.76*Math.PI)*.38,-.38+Math.sin(Math.PI+(u-.12)/.76*Math.PI)*.42,0]}return lock(u)}
    };
    var TINT={p1:['#00ff66','#22e0ff'],p2:['#b9c7ff','#22e0ff'],p3:['#ffb000','#ff5fa2'],p4:['#22e0ff','#00ff66'],p5:['#ff5fa2','#ffb000'],p6:['#ffb000','#00ff66'],p7:['#ff7a45','#ffb000'],p8:['#ffb000','#22e0ff'],p9:['#00ff66','#b9c7ff']};
    var thick={p5:.06,p8:.05,p9:.05,p1:.025,p7:.012,p2:.012};
    window.CyShapes={at:SHAPE,tint:TINT,thick:thick};/* repris par la vue cyberdeck */
    Object.keys(SHAPE).forEach(function(id,n){
      var card=$(id);if(!card)return;
      var c=document.createElement('canvas');c.className='pshape';c.setAttribute('aria-hidden','true');
      card.classList.add('has-shape');card.insertBefore(c,card.firstChild);
      var dots=[],j=thick[id]||.02,hot=0,over=false,i;
      for(i=0;i<N;i++){var a=Math.random()*TAU,b=Math.random()*TAU;dots.push({p:[Math.cos(a)*1.6*Math.random(),Math.sin(a)*1.6*Math.random(),Math.random()*2-1],n:[Math.cos(a)*Math.cos(b)*j,Math.sin(a)*Math.cos(b)*j,Math.sin(b)*j],u:Math.random()})}
      card.addEventListener('pointerenter',function(){over=true});card.addEventListener('pointerleave',function(){over=false});
      scene(c,function(t,snap){
        var f=fit(c),x=f.x,S=f.w*.42;hot+=((over?1:0)-hot)*ease(4);
        var yaw=Math.sin(t*.5+n)*.75+mouse.x*.5,pit=.18+mouse.y*.25,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
        for(var i=0;i<N;i++){
          var d=dots[i],g=SHAPE[id](d.u,i,t),p=d.p,puff=1+hot*.22*Math.sin(t*4+i);
          for(var k=0;k<3;k++)p[k]+=(g[k]*puff+d.n[k]*(1+hot*2)-p[k])*(snap?1:ease(5));
          var X=p[0]*cy-p[2]*sy,Z=p[0]*sy+p[2]*cy,Y=p[1]*cp-Z*sp;Z=p[1]*sp+Z*cp;
          var m=1/(1-Z*.22),r=1.35*m+hot*.5;
          x.globalAlpha=Math.max(.35,Math.min(1,.78+Z*.35));x.fillStyle=TINT[id][i%4===0?1:0];
          x.fillRect(f.w/2+X*S*m,f.h/2+Y*S*m,r*1.5,r*1.5);
        }
        x.globalAlpha=1;
      });
    });
  })();
})();
