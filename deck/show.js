/* Mise en scène d'un objet ouvert : ce qui tombe autour de lui. Tout est calculé sur la carte graphique à partir du temps, rien n'est stocké.
   day : le soleil d'ALPENGLOW fait le tour de son anneau, la lumière change avec lui. Une journée dure 31 s, comme le passage de sa chanson.
   spell : la baguette lance son sort, une lueur monte jusqu'à la pointe et les objets voisins s'élèvent. steam : le tajine vient d'être servi.
   totem : le gardien tombe, son Totem d'immortalité le sauve. Une seule fois, puis restent les flammes des âmes.
   confetti : ciel, blanc et or, qui voltigent, se posent sur le bureau puis s'effacent. snow : une petite tempête, avec des rafales. */
/* étapes : angle sur l'anneau, soleil (force, couleur), lampe de musée (force, couleur), cime, centre de la légende par rapport à l'astre */
const DAY=[
  {a:193,k:1,c:[1,.52,.4],f:.6,t:[1,.58,.66],p:[2.1,.62,.72],l:[-1.75,-.06]},
  {a:166,k:1.1,c:[1,.62,.26],f:.8,t:[1,.68,.36],p:[1.7,.85,.42],l:[-1.26,.08]},
  {a:132,k:1.15,c:[1,.8,.48],f:1,t:[1,.9,.72],p:[1.1,.72,.45],l:[-1.16,.08]},
  {a:90,k:1.2,c:[1,.95,.84],f:1.15,t:[1,.98,.95],p:[.75,.64,.56],l:[0,.62]},
  {a:-20,k:1,c:[1,.4,.52],f:.62,t:[.74,.45,1],p:[1.5,.42,1.1],l:[1.48,-.1]},
  {a:-93,k:0,c:[.5,.3,.9],f:.34,t:[.45,.45,1],p:[.4,.3,.95],l:[0,0]}/* nuit : le soleil passe sous l'horizon */],
  STOP=2.4,WALK=3.4,NIGHT=2.7,LOOP=5*STOP+4*WALK+2*NIGHT;
const mix=(a,b,t)=>a+(b-a)*t,ss=t=>t*t*(3-2*t);
function day(it,T){
  T=Math.max(0,T)%LOOP;let i=0,q=0;
  for(;i<6;i++){const s=i<5?STOP:0,w=i<4?WALK:NIGHT;if(T<s)break;T-=s;if(T<w){q=T/w;break}T-=w}
  const A=DAY[i],B=DAY[(i+1)%6],e=i===4?1-Math.cos(q*Math.PI/2):i===5?Math.sin(q*Math.PI/2):ss(q),m=k=>A[k].map((v,j)=>mix(v,B[k][j],e)),
    r=mix(A.a,B.a-(i===5?360:0),e)*Math.PI/180,c=Math.cos(it.rot||0),s=Math.sin(it.rot||0),put=(x,y)=>[it.at[0]+x*c,it.at[1]+6.72+y,it.at[2]-x*s],
    n=e<.5?A:B,on=n===DAY[5]?0:Math.max(0,1-Math.min(e,1-e)*5),na=n.a*Math.PI/180;
  return{sun:put(Math.cos(r)*5.2,Math.sin(r)*5.2),k:mix(A.k,B.k,i===4?Math.min(1,e*1.8):i===5?Math.max(0,e*1.8-.8):e),c:m('c'),f:mix(A.f,B.f,e),t:m('t'),p:m('p'),
    home:put(Math.cos(DAY[0].a*Math.PI/180)*5.2,Math.sin(DAY[0].a*Math.PI/180)*5.2),name:put(Math.cos(na)*5.2+n.l[0],Math.sin(na)*5.2+n.l[1]),on}}
