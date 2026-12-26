/* Objets déposés par les visiteurs, ajoutés à la main après accord. Textes simples, jamais de HTML.
   { id, name, short (facultatif) nom court au survol, by, desc, submitted:'2027-01-05 18:30', approved:'2027-01-12 21:05' (heure du Maroc : mail reçu, puis mise en ligne),
     at:[x,y,z] pied de l'objet, rot, h hauteur, r rayon, el inclinaison de la vue rapprochée, top (facultatif) angle de la vue de dessus, az (facultatif) côté d'où regarde la caméra,
     song (facultatif) {sc numéro du titre sur SoundCloud, title, by, start et end en secondes : le passage joué en boucle},
     lamp (facultatif) [x,y,z,force] : d'où vient le faisceau de musée, par rapport à l'objet,
     show (facultatif) 'confetti', 'snow', 'day' (le soleil d'ALPENGLOW), 'spell' (la baguette) ou 'steam' (vapeur) : ce qui tombe autour de l'objet ouvert (show.js),
     make(k) construit l'objet avec la boîte à outils de model.js (k.box, k.cyl, k.lathe, k.tube, k.label, k.decal, k.hex…) }
   Une image s'utilise comme étiquette : k.decal(300,300,{img:'deck/guests/x.webp'}).
   Places libres (x,z) : gauche -46,11 · -44,22 ; droite aucune ; devant 4,25 · 16,26 · -8,26.
   Après tout ajout : recalculer light.webp et light-ghost.webp. */
import {messi} from './guests/messi.js';
import {tajine} from './guests/tajine.js';
import {alpenglow} from './guests/alpenglow.js';
import {jonsnow} from './guests/jonsnow.js';
import {wand} from './guests/wand.js';
export const ITEMS=[
  {id:'messi',name:'Messi',by:'Hamza Chettour',desc:'Messi on his knees after Montiel scored last penalty and won world cup',submitted:'2026-12-25 19:14',approved:'2026-12-25 20:31',song:{sc:2204169707,title:'Pa’ la Selección',by:'La T y La M',start:35,end:59},show:'confetti',at:[-36,0,1],rot:.75,h:11.6,r:5.2,el:.24,make:messi},
  {id:'tajine',name:'Tajine marocain',by:'Khalil Chettour',desc:'Un tajine marocain d\'agneau aux pruneaux',submitted:'2026-12-25 21:09',approved:'2026-12-25 22:47',song:{sc:157612339,title:'Nahla Chamae',by:'Nass El Ghiwane',start:37,end:63},show:'steam',at:[46,0,-2],rot:-.3,h:8.6,r:6,el:.6,make:tajine},
  {id:'alpenglow',name:'ALPENGLOW',by:'Soukaina',desc:'Une sculpture à double perspective : de face, une montagne de cristal irisé ; de dessus, une fleur de nacre à cinq pétales. Les arêtes de la montagne se prolongent naturellement dans les nervures d\'or rose. Une petite tente éclairée repose à son pied. Un anneau solaire représente cinq moments de lumière : FIRST GLOW, SUNRISE, ASCENT, ZENITH, AFTERGLOW. Avant même le lever du soleil, le sommet est déjà rose : c\'est l\'alpenglow.',submitted:'2026-12-26 01:35',approved:'2026-12-26 02:34',song:{sc:1119255571,title:'Kamado Tanjirou no Uta (cover)',by:'Go Shiina',start:19,end:50},show:'day',lamp:[7,44,13,1.35],at:[-48,0,-6],rot:.22,h:12.6,r:6,el:.16,top:1.24,make:alpenglow},
  {id:'jonsnow',name:'Jon Snow — Our Watch Is Ending',short:'Jon Snow',by:'Noussair Bouanani',desc:'Diorama miniature de Jon Snow (avec chapeau de diplômé et épée à pommeau loup) et Ghost dans la neige, bannière Stark « PFE IS COMING — THE FINAL SEASON » et plaque « OUR WATCH IS ENDING ». Clin d\'œil à notre dernière année en génie cyber-défense à l\'ENSA Marrakech avant le stage PFE de 2027.',submitted:'2026-12-26 01:59',approved:'2026-12-26 03:28',song:{sc:2346189170,title:'Game of Thrones, Main Title',by:'Ramin Djawadi',start:14},show:'snow',at:[57,0,-5],rot:-.24,h:13.6,r:5.8,el:.12,make:jonsnow},
  {id:'wingardium',name:'wingardium leviosarrrrr',short:'wingardium',by:'Saad Chaoulid',desc:'Dans le monde des sorciers, une baguette transforme une intention en magie. Dans mon univers, le terminal fait presque la même chose : une simple commande peut révéler des systèmes cachés, dévoiler des vulnérabilités et donner vie à des idées. L\'une appartient au monde de la magie, l\'autre à celui du code. Toutes deux sont des instruments de création, de découverte et de pouvoir. Car au fond, ce n\'est pas la baguette qui fait le sorcier, mais l\'esprit qui la maîtrise.',submitted:'2026-12-26 14:38',approved:'2026-12-26 15:36',song:{sc:35083923,title:'Dance for Me Wallis',by:'Abel Korzeniowski',start:22,end:60},show:'spell',at:[44.5,0,24],rot:-.7,az:-.9,h:15.8,r:4,el:.17,make:wand}
];
