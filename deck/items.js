/* Objets déposés par les visiteurs, ajoutés à la main après accord. Textes simples, jamais de HTML.
   { id, name, by, desc, submitted:'2027-01-05', approved:'2027-01-12',
     at:[x,y,z] pied de l'objet, rot, h hauteur, r rayon, el inclinaison de la vue rapprochée,
     make(k) construit l'objet avec la boîte à outils de model.js (k.box, k.cyl, k.lathe, k.tube, k.label, k.decal, k.hex…) }
   Une image s'utilise comme étiquette : k.decal(300,300,{img:'deck/guests/x.webp'}).
   Places libres (x,z) : gauche -46,-6 · -36,-2 · -45,10 · -44,22 ; droite 46,-4 · 47,9 · 47,22 ; devant 4,25 · 16,26 · -8,26.
   Après tout ajout : recalculer light.webp et light-ghost.webp. */
import {messi} from './guests/messi.js';
export const ITEMS=[
  {id:'messi',name:'Messi',by:'Hamza',desc:'Messi on his knees after Montiel scored last penalty and won world cup',submitted:'2026-12-25',approved:'2026-12-25',at:[-36,0,1],rot:.75,h:11.6,r:5.2,el:.24,make:messi}
];
