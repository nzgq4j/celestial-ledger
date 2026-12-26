// "Neon Circuit Drop" TikTok video: the cyberpunk tarot deck cut to a 128 BPM electronic beat.
// Boot-up and countdown, a drop with a new card on every beat, the four suits, then a shuffle of
// all 78 cards where viewers pause the video to pull one.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-neon-circuit.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import {
  FONTS,
  FPS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "neon-circuit-drop");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
const B = (n) => beat.offset + n * beat.period;
const DROP = B(16),
  SUITS = B(32),
  WALL = B(40),
  BREAK = B(45),
  TITLE = B(48),
  YOU = B(52),
  END = B(71);
const HOLD = 3; // frames each card stays up in the shuffle: all 78 in 7.8 s
const SHUF = Math.round(END * FPS - 78 * HOLD) / FPS;

// The drop: [beats, art, name, colour, view]. Views: full, close (zoomed on the figure), card
// (framed card on the grid), split (three strips).
const C = {
  cy: "#22e6ff",
  mg: "#ff2fd0",
  or: "#ff8a1f",
  vi: "#a86bff",
  gd: "#ffd76a",
  rd: "#ff3148",
  gr: "#3dff8f",
};
const CUTS = [
  [1, "major-1", "THE MAGICIAN", C.cy, "full"],
  [1, "wands-11", "KNIGHT OF WANDS", C.or, "full"],
  [1, "major-2", "THE HIGH PRIESTESS", C.vi, "card"],
  [0.5, "major-7", "THE CHARIOT", C.cy, "close"],
  [0.5, "major-7", "THE CHARIOT", C.cy, "full"],
  [1, "major-15", "THE DEVIL", C.rd, "full"],
  [1, "major-18", "THE MOON", C.vi, "split"],
  [1, "major-8", "STRENGTH", C.gd, "card"],
  [0.5, "swords-11", "KNIGHT OF SWORDS", C.mg, "close"],
  [0.5, "swords-11", "KNIGHT OF SWORDS", C.mg, "full"],
  [1, "major-16", "THE TOWER", C.vi, "full"],
  [1, "major-17", "THE STAR", C.cy, "split"],
  [1, "major-10", "WHEEL OF FORTUNE", C.gd, "card"],
  [0.5, "major-14", "TEMPERANCE", C.cy, "close"],
  [0.5, "major-14", "TEMPERANCE", C.cy, "full"],
  [1, "major-6", "THE LOVERS", C.mg, "full"],
  [1, "wands-12", "QUEEN OF WANDS", C.or, "split"],
  [1, "major-21", "THE WORLD", C.gr, "card"],
  [1, "major-19", "THE SUN", C.gd, "full"],
];
let at = 16;
const SHOTS = CUTS.map(([n, art, name, col, view], i) => {
  const s = { t: B(at), end: B(at + n), art, name, col, view, i };
  at += n;
  return s;
});
if (at !== 32) throw new Error(`the drop is ${at - 16} beats, not 16`);

const MAJORS =
  "The Fool,The Magician,The High Priestess,The Empress,The Emperor,The Hierophant,The Lovers,The Chariot,Strength,The Hermit,Wheel of Fortune,Justice,The Hanged Man,Death,Temperance,The Devil,The Tower,The Star,The Moon,The Sun,Judgement,The World".split(
    ",",
  );
const RANKS =
  "Ace,Two,Three,Four,Five,Six,Seven,Eight,Nine,Ten,Page,Knight,Queen,King".split(
    ",",
  );
