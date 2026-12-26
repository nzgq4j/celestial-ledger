// "Which Deck Are You?" TikTok video: a three-question personality quiz with one answer for each
// of the five tarot decks, then a result for every letter.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-which-deck.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import {
  FONTS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "which-deck-are-you");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
// letter order A to E. q: queen's face; hero: the result painting, its focus and zoom
const DECKS = [
  {
    id: "cat",
    name: ["THE WHIMSICAL", "CATS"],
    short: "CATS",
    c: "#ff5d8f",
    d: "#a81e52",
    l: "#ffd9e4",
    q: [0.43, 0.2],
    hero: ["major-7", 0.5, 0.35, 1],
    traits: ["Cozy.", "Clever.", "A tiny bit CHAOTIC!"],
  },
  {
    id: "trad",
    name: ["TRADITIONAL"],
    short: "TRADITIONAL",
    c: "#d33a2c",
    d: "#7d1218",
    l: "#ffe7a8",
    q: [0.53, 0.18],
    hero: ["major-6", 0.5, 0.35, 1],
    traits: ["An old soul", "with the BEST advice!"],
  },
  {
    id: "prov",
    name: ["PROVENÇAL"],
    short: "PROVENÇAL",
    c: "#ffb400",
    d: "#cf6400",
    l: "#fff3c4",
    q: [0.53, 0.2],
    hero: ["major-8", 0.5, 0.35, 1],
    traits: ["Pure SUNSHINE", "in human form!"],
  },
  {
    id: "comic",
    name: ["SILVER AGE"],
    short: "SILVER AGE",
    c: "#2f7bff",
    d: "#123a9c",
    l: "#d5e6ff",
    q: [0.5, 0.2],
    hero: ["major-21", 0.45, 0.35, 1.05],
    traits: ["MAIN CHARACTER energy.", "Cape included!"],
  },
  {
    id: "neon",
    name: ["NEON CIRCUIT"],
    short: "NEON CIRCUIT",
    c: "#00c9e0",
    d: "#5a1fb0",
    l: "#c8fbff",
    q: [0.5, 0.17],
    hero: ["swords-10", 0.5, 0.35, 1.02],
    traits: ["Ten years AHEAD.", "Still up at 3 AM!"],
  },
];
// title, and per deck: painting, face height, label
const QUESTIONS = [
  [
    "FRIDAY NIGHT?",
    ["swords-3", 0.55, "Cat nap.|Obviously."],
    ["major-9", 0.2, "Candlelight|and a book"],
    ["cups-2", 0.32, "Dancing in|the vineyard"],
    ["wands-11", 0.26, "Out saving|the day"],
    ["major-21", 0.36, "Partying|till 3 AM"],
  ],
  [
    "FRIEND TEXTS “HELP!”",
    ["major-6", 0.35, "Instant|cuddles"],
    ["major-5", 0.17, "Wise words,|no judging"],
    ["cups-8", 0.29, "Bring them|dinner"],
    ["swords-11", 0.27, "“I'm on|my way!”"],
    ["major-1", 0.2, "Already|fixed it"],
  ],
  [
    "YOUR SUPERPOWER?",
    ["cups-8", 0.42, "Charm"],
    ["major-2", 0.27, "Wisdom"],
    ["major-19", 0.13, "Joy"],
    ["major-8", 0.27, "Courage"],
    ["major-17", 0.355, "Vision", 1.5],
  ],
];

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Which <span style="font-weight:700">deck Ç</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},DECKS=${JSON.stringify(DECKS)},QS=${JSON.stringify(QUESTIONS)},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const H=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#1b0b33',LET='ABCDE';
function art(key,x,y,w,h,{zoom=1,fx=.5,fy=.4}={}){const m=I['a/'+key],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h/2-fy*Hh,h-Hh,0),W,Hh)}
function poly(a){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
function rays(c1,c2,t,x=540,y=860){g.fillStyle=c1;g.fillRect(-40,-40,1160,2000);g.fillStyle=c2;for(let i=0;i<16;i++){const a=i/16*6.2832+t*.35,b=a+.196;poly([[x,y],[x+Math.cos(a)*2400,y+Math.sin(a)*2400],[x+Math.cos(b)*2400,y+Math.sin(b)*2400]]);g.fill()}}
function confetti(t,at,n=70){const u=t-at;if(u<0||u>2.4)return;g.save();for(let i=0;i<n;i++){const a=-Math.PI/2+(H(i)-.5)*2.6,v=900+H(i+99)*1500,x=540+Math.cos(a)*v*u*.8,y=1000+Math.sin(a)*v*u+1500*u*u;g.save();g.translate(x,y);g.rotate(u*8*(H(i+7)-.5)+i);g.scale(1,Math.cos(u*12+i));g.fillStyle=DECKS[i%5].c;g.globalAlpha=cl(2.4-u);g.fillRect(-13,-9,26,18);g.restore()}g.restore()}
// sticker lettering: white rim, dark outline and drop
function word(s,x,y,size,{fill='#fff',o=1,k=1,max=980,rot=0,rim=0,align='center'}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(rim){g.strokeStyle=rim;g.lineWidth=size*.34;g.strokeText(s,0,0)}g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.19;g.strokeText(s,0,size*.06);g.fillText(s,0,size*.06);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=940}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.1,h=size*1.6;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2,-h/2+9,W,h,h*.3);g.fill();g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h*.3);g.fill();g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
function badge(i,x,y,r,k=1,rot=0){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.fillStyle=INK;g.beginPath();g.arc(0,r*.1,r*1.06,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=r*.12;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.fillStyle=DECKS[i].d;g.font="900 "+r*1.35+"px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.fillText(LET[i],0,r*.08);g.restore()}
function shade(top,bot,c='20,8,40'){if(top){const l=g.createLinearGradient(0,0,0,360);l.addColorStop(0,'rgba('+c+','+top+')');l.addColorStop(1,'rgba('+c+',0)');g.fillStyle=l;g.fillRect(-40,-40,1160,400)}if(bot){const l=g.createLinearGradient(0,980,0,1920);l.addColorStop(0,'rgba('+c+',0)');l.addColorStop(.45,'rgba('+c+','+bot+')');l.addColorStop(1,'rgba('+c+','+bot+')');g.fillStyle=l;g.fillRect(-40,980,1160,980)}}
const pop=(t,at,d=.26)=>({o:p(t,at,.05),k:mix(.4,1,back(p(t,at,d)))});
function row(q,i,t,s,wait){const[key,fy,lab,zm=1]=QS[q][i+1],D=DECKS[i],u=back(p(t,s+i*.07,.3));if(t<s+i*.07)return;const y=486+i*232,h=216,dir=i%2?1:-1;
  const beatN=Math.floor((t-OFF)/P),on=wait&&beatN%5===i?kick(t):0;g.save();g.translate(540+dir*(1-u)*1150,y+h/2);g.scale(1+on*.035,1+on*.035);g.rotate(on*.008*dir);g.translate(-500,-h/2);
  g.fillStyle=INK;g.beginPath();g.roundRect(0,12,1000,h,34);g.fill();g.save();g.beginPath();g.roundRect(0,0,1000,h,34);g.clip();const l=g.createLinearGradient(0,0,620,0);l.addColorStop(0,D.d);l.addColorStop(1,D.c);g.fillStyle=l;g.fillRect(0,0,1000,h);g.save();poly([[620,0],[1000,0],[1000,h],[560,h]]);g.clip();art(D.id+'-'+key,540,0,460,h,{zoom:zm*(1.03+.04*Math.sin(t*1.4+i)),fy});g.restore();g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.moveTo(622,-4);g.lineTo(560,h+4);g.stroke();g.restore();
  g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.roundRect(0,0,1000,h,34);g.stroke();badge(i,98,h/2,62,1+on*.15);const L=lab.split('|'),z=L.length>1?64:88;L.forEach((x,k)=>word(x,188,h/2+(L.length>1?(k-.5)*72:0),z,{align:'left',max:372}));g.restore()}
const NAMES=['a','b','c','d','e'];
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);let sh=0,flash=0;const S1=Q.q1-.1,OK=Q.okay-.1,RS=NAMES.map(n=>Q[n]-.08),FIN=Q.so-.1;
  for(const s of[Q.go,S1,Q.q2-.1,Q.q3-.1,OK,...RS,...NAMES.map(n=>Q[n+'2']),FIN])sh=Math.max(sh,hit(t,s,.25)*9);g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);
  if(t<S1){
    // the Queen of Wands from all five decks
    DECKS.forEach((D,i)=>{const x=i*216-32,L=i?0:200,R=i<4?0:200,b=Math.floor((t-OFF)/P)%5===i?kick(t):0,dy=(i%2?1:-1)*(1-out(p(t+.25,0,.45)))*500;g.save();g.translate(0,dy);poly([[x+70-L,-560],[x+286+R,-560],[x+176+R,2500],[x-40-L,2500]]);g.clip();art(D.id+'-wands-12',x-70,-20,420,1960,{zoom:1+t*.02+b*.03,fx:D.q[0],fy:D.q[1]+.16});g.restore();if(i){g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.moveTo(x+70,-560);g.lineTo(x-40,2500);g.stroke()}});
    shade(.75,.8);const g1=t>=Q.go-.03;
    if(t<Q.three-.04){word('WHICH DECK',540,1130,190,{k:1+kick(t)*.03,max:960});word('ARE YOU?',540,1340,240,{k:1+kick(t)*.03,fill:'#ffe14a',max:960,rot:-3})}
    else{const a=pop(t,Q.three-.02);word('3',540,1010,430,{...a,fill:'#ffe14a'});word('QUESTIONS',540,1300,170,{...a});if(g1)pill("LET'S GO!",540,1490,110,'#ff3d7f',{...pop(t,Q.go-.02),rot:-3})}
  }else if(t<OK){
    const q=t<Q.q2-.1?0:t<Q.q3-.1?1:2,s=[S1,Q.q2-.1,Q.q3-.1][q],end=[Q.q2-.1,Q.q3-.1,OK][q],v=Q['q'+(q+1)+'End'],c=[['#6a2be2','#7c3cf2'],['#e0357f','#ee4b91'],['#1579d8','#2a8cec']][q],wait=t>v;
    rays(c[0],c[1],t);pill('QUESTION '+(q+1),540,205,62,'#ffe14a',{...pop(t,s+.02),fill:INK});word(QS[q][0],540,325,120,{...pop(t,Q['q'+(q+1)+'t']-.12),max:960});
    // time left to answer
    const left=1-p(t,v,end-v-.1);g.save();g.fillStyle=INK;g.beginPath();g.roundRect(60,420,960,34,17);g.fill();g.fillStyle=left<.35?'#ff4b4b':'#ffe14a';if(left>.02){g.beginPath();g.roundRect(66,426,948*left,22,11);g.fill()}g.restore();
    for(let i=0;i<5;i++)row(q,i,t,s+.12,wait);
  }else if(t<RS[0]){
    rays('#6a2be2','#7c3cf2',t);const two=t>=Q.count-.03;word('OKAY!',540,430,240,{...pop(t,OK+.05),fill:'#ffe14a',rot:-3});
    [[250,880],[540,790],[830,880],[380,1180],[700,1180]].forEach(([x,y],i)=>{g.save();const u=back(p(t,OK+.1+i*.07,.3));g.fillStyle=DECKS[i].c;g.beginPath();g.arc(x,y,150*u,0,7);g.fill();badge(i,x,y-Math.abs(Math.sin(t*7+i*1.3))*26,112,u,Math.sin(t*5+i)*.1);g.restore()});
    if(two)word('COUNT YOUR LETTERS!',540,1480,130,{...pop(t,Q.count-.02),max:980});
  }else if(t<FIN){
    let i=0;RS.forEach((s,k)=>{if(t>=s)i=k});const D=DECKS[i],n=NAMES[i],s=RS[i],r=Q[n+'2']-.05,f=Q[n+'3']-.05,e=(RS[i+1]||FIN);
    if(t<r){rays(D.d,D.c,t*1.5,540,900);word('MOSTLY',540,470,200,{...pop(t,s+.02)});const u=back(p(t,s+.12,.3));g.save();g.translate(540,960);g.scale(u*(1+kick(t)*.03),u*(1+kick(t)*.03));g.rotate(Math.sin(t*9)*.05);word(LET[i]+"'s?",0,0,560,{fill:'#ffe14a',max:900});g.restore()}
    else{const two=t>=f,z=two?f:r,k=(1+.16*Math.exp(-(t-z)*11))+(t-z)*.03;
      if(two)art(D.id+'-wands-12',-20,-20,1120,1960,{zoom:1.22*k,fx:D.q[0],fy:D.q[1]+.12});else art(D.id+'-'+D.hero[0],-20,-20,1120,1960,{zoom:D.hero[3]*k,fx:D.hero[1],fy:D.hero[2]+.12});
      shade(.55,.86);const L=D.name,y0=L.length>1?1130:1200,a=pop(t,r+.04);
      badge(i,540,L.length>1?985:1030,72,a.k*a.o);L.forEach((x,j)=>word(x,540,y0+(L.length>1?j*150+15:0),L.length>1?(j?190:120):190,{...pop(t,r+.04+j*.1),fill:'#fff',rim:D.c,max:900}));
      const n3=D.traits.length,span=(e-f)*(n3>2?.62:.55);D.traits.forEach((x,j)=>pill(x,540,(L.length>1?1455:1365)+j*(n3>2?98:122),n3>2?56:68,[D.l,'#ffe14a','#ffe14a'][j===n3-1?1:0],{...pop(t,f+.03+j*span/(n3-1||1)),fill:INK,rot:j%2?1:-1}))}
    flash=hit(t,r,.2)*.55;confetti(t,r);
  }else{
    rays('#6a2be2','#7c3cf2',t);DECKS.forEach((D,i)=>{const[x,y]=[[205,690],[540,690],[875,690],[372,1190],[708,1190]][i],u=back(p(t,FIN+i*.07,.34)),b=t>=Q.comment-.05?hit(t,Q.comment+i*.09,.4):0,m=I['c/'+D.id],w=278*(1+b*.09)*(1+kick(t)*.012);if(t<FIN+i*.07)return;g.save();g.translate(x,mix(2300,y,u)+Math.sin(t*2.4+i)*5);g.rotate(([-3,0,3,-2,2][i]+Math.sin(t*1.9+i)*.8)*Math.PI/180);g.shadowColor='rgba(20,4,50,.6)';g.shadowBlur=34;g.shadowOffsetY=14;g.drawImage(m,-w/2,-w*.8,w,w*1.6);g.shadowColor='transparent';badge(i,-w*.42,-w*.7,48,1+b*.35);pill(D.short,0,w*.8+2,33,D.c,{max:240});g.restore()});
    if(t<Q.comment-.06){word('WHICH DECK',540,215,150,{...pop(t,FIN+.08)});word('ARE YOU?',540,360,160,{...pop(t,FIN+.2),fill:'#ffe14a',rot:-2})}
    else if(t<Q.meet-.05){word('COMMENT',540,215,150,{...pop(t,Q.comment-.03)});word('YOUR LETTER!',540,360,150,{...pop(t,Q.comment+.1),fill:'#ffe14a',rot:-2})}
    else{word('MEET ALL',540,215,150,{...pop(t,Q.meet-.03)});word('FIVE DECKS!',540,360,160,{...pop(t,Q.meet+.12),fill:'#ffe14a',rot:-2})}
    pill('celestialatlas.app',540,1545,86,'#ff3d7f',{...pop(t,Q.url-.05)});g.save();g.globalAlpha=p(t,Q.url+.2,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1672);g.restore();confetti(t,FIN+.1);
  }
  g.setTransform(1,0,0,1,0,0);g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(20,4,50,.9)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore();
  if(flash>.01){g.globalAlpha=flash;g.fillStyle='#fff';g.fillRect(0,0,1080,1920);g.globalAlpha=1}
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02);
fx.whoosh(Q.three - 0.2, 0.24);
fx.boom(Q.go, false);
for (const [q, end] of [
  ["q1", Q.q2],
  ["q2", Q.q3],
  ["q3", Q.okay],
]) {
  fx.whoosh(Q[q] - 0.25, 0.3, 0.7);
  for (let i = 0; i < 5; i++) fx.snap(Q[q] + 0.05 + i * 0.07, 0.5);
  // clock ticks while viewers answer
  for (let t = Q[`${q}End`] + 0.1; t < end - 0.25; t += beat.period / 2)
    fx.snap(t, 0.3);
}
fx.boom(Q.okay - 0.05);
for (const n of ["a", "b", "c", "d", "e"]) {
  fx.whoosh(Q[n] - 0.22, 0.24, 0.55);
  fx.boom(Q[`${n}2`] - 0.05);
  fx.snap(Q[`${n}3`], 0.6);
}
fx.whoosh(Q.so - 0.25, 0.3, 0.7);
fx.boom(Q.so - 0.05);
fx.snap(Q.comment, 0.6);
fx.boom(Q.url - 0.05);

await build({ dir: DIR, html, timing, fx, coverAt: 0.9, crf: 26 });
