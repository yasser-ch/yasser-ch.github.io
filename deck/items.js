/* Objets déposés par les visiteurs, ajoutés à la main après accord. Textes simples, jamais de HTML.
   { id, name, short (facultatif) nom court au survol, by, desc, submitted:'2027-01-05 18:30', approved:'2027-01-12 21:05' (heure du Maroc : mail reçu, puis mise en ligne),
     at:[x,y,z] pied de l'objet, rot, h hauteur, r rayon, el inclinaison de la vue rapprochée, top (facultatif) angle de la vue de dessus, az (facultatif) côté d'où regarde la caméra,
     song (facultatif) {sc numéro du titre sur SoundCloud, title, by, start et end en secondes : le passage joué en boucle},
     lamp (facultatif) [x,y,z,force] : d'où vient le faisceau de musée, par rapport à l'objet,
     show (facultatif) 'confetti', 'snow', 'day' (le soleil d'ALPENGLOW), 'spell' (la baguette) 'steam' (vapeur) ou 'die' (le d20 roule) : ce qui tombe autour de l'objet ouvert (show.js),
     make(k) construit l'objet avec la boîte à outils de model.js (k.box, k.cyl, k.lathe, k.tube, k.label, k.decal, k.hex…) }
   wall (facultatif) : affiche au mur, pointée comme un rectangle de 2r par h (guests/scarf.js),
   link (facultatif) [adresse, texte du bouton],
   roll (facultatif) : un bouton relance la scène, la fiche donne le résultat,
   up (facultatif) : la caméra vise plus haut, pour laisser hors du cadre ce qui est posé devant,
   own (facultatif) : une pièce du propriétaire du bureau, hors du compte des visiteurs ; ses textes peuvent être [français, anglais],
   Une image s'utilise comme étiquette : k.decal(300,300,{img:'deck/guests/x.webp'}).
   Places libres (x,z) : gauche -46,11 (cache ALPENGLOW) ; droite aucune (l'Anneau tient la dernière) ; devant 4,25 · 16,26 · -8,26.
   Après tout ajout : recalculer light.webp et light-ghost.webp. */