const NAMES = Object.fromEntries([
  ...MAJORS.map((n, i) => [`major-${i}`, n]),
  ...["wands", "cups", "swords", "pentacles"].flatMap((s) =>
    RANKS.map((r, i) => [
      `${s}-${i}`,
      `${r} of ${s[0].toUpperCase()}${s.slice(1)}`,
    ]),
  ),
]);

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Neon <span style="font-weight:700">Neon</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},NAMES=${JSON.stringify(NAMES)},SHOTS=${JSON.stringify(SHOTS)},Q=${JSON.stringify(Q)},C=${JSON.stringify(C)};
const P=${beat.period},[DROP,SUITS,WALL,BREAK,TITLE,YOU,END,SHUF]=${JSON.stringify([DROP, SUITS, WALL, BREAK, TITLE, YOU, END, SHUF])},HOLD=${HOLD / FPS};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const cv=document.getElementById('c'),mk=()=>{const x=document.createElement('canvas');x.width=1080;x.height=1920;return x},o1=mk(),o2=mk();
let g=cv.getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t+.02)%P+P)%P)*8);
const hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const H=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const DK='#04060d';
let ORDER=[];
// Shuffle order: brightness rises once and falls once, so neighbouring cards never jump from dark to light.
window.ready=()=>{const x=document.createElement('canvas');x.width=x.height=8;const h=x.getContext('2d',{willReadFrequently:true});const l=Object.keys(NAMES).map(n=>{h.drawImage(I['c/'+n],0,0,8,8);const d=h.getImageData(0,0,8,8).data;let s=0;for(let i=0;i<256;i+=4)s+=.3*d[i]+.59*d[i+1]+.11*d[i+2];return[n,s]}).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);ORDER=[...l.filter((_,i)=>i%2===0),...l.filter((_,i)=>i%2).reverse()]};
function art(name,{x=0,y=0,w=1080,h=1920,zoom=1,fx=.5,fy=.5}={}){const m=I['a/'+name],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h*.42-fy*Hh,h-Hh,0),W,Hh)}
function card(name,x,y,w,{rot=0,a=1,glow=0,col='#22e6ff',sx=1}={}){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(sx,1);if(glow){g.shadowColor=col;g.shadowBlur=70*glow}g.drawImage(I['c/'+name],-w/2,-w*.8,w,w*1.6);g.restore()}
// solid white lettering with a coloured neon glow
function word(s,x,y,size,{col=C.cy,fill='#fff',o=1,k=1,max=960,sp=0,glow=1,rot=0,align='center'}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.letterSpacing=sp+'px';g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max){size*=max/w;g.letterSpacing=sp*max/w+'px'}g.font="900 "+size+"px 'Work Sans'";
  g.translate(x,y);g.rotate(rot);g.scale(k,k);g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='rgba(4,6,13,.85)';g.lineWidth=size*.16;g.strokeText(s,0,0);g.shadowColor=col;g.shadowBlur=size*.45*glow;g.strokeStyle=col;g.lineWidth=size*.07;g.strokeText(s,0,0);g.shadowBlur=size*.2*glow;g.fillStyle=fill;g.fillText(s,0,0);g.shadowBlur=0;g.fillText(s,0,0);g.restore()}