/* le sort, une seule fois : la lueur suit la spirale des bits, éclate à la pointe, les voisins s'élèvent un moment, redescendent, et le calme revient */
const CLIMB=4.8,RISE=2.4,FLOAT=3.6,DOWN=2.8,clamp=t=>Math.max(0,Math.min(1,t));
/* même courbe que les bits dans wand.js, puis un tour de plus qui se resserre jusqu'à la pointe ; la même en GLSL plus bas, pour la traîne */
const coil=t=>{const w=clamp(t)*1.32,m=Math.min(w,.85),a=-1.9+w*10.807,e=ss(clamp((w-.8)/.52)),r=(1.5+.45*Math.sin(m*7+1))*Math.pow(Math.sin(Math.PI*(.06+m*.9)),.42)*(1-e);return[Math.sin(a)*r-.35*e,mix(1.88+11*w+.55*Math.sin(w*8+2),15.55,e),Math.cos(a)*r]};
/* pour une ancienne copie de deck.js encore en cache, qui attend toujours ces champs */
const OLD={p:[1,.5,.36],home:[0,-99,0],name:[0,-99,0],on:0};
function spell(it,T){
  T=Math.max(0,T);const c=Math.cos(it.rot),s=Math.sin(it.rot),q=T/CLIMB,u=q<1?q*(.55+.45*q):1+(q-1)*1.4,[x,y,z]=coil(u),b=T-CLIMB,boom=b>0?Math.exp(-b*1.6)*clamp(1-(b-2.5)/1.5):0,
    end=CLIMB+RISE+FLOAT,lift=ss(clamp((b-.1)/RISE))*(1-ss(clamp((T-end)/DOWN))),on=ss(clamp(T/1.2))*(1-ss(clamp((T-end-.6)/3)));
  return{...OLD,sun:[it.at[0]+x*c+z*s,y,it.at[2]-x*s+z*c],k:b>0?2.6*boom:.8*ss(clamp(T/.6)),c:[.16,1,.46],f:mix(1,.42,on),t:[mix(1,.72,on),mix(.93,1,on),mix(.82,.84,on)],dusk:mix(.68,.8,on),flare:boom,trail:[u,c,s],
    who:['jonsnow','tajine'],lift,up:i=>lift*(2.6+.28*Math.sin(T*.9+i*2.1)),tilt:i=>lift*(.055*Math.sin(T*.62+i*1.7)+(i?-.05:.04))}}
/* tout juste servi : une braise invisible devant le plat, qui vacille */
function served(it,T){const w=Math.sin(T*7.3)*.5+Math.sin(T*11.9+1)*.3+Math.sin(T*3.1+2)*.6,k=1+.13*w;
  return{...OLD,sun:[it.at[0]-3.4+.25*Math.sin(T*2.3),1.5+.2*w,it.at[2]+7.2],k:1.9*k,c:[1,.42,.12],f:.92,t:[1,.86,.66],glint:[it.at[0]-1.5+.9*Math.sin(T*.8),9+.5*w,it.at[2]-11+.8*Math.cos(T*.63),k]}}
/* The Last Guardian : un coup, les lanternes et le regard s'éteignent, il bascule ; le totem quitte sa main, tourne, éclate ; il se redresse */
const HIT=1.2,LEAVE=3.3,BOOM=5.4,BACK=7.9,HOME=9.8,FREE=[3.5,9.2,2.6],LAMPS=[[3.2,2.8,2.1],[-2.45,3.95,-4.65]];
const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o},
  tr=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],ry=(a,k=1)=>{const c=Math.cos(a)*k,s=Math.sin(a)*k;return[c,0,-s,0,0,k,0,0,s,0,c,0,0,0,0,1]},rz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},all=(...m)=>m.reduce(mul);
function totem(it,T,vr){
  T=Math.max(0,T);const c=Math.cos(it.rot),s=Math.sin(it.rot),put=p=>[it.at[0]+p[0]*c+p[2]*s,it.at[1]+p[1],it.at[2]-p[0]*s+p[2]*c],b=T-BOOM,h=T-HIT,
    out=ss(clamp((T-LEAVE)/1.6))*(1-ss(clamp((T-BACK)/(HOME-BACK)))),boom=b>0?Math.exp(-b*1.7):0,charge=ss(clamp((T-LEAVE+.5)/(BOOM-LEAVE+.5))),
    /* les flammes vacillent, faiblissent par à-coups, meurent, et reviennent d'un coup */
    flick=.93+.05*Math.sin(T*9.1)+.04*Math.sin(T*14.7+1),gut=clamp(1-h/1.9),
    life=b>0?ss(clamp(b/.3))*(flick+1.1*Math.exp(-b*1.5)):h>0?gut*(.55+.45*Math.sin(h*17)*Math.sin(h*7.3+1)):flick,
    lean=b>0?.44*Math.exp(-b*3.6)*Math.cos(b*8.5):.44*Math.pow(clamp((h-.5)/(BOOM-HIT-.5)),1.7)+(h>0?.07*Math.exp(-h*4)*Math.sin(Math.min(h*14,3.14)):0),
    glow=b>0?.12*out+2.2*boom:.75*charge*(.8+.2*Math.sin(T*11)),hurt=h>0?Math.exp(-h*3.2)*clamp(h*20):0,parts=[];let spot=null;const lamp=put([2.7,3.6,4.2]),free=put([FREE[0],FREE[1]+.22*Math.sin(T*1.7),FREE[2]]);
  if(vr&&vr['guardian.totem']){const v=vr['guardian.totem'],w=vr['guardian.body'],q=v.slice(2),
      body=all(tr(...it.at),ry(it.rot),tr(lean>0?-1.5:1.5,2.05,-.25),rz(lean),tr(lean>0?1.5:-1.5,-2.05,.25),ry(-it.rot),tr(...it.at.map(a=>-a))),
      hand=[0,1,2].map(i=>body[i]*q[0]+body[4+i]*q[1]+body[8+i]*q[2]+body[12+i]),turn=Math.PI*4*(ss(clamp((T-LEAVE-.1)/(BOOM-LEAVE-.2)))+ss(clamp((b-.75)/(HOME-BOOM-.75))))/* de face au moment où il éclate */,size=1+.5*out+(b>0?.45*Math.exp(-b*3)*clamp(b*14):0);
    spot=hand.map((a,i)=>mix(a,free[i],out));parts.push([v[0],v[1],glow,0],all(tr(...hand.map((a,i)=>mix(a,free[i],out))),ry(it.rot),rz(lean*(1-out)),ry(turn,size),ry(-it.rot),tr(...q.map(a=>-a))),[w[0],w[1],0,hurt],body)}
  const k=out>0||charge>0&&b<0?1:0,g=k*(b>0?out:charge);
  return{...OLD,sun:lamp.map((a,i)=>mix(a,(spot||free)[i],Math.min(1,g*6))),k:mix(.55*life,b>0?.25+4.2*boom:1.1*charge,g),c:[mix(.12,.85,g),mix(.8,1,g),mix(1,.36,g)],
    f:b>0?1+.5*boom:mix(1,.3,ss(clamp(h/2.4))),t:[mix(1,.8,g),mix(.93,1,g),mix(.82,.72,g)],flare:b>0?boom:.22*charge,trail:[life,c,s],life:[...(vr&&vr[it.id]||[0,0]).slice(0,2),life],parts}}
