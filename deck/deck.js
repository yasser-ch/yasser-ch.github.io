/* Vue cyberdeck : moteur WebGL2 sans bibliothèque. La lumière est précalculée (light.webp), une couche par source,
   ce qui permet d'allumer chaque écran et de voir le bureau s'éclairer. */
import {build,ATLAS} from './model.js';
import {painters} from './screens.js';
import {panels} from './panels.js';
import {ITEMS} from './items.js';
import {guest} from './guest.js';
import {SHOWS,PVS,PFS} from './show.js';
import {sfx} from './sfx.js';
const $=i=>document.getElementById(i),T=(f,e)=>CyLang.T(f,e),fx=(n,a)=>window.CySound&&CySound.play(n,a);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return a.map(v=>v/l)},
  lerp=(a,b,t)=>a+(b-a)*t,lerp3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const FOV=30*Math.PI/180,TF=Math.tan(FOV/2);

const VS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aL;layout(location=3) in vec2 aD;layout(location=4) in vec3 aC;layout(location=5) in vec4 aM;
uniform mat4 VP;uniform float keys[80];uniform float flip,wave;uniform vec4 lv[2],lc[2];uniform vec3 hid,life;uniform vec4 pr[2];uniform mat4 pm[2];centroid out vec3 P,N,C;centroid out vec2 L,D;out vec4 M;out float lf;
void main(){vec3 p=aP,no=aN;lf=0.;
 /* objets soulevés par la baguette : premier et dernier point, hauteur ; centre et inclinaison */
 for(int i=0;i<2;i++)if(lv[i].z>0.&&gl_VertexID>=int(lv[i].x)&&gl_VertexID<int(lv[i].y)){float s=sin(lc[i].w),c=cos(lc[i].w);mat2 r=mat2(c,s,-s,c);p-=lc[i].xyz;p.xy=r*p.xy;no.xy=r*no.xy;p+=lc[i].xyz;p.y+=lv[i].z;lf=min(1.,lv[i].z*.5);}
 if(hid.z>0.&&gl_VertexID>=int(hid.x)&&gl_VertexID<int(hid.y))lf=-hid.z;/* objet collé à la caméra : il s'efface */
 /* pièces mobiles (points, lueur, coup reçu), et lumières qui faiblissent */
 float gl=0.,hu=0.,li=1.;for(int i=0;i<2;i++)if(pr[i].y>0.&&gl_VertexID>=int(pr[i].x)&&gl_VertexID<int(pr[i].y)){p=(pm[i]*vec4(p,1.)).xyz;no=mat3(pm[i])*no;gl=pr[i].z;hu=pr[i].w;break;}
 if(life.y>0.&&gl==0.&&gl_VertexID>=int(life.x)&&gl_VertexID<int(life.y))li=life.z;
 int k=int(aM.w+.5);if(aM.w>-.5)p.y-=keys[k]*.34;
 /* lumière flottante : le ruban ondule, les bits dérivent et regardent toujours la caméra */
 float l=1.;if(aM.w<-6.2&&aM.w>-6.95){if(aM.w<-6.6){float f=aM.z*2.4;p+=vec3(sin(wave*.5+f)*.12,sin(wave*.36+f*1.7)*.3,cos(wave*.43+f)*.12)*step(3.,aM.z)*(fract(aM.z)<.04?1.:.12);vec3 r=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),u=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));float z=max(aN.z,(VP*vec4(p,1.)).w*.0013);l=aN.z/z;p+=(r*aN.x+u*aN.y)*z;}else p+=vec3(sin(wave*.7+p.y*1.1),.6*sin(wave*.9+p.x*2.),cos(wave*.6+p.y*1.3))*.07;}
 P=p;N=no;L=aL;D=aD;C=mix(aC*l*l*(aM.z<-.5||aM.w<-6.2?li:1.),vec3(.75,.03,.02),hu*.8);M=aM;if(aM.w>-6.2)M.z=aM.z>.5?aM.z*li+gl:aM.z>-.5?aM.z+gl:aM.z;gl_Position=VP*vec4(p.x,p.y*flip,p.z,1.);}`;
/* reflets : chaque source est un rectangle lumineux, flouté selon la rugosité */
const ENV=`
uniform vec3 rc[6],rx[6],ry[6],rl[6];
vec3 env(vec3 p,vec3 R,float ro,int from,float occ){vec3 s=vec3(0.);float g=clamp((ro-.36)*3.,0.,1.);/* tissu, peau : pas de filet de lumière rasant */
 for(int i=from;i<6;i++){vec3 n=cross(rx[i],ry[i]);float dn=dot(R,n);if(i>1&&dn>0.)continue;float t=dot(rc[i]-p,n)/dn;if(t<=0.)continue;
  vec3 q=p+R*t-rc[i];float lx=length(rx[i]),ly=length(ry[i]);float a=dot(q,rx[i])/(lx*lx),b=dot(q,ry[i])/(ly*ly),w=ro*ro*t*1.7+.02*t*ro,wx=w/lx+.03,wy=w/ly+.03;
  float c=(smoothstep(-1.-wx,-1.+wx,a)-smoothstep(1.-wx,1.+wx,a))*(smoothstep(-1.-wy,-1.+wy,b)-smoothstep(1.-wy,1.+wy,b));s+=rl[i]*c*(i<2?occ:1.)*smoothstep(.5*g,.22+.7*g,abs(dn)/(lx*ly));}
 return s;}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
/* mise au point sur l'objet ouvert : le reste devient un peu flou et plus sombre. foc = x, z, rayon net, force. L'image garde la netteté dans son canal alpha, la composition finale s'en sert. */
const FOC=`
uniform vec4 foc;float blur(vec3 p){return foc.w*smoothstep(foc.z,foc.z+7.,length(p.xz-foc.xy));}`;
const FS=`#version 300 es
precision highp float;centroid in vec3 P,N,C;centroid in vec2 L,D;in vec4 M;in float lf;out vec4 o;
uniform vec3 eye,sc[6];uniform sampler2D l0,l1,dec,mir,pst;uniform vec4 lv[2],lc[2],glint;uniform float time,mirror,led,wave,dusk;uniform vec3 halo,back,kt,ut;uniform vec2 res;uniform vec4 spc,spl,sun,home,name;uniform vec3 tone,sunc;${ENV}${FOC}
float hi(ivec2 p){uvec2 q=uvec2(p)*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;return float(n>>8)/16777216.;}
float ni(vec2 p){vec2 i=floor(p),f=p-i;ivec2 j=ivec2(i);f=f*f*(3.-2.*f);return mix(mix(hi(j),hi(j+ivec2(1,0)),f.x),mix(hi(j+ivec2(0,1)),hi(j+ivec2(1,1)),f.x),f.y);}
void main(){
 if(mirror>.5&&P.y<.001)discard;
 if(lf<0.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<-lf)discard;
 /* musée : hors du faisceau, tout s'assombrit */
 float vis=1.,bk=0.;if(spl.w>.001){vec3 ax=normalize(spc.xyz-spl.xyz);bk=1.-smoothstep(spc.w*.75,spc.w*1.45,length(P-spl.xyz-ax*dot(P-spl.xyz,ax)));vis=mix(1.-dusk,1.,bk);}
 if(M.w<-6.2){float s;vec3 c0=C;if(M.w<-6.6){vec2 q=N.xy,a=abs(q);float d=dot(q,q),id=floor(M.z),t=fract(M.z);
   if(id<2.5)s=(exp(-d*70.)*1.3+exp(-d*8.)*.2+(exp(-a.x*50.-a.y*6.)+exp(-a.y*50.-a.x*6.))*.2)*smoothstep(1.,.5,d)*(.85+.15*sin(wave*1.1));
   else{/* un bit : 0 ou 1, dessiné au trait ; une impulsion remonte la spirale et les retourne au passage */
    bool fr=t<.04;float k=h1(vec2(id,3.)),x=fr?.5:fract(wave*.1-t*1.35+mod(id,2.)*.5),n=floor(fr?wave*(.12+.2*k)+k*9.:wave*.1-t*1.35+mod(id,2.)*.5),w=fwidth(q.y)*.8+.02,
     z=abs(length(q/vec2(.46,.72))-1.)*.46-.1,o1=max(abs(q.x)-.1,a.y-.76);o1=min(o1,max(abs(q.y+.68)-.09,a.x-.36));o1=min(o1,max(abs(q.x+q.y*-.8+.62)-.12,max(abs(q.x+.16)-.2,.3-q.y)));
    float g=smoothstep(w,-w,h1(vec2(id,n+.5))<.5?z:o1);s=g+exp(-d*3.)*.05*smoothstep(1.,.6,d);
    float b=fr?.05+.42*pow(.5+.5*sin(wave*(.4+k*.6)+id*2.1),3.):.07+.8*exp(-x*5.);s*=b;if(!fr)c0=mix(c0,vec3(.6,1.,.7)*c0.g,exp(-x*26.)*.7);}}
  /* volute : un voile presque invisible, parcouru de filets fins */
  else{float u=N.x,v=N.y,e=sin(3.1416*u),x=u*4.+(vn(vec2(v*6.-wave*.2,N.z*7.))-.5)*3.+N.z*3.,r=1.-abs(2.*vn(vec2(x,v*8.-wave*.28+N.z*11.))-1.);s=e*e*(.03+.42*pow(r,14.))*(.06+1.1*smoothstep(.3,.9,vn(vec2(v*12.-wave*.4,N.z*3.+20.))));}
  if(sun.w>.001){float d=P.y-sun.y;s*=1.+1.6*sun.w*exp(-d*d*.5);}
  vec3 z=c0*max(s,0.)*vis;o=vec4(z,min(1.,5.*max(z.r,max(z.g,z.b)))*(1.-blur(P)));return;}/* les bits restent nets devant un fond flou */
 vec3 V=normalize(eye-P),n=normalize(N);vec3 al=C;float ro=M.x,me=M.y,em=M.z;
 float ink=1.;bool clear=M.w<-3.5,tag=M.w<-4.5;if(clear&&dot(n,V)<0.)discard;
 if(D.x>=0.){vec4 t=D.x>1.5?texture(pst,D-vec2(2.,0.),-.6):texture(dec,D,-.6);vec3 k=t.rgb/max(t.a,.004);al=mix(al,k*k*(.25+.75*k),t.a);if(em>0.)em*=t.a;me*=1.-t.a;ink=t.a;}
 vec4 a=texture(l0,L);vec2 b=texture(l1,L).rg;a*=a;b*=b;
 vec3 E=a.x*sc[0]+a.y*sc[1]+a.z*sc[2]+a.w*sc[3]+b.x*sc[4]+b.y*sc[5];
 /* petit projecteur sur l'objet ouvert */
 if(spl.w>.001){vec3 l=normalize(spl.xyz-P);E+=tone*spl.w*bk*(max(dot(normalize(N),l),0.)*.85+.15)*clamp(a.y*2.2,.0,1.);}
 /* le soleil d'ALPENGLOW éclaire ce qu'il longe */
 if(sun.w>.001){vec3 d=sun.xyz-P;float q=dot(d,d);E+=sunc*sun.w*(max(dot(normalize(N),d/sqrt(q)),0.)*.8+.2)*7./(3.+q)*smoothstep(260.,60.,q)*clamp(a.y*2.2,0.,1.);}
 if(lv[0].z>0.&&P.y<.05&&lf<=0.)for(int i=0;i<2;i++){vec2 d=P.xz-lc[i].xz;E+=vec3(.05,.55,.2)*min(1.,lv[i].z*.5)*exp(-dot(d,d)/26.);}/* lueur sous les objets qui flottent */
 bool desk=M.w<-1.5&&M.w>-2.5,wall=M.w<-2.5&&M.w>-3.5;
 vec3 q=abs(n);vec2 g=q.y>.6?P.xz:q.x>.6?P.zy:P.xy;
 if(desk){float w=vn(vec2(g.x*.018+vn(g*.05)*.5,g.y*.75)),f=vn(vec2(g.x*.22,g.y*9.)),r=vn(vec2(g.x*.03,g.y*.22)+7.);al*=.45+.75*w*w+.28*f+.35*r;ro=.24+.16*f+.1*w;n=normalize(n+vec3(f-.5,0.,vn(vec2(g.x*.25,g.y*9.+3.))-.5)*.028);}
 else if(wall){float w=ni(g*.09)*.6+ni(g*.33)*.28+ni(g*1.6)*.12;/* bruit entier : avec vn, les arrondis laissaient des lignes entre les cases */al*=.6+.75*w;}
 else if(!clear){float gr=clamp(1.3-length(fwidth(g))*21.,0.,1.),f=(vn(g*21.)-.5)*gr,s=vn(g*vec2(1.3,.9));ro=clamp(ro+f*.12+(s-.5)*.16,.06,1.);if(me<.5)n=normalize(n+vec3(f,(vn(g*23.+9.)-.5)*gr,-f)*.045);al*=.9+.22*s;}
 if(desk||wall)al*=1.-smoothstep(170.,300.,abs(P.x));
 float occ=clamp(a.y*1.7,0.,1.);
 float nv=max(dot(n,V),.02);vec3 R=reflect(-V,n);
 vec3 F0=mix(vec3(.04),al,me),F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 vec3 sp=env(P,R,ro,desk?0:0,occ);if(!desk)sp=min(sp,vec3(clear?2.:1.))*smoothstep(0.,.07,dot(n,V));sp+=(.018+.05*smoothstep(-.2,.9,R.y))*sc[1]*occ*3.;
 if(glint.w>0.&&ro<.5&&distance(P.xz,spc.xz)<5.2)/* seulement dans le plat */sp+=vec3(1.,.72,.42)*glint.w*14.*pow(max(dot(R,normalize(glint.xyz-P)),0.),5./(ro*ro))*smoothstep(.5,.2,ro);
 vec3 c=al*(1.-me)*E;
 if(desk&&mirror<.5){vec2 uv=gl_FragCoord.xy/res+vec2(n.x,n.z)*.35;float d=length(eye-P);vec3 m=textureLod(mir,uv,1.6+ro*3.).rgb*.6+textureLod(mir,uv,4.2).rgb*.4;c+=m*(F*1.7+.045);c+=min(sp,vec3(3.))*F*.2;}
 else if(!wall)c+=sp*F*(me>.5?1.15:1.)+me*al*E*.35;
 if(em>0.)c+=al*em*back.x*(M.w>-.5&&M.w<69.?kt:vec3(1.4));
 else if(em<-.5){float k=-em;if(k<1.5)c=halo*2.6;else if(k<2.5)c+=ut*back.x;else{float i=k-3.;c=C*(led*(i<.5?1.:step(.45,fract(time*(.4+i*.37)+i*.31)))*3.2+.03);if(home.w>0.&&distance(P,home.xyz)<.42)c=mix(c,vec3(.8,.74,.82)*(E+sc[1]*.3),home.w);/* l'astre est parti : reste une perle */}}
 /* coque transparente : un voile fumé, des reflets nets, des chants qui captent la lumière */
 if(tag){if(M.w<-5.5){ink*=1.-smoothstep(84.,102.,length(eye-P));c=al*(.45+E*.4);if(home.w>0.){vec3 d=abs(P-name.xyz);float k=name.w*step(d.y,.4)*step(length(d.xz),1.5);vec3 z=vec3(1.,.86,.8)*max(al.r,max(al.g,al.b));c=mix(c,mix(z*.34,mix(z,sunc,.75)*1.3,k),home.w);}}/* légende flottante : seulement de près */o=vec4(c*ink*vis,ink);return;}
 if(clear){float f=pow(1.-nv,3.);o=vec4((al*E*(.1+.5*f)+sp*(F*1.5+.012)+al*sc[2]*f*.02)*vis,.3+.5*f);return;}
 c*=mix(vis,max(vis,.8),max(lf,0.));if(lf>0.)c+=vec3(.06,.8,.3)*lf*(al*(.07+1.1*max(-n.y,0.)+.3*max(dot(n,normalize(vec3(sun.xyz-P))),0.))+.2*pow(1.-nv,3.5)*(1.-me));
 float bl=blur(P);if(em>0.)c*=1.-.6*bl;/* ce qui brille s'assombrit comme le reste */o=vec4(c,1.-bl);}`;
