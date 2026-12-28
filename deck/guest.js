/* « Laisser quelque chose » : la proposition part par e-mail (FormSubmit), rien ne s'affiche sans accord.
   Ici aussi : le nom de l'objet qui surgit au survol d'un objet et sa fiche. */
import * as mus from './song.js';/* une ancienne copie de song.js encore en cache : le bureau s'ouvre, sans musique */
const wanted=()=>!!mus.wanted&&mus.wanted();
const TO='https://formsubmit.co/adb8f75388854b30096141c85ba26edc',MAX=5*1024*1024;
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e};

export function guest({root,T,fx,back,items=[]}){
  const say=s=>Array.isArray(s)?T(...s):s;
  const add=el('button','dk-add'),tag=el('div','dk-name');add.type='button';tag.hidden=true;
  const ask=el('button','dk-ask','?');ask.type='button';root.append(ask,add,tag);
  let form=null,card=null,soon=0,cur=null,formLang='';

  function dialog(title){
    const d=el('dialog','cy-dlg dk-dlg'),bar=el('div','cy-dbar'),x=el('button','','✕'),body=el('div','cy-dbody');
    x.type='button';x.setAttribute('aria-label',T('Fermer','Close'));x.onclick=()=>d.close();bar.append(el('span','',title),x);d.append(bar,body);
    d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.appendChild(d);return[d,body];
  }

  function build(){
    const[d,b]=dialog('~/desk/submit.sh');
    b.appendChild(el('h2','',T('Laisser quelque chose sur le bureau','Leave something on the desk')));
    b.appendChild(el('p','',T('Un objet, un autocollant, ce que vous voulez. Je vérifie chaque proposition avant de la poser sur le bureau.','An object, a sticker, anything you like. I review every submission before it goes on the desk.')));
    const f=el('form');f.method='POST';f.action=TO;f.enctype='multipart/form-data';f.target='dkSink';
    const hidden=(n,v)=>{const i=el('input');i.type='hidden';i.name=n;i.value=v;f.appendChild(i)};
    hidden('_subject','Cyberdeck : nouvelle proposition');hidden('_template','table');hidden('_captcha','false');hidden('_next',new URL('sent.html',import.meta.url).href);
    const trap=el('input','dk-trap');trap.name='_honey';trap.tabIndex=-1;trap.autocomplete='off';f.appendChild(trap);
    const field=(name,label,tagName,max,extra)=>{const w=el('div','cy-f full'),l=el('label','',label),i=el(tagName||'input');i.id='dg_'+name.replace(/\W/g,'');i.name=name;l.htmlFor=i.id;if(max)i.maxLength=max;Object.assign(i,extra);w.append(l,i);f.appendChild(w);return i};
    field('nom',T('Votre nom (affiché à côté de l’objet)','Your name (shown next to the item)'),'input',40,{required:true,autocomplete:'name'});
    field('objet',T('Nom de l’objet','Item name'),'input',60,{required:true});
    field('description',T('Décrivez-le','Describe it'),'textarea',600,{required:true,rows:4});
    const file=field('attachment',T('Image d’inspiration ou modèle exact (facultatif, 5 Mo max)','Inspiration or exact reference image (optional, 5 MB max)'),'input',0,{type:'file',accept:'image/png,image/jpeg,image/webp,image/gif'});
    const ok=el('input');ok.type='checkbox';ok.required=true;ok.name='accord';ok.value='oui';const c=el('label','dk-ok');c.append(ok,el('span','',T('J’accepte que mon nom et la description soient affichés publiquement sur ce site.','I agree that my name and description are shown publicly on this site.')));f.appendChild(c);
    const msg=el('div','cy-err');msg.setAttribute('role','status');
    const send=el('button','cy-btn main dk-send',T('Envoyer la proposition','Send submission'));send.type='submit';
    f.append(msg,send);
    const sink=el('iframe','dk-sink');sink.name='dkSink';sink.title='';sink.setAttribute('aria-hidden','true');b.append(f,sink);
    let busy=false,timer=0;
    const done=good=>{if(!busy)return;busy=false;clearTimeout(timer);send.disabled=false;
      if(good){f.reset();fx('key');msg.textContent=T('✓ Envoyé, merci ! Il apparaîtra sur le bureau après validation.','✓ Sent, thank you! It will appear on the desk once approved.')}
      else msg.textContent=T('L’envoi n’a pas pu être confirmé. Réessayez, ou écrivez-moi par e-mail.','Sending could not be confirmed. Try again, or email me.')};
    f.addEventListener('submit',e=>{
      const x=file.files[0];if(x&&x.size>MAX){e.preventDefault();msg.textContent=T('Image trop lourde : 5 Mo maximum.','Image too large: 5 MB maximum.');return}
      busy=true;send.disabled=true;msg.textContent=T('Envoi…','Sending…');timer=setTimeout(()=>done(false),45000)});
    /* seule la page de retour, sur ce site, se laisse lire : tout le reste vaut échec */
    sink.addEventListener('load',()=>{if(!busy)return;let ok=false;try{ok=/sent\.html/.test(sink.contentWindow.location.pathname)}catch(e){}done(ok)});
    return d;
  }

  /* « ? » : le concept, en quelques lignes. Rien ne s'ouvre tout seul ; le bouton fait signe une fois, à la première visite. */
  let about=null,aboutLang='';
  function explain(){
    const[d,b]=dialog('~/desk/readme.md'),p=(h,s)=>b.append(el('h3','',h),el('p','',s)),left=items.filter(i=>!i.own),who=new Set(left.map(i=>i.by)).size,n=left.length,touch=matchMedia('(pointer:coarse)').matches;d.classList.add('dk-about');
    b.append(el('h2','',T('Bienvenue sur mon bureau','Welcome to my desk')));
    b.append(el('p','',T('C’est aussi mon portfolio : l’ordinateur au centre montre mes vrais projets, mes compétences et mon parcours.','It’s also my portfolio: the computer in the middle shows my real projects, skills and background.')));
    p(T('Et tout ce qu’il y a autour ?','And everything around it?'),T('Des visiteurs en ont laissé la plus grande partie. Chaque création est partie d’une idée envoyée depuis ce site, que j’ajoute une fois approuvée. J’y glisse aussi quelques pièces à moi. Cliquez dessus, avec le son.','Visitors left most of it. Each piece started as an idea sent through this site, which I then add once it gets approved. A few pieces are my own. Click any of them, with the sound on.'));
    p(T('À votre tour','Your turn'),T('Un objet, un autocollant, une affiche… Si votre idée est approuvée, elle rejoint le bureau avec votre nom.','An object, a sticker, a poster… If your idea is approved, it joins the desk with your name on it.'));
    const go=el('button','cy-btn main dk-send',T('+ Laisser quelque chose','+ Leave something'));go.type='button';go.onclick=()=>{d.close();add.onclick()};b.append(go);
    if(n)b.append(el('p','dk-count',T(`${n} créations laissées par ${who} visiteurs jusqu’ici`,`${n} pieces left by ${who} visitors so far`)));
    b.append(el('p','dk-keys',touch?T('Glissez pour regarder autour · touchez un écran ou un objet','Drag to look around · tap a screen or an object'):T('Glissez pour regarder autour · cliquez sur un écran ou un objet · Échap pour revenir','Drag to look around · click a screen or an object · Esc to go back')));
    return d}
  const seen=()=>{ask.classList.remove('new');try{localStorage.setItem('ych_desk_seen','1')}catch(e){}};
  ask.onclick=()=>{const l=T('fr','en');if(about&&aboutLang!==l){about.remove();about=null}if(!about){about=explain();aboutLang=l}seen();about.showModal();about.scrollTop=0;fx('open')};
  try{if(!localStorage.getItem('ych_desk_seen')){ask.classList.add('new');ask.addEventListener('animationend',seen)}}catch(e){}

  const date=s=>{if(!s)return'';const[d,h]=s.split(' ');return new Date(d+'T12:00:00').toLocaleDateString(T('fr-FR','en-GB'),{day:'numeric',month:'long',year:'numeric'})+(h?T(' à ',' at ')+h:'')};
  /* Une fiche par objet, faite une seule fois et gardée : son lecteur reste prêt d'une visite à l'autre. */
  const cards=new Map();let last=null;
  function get(it){
    if(cards.has(it.id))return cards.get(it.id);
    const[d,b]=dialog('~/desk/'+it.id),c={it,d,tune:null,turn:null,up:0,quiet:0},dl=el('dl','dk-meta'),keys=[el('dt'),el('dt'),el('dt')],vals=[el('dd','',it.by),el('dd'),el('dd')];cards.set(it.id,c);
    d.classList.add('dk-side');keys.forEach((k,i)=>dl.append(k,vals[i]));const h2=el('h2'),txt=el('p');b.append(h2,txt,dl);if(it.own){keys[1].remove();vals[1].remove()}
    const flip=it.top?el('button','cy-btn dk-flip'):null;if(flip){flip.type='button';flip.onclick=()=>c.turn&&c.turn();b.append(flip)}
    /* un dé à lancer, et ce qu'il a donné */const dice=it.roll?el('button','cy-btn dk-flip'):null,got=dice?el('p','dk-got'):null;if(dice){dice.type='button';got.setAttribute('aria-live','polite');dice.onclick=()=>{if(c.roll&&c.roll()){c.n=0;c.write()}};b.append(got,dice)}
    /* lien vers le site de la pièce */const lk=it.link?el('a','cy-btn dk-flip'):null;if(lk){lk.href=it.link[0];lk.target='_blank';lk.rel='noopener';b.append(lk)}
    if(it.song&&mus.wanted){c.tune=mus.song(it.song);b.append(c.tune.box)}
    /* bruitages : un interrupteur, le même choix que pour les chansons */
    const snd=it.fx&&mus.wanted&&!matchMedia('(prefers-reduced-motion:reduce)').matches?el('button','dk-now dk-snd'):null;if(snd){snd.type='button';snd.onclick=()=>{try{localStorage.setItem('ych_song',wanted()?'0':'1')}catch(e){}c.write()};b.append(snd)}
    c.write=()=>{if(dice){dice.textContent=T('Lancer le dé','Roll the die');dice.setAttribute('aria-disabled',!c.n);got.textContent=!c.n?T('Le dé roule…','The die is rolling…'):c.n===20?T('20 naturel !','Natural 20!'):c.n===1?T('1 naturel. Aïe.','Natural 1. Ouch.'):T('Vous avez fait ','You rolled ')+(T(0,1)&&/^(8|11|18)$/.test(c.n)?'an ':T('','a '))+c.n+'.'}if(lk)lk.textContent=say(it.link[1]);if(snd){snd.textContent='♪ '+(wanted()?T('Effets sonores : activés','Sound effects: on'):T('Effets sonores : coupés','Sound effects: off'));snd.setAttribute('aria-pressed',wanted())}h2.textContent=say(it.name);txt.textContent=say(it.desc);keys[0].textContent=it.own?T('Maître des lieux','Desk owner'):T('Proposé par','Submitted by');keys[1].textContent=T('Envoyé le','Sent on');keys[2].textContent=T('Ajouté le','Added on');vals[1].textContent=date(it.submitted);vals[2].textContent=date(it.approved);
      d.querySelector('.cy-dbar button').setAttribute('aria-label',T('Fermer','Close'));if(flip)flip.textContent=c.up?T('Voir la montagne, de face','See the mountain, from the front'):T('Voir la fleur, de dessus','See the flower, from above')};c.write();
    d.addEventListener('close',()=>{if(c.quiet){c.quiet--;return}if(card===c)card=null;
      /* avec une chanson, la fiche s'efface en même temps que le son au lieu de disparaître d'un coup */
      if(c.tune&&c.tune.playing()){d.inert=true;d.classList.remove('come');d.classList.add('bye');d.show();c.tune.leave(1300,()=>rest(c))}else{c.tune&&c.tune.stop();rest(c)}back()});
    return c;
  }
  /* rangée sans bruit : l'évènement « close » qui suit ne compte pas */
  function rest(c){c.d.classList.remove('come','bye');c.d.inert=false;if(c.d.open){c.quiet++;c.d.close()}}
  function show(c,come){if(card&&card!==c)away();rest(c);card=last=c;c.up=0;c.write();if(come)c.d.classList.add('come');c.d.showModal();c.d.querySelector('.cy-dbody').scrollTop=0;c.tune&&c.tune.arrive()}
  function away(){const c=card;card=null;if(c){c.tune&&c.tune.stop();rest(c)}}
  /* objet à chanson : la fiche apparaît pendant que la caméra avance, la musique monte avec elle */
  function prepare(it){if(!it)return away();if(it.song&&!(card&&card.it===it))show(get(it),true)}
  function open(it,go,roll){const c=get(it);c.turn=go;c.roll=roll;if(it.roll&&card!==c)c.n=0;if(card!==c){show(c);fx('open')}}
  /* les lecteurs se chargent ensemble pendant l'écran de chargement ; rien ne joue. Son coupé ou données économisées : on attend le survol. */
  let warming=null;
  function warm(items){const n=navigator.connection;if(!wanted()||n&&n.saveData)return;const l=items.filter(i=>i.song).map(i=>get(i).tune),late=new Promise(r=>setTimeout(r,12000));if(!l.length)return;
    warming=Promise.race([late,Promise.all(l.map(t=>t.ready))]).then(()=>{warming=null;/* un titre lancé en silence puis arrêté : le moteur audio de SoundCloud est chargé pour tous */l[0].prime()})}
  /* l'écran de chargement les attend un peu, jamais longtemps */
  const settled=ms=>Promise.race([warming,new Promise(r=>setTimeout(r,ms))]);

  const side=v=>{if(card){card.up=v;card.write()}};
  const paint=()=>{add.textContent=T('+ Laisser quelque chose','+ Leave something');ask.setAttribute('aria-label',T('À propos de ce bureau','About this desk'));cards.forEach(c=>c.write())};paint();
  add.onclick=()=>{const l=T('fr','en');if(form&&formLang!==l){form.remove();form=null}if(!form){form=build();formLang=l}form.showModal();fx('open')};
  return{
    paint,open,side,rolled(it,n){const c=get(it);c.n=n;c.write()},prepare,warm,busy:()=>!!warming,settled,song:()=>last&&last.tune,loading:()=>!!card&&!!card.tune&&card.tune.loading(),
    hover(it){if(it===cur)return;cur=it;tag.hidden=!it;clearTimeout(soon);if(it){/* la souris s'attarde : on prépare le lecteur, sans rien jouer */if(it.song)soon=setTimeout(()=>{const s=get(it).tune;s&&s.prime()},140);tag.textContent='';tag.appendChild(el('b','',say(it.short||it.name)));fx('tick')}},
    tick(project){if(!cur)return;const[x,y]=project([cur.at[0],cur.at[1]+(cur.wall?3:cur.h+.8),cur.at[2]]);const w=tag.firstChild.offsetWidth/2+8;/* l'étiquette ne sort jamais de l'écran */tag.style.transform=`translate(${Math.max(w,Math.min(root.clientWidth-w,x)).toFixed(1)}px,${(x>root.clientWidth-200?Math.max(92,y):y).toFixed(1)}px)`},
    dispose(){back=()=>{};clearTimeout(soon);form&&form.remove();about&&about.remove();cards.forEach(c=>{c.tune&&c.tune.drop();c.d.remove()});cards.clear()}
  };
}