/* l'Anneau : froid, il tourne ; le feu écrit l'inscription dehors, puis dedans ; elle brûle, s'éteint, et tout recommence. Les fentes de la lave suivent. */
const FIRE=[1.6,6.2,4.2,8.6,18,21.5,25],CORE=[0,4.8*.68,0],TILT=[.2,-.13];/* début et fin dehors, dedans, déclin, éteint, reprise ; centre et inclinaison comme dans ring.js */
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]};
function ringed(it,T,vr){
  T=Math.max(0,T);const n=Math.floor(T/FIRE[6]),t=T-n*FIRE[6],out=clamp((t-FIRE[0])/(FIRE[1]-FIRE[0])),inn=clamp((t-FIRE[2])/(FIRE[3]-FIRE[2])),heat=ss(clamp((t-FIRE[0])/.5))*(1-ss(clamp((t-FIRE[4])/(FIRE[5]-FIRE[4])))),
    k=heat*(.35+.4*ss(out)+.25*ss(inn)),w=1+.09*Math.sin(T*7.7)+.06*Math.sin(T*12.3+1)+.07*Math.sin(T*2.9+2),c=Math.cos(it.rot||0),s=Math.sin(it.rot||0),parts=[],bob=.09*(1-Math.cos(T*.8))*.5;
  if(vr&&vr['ring.band']){const v=vr['ring.band'],m=[it.at[0]+CORE[0]*c+CORE[2]*s,it.at[1]+CORE[1],it.at[2]-CORE[0]*s+CORE[2]*c],
      /* il tourne sur son axe : lisse et rond, il peut s'arrêter n'importe où sans que ça se voie */
      lean=all(ry(it.rot||0),rx(TILT[0]),rz(TILT[1])),back=all(rz(-TILT[1]),rx(-TILT[0]),ry(-(it.rot||0)));
    parts.push([v[0],v[1],0,0],all(tr(m[0],m[1]+bob,m[2]),lean,ry(-T*Math.PI/FIRE[6])/* un demi-tour par reprise : l'écriture repart toujours du même bord */,back,tr(-m[0],-m[1],-m[2])),[0,0,0,0],tr(0,0,0))}
  return{...OLD,sun:[it.at[0],it.at[1]+CORE[1]-.34,it.at[2]+.14],k:1.4*k*w,c:[1,.3,.05],f:mix(1,.5,k),t:[1,mix(.93,.8,k),mix(.82,.6,k)],dusk:mix(.68,.86,k),flare:k,fire:[out,inn,heat,T],life:[...(vr&&vr['ring.rock']||[0,0]).slice(0,2),.8+1.5*k*w],parts}}
