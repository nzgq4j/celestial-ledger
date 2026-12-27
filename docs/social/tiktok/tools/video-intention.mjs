// "Intention" TikTok video: a slow, painted reflection on setting an intention. Each painting gets
// depth from a small WebGL shader (near things move more than far ones, water ripples, stars twinkle,
// the small lights breathe); words fade in as they are spoken.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/.
// Usage: node docs/social/tiktok/tools/video-intention.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  FONTS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "intention");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const ART = Object.fromEntries(
  fs
    .readdirSync(path.join(DIR, "art"))
    .map((f) => [f.slice(0, -5), webp(path.join(DIR, "art", f))]),
);
const SERIF = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../celestial-atlas/node_modules/@fontsource/cormorant-garamond/files",
);
const GARAMOND = ["normal", "italic"]
  .map(
    (s) =>
      `@font-face{font-family:Garamond;font-weight:600;font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(SERIF, `cormorant-garamond-latin-600-${s}.woff2`)).toString("base64")}) format('woff2');}`,
  )
  .join("");

const FRAG = `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 C,PX;uniform vec4 F,W,L[6];uniform float Z,H,K,R,G,t,rev,sky,mist;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 p=v-.5,q=C+p/Z;
 vec2 e=(q-F.xy)/F.zw;float fig=exp(-pow(dot(e,e),1.5));
 float d=max(.6*smoothstep(H,1.,q.y),fig*K);
 q=C+p/(Z*(1.+R*d))+PX*(d-.25);
 float w=smoothstep(W.x,W.x+.04,q.y)*(1.-smoothstep(W.y-.05,W.y,q.y))*(1.-fig);
 q.x+=w*W.z*(sin(q.y*330.-t*1.9)+sin(q.y*190.+t*1.3+q.x*14.))*.5;
 q.x+=G*smoothstep(H+.12,1.,q.y)*(1.-fig)*sin(t*1.1+q.x*11.+q.y*7.)*(.5+n(q*9.+t*.2));
 vec3 c=texture2D(T,clamp(q,.001,.999)).rgb;
 float l=dot(c,vec3(.3,.55,.15));
 float s=(1.-smoothstep(H-.12,H,q.y))*sky*smoothstep(.45,.8,l);
 if(rev>-.5){float mr=length((q-vec2(.701,.1305))*vec2(1.,1.778));s*=step(.1,mr);c*=1.+.38*(1.-smoothstep(.055,.075,mr));}
 c+=s*c*(n(vec2(floor(q.x*90.)+floor(q.y*160.)*7.,t*1.4))-.45)*.9;
 float g=smoothstep(.1,.32,c.r-c.b)*step(.475,q.x)*smoothstep(.355,.37,q.y)*(1.-smoothstep(.785,.8,q.y));
 float on=smoothstep(rev-.02,rev+.03,q.y);
 c=mix(c,mix(c,vec3(.10,.13,.22),g*(1.-on))+g*on*vec3(.5,.34,.12)*(1.1+.5*sin(t*2.+q.y*60.)),step(-.5,rev));
 for(int i=0;i<6;i++){vec4 a=L[i];if(a.z<=0.)continue;vec2 r=(q-a.xy)*vec2(1.,1.778);float x=exp(-dot(r,r)/(a.z*a.z));float fl=1.+.13*sin(t*2.3+float(i)*2.)+.08*sin(t*5.1+float(i));
  if(a.w>=0.)c+=vec3(1.,.66,.26)*x*a.w*fl*(.25+l*1.2);else c=mix(c,a.z<.06?vec3(0.151,0.209,0.339):vec3(l)*vec3(.42,.5,.78),x*-a.w);}
 float m=n(vec2(q.x*3.-t*.05,q.y*9.))*.6+n(vec2(q.x*7.+t*.07,q.y*16.))*.4;
 c=mix(c,vec3(.36,.42,.62),mist*smoothstep(.35,.85,m)*exp(-pow((q.y-H-.03)/.09,2.))*(1.-fig));
 float vg=dot(p*vec2(1.05,.95),p*vec2(1.05,.95));c*=1.-vg*.75;
 gl_FragColor=vec4(c,1.);}`;

