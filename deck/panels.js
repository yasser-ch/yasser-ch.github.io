/* Contenu lisible posé sur les dalles : cloné depuis la page, donc une seule source à maintenir. */
import {shape} from './screens.js';
const all=(q,r=document)=>[...r.querySelectorAll(q)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
export function panels({T,fx,go,root}){
  const P={sel:99,tabs:{main:0,right:0},chip:null};let art=null,home=null,artT=0;
  const clean=n=>{const c=n.cloneNode(true);[c,...all('*',c)].forEach(e=>{e.removeAttribute('id');e.classList.remove('reveal','in','ping','calm-extra','has-shape');e.style.transitionDelay=''});all('.pshape',c).forEach(e=>e.remove());return c};
  /* les boutons du clone déclenchent ceux de la page */
  const relay=(c,o)=>{const a=all('button,a[href^="#"],a[href^="javascript"],[data-meet],[data-cv]',c),b=all('button,a[href^="#"],a[href^="javascript"],[data-meet],[data-cv]',o);a.forEach((e,i)=>{e.removeAttribute('onclick');e.addEventListener('click',v=>{v.preventDefault();if((e.getAttribute('href')||'')==='#terminal-zone'){go('term');setTimeout(()=>{const f=document.getElementById('ltInput');f.value='scan http://secure-paypa1.account.verify-login.info-update.com/signin'},300);return}b[i].click()})})};
  function tabs(id,names,draw,pan){const h=el('div','dk-tabs');h.setAttribute('role','tablist');const body=el('div','dk-body');names.forEach((n,i)=>{const b=el('button','',n);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{P.tabs[id]=i;fx('tick');paint()};h.appendChild(b)});pan.append(h,body);
    function paint(){[...h.children].forEach((b,i)=>b.setAttribute('aria-selected',i===P.tabs[id]));art=null;body.textContent='';body.className='dk-body';body.scrollTop=0;draw[P.tabs[id]](body)}paint();return paint}
  function split(cards,key,body){body.classList.add('split');const list=el('div','dk-list'),det=el('div','dk-det');body.append(list,det);let i=P[key]<cards.length?P[key]:0;
    const show=(n,first)=>{i=P[key]=n;[...list.children].forEach((b,j)=>b.setAttribute('aria-current',j===n));det.textContent='';det.scrollTop=0;const c=clean(cards[n]);relay(c,cards[n]);
      if(window.CyShapes&&CyShapes.at[cards[n].id]){const a=el('canvas','dk-art');a.width=a.height=440;a.setAttribute('aria-hidden','true');det.appendChild(a);art={x:a.getContext('2d'),id:cards[n].id}}else art=null;
      det.append(...c.childNodes);if(!first)fx('tick',n%5)};
    cards.forEach((c,j)=>{const b=el('button','','<i>'+String(j+1).padStart(2,'0')+'</i><span></span>');b.type='button';b.lastChild.textContent=c.querySelector('h3').textContent.replace(/ [—–-] .*/,'');b.onclick=()=>show(j);list.appendChild(b)});show(i,true);
    const cur=list.children[i];requestAnimationFrame(()=>cur.scrollIntoView&&(list.scrollTop=cur.offsetTop-list.clientHeight/2,list.scrollLeft=cur.offsetLeft-list.clientWidth/2))}
  const whole=(qs)=>body=>qs.forEach(q=>all(q).forEach(o=>{const c=clean(o);relay(c,o);body.appendChild(c)}));
  const E={
    main(pan){tabs('main',[T('Projets','Projects'),T('Personnels','Personal'),'GitHub','Cyber Brief'],[b=>split(all('#projects .pcard'),'sel',b),b=>split(all('#personal .pcard'),'side',b),whole(['#ghGrid']),whole(['#briefGrid'])],pan)},
    right(pan){tabs('right',[T('Expérience','Experience'),T('Formation','Education'),'Certifications'],[whole(['#experience .xp-grid','#experience .ctf','#experience .ctf-photos']),whole(['#education > .tl','#education .langs']),whole(['#certs .cert-grid'])],pan)},
    left(pan){pan.appendChild(el('h2','dk-h',T('Compétences','Skills')));const note=el('p','dk-note',T('Choisissez un outil : ses projets s’affichent ici.','Pick a tool: its projects show up here.')),box=el('div','dk-body');pan.append(box,note);note.setAttribute('aria-live','polite');
      const pj=all('#projects .pcard'),norm=s=>s.toLowerCase().replace(/[^a-z0-9& ]/g,' ').split(' ').filter(w=>w.length>2&&!['siem','ids','ips','stack','suite','soar','vpn','css','html'].includes(w));
      all('#skills .skill-card').forEach(o=>{const s=el('section');s.appendChild(el('h3','',(o.querySelector('h3 span[data-fr]')||o.querySelector('h3')).innerHTML));const d=el('div','chips');
        all('.chip',o).forEach(ch=>{const b=el('button','chip');b.type='button';b.textContent=ch.textContent;b.onclick=()=>{fx('tick');if(ch.id==='mitreChip')window.mitreClick();all('.chip',box).forEach(q=>q.setAttribute('aria-pressed',q===b));
          const w=norm(ch.textContent),hit=pj.filter(p=>{const t=[...all('.chip',p).map(c=>c.textContent),p.querySelector('p').textContent].join(' ').toLowerCase();return w.length&&w.some(k=>new RegExp('(^|[^a-z0-9])'+k+'($|[^a-z0-9])').test(t))});
          note.textContent='';if(!hit.length){note.textContent=ch.textContent+' : '+T('utilisé en labs et en CTF, hors des projets listés.','used in labs and CTFs, outside the listed projects.');return}
          note.append(ch.textContent+' → ');hit.forEach(p=>{const g=el('button','dk-go');g.type='button';g.textContent=p.querySelector('h3').textContent.replace(/ [—–-] .*/,'');g.onclick=()=>{P.pick(p.id);go('main')};note.appendChild(g)})};d.appendChild(b)});s.appendChild(d);box.appendChild(s)})},
    contact(pan){pan.appendChild(el('h2','dk-h',T('Stage PFE · février 2027','Final-year internship · February 2027')));const o=document.querySelector('#contact .contact-links'),c=clean(o);relay(c,o);all('a[href^="mailto"]',c).forEach(a=>a.textContent='✉ E-mail');pan.appendChild(c);
      const cp=all('.cy-copy',c)[0];cp&&cp.addEventListener('click',()=>{const t=cp.textContent;cp.textContent=T('✓ Copié','✓ Copied');setTimeout(()=>cp.textContent=t,1600)})},
    /* le vrai terminal de la page déménage ici le temps de la visite */
    term(pan){const b=document.getElementById('ltBody');home=document.createComment('terminal');b.before(home);pan.appendChild(b);requestAnimationFrame(()=>{b.scrollTop=b.scrollHeight;if(matchMedia('(hover:hover)').matches)document.getElementById('ltInput').focus({preventScroll:true})})}
  };
  P.enter=(id,pan)=>E[id](pan);
  P.leave=(id,pan)=>{art=null;if(id==='term'&&home){home.replaceWith(document.getElementById('ltBody'));home=null}pan.classList.remove('in');if(root.contains(document.activeElement)&&pan.contains(document.activeElement))root.focus({preventScroll:true})};
  P.pick=id=>{const i=all('#projects .pcard').findIndex(c=>c.id===id);if(i>=0){P.sel=i;P.tabs.main=0}else{const j=all('#personal .pcard').findIndex(c=>c.id===id);if(j>=0){P.side=j;P.tabs.main=1}}};
  P.tab=(id,i)=>{P.tabs[id]=i};
  P.tick=t=>{if(!art||t-artT<.033)return;artT=t;art.x.clearRect(0,0,440,440);shape(art.x,art.id,220,220,172,t,700,3.2)};
  return P}