/* mouvements réduits : l'inscription est là, rien ne bouge */
const lit=(it,T,vr)=>({...ringed(it,12,vr),parts:[]});
/* From zero to Hero : le pion avance de case en case vers le miroir et n'y voit que lui-même ; au bout du chemin, la brume se lève et son reflet devient une reine */
const HOPS=[2.2,3.35,4.5,5.65],HOP=.72,TURN=7.2,FALL=22,HL=27.5,WAY=[[1.62,2.35],[.98,1.33],[.02,.66],[-.34,-.1],[-.05,-.8]];
function promote(it,T,vr){
  T=Math.max(0,T);const n=Math.floor(T/HL),t=T-n*HL,S=it.steps||WAY,c=Math.cos(it.rot),s=Math.sin(it.rot),b=t-TURN-1,parts=[];
  /* à l'aller quatre bonds ; au retour, les mêmes à rebours, plus vite */
  let p=0;for(const h of HOPS)p+=clamp((t-h)/HOP);for(let i=0;i<4;i++)p-=clamp((t-FALL-1.6-i*.75)/.55);
  const i=Math.min(3,Math.floor(p)),f=p-i,e=ss(f),dx=mix(S[i][0],S[i+1][0],e)-S[0][0],dz=mix(S[i][1],S[i+1][1],e)-S[0][1],hop=Math.sin(Math.PI*f)*.62,
    w=t<TURN?(n?0:1-ss(clamp((t-.1)/1.5))):t<FALL?ss(clamp((t-TURN)/1.9)):1-ss(clamp((t-FALL)/1.5)),fl=b>0?Math.exp(-b*.85):ss(clamp((t-TURN+.3)/1.3))*.9,flash=t<TURN-.3?0:fl,glow=t>TURN&&t<FALL+1.5?.16*(1-ss(clamp((t-FALL)/1.5))):0,
    mv=(x,y,z)=>tr(x*c+z*s,y,-x*s+z*c);
  if(vr&&vr['hero.pawn']){const a=vr['hero.pawn'],q=vr['hero.echo'];parts.push([a[0],a[1],0,0],mv(dx,hop,dz),[q[0],q[1],0,0],mv(dx,hop,-dz))}
  const g=flash+glow,m=[0,3.6,-.9];
  return{...OLD,sun:[it.at[0]+m[2]*s,it.at[1]+m[1]+1.75,it.at[2]+m[2]*c],k:2.3*g+.12,c:[1,.68,.34],f:mix(1,.72,Math.min(1,g*1.4)),t:[1,.93,.84],dusk:.72,flare:flash,hero:[w,flash],pos:[S[0][0]+dx,0,S[0][1]+dz,1-.75*hop/.62],trail:[0,c,s],parts}}
const crowned=(it,T,vr)=>({...promote(it,14,vr),parts:[],hero:[1,.05],pos:[WAY[0][0],0,WAY[0][1],1],k:.4});
/* Conquest of Aldemere : le d20 roule en l'air et s'arrête sur un vrai tirage au hasard ; un 20 naturel embrase le titre, un 1 l'éteint presque */
import {DIE} from './guests/aldemere.js';
const LAND=3.1,CUE={play:'die',land:LAND,home:LAND+3,n:20};let from=20,spun=[1,0,0];
const pick=()=>{from=CUE.n;CUE.n=1+Math.floor(Math.random()*20);const a=Math.random()*6.283;spun=[Math.cos(a)*.8,.6,Math.sin(a)*.8]};
const m4=r=>[r[0][0],r[1][0],r[2][0],0,r[0][1],r[1][1],r[2][1],0,r[0][2],r[1][2],r[2][2],0,0,0,0,1],
  spin=([x,y,z],a)=>{const l=Math.hypot(x,y,z)||1,c=Math.cos(a),s=Math.sin(a),k=1-c;x/=l;y/=l;z/=l;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[x*y*k+z*s,c+y*y*k,y*z*k-x*s],[x*z*k-y*s,y*z*k+x*s,c+z*z*k]]},
  /* de la face a à la face b : l'axe et l'angle qui les séparent */
  gap=(a,b)=>{const A=DIE.front(a),B=DIE.front(b),d=[0,1,2].map(i=>[0,1,2].map(j=>A[i][0]*B[j][0]+A[i][1]*B[j][1]+A[i][2]*B[j][2])),w=Math.acos(Math.max(-1,Math.min(1,(d[0][0]+d[1][1]+d[2][2]-1)/2)));
    if(w<.01)return[[0,1,0],0];if(w>3.12){const i=[0,1,2].reduce((p,q)=>d[q][q]>d[p][p]?q:p,0);return[[0,1,2].map(j=>d[j][i]+(i===j?1:0)),w]}return[[d[2][1]-d[1][2],d[0][2]-d[2][0],d[1][0]-d[0][1]],w]};