import {messi} from './guests/messi.js';
import {tajine} from './guests/tajine.js';
import {alpenglow} from './guests/alpenglow.js';
import {jonsnow} from './guests/jonsnow.js';
import {wand} from './guests/wand.js';
import {guardian} from './guests/guardian.js';
import {ring} from './guests/ring.js';
import {hero,STEPS} from './guests/hero.js';
import {scarf} from './guests/scarf.js';
import {aldemere} from './guests/aldemere.js';
export const ITEMS=[
  {id:'messi',name:'Messi',by:'Hamza Chettour',desc:'Messi on his knees after Montiel scored last penalty and won world cup',submitted:'2026-12-25 19:14',approved:'2026-12-25 20:31',song:{sc:2204169707,title:'Pa’ la Selección',by:'La T y La M',start:35,end:59},show:'confetti',at:[-36,0,1],rot:.75,h:11.6,r:5.2,el:.24,make:messi},
  {id:'tajine',name:'Tajine marocain',by:'Khalil Chettour',desc:'Un tajine marocain d\'agneau aux pruneaux',submitted:'2026-12-25 21:09',approved:'2026-12-25 22:47',song:{sc:157612339,title:'Nahla Chamae',by:'Nass El Ghiwane',start:37,end:63},show:'steam',at:[46,0,-2],rot:-.3,h:8.6,r:6,el:.6,make:tajine},
  {id:'alpenglow',name:'ALPENGLOW',by:'Soukaina',desc:'Une sculpture à double perspective : de face, une montagne de cristal irisé ; de dessus, une fleur de nacre à cinq pétales. Les arêtes de la montagne se prolongent naturellement dans les nervures d\'or rose. Une petite tente éclairée repose à son pied. Un anneau solaire représente cinq moments de lumière : FIRST GLOW, SUNRISE, ASCENT, ZENITH, AFTERGLOW. Avant même le lever du soleil, le sommet est déjà rose : c\'est l\'alpenglow.',submitted:'2026-12-26 01:35',approved:'2026-12-26 02:34',song:{sc:1119255571,title:'Kamado Tanjirou no Uta (cover)',by:'Go Shiina',start:19,end:50},show:'day',lamp:[7,44,13,1.35],at:[-48,0,-6],rot:.22,h:12.6,r:6,el:.16,az:-.1,top:1.24,make:alpenglow},
  {id:'jonsnow',name:'Jon Snow — Our Watch Is Ending',short:'Jon Snow',by:'Noussair Bouanani',desc:'Diorama miniature de Jon Snow (avec chapeau de diplômé et épée à pommeau loup) et Ghost dans la neige, bannière Stark « PFE IS COMING — THE FINAL SEASON » et plaque « OUR WATCH IS ENDING ». Clin d\'œil à notre dernière année en génie cyber-défense à l\'ENSA Marrakech avant le stage PFE de 2027.',submitted:'2026-12-26 01:59',approved:'2026-12-26 03:28',song:{sc:2346189170,title:'Game of Thrones, Main Title',by:'Ramin Djawadi',start:14},show:'snow',at:[57,0,-5],rot:-.24,h:13.6,r:5.8,el:.12,make:jonsnow},
  {id:'wingardium',name:'wingardium leviosarrrrr',short:'wingardium',by:'Saad Chaoulid',desc:'Dans le monde des sorciers, une baguette transforme une intention en magie. Dans mon univers, le terminal fait presque la même chose : une simple commande peut révéler des systèmes cachés, dévoiler des vulnérabilités et donner vie à des idées. L\'une appartient au monde de la magie, l\'autre à celui du code. Toutes deux sont des instruments de création, de découverte et de pouvoir. Car au fond, ce n\'est pas la baguette qui fait le sorcier, mais l\'esprit qui la maîtrise.',submitted:'2026-12-26 14:38',approved:'2026-12-26 15:36',song:{sc:35083923,title:'Dance for Me Wallis',by:'Abel Korzeniowski',start:22,end:60},show:'spell',at:[44.5,0,24],rot:-.7,az:-.9,h:15.8,r:4,el:.17,make:wand},
  {id:'guardian',name:'THE LAST GUARDIAN',short:'The Last Guardian',by:'Mohamed Ait Ourajli',desc:'A majestic Minecraft armor stand featuring a full set of Netherite armor decorated with elegant Diamond, Gold, or Lapis Lazuli armor trims, holding either a Netherite Sword or a Trident in its main hand and a Totem of Undying in its offhand. Displayed on a polished blackstone pedestal with subtle gold and blue accents, soul lanterns, and a dark, mysterious atmosphere, giving it the appearance of a legendary warrior guarding an ancient treasure.',submitted:'2026-12-26 23:46',approved:'2026-12-27 01:24',at:[-40.5,0,21.5],rot:.4,h:12.2,r:5.4,el:.16,show:'totem',fx:1,make:guardian},
  {id:'hero',name:'From zero to Hero',by:'Salah eddine bouaanane',desc:'Un petit pion d\'échecs sculpté qui contemple son reflet majestueux de Reine dans un miroir gothique ancien, au bout d\'un long chemin pavé. Une sculpture miniature sur socle qui rappelle que chaque grand parcours commence au plus bas : « From zero to hero ».',submitted:'2026-12-27 19:57',approved:'2026-12-27 20:46',show:'hero',fx:1,lamp:[12,34,30,1.45],steps:STEPS,home:STEPS[0],at:[-26.5,0,23],rot:.12,h:10.4,r:4.8,el:.42,gem:1,make:hero},
  {id:'ring',name:'One root to rule them all',short:['L’Anneau','The Ring'],own:true,by:'Yasser Chettour',desc:'One Root to rule them all, One Root to find them all, One Root to bring them all, and in the matrix bind them',approved:'2026-12-27',song:{sc:1797948691,title:'The One Ring Theme',by:'Howard Shore',start:0,end:75},show:'ring',at:[31.5,0,-3.5],rot:0,h:4.6,r:2.7,el:.34,az:-.16,up:1,gem:1,make:ring},
  {id:'maroc',name:['Écharpe du Maroc','Morocco scarf'],own:true,wall:1,by:'Yasser Chettour',desc:'Dima Mghrib',approved:'2026-12-28',at:[-41.5,25.6,-51.95],rot:0,h:9.6,r:21.6,el:.36,az:.05,lamp:[8,24,48,.5],make:scarf},
  {id:'aldemere',name:'Conquest of Aldemere',own:true,by:'Yasser Chettour',desc:['Le jeu que je développe : une aventure fantastique en pixel art où chaque choix risqué se joue au d20.','The game I’m developing: a pixel art fantasy adventure where every risky choice is settled by a d20.'],link:['https://yasser-ch.github.io/aldemere/',['Ouvrir le livre d’Aldemere ↗','Open the book of Aldemere ↗']],approved:'2026-12-28',at:[71,0,-41],rot:-.12,h:19.6,r:9.8,el:.12,az:.05,lamp:[-12,34,34,1],show:'die',roll:1,fx:1,make:aldemere}
];
