/* Présentation épurée : liste de compétences d'abord, trois projets mis en avant, détails et jeux à la demande. */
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
    c.appendChild(button('▾ Détails','▾ Details','▴ Réduire','▴ Less',function(){return c.classList.contains('open')},function(){c.classList.toggle('open')},'calm-more'));
    new MutationObserver(function(){
      if(c.classList.contains('ping')&&!c.classList.contains('open')){pr.classList.add('all');c.classList.add('open','in');painters.forEach(function(p){p()});setTimeout(function(){c.scrollIntoView({block:'center'})},60)}
    }).observe(c,{attributes:true,attributeFilter:['class']});
  });
  pr.appendChild(button('Voir les 6 autres projets','Show the other 6 projects','Afficher moins','Show fewer',function(){return pr.classList.contains('all')},function(){
    pr.classList.toggle('all');pr.querySelectorAll('.pcard').forEach(function(c){c.classList.add('in')})}));
  $('projFilters').addEventListener('click',function(e){var f=e.target.dataset.f;if(f&&f!=='all'){pr.classList.add('all');pr.querySelectorAll('.pcard').forEach(function(c){c.classList.add('in')});painters.forEach(function(p){p()})}});
  var gh=$('github');
  (gh.querySelector('.wrap')||gh).appendChild(button('Afficher les dépôts','Show repositories','Masquer les dépôts','Hide repositories',function(){return gh.classList.contains('open')},function(){gh.classList.toggle('open')}));
  /* terrain de jeu */
  var lab=document.createElement('div');lab.className='calm-lab';
  var p=document.createElement('p');painters.push(function(){p.textContent=T('Envie de jouer ? Repérez la menace et fouillez le terminal.','Fancy a game? Spot the threat and dig through the terminal.')});painters[painters.length-1]();
  lab.appendChild(p);
  lab.appendChild(button('Ouvrir le terrain de jeu','Open the playground','Fermer le terrain de jeu','Close the playground',function(){return document.body.classList.contains('calm-play')},function(){
    document.body.classList.toggle('calm-play');document.querySelectorAll('#spot .reveal,#terminal-zone .reveal').forEach(function(c){c.classList.add('in')})}));
  $('spot').before(lab);
  /* un lien vers le terminal ouvre d'abord le terrain de jeu */
  var inLab=function(h){return h==='#spot'||h==='#terminal-zone'};
  function openLab(h){if(!document.body.classList.contains('calm-play'))lab.querySelector('button').click();var t=$(h.slice(1));setTimeout(function(){t.scrollIntoView()},0)}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&inLab(a.getAttribute('href')))openLab(a.getAttribute('href'))},true);
  if(inLab(location.hash))openLab(location.hash);
})();