function roll(it,T,vr){
  T=Math.max(0,T);const x=clamp(T/LAND),e=1-Math.pow(1-Math.pow(x,1.35),2.6),b=T-LAND,n=CUE.n,c=Math.cos(it.rot),s=Math.sin(it.rot),C=DIE.c,o=[it.at[0]+C[0]*c+C[2]*s,it.at[1]+C[1],it.at[2]-C[0]*s+C[2]*c],parts=[],[ax,w]=gap(from,n),
    y=1.1*Math.sin(Math.PI*Math.pow(x,.8))-(b>0?.3*Math.exp(-b*3.4)*Math.cos(b*9)*clamp(b*9):0)+.16*Math.sin(b*1.1)*ss(clamp(b/2)),hit=b>0?Math.exp(-b*1.15)*clamp(b*12):0,win=n===20?hit:0,low=n===1&&b>0?ss(clamp(b/.5))*(1-ss(clamp((b-2.2)/1.6))):0;
  if(vr&&vr['aldemere.die']){const v=vr['aldemere.die'];parts.push([v[0],v[1],0,0],all(tr(o[0],o[1]+y,o[2]),ry(it.rot),m4(spin(spun,e*Math.PI*8)),m4(spin([.3,1,.2],e*Math.PI*4)),m4(spin(ax,w*(1-e))),m4(DIE.front(n)),ry(-it.rot),tr(-o[0],-o[1],-o[2])),[0,0,0,0],tr(0,0,0))}
  return{...OLD,sun:[o[0]+2*s,o[1]+y-2.4,o[2]+5.6*c],k:(.5+.5*hit+3.2*win)*(1-.85*low),c:n===1&&b>0?[1,.2,.1]:[1,.7,.34],f:mix(1,.35,low),t:[1,mix(.93,.7,low),mix(.82,.6,low)],flare:(.1+.35*hit+1.5*win)*(1-low),
    life:[...(vr&&vr[it.id]||[0,0]).slice(0,2),(1+.25*hit+2*win)*(1-.8*low)],parts}}
