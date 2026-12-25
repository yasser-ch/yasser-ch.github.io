/* Objets déposés par les visiteurs, ajoutés à la main après accord. Textes simples, jamais de HTML.
   { id, name, by, desc, submitted:'2027-01-05', approved:'2027-01-12',
     at:[x,y,z] pied de l'objet, rot, h hauteur, r rayon,
     make(k) construit l'objet avec la boîte à outils de model.js (k.box, k.cyl, k.lathe, k.tube, k.label, k.decal, k.hex…) }
   Une image s'utilise comme étiquette : k.decal(300,300,{img:'deck/guests/x.webp'}).
   Places libres (x,z) : gauche -46,-6 · -36,-2 · -45,10 · -44,22 ; droite 46,-4 · 47,9 · 47,22 ; devant 4,25 · 16,26 · -8,26.
   Après tout ajout : recalculer light.webp et light-ghost.webp. */
export const ITEMS=[];
