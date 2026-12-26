// "Your Sign's Tarot Card" TikTok video: the Major Arcana card traditionally paired with each
// zodiac sign (the Golden Dawn attributions), each from one of the app's five decks.
// Dates and constellation figures are the app's (celestial-atlas/src/engine/atlas.ts and
// celestial-atlas/src/ui/signArt.ts).
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-your-signs-card.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "your-signs-card");
const SYMBOLS = fs
  .readFileSync(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../../../celestial-atlas/node_modules/@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-900-normal.woff2",
    ),
  )
  .toString("base64");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
// sign, dates, element, painting, card, words on screen, constellation points and lines
const SIGNS = [
  [
    "ARIES",
    "Mar 21 – Apr 19",
    "fire",
    "comic-4",
    "THE EMPEROR",
    "BORN TO BE|THE BOSS",
    [
      [12, 49],
      [30, 39],
      [51, 35],
      [72, 41],
      [88, 55],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  ],
  [
    "TAURUS",
    "Apr 20 – May 20",
    "earth",
    "trad-5",
    "THE HIEROPHANT",
    "KEEPER OF|THE GOOD LIFE",
    [
      [12, 17],
      [34, 37],
      [50, 53],
      [66, 37],
      [89, 16],
      [27, 69],
      [73, 69],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [2, 6],
    ],
  ],
  [
    "GEMINI",
    "May 21 – Jun 20",
    "air",
    "neon-6",
    "THE LOVERS",
    "TWICE|THE CHARM",
    [
      [27, 16],
      [29, 40],
      [30, 68],
      [70, 17],
      [68, 41],
      [66, 70],
      [48, 31],
      [49, 58],
    ],
    [
      [0, 1],
      [1, 2],
      [3, 4],
      [4, 5],
      [1, 6],
      [6, 4],
      [2, 7],
      [7, 5],
    ],
  ],
  [
    "CANCER",
    "Jun 21 – Jul 22",
    "water",
    "cat-7",
    "THE CHARIOT",
    "SOFT HEART|SERIOUS ARMOR",
    [
      [16, 26],
      [37, 37],
      [51, 51],
      [72, 27],
      [85, 18],
      [70, 68],
      [89, 76],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
    ],
  ],
  [
    "LEO",
    "Jul 23 – Aug 22",
    "fire",
    "prov-8",
    "STRENGTH",
    "HELLO,|IT'S A LION!",
    [
      [18, 54],
      [30, 33],
      [49, 23],
      [60, 39],
      [49, 54],
      [67, 66],
      [88, 55],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [4, 0],
    ],
  ],
  [
    "VIRGO",
    "Aug 23 – Sep 22",
    "earth",
    "cat-9",
    "THE HERMIT",
    "ALREADY|FIGURED IT OUT",
    [
      [10, 30],
      [27, 41],
      [43, 32],
      [56, 49],
      [76, 43],
      [91, 55],
      [61, 71],
      [38, 66],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [6, 7],
      [7, 1],
    ],
  ],
  [
    "LIBRA",
    "Sep 23 – Oct 22",
    "air",
    "comic-11",
    "JUSTICE",
    "THOSE ARE|YOUR SCALES",
    [
      [17, 57],
      [35, 35],
      [50, 20],
      [66, 35],
      [84, 57],
      [50, 62],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 5],
      [5, 3],
      [0, 5],
      [5, 4],
    ],
  ],
  [
    "SCORPIO",
    "Oct 23 – Nov 21",
    "water",
    "trad-13",
    "DEATH",
    "RELAX, IT'S|TRANSFORMATION",
    [
      [10, 26],
      [24, 36],
      [39, 32],
      [51, 47],
      [65, 54],
      [79, 50],
      [89, 65],
      [78, 76],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  ],
  [
    "SAGITTARIUS",
    "Nov 22 – Dec 21",
    "fire",
    "prov-14",
    "TEMPERANCE",
    "HALF ANGEL|HALF ADVENTURE",
    [
      [18, 25],
      [42, 36],
      [67, 22],
      [84, 12],
      [72, 46],
      [51, 59],
      [29, 68],
      [79, 72],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [4, 5],
      [5, 6],
      [4, 7],
      [5, 1],
    ],
  ],
  [
    "CAPRICORN",
    "Dec 22 – Jan 19",
    "earth",
    "cat-15",
    "THE DEVIL",
    "AMBITION LOOKS|GOOD ON YOU",
    [
      [12, 33],
      [34, 20],
      [58, 29],
      [83, 20],
      [73, 53],
      [51, 72],
      [28, 59],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
      [2, 5],
    ],
  ],
  [
    "AQUARIUS",
    "Jan 20 – Feb 18",
    "air",
    "trad-17",
    "THE STAR",
    "HOPE FOR|ALL OF US",
    [
      [10, 28],
      [27, 18],
      [43, 31],
      [60, 20],
      [78, 33],
      [91, 24],
      [16, 60],
      [34, 49],
      [51, 62],
      [69, 51],
      [88, 63],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [2, 8],
    ],
  ],
  [
    "PISCES",
    "Feb 19 – Mar 20",
    "water",
    "neon-18",
    "THE MOON",
    "DREAMING WITH|YOUR EYES OPEN",
    [
      [11, 29],
      [24, 18],
      [35, 32],
      [25, 46],
      [48, 49],
      [69, 44],
      [81, 27],
      [91, 39],
      [81, 56],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [2, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 5],
    ],
  ],
];

const html = `<!doctype html><html><head><style>${FONTS}
@font-face{font-family:'Atlas Symbols';font-weight:900;src:url(data:font/woff2;base64,${SYMBOLS}) format('woff2')}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Your <span style="font-weight:700">sign Ç</span><span style="font-family:'Atlas Symbols'">♈♉♊♋♌♍♎♏♐♑♒♓</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},S=${JSON.stringify(SIGNS)},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const RN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#0d0626',GOLD='#ffd66b',GL='♈♉♊♋♌♍♎♏♐♑♒♓',TAU=Math.PI*2;
// element: light, main, deep
const EL={fire:['#ffd36b','#ff5a2e','#5c0c1c'],earth:['#d6f58a','#25a864','#06382c'],air:['#b9f3ff','#2f95ff','#0b2368'],water:['#dcc4ff','#8a55ff','#24106b']},MAGIC=['#ffd0f2','#c13cff','#25084f'];
function sky(E,t,seed=0){const l=g.createRadialGradient(540,860,60,540,860,1250);l.addColorStop(0,E[1]);l.addColorStop(1,E[2]);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.translate(540,860);g.rotate(t*.25);g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++){const a=i/14*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*1700,Math.sin(a)*1700);g.lineTo(Math.cos(a+.2)*1700,Math.sin(a+.2)*1700);g.closePath();g.fill()}g.restore();
  for(let i=0;i<90;i++){const x=RN(i+seed)*1080,y=(RN(i+200+seed)*1960+t*(20+RN(i)*50))%1960,r=1.5+RN(i+400)*4;g.globalAlpha=.35+.6*Math.abs(Math.sin(t*3+i));star(x,y,r*2.6,'#fff')}g.globalAlpha=1}
function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?r*.28:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function glyph(i,x,y,size,c,o=1){g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Atlas Symbols'";g.textAlign='center';const m=g.measureText(GL[i]);g.fillStyle=c;g.fillText(GL[i],x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore()}
function art(key,x,y,w,h,{zoom=1,fx=.5,fy=.4}={}){const m=I['a/'+key],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h/2-fy*Hh,h-Hh,0),W,Hh)}
function card(key,x,y,w,{rot=0,sx=1,glow='rgba(0,0,0,.6)',blur=40}={}){const h=w*1.6;g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,1);g.shadowColor=glow;g.shadowBlur=blur;g.drawImage(I['c/'+key],-w/2,-h/2,w,h);g.restore()}
function word(s,x,y,size,{fill='#fff',o=1,k=1,max=980,rot=0,rim=0}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(rim){g.strokeStyle=rim;g.lineWidth=size*.32;g.strokeText(s,0,0)}g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.17;g.strokeText(s,0,size*.055);g.fillText(s,0,size*.055);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=880}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.2,h=size*1.6;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2,-h/2+8,W,h,h/2);g.fill();g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h/2);g.fill();g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
const pop=(t,at,d=.24)=>({o:p(t,at,.05),k:mix(.4,1,back(p(t,at,d)))});
// gold zodiac wheel, turned so that sign a (a number, may be fractional) is at the top
function wheel(x,y,r,a,t,on=-1){g.save();g.translate(x,y);g.strokeStyle=GOLD;g.lineWidth=7;for(const q of[1,.74]){g.beginPath();g.arc(0,0,r*q,0,TAU);g.stroke()}g.lineWidth=3;for(let i=0;i<72;i++){const b=i/72*TAU-a/12*TAU;g.beginPath();g.moveTo(Math.cos(b)*r*1.02,Math.sin(b)*r*1.02);g.lineTo(Math.cos(b)*r*(i%6?1.045:1.08),Math.sin(b)*r*(i%6?1.045:1.08));g.stroke()}
  for(let i=0;i<12;i++){const b=(i-a)/12*TAU-Math.PI/2,c=b+TAU/24;g.beginPath();g.moveTo(Math.cos(c)*r*.74,Math.sin(c)*r*.74);g.lineTo(Math.cos(c)*r,Math.sin(c)*r);g.stroke();const h=i===on,X=Math.cos(b)*r*.87,Y=Math.sin(b)*r*.87;if(h){g.fillStyle=GOLD;g.beginPath();g.arc(X,Y,r*.125,0,TAU);g.fill()}glyph(i,X,Y,r*(h?.19:.15),h?INK:'#fff')}g.restore()}
function lines(i,x,y,w,k){const[,,,,,,pt,ed]=S[i],q=w/100;g.save();g.translate(x-w/2,y-w*.41);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=9;ed.forEach(([a,b],n)=>{const u=cl(k*ed.length-n);if(u<=0)return;g.beginPath();g.moveTo(pt[a][0]*q,pt[a][1]*q);g.lineTo(mix(pt[a][0],pt[b][0],u)*q,mix(pt[a][1],pt[b][1],u)*q);g.stroke()});pt.forEach(([a,b])=>star(a*q,b*q,44,GOLD));g.restore()}
function burst(t,at,x,y,c){const u=t-at;if(u<0||u>.9)return;g.save();g.globalAlpha=1-u/.9;for(let i=0;i<34;i++){const a=RN(i)*TAU,d=out(u/.9)*(280+RN(i+50)*620);star(x+Math.cos(a)*d,y+Math.sin(a)*d*1.2,10+RN(i+9)*26,i%3?c:'#fff')}g.restore()}
// the twelve signs along the top, the current one lit
function strip(n){for(let i=0;i<12;i++){const x=540+(i-5.5)*76,h=i===n;g.fillStyle=h?GOLD:'rgba(13,6,38,.62)';g.beginPath();g.arc(x,178,h?36:29,0,TAU);g.fill();glyph(i,x,178,h?46:34,h?INK:i<n?GOLD:'#fff')}}
const ST=S.map((_,i)=>Q['s'+i]-.09),FIN=Q.did-.09;
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);let sh=0,n=-1;ST.forEach((s,i)=>{if(t>=s)n=i});
  for(const s of[...S.map((_,i)=>Q['c'+i]+.08),Q.comment])sh=Math.max(sh,hit(t,s,.22)*10);g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);
  if(n<0){
    // all twelve cards circle the wheel
    sky(MAGIC,t);const spin=(t+.35)*.55+out(p(t,Q.find-.05,.6))*1.6,cy=790;wheel(540,cy,278*(1+kick(t)*.02),t*1.4,t);{const b=Math.max(0,Math.floor((t-OFF+.02)/P*2));glyph(b%12,540,cy,250*(1+kick(t)*.1),GOLD)}
    S.forEach((s,i)=>{const a=i/12*TAU+spin,r=mix(700,455,back(p(t+.2,i*.02,.4)));card(s[3],540+Math.cos(a)*r*.93,cy+Math.sin(a)*r,196,{rot:a+Math.PI/2,blur:22})});
    g.save();g.globalAlpha=.9;const l=g.createLinearGradient(0,1080,0,1500);l.addColorStop(0,'rgba(13,6,38,0)');l.addColorStop(1,'rgba(13,6,38,.95)');g.fillStyle=l;g.fillRect(-60,1080,1200,900);g.restore();
    if(t<Q.find-.05){word('YOUR SIGN HAS',540,1235,150,{k:1+kick(t)*.02,max:960});word('ITS OWN',540,1385,140,{k:1+kick(t)*.02});word('TAROT CARD',540,1550,190,{k:1+kick(t)*.03,fill:GOLD,max:980})}
    else{word("LET'S FIND",540,1300,190,{...pop(t,Q.find-.03)});word('YOURS!',540,1500,230,{...pop(t,Q.find+.14),fill:GOLD})}
  }else if(t<FIN){
    const[name,dates,el,key,title,line,,]=S[n],E=EL[el],s=ST[n],c=Q['c'+n]-.08,f=Q['f'+n]-.07,l=line.split('|');
    if(t<f){
      sky(E,t,n*31);const w=out(p(t,s,.32));wheel(540,800,430,mix(n-1,n,w),t,w>.6?n:-1);lines(n,540,800,440,out(p(t,s+.05,.45)));
      if(t<c){word(name,540,1400,220,{...pop(t,s+.02),max:980});pill(dates,540,1565,62,E[1],{...pop(t,s+.16)})}
      else{const u=p(t,c,.3),a=(1-out(u))*Math.PI,flip=Math.cos(a),k=mix(.55,1,back(p(t,c,.32)));card(flip<0?'back':key,540,770,640*k,{sx:Math.max(.03,Math.abs(flip)),rot:(1-u)*-.2+Math.sin(t*3)*.012,glow:E[0],blur:70});burst(t,c+.1,540,770,E[0]);pill(name,540,1330,70,E[1],{});word(title,540,1500,190,{...pop(t,c+.06),fill:GOLD,max:980})}
    }else{
      const z=1.02+(t-f)*.05+hit(t,f,.25)*.12;g.filter=key==='cat-15'?'brightness(1.5)':'none';art(key,-20,-20,1120,1960,{zoom:z,fy:.3});g.filter='none';let q=g.createLinearGradient(0,0,0,340);q.addColorStop(0,'rgba(13,6,38,.45)');q.addColorStop(1,'rgba(13,6,38,0)');g.fillStyle=q;g.fillRect(-60,-60,1200,420);q=g.createLinearGradient(0,960,0,1920);q.addColorStop(0,'rgba(13,6,38,0)');q.addColorStop(.4,'rgba(13,6,38,.85)');q.addColorStop(1,'rgba(13,6,38,.9)');g.fillStyle=q;g.fillRect(-60,960,1200,1020);
      pill(name+' = '+title,540,1235,64,E[1],{max:860});l.forEach((x,k)=>word(x,540,1385+k*155,160,{...pop(t,f+.05+k*.2),fill:k?E[0]:'#fff',max:960}))}
  }else{
    sky(MAGIC,t);S.forEach((s,i)=>{const x=540+(i%4-1.5)*246,y=628+Math.floor(i/4)*334,u=back(p(t,FIN+i*.035,.3)),on=t>Q.comment&&Math.floor((t-OFF+.02)/P*2)%12===i?1:0;if(t<FIN+i*.035)return;card(s[3],x,mix(y+900,y,u),194*(1+on*.06),{blur:on?50:22,glow:on?GOLD:'rgba(0,0,0,.6)'});g.fillStyle=EL[s[2]][1];g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(x-84,mix(y+900,y,u)-138,36,0,TAU);g.fill();g.stroke();glyph(i,x-84,mix(y+900,y,u)-138,44,'#fff')});
    if(t<Q.comment-.05){word('DID YOUR CARD',540,225,130,{...pop(t,FIN+.04)});word('GET YOU RIGHT?',540,370,130,{...pop(t,FIN+.2),fill:GOLD})}
    else if(t<Q.daily-.05){word('COMMENT',540,225,150,{...pop(t,Q.comment-.03)});word('YOUR SIGN!',540,370,160,{...pop(t,Q.comment+.14),fill:GOLD})}
    else{word('DRAW YOUR FREE',540,225,130,{...pop(t,Q.daily-.03)});word('DAILY CARD',540,370,160,{...pop(t,Q.daily+.14),fill:GOLD})}
    pill('celestialatlas.app',540,1548,82,'#ff3d9a',{...pop(t,Q.url-.05)});g.save();g.globalAlpha=p(t,Q.url+.2,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1668);g.restore();burst(t,Q.url,540,1548,GOLD)
  }
  if(n>=0&&t<FIN&&t<Q['f'+n]-.07)strip(n);
  g.setTransform(1,0,0,1,0,0);g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(13,6,38,.95)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02);
fx.whoosh(Q.find - 0.2, 0.4);
for (let i = 0; i < SIGNS.length; i++) {
  // the wheel clicks round, the card flips, the painting lands
  fx.whoosh(Q[`s${i}`] - 0.2, 0.28, 0.55);
  for (let k = 0; k < 4; k++) fx.snap(Q[`s${i}`] - 0.08 + k * 0.07, 0.32);
  fx.whoosh(Q[`c${i}`] - 0.12, 0.2, 0.6);
  fx.boom(Q[`c${i}`] + 0.08);
  fx.snap(Q[`f${i}`] - 0.05, 0.6);
}
fx.whoosh(Q.did - 0.2, 0.4, 0.7);
fx.boom(Q.comment, false);
fx.boom(Q.daily, false);
fx.boom(Q.url - 0.05);

await build({ dir: DIR, html, timing, fx, coverAt: 1.15, crf: 26 });