/* mouvements réduits : le résultat, sans le vol */
const rolled=(it,T,vr)=>({...roll(it,LAND+9,vr),flare:0});
export const SHOWS={die:{k:6,n:46,box:[4.6,14,0],day:roll,still:rolled,cues:CUE,pick,land:LAND},hero:{k:7,n:64,box:[3.6,1.75,0],day:promote,still:crowned,cues:{play:'pawn',loop:HL,home:HL-.5,hops:HOPS,hop:HOP,wake:TURN-.3,peak:TURN+1,fall:FALL,back:[0,1,2,3].map(i=>FALL+1.6+i*.75),step:.55}},ring:{k:6,n:46,box:[3.1*.68,4.8*.68,0],day:ringed,still:lit},totem:{k:5,n:175,box:FREE,day:totem,cues:{hit:HIT,dark:HIT+1.9,leave:LEAVE,boom:BOOM,back:BACK,home:HOME}/* pour les bruitages */},day:{k:2,n:1,box:[2.4,.4,0],day},spell:{k:3,n:90,box:[4.6,.25,0],day:spell},steam:{k:4,n:12,box:[1.45,5.8,0],day:served},confetti:{k:0,n:230,box:[12,21,9]},snow:{k:1,n:560,box:[15,20,11]}};
export const PVS=`#version 300 es
uniform mat4 VP;uniform float age,flip,amt,kind,flare;uniform vec3 at,box;uniform vec4 spc,spl,sun;uniform vec3 sunc,tone,trail;out vec3 c;out vec2 U;flat out float A;
float h(float n){return fract(sin(n*91.345+2.17)*47453.5453);}
/* dans le faisceau, on brille ; dehors, on se devine */
float beam(vec3 p){vec3 ax=normalize(spc.xyz-spl.xyz);float r=length(p-spl.xyz-ax*dot(p-spl.xyz,ax));return mix(.1,1.,1.-smoothstep(spc.w*.7,spc.w*1.6,r));}
vec3 coil(float t){float w=clamp(t,0.,1.)*1.32,m=min(w,.85),a=-1.9+w*10.807,e=smoothstep(.8,1.32,w),r=(1.5+.45*sin(m*7.+1.))*pow(sin(3.14159*(.06+m*.9)),.42)*(1.-e);return vec3(sin(a)*r-.35*e,mix(1.88+11.*w+.55*sin(w*8.+2.),15.55,e),cos(a)*r);}
void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 p;U=q;A=1.;
 if(kind<.5){float sp=mix(2.7,4.8,h(i)),H=box.y*(.85+.25*h(i+.3)),T=H/sp,cyc=T+3.,a=age-h(i+.6)*cyc,n=floor(a/cyc),j=i+n*53.;a-=n*cyc;float f=min(a,T),land=smoothstep(T,T-.3,a);
  p=at+vec3((h(j+.1)*2.-1.)*box.x+sin(f*1.6+i)*.8,H-f*sp+.03+.03*h(i+.9),(h(j+.2)*2.-1.)*box.z+cos(f*1.3+i*2.)*.6);
  float y=i*2.4+f*(h(i+.4)-.5)*3.,t=(f*mix(3.,7.,h(i+.5))+i)*land;t=mix(t-6.2832*floor(t/6.2832+.5),t,step(.999,land));
  vec3 u=vec3(cos(y),0.,sin(y)),v=vec3(-sin(y)*cos(t),sin(t),cos(y)*cos(t)),n3=cross(u,v);
  float s=(n<0.?0.:1.)*smoothstep(h(i+.7)*.7,h(i+.7)*.7+.3,amt)*(1.-smoothstep(T+1.8,T+3.,a));p+=(u*q.x*.15+v*q.y*.25)*s;
  float g=h(i+.8);c=g<.42?vec3(.13,.45,.86):g<.78?vec3(.8,.82,.85):vec3(.95,.58,.1);float d=abs(dot(n3,normalize(spl.xyz-p)));c*=(.22+.75*d+(g<.78?.15:.9)*pow(d,14.))*beam(p);}
 else if(kind>6.5){/* brume au ras du socle, puis des éclats d'or qui sortent du miroir au moment du sacre */
  vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1])),l;
  if(i<14.){float life=7.+4.*h(i),a=age/life+h(i+.2),n=floor(a),f=a-n,j=i+n*37.,an=h(j+.4)*6.2832,ra=1.2+box.x*.62*h(j+.6);l=vec3(cos(an)*ra+f*.7,0.,sin(an)*ra);p=at+vec3(l.x*trail.y+l.z*trail.z,box.y+.42+.25*f,-l.x*trail.z+l.z*trail.y)+R*q.x*(1.5+.9*h(j+.8))+T*q.y*(.55+.3*h(j+.1));A=1.+mod(j,89.)+.98*smoothstep(0.,.3,f)*smoothstep(1.,.55,f);c=vec3(.62,.72,.78);}
  else{float life=1.8+2.2*h(i),a=age/life+h(i+.2),n=floor(a),f=a-n,j=i+mod(n,97.)*31.,x=h(j+.1)*2.-1.;l=vec3(x*1.4+x*f*1.1,mix(.7,5.2,h(j+.3))+f*(1.2+h(j)),-1.5+f*f*3.4*h(j+.6));p=at+vec3(l.x*trail.y+l.z*trail.z,box.y+l.y,-l.x*trail.z+l.z*trail.y);
   float w=(VP*vec4(p,1.)).w*.0011,z=max(mix(.06,.02,f)*(.6+.8*h(j+.8))*2.4,w*2.);A=.95*amt*min(1.,flare*1.3)*step(h(i+.77),.12+flare)*smoothstep(0.,.08,f)*smoothstep(1.,.4,f);c=mix(vec3(1.,.78,.4),vec3(.95,.42,.1),f)*2.2;p+=(R*q.x+T*q.y)*z;}}
 else if(kind>5.5){/* braises : elles se détachent de l'anneau et de la lave, montent en tournoyant, s'éteignent */
  float low=step(.62,h(i+.35)),life=2.4+2.6*h(i),a=age/life+h(i+.2),n=floor(a),f=a-n,j=i+mod(n,97.)*31.,an=h(j+.1)*6.2832+f*(h(j+.6)-.5)*2.4,zz=box.y/4.8,ra=mix(box.x,2.4*zz*h(j+.5),low)*(1.+.25*f*h(j+.7));vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));
  p=at+vec3(sin(an)*ra+.22*sin(f*9.+j),mix(box.y,1.2*zz,low)+(2.+3.6*h(j+.3))*zz*f,cos(an)*ra+.2*cos(f*7.+j*2.));float w=(VP*vec4(p,1.)).w*.0011,z=mix(.085,.03,f)*(.6+.8*h(j+.8))*zz,r=max(z*2.2,w*2.);
  A=amt*flare*step(h(i+.77),.25+flare*.8)*smoothstep(0.,.08,f)*smoothstep(1.,.35,f)*(.7+.3*sin(age*13.+j));c=mix(vec3(1.,.55,.14),vec3(.9,.09,.01),f)*2.4;p+=(R*q.x+T*q.y)*r;}
 else if(kind>4.5){/* totem : 0 l'éclat, 1 à 14 les flammes des âmes, le reste jaillit en pixels, rebondit et s'efface */
  vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1])),l;float z=.1;
  if(i<.5){A=amt*flare;c=vec3(.78,1.,.34);p=sun.xyz;z=7.;p+=normalize(cross(R,T))*1.2;A=A<.01?0.:A+2.;}
  else if(i<14.5){float s=mod(i,2.),w=2.2+1.6*h(i),a=age/w+h(i+.3),n=floor(a),f=a-n,j=i+n*29.;l=mix(vec3(${LAMPS[0].map(v=>v.toFixed(2))}),vec3(${LAMPS[1].map(v=>v.toFixed(2))}),s);
   l+=vec3((h(j)*2.-1.)*.75+.22*sin(f*7.+j),.5+f*3.6,(h(j+.4)*2.-1.)*.75);z=mix(.17,.05,f);A=amt*min(1.,trail.x)*smoothstep(0.,.15,f)*smoothstep(1.,.5,f)*.85;c=mix(vec3(.2,.95,1.),vec3(.02,.45,.65),f)*1.1;p=at+vec3(l.x*trail.y+l.z*trail.z,l.y,-l.x*trail.z+l.z*trail.y);}
  else{float a=age-${(1.6+BOOM).toFixed(2)}-step(.45,h(i+.9))*h(i+.2)*1.1,an=h(i+.1)*6.2832,e=h(i+.5),sp=mix(1.6,6.2,h(i+.3)),g=11.,vy=mix(-1.,9.,e);vec2 d=vec2(cos(an),sin(an))*sp;
   float y0=box.y,G=1.85,t=(vy+sqrt(vy*vy+2.*g*(y0-G)))/g;vec2 w=box.xz+d*t;if(max(abs(w.x),abs(w.y))>5.8){G=.08;t=(vy+sqrt(vy*vy+2.*g*(y0-G)))/g;}
   float v2=(g*t-vy)*.36,t2=2.*v2/g,b=a-t,q=min(a,t)+.45*clamp(b,0.,t2);l=vec3(box.x+d.x*q,a<t?y0+vy*a-.5*g*a*a:G+max(0.,v2*b-.5*g*b*b),box.z+d.y*q);
   float en=t+t2+.3+1.6*h(i+.7);z=mix(.1,.21,h(i+.6))*smoothstep(en,en-.9,a);A=a<0.?0.:amt*smoothstep(en,en-.25,a);
   float m=h(i+.8);c=(h(i+.4)<.36?vec3(1.,.62+.2*m,.04):vec3(.05+.16*m,.85,.08))*mix(1.15,.6,clamp(a/en,0.,1.));p=at+vec3(l.x*trail.y+l.z*trail.z,l.y,-l.x*trail.z+l.z*trail.y);}
  p+=(R*q.x+T*q.y)*z;}
 else if(kind>3.5){/* vapeur : de fins voiles qui naissent un peu partout sur le plat, montent, se dissipent, et renaissent ailleurs */
  float life=5.+3.5*h(i),a=age+h(i+.2)*life,n=floor(a/life),f=a/life-n,j=i+n*37.,an=i*2.39996+n*1.1+h(j+.4),ra=4.*sqrt((i+.3+.5*h(j+.6))/12.);
  vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));A=1.+mod(j,89.)+.98*smoothstep(0.,.35,f)*smoothstep(1.,.55,f);c=tone;
  p=at+vec3(cos(an)*ra,2.3,sin(an)*ra+.2)+R*q.x*box.x*(.7+.6*h(j+.8))+normalize(vec3(0.,1.4,0.)+T)*((q.y*.5+.5)*box.y*(.65+.6*h(j+.1))+f*.9);}
 else if(kind>1.5){/* le soleil */
  float z=box.x;vec3 o=sun.xyz;A=amt*sun.w;c=sunc;
  if(kind>2.5&&i>.5){/* la traîne : des points de plus en plus fins, derrière la lueur sur la même spirale */
   float t=trail.x-i*.0029,k=1.-i/90.;vec3 l=coil(t);o=at+vec3(l.x*trail.y+l.z*trail.z,l.y,-l.x*trail.z+l.z*trail.y);z*=.1+.16*k;A=amt*k*k*.2*smoothstep(0.,.03,t)*smoothstep(1.,.93,t);}
  vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));p=o+normalize(cross(R,T))*box.y+(R*q.x+T*q.y)*z;}
 else{float g=h(i+.5),sp=mix(2.4,4.6,h(i)),w=.65+.7*h(i+.2),gust=4.2+2.6*sin(age*.7)+1.2*sin(age*1.9+1.),go=4.2*age-3.71*cos(age*.7)-.63*cos(age*1.9+1.);bool big=g>.965;
  float x=mod(h(i+.1)*2.*box.x-go*w,2.*box.x)-box.x,y0=h(i+.3)*box.y-sp*age,y=mod(y0,box.y);
  /* un flocon n'existe qu'une fois entré par le haut : la neige arrive, elle n'apparaît pas */
  A=step(y0,0.)*smoothstep(box.x,box.x*.72,abs(x))*smoothstep(0.,1.2,y)*smoothstep(box.y,box.y*.85,y)*smoothstep(h(i+.8)*.75,h(i+.8)*.75+.25,amt);
  p=at+vec3(x+sin(y*.45+age*.8+i)*.9,y,(h(i+.4)*2.-1.)*box.z+sin(age*.6+i*1.7+y*.3)*1.1);
  vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1])),v=vec3(-gust*w,-sp,0.);
  vec2 d=normalize(vec2(dot(v,R),dot(v,T))+1e-4);float r=big?.34:mix(.05,.13,g*g),m=(VP*vec4(p,1.)).w*.0011;A*=big?.16:.9*min(1.,r/m);r=max(r,m);
  vec2 e=d*q.y*r*(1.+.16*length(v))+vec2(-d.y,d.x)*q.x*r;c=vec3(.78,.89,1.)*1.05*beam(p);p+=R*e.x+T*e.y;}
 gl_Position=A<.004?vec4(2.,2.,2.,1.):VP*vec4(p.x,p.y*flip,p.z,1.);}`;
