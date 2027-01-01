// The drawing programs (GLSL, WebGL 1) for Ask the Atlas: dark purple liquid with a floating die, and
// the gold and purple globe around it. Written for this app; no pictures or outside code.

export const VERTEX = 'attribute vec2 a;varying vec2 uv;void main(){uv=a;gl_Position=vec4(a,0.,1.);}';

export const COMMON = `
precision highp float;
varying vec2 uv;
uniform sampler2D noiseTex;
// smooth 3D noise from one texture read: red and green hold neighbouring layers
float n3(vec3 x){
  vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  vec2 rg=texture2D(noiseTex,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).yx;
  return mix(rg.x,rg.y,f.z);
}
float fbm(vec3 p){return .53*n3(p)+.28*n3(p*2.03+7.)+.14*n3(p*4.1+3.)+.05*n3(p*8.3);}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;

/** The liquid and the die; z runs toward the viewer and the glass is at z = 0. */
export const LIQUID = `
uniform sampler2D words;
uniform vec3 dieN[10], pos;      // face directions; the die is the space between ten pairs of planes
uniform mat3 rot;                // die space to view space
uniform float time, size, flow, twist, stir, px;
const float IN=.7557613;         // distance from centre to face, for edge 1
vec2 spin(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float ink(vec3 q){
  // the whole body of liquid turns, and twists more at the middle; the folds come from bending noise with noise
  q.xy=spin(q.xy,flow+twist*(1.-length(q.xy)));
  vec3 w=vec3(n3(q*1.5+vec3(0.,time*.10,time*.07)),n3(q*1.5+vec3(5.2,1.3-time*.08,2.)),n3(q*1.7+9.))-.5;
  return fbm(q*1.75+w*(2.1+stir*1.2)+vec3(time*.03,-time*.055,time*.05));
}
void main(){
  float r=length(uv); if(r>1.01){gl_FragColor=vec4(0.);return;}
  vec3 ro=vec3(0.,0.,4.6), rd=normalize(vec3(uv*.985,0.)-ro);
  vec3 o=ro-rd*(ro.z/rd.z);                        // where the ray meets the glass
  float deep=clamp(-(pos.z+IN*size),0.,3.);        // how far the die still has to come
  vec2 wob=vec2(n3(vec3(uv*2.4,time*.5)),n3(vec3(uv*2.4+9.,time*.5+4.)))-.5;
  o.xy+=wob*(.012+.11*min(deep,1.)+.05*stir);      // liquid in between bends the view

  // the die
  vec3 p=(o-pos)*rot, d=rd*rot; float tn=-9.,tf=99.; vec3 n=vec3(0.); float h=IN*size;
  for(int i=0;i<10;i++){
    float dn=dot(dieN[i],d),pn=dot(dieN[i],p); dn=abs(dn)<1e-5?1e-5:dn;
    float a=(-h*sign(dn)-pn)/dn,b=(h*sign(dn)-pn)/dn;
    if(a>tn){tn=a;n=-sign(dn)*dieN[i];} tf=min(tf,b);
  }
  bool hit=tn<tf&&tf>0.; float far=2.4,tz=hit?max(tn,0.):far;
  vec3 col=vec3(0.); float solid=hit?1.:0.;
  if(hit){
    vec3 q=p+d*tz; float edge=9.; vec3 nb=n;
    for(int i=0;i<10;i++){                         // distance to the nearest edge of this face
      float c=dot(dieN[i],n); if(abs(c)>.999) continue;
      vec3 m=dieN[i]*(dot(dieN[i],q)<0.?-1.:1.); c=dot(m,n);
      float e=(h-dot(m,q))/sqrt(1.-c*c); if(e<edge){edge=e;nb=m;}
    }
    edge/=size;
    vec3 bn=normalize(mix(normalize(n+nb),n,smoothstep(0.,.075,edge)));
    vec3 N=rot*bn, V=-rd, L=normalize(vec3(-.45,.75,.75)), H=normalize(L+V);
    float dif=max(dot(N,L),0.), sp=pow(max(dot(N,H),0.),38.), fr=pow(1.-max(dot(N,V),0.),3.);
    float cloud=fbm(q*3.4/size+4.);
    col=mix(vec3(.17,.065,.36),vec3(.46,.25,.79),.16+.66*dif)*(.74+.5*cloud);
    col+=vec3(.30,.16,.52)*pow(max(0.,1.-edge*3.2),2.)*.55;             // light gathers at the edges
    float rim=smoothstep(.052,.044,edge)*smoothstep(.026,.034,edge);
    col=mix(col,vec3(1.15,.80,.30)*(.55+.85*dif),rim*.85);               // thin gold line inside each face
    if(n.z>.99){                                    // the face that carries the answer
      vec2 tuv=q.xy/(size*.5773503)*.5+.5;
      vec4 w=texture2D(words,tuv), wl=texture2D(words,tuv+vec2(-.0035,.0045));
      col=mix(col,vec3(1.,.93,.78)*(2.3+.3*dif)+.5*max(0.,w.r-wl.r),w.r);
    }
    col+=vec3(1.,.9,.98)*sp*.28+vec3(.5,.35,.9)*fr*.35;
  }

  // the liquid in front of whatever the ray met
  float jit=h1(gl_FragCoord.xy+fract(time)*61.), T=1.; vec3 acc=vec3(0.);
  const int N=9; float dt=tz/float(N);
  for(int i=0;i<N;i++){
    float s=(float(i)+jit)*dt; vec3 q=o+rd*s;
    float k=ink(q), dens=mix(.35,8.,smoothstep(.34,.72,k))*(1.+stir*.9);
    float a=1.-exp(-dens*dt);
    float lit=exp(-s*1.25)*(.55+.45*clamp(.5+q.y*.5-q.x*.25,0.,1.));
    vec3 c=mix(vec3(.055,.016,.125),vec3(.40,.15,.66),smoothstep(.42,.80,k)*lit);
    c+=vec3(.55,.20,.50)*smoothstep(.62,.86,k)*lit*.35;                  // rosier where the folds are thick
    acc+=T*a*c; T*=1.-a;
  }
  col=mix(vec3(.022,.008,.055),col,solid)*T+acc;

  // gold dust carried round by the liquid
  for(int L=0;L<2;L++){
    float z=.12+.34*float(L), sc=7.+4.*float(L); if(z>tz+.05) continue;
    vec2 g=spin(uv*(1.+z*.25),(flow+twist*(1.-r))*(1.-.25*float(L)))*sc+vec2(time*.05,-time*.09)*(1.+float(L));
    vec2 id=floor(g),f=fract(g)-.5; float a=h1(id+float(L)*17.);
    vec2 off=(vec2(h1(id+3.),h1(id+8.))-.5)*.7; float dd=length(f-off)/sc;
    float tw=.5+.5*sin(time*(1.+a*3.)+a*40.);
    col+=vec3(1.,.78,.42)*step(.80,a)*exp(-dd*dd/(3e-5+px*px*.35))*tw*(.75-.35*float(L));
  }
  // the bowl darkens toward its rim
  col*=mix(1.,.22,smoothstep(.70,1.,r)); col*=1.-.35*smoothstep(.55,1.,r)*smoothstep(-.2,1.,uv.y);
  col=1.-exp(-col*1.28); col+=(jit-.5)/200.;
  gl_FragColor=vec4(col,1.);
}
`;

/** The globe, drawn once with a clear window; what stays over the window is the glass. */
export const GLOBE = `
uniform float px;
const float W=.70;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.));}
// a studio: one tall soft light on the left, a broad one above, a faint violet glow from below
vec3 room(vec3 d){
  vec3 c=mix(vec3(.05,.02,.11),vec3(.17,.09,.30),.5+.5*d.y);
  c+=vec3(1.,.93,.98)*smoothstep(.30,.10,abs(d.x+.56))*smoothstep(.62,.25,abs(d.y-.36))*1.25;
  c+=vec3(.95,.85,1.)*smoothstep(.55,.95,d.y)*.55;
  c+=vec3(.50,.22,.72)*smoothstep(-.35,-.95,d.y)*.5;
  c+=vec3(1.,.72,.42)*smoothstep(.16,.04,abs(d.x-.80))*smoothstep(.7,.2,abs(d.y))*.5;
  return c;
}
void main(){
  float r=length(uv)/.975; vec2 p=uv/.975; float aa=px*1.5;
  if(r>1.+aa){gl_FragColor=vec4(0.);return;}
  vec3 n=vec3(p,sqrt(max(0.,1.-r*r))), v=vec3(0.,0.,1.); vec4 o;
  if(r>W){
    float fr=pow(1.-n.z,3.);
    vec3 m=vec3(n.x*.94+n.y*.34,n.y*.94-n.x*.34,n.z); m=vec3(m.x,m.y*.9-m.z*.44,m.z*.9+m.y*.44);  // tilted axis
    float lon=atan(m.x,m.z),lat=asin(clamp(m.y,-1.,1.));
    vec3 col=mix(vec3(.085,.028,.175),vec3(.17,.065,.33),fbm(m*3.+2.));
    float line=0.,cl=max(cos(lat),.05), w=.0042;
    float a=abs(fract(lon*12./6.2831853+.5)-.5)*6.2831853/12.*cl, b=abs(fract(lat*12./6.2831853+.5)-.5)*6.2831853/12.;
    float fw=px*1.3/max(n.z,.16);
    line=max(smoothstep(w+fw,w,a)*smoothstep(1.32,1.30,abs(lat)),smoothstep(w+fw,w,b))*.5;
    float ec=abs(lat-.41*sin(lon)); line=max(line,smoothstep(.009+fw,.009,abs(ec-.055))*.9);
    float tick=abs(fract(lon*72./6.2831853)-.5); line=max(line,smoothstep(.42,.47,tick)*smoothstep(.055,.05,ec)*.6);
    // stars and the lines that join them
    vec2 g=vec2(lon*3.2,lat*3.6),id=floor(g); float st=0.,jn=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 c=id+vec2(float(x),float(y)); vec2 s=c+.5+(vec2(h1(c),h1(c+41.))-.5)*.72; vec2 q=(g-s)*vec2(cl,1.);
      float m2=.028+.050*h1(c+9.),dd=length(q);
      float an=atan(q.y,q.x); st=max(st,smoothstep(m2+fw*3.,m2*.6,dd*(1.+.55*abs(sin(an*2.)))));
      if(h1(c+5.)>.40){vec2 c2=c+(h1(c+6.)>.5?vec2(1.,0.):vec2(0.,1.)); vec2 s2=c2+.5+(vec2(h1(c2),h1(c2+41.))-.5)*.72;
        jn=max(jn,smoothstep(.013+fw*3.,.010,seg(g,s,s2)));}
    }
    float pole=smoothstep(1.28,1.15,abs(lat)); float gold=clamp(max(max(line,st),jn*.55)*pole,0.,1.);
    vec3 L=normalize(vec3(-.5,.75,.6)); float dif=max(dot(n,L),0.); vec3 R=reflect(-v,n);
    col*=.35+1.25*dif; 
    vec3 au=vec3(1.15,.74,.22)*(.34+.95*dif)+vec3(1.,.85,.6)*pow(max(dot(R,L),0.),8.)*.5;
    col=mix(col,au,gold*.88);
    col+=room(R)*(.07+.55*fr);                                        // clear lacquer over everything
    col+=vec3(.45,.24,.85)*pow(1.-n.z,4.)*.55;
    col*=mix(.45,1.,smoothstep(W+.10,W+.17,r));                       // the collar shades the globe beside it
    // the collar: a rounded gold ring with a fine inner step
    float R0=W+.058,hw=.058,u=(r-R0)/hw;
    if(abs(u)<1.){
      float s1=u>-.42?(u-.29)/.71:(u+.71)/.29; vec2 dir=p/r;
      vec3 N=normalize(vec3(dir*s1*(u>-.42?.95:.8),sqrt(max(.02,1.-s1*s1*.9)))); vec3 rr=reflect(-v,N);
      float an=atan(p.y,p.x);
      vec3 e=room(rr), gl=vec3(1.,.72,.26)*(.22+1.5*dot(e,vec3(.35,.45,.2))+.25*e)+vec3(.26,.155,.035);
      gl*=.86+.14*sin(an*220.);
      if(u>-.42){ // engraved degree marks, longer every fifth
        float k=an*180./6.2831853, t5=abs(fract(k/5.)-.5)>.46?1.:0., t=smoothstep(.36,.44,abs(fract(k)-.5));
        gl*=1.-.55*t*smoothstep(.30,.22,abs(u-.3)*(t5>0.?.62:1.4));
      }
      gl*=mix(.35,1.,smoothstep(1.,.86,abs(s1)));
      float cov=smoothstep(1.,1.-aa/hw,abs(u)); col=mix(col,gl,cov);
    }
    col=1.-exp(-col*1.5); col=pow(col,vec3(.92));
    float cov=smoothstep(1.+aa*.2,1.-aa,r); o=vec4(col*cov,cov);
  }else{
    vec2 q=p/W; float rr=length(q); vec3 g=normalize(vec3(q*.62,1.));
    float sh=smoothstep(.86,1.,rr)*.75; sh=max(sh,smoothstep(.72,1.02,length(q-vec2(-.05,.09)*-1.))*.5*smoothstep(-.1,.4,q.y));
    // one curved window reflection and a faint rim of light
    float band=smoothstep(.90,.86,rr)*smoothstep(.76,.80,length(q-vec2(.07,-.07)));
    float ang=atan(q.y,q.x); band*=smoothstep(1.35,2.0,ang)*smoothstep(3.05,2.4,ang);
    float low=smoothstep(.93,.90,rr)*smoothstep(.845,.90,length(q-vec2(-.03,.03)))*smoothstep(-.35,-.8,ang)*smoothstep(-1.9,-1.3,ang);
    float gleam=band*.30+low*.16+.035*smoothstep(1.,-.6,length(q-vec2(-.5,.6)));
    vec3 c=vec3(1.,.95,1.)*gleam; float al=max(sh*(1.-gleam),0.); o=vec4(c,clamp(al+gleam*.25,0.,1.));
  }
  gl_FragColor=o;
}
`;