/* cristal, nacre, or rose : leur propre programme, le reste du bureau ne paie rien */
const GFS=`#version 300 es
precision highp float;centroid in vec3 P,N,C;centroid in vec2 L,D;in vec4 M;out vec4 o;
in float lf;uniform vec3 eye,sc[6];uniform sampler2D l0,l1,dec;uniform vec4 fire,hero,hat,hpos;uniform float mirror,dusk;uniform vec4 spc,spl,sun;uniform vec3 tone,sunc,peak;${ENV}${FOC}
/* bruit en nombres entiers : exact, donc sans couture */
float hi(ivec2 p){uvec2 q=uvec2(p)*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;return float(n>>8)/16777216.;}
float ni(vec2 p){vec2 i=floor(p),f=p-i;ivec2 j=ivec2(i);f=f*f*(3.-2.*f);return mix(mix(hi(j),hi(j+ivec2(1,0)),f.x),mix(hi(j+ivec2(0,1)),hi(j+ivec2(1,1)),f.x),f.y);}
/* repère de « From zero to Hero » : hat = pied (x,z), cosinus, sinus */
vec3 loc(vec3 p){p.xz-=hat.xy;return vec3(p.x*hat.z-p.z*hat.w,p.y-1.75,p.x*hat.w+p.z*hat.z);}
void main(){
 if(mirror>.5&&P.y<.001)discard;
 if(lf<0.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<-lf)discard;
 /* le monde du miroir n'existe qu'à travers la glace */
 bool glass=M.w<-10.5&&M.w>-12.5;vec3 lp=vec3(0.),le=lp;vec2 gp=vec2(0.);float gd=9.;
 if(glass){lp=loc(P);le=loc(eye);if(le.z<-1.7)discard;gp=(le+(lp-le)*((-1.75-le.z)/(lp.z-le.z))).xy;gd=gp.y<4.1?min(1.5-abs(gp.x),gp.y-.6):1.85-length(vec2(abs(gp.x)+.35,gp.y-4.1));if(gd<-.03)discard;}
 /* musée : hors du faisceau, tout s'assombrit */
 float vis=1.,bk=0.;if(spl.w>.001){vec3 ax=normalize(spc.xyz-spl.xyz);bk=1.-smoothstep(spc.w*.75,spc.w*1.45,length(P-spl.xyz-ax*dot(P-spl.xyz,ax)));vis=mix(1.-dusk,1.,glass?1.:bk);}
 vec3 V=normalize(eye-P),n=normalize(N),al=C,fn=normalize(cross(dFdx(P),dFdy(P)));float px=length(fwidth(P)),em=M.z;
 vec4 a=texture(l0,L);vec2 b=texture(l1,L).rg;a*=a;b*=b;vec3 E=a.x*sc[0]+a.y*sc[1]+a.z*sc[2]+a.w*sc[3]+b.x*sc[4]+b.y*sc[5];
 if(spl.w>.001){vec3 l=normalize(spl.xyz-P);E+=tone*spl.w*bk*(max(dot(n,l),0.)*.85+.15)*clamp(a.y*2.2,0.,1.);}
 /* le soleil d'ALPENGLOW éclaire ce qu'il longe */
 if(sun.w>.001){vec3 d=sun.xyz-P;float q=dot(d,d);E+=sunc*sun.w*(max(dot(n,d/sqrt(q)),0.)*.8+.2)*7./(3.+q)*smoothstep(260.,60.,q)*clamp(a.y*2.2,0.,1.);}
 float occ=clamp(a.y*1.7,0.,1.);bool cry=M.w>-7.5,prl=!cry&&M.w>-8.5;
 if(cry){if(dot(fn,V)<0.)fn=-fn;n=normalize(mix(n,fn,.88));}
 float nv=max(dot(n,V),.02);vec3 R=reflect(-V,n),sp=vec3(0.);if(M.w>-11.5||M.w<-13.5)sp=min(env(P,R,M.x,0,occ),vec3(1.6))*smoothstep(0.,.07,dot(n,V));/* sol et fond du miroir : mats, rien à refléter */
 vec3 ir=.5+.5*cos(6.2832*(nv*(cry?1.3:1.05)+dot(n,vec3(.35,.6,.2))+vec3(0.,.33,.67))),c;
 if(prl){float f=pow(1.-nv,2.);/* nacre */
  c=al*E*(.5+.22*ir)+al*sc[1]*.1*occ+sp*(.05+.3*f)*mix(vec3(1.),ir,.55)+mix(vec3(.6,.38,.9),vec3(1.,.55,.6),ir.x)*(.12+f)*E*.3+vec3(1.,.42,.16)*em;}
 else if(glass){/* le reflet : pion ou reine selon le moment, brume qui monte, éclats dorés */
  float w=hero.x,fl=hero.y,t=hero.w,deep=clamp((-1.75-lp.z)*.2,0.,1.),edge=0.;
  if(M.w>-11.5){float q=.62*ni(lp.xy*2.6+vec2(3.,-t*.35))+.38*ni(lp.xy*7.+9.),lim=em>.5?w:1.-w,a=lim*1.24-.12-q;if(a<0.)discard;edge=exp(-a*13.)*step(lim,.998);
   if(D.x>=0.)al*=1.-.8*texture(dec,D,-.6).a;
   vec3 l=min(E*1.1+.05,vec3(1.3));float top=.5+.5*n.y,side=smoothstep(-.2,.9,dot(n,normalize(vec3(-.55,.35,.75))));
   al*=.62+.5*ni(lp.xy*5.+vec2(lp.z*4.,3.));c=al*l*(.16+.95*side*side+.2*top)+al*sp*.9+vec3(.3,.42,.48)*pow(1.-nv,2.5)*.16;c+=vec3(1.,.55,.16)*edge*1.3;}
  else if(em>.5)c=mix(vec3(.007,.011,.014),vec3(.028,.043,.05),smoothstep(5.8,.2,gp.y))*(.6+.5*ni(gp*.9+vec2(t*.04,0.))+.35*ni(gp*2.3+vec2(9.,t*.05)));
  else c=al*(E*.75+.03);
  /* brume : dense au ras du sol, elle gonfle pendant le changement */
  float m1=ni(vec2(gp.x*1.1+t*.13,gp.y*1.5-t*.11)),m2=ni(vec2(gp.x*2.7-t*.19,gp.y*3.1-t*.26)),up=4.*w*(1.-w),fog=clamp(deep*.2+smoothstep(2.5+1.7*up,.3,gp.y)*(.2+.62*m1*m1+.28*m2)*(.45+.9*deep)+up*(.16+.5*m1*m2),0.,.93);
  c=mix(c,vec3(.07,.112,.128)*(.45+1.1*m1*m2+.4*m2)+vec3(1.,.55,.18)*fl*.13*(.3+m1),fog);
  c+=vec3(1.,.7,.32)*fl*exp(-dot(gp-vec2(0.,2.6),gp-vec2(0.,2.6))*.5)*.16;
  {vec2 g=vec2(gp.x*3.1,gp.y*3.1-t*.32),i=floor(g),f=g-i-.5;ivec2 j=ivec2(i);float a=hi(j),b=hi(j+57);vec2 o2=vec2(a-.5,b-.5)*.62;float s=exp(-dot(f-o2,f-o2)*260.)*step(.6-.35*fl,hi(j+91))*(.4+.6*sin(t*2.+a*30.));c+=vec3(1.,.6,.22)*max(s,0.)*(.7+3.*fl)*smoothstep(5.6,3.4,gp.y);}
  /* la glace : deux reflets obliques, bords ternis */
  float d=gp.x*.8+gp.y*.6+(le.x-gp.x)*.05,st=smoothstep(.0,.12,d-3.45)*smoothstep(.62,.5,d-3.45)+.6*smoothstep(0.,.05,d-4.25)*smoothstep(.2,.15,d-4.25);
  c+=vec3(.5,.62,.68)*(.05*st*(.5+E.y));c*=.2+.8*smoothstep(-.02,.34,gd);c*=mix(2.1,1.35,min(1.,spl.w));}/* de loin, la glace garde sa propre lueur */
 else if(M.w<-13.5){/* le vrai pion : bronze ancien, gravé */
  if(D.x>=0.)al*=1.-.8*texture(dec,D,-.6).a;c=al*E*(.55+.5*ni(P.xy*9.+30.))+al*sp*2.+vec3(.6,.5,.4)*sp*pow(1.-nv,4.)*.25+vec3(1.,.66,.3)*hero.y*al*3.*max(-loc(P+n).z+loc(P).z,0.);}
 else if(M.w<-12.5){/* le sol du diorama : ombre au pied du pion, lueur du miroir */
  vec3 q=loc(P);vec2 b=q.xz-hpos.xz;float r=dot(b,b);float g1=ni(q.xz*13.+40.),g2=ni(q.xz*31.+90.),g3=ni((q.xz+vec2(.025,-.04))*13.+40.);al*=.8+.22*g1+.2*g2+.22*(g1-g3);c=al*E*1.15*(1.-.75*exp(-r*3.4)*hpos.w)+sp*al*.35+sp*.02;c+=al*vec3(1.,.72,.36)*hero.y*5.*exp(-max(0.,q.z+1.7)*.55-q.x*q.x*.16);
  c+=vec3(.13,.17,.19)*E*smoothstep(1.4,0.,q.z+1.75)*smoothstep(-1.9,-1.6,q.z)*smoothstep(2.,1.,abs(q.x))*.5*ni(q.xz*2.4+vec2(hero.w*.12,hero.w*.09));}
 else if(M.w<-9.5){/* l'Anneau : or poli ; dans le feu, l'inscription s'écrit de gauche à droite, dehors puis dedans (em + 8) */
  /* poli comme du verre : il montre le bureau sombre vers le bas, et ne s'allume que là où il regarde le ciel de la pièce */
  vec2 a2=normalize(R.xz+1e-5);float h=R.y,/* que des sinus : le bruit en cases laissait un trait à chaque bord de case */st=.5+.5*sin(h*9.+a2.x*2.6+1.3*sin(a2.y*2.7+h*4.+1.)),big=.5+.27*sin(a2.x*3.1+h*3.+.8)+.23*sin(a2.y*4.3-h*2.+2.4+a2.x),rim=smoothstep(-.02,.22,h),win=smoothstep(.55,.95,a2.x*a2.x*(4.*a2.x*a2.x-3.)*sign(a2.x)*a2.x+.25*a2.y);vec3 l=min(E*.75+sc[1]*.3*occ,vec3(1.1));
  c=al*vec3(1.,.86,.7)*l*(.045+.42*big*big*st+.16*win*smoothstep(-.75,-.1,h));/* flancs : le bureau, sombre, en traînées */
  c+=l*rim*(mix(vec3(.05,.045,.008),vec3(.36,.34,.07),smoothstep(.2,.75,st))+vec3(.85,.78,.42)*pow(smoothstep(.45,.95,st*.6+big*.55),2.)*1.1+vec3(.5,.42,.2)*win);/* arêtes : or pâle et olive */
  c+=al*sp*(.25+.45*rim)+vec3(1.,.95,.85)*pow(1.-nv,5.)*l*.2;
  if(fire.z>.002){float ins=step(6.,em),x=em-8.*ins,u=fract(x),to=ins>.5?fire.y:fire.x;const float W=1020./2048.;/* le motif se répète : dérivées continues, donc pas de trait à la reprise */vec2 t=textureGrad(dec,vec2(D.x+fract(x*2.)*W,D.y),vec2(dFdx(x)*2.*W,dFdx(D.y))*.6,vec2(dFdy(x)*2.*W,dFdy(D.y))*.6).rg;float w=vn(vec2(u*70.,D.y*900.)),e=to*1.12-u-.05*w,on=smoothstep(0.,.05,e),lead=on*exp(-max(e,0.)*16.),
    f=.62+.38*vn(vec2(u*26.+ins*9.,fire.w*1.9))+.22*(vn(vec2(u*90.,fire.w*5.))-.5),z=on*fire.z;
   c*=1.-.35*fire.z;c+=al*vec3(1.,.3,.08)*z*.035;c+=vec3(1.,.2,.03)*t.g*t.g*z*(.75*f+1.6*lead);c=mix(c,mix(vec3(1.,.27,.05),vec3(1.,.5,.17),f*f+lead)*(1.9+1.7*f+2.6*lead),t.r*z);}}
 else if(!cry){/* or rose : un studio imaginaire dans ses reflets */
  float g=smoothstep(-.35,.75,R.y+.25*R.x)*.75+.5*smoothstep(.55,.95,abs(R.x))*(.5+.5*R.y)+.09;vec3 l=E*.8+sc[1]*.25*occ;c=al*l*(.16+g*1.15)+al*sp*1.1+vec3(1.,.8,.72)*pow(g,4.)*l*.3;}
 else{/* cristal : facettes nettes, éclats cherchés à l'intérieur, cime allumée */
  vec3 r=refract(-V,n,.66),s=vec3(0.),h;float k=1.;
  for(int i=0;i<3;i++){vec3 p=P+r*(.3+.7*float(i)),g=vec3(dot(p,vec3(.86,.21,.46)),dot(p,vec3(-.5,.16,.85)),dot(p,vec3(.12,.34,-.3)))*1.25;g+=.6*sin(g.yzx*1.7+float(i));h=floor(g);
   vec3 rn=vec3(h1(h.xy+h.z*7.1),h1(h.yz+h.x*3.7+4.),h1(h.zx+h.y*5.3+9.))-.5;float z=h1(h.xz+h.y*2.3+17.);s+=k*(min(env(P,reflect(r,normalize(rn)),.12,0,1.),vec3(1.5))*.5+E*(.12+z*z*z*1.5)+.02*sc[1]);k*=.62;}
  s=mix(s,E*.75,max(smoothstep(.12,.4,px),.8*smoothstep(.15,.75,em)));vec3 t=al*(.72+.5*ir)+.05*z3(ir);
  c=al*E*.26+t*s*.8+sp*(.07+.85*pow(1.-nv,4.))*mix(vec3(1.),ir,.35)+mix(al,peak,.55)*em*(.2+.42*em*em)*(.65+.55*nv);}
 float bl=blur(P);o=vec4(c*vis,1.-bl);}`.replace('z3(ir)','ir');