export const PFS=`#version 300 es
precision highp float;in vec3 c;in vec2 U;flat in float A;uniform float kind,amt,age,flare;out vec4 o;
/* en nombres entiers : exact, donc aucune couture dans la vapeur */
float h1(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;return float(n>>8)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){if(kind<.5){o=vec4(c,1.);return;}
 if(kind>6.5&&A>=1.){float s=floor(A)*5.1,e=exp(-dot(U,U)*2.6)*smoothstep(1.,.6,length(U))*fract(A)*amt;if(e<.01)discard;float d=e*smoothstep(.25,.85,vn(vec2(U.x*1.6+s-age*.12,U.y*1.1+s))*.65+vn(vec2(U.x*4.+s,U.y*2.6-age*.2+s))*.35)*.2;o=vec4(c*d*.5,d*.45);return;}
 if(kind>5.5){float d=dot(U,U);o=vec4(c*(exp(-d*14.)*1.3+exp(-d*3.5)*.16)*smoothstep(1.,.5,d)*A,0.);return;}
 if(kind>4.5){if(A<1.5){o=vec4(c*A,A);return;}/* pixels nets ; l'éclat : un halo et quatre rayons */
  float r=length(U),k=A-2.;vec2 a=abs(U);float g=pow(max(0.,1.-r),3.)*.55+exp(-r*r*34.)*.9+(exp(-a.y*46.-a.x*3.6)+exp(-a.x*46.-a.y*3.6))*.9*smoothstep(1.,.45,r);o=vec4(mix(c,vec3(1.,1.,.8),exp(-r*r*22.)*.7)*g*k,0.);return;}
 if(kind>3.5){float v=clamp(U.y*.5+.5,0.,1.),s=floor(A)*7.3,x=U.x+(vn(vec2(v*2.1-age*.28+s,s))-.5)*1.4*v,w=mix(.38,.62,v);
  float e=exp(-x*x/(w*w))*smoothstep(0.,.3,v)*pow(1.-v,1.4)*smoothstep(1.,.7,abs(U.x))*fract(A)*.4*amt;if(e<.008)discard;/* rien à voir ici : on ne calcule pas la suite */
  float d=smoothstep(.22,.9,vn(vec2(x*1.7+s,v*2.2-age*.42+s))*.68+vn(vec2(x*4.3+s,v*5.5-age*.85))*.32)*e;o=vec4(c*vec3(.86,.84,.82)*d,d*.6);return;}
 if(kind>2.5){/* lueur du sort : pas de disque, un halo ; à l'éclat, quatre rayons fins */
  float r=length(U),g=pow(max(0.,1.-r),4.)*.5+exp(-r*r*160.)*1.6;vec2 a=abs(U);g+=flare*(exp(-a.y*70.-a.x*4.5)+exp(-a.x*70.-a.y*4.5))*1.1*smoothstep(1.,.5,r);o=vec4(mix(c,vec3(.75,1.,.85),exp(-r*r*90.)*.7)*g*A,0.);return;}
 if(kind>1.5){float r=length(U)*2.4,w=fwidth(r),k=smoothstep(.36+w,.36-w,r)*min(1.,A*1.5),g=pow(max(0.,1.-r/2.4),3.)*.26*A;vec3 s=mix(vec3(1.,.93,.8),c,.25+.6*smoothstep(.1,.36,r))*3.;o=vec4(s*k*min(1.,A)+c*g,k);return;}
 float d=dot(U,U),a=A*exp(-d*2.6)*smoothstep(1.,.55,d);if(a<.003)discard;o=vec4(c*a,a);}`;
