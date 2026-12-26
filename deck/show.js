/* Mise en scène d'un objet ouvert : ce qui tombe autour de lui. Tout est calculé sur la carte graphique à partir du temps, rien n'est stocké.
   day : le soleil d'ALPENGLOW fait le tour de son anneau, la lumière change avec lui. Une journée dure 31 s, comme le passage de sa chanson.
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
export const SHOWS={day:{k:2,n:1,box:[0,0,0],day},confetti:{k:0,n:230,box:[12,21,9]},snow:{k:1,n:560,box:[15,20,11]}};
export const PVS=`#version 300 es
uniform mat4 VP;uniform float age,flip,amt,kind;uniform vec3 at,box;uniform vec4 spc,spl,sun;uniform vec3 sunc;out vec3 c;out vec2 U;flat out float A;
float h(float n){return fract(sin(n*91.345+2.17)*47453.5453);}
/* dans le faisceau, on brille ; dehors, on se devine */
float beam(vec3 p){vec3 ax=normalize(spc.xyz-spl.xyz);float r=length(p-spl.xyz-ax*dot(p-spl.xyz,ax));return mix(.1,1.,1.-smoothstep(spc.w*.7,spc.w*1.6,r));}
void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 p;U=q;A=1.;
 if(kind<.5){float sp=mix(2.7,4.8,h(i)),H=box.y*(.85+.25*h(i+.3)),T=H/sp,cyc=T+3.,a=age-h(i+.6)*cyc,n=floor(a/cyc),j=i+n*53.;a-=n*cyc;float f=min(a,T),land=smoothstep(T,T-.3,a);
  p=at+vec3((h(j+.1)*2.-1.)*box.x+sin(f*1.6+i)*.8,H-f*sp+.03+.03*h(i+.9),(h(j+.2)*2.-1.)*box.z+cos(f*1.3+i*2.)*.6);
  float y=i*2.4+f*(h(i+.4)-.5)*3.,t=(f*mix(3.,7.,h(i+.5))+i)*land;t=mix(t-6.2832*floor(t/6.2832+.5),t,step(.999,land));
  vec3 u=vec3(cos(y),0.,sin(y)),v=vec3(-sin(y)*cos(t),sin(t),cos(y)*cos(t)),n3=cross(u,v);
  float s=(n<0.?0.:1.)*smoothstep(h(i+.7)*.7,h(i+.7)*.7+.3,amt)*(1.-smoothstep(T+1.8,T+3.,a));p+=(u*q.x*.15+v*q.y*.25)*s;
  float g=h(i+.8);c=g<.42?vec3(.13,.45,.86):g<.78?vec3(.8,.82,.85):vec3(.95,.58,.1);float d=abs(dot(n3,normalize(spl.xyz-p)));c*=(.22+.75*d+(g<.78?.15:.9)*pow(d,14.))*beam(p);}
 else if(kind>1.5){/* le soleil */
  A=amt*sun.w;c=sunc;vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));p=sun.xyz+normalize(cross(R,T))*.4+(R*q.x+T*q.y)*2.4;}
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
precision highp float;in vec3 c;in vec2 U;flat in float A;uniform float kind;out vec4 o;
void main(){if(kind<.5){o=vec4(c,1.);return;}
 if(kind>1.5){float r=length(U)*2.4,w=fwidth(r),k=smoothstep(.36+w,.36-w,r)*min(1.,A*1.5),g=pow(max(0.,1.-r/2.4),3.)*.26*A;vec3 s=mix(vec3(1.,.93,.8),c,.25+.6*smoothstep(.1,.36,r))*3.;o=vec4(s*k*min(1.,A)+c*g,k);return;}
 float d=dot(U,U),a=A*exp(-d*2.6)*smoothstep(1.,.55,d);if(a<.003)discard;o=vec4(c*a,a);}`;