const SVS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;uniform mat4 VP;uniform float flip;out vec3 P,N;out vec2 U;void main(){P=aP;N=aN;U=aU;gl_Position=VP*vec4(aP.x,aP.y*flip,aP.z,1.);}`;
const SFS=`#version 300 es
precision highp float;in vec3 P,N;in vec2 U;out vec4 o;uniform sampler2D tex;uniform vec3 eye,sc[6];uniform float on,dim,time,lines,gain,refl;${ENV}${FOC}
void main(){vec3 V=normalize(eye-P),n=normalize(N);vec2 u=U;
 float s=clamp(on*1.6,0.,1.),h=clamp(on*2.2-.7,0.,1.);vec2 q=abs(u-.5)*2.;float m=step(q.x,s)*step(q.y,max(.012,h*h));vec2 z=vec2(.5)+(u-.5)/vec2(max(s,.02),max(h*h,.02));
 vec3 t=texture(tex,on<1.?z:u,-.35).rgb;t=t*t*(.35+.65*t);t+=(1.-h)*vec3(1.4)*step(.001,on);
 float sl=1.-lines*.22*(.5+.5*sin(u.y*lines*6.2832*170.));t*=sl*(1.-.35*pow(q.x*q.x*.6+q.y*q.y*.6,2.));
 vec3 c=t*m*gain*dim+vec3(.0035,.004,.0045);
 vec3 R=reflect(-V,n);float F=.035+.7*pow(1.-max(dot(n,V),0.),5.);c+=env(P,R,.1,0,1.)*F*.42*refl;c+=sc[1]*.0035*(.4+max(R.y,0.));
 o=vec4(c,1.-blur(P));}`;
/* YCH Zero : son image empilée en couches fines, donc une vraie tranche */
const ZVS=`#version 300 es
layout(location=0) in vec2 aU;uniform mat4 VP;uniform vec4 zp;uniform vec4 zr;uniform float flip;out vec2 U;out float H;const int K=16;
void main(){float k=float(gl_InstanceID)/float(K-1);H=k;U=aU;vec2 q=(aU-.5)*zp.zw*(1.-.004*(1.-k));vec3 p=vec3(q.x*zr.x+q.y*zr.y+zp.x,.12+k*zr.z,-q.x*zr.y+q.y*zr.x+zp.y);gl_Position=VP*vec4(p.x,p.y*flip,p.z,1.);}`;
const ZFS=`#version 300 es
precision highp float;in vec2 U;in float H;out vec4 o;uniform sampler2D tex;uniform vec3 lit;uniform float on,bz;
void main(){vec4 t=texture(tex,U,-.4);if(t.a<.55)discard;vec3 c=t.rgb*t.rgb;if(H<.99){o=vec4((c*.1+.004)*lit*(.4+.6*H),1.-bz);return;}
 vec2 p=U*vec2(440.,700.);bool s=p.x>83.8&&p.x<356.3&&p.y>69.6&&p.y<377.7,l=p.x>107.&&p.x<259.4&&p.y>532.&&p.y<609.;o=vec4(s?c*1.35*on+.004:l?c*.9*on:c*lit,1.-bz);}`;
/* fumée du passage à l'édition ghost : des volutes qui sortent de sous la base, éclairées par le filet lumineux */
const SMOKE=84,SMOKE_T=11.5,FVS=`#version 300 es
uniform mat4 VP;uniform float age;out vec3 P,W;out vec2 U;flat out vec4 K;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
void main(){float i=float(gl_InstanceID),s=fract(i*.618034),q=fract(i*.7548777+.13),w=h(i+.57),born=i<48.?.7*w*w:.6+2.8*w,life=4.6+3.6*h(i+.83),a=age-born,k=clamp(a/life,0.,1.);
 /* départ : le pourtour de la base, surtout l'avant */
 vec2 c,d;if(s<.5){c=vec2((q*2.-1.)*20.,13.6);d=vec2((q*2.-1.)*.55+(w-.5)*.5,1.);}else if(s<.86){float e=s<.68?1.:-1.;c=vec2(e*20.,1.5+(q*2.-1.)*12.);d=vec2(e,(q*2.-1.)*.5+(w-.5)*.6);}else{c=vec2((q*2.-1.)*19.,-11.);d=vec2((q*2.-1.)*.7,-1.);}
 float push=(9.+17.*h(i+.12))*(1.-exp(-max(a,0.)*.85)),r=3.2+(7.5+5.5*w)*(1.-exp(-max(a,0.)*.5));
 vec3 p=vec3(c.x,0.,c.y)+vec3(d.x,0.,d.y)/length(d)*push;p.x+=sin(a*.6+i)*1.3*k;p.z+=cos(a*.5+i*2.)*1.1*k;p.y=.9+r*.3+max(a,0.)*(.25+.55*h(i+.44))+3.4*k*k;
 vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;U=u;K=vec4(i*3.17,k,(h(i+.7)-.5)*.5*a+i,0.);K.w=a<=0.||a>=life?0.:smoothstep(0.,.1,k)*pow(1.-k,1.35);
 vec3 R=normalize(vec3(VP[0][0],VP[1][0],VP[2][0])),T=normalize(vec3(VP[0][1],VP[1][1],VP[2][1]));P=p+R*u.x*r+T*u.y*r*.72;W=vec3((VP*vec4(P,1.)).w,r,a);gl_Position=K.w>0.?VP*vec4(P,1.):vec4(2.,2.,2.,1.);}`,FFS=`#version 300 es