// hollow neon tube lettering
// A ring of width w along the outer outline of the text, drawn at 2x and kept. The font builds some
// letters (R) from overlapping shapes, so stroking them directly shows a line inside the letter.
const RINGS={};
function ring(s,size,sp,w,col){const key=[s,size,sp,w,col].join('|');if(RINGS[key])return RINGS[key];
  const F="900 "+size+"px 'Work Sans'",layer=(W,H)=>{const c=document.createElement('canvas');c.width=W*2;c.height=H*2;const q=c.getContext('2d');q.scale(2,2);q.translate(W/2,H/2);q.font=F;q.letterSpacing=sp+'px';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';return q};
  g.save();g.font=F;g.letterSpacing=sp+'px';const W=Math.ceil(g.measureText(s).width+size*.4),H=Math.ceil(size*1.5);g.restore();
  const inner=layer(W,H);inner.fillText(s,0,0);inner.globalCompositeOperation='destination-in';for(let k=0;k<160;k++){const a=k/80*Math.PI;inner.fillText(s,Math.cos(a)*w/2,Math.sin(a)*w/2)}
  const r=layer(W,H);r.fillStyle=r.strokeStyle=col;r.lineWidth=w;r.fillText(s,0,0);r.strokeText(s,0,0);r.globalCompositeOperation='destination-out';r.drawImage(inner.canvas,-W/2,-H/2,W,H);
  return RINGS[key]={c:r.canvas,W,H}}
function tube(s,x,y,size,col,{o=1,k=1,max=980,sp=4}={}){if(o<=0)return;g.save();g.globalAlpha*=o;g.letterSpacing=sp+'px';g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x+sp/2,y);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.fillStyle='rgba(4,6,13,.72)';g.fillText(s,0,0);const line=(l,c)=>{const r=ring(s,size,sp,size*l,c);g.drawImage(r.c,-r.W/2,-r.H/2,r.W,r.H)};g.shadowColor=col;for(const[l,b]of[[.075,.5],[.06,.22]]){g.shadowBlur=size*b;line(l,col)}g.shadowBlur=0;line(.022,'#fff');g.restore()}
function tag(s,x,y,size,col,{o=1,dark=true}={}){if(o<=0)return;g.save();g.globalAlpha*=o;g.letterSpacing='3px';g.font="900 "+size+"px 'Work Sans'";const w=Math.min(920,g.measureText(s).width),W=w+size*1.3,h=size*1.7,c=size*.45;g.translate(x-W/2,y-h/2);g.beginPath();g.moveTo(c,0);g.lineTo(W,0);g.lineTo(W,h-c);g.lineTo(W-c,h);g.lineTo(0,h);g.lineTo(0,c);g.closePath();g.shadowColor=col;g.shadowBlur=30;g.fillStyle=dark?'rgba(4,6,13,.86)':col;g.fill();g.strokeStyle=col;g.lineWidth=5;g.stroke();g.shadowBlur=0;g.fillStyle=dark?'#fff':DK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,W/2+1.5,h*.53,920);g.restore()}
// night sky, city glow and a moving neon floor grid
function grid(t,c1,c2,hz=1180,a=1){const q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,'#03040a');q.addColorStop(.7,'#0a0a24');q.addColorStop(1,c2);g.fillStyle=DK;g.fillRect(-40,-40,1160,2000);g.save();g.globalAlpha=.55*a;g.fillStyle=q;g.fillRect(-40,-40,1160,hz+40);g.restore();
  g.save();g.beginPath();g.rect(-40,hz,1160,2000);g.clip();g.strokeStyle=c1;g.lineWidth=3;g.shadowColor=c1;g.shadowBlur=16;g.globalAlpha=.75*a;g.beginPath();for(let i=-14;i<=14;i++){g.moveTo(540+i*46,hz);g.lineTo(540+i*420,2000)}const f=(t/P*.5)%1;for(let i=0;i<14;i++){const z=(i+1-f)/14,y=hz+760*Math.pow(1-z,2.6)+2;g.moveTo(-40,y);g.lineTo(1120,y)}g.stroke();g.restore();
  g.save();g.globalAlpha=a;g.fillStyle='#02030a';for(let i=0;i<26;i++){const w=30+H(i)*46,h=60+H(i+50)*250,x=i*43-20;g.fillRect(x,hz-h,w,h);g.save();g.fillStyle=i%2?c1:c2;g.globalAlpha=.5*a;for(let k=0;k<5;k++)if(H(i*9+k)>.45)g.fillRect(x+6+H(i+k*3)*(w-16),hz-h+14+H(k*5+i)*(h-30),6,6);g.restore()}g.fillStyle=c1;g.shadowColor=c1;g.shadowBlur=30;g.fillRect(-40,hz-3,1160,6);g.restore()}
