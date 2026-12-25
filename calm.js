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
})();