precision highp float;in vec3 P,W;in vec2 U;flat in vec4 K;out vec4 o;uniform vec3 glow,room;uniform float age;
uniform sampler2D tex;
void main(){float e=1.-dot(U,U);if(e<=0.)discard;
 /* bords fondus : bureau, coque, caméra */
 vec3 b=abs(P-vec3(0.,2.,1.5))-vec3(21.4,1.8,13.9);float d=length(max(b,0.)),g=length(max(b.xz,0.));
 float f=K.w*smoothstep(0.,2.6,P.y)*smoothstep(0.,2.4,d)*smoothstep(6.,26.,W.x)*.55*e;if(f<.004)discard;
 float c=cos(K.z),s=sin(K.z);vec2 q=(mat2(c,s,-s,c)*U*1.5+K.x)*.125;q+=(texture(tex,q*.7+age*vec2(.012,-.009)).gb-.5)*.2;
 float n=texture(tex,q).r,a=f*smoothstep(.2+.22*K.y,.85,n*.75+e*.42);if(a<.003)discard;
 /* creux sombres, crêtes claires ; tout près du filet, la lumière tire vers le blanc */
 float near=exp(-g*.2)*exp(-max(P.y-1.,0.)*.17),v=smoothstep(.25,.8,n);
 vec3 l=mix(glow,vec3(dot(glow,vec3(.35))),.12+.3*near*v)*(1.35*near+.13*exp(-g*.05))*(.35+1.1*v)+room*(.35+.9*v)*(.7+.3*U.y);
 o=vec4(l*a,a);}`;
const QVS=`#version 300 es
out vec2 U;void main(){U=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(U*2.-1.,0.,1.);}`;
const BFS=`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D tex;uniform vec2 px;uniform float th;
void main(){vec3 s=vec3(0.);const float w[3]=float[3](.294,.235,.118);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?.5:.25)*(y==0?.5:.25);vec3 c=min(texture(tex,U+vec2(x,y)*px).rgb,vec3(6.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.5,th*2.2,l);}s+=c*k;}o=vec4(s,1.);}`;
const CFS=`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D tex,b1,b2,b3;uniform float time,fade,asp;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 s=texture(tex,U);vec3 c=s.rgb;
 /* flou léger là où la mise au point n'est pas : ce qui est net ne bave pas dessus */
 if(s.a<.99){vec2 e=vec2(1./asp,1.)*.0062*(1.-s.a);float w=1./(1.+max(c.r,max(c.g,c.b)));vec3 z=c*w;for(int i=1;i<17;i++){float f=float(i),a=f*2.39996;vec4 q=texture(tex,U+vec2(cos(a),sin(a))*sqrt(f/16.)*e);float k=max(0.,1.-q.a)/(1.+max(q.r,max(q.g,q.b)));z+=q.rgb*k;w+=k;}c=z/w;}
 c+=texture(b1,U).rgb*.2+texture(b2,U).rgb*.17+texture(b3,U).rgb*.14;
 vec2 q=U-.5;q.x*=mix(1.,asp,.35);c*=1.-.62*smoothstep(.15,.85,dot(q,q)*1.9);c*=fade*1.12;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(U*977.+fract(time))-.5)*.022;o=vec4(c,1.);}`;

let live=null,revived=0;
export async function open(start,reveal){if(live)return;live=true;try{live=await run(start,reveal)}catch(e){live=null;throw e}}
export const isOpen=()=>!!live;

/* l'édition ghost se débloque avec les cinq clés */
export const unlocked=()=>localStorage.getItem('ych_theme_unlocked')==='1';
async function run(start,reveal){
  let ghost=unlocked()&&!reveal&&localStorage.getItem('ych_deck')!=='classic',morphing=false;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- habillage ---------- */
  const root=document.createElement('div');root.id='deck';root.setAttribute('role','dialog');root.setAttribute('aria-label','Cyberdeck');root.tabIndex=-1;
  root.innerHTML='<canvas class="dk-cv"></canvas><div class="dk-pan" hidden></div><div class="dk-tip" hidden></div><div class="dk-hint"></div><div class="dk-load"><i></i><span></span></div><nav class="dk-bar"></nav>';
  document.body.appendChild(root);
  const cv=root.querySelector('.dk-cv'),pan=root.querySelector('.dk-pan'),tip=root.querySelector('.dk-tip'),bar=root.querySelector('.dk-bar'),hint=root.querySelector('.dk-hint'),load=root.querySelector('.dk-load');
  const step=(k,s)=>{load.style.setProperty('--k',k);load.lastChild.textContent=s;return new Promise(r=>setTimeout(r,16))};
  const others=[...document.body.children].filter(e=>e!==root&&e.tagName!=='DIALOG'&&e.tagName!=='SCRIPT'&&!e.inert&&!e.classList.contains('lb'));
  const scroll0=scrollY;others.forEach(e=>e.inert=true);document.documentElement.classList.add('deck-on');scrollTo({top:0,behavior:'instant'});
  let dead=false,raf=0,leave=()=>{};const off=[];
  const listen=(t,n,f,o)=>{t.addEventListener(n,f,o);off.push(()=>t.removeEventListener(n,f,o))};
  function close(){
    if(dead)return;dead=true;cancelAnimationFrame(raf);leave();off.forEach(f=>f());others.forEach(e=>e.inert=false);document.documentElement.classList.remove('deck-on');
    const l=gl&&gl.getExtension('WEBGL_lose_context');root.classList.add('out');root.inert=true;setTimeout(()=>{root.remove();l&&l.loseContext()},still?0:350);
    scrollTo({top:scroll0,behavior:'instant'});live=null;if(/^#deck/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);dispatchEvent(new Event('deckclose'));
  }
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl||!gl.getExtension('EXT_color_buffer_float')){close();throw Error('webgl')}
  try{
  /* les fiches d'abord : leurs lecteurs se chargent pendant que le bureau se construit */
  const G=guest({root,T,fx,items:ITEMS,back:()=>{if(!dead&&place.startsWith('@'))go('deck')}});off.push(G.dispose);const Z=sfx();off.push(Z.dispose);G.warm&&G.warm(ITEMS);
  await step(.1,T('assemblage du châssis','assembling the chassis'));
  let m=build(ghost);if(m.magic===undefined)await resync('magic');
  await step(.4,T('câblage','wiring'));
  /* ---------- programmes ---------- */
  function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);p['s'+t]=h}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(p['s'+gl.VERTEX_SHADER])+gl.getShaderInfoLog(p['s'+gl.FRAGMENT_SHADER]));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
  const pS=prog(VS,FS),pG=prog(SVS,SFS),pJ=m.gem[1]?prog(VS,GFS):null,pZ=prog(ZVS,ZFS),pB=prog(QVS,BFS),pC=prog(QVS,CFS);
  const vao=(arrs,ix)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);arrs.forEach(([d,n],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});
    if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}return v};
  const vZ=vao([[new Float32Array([0,0,1,0,0,1,1,1]),2]]),v0=gl.createVertexArray();
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  function tex(w,h,int,fmt,type,data,min=gl.LINEAR){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
  function pic(t,src,first,pre){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    if(first){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8)}}
  /* ---------- lumière ---------- */
  const img=src=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>x(Error('image '+src));i.src=src});
  const zi=await Promise.all([img('assets/ych-zero.webp'),...['700 40px "Chakra Petch"','600 20px "JetBrains Mono"','400 20px VT323'].map(f=>document.fonts.load(f).catch(()=>{}))]).then(r=>r[0]);
  /* une édition = sa géométrie, sa lumière, ses étiquettes */
  const made={};
  /* le cache a gardé une ancienne partie du code : on la renouvelle, puis on recharge une seule fois */
  async function resync(k){
    try{if(localStorage.getItem('ych_deck_sync')===k)return;localStorage.setItem('ych_deck_sync',k)}catch{return}
    await Promise.all([...new Set(performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/\/deck\/[^?]*\.js$/.test(u)))].map(u=>fetch(u,{cache:'reload'}).catch(()=>{})));
    history.replaceState(null,'','#deck');location.reload();await new Promise(()=>{});
  }
  let tP=null;
  async function edition(g,m){
    if(made[g])return made[g];m=m||build(g);const n=g?'light-ghost':'light',[li,sc]=await Promise.all([img(new URL(n+'.webp?'+m.sig,import.meta.url).href),import('./'+n+'.js?'+m.sig)]);if(sc.SIG!==m.sig)await resync(m.sig+sc.SIG);
    const W=m.LM,c2=document.createElement('canvas');c2.width=W*3;c2.height=W*2;const k2=c2.getContext('2d',{willReadFrequently:true});k2.drawImage(li,0,0);
    const A=new Uint8Array(W*W*4),B=new Uint8Array(W*W*4);
    for(let k=0;k<6;k++){const d=k2.getImageData(k%3*W,(k/3|0)*W,W,W).data,o=k<4?A:B,q=k<4?k:k-4;for(let i=0;i<W*W;i++)o[i*4+q]=d[i*4]}
    const tA=tex(W,W,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,A),tB=tex(W,W,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,B);c2.width=1;
    for(const d of m.decals)if(d.draw.img){const i=await img(d.draw.img).catch(()=>null);d.draw=(x,w,h)=>{if(i)x.drawImage(i,0,0,w,h)}}
    const dc=document.createElement('canvas');dc.width=ATLAS;dc.height=m.AH;const x=dc.getContext('2d');
    for(const d of m.decals){x.save();x.beginPath();x.rect(d.r[0]-1,d.r[1]-1,d.r[2]+2,d.r[3]+2);x.clip();x.translate(d.r[0],d.r[1]);
      if(d.draw.call)d.draw(x,d.r[2],d.r[3]);x.restore()}
    const tD=gl.createTexture();pic(tD,dc,1,1);dc.width=1;
    /* affiches au mur : une seule image pour les deux éditions */
    if(!tP){tP=gl.createTexture();const l=m.sheets||[];dc.width=l.length?2048:1;dc.height=l.length?m.PH:1;const c=dc.getContext('2d');for(const{r,img:u}of l){c.fillStyle='#cdbb94';c.fillRect(...r);if(u.call){c.save();c.beginPath();c.rect(...r);c.clip();c.clearRect(...r);c.translate(r[0],r[1]);u(c,r[2],r[3]);c.restore();continue}const i=await img(u).catch(()=>null);if(i)c.drawImage(i,...r)}pic(tP,dc,1,1);dc.width=1}
    return made[g]={tA,tB,tD,scale:sc.SCALE,vao:vao([[m.P,3],[m.N,3],[m.L,2],[m.D,2],[m.C,3],[m.M,4]],m.I),solid:m.solid,base:m.base,fine:m.fine,clear:m.clear,part:m.part,vr:m.vr,gem:m.gem,magic:m.magic};
  }
  let ed=await edition(ghost,m);
  await step(.65,T('mise sous tension','powering up'));
  /* ---------- écrans ---------- */
  const S={};m.screens.forEach(s=>{const p=painters[s.id],c=document.createElement('canvas');c.width=p.w;c.height=p.h;s.cv=c;s.x=c.getContext('2d');s.t=gl.createTexture();s.vao=vao([[new Float32Array(s.p),3],[new Float32Array(s.nn),3],[new Float32Array(s.uv),2]],new Uint16Array(s.ix));s.on=0;s.goal=0;s.dim=1;s.at=-9;s.f=p;pic(s.t,c,1);S[s.id]=s});
  const zc=document.createElement('canvas');zc.width=660;zc.height=1050;const zx=zc.getContext('2d'),zt=gl.createTexture();let zAt=-9;
  function zero(){const k=1.5,x=zx;x.globalCompositeOperation='source-over';x.clearRect(0,0,660,1050);x.drawImage(zi,0,0,660,1050);x.globalCompositeOperation='screen';const a=$('dvCv'),l=$('dvLcd'),mn=$('dvMenu'),off=$('dv').classList.contains('off');
    if(a.width)x.drawImage(a,83.8*k,69.6*k,272.5*k,204.4*k);
    if(!off){const ph=getComputedStyle(mn).getPropertyValue('--ph')||'#22e0ff',bs=[...mn.children],i=bs.findIndex(b=>b.classList.contains('on')),f=clamp(i-2,0,bs.length-5),rh=103.7*k/5;x.font='400 '+17*k+'px VT323';x.textBaseline='middle';
      for(let r=0;r<5;r++){const b=bs[f+r],y=274*k+r*rh;if(f+r===i){x.fillStyle=ph;x.fillRect(83.8*k,y,272.5*k,rh)}x.globalCompositeOperation=f+r===i?'source-over':'screen';x.fillStyle=f+r===i?'#0d0600':ph;x.fillText('▸  '+b.textContent,92*k,y+rh/2);x.globalCompositeOperation='screen'}}
    x.globalCompositeOperation='multiply';x.drawImage(l,107.2*k,532.9*k,152.1*k,76*k);x.globalCompositeOperation='destination-in';x.drawImage(zi,0,0,660,1050);x.globalCompositeOperation='source-over'}
  zero();pic(zt,zc,1);
  /* ---------- cibles de rendu ---------- */
  let vw=0,vh=0,rw=0,rh=0,q=1,rt=null;
  const HF=[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];
  function target(w,h,mip){const t=tex(w,h,...HF,null,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d=null;
    if(mip){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.generateMipmap(gl.TEXTURE_2D)}return{t,f,d,w,h}}
  function size(){vw=root.clientWidth;vh=root.clientHeight;const r=Math.min(devicePixelRatio||1,1.75)*q;rw=Math.max(2,Math.round(vw*r));rh=Math.max(2,Math.round(vh*r));cv.width=rw;cv.height=rh;
    if(rt){for(const k of[rt.hdr,rt.mir,...rt.b]){gl.deleteTexture(k.t);gl.deleteFramebuffer(k.f);k.d&&gl.deleteRenderbuffer(k.d)}gl.deleteFramebuffer(rt.ms);rt.rb.forEach(b=>gl.deleteRenderbuffer(b))}
    const ms=gl.createFramebuffer(),rb=[gl.createRenderbuffer(),gl.createRenderbuffer()],n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
    [[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([f,a],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,rb[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,rw,rh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,rb[i])});
    const d=k=>[Math.max(2,rw/k|0),Math.max(2,rh/k|0)];rt={ms,rb,hdr:target(rw,rh),mir:target(...d(2.5),true),b:[target(...d(4)),target(...d(10)),target(...d(26))]};layout()}

  /* ---------- caméra ---------- */
  const NAMES=[['deck','Vue d’ensemble','Overview'],['main','Projets','Projects'],['left','Compétences','Skills'],['right','Parcours','Background'],['term','Terminal','Terminal'],['contact','Contact','Contact'],['zero','YCH Zero','YCH Zero']];
  const cam={eye:[0,0,0],at:[0,0,0],up:[0,1,0],sh:0};let from=null,to=null,tm=1,dur=1.3,place='deck',busy=false;
  const spot={it:null,v:0,t0:0,s0:0},rise={v:0,to:0,auto:0};/* montée au-dessus d'un objet à deux faces */const mouse={x:0,y:0,sx:0,sy:0},orb={y:0,p:0,z:1,ty:0,tp:0,tz:1};
  const slim=()=>vw<760||vw/vh<.95;
  function view(id){
    const asp=vw/vh;
    if(id==='deck'){const d=Math.max(114,(slim()?28:57)/(TF*asp)),dir=unit([-.13,.42,1]),c=[slim()?3:1,slim()?15.6:13.4,1];return{eye:add(c,dir,d),at:c,up:[0,1,0],sh:0}}
    if(id==='zero'){const h=m.zero.h,d=Math.max(h/2/TF/.8,m.zero.w/2/(TF*asp)/.8),c=[m.zero.c[0],1.5,m.zero.c[2]],r=m.zero.rot;return{eye:add(c,unit([Math.sin(r)*.16,1,Math.cos(r)*.16]),d),at:c,up:unit([-Math.sin(r),0,-Math.cos(r)]),sh:0}}
    if(id[0]==='@'){const it=ITEMS.find(i=>'@'+i.id===id),k=it.top?ease(rise.v):0,R=lerp(it.wall?it.h/2:Math.max(it.h/2,it.r),it.r*.84,k)*(slim()?1.15:1),s=slim(),tl=it.top||it.h>13,d=Math.max(16,R/TF/(s?tl?.36:.42:.68),(it.wall?it.r:R)/(TF*asp)/(s?.8:.42)),b=lerp(Math.atan2(it.el||.42,1.024),it.top||0,k),z=(it.az||(it.at[0]>0?-.217:.217))*(1-k*1.6),dir=[Math.sin(z)*Math.cos(b),Math.sin(b),Math.cos(z)*Math.cos(b)],c=[it.at[0],it.at[1]+lerp(it.h/2-(s?0:it.h*.09-(it.up||0)),it.h*.52,k),it.at[2]],r=unit(cross(dir,[0,1,0])).map(v=>-v),o=s?0:TF*asp*d*.3,a=add(c,r,o);return{eye:add(a,dir,d),at:a,up:[0,1,0],sh:s?tl?.48:.42:0}}
    const s=S[id],fw=slim()?.93:{main:.8,left:.8,right:.82,term:.72,contact:.5}[id],fh=slim()?.42:{main:.8,left:.84,right:.78,term:.42,contact:.6}[id],d=Math.max(s.h/2/TF/fh,s.w/2/(TF*asp)/fw);
    return{eye:add(s.c,s.n,d),at:s.c,up:s.u,sh:slim()?.46:id==='term'?.3:id==='contact'?.12:.035}}
  function turn(v){rise.auto=0;rise.to=v;G.side&&G.side(v)}
  function basis(c){const f=unit(sub(c.at,c.eye)),r=unit(cross(f,c.up)),u=cross(r,f);return{f,r,u}}
  let now={},VPm=null;
  function matrix(c){const{f,r,u}=basis(c),e=c.eye,n=1.5,F=500,asp=vw/vh,px=1/(TF*asp),py=1/TF,a=-(F+n)/(F-n),b=-2*F*n/(F-n),R=[...r,-dot(r,e)],U=[...u,-dot(u,e)],Z=[-f[0],-f[1],-f[2],dot(f,e)];
    const o=new Float32Array(16);for(let i=0;i<4;i++){o[i*4]=px*R[i];o[i*4+1]=py*U[i]-c.sh*Z[i];o[i*4+2]=a*Z[i]+(i===3?b:0);o[i*4+3]=-Z[i]}return o}
  function project(p){const M=VPm,x=M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],y=M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];return[(x/w*.5+.5)*vw,(.5-y/w*.5)*vh,w]}
  function ray(cx,cy){const{f,r,u}=basis(now),x=(cx/vw*2-1)*TF*vw/vh,y=((1-cy/vh*2)-now.sh)*TF;return[now.eye,unit(add(add(f,r,x),u,y))]}
  /* ---------- panneaux de lecture, posés exactement sur la dalle ---------- */
  let shown=null,psize=null;
  const P=panels({T,fx,go:id=>go(id),close,root,S,refresh:()=>{for(const k in S)S[k].at=-9}});
  function panel(id){
    if(shown===id)return;if(shown){P.leave(shown,pan);S[shown]&&(S[shown].dim=1)}
    shown=id;pan.hidden=!id;pan.className='dk-pan'+(id?' p-'+id:'');if(id){pan.textContent='';P.enter(id,pan);layout();pan.scrollTop=0;requestAnimationFrame(()=>pan.classList.add('in'))}
  }
  leave=()=>panel(null);
  function layout(){if(!shown||!vw)return;const s=S[shown];
    if(slim()){pan.style.cssText='';pan.classList.add('sheet');const h=vh*.5+S[shown].h/2/TF/len(sub(view(shown).eye,s.c))*vh/2-.46*vh/2+14;pan.style.top=Math.min(h,vh*.62)+'px';return}
    pan.classList.remove('sheet');pan.style.top='';const v=view(shown),d=len(sub(v.eye,s.c)),k=vh/2/TF/d;psize=[Math.round(s.w*k),Math.round(s.h*k)];pan.style.width=psize[0]+'px';pan.style.height=psize[1]+'px'}
  function pin(){if(!shown||slim())return;const s=S[shown],[w,h]=psize,c=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>project(add(add(s.c,s.r,a*s.w/2),s.u,b*s.h/2)));
    const [x0,y0]=c[0],[x1,y1]=c[1],[x2,y2]=c[2],[x3,y3]=c[3],dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,i=(dx1*dy3-dx3*dy1)/D;
    if(tm>=1&&Math.abs(g)+Math.abs(i)<1e-4){pan.style.transform=`translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px) scale(${((x1-x0)/w).toFixed(4)})`;return}
    const a=[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+i*x3)/h,(y3-y0+i*y3)/h,0,i/h,0,0,1,0,x0,y0,0,1];pan.style.transform=`matrix3d(${a.map(v=>v.toFixed(8)).join()})`}
  function go(id,quick){
    if(dead)return;if(id===place&&!quick&&tm>=1){if(id!=='deck')go('deck');return}
    panel(null);from={eye:now.eye||view('deck').eye,at:now.at||view('deck').at,up:now.up||[0,1,0],sh:now.sh||0};place=id;tm=0;rise.auto=0;if(spot.v<.03)spot.s0=0;if(id[0]==='@')rise.v=rise.to=0;G.prepare&&G.prepare(id[0]==='@'?ITEMS.find(i=>'@'+i.id===id):null);dur=still||quick?.001:id==='deck'?1.25:1.45;orb.ty=orb.tp=0;orb.tz=1;fx('open');
    tip.hidden=true;G.hover(null);hint.classList.add('gone');[...bar.querySelectorAll('[data-id]')].forEach(b=>b.setAttribute('aria-current',b.dataset.id===id?'true':'false'));root.dataset.at=id;const b=bar.querySelector('[aria-current=true]');if(b)bar.scrollLeft=b.offsetLeft-60;
  }
  /* ---------- commandes physiques ---------- */
  const HUES=[[1,.07,.42],[1,.33,.04],[.05,.8,1],[.1,1,.35],[0,0,0]];let hue=ghost?2:0,lamp=1,fan=true,power=true,haloC=HUES[hue].slice(),lampV=0;
  const press=new Float32Array(80),aim=new Float32Array(80);
  const ACT={glow(){hue=(hue+1)%HUES.length},lamp(){lamp=lamp?0:1},fan(){fan=!fan;S.temp.at=-9},power(){if(morphing)return;power=!power;if(power)boot();else{for(const k in S)S[k].goal=0;if(place!=='deck')go('deck')}}};
  const LAB={glow:['Couleur du halo','Glow colour'],lamp:['Lampe de la pièce','Room lamp'],fan:['Ventilateur','Fan'],power:['Ne pas toucher','Do not touch']};
  let tellT=0;function tell(s){hint.textContent=s;hint.classList.remove('gone');clearTimeout(tellT);tellT=setTimeout(()=>hint.classList.add('gone'),2600)}
  const waits=[];function later(ms,f){waits.push(setTimeout(()=>dead||f(),still?0:ms))}
  function boot(mute){['temp','clock','term','matrix','main','left','right','contact'].forEach((k,i)=>later([150,300,520,640,900,1350,1650,1900][i],()=>{if(power){S[k].goal=1;mute||fx('tick')}}))}
  off.push(()=>waits.forEach(clearTimeout));
  /* fumée : préparée dans le noir, lâchée quand la lumière revient */
  let pF=null,puff=-1,tF=null;
  function brew(){const n=256,d=new Uint8Array(n*n*4),g=(s,c)=>{const L=[];for(let i=0;i<c*c;i++){const v=Math.sin(i*127.1+s*311.7)*43758.5453;L.push(v-Math.floor(v))}return(x,y)=>{x*=c/n;y*=c/n;const i=x|0,j=y|0,f=x-i,h=y-j,a=f*f*(3-2*f),b=h*h*(3-2*h),q=(u,v)=>L[v%c*c+u%c];return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)}};
    const a=g(1,13),b=g(2,28),c=g(3,59),e=g(4,117),w=g(5,11),v=g(6,11);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;d[o]=255*(a(x,y)*.52+b(x,y)*.27+c(x,y)*.14+e(x,y)*.07);d[o+1]=255*w(x,y);d[o+2]=255*v(x,y);d[o+3]=255}
    tF=tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);pF=prog(FVS,FFS)}
  /* confettis, neige : soleil : un seul programme */
  const DUSK=.68;let pP=null,pX=false;const props=()=>{if(!pP&&!pX)try{pP=prog(PVS,PFS)}catch(e){pX=true;console.warn(e)}return pP};
  if(!still)props();/* préparés maintenant, pas au premier clic */
  /* changement d'édition : tout s'éteint, la coque est échangée dans le noir, tout se rallume */
  const wait=ms=>new Promise(r=>later(ms,r));
  async function morph(g,say){
    if(morphing||g===ghost){if(say&&!morphing)tell(say);return}morphing=true;if(place!=='deck'){go('deck');await wait(1300)}
    waits.forEach(clearTimeout);power=false;lamp=0;for(const k in S)S[k].goal=0;fx('press');if(!still&&Z.swap)Z.swap(false,g);if(g&&!still&&!pF)try{brew()}catch(e){console.warn(e)}await wait(1300);
    try{const n=await edition(g);if(dead)return;ed=n;ghost=g;puff=-1;hue=g?2:0;haloC.fill(0);localStorage.setItem('ych_deck',g?'ghost':'classic')}catch(e){console.warn(e)}
    await wait(500);if(dead)return;power=true;if(g&&pF&&!still)puff=last;if(!still&&Z.swap)Z.swap(true,ghost);await wait(700);boot(!still&&Z.swap);await wait(1500);lamp=1;morphing=false;paintBar();tell(say||(ghost?T('Édition ghost','Ghost edition'):T('Édition d’origine','Original edition')))}
  /* ---------- pointage ---------- */
  function hit(x,y){const[o,d]=ray(x,y);let best=null,bt=1e9;
    for(const h of m.hot){const c=sub(h.c,o),t=dot(c,d),k=Math.sqrt(Math.max(0,dot(c,c)-t*t));if(k<h.r&&t-h.r<bt){bt=t-h.r*1.2;best={hot:h.id}}}
    for(const it of ITEMS){if(it.wall){const t=(it.at[2]-o[2])/d[2],p=add(o,d,t);if(t>0&&t<bt&&Math.abs(p[0]-it.at[0])<it.r&&p[1]>it.at[1]&&p[1]<it.at[1]+it.h){bt=t;best={item:it}}continue}/* une pièce haute et fine se touche sur toute sa hauteur */for(const y of it.h>it.r*3?[it.r,it.h/2,it.h-it.r]:[it.h/2]){const c=sub([it.at[0],it.at[1]+y,it.at[2]],o),t=dot(c,d),k=Math.sqrt(Math.max(0,dot(c,c)-t*t));if(k<it.r&&t-it.r<bt){bt=t-it.r*1.2;best={item:it}}}}
    for(const id of['main','left','right','term','contact']){const s=S[id],n=dot(d,s.n);if(n>=0)continue;const t=dot(sub(s.c,o),s.n)/n,p=sub(add(o,d,t),s.c),u=dot(p,s.r)/s.w,v=dot(p,s.u)/s.h;if(t<bt&&Math.abs(u)<.53&&Math.abs(v)<.53){bt=t;best={scr:id,u,v}}}
    {const z=m.zero,t=(1.6-o[1])/d[1],p=add(o,d,t),a=p[0]-z.c[0],b=p[2]-z.c[2],c=Math.cos(z.rot),s=Math.sin(z.rot),u=(a*c-b*s)/z.w+.5,v=(a*s+b*c)/z.h+.5;if(t>0&&t<bt&&u>0&&u<1&&v>0&&v<1)best={zero:1,u:u*440,v:v*700}}
    return best}
  /* un clic sur l'appareil posé là actionne les vrais boutons de la page */
  function device(u,v){const dv=$('dv'),r=dv.getBoundingClientRect(),k=440/r.width;let b=null,ar=1e9;
    if(u>83.8&&u<356.3&&v>274&&v<377.7){const mn=$('dvMenu'),bs=[...mn.children],i=bs.findIndex(b=>b.classList.contains('on'));b=bs[clamp(i-2,0,bs.length-5)+clamp(Math.floor((v-274)/20.74),0,4)]}
    else if(u>83.8&&u<356.3&&v>69.6&&v<274){const s=$('dvScreen'),q=s.getBoundingClientRect();s.dispatchEvent(new MouseEvent('click',{bubbles:false,clientX:q.left+(u-83.8)/272.5*q.width,clientY:q.top+(v-69.6)/204.4*q.height}));zAt=-9;return}
    else dv.querySelectorAll('.dv-b').forEach(e=>{const q=e.getBoundingClientRect(),x=(q.left-r.left)*k,y=(q.top-r.top)*k,w=q.width*k,h=q.height*k;if(u>x-3&&u<x+w+3&&v>y-3&&v<y+h+3&&w*h<ar){ar=w*h;b=e}});
    if(b){b.click();zAt=-9;return true}}
  let drag=null,hov=null;
  listen(cv,'pointerdown',e=>{drag={x:e.clientX,y:e.clientY,oy:orb.ty,op:orb.tp,mv:0};cv.setPointerCapture(e.pointerId)});
  listen(cv,'pointermove',e=>{mouse.x=e.clientX/vw*2-1;mouse.y=e.clientY/vh*2-1;
    if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.mv=Math.max(drag.mv,Math.hypot(dx,dy));if(place==='deck'&&drag.mv>6){orb.ty=clamp(drag.oy-dx/vw*(slim()?1.5:1.9),-.95,.95);orb.tp=clamp(drag.op+dy/vh*1.1,-.27,.62);hov=null;tip.hidden=true;G.hover(null);cv.style.cursor='grabbing'}return}
    if(e.pointerType==='touch')return;hov=tm>=1?hit(e.clientX,e.clientY):null;let s='';if(hov){if(hov.hot)s=T(...LAB[hov.hot]||['','']);else if(hov.scr&&place!==hov.scr){const n=NAMES.find(n=>n[0]===hov.scr);s=T(n[1],n[2])}else if(hov.zero&&place!=='zero')s='YCH Zero'}
    G.hover(hov&&hov.item||null);cv.style.cursor=s||(hov&&(hov.zero||hov.item))?'pointer':place==='deck'?'grab':'default';tip.hidden=!s;if(s){tip.textContent=s;tip.style.transform=`translate(${Math.min(e.clientX+16,vw-190)}px,${e.clientY+18}px)`}});
  listen(cv,'pointerleave',()=>{tip.hidden=true;hov=null;G.hover(null)});
  listen(cv,'pointercancel',()=>{drag=null});
  listen(cv,'pointerup',e=>{const d=drag;drag=null;if(!d||d.mv>6||tm<1)return;const h=hit(e.clientX,e.clientY);if(!h){if(place!=='deck')go('deck');return}
    if(h.item){go('@'+h.item.id);return}if(h.hot){ACT[h.hot]?.();fx('press');return}if(h.zero){if(place==='zero')device(h.u,h.v);else go('zero');return}if(!power){tell(T('L’appareil est éteint : appuyez sur le bouton rouge','The deck is off: press the red button'));return}if(h.scr!==place)go(h.scr)});
  listen(cv,'wheel',e=>{e.preventDefault();if(place==='deck')orb.tz=clamp(orb.tz*(1+e.deltaY*.0007),.62,1.18)},{passive:false});
  listen(document,'keydown',e=>{
    const i=m.keyAt[e.code];if(i!==undefined&&!e.repeat)aim[i]=1;if(document.querySelector('dialog[open],.lb.open'))return;
    const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if(e.key==='Escape'){e.preventDefault();place==='deck'?close():go('deck');return}
    if(typing||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key>='1'&&e.key<='6'){go(NAMES[+e.key][0]);return}
    if(place==='deck'&&e.key.startsWith('Arrow')){orb.ty=clamp(orb.ty+({ArrowLeft:-.2,ArrowRight:.2}[e.key]||0),-.95,.95);orb.tp=clamp(orb.tp+({ArrowUp:.12,ArrowDown:-.12}[e.key]||0),-.27,.62);e.preventDefault()}
  });
  listen(document,'keyup',e=>{const i=m.keyAt[e.code];if(i!==undefined)aim[i]=0});listen(window,'blur',()=>aim.fill(0));
  listen(root,'keydown',e=>{if(e.key!=='Tab')return;const f=[...root.querySelectorAll('button,a[href],input,[tabindex="0"]')].filter(b=>b.getClientRects().length);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===root)){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}});
  let rz=0;listen(window,'resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(dead)return;size();if(tm>=1){tm=.999;}},90)});
  /* la carte graphique a lâché (pilote redémarré, veille) : le bureau revient tout seul, une fois par minute au plus */
  listen(cv,'webglcontextlost',e=>{e.preventDefault();const to=place;close();if(Date.now()-revived<60000)return;revived=Date.now();setTimeout(()=>{if(!live&&!document.querySelector('dialog[open]'))open(to).then(()=>history.replaceState(null,'','#deck')).catch(()=>{})},900)});
  /* ---------- barre ---------- */
  function paintBar(){bar.innerHTML=NAMES.map(([id,f,e])=>`<button type="button" data-id="${id}" aria-current="${id===place}">${T(f,e)}</button>`).join('')+(unlocked()?`<button type="button" class="dk-g" aria-pressed="${ghost}">Ghost</button>`:'')+`<button type="button" class="dk-x">${T('Quitter','Exit')} <kbd>esc</kbd></button>`}
  paintBar();listen(bar,'click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('dk-x'))return close();if(b.classList.contains('dk-g'))return void morph(!ghost);if(morphing)return;if(!power&&b.dataset.id!=='deck'&&b.dataset.id!=='zero'){ACT.power()}if(b.dataset.id!==place)go(b.dataset.id)});
  const relang=new MutationObserver(()=>setTimeout(()=>{if(dead)return;paintBar();G.paint();for(const k in S)S[k].at=-9;const s=shown;if(s){panel(null);panel(s)}},0));relang.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});off.push(()=>relang.disconnect());
  /* liens et sonar de la page : ils bougent la caméra au lieu de faire défiler */
  const oldGo=CyProjects.go;CyProjects.go=id=>{P.pick(id);go('main')};off.push(()=>CyProjects.go=oldGo);
  for(const[id,s]of[['skills','left'],['projects','main'],['certs','right']]){const e=$(id);e.scrollIntoView=()=>{if(s==='right')P.tab('right',2);go(s)};off.push(()=>{delete e.scrollIntoView})}

  /* ---------- rendu ---------- */
  const rect={};{const a=[],b=[],c=[];for(const l of m.lamps){a.push(...l.c);b.push(...l.x);c.push(...l.y)}for(const id of['main','left','right','term']){const s=S[id];a.push(...s.c);b.push(...s.r.map(v=>v*s.w/2));c.push(...s.u.map(v=>v*s.h/2))}rect.c=new Float32Array(a);rect.x=new Float32Array(b);rect.y=new Float32Array(c)}
  const COL={main:[.16,.85,.5],left:[1,.5,.1],right:[.16,.72,1]},sc=new Float32Array(18),rl=new Float32Array(18);
  function lights(){const set=(i,c,k)=>{for(let j=0;j<3;j++)sc[i*3+j]=c[j]*k*ed.scale[i]};
    set(0,[1,.93,.84],lampV*46);set(1,[.6,.72,1],.06+lampV*.2);set(2,haloC,5*(power?1:.0)*(puff>=0?1+1.6*Math.exp(-(last-puff)*1.3):1))/* le filet lumineux flambe avec la fumée */;set(3,COL.main,S.main.on*1.5);set(4,COL.left,S.left.on*1.5);set(5,COL.right,S.right.on*1.5);
    const r=(i,c,k)=>{for(let j=0;j<3;j++)rl[i*3+j]=c[j]*k};r(0,[1,.94,.86],lampV*8+.12);r(1,[.75,.86,1],lampV*11+.6);r(2,COL.main,S.main.on*.42);r(3,COL.left,S.left.on*.42);r(4,COL.right,S.right.on*.42);r(5,COL.main,S.term.on*.35)}
  const bindT=(u,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
  function envU(u,eye){gl.uniform3fv(u.rc,rect.c);gl.uniform3fv(u.rx,rect.x);gl.uniform3fv(u.ry,rect.y);gl.uniform3fv(u.rl,rl);gl.uniform3fv(u.sc,sc);gl.uniform3fv(u.eye,eye)}
  const NODAY={tone:[1,.93,.82],peak:[1,.5,.36],sunc:[0,0,0],sun:[0,0,0,0],home:[0,0,0,0],name:[0,0,0,0],glint:[0,0,0,0],fire:[0,0,0,0],hero:[1,0,0,4],trail:[0,0,0],lv:Array(8).fill(0),lc:Array(8).fill(0)};
  const STILL=Array(8).fill(0),hero=ITEMS.find(i=>i.id==='hero');
  function scene(t,mir){
    const flip=mir?-1:1;let u=pS.u,sC,sL,D=null,day=NODAY,moved=null,foc;const sky=u=>{for(const k in day)if(u[k])gl[day[k].length>3?'uniform4fv':'uniform3fv'](u[k],day[k])};gl.useProgram(pS.p);{/* ce qui se trouve entre la caméra arrivée et l'objet ouvert s'efface en entier, le temps de la vue */let h=0,w=null;const g=spot.it;if(ed.vr&&g&&spot.v>0){const e=view('@'+g.id).eye;let far=1e9;for(const o of ITEMS)if(o!==g&&ed.vr[o.id]){
      const x=o.at[0]-e[0],z=o.at[2]-e[2],X=g.at[0]-e[0],Z=g.at[2]-e[2],l=Math.hypot(X,Z)||1,f=(x*X+z*Z)/l,s=Math.abs(x*Z-z*X)/l;
      if(f>-o.r&&f<l-g.r-o.r*.5&&s<o.r+g.r*.7+4&&f<far){far=f;h=Math.min(1,spot.v*1.5);w=ed.vr[o.id]}}}gl.uniform3f(u.hid,w?w[0]:0,w?w[1]:0,h*1.01)}gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform1fv(u.keys,press);gl.uniform1f(u.flip,flip);const eye=mir?[now.eye[0],-now.eye[1],now.eye[2]]:now.eye;envU(u,eye);
    {const i=spot.it,h=i?i.h:1,c=i?[i.at[0],i.at[1]+h*.45,i.at[2]]:[0,0,0],e=i&&i.at[0]>0?-1:1;sC=[...c,i?Math.max(i.r,h/2)*1.25:1];const w=i&&i.lamp||[e*14,34,30,1];{const v=spot.v,d=i&&SHOWS[i.show]&&(still?SHOWS[i.show].still:SHOWS[i.show].day);D=d?d(i,spot.s0?t-spot.s0-1.6:0,ed.vr):null;const x=(a,b)=>D?a.map((q,j)=>lerp(q,b()[j],v)):a;
        day=D?{...NODAY,tone:x([1,.93,.82],()=>D.t),sunc:D.c,sun:[...D.sun,D.k*v]}:NODAY;if(D&&D.p)day.peak=x([1,.5,.36],()=>D.p);if(D&&D.home){day.home=[...D.home,v];day.name=[...D.name,D.on]}if(D&&D.trail)day.trail=D.trail;if(D&&D.hero)day.hero=[lerp(1,D.hero[0],v),D.hero[1]*v,0,0];if(D&&D.fire)day.fire=[D.fire[0],D.fire[1],D.fire[2]*v,D.fire[3]];if(D&&D.glint)day.glint=[...D.glint.slice(0,3),D.glint[3]*v];
        if(D&&D.who&&ed.vr){day.lv=[];day.lc=[];D.who.forEach((id,n)=>{const o=ITEMS.find(i=>i.id===id),r=ed.vr[id];if(o&&r){day.lv.push(r[0],r[1],D.up(n)*v,0);day.lc.push(o.at[0],o.at[1]+o.h*.4,o.at[2],D.tilt(n)*v)}else{day.lv.push(0,0,0,0);day.lc.push(0,0,0,0)}})}}sL=[c[0]+w[0],c[1]+w[1],c[2]+w[2],spot.v*.8*w[3]*(D?lerp(1,D.f,spot.v):1)];gl.uniform4f(u.spc,...sC);gl.uniform4f(u.spl,...sL);sky(u);foc=i?[i.at[0],i.at[2],sC[3]*1.1,spot.v*(1-.75*(D&&D.lift||0))]:[0,0,1,0];gl.uniform4f(u.foc,...foc);const q=D&&D.parts&&D.parts.length?D.parts:null;moved=q&&[[...q[0],...q[2]],[...q[1],...q[3]]];gl.uniform4fv(u.pr,q?moved[0]:STILL);if(q)gl.uniformMatrix4fv(u.pm,false,moved[1]);gl.uniform3f(u.life,...(q&&D.life?[D.life[0],D.life[1],lerp(1,D.life[2],spot.v)]:[0,0,1]))}const dusk=(D&&D.dusk||DUSK)*spot.v;gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.time,t);gl.uniform1f(u.wave,still?4:t);gl.uniform1f(u.mirror,mir?1:0);gl.uniform1f(u.led,S.temp.on);gl.uniform3fv(u.halo,power?haloC:[0,0,0]);gl.uniform3f(u.back,S.term.on,0,0);gl.uniform2f(u.res,rw,rh);
    const kt=ghost?[.7,1.35,1.5]:[1.5,1.08,.675],ut=ghost?[.012,.036,.05]:[.05,.014,.002];gl.uniform3fv(u.kt,kt);gl.uniform3fv(u.ut,ut);const maps=()=>{bindT(u.l0,ed.tA,0);bindT(u.l1,ed.tB,1);bindT(u.dec,ed.tD,2);bindT(u.mir,mir?ed.tA:rt.mir.t,3);bindT(u.pst,tP,4);gl.bindVertexArray(ed.vao)};maps();{const near=!mir&&spot.it;const run=(a,b)=>b>a&&gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4),p=near&&ed.part[near.id];/* détail complet pour le seul objet ouvert */
      if(p){run(0,ed.base+p[0]);run(ed.base+p[2],ed.solid);run(ed.solid+p[1],ed.solid+p[3])}else run(mir?6:0,ed.solid)
      if(pJ){const g=pJ.u,[a,b]=ed.gem,o=ed.solid+ed.fine+ed.clear;gl.useProgram(pJ.p);gl.uniformMatrix4fv(g.VP,false,VPm);gl.uniform1fv(g.keys,press);gl.uniform1f(g.flip,flip);gl.uniform1f(g.mirror,mir?1:0);envU(g,eye);gl.uniform4f(g.spc,...sC);gl.uniform4f(g.spl,...sL);sky(g);gl.uniform1f(g.dusk,dusk);gl.uniform4f(g.foc,...foc);if(hero){const a=hero.at,q=D&&D.hero,b=hero.home;gl.uniform4f(g.hat,a[0],a[2],Math.cos(hero.rot),Math.sin(hero.rot));gl.uniform4f(g.hero,day.hero[0],day.hero[1],0,still?4:t);gl.uniform4f(g.hpos,...(q?D.pos:[b[0],0,b[1],1]))}bindT(g.l0,ed.tA,0);bindT(g.l1,ed.tB,1);if(g.dec)bindT(g.dec,ed.tD,2);gl.uniform4fv(g.pr,moved?moved[0]:STILL);if(moved)gl.uniformMatrix4fv(g.pm,false,moved[1]);const fine=near&&(near.top||near.gem);gl.drawElements(gl.TRIANGLES,fine?b:a,gl.UNSIGNED_INT,(fine?o+a:o)*4)}};const us=u;
    u=pG.u;gl.useProgram(pG.p);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform1f(u.flip,flip);envU(u,eye);gl.uniform1f(u.time,t);gl.uniform4f(u.foc,...foc);
    for(const s of m.screens){gl.uniform1f(u.on,s.on);const dv=s.dimv===undefined?1:s.dimv;gl.uniform1f(u.dim,dv*(1-dusk));gl.uniform1f(u.refl,(.1+.9*dv)*(1-dusk));gl.uniform1f(u.lines,s.f.lines||0);gl.uniform1f(u.gain,s.f.gain||1.5);bindT(u.tex,s.t,0);gl.bindVertexArray(s.vao);gl.drawElements(gl.TRIANGLES,s.ix.length,gl.UNSIGNED_SHORT,0)}
    u=pZ.u;gl.useProgram(pZ.p);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform1f(u.flip,flip);const z=m.zero;gl.uniform4f(u.zp,z.c[0],z.c[2],z.w,z.h);gl.uniform4f(u.zr,Math.cos(z.rot),Math.sin(z.rot),z.t,0);const k=(.09+lampV*.95)*(1-dusk);gl.uniform3f(u.lit,k,k*.96,k*.92);gl.uniform1f(u.on,1-dusk);gl.uniform1f(u.bz,foc[3]*clamp((Math.hypot(z.c[0]-foc[0],z.c[2]-foc[1])-foc[2])/7));bindT(u.tex,zt,0);gl.bindVertexArray(vZ);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,16);
    if(ed.clear){u=us;gl.useProgram(pS.p);maps();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,ed.clear,gl.UNSIGNED_INT,(ed.solid+ed.fine)*4);gl.depthMask(true);gl.disable(gl.BLEND)}
    if(ed.magic){u=us;gl.useProgram(pS.p);maps();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,ed.magic,gl.UNSIGNED_INT,(ed.solid+ed.fine+ed.clear+ed.gem[0]+ed.gem[1])*4);gl.depthMask(true);gl.disable(gl.BLEND)}
    /* ce qui tombe autour de l'objet ouvert */
    const sw=!still&&spot.it&&SHOWS[spot.it.show];if(sw&&spot.v>.01&&props()){u=pP.u;gl.useProgram(pP.p);sky(u);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform1f(u.flip,flip);gl.uniform1f(u.age,sw.k?(spot.s0?t-spot.s0:0):t-spot.t0);gl.uniform1f(u.amt,spot.v);gl.uniform1f(u.kind,sw.k);gl.uniform1f(u.flare,D&&D.flare||0);gl.uniform3fv(u.at,spot.it.at);gl.uniform3fv(u.box,sw.box);gl.uniform4f(u.spc,...sC);gl.uniform4f(u.spl,...sL);gl.bindVertexArray(v0);
      if(sw.k){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,mir?Math.max(1,sw.n>>1):sw.n);gl.depthMask(true);gl.disable(gl.BLEND)}
    if(puff>=0&&!mir){const a=t-puff;if(a>SMOKE_T)puff=-1;else{u=pF.u;gl.useProgram(pF.p);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform1f(u.age,a);bindT(u.tex,tF,0);const k=power?1:.1,f=1+1.3*Math.exp(-a*1.1);gl.uniform3f(u.glow,haloC[0]*k*f,haloC[1]*k*f,haloC[2]*k*f);const m=.012+lampV*.1;gl.uniform3f(u.room,m*.86,m*.96,m);gl.bindVertexArray(v0);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,SMOKE);gl.depthMask(true);gl.disable(gl.BLEND)}}}
  function blit(p,src,dst,f){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:rw,dst?dst.h:rh);gl.useProgram(p.p);bindT(p.u.tex,src,0);f&&f(p.u);gl.bindVertexArray(v0);gl.drawArrays(gl.TRIANGLES,0,3)}
  function draw(t){
    lights();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,rt.mir.f);gl.viewport(0,0,rt.mir.w,rt.mir.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(t,true);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rt.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER,rt.ms);gl.viewport(0,0,rw,rh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(t,false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,rt.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rt.hdr.f);gl.blitFramebuffer(0,0,rw,rh,0,0,rw,rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);let src=rt.hdr;rt.b.forEach((b,i)=>{blit(pB,src.t,b,u=>{gl.uniform2f(u.px,1.4/src.w*(i?1.5:2),1.4/src.h*(i?1.5:2));gl.uniform1f(u.th,i?0:.75)});src=b});
    blit(pC,rt.hdr.t,null,u=>{bindT(u.b1,rt.b[0].t,1);bindT(u.b2,rt.b[1].t,2);bindT(u.b3,rt.b[2].t,3);gl.uniform1f(u.time,still?0:t);gl.uniform1f(u.fade,fade);gl.uniform1f(u.asp,vw/vh)})}
  let skip=0,fade=0,last=0,slow=0,count=0,win=[],bad=0,base=null,keep=0,again=0,gap=6,hush=60,upAt=-99;
  /* la netteté s'adapte à la machine : elle ne baisse que si c'est lent pour de bon et si baisser aide vraiment, et remonte dès que possible */
  function sharp(v){q=v;size();count=0;win=[];bad=0}
  function tune(raw,t){
    if(raw>.25||puff>=0||morphing||tm<1){count=0;win=[];return}/* fumée, bascule, trajet : ça ne compte pas */
    if(count++<25)return;win.push(raw);if(win.length<45)return;const med=win.sort((a,b)=>a-b)[22];win=[];
    if(med>.030){again=Math.max(again,t+gap);if(++bad<2||t<keep)return;
      if(base&&q<=base.q*.75&&med>base.med*.9){const v=base.q;base=null;keep=t+hush;hush*=4;sharp(v);return}/* pas plus rapide en plus flou : on rend la netteté */
      const lo=med>.045?.55:.7;if(q<=lo)return;if(!base)base={q,med};if(t-upAt<15)gap=Math.min(240,gap*2.5);again=t+gap;sharp(Math.max(lo,q*.86))}
    else{bad=0;if(med<.024&&q<1&&t>again){upAt=t;base=null;again=t+2;sharp(Math.min(1,q*1.16))}}}
  function frame(ms){
    if(dead)return;raf=requestAnimationFrame(frame);/* caméra posée et chanson qui charge : une image sur deux, le lecteur a besoin de la carte graphique */
    const wait=tm>=1&&!!G.loading&&(G.loading()||!!G.busy&&G.busy());if(wait&&++skip%2)return;const t=ms/1000,dt=Math.min(.1,t-last||.016),raw=t-last;last=t;
    if(document.hidden)return;
    /* la netteté s'adapte à la machine */
    if(raw<.25)slow=slow*.95+raw*.05;if(wait||G.busy&&G.busy())count=0,win=[];else tune(raw,t);
    fade+=(1-fade)*(1-Math.exp(-dt*1.6));lampV+=(lamp-lampV)*(1-Math.exp(-dt*(lamp?2.4:6)));for(let i=0;i<3;i++)haloC[i]+=(HUES[hue][i]-haloC[i])*(1-Math.exp(-dt*5));
    for(let i=0;i<80;i++)press[i]+=(aim[i]-press[i])*(1-Math.exp(-dt*(aim[i]?45:18)));if(!still)press[70]=.42*Math.sin(t*.95);/* ce qui flotte (k:70) */
    const k=1-Math.exp(-dt*4);mouse.sx+=(mouse.x-mouse.sx)*k;mouse.sy+=(mouse.y-mouse.sy)*k;orb.y+=(orb.ty-orb.y)*k*1.3;orb.p+=(orb.tp-orb.p)*k*1.3;orb.z+=(orb.tz-orb.z)*k*1.3;
    /* caméra */
    if(rise.auto&&tm>=1&&(rise.auto-=dt)<=0){rise.auto=0;turn(1)}rise.v+=clamp(rise.to-rise.v,-dt/3.4,dt/3.4);if(still)rise.v=rise.to;
    const was=tm;if(tm<1)tm=Math.min(1,tm+dt/dur);const g=view(place),e=ease(tm);let c;
    if(tm<1&&from){const d=len(sub(g.eye,from.eye)),lift=Math.sin(Math.PI*e)*Math.min(16,d*.16);c={eye:lerp3(from.eye,g.eye,e),at:lerp3(from.at,g.at,e),up:unit(lerp3(from.up,g.up,e)),sh:lerp(from.sh,g.sh,e)};const o=unit(sub(c.eye,[0,14,-14]));c.eye=add(c.eye,o,lift)}else c={eye:g.eye.slice(),at:g.at.slice(),up:g.up,sh:g.sh};
    {const w=place==='deck'?e:1-e,am=still?0:1;if(place==='deck'||tm<1){const rel=sub(c.eye,c.at),y=(orb.y*(slim()?.55:1)+(mouse.sx*.07+Math.sin(t*.23)*.012)*am)*w,p=(orb.p+(-mouse.sy*.035+Math.sin(t*.31)*.006)*am)*w,r=len(rel)*lerp(1,orb.z,w),a0=Math.atan2(rel[0],rel[2])+y,b0=clamp(Math.asin(clamp(rel[1]/len(rel),-1,1))+p,.05,1.5);if(place==='deck')c.eye=add(c.at,[Math.sin(a0)*Math.cos(b0)*r,Math.sin(b0)*r,Math.cos(a0)*Math.cos(b0)*r]);if(place==='deck'&&slim()){const s=orb.y*34*w;c.eye[0]+=s;c.at[0]+=s}}
      if(place!=='deck'&&!slim()&&am){const{r,u}=basis(c),d=len(sub(c.eye,c.at));c.eye=add(add(c.eye,r,mouse.sx*d*.012*e),u,-mouse.sy*d*.01*e)}}
    now=c;VPm=matrix(c);
    if(was<1&&tm>=1&&place!=='deck'&&place!=='zero'&&place[0]!=='@'&&power)panel(place);
    if(was<1&&tm>=1&&place[0]==='@'){const it=ITEMS.find(i=>'@'+i.id===place);G.open(it,it.top?()=>{turn(1-rise.to);return rise.to}:null,()=>{const w=SHOWS[it.show];if(spot.it!==it||!spot.said||!w||!w.pick)return false;w.pick();spot.said=0;spot.s0=last-1.55;return true});rise.auto=it.top&&!still?2.6:0}
    if(was<1&&tm>=1&&place==='zero')tell(T('Tous ses boutons marchent','Every button works'));
    /* écrans : redessinés à leur rythme, un seul gros par image */
    let big=false;for(const s of m.screens){s.on+=clamp(s.goal-s.on,-dt*3,dt*1.5);const dg=shown===s.id&&!slim()&&pan.classList.contains('in')?.0:1;s.dimv=lerp(s.dimv===undefined?1:s.dimv,dg,1-Math.exp(-dt*9));
      const ev=still?1:s.f.every;if(s.on>0&&t-s.at>ev&&!(shown===s.id&&!slim())&&(!big||s.f.w<400)){s.at=t;s.f.draw(s.x,s.f.w,s.f.h,t,{T,P,fan,hov:hov&&hov.scr===s.id});pic(s.t,s.cv);if(s.f.w>=400)big=true}}
    if(t-zAt>(place==='zero'?.07:1.1)){zAt=t;zero();pic(zt,zc)}
    pin();P.tick(t,dt);G.tick(project);
    {const i=place[0]==='@'&&ITEMS.find(i=>'@'+i.id===place);if(i&&spot.it!==i&&(still||spot.v<.03)){spot.it=i;spot.v=0;spot.t0=t;spot.s0=0}/* la pièce s'assombrit pendant l'approche, se rallume pendant le retour */if(i&&spot.it===i&&!spot.s0){spot.s0=t;spot.said=0;const p=SHOWS[i.show]&&SHOWS[i.show].pick;p&&p()}/* la neige part d'en haut avec la caméra et arrive sur l'objet en même temps qu'elle */const up=i&&spot.it===i&&tm>.3;spot.v=still?(i?1:0):spot.v+((up?1:0)-spot.v)*(1-Math.exp(-dt*(up?2.1:i?7:3)));if(!i&&spot.v<.004)spot.it=null;
      const w=!still&&i&&spot.it===i&&spot.s0&&SHOWS[i.show];Z.tick(w&&w.cues,t-spot.s0-1.6);
      /* le dé s'est arrêté : la fiche donne le résultat */const r=i&&spot.it===i&&spot.s0&&!spot.said&&SHOWS[i.show];if(r&&r.pick&&(still||t-spot.s0-1.6>r.land)){spot.said=1;G.rolled&&G.rolled(i,r.cues.n)}}
    draw(t)}
  size();now=view('deck');VPm=matrix(now);
  if(G.busy&&G.busy()){await step(.9,T('réglage du son','tuning the sound'));await G.settled(1100);if(dead)return}
  await step(1,T('prêt','ready'));if(dead)return;
  /* entrée : pièce sombre, la caméra s'approche, tout s'allume */
  const v=view('deck');now={eye:add(v.eye,unit(sub(v.eye,v.at)),still?0:26).map((q,i)=>i===1&&!still?q-6:q),at:v.at,up:[0,1,0],sh:0};from={...now};place='deck';tm=still?1:0;dur=3;root.dataset.at='deck';
  root.classList.add('ready');root.focus({preventScroll:true});hint.textContent=slim()?T('Touchez un écran · glissez pour tourner','Tap a screen · drag to look around'):T('Cliquez sur un écran · glissez pour tourner autour','Click a screen · drag to look around');later(9000,()=>hint.classList.add('gone'));
  boot();raf=requestAnimationFrame(frame);
  if(start&&NAMES.some(n=>n[0]===start))later(3200,()=>go(start));
  const won=()=>T('Cinq clés sur cinq : édition ghost débloquée','Five keys out of five: ghost edition unlocked');
  if(reveal)later(4600,()=>morph(true,won()));
  return{ghost:(g,s)=>morph(g===undefined?!ghost:g,s?won():''),isGhost:()=>ghost,go,close,S,cam:()=>now,info:()=>({smoke:puff<0?0:last-puff,place,tm,q,rw,rh,ms:slow*1000,shown}),set:o=>{if('lamp'in o)lamp=o.lamp;if('q'in o){q=o.q;size()}},act:k=>ACT[k](),hit,orb,project,turn,song:()=>G.song&&G.song()};
  }catch(e){close();throw e}
}
export const api=()=>live;
