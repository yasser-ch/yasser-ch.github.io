/* Pluie de caractères en fond : lente, clairsemée, presque effacée derrière le texte. */
(function(){
  'use strict';
  var c=document.createElement('canvas'),x=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)');
  c.id='rain';c.setAttribute('aria-hidden','true');document.querySelector('.gridbg').after(c);
  var G='アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/{}#$',S=16,GAP=30,cols=[],w=0,h=0,last=0;
  var pick=function(){return G[Math.random()*G.length|0]};
  function drop(any){var n=8+Math.random()*12|0;return{y:any?Math.random()*(h/S+n)|0:-(Math.random()*24|0),n:n,every:1+(Math.random()*3|0),t:0,s:Array.from({length:n},pick)}}
  function size(){
    if(w===innerWidth&&Math.abs(h-innerHeight)<120)return;/* la barre d'adresse mobile ne relance pas tout */
    w=c.width=innerWidth;h=c.height=innerHeight;cols=[];for(var i=0;i*GAP<w;i++)cols.push(drop(true));draw();
  }
  function draw(){
    x.clearRect(0,0,w,h);x.font='14px "JetBrains Mono",monospace';x.textAlign='center';
    cols.forEach(function(d,i){for(var k=0;k<d.n;k++){var y=(d.y-k)*S;if(y<0||y>h+S)continue;x.globalAlpha=k?Math.pow(1-k/d.n,1.4)*.75:1;x.fillStyle=k?'#00d95a':'#b9ffd6';x.fillText(d.s[k],i*GAP+GAP/2,y)}});
  }
  function step(){cols.forEach(function(d,i){if(++d.t<d.every)return;d.t=0;d.y++;d.s.unshift(pick());d.s.pop();if((d.y-d.n)*S>h)cols[i]=drop()})}
  function tick(ms){
    requestAnimationFrame(tick);
    if(ms-last<130||calm.matches||document.hidden||document.documentElement.classList.contains('deck-on'))return;last=ms;step();draw();
  }
  size();addEventListener('resize',size);requestAnimationFrame(tick);
})();
