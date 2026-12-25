/* Présentation épurée : liste de compétences d'abord, trois projets mis en avant. */
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i)};
  var T=CyLang.T;
  var painters=[];
  function button(fr,en,fr2,en2,isOpen,toggle,cls){
    var b=document.createElement('button');b.type='button';b.className=cls||'calm-btn';
    var paint=function(){b.textContent=isOpen()?T(fr2,en2):T(fr,en);b.setAttribute('aria-expanded',isOpen())};
    b.addEventListener('click',function(){toggle();paint()});painters.push(paint);paint();return b;
  }
  CyLang.on(function(){painters.forEach(function(p){p()})});
  /* compétences : liste d'abord */
  var sk=$('skills'),list=document.querySelector('#skViews [data-v="list"]'),matrix=document.querySelector('#skViews [data-v="matrix"]');
  list.click();
  sk.appendChild(button('Explorer en 3D','Explore in 3D','Revenir à la liste','Back to the list',function(){return sk.classList.contains('calm-explore')},function(){
    var on=sk.classList.toggle('calm-explore');sk.classList.remove('calm-info');(on?matrix:list).click()}));
  sk.querySelector('.skills-grid').addEventListener('click',function(e){if(e.target.classList.contains('chip'))sk.classList.add('calm-info')});
  /* projets : trois mis en avant, détails à la demande */
  var pr=$('projects');
  document.querySelectorAll('.pcard').forEach(function(c){
    if(/^p[4-9]$/.test(c.id))c.classList.add('calm-extra');
    new MutationObserver(function(){
      if(c.classList.contains('ping')&&!c.getClientRects().length){pr.classList.add('all');c.classList.add('in');painters.forEach(function(p){p()});setTimeout(function(){c.scrollIntoView({block:'center'})},60)}
    }).observe(c,{attributes:true,attributeFilter:['class']});
  });
  pr.appendChild(button('Voir les 6 autres projets','Show the other 6 projects','Afficher moins','Show fewer',function(){return pr.classList.contains('all')},function(){
    pr.classList.toggle('all');pr.querySelectorAll('.pcard').forEach(function(c){c.classList.add('in')})}));
  $('projFilters').addEventListener('click',function(e){var f=e.target.dataset.f;if(f&&f!=='all'){pr.classList.add('all');pr.querySelectorAll('.pcard').forEach(function(c){c.classList.add('in')});painters.forEach(function(p){p()})}});
  /* vue cyberdeck : chargée seulement si on y entre */
  var cta=document.querySelector('.hero-cta'),dk=document.createElement('button');dk.type='button';dk.id='deckBtn';dk.className='deck-in';
  painters.push(function(){dk.textContent=T('Entrer dans le cyberdeck','Enter the cyberdeck')});painters[painters.length-1]();cta.after(dk);
  var enter=function(to,reveal){
    if(dk.disabled)return;dk.disabled=true;
    if(!$('deckCss')){var l=document.createElement('link');l.id='deckCss';l.rel='stylesheet';l.href='deck/deck.css';document.head.appendChild(l)}
    import('./deck/deck.js').then(function(d){window.CyDeck=d;return d.open(to,reveal)}).catch(function(e){console.warn(e);dk.textContent=T('La 3D n’est pas disponible sur cet appareil','3D is not available on this device')}).then(function(){dk.disabled=false});
  };
  dk.addEventListener('click',function(){enter()});
  /* édition ghost : la récompense des cinq clés, et une commande secrète du terminal */
  var inDeck=function(){return window.CyDeck&&CyDeck.isOpen()&&CyDeck.api().ghost?CyDeck.api():null};
  window.CyGhost={
    enter:function(){localStorage.setItem('ych_deck','ghost');var d=inDeck();d?d.ghost(true):enter()},
    reveal:function(){var d=inDeck();d?d.ghost(true,true):enter(null,true)}
  };
  CMDS.ghost=function(){
    var n=JSON.parse(localStorage.getItem('ych_keys')||'[]').length;
    if(localStorage.getItem('ych_theme_unlocked')!=='1')return print('<span class="m">'+n+'/5 keys.</span> <span class="d">Something is still locked in here.</span>');
    print('<span class="c">switching shell...</span>');var d=inDeck();setTimeout(function(){d?d.ghost():CyGhost.enter()},500);
  };
  addEventListener('deckclose',function(){setTimeout(function(){dk.focus({preventScroll:true})},0)});
  var hash=function(){var h=location.hash.match(/^#deck(?:-(\w+))?$/);if(h)enter(h[1])};addEventListener('hashchange',hash);hash();
})();
