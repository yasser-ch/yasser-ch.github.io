/* Écharpe du Maroc, une pièce du propriétaire du bureau : tendue au mur par deux punaises, elle pend un peu entre les deux.
   Pied de l'objet : milieu du bas, sur le mur (z = -52). Le tissu imprimé est une image à part (k.sheet). */
const T=Math.PI*2,W=40,H=7.35,hs=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* un point du tissu : u le long, v de bas en haut. Les plis partent des punaises et s'ouvrent vers le milieu. */
const cloth=(u,v)=>{const s=u*2-1,m=1-s*s,e=Math.abs(s),pin=Math.exp(-((1-e)*9+(1-v)*2.2)),x=s*W/2,
  y=2.1+v*H-1.75*m*(1+.12*(1-v))-.55*Math.max(0,e-.93)/.07*v,
  fan=Math.sin(((1-e)*6.5+(1-v)*2.1)*3.1)*Math.exp(-(1-e)*3.2)*.34,
  z=.42+.3*(1-v)*m+.26*Math.sin(u*T*3.2+v*2.2+.6)*(.35+.65*(1-v))+.13*Math.sin(u*T*7.3-v*3.1)*(1-v*.6)+fan-.24*pin+.16*Math.sin(v*5+u*9)*m;return[x,y,Math.max(.07,z)]};
const lit=(u,v)=>{const e=.004,a=cloth(u-e,v),b=cloth(u+e,v),c=cloth(u,v-e*3),d=cloth(u,v+e*3);return[...cloth(u,v),...nrm(cross(b.map((q,i)=>q-a[i]),d.map((q,i)=>q-c[i])))]};
export function scarf(k){
  if(!k.sheet)return;
  k.patch(lit,150,18,{c:k.hex(0xb8222a),r:.86,d:3.2,solid:1,dec:k.sheet(2048,376,'deck/guests/scarf.webp')});
  /* franges : elles sortent du bout puis tombent */
  for(const s of[-1,1])for(let i=0;i<30;i++){const v=(i+.5)/30,p=cloth(s>0?1:0,v),r=q=>hs(i+q,s+3)-.5,l=2.5+r(1)*.5;
    k.tube([[p[0]-s*.12,p[1],p[2]],[p[0]+s*(.55+r(2)*.2),p[1]-.18,p[2]+.1+r(3)*.2],[p[0]+s*(1.15+r(4)*.5),p[1]-.95,p[2]+.1+r(5)*.35],[p[0]+s*(1.3+r(6)*.8),p[1]-l,Math.max(.12,p[2]+r(7)*.4)]],.105,{c:k.hex(i%3?0x8f121b:0xa81a22),r:.9,n:5,seg:9,d:.7})}
  /* punaises en laiton */
  for(const u of[.022,.978]){const p=cloth(u,.93);k.at(p[0],p[1],p[2]-.02,()=>k.lathe([[.5,0],[.52,.05],[.44,.17],[.26,.27],[0,.31]],{...k.mat.brass,n:20,seg:10,d:1}),Math.PI/2)}
}
