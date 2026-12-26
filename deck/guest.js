/* « Laisser quelque chose » : la proposition part par e-mail (FormSubmit), rien ne s'affiche sans accord.
   Ici aussi : le nom de l'objet qui surgit au survol d'un objet et sa fiche. */
import {song} from './song.js';
const TO='https://formsubmit.co/adb8f75388854b30096141c85ba26edc',MAX=5*1024*1024;
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e};

export function guest({root,T,fx,back}){
  const add=el('button','dk-add'),tag=el('div','dk-name');add.type='button';tag.hidden=true;root.append(add,tag);
  let form=null,card=null,tune=null,soon=0,cur=null,formLang='';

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

  const date=s=>{if(!s)return'';const[d,h]=s.split(' ');return new Date(d+'T12:00:00').toLocaleDateString(T('fr-FR','en-GB'),{day:'numeric',month:'long',year:'numeric'})+(h?T(' à ',' at ')+h:'')};
  let flip=null,turn=null;
  const clear=()=>{tune&&tune.drop();tune=null;card&&card.remove();card=null};
  function make(it){
    clear();const[d,b]=dialog('~/desk/'+it.id);card=d;d.of=it;d.classList.add('dk-side');b.append(el('h2','',it.name));
    b.append(el('p','',it.desc));
    const dl=el('dl','dk-meta');for(const[k,v]of[[T('Proposé par','Submitted by'),it.by],[T('Envoyé le','Sent on'),date(it.submitted)],[T('Ajouté le','Added on'),date(it.approved)]])dl.append(el('dt','',k),el('dd','',v));
    b.appendChild(dl);flip=null;turn=null;if(it.top){flip=el('button','cy-btn dk-flip');flip.type='button';flip.onclick=()=>turn&&turn();b.appendChild(flip);side(0)}if(it.song){tune=song(it.song);b.append(tune.box)}const s=tune;d.addEventListener('close',()=>{d.of=null;
      /* avec une chanson, la fiche s'efface en même temps que le son au lieu de disparaître d'un coup */
      if(s&&s.playing()){d.inert=true;d.classList.remove('come');d.classList.add('bye');d.show();s.leave(1300,()=>d.remove())}else{s&&s.drop();d.remove()}back()});
  }
  const ours=it=>card&&card.of===it;
  /* objet à chanson : la fiche apparaît pendant que la caméra avance, la musique monte avec elle */
  function prepare(it){if(!it){if(card&&card.of)clear();return}if(!it.song)return;if(!ours(it))make(it);if(!card.open){card.classList.add('come');card.showModal();tune.arrive()}}
  function open(it,go){
    if(!ours(it))make(it);turn=go;
    if(!card.open){card.showModal();tune&&tune.arrive();fx('open')}
  }

  const side=v=>{if(flip)flip.textContent=v?T('Voir la montagne, de face','See the mountain, from the front'):T('Voir la fleur, de dessus','See the flower, from above')};
  const paint=()=>{add.textContent=T('+ Laisser quelque chose','+ Leave something')};paint();
  add.onclick=()=>{const l=T('fr','en');if(form&&formLang!==l){form.remove();form=null}if(!form){form=build();formLang=l}form.showModal();fx('open')};
  return{
    paint,open,side,prepare,song:()=>tune,loading:()=>!!tune&&tune.loading(),
    hover(it){if(it===cur)return;cur=it;tag.hidden=!it;clearTimeout(soon);if(it){/* la souris s'attarde : on prépare le lecteur, sans rien jouer */if(it.song&&!ours(it))soon=setTimeout(()=>{if(!card||!card.isConnected)make(it)},180);tag.textContent='';tag.appendChild(el('b','',it.short||it.name));fx('tick')}},
    tick(project){if(!cur)return;const[x,y]=project([cur.at[0],cur.at[1]+cur.h+.8,cur.at[2]]);const w=tag.firstChild.offsetWidth/2+8;/* l'étiquette ne sort jamais de l'écran */tag.style.transform=`translate(${Math.max(w,Math.min(root.clientWidth-w,x)).toFixed(1)}px,${y.toFixed(1)}px)`},
    dispose(){back=()=>{};clearTimeout(soon);form&&form.remove();clear()}
  };
}