const html = `<!doctype html><html><head><style>${FONTS}${GARAMOND}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:600 20px Garamond}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Rest <i>before</i><b style="font:700 20px 'Work Sans'">a</b></div><script>
const ART=${JSON.stringify(ART)},Q=${JSON.stringify(Q)},TOTAL=${TOTAL};
const I={};for(const k in ART){const m=new Image();m.src=ART[k];m.style.display='none';document.body.append(m);I[k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,ease=x=>x*x*(3-2*x),soft=(t,s,d)=>ease(p(t,s,d));
const RN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},TAU=Math.PI*2,CREAM='#fff3d9',GOLD='#ffd68a',INK='#2b1c33';
// ---- painted shots: cam = [x, y, zoom] from and to; fig = ellipse of the nearest thing ----
const S={
 window:{cam:[[.5,.42,1.32],[.5,.45,1.12]],H:.66,fig:[.33,.47,.2,.17],K:.8,px:.02,mist:0},
 street:{cam:[[.42,.5,1.1],[.4,.55,1.3]],H:.5,fig:[.38,.64,.13,.2],K:.9,px:-.02,mist:.25,sky:0},
 lake:{cam:[[.45,.62,1.3],[.5,.42,1.1]],H:.5,fig:[.353,.69,.13,.19],K:1,px:.03,W:[.53,.86,.0022],mist:.4},
 desk:{cam:[[.5,.5,1.06],[.5,.47,1.16]],H:2,fig:[-9,-9,1,1],K:0,mist:0,sky:0,L:[[.12,.06,.2,.5],[.35,.3,.45,.1]]},
 desk2:{img:'desk',cam:[[.5,.46,1.2],[.5,.455,1.3]],H:2,fig:[-9,-9,1,1],K:0,mist:0,sky:0,L:[[.12,.06,.2,.5],[.5,.38,.4,.12]]},
 hands:{cam:[[.5,.55,1.08],[.5,.56,1.3]],H:.5,fig:[.5,.7,.32,.32],K:.9,px:0,W:[.5,.9,.002],mist:.3},
 meadow:{cam:[[.42,.6,1.3],[.5,.45,1.06]],H:.45,fig:[.36,.68,.11,.13],K:.8,px:-.025,G:.004,mist:.4,L:[[.438,.706,.09,.6]]},
 stone:{cam:[[.42,.55,1.12],[.55,.6,1.34]],H:.5,fig:[.45,.64,.28,.19],K:.8,px:.025,mist:.4,L:[[.7,.633,.1,.6],[.214,.507,.05,.5],[.332,.46,.04,.4]]},
 rain:{cam:[[.5,.45,1.08],[.48,.62,1.42]],H:.55,fig:[.47,.66,.2,.1],K:.5,px:.015,mist:.7,sky:0,L:[[.475,.645,.11,.55],[.48,.81,.06,.3]]},
 valley:{cam:[[.62,.3,1.6],[.5,.5,1.07]],H:.48,fig:[.36,.67,.13,.19],K:1.1,px:.03,G:.002,mist:.4},
 dawn:{cam:[[.5,.5,1.08],[.45,.56,1.24]],H:.5,fig:[.34,.65,.12,.14],K:.8,px:.02,G:.003,mist:.35,L:[[.425,.69,.06,.6]]},
 jar:{cam:[[.5,.5,1.06],[.46,.58,1.24]],H:.68,fig:[.41,.75,.12,.1],K:.8,px:-.02,W:[.49,.66,.002],mist:.0,L:[[.41,.76,.12,.5]]},
 release:{cam:[[.45,.58,1.26],[.5,.44,1.08]],H:.5,fig:[.365,.66,.12,.17],K:.9,px:.02,W:[.52,.78,.002],mist:.35},
 portrait:{cam:[[.52,.54,1.22],[.5,.5,1.06]],H:.95,fig:[.4,.68,.42,.36],K:1,px:.025,mist:0,sky:0,L:[[.92,.81,.1,.4],[.11,.87,.1,.4],[.73,.65,.08,.4],[.975,.53,.08,.4],[.03,.57,.07,.4]]}};
// ---- the edit: shot, start (fades in over X seconds) ----
const X=1.3,CUT=[['window',-9],['street',Q.busy-.75],['lake',Q.quiet-1],['desk',Q.honest-.8],['hands',Q.say-1.1],['meadow',Q.days-1.1],['desk2',Q.think-1.1],['stone',Q.keep-1],['rain',Q.forget-1],['valley',Q.circle-1.2],['dawn',Q.on-.7],['jar',Q.complete-.7],['release',Q.letgo-.75],['portrait',Q.give-1.3],['window',Q.tonight-1.2],['lake',Q.write-.7]];
const glc=document.createElement('canvas');glc.width=1080;glc.height=1920;const gl=glc.getContext('webgl',{preserveDrawingBuffer:true,antialias:false}),U={},TX={};
window.ready=()=>{const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(P,o)},P=gl.createProgram();
 sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}');sh(gl.FRAGMENT_SHADER,${JSON.stringify(FRAG)});gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 for(const k of['C','PX','F','W','L','Z','H','K','R','G','t','rev','sky','mist'])U[k]=gl.getUniformLocation(P,k);
 for(const k in I){if(k==='app'||k==='card')continue;const x=TX[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,I[k]);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}};
const cam=(s,u)=>{const e=mix(u,ease(u),.6),[a,b]=s.cam,z=mix(a[2],b[2],e),m=.5/z;return[cl(mix(a[0],b[0],e),m,1-m),cl(mix(a[1],b[1],e),m,1-m),z]};
function paint(k,u,t,o,{L=S[k].L||[],rev=-1}={}){const s=S[k],[x,y,z]=cam(s,u);gl.bindTexture(gl.TEXTURE_2D,TX[s.img||k]);
 gl.uniform2f(U.C,x,y);gl.uniform1f(U.Z,z);gl.uniform2f(U.PX,(s.px||0)*(u-.5),0);gl.uniform4fv(U.F,s.fig);gl.uniform4fv(U.W,[...(s.W||[2,3,0]),0]);
 const a=new Float32Array(24);L.forEach((v,i)=>a.set(v,i*4));gl.uniform4fv(U.L,a);gl.uniform1f(U.H,s.H);gl.uniform1f(U.K,s.K);gl.uniform1f(U.R,s.H>1?0:mix(.02,.13,u));gl.uniform1f(U.G,s.G||0);gl.uniform1f(U.t,t);gl.uniform1f(U.rev,rev);gl.uniform1f(U.sky,s.sky??1);gl.uniform1f(U.mist,s.mist);
 gl.drawArrays(gl.TRIANGLES,0,3);g.save();g.globalAlpha=o;g.drawImage(glc,0,0);g.restore()}
// ---- light ----
const GL=document.createElement('canvas');GL.width=GL.height=128;{const q=GL.getContext('2d'),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,246,214,1)');r.addColorStop(.12,'rgba(255,220,140,.85)');r.addColorStop(.4,'rgba(255,170,70,.22)');r.addColorStop(1,'rgba(255,150,50,0)');q.fillStyle=r;q.fillRect(0,0,128,128)}
const glow=(x,y,r,o)=>{if(o<=0)return;g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=cl(o);g.drawImage(GL,x-r,y-r,r*2,r*2);g.restore()};
const motes=(t,n,o,r0=9,face=0)=>{for(let i=0;i<n;i++){const s=12+RN(i)*22,y=1980-((t*s*(1+RN(i+9))+RN(i+3)*2040)%2060),x=RN(i+5)*1080+Math.sin(t*.5+i)*36;glow(x,y,r0+RN(i+7)*r0*2.2,(face?cl((Math.hypot((x-600)/230,(y-860)/300)-1)*4):1)*o*(.35+.65*RN(i+2))*(.6+.4*Math.sin(t*1.3+i*2)))}};
const shade=(y0,y1,o)=>{const r=g.createLinearGradient(0,y0,0,y1),m=.5;r.addColorStop(0,'rgba(8,9,34,0)');r.addColorStop(m,'rgba(8,9,34,'+o+')');r.addColorStop(1,'rgba(8,9,34,0)');g.fillStyle=r;g.fillRect(0,y0,1080,y1-y0)};
// ---- words: each one fades in while it is spoken, s to e; the phrase leaves at off ----
function say(txt,y,s,e,off,{size=92,fill=CREAM,italic=false,dark=false,lead=1.12,x=540}={}){const o=1-soft(0+T,off-.55,.55);if(o<=0||T<s-.35)return;const rows=txt.split('|');g.save();g.globalAlpha*=o;g.font=(italic?'italic ':'')+'600 '+size+'px Garamond';g.textBaseline='middle';g.textAlign='left';
 const W=Math.max(...rows.map(r=>g.measureText(r).width));if(W>960){size*=960/W;g.font=(italic?'italic ':'')+'600 '+size+'px Garamond'}
 const all=txt.length;let c=0;rows.forEach((r,i)=>{let X0=x-g.measureText(r).width/2;const Y=y+(i-(rows.length-1)/2)*size*lead;for(const w of r.split(' ')){const k=soft(T,mix(s,e,c/all)-.3,.75);if(k>0){g.save();g.globalAlpha*=k;const yy=Y+(1-k)*16;if(!dark){g.shadowColor='rgba(6,6,28,.95)';g.shadowBlur=26;g.fillStyle=fill;g.fillText(w,X0,yy);g.shadowBlur=9}g.fillStyle=fill;g.fillText(w,X0,yy);g.restore()}X0+=g.measureText(w+' ').width;c+=w.length+1}});g.restore()}
let T=0;
function onPaper(k,u,f){const[x,y,z]=cam(S[k],u);g.save();g.translate(540-x*z*1080,960-y*z*1920);g.scale(z,z);f();g.restore()}
// the sentence, written across the paper (painting space: 1080 x 1920); k 0 to 1
function sentence(k,o=1){const rows=['Rest before','I am tired.'];g.save();g.globalAlpha*=o;g.font="italic 600 138px Garamond";g.textBaseline='middle';g.fillStyle=INK;const w=rows.map(r=>g.measureText(r).width),sum=w[0]+w[1];let done=k*sum;rows.forEach((r,i)=>{const x=544-w[i]/2,y=800+i*158,d=cl(done,0,w[i]);if(d>0){g.save();const m=g.createLinearGradient(x+d-50,0,x+d+4,0);m.addColorStop(0,INK);m.addColorStop(1,'rgba(43,28,51,0)');g.fillStyle=d>=w[i]?INK:m;g.fillText(r,x,y);g.restore();if(d<w[i])glow(x+d-14,y+6+Math.sin(d*.09)*22,70,.75)}done-=w[i]});g.restore()}
function moon(x,y,r,ph,o){if(o<=0)return;g.save();g.globalAlpha*=o;glow(x,y,r*3.4,.16+.34*ph);const s=r/68.5,im=()=>g.drawImage(I.valley,807.3-74,267.3-74,148,148,x-74*s,y-74*s,148*s,148*s);
 g.save();g.beginPath();g.arc(x,y,r-1,0,TAU);g.clip();g.fillStyle='#12153a';g.fill();g.globalAlpha*=.13;im();g.restore();
 g.save();g.beginPath();g.arc(x,y,r-1,-Math.PI/2,Math.PI/2);const c=Math.cos(Math.PI*ph);g.ellipse(x,y,Math.abs(c)*(r-1),r-1,0,Math.PI/2,-Math.PI/2,c>0);g.clip();im();g.restore();g.restore()}
function card(x,y,w,a,o){if(o<=0)return;const h=w*1.6,sx=Math.cos(a);g.save();g.globalAlpha*=o;glow(x,y,w*1.5,.4);g.translate(x,y);g.transform(sx,Math.sin(a)*.05,0,1,0,0);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=50;g.drawImage(I.card,-w/2,-h/2,w,h);g.restore()}
function quote(y,o){if(o<=0)return;g.save();g.globalAlpha*=o;g.translate(0,(1-o)*20);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fillStyle='rgba(28,21,74,.93)';g.beginPath();g.roundRect(110,y-205,860,410,44);g.fill();g.shadowBlur=0;g.strokeStyle='rgba(255,214,138,.45)';g.lineWidth=2;g.stroke();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffb84a';g.font="700 28px 'Work Sans'";g.letterSpacing='6px';g.fillText('HOROSCOPE',543,y-142);g.letterSpacing='0px';g.fillStyle=CREAM;g.font='600 66px Garamond';['Rest is part of good work;','plan a pause before','you feel worn out.'].forEach((r,i)=>g.fillText(r,540,y-52+i*76));g.restore()}
function phone(y,w,o){if(o<=0)return;const h=w*1262/824,x=540-w/2;g.save();g.globalAlpha*=o;g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=70;g.fillStyle='#0b0a1c';g.beginPath();g.roundRect(x-14,y-14,w+28,h+28,62);g.fill();g.shadowBlur=0;g.strokeStyle='#5b5488';g.lineWidth=3;g.stroke();g.beginPath();g.roundRect(x,y,w,h,50);g.clip();g.drawImage(I.app,0,0,824,1262,x,y,w,h);g.restore()}
const brand=()=>{g.save();g.globalAlpha=.86;g.textAlign='center';g.textBaseline='middle';g.fillStyle=GOLD;g.shadowColor='rgba(6,6,28,.9)';g.shadowBlur=14;g.font='600 40px Garamond';g.letterSpacing='9px';g.fillText('CELESTIAL ATLAS',544,92);g.restore()};
// ---- what each shot adds ----
function shot(i,t,o){const[k,s]=CUT[i],st=Math.max(s,-1.5),en=i+1<CUT.length?CUT[i+1][1]+X:TOTAL+2,u=p(t,st,en-st),opt={};
 if(k==='hands'){const a=soft(t,Q.light-.5,1.5);opt.L=a<1?[[.497,.572,.3,-(1-a)*.93],[.497,.572,.16,a*.7]]:[[.497,.572,.16,.7]]}
 if(k==='stone'){const a=soft(t,Q.another-.3,1.2);opt.L=[...S.stone.L.slice(0,2),[.214,.507,.1,a*.7],[.332,.46,.08,a*.7]]}
 if(k==='valley')opt.rev=mix(.98,.33,soft(t,Q.path-.6,4.2));
 if(k==='release'){const a=soft(t,Q.letgo+.2,.7);opt.L=[[.47,.452,.04,-a]]}
 paint(k,u,t,o,opt);g.save();g.globalAlpha=o;
 if(k==='rain'){g.strokeStyle='rgba(190,205,240,.2)';g.lineWidth=2;for(let n=0;n<80;n++){const v=900+RN(n)*500,y=(t*v+RN(n+4)*2200)%2200-150,x=RN(n+8)*1140-20-(y*.05);g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+46+RN(n)*40);g.stroke()}}
 if(k==='desk')onPaper(k,u,()=>{say('One honest sentence,|in your own words.',790,Q.honest,Q.honestEnd,Q.rest-.1,{size:82,fill:INK,dark:true});sentence(p(t,Q.rest-.1,Q.restEnd-Q.rest+.5))});
 if(k==='desk2')onPaper(k,u,()=>{say('And you think:',560,Q.think,Q.this-.3,99,{size:58,fill:INK,dark:true,italic:true});sentence(1);glow(544,880,520,.13*soft(t,Q.this,1.2));say('This belongs to the thing|I said I cared about.',1130,Q.this,Q.thinkEnd,99,{size:64,fill:INK,dark:true})});
 if(k==='meadow'){motes(t,14,.5);const a=soft(t,Q.card-.4,.9)*(1-soft(t,Q.moon-.75,.7)),b=soft(t,Q.moon-.45,.9)*(1-soft(t,Q.line-.75,.7)),c=soft(t,Q.line-.4,.9);card(540,725+Math.sin(t*.8)*10,390,mix(-.55,.12,soft(t,Q.card-.5,3)),a);moon(540,690,190,mix(.12,1,soft(t,Q.moon-.1,Q.moonEnd-Q.moon+.2)),b);quote(760,c)}
 if(k==='hands')motes(t,14,.55*soft(t,Q.light,2));
 if(k==='release'){const a=p(t,Q.letgo+.3,4.5),[x,y,z]=cam(S.release,u);if(a>0)glow(540+(.47-x)*z*1080+Math.sin(a*7)*40,960+(.452-y)*z*1920-900*a*a-120*a,mix(85,50,a),1)}
 if(k==='portrait')motes(t,26,.8,14,1);if(k==='valley')motes(t,12,.45*soft(t,Q.path,2));if(k==='dawn'||k==='stone'||k==='jar')motes(t,10,.4);
 g.restore()}
function words(t){T=t;const w=(x,y,a,b,off,o)=>say(x,y,Q[a]??a,Q[b]??b,Q[off]??off,o);
 const A=.12;
 w('Most of what we long for',400,'long',Q.long+1.7,Q.carry-A,{size:98});w('we never say out loud.',520,'never','longEnd',Q.carry-A,{size:98,italic:true,fill:GOLD});
 w('We just carry it.',460,'carry','carryEnd',Q.busy-A,{size:112});
 w('Through the busy days,',400,'busy',Q.busyEnd-.2,Q.gentle-A,{size:104});w('and the quiet ones.',525,'quiet','quietEnd',Q.gentle-A,{size:104,italic:true});
 w('So here is a|gentle question.',440,'gentle','gentleEnd',Q.asking-A,{size:104});
 w('What is asking|for your attention?',440,'asking','askingEnd',Q.goal-A,{size:124,fill:GOLD});
 w('Not a goal to chase.',400,'goal','goalEnd',Q.intention-A,{size:98});w('Not a rule to keep.',520,'rule','ruleEnd',Q.intention-A,{size:98});
 w('An intention.',450,'intention','intentionEnd',Q.honest-.3,{size:160,italic:true,fill:GOLD});
 w('Say it once,',360,'say',Q.say+.9,Q.days-.3,{size:104});w('and it becomes a small light|that you can carry.',510,Q.say+1.3,'sayEnd',Q.days-.3,{size:86});
 w('The days go on.',400,'days','daysEnd',Q.now-A,{size:112});w('But now, you notice.',400,'now','nowEnd',Q.card-.3,{size:112,italic:true});
 w('A card you drew|this morning.',280,'card','cardEnd',Q.moon-A,{size:92});w('The Moon,|slowly growing full.',290,'moon','moonEnd',Q.line-A,{size:92});w('A line in a horoscope|that stays with you.',360,'line','lineEnd',Q.think-.4,{size:92});
 w('So you keep that moment.',400,'keep','keepEnd',Q.forget-.45,{size:100});w('And then another.',520,'another','anotherEnd',Q.forget-.45,{size:100,italic:true,fill:GOLD});
 w('Some days,|you will forget.',430,'forget','forgetEnd',Q.alright-A,{size:112});w('That is alright.',430,'alright','alrightEnd',Q.still-A,{size:118,italic:true});w('The light is still there|when you come back.',430,'still','stillEnd',Q.circle-.5,{size:102,fill:GOLD});
 w('And when the Moon|has come full circle,',1130,'circle',Q.turn-.8,Q.turn-A,{size:98});w('you turn around,|and look.',1130,'turn','circleEnd',Q.path-A,{size:112,italic:true});
 w('There is a whole path|behind you.',520,'path','pathEnd',Q.every-A,{size:112,fill:GOLD});w('Every small light,|a day you paid attention.',520,'every','everyEnd',Q.choose-A,{size:98});
 w('Then, you choose.',520,'choose','chooseEnd',Q.on-.25,{size:120,italic:true});
 w('Carry it on.',430,'on','onEnd',Q.complete-.25,{size:136});w('Call it complete.',430,'complete','completeEnd',Q.letgo-.25,{size:128});w('Or let it go,|with thanks.',430,'letgo','letgoEnd',Q.give-.6,{size:128});
 w('What you give|your attention to',370,'give',Q.is2-.7,Q.is2-.08,{size:112});w('is what your life|is made of.',370,'is2','giveEnd',Q.tonight-.6,{size:118,italic:true,fill:GOLD});
 w('So tonight, find|a quiet minute.',430,'tonight','tonightEnd',Q.write-.2,{size:112});
 const a=soft(t,Q.write-.35,1.1);if(a>0){phone(mix(470,410,a),660,a);w('Write one sentence.',270,'write','writeEnd',Q.set-A,{size:108});w('Set your first intention',240,'set',Q.at-.3,999,{size:100});w('celestialatlas.app',1555,Q.at-.4,'setEnd',999,{size:112,fill:GOLD,italic:true})}}
window.draw=t=>{g.clearRect(0,0,1080,1920);if(t<0){paint('valley',1,3,1,{rev:.33});motes(8,14,.6);g.save();const r=g.createLinearGradient(0,300,0,900);r.addColorStop(0,'rgba(8,9,34,0)');r.addColorStop(.5,'rgba(8,9,34,.45)');r.addColorStop(1,'rgba(8,9,34,0)');g.fillStyle=r;g.fillRect(0,300,1080,600);g.restore();T=50;say('What is asking|for your attention?',600,0,1,99,{size:142,fill:CREAM});say('Set an intention',815,0,1,99,{size:88,fill:GOLD,italic:true});brand();return}
 let i=0;while(i+1<CUT.length&&t>=CUT[i+1][1])i++;T=t;const o=i?soft(t,CUT[i][1],X):1;if(o<1)shot(i-1,t,1);T=t;shot(i,t,o);
 if(i===CUT.length-1){g.fillStyle='rgba(8,9,34,'+.5*o+')';g.fillRect(0,0,1080,1920)}
 const desk=q=>q>=0&&(CUT[q][0]==='desk'||CUT[q][0]==='desk2'||CUT[q][0]==='window');
 g.save();g.globalAlpha=1-.55*(desk(i)?o:o<1&&desk(i-1)?1-o:0);const r=g.createLinearGradient(0,60,0,820);r.addColorStop(0,'rgba(8,9,34,.12)');r.addColorStop(.5,'rgba(8,9,34,.42)');r.addColorStop(1,'rgba(8,9,34,0)');g.fillStyle=r;g.fillRect(0,0,1080,820);g.restore();
 words(t);brand();const k=soft(t,TOTAL-.8,.8);if(k>0){g.fillStyle='rgba(6,6,24,'+k*.6+')';g.fillRect(0,0,1080,1920)}};
</script></body></html>`;

// very quiet: a brush of air into a few shots, rain, and soft bells when a light appears
const fx = soundTrack(TOTAL);
for (const [k, v] of [
  ["rest", 0.05],
  ["light", 0.07],
  ["card", 0.045],
  ["another", 0.06],
  ["path", 0.06],
  ["set", 0.06],
])
  fx.chime(Q[k] - 0.15, v);
fx.whoosh(Q.forget - 1, Q.circle - Q.forget + 1.2, 0.3);
fx.whoosh(Q.letgo + 0.2, 2.6, 0.12);

// at 160k the AAC encoder put a loud click at 85.2 s; 192k does not
await build({
  dir: DIR,
  html,
  timing,
  fx,
  coverAt: -1,
  crf: 29,
  audio: "192k",
});
