/* Choix du CV, proposition d'entretien, copie de l'e-mail, filtres de projets. */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  var isEn=function(){return document.documentElement.lang==='en'};
  var T=function(fr,en){return isEn()?en:fr};
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAIL='yasserchettour02@gmail.com';
  var fx=function(name,arg){if(window.CySound)CySound.play(name,arg)};
  /* setLang() change l'attribut lang puis réécrit les textes : on passe après lui */
  var langHooks=[];
  new MutationObserver(function(){langHooks.forEach(function(f){f()})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.CyLang={T:T,on:function(f){langHooks.push(f)}};

  /* ---- fenêtres ---- */
  document.querySelectorAll('.cy-dlg').forEach(function(d){
    d.querySelector('[data-close]').addEventListener('click',function(){d.close()});
    d.addEventListener('click',function(e){if(e.target===d)d.close()});
  });
  function open(d){d.showModal();fx('open')}
  document.querySelectorAll('[data-cv]').forEach(function(a){
    a.addEventListener('click',function(e){e.preventDefault();open($('cvDlg'))});
  });
  $('cvDlg').querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){$('cvDlg').close()},250)})});
  if(typeof CMDS!=='undefined')CMDS.cv=function(){
    print('<span class="c">⇩</span> '+T('choisis la version : français ou anglais','pick a version: French or English'));
    open($('cvDlg'));
  };

  /* ---- copie ---- */
  function copy(text,btn,fr,en){
    var done=function(ok){
      btn.textContent=ok?T('✓ Copié','✓ Copied'):T('Copie impossible','Copy failed');
      fx('tick');clearTimeout(btn._t);
      btn._t=setTimeout(function(){btn.textContent=T(fr,en)},1800);
    };
    if(!navigator.clipboard)return done(false);
    navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(false)});
  }
  $('copyMail').addEventListener('click',function(){copy(MAIL,this,this.dataset.fr,this.dataset.en)});

  /* ---- entretien ---- */
  var dlg=$('meetDlg'),day=$('mDate'),hour=$('mTime'),len=$('mLen'),who=$('mName'),msg=$('mMsg'),err=$('mErr');
  var zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
  var pad=function(n){return String(n).padStart(2,'0')};
  function labels(){$('mZone').textContent=T('Heure locale : ','Local time: ')+zone.replace(/_/g,' ');err.textContent=''}
  langHooks.push(labels);labels();
  document.querySelectorAll('[data-meet]').forEach(function(b){b.addEventListener('click',function(){
    var n=new Date();day.min=n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate());
    err.textContent='';open(dlg);
  })});
  [day,hour].forEach(function(i){i.addEventListener('input',function(){err.textContent='';i.removeAttribute('aria-invalid')})});
  function draft(){
    var fail=function(el,t){err.textContent=t;el.setAttribute('aria-invalid','true');el.focus();return null};
    err.textContent='';
    if(!day.value)return fail(day,T('Choisissez une date.','Choose a date.'));
    if(!hour.value)return fail(hour,T('Choisissez une heure.','Choose a time.'));
    var start=new Date(day.value+'T'+hour.value);
    if(isNaN(start)||start<new Date())return fail(day,T('Ce créneau est déjà passé.','That time has already passed.'));
    var end=new Date(start.getTime()+len.value*60000);
    var when=start.toLocaleString(isEn()?'en-GB':'fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
    var name=who.value.trim(),note=msg.value.trim();
    return{start:start,end:end,
      subject:T('Proposition d’entretien – Stage PFE','Interview proposal – Final-year internship')+(name?' – '+name:''),
      body:T('Bonjour Yasser,\n\nJe vous propose un entretien :\n','Hello Yasser,\n\nI would like to suggest an interview:\n')+
        '• '+when+' ('+zone+')\n• '+len.value+' min\n'+(note?'\n'+note+'\n':'')+
        T('\nCe créneau vous convient-il ?\n\nCordialement,\n','\nDoes this time suit you?\n\nBest regards,\n')+name};
  }
  /* heure locale + ctz : Google fait la conversion pour chacun */
  var stamp=function(d){return''+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00'};
  var q=encodeURIComponent;
  $('mMail').addEventListener('click',function(){var d=draft();if(d)location.href='mailto:'+MAIL+'?subject='+q(d.subject)+'&body='+q(d.body.replace(/\n/g,'\r\n'))});
  $('mGmail').addEventListener('click',function(){var d=draft();if(d)window.open('https://mail.google.com/mail/?view=cm&fs=1&to='+q(MAIL)+'&su='+q(d.subject)+'&body='+q(d.body),'_blank','noopener')});
  $('mCal').addEventListener('click',function(){var d=draft();if(d)window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text='+q(d.subject)+'&details='+q(d.body)+'&dates='+stamp(d.start)+'/'+stamp(d.end)+(zone?'&ctz='+q(zone):'')+'&add='+q(MAIL),'_blank','noopener')});
  $('mCopy').addEventListener('click',function(){var d=draft();if(d)copy(d.subject+'\n\n'+d.body,this,this.dataset.fr,this.dataset.en)});

  /* ---- filtres de projets ---- */
  var cards=[].slice.call(document.querySelectorAll('#projects .pcard')),bar=$('projFilters'),count=$('projCount'),active='all';
  function filter(cat){
    active=cat;var n=0;
    cards.forEach(function(c){var on=cat==='all'||(' '+c.dataset.cat+' ').indexOf(' '+cat+' ')>=0;c.hidden=!on;if(on){n++;c.classList.add('in')}});
    bar.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===cat)});
    count.textContent=n+' / '+cards.length;
  }
  bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b){filter(b.dataset.f);fx('tick')}});
  filter('all');
  window.CyProjects={
    title:function(id){var c=$(id);return c?c.querySelector('h3').textContent:''},
    go:function(id){
      var c=$(id);if(!c)return;
      if(c.hidden)filter('all');
      c.classList.add('in');
      c.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});
      c.classList.add('ping');setTimeout(function(){c.classList.remove('ping')},2200);
    }
  };
})();
