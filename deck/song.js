/* La chanson d'un objet : le mini-lecteur officiel de SoundCloud (20 px de haut), tout en bas de la fiche et toujours visible.
   Les lecteurs se chargent pendant que le bureau s'installe (guest.js) et resservent à chaque visite. Le son monte pendant que la caméra avance et s'éteint au départ. */
const FULL=45,KEY='ych_song';
let api=null;
const load=()=>api=api||new Promise((ok,no)=>{
  const s=document.createElement('script'),bad=()=>{api=null;s.remove();no(Error('song'))};
  s.src='https://w.soundcloud.com/player/api.js';s.onload=()=>window.SC&&SC.Widget?ok(SC.Widget):bad();s.onerror=bad;document.head.appendChild(s)});
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const keep=on=>{try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}};
/* on respecte le dernier choix : celui fait ici, sinon le son du site s'il a été coupé exprès */
export const wanted=()=>(get(KEY)||get('ych_music'))!=='0';
const live=new Set(),duck=(s,v)=>{v?live.delete(s):live.add(s);const c=window.CySound;c&&c.duck&&c.duck(live.size?0:1)};/* la musique du site revient quand plus aucune chanson ne joue */
const LOOK={auto_play:false,color:'#00ff66',inverse:true,visual:false,show_artwork:false,show_comments:false,show_reposts:false,show_teaser:false,show_playcount:false,hide_related:true,buying:false,sharing:false,download:false};

export function song(s){
  let told;const known=new Promise(r=>told=r);
  const box=document.createElement('div'),bar=document.createElement('iframe'),name=document.createElement('div');const start=(s.start||0)*1000;
  box.className='dk-song';bar.className='dk-sc';name.className='dk-now';name.textContent='♪ '+s.title+' · '+s.by;
  bar.title=s.title+' · '+s.by;bar.allow='autoplay; encrypted-media';bar.scrolling='no';
  box.append(name,bar);
  let p=null,vol=0,timer=0,late=0,check=0,from=0,gone=false,ready=false,here=false,playing=false,heard=false,placed=!start,used=false,held=false,leaving=false,lim=0,turning=false,again=false;
  const ramp=(to,ms,end)=>{clearInterval(timer);const a=vol,t0=performance.now();timer=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);vol=a+(to-a)*k*k*(3-2*k);p.setVolume(Math.round(vol));if(k>=1){clearInterval(timer);end&&end()}},40)};
  const drop=()=>{if(gone)return;gone=true;playing=false;told();clearInterval(timer);clearTimeout(late);clearTimeout(check);document.removeEventListener('visibilitychange',hide);duck(s,1);box.remove()};
  /* retour au calme, prêt pour la prochaine visite */
  const stop=()=>{if(gone)return;const was=playing||here&&used;here=playing=heard=leaving=held=turning=again=false;placed=!start&&!used;vol=0;clearInterval(timer);clearTimeout(late);clearTimeout(check);if(was&&p)p.pause();duck(s,1)};
  const hide=()=>{if(!ready||gone)return;if(document.hidden){held=playing;held&&p.pause()}else if(held){held=false;p.play()}};
  const go=()=>{if(ready&&here&&wanted()){used=true;p.setVolume(0);p.play()}};
  /* un clic dans le lecteur garde le clavier : on le rend à la fiche, sinon Échap ne la ferme plus */
  const back=()=>{if(document.activeElement===bar){const x=box.closest('dialog');window.focus();x&&(x.querySelector('button')||x).focus({preventScroll:true})}};
  const loop=()=>{if(gone||leaving)return;clearTimeout(check);clearInterval(timer);vol=0;p.setVolume(0);again=true;p.seekTo(start);p.play()};
  document.addEventListener('visibilitychange',hide);
  load().then(W=>{if(gone)return;/* l'adresse seulement maintenant : un lecteur prêt avant qu'on l'écoute ne jouerait jamais */bar.src='https://w.soundcloud.com/player/?url='+encodeURIComponent('https://api.soundcloud.com/tracks/'+s.sc)+'&'+new URLSearchParams(LOOK);p=W(bar);const E=W.Events;
    /* selon le pays, SoundCloud donne le titre entier ou seulement ses 30 premières secondes */
    const set=()=>{if(gone||ready)return;ready=true;clearTimeout(late);told();p.getCurrentSound(t=>{if(t)lim=Math.min(t.policy==='SNIP'?30000:t.duration||1/0,(s.end||1/0)*1000)});go()};
    p.bind(E.READY,set);
    p.bind(E.PLAY_PROGRESS,e=>{if(gone||leaving)return;if(!here&&!playing&&!held){/* survol, ou départ avant le premier son */if(!placed){placed=true;p.seekTo(start)}else if(document.activeElement!==bar)p.pause();return}
      /* le lecteur ne sait se placer qu'une fois lancé : on saute au bon passage, puis le son monte */
      if(!placed){placed=true;p.setVolume(0);p.seekTo(start);return}
      if(!playing){playing=heard=true;clearTimeout(check);if(!wanted())keep(true);duck(s,0);ramp(FULL,1300)}
      /* fin du passage, du titre ou de l'extrait : le son s'éteint, puis remonte au bon passage */
      else if(again){if(e.currentPosition<lim-4000){again=turning=false;ramp(FULL,1500)}}
      else if(lim&&!turning&&e.currentPosition>lim-1900){turning=true;ramp(0,1500,loop)}});
    p.bind(E.PAUSE,()=>{if(gone||leaving||!playing)return;clearTimeout(check);
      check=setTimeout(()=>p.isPaused(z=>{if(!z||gone||leaving)return;playing=false;vol=0;clearInterval(timer);duck(s,1);if(!held&&!document.hidden)keep(false)}),350)});
    p.bind(E.FINISH,loop);
    for(const k of[E.PLAY,E.PAUSE,E.SEEK])p.bind(k,()=>setTimeout(back,60));
    p.bind(E.ERROR,drop)}).catch(drop);
  return{box,ready:known,stop,
    /* la souris s'attarde sur l'objet : le bon passage se met en mémoire, sans un bruit */prime(){if(ready&&!gone&&!used&&!here&&!live.size&&wanted()){used=true;p.setVolume(0);p.play()}},
    /* la fiche est à l'écran : on peut jouer */arrive(){if(gone)return;here=true;from=performance.now();if(!ready)late=setTimeout(()=>ready||drop(),15000);go()},playing:()=>playing,
    /* départ : le son s'éteint pendant que la caméra recule */
    leave(ms,end){if(!playing){stop();end();return}leaving=true;ramp(0,ms,()=>{stop();end()})},drop,
    /* attend le premier son, 6 s au plus */loading:()=>here&&!gone&&!heard&&wanted()&&performance.now()-from<6000,vol:()=>vol,state:()=>gone||!ready?null:playing?1:2};
}