function shade(top,bot){if(top){const l=g.createLinearGradient(0,0,0,380);l.addColorStop(0,'rgba(4,6,13,'+top+')');l.addColorStop(1,'rgba(4,6,13,0)');g.fillStyle=l;g.fillRect(-40,-40,1160,420)}if(bot){const l=g.createLinearGradient(0,1050,0,1920);l.addColorStop(0,'rgba(4,6,13,0)');l.addColorStop(.5,'rgba(4,6,13,'+bot+')');l.addColorStop(1,'rgba(4,6,13,'+Math.min(1,bot+.12)+')');g.fillStyle=l;g.fillRect(-40,1050,1160,900)}}
function hud(col,a=1){g.save();g.globalAlpha=a;g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=22;g.lineWidth=6;for(const[x,y,a1,b1]of[[44,150,1,1],[1036,150,-1,1],[44,1640,1,-1],[1036,1640,-1,-1]]){g.beginPath();g.moveTo(x+a1*90,y);g.lineTo(x,y);g.lineTo(x,y+b1*90);g.stroke()}g.restore()}
function bar(x,y,w,h,u,col){g.save();g.shadowColor=col;g.shadowBlur=26;g.strokeStyle=col;g.lineWidth=5;g.strokeRect(x,y,w,h);g.fillStyle=col;const n=20,c=(w-12)/n;for(let i=0;i<n;i++)if((i+.5)/n<=u)g.fillRect(x+8+i*c,y+8,c-5,h-16);g.restore()}
// colour split and slipped slices over the finished frame
function glitch(k,t){if(k<=.03)return;const a=o1.getContext('2d'),b=o2.getContext('2d');a.globalCompositeOperation='copy';a.drawImage(cv,0,0);g.save();g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation='screen';for(const[c,d]of[['#ff0044',-1],['#00c8ff',1]]){b.globalCompositeOperation='copy';b.drawImage(o1,0,0);b.globalCompositeOperation='multiply';b.fillStyle=c;b.fillRect(0,0,1080,1920);g.globalAlpha=.65*Math.min(1,k*1.4);g.drawImage(o2,d*34*k,0)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;const q=Math.floor(t*30);for(let i=0;i<7*k;i++){const y=H(q+i*7)*1800,h=14+H(q*3+i)*90;g.drawImage(o1,0,y,1080,h,(H(q+i*13)-.5)*240*k,y,1080,h)}g.restore()}
const pop=(t,at,d=.2)=>({o:p(t,at,.05),k:mix(1.5,1,out(p(t,at,d)))});
const SUIT=[['wands','WANDS',C.or,'wands-0','wands-12',.22],['cups','CUPS',C.cy,'cups-0','cups-12',.2],['swords','SWORDS',C.mg,'swords-0','swords-10',.22],['pentacles','PENTACLES',C.gr,'pentacles-0','pentacles-12',.2]];
const FACE={'major-7':[.5,.2],'swords-11':[.5,.24],'major-14':[.5,.18],'major-15':[.5,.25]};
const ALL=Object.keys(NAMES);
const FAN=['major-18','wands-12','major-1','cups-12','swords-11'];
function title(t,s,y=0){tube('NEON',540,1010+y,330,C.cy,{...pop(t,s,.25),max:940});tube('CIRCUIT',540,1290+y,300,C.mg,{...pop(t,s+P*.5,.25),max:960})}
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=DK;g.fillRect(0,0,1080,1920);
  let gl=0,flash=0,fc='#fff',edge=C.cy,ek=kick(t);const sh=t>=DROP?kick(t)*5:0;g.translate(Math.sin(t*91)*sh,Math.cos(t*77)*sh);
  if(t<Q.three-.03){
    const w=t>=Q.warn-.06,c=w?C.mg:C.cy,u=io(p(t,Q.load,2.05));grid(t,c,w?'#5a0f4c':'#0d3f6a');
    g.save();if(w){g.beginPath();g.rect(0,0,1080,1920);g.clip()}card('back',540,700+Math.sin(t*2)*8,560,{glow:1+kick(t)*.8,col:c,rot:0,sx:1});
    // scan line sweeping over the card
    const y=250+((t*.9)%1)*900;g.fillStyle=c;g.globalAlpha=.8;g.shadowColor=c;g.shadowBlur=40;g.fillRect(230,y,620,6);g.restore();shade(.7,.55);
    if(!w){word('SYSTEM',540,1270,150,{...(t<.02?{}:{o:1}),col:c,sp:6});word('ONLINE',540,1410,150,{col:c,sp:6,o:t<.34?0:1});if(t>=Q.load-.02){g.save();g.fillStyle='rgba(4,6,13,.93)';g.fillRect(0,1180,1080,480);g.restore();word('DOWNLOADING',540,1255,120,{col:c});word('THE FUTURE OF TAROT',540,1385,90,{col:c,o:p(t,Q.load+.72,.06)});bar(110,1480,860,74,u,c);word(Math.round(u*100)+'%',540,1610,58,{col:c})}}
    else{for(const Y of[1150,1580]){g.save();g.beginPath();g.rect(0,Y,1080,54);g.clip();g.fillStyle=C.gd;g.fillRect(0,Y,1080,54);g.fillStyle=DK;for(let i=-2;i<20;i++){const x=i*76+(t*90)%76;g.beginPath();g.moveTo(x,Y+54);g.lineTo(x+38,Y+54);g.lineTo(x+76,Y);g.lineTo(x+38,Y);g.fill()}g.restore()}
      word('WARNING!',540,1290,170,{...pop(t,Q.warn-.03),col:C.rd});word('DO NOT BLINK',540,1470,130,{...pop(t,Q.blink-.03),col:C.mg})}
    gl=Math.max(hit(t,.0,.25)*.9,hit(t,Q.load,.15)*.7,hit(t,Q.warn-.04,.2),hit(t,Q.blink,.12)*.6);edge=c;
  }else if(t<DROP){
    const i=t<Q.two-.03?0:t<Q.one-.03?1:2,s=[Q.three,Q.two,Q.one][i],c=[C.cy,C.mg,C.gd][i],u=(t-s)/P;grid(t*2,c,'#1a1040',1500,.6);
    g.save();g.translate(540,860);g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=50;for(let k=0;k<4;k++){const r=mix(330,900,((k/4)+u*.5)%1);g.globalAlpha=cl(1.2-r/900);g.lineWidth=10;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.globalAlpha=1;g.lineWidth=26;g.beginPath();g.arc(0,0,390,-Math.PI/2,-Math.PI/2+6.283*(1-cl(u)));g.stroke();g.restore();
    tube(String(3-i),540,880,640,c,{k:mix(1.35,1,out(p(t,s-.03,.2)))});gl=hit(t,s-.03,.15)*.8;edge=c;
  }else if(t<SUITS){
    let s=SHOTS[0];for(const x of SHOTS)if(t>=x.t-.001)s=x;const e=t-s.t,z=1+.16*Math.exp(-e*13)+e*.07,f=FACE[s.art]||[.5,.42];
    if(s.view==='full')art(s.art,{zoom:z*1.02,fy:.3});
    else if(s.view==='close')art(s.art,{zoom:z*1.9,fx:f[0],fy:f[1]});
    else if(s.view==='card'){grid(t*1.6,s.col,'#1a1040');card(s.art,540,790,700*(1+.12*Math.exp(-e*13)),{glow:1.3+kick(t),col:s.col,rot:(s.i%2?-1:1)*(4-e*5)})}
    else[0,1,2].forEach(k=>{const u=out(p(e,k*.03,.14)),x=k*362;g.save();g.beginPath();g.rect(x-2,-40,364,2000);g.clip();g.translate(0,(k%2?1:-1)*(1-u)*1920);art(s.art,{zoom:1.04+e*.07,fy:.35});g.restore();g.fillStyle=s.col;g.shadowColor=s.col;g.shadowBlur=30;if(k&&e<.3)g.fillRect(x-8,-40,6,2000);g.shadowBlur=0});
    shade(.6,.72);if(s.i===0){word('DROP!',540,1300,300,{...pop(t,DROP,.22),col:C.cy,max:900})}else tag(s.name,540,1470,62,s.col);
    gl=hit(t,s.t,.13)*(s.t===DROP?1.3:.75);flash=s.t===DROP?hit(t,DROP,.25)*.8:0;edge=s.col;
  }else if(t<WALL){
    const i=Math.min(3,Math.floor((t-SUITS+.001)/(P*2))),[id,nm,col,a1,a2,fy]=SUIT[i],s=SUITS+i*P*2,two=t>=s+P-.001,e=t-(two?s+P:s);
    art(two?a2:a1,{zoom:(two?1.55:1.05)*(1+.15*Math.exp(-e*13)+e*.07),fy:two?fy:.42});shade(.5,.75);tube(nm,540,1330,270,col,{k:mix(1.35,1,out(p(t,s,.2)))});gl=hit(t,two?s+P:s,.13)*.8;edge=col;
  }else if(t<TITLE){
    const br=t>=BREAK,e=t-WALL,u=io(p(t,BREAK,.55)),v=p(t,BREAK,P*3-.1);g.save();g.translate(540,900);g.rotate(-.1);const zz=mix(1.5,1.02,out(p(t,WALL,.9)))+(br?v*v*.35:0);g.scale(zz,zz);
    ALL.forEach((n,k)=>{const c=k%9,r=Math.floor(k/9),d=(c+r)*.035,q=back(p(t,WALL+d,.22));if(q<=0)return;const w=134;g.globalAlpha=(br?.35+.65*(u>(c+(8-r))/17?1:0):1);const x=(c-4)*150,y=(r-4)*240+((c%2?1:-1)*e*26);g.save();g.translate(x,y);g.scale(q,q);g.drawImage(I['c/'+n],-w/2,-w*.8,w,w*1.6);g.restore()});g.restore();shade(.55,0);
    g.fillStyle='rgba(4,6,13,'+(br?.5:.18)+')';g.fillRect(-40,-40,1160,2000);
    if(!br){tube('78',540,760,620,C.cy,{...pop(t,WALL,.22)});word('CARDS',540,1160,250,{...pop(t,Q.s78+.72,.2),col:C.mg})}
    else{word(Math.round(u*100)+'%',540,760,330,{col:mixc(u)});bar(90,990,900,120,u,mixc(u));if(u<1)word('CHARGING…',540,1240,140,{col:mixc(u)});else word('FULLY CHARGED',540,1240,140,{...pop(t,BREAK+.55),col:C.gr})}
    gl=Math.max(hit(t,WALL,.15),br?v*v*v*.8:0);edge=br?mixc(u):C.cy;ek=br?v:ek;
  }else if(t<YOU){
    grid(t*1.8,C.cy,'#6a1060',1330);FAN.forEach((n,i)=>{const k=i-2,u=out(p(t,TITLE+Math.abs(k)*.04,.3));card(n,540+k*190*u,600+k*k*30*u,390,{rot:k*9*u,glow:.6,col:k%2?C.mg:C.cy})});
    g.save();const l=g.createLinearGradient(0,780,0,1000);l.addColorStop(0,'rgba(4,6,13,0)');l.addColorStop(1,'rgba(4,6,13,.8)');g.fillStyle=l;g.fillRect(-40,780,1160,1200);g.restore();title(t,TITLE);word('THE CYBERPUNK TAROT DECK',540,1500,72,{col:C.cy,o:p(t,TITLE+P*1.6,.1)});
    gl=Math.max(hit(t,TITLE,.2)*1.3,hit(t,TITLE+P*.5,.12)*.7);flash=hit(t,TITLE,.25)*.8;edge=C.mg;
  }else if(t<END){
    const go=t>=SHUF-.001,c=[C.cy,C.mg,C.vi][Math.floor((t-YOU)/P/4)%3];grid(t*(go?2.2:1),c,'#1a1040');
    if(!go){card('back',540,860,620*(1+kick(t)*.03),{glow:1.4,col:c});word('YOUR TURN!',540,270,170,{...pop(t,Q.okay+.5),col:C.mg})}
    else{const k=Math.min(77,Math.floor((t-SHUF+.001)/HOLD)),n=ORDER[k];card(n,540,900,690,{glow:1.3+kick(t)*.7,col:c});tag(NAMES[n].toUpperCase(),540,1555,60,c);
      if(t<Q.get-.05){word('PAUSE NOW!',540,250,170,{k:1+kick(t)*.05,col:C.mg})}
      else if(t<Q.tell-.05)word('WHAT DID YOU GET?',540,250,140,{...pop(t,Q.get-.02),col:C.gd});
      else word('COMMENT IT!',540,250,165,{...pop(t,Q.tell-.02),col:C.gr})}
    gl=Math.max(hit(t,YOU,.15),go?hit(t,SHUF,.12)*.6:0);edge=c;
  }else{
    grid(t*1.4,C.cy,'#6a1060',1330);FAN.forEach((n,i)=>{const k=i-2,u=out(p(t,END+Math.abs(k)*.04,.3));card(n,540+k*190*u,600+k*k*30*u+Math.sin(t*2+i)*6,390,{rot:k*9*u,glow:.6+kick(t)*.4,col:k%2?C.mg:C.cy})});
    g.save();const l=g.createLinearGradient(0,780,0,1000);l.addColorStop(0,'rgba(4,6,13,0)');l.addColorStop(1,'rgba(4,6,13,.8)');g.fillStyle=l;g.fillRect(-40,780,1160,1200);g.restore();title(t,END,-10);
    tag('celestialatlas.app',540,1490,82,C.cy,{o:p(t,Q.url-.05,.1),dark:false});g.save();g.globalAlpha=p(t,Q.url+.2,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1625);g.restore();
    gl=Math.max(hit(t,END,.18),hit(t,END+P*.5,.1)*.5,hit(t,Q.url-.05,.1)*.5);edge=C.mg;
  }
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  // edge glow pulsing on the kick, then scan lines
  for(const[x0,x1]of[[0,150],[1080,930]]){const l=g.createLinearGradient(x0,0,x1,0);l.addColorStop(0,edge);l.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.1+.4*ek;g.fillStyle=l;g.fillRect(Math.min(x0,x1),0,150,1920)}g.globalAlpha=1;
  glitch(gl,t);g.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<1920;y+=6)g.fillRect(0,y,1080,2);
  g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore();
  if(flash>.01){g.globalAlpha=flash;g.fillStyle='#dffaff';g.fillRect(0,0,1080,1920);g.globalAlpha=1}
};
function mixc(u){return u<.45?C.mg:u<.85?C.gd:C.gr}
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02, false);
fx.snap(Q.load, 0.5);
fx.snap(Q.warn, 0.7);
fx.snap(Q.blink, 0.6);
for (const c of [Q.three, Q.two, Q.one]) fx.snap(c, 0.6);
fx.whoosh(DROP - 0.9, 0.92, 1);
fx.boom(DROP);
for (const s of SHOTS.slice(1)) fx.whoosh(s.t - 0.11, 0.16, 0.35);
for (let i = 0; i < 4; i++) {
  fx.whoosh(SUITS + i * 2 * beat.period - 0.16, 0.22, 0.6);
  fx.boom(SUITS + i * 2 * beat.period, false);
}
fx.boom(WALL, false);
fx.whoosh(TITLE - 1.2, 1.22, 1);
fx.boom(TITLE);
fx.whoosh(YOU - 0.2, 0.26);
for (let t = SHUF; t < END - 0.05; t += (HOLD / FPS) * 2) fx.snap(t, 0.16);
fx.whoosh(END - 0.25, 0.3, 0.7);
fx.boom(END);

await build({ dir: DIR, html, timing, fx, coverAt: TITLE + 1.3, crf: 28 });
