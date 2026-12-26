/* Mise en scène d'un objet ouvert : ce qui tombe autour de lui. Tout est calculé sur la carte graphique à partir du temps, rien n'est stocké.
   confetti : ciel, blanc et or, qui voltigent, se posent sur le bureau puis s'effacent. snow : une petite tempête, avec des rafales. */
export const SHOWS={confetti:{k:0,n:230,box:[12,21,9]},snow:{k:1,n:560,box:[15,20,11]}};
export const PVS=`#version 300 es
uniform mat4 VP;uniform float age,flip,amt,kind;uniform vec3 at,box;uniform vec4 spc,spl;out vec3 c;out vec2 U;flat out float A;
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
void main(){if(kind<.5){o=vec4(c,1.);return;}float d=dot(U,U),a=A*exp(-d*2.6)*smoothstep(1.,.55,d);if(a<.003)discard;o=vec4(c*a,a);}`;
