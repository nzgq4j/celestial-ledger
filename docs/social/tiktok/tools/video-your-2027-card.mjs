// "Your 2027 Tarot Card" TikTok video: add the digits of your birth month and day, plus 2 for 2027,
// down to one digit. The answer is the app's 2027 Personal Year (celestial-atlas/src/engine/cycles.ts;
// the shortcut gives the same number for all 366 birthdays), shown as the Major Arcana card with that number.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-your-2027-card.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "your-2027-card");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
// card, title, words on screen, light and deep colour, vertical focus of the painting
const YEARS = [
  ["comic-1", "THE MAGICIAN", "MAKE IT|HAPPEN", "#ff4d4d", "#7a0b3a", 0.2],
  [
    "neon-2",
    "THE HIGH PRIESTESS",
    "TRUST|YOUR GUT",
    "#4d7dff",
    "#141a72",
    0.25,
  ],
  ["prov-3", "THE EMPRESS", "YOU'RE IN|FULL BLOOM", "#ff6fae", "#86135c", 0.2],
  ["cat-4", "THE EMPEROR", "BUILD YOUR|EMPIRE", "#ff8a2b", "#8a2207", 0.2],
  [
    "trad-5",
    "THE HIEROPHANT",
    "BIG LESSONS|BIG CHANGES",
    "#a868ff",
    "#3b1184",
    0.2,
  ],
  ["trad-6", "THE LOVERS", "LEAD|WITH LOVE", "#ff5c86", "#8c0f3f", 0.3],
  ["comic-7", "THE CHARIOT", "TAKE|THE WHEEL", "#1fbf8f", "#054a52", 0.2],
  ["cat-8", "STRENGTH", "NOTHING CAN|STOP YOU", "#ffb01f", "#8f3d05", 0.35],
  ["prov-9", "THE HERMIT", "FOLLOW YOUR|OWN LIGHT", "#3fa2ff", "#0d2a78", 0.25],
];

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">2027 <span style="font-weight:700">card</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},Y=${JSON.stringify(YEARS)},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
let g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const RN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#080a2b',GOLD='#ffd257',TAU=Math.PI*2;
function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?r*.28:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function art(key,x,y,w,h,{zoom=1,fx=.5,fy=.4}={}){const m=I['a/'+key],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h/2-fy*Hh,h-Hh,0),W,Hh)}
function card(key,x,y,w,{rot=0,sx=1,glow='rgba(0,0,0,.6)',blur=40}={}){const h=w*1.6;g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,1);g.shadowColor=glow;g.shadowBlur=blur;g.drawImage(I['c/'+key],-w/2,-h/2,w,h);g.restore()}
function word(s,x,y,size,{fill='#fff',o=1,k=1,max=980,rot=0,rim=0}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(rim){g.strokeStyle=rim;g.lineWidth=size*.32;g.strokeText(s,0,0)}g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.17;g.strokeText(s,0,size*.055);g.fillText(s,0,size*.055);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=880}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.2,h=size*1.6;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2,-h/2+8,W,h,h/2);g.fill();g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h/2);g.fill();g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
const pop=(t,at,d=.24)=>({o:p(t,at,.05),k:mix(.4,1,back(p(t,at,d)))});
// midnight sky with fireworks on the beat
const FW=['#ffd257','#ff5fa8','#6fd6ff','#b98bff','#fff3c4'];
function fireworks(t,n=5,top=260,span=900){for(let j=0;j<n;j++){const per=P*4,u=(t+per*j/n)%per/per,id=Math.floor((t+per*j/n)/per)*7+j,x=110+RN(id)*860,y=top+RN(id+40)*span,c=FW[(id%5+5)%5],R=150+RN(id+80)*190;g.save();g.lineCap='round';g.strokeStyle=c;for(let i=0;i<26;i++){const a=i/26*TAU+RN(id)*3,r=R*out(u)*(i%2?1:.68),r0=r*Math.max(0,mix(.1,.92,u)),d=u*u*70;g.globalAlpha=(1-u)*.9;g.lineWidth=6*(1-u)+1.5;g.beginPath();g.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0+d*.8);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r+d);g.stroke()}g.restore()}}
function night(t,n=5){const l=g.createLinearGradient(0,0,0,1920);l.addColorStop(0,'#05072a');l.addColorStop(.55,'#1b1466');l.addColorStop(1,'#5a1a78');g.fillStyle=l;g.fillRect(-60,-60,1200,2040);for(let i=0;i<80;i++){g.globalAlpha=.25+.6*Math.abs(Math.sin(t*2.4+i));star(RN(i)*1080,RN(i+200)*1900,3+RN(i+400)*7,'#fff')}g.globalAlpha=1;fireworks(t,n)}
function confetti(t,at,o=1){const u=t-at;if(u<0)return;g.save();for(let i=0;i<70;i++){const y=-80+u*(330+RN(i)*420)+RN(i+30)*1900-(u<9?1900*Math.exp(-u*2.5):0);const yy=((y%2060)+2060)%2060-70;g.save();g.translate(RN(i+60)*1080+Math.sin(u*3+i)*34,yy);g.rotate(u*(2+RN(i)*5)+i);g.globalAlpha=o;g.fillStyle=FW[i%5];g.fillRect(-9,-15*Math.abs(Math.cos(u*6+i))-3,18,30*Math.abs(Math.cos(u*6+i))+6);g.restore()}g.restore()}
function rays(c,d,t){const l=g.createRadialGradient(540,830,60,540,830,1250);l.addColorStop(0,c);l.addColorStop(1,d);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.translate(540,830);g.rotate(t*.3);g.fillStyle='rgba(255,255,255,.1)';for(let i=0;i<14;i++){const a=i/14*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*1700,Math.sin(a)*1700);g.lineTo(Math.cos(a+.22)*1700,Math.sin(a+.22)*1700);g.closePath();g.fill()}g.restore()}
// a calendar-style tile: coloured header, big number
function tile(head,num,x,y,w,c,{o=1,k=1,rot=0,size=.62,fill=INK}={}){if(o<=0||k<=0)return;const h=w*1.12,H=w*.27;g.save();g.globalAlpha*=o;g.translate(x,y);g.rotate(rot);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#fffaf0';g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*.12);g.fill();g.shadowColor='transparent';g.fillStyle=c;g.beginPath();g.roundRect(-w/2,-h/2,w,H,[w*.12,w*.12,0,0]);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let s=w*.17;g.font="900 "+s+"px 'Work Sans'";const m=g.measureText(head).width;if(m>w*.86){s*=w*.86/m;g.font="900 "+s+"px 'Work Sans'"}g.fillText(head,0,-h/2+H/2+s*.05);g.fillStyle=fill;g.font="900 "+w*size+"px 'Work Sans'";g.fillText(num,0,H/2+w*size*.05);g.restore()}
const badge=(n,x,y,r,c)=>{g.save();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=r*.13;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.font="900 "+r*1.3+"px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,y+r*.08);g.restore()};
// a giant numeral with the painting showing through it
const NUM={};function numeral(i){if(NUM[i])return NUM[i];const c=document.createElement('canvas');c.width=1080;c.height=1300;const G=c.getContext('2d'),keep=g;G.font="900 1450px 'Work Sans'";G.textAlign='center';G.textBaseline='alphabetic';const m=G.measureText(i+1),by=650+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;G.fillText(i+1,540,by);G.globalCompositeOperation='source-in';g=G;art(Y[i][0],0,0,1080,1300,{fy:Y[i][5]+.05});g=keep;const o=document.createElement('canvas');o.width=1080;o.height=1300;const K=o.getContext('2d');K.font=G.font;K.textAlign='center';K.lineJoin='round';K.strokeStyle=K.fillStyle=INK;K.lineWidth=70;K.strokeText(i+1,540,by+14);K.strokeStyle='#fff';K.lineWidth=38;K.strokeText(i+1,540,by);K.drawImage(c,0,0);return NUM[i]=o}
// the row of numbers, the current one lit
function row(n){Y.forEach((y,i)=>{const x=540+(i-4)*102,h=i===n;g.save();g.fillStyle=h?GOLD:'rgba(8,10,43,.62)';g.beginPath();g.arc(x,190,h?46:36,0,TAU);g.fill();g.fillStyle=h?INK:i<n?GOLD:'#fff';g.font="900 "+(h?62:44)+"px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,x,193);g.restore()})}
function fan(t,y,w,R,at=-9){Y.forEach((s,i)=>{const u=back(p(t,at+i*.03,.35)),a=(i-4)*.2*u;card(s[0],540+Math.sin(a)*R,y+R-Math.cos(a)*R+(1-u)*900,w,{rot:a+Math.sin(t*2+i)*.012,blur:26})})}
const veil=(y0,o=.92)=>{const l=g.createLinearGradient(0,y0,0,y0+420);l.addColorStop(0,'rgba(8,10,43,0)');l.addColorStop(1,'rgba(8,10,43,'+o+')');g.fillStyle=l;g.fillRect(-60,y0,1200,1980-y0)};
const ST=Y.map((_,i)=>Q['n'+(i+1)]-.06),FIN=Q.so-.08,CD=[3,2,1].map((n,i)=>Q.n1-P*(3-i));
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);let sh=0,n=-1;ST.forEach((s,i)=>{if(t>=s)n=i});
  for(const s of[...ST,...Y.map((_,i)=>Q['c'+(i+1)]),Q.is4,Q.comment])sh=Math.max(sh,hit(t,s,.22)*10);if(t>=0)g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);
  const b=1+kick(t)*.025;
  if(t<0){night(.62);fan(9,560,330,980);veil(860,.8);word('2027',540,1010,430,{fill:GOLD,max:1000});word("WHAT'S YOUR",540,1330,150);word('TAROT CARD?',540,1500,160,{max:980})}
  else if(t<Q.add-.06){
    night(t);fan(t,520,300,980,-.12);veil(840,.8);
    if(t<Q.find-.05){word('2027',540,990,430*b,{k:mix(.8,1,back(p(t+.1,0,.25))),fill:GOLD,max:1000});word('HAS A TAROT CARD',540,1300,150,{max:960});word('JUST FOR YOU!',540,1465,150,{...pop(t,Q.you-.62),max:960})}
    else{const f=p(t,Q.find-.05,.35);card('back',540,640,mix(300,560,back(f)),{rot:Math.sin(t*4)*.03,glow:GOLD,blur:80});word('?',540,650,460*b,{fill:GOLD});word("LET'S FIND",540,1290,180,{...pop(t,Q.find-.03)});word('YOURS!',540,1480,210,{...pop(t,Q.find+.3),fill:GOLD})}
  }else if(t<Q.born-.08){
    night(t,4);word('ADD THE DIGITS OF',540,330,110,{...pop(t,Q.add-.05),max:940});word('YOUR BIRTHDAY',540,470,140,{...pop(t,Q.add+.1),fill:GOLD,max:960});
    const s=t>Q.two-.05?p(t,Q.two-.05,.25):0,w=mix(400,290,out(s));tile('MONTH','?',mix(310,200,out(s)),820,w,'#ff4f8b',{...pop(t,Q.add+.75),rot:-.04});word('+',mix(540,370,out(s)),835,150,{...pop(t,Q.and-.05)});tile('DAY','?',mix(770,540,out(s)),820,w,'#3f8cff',{...pop(t,Q.day-.1),rot:.04});
    if(s>0){word('+',710,835,150,pop(t,Q.two+.1));tile('2027','2',880,820,290,'#e59a00',{...pop(t,Q.plus2-.05),rot:-.04});pill('2 + 0 + 2 + 7 = 11',540,1200,80,'#e59a00',{...pop(t,Q.y27-.1)});pill('1 + 1 = 2',540,1370,80,'#e59a00',{...pop(t,Q.y27+.3)})}
  }else if(t<Q.now-.06){
    night(t,4);const four=t>=Q.four-.05,c4=t>=Q.is4-.12;pill('BORN JUNE 14?',540,270,92,'#ff4f8b',pop(t,Q.born-.05));
    if(!c4){const X=[150,410,670,930];[['MONTH',6,'#ff4f8b','p1'],['DAY',1,'#3f8cff','p2'],['DAY',4,'#3f8cff','p3'],['2027',2,'#e59a00','p4']].forEach(([h,v,c,q],i)=>{const o=pop(t,Q[q]-.05);tile(h,v,X[i],620,216,c,{...o,rot:(i%2?1:-1)*.03});if(i)word('+',X[i]-130,632,110,pop(t,Q[q]-.12))});
      if(t<Q.thirteen-.05){const m=out(p(t,Q.sum-.12,.22));tile('JUNE','14',540,mix(860,1130,m),mix(560,430,m),'#ff4f8b',{...pop(t,Q.born+.08)})}
      if(t>=Q.thirteen-.05)word('= 13',540,1010,four?250:360*b,pop(t,Q.thirteen-.03));if(four){word('1 + 3',540,1330,300,{...pop(t,Q.four-.03),fill:GOLD})}}
    else{confetti(t,Q.is4-.12);const k=back(p(t,Q.is4-.12,.28));card('cat-4',540,850,550*k,{rot:(1-k)*.4,glow:GOLD,blur:80});badge(4,270,480,105*k,'#ff8a2b');word('1 + 3 = 4',540,1420,190,{fill:GOLD});word('THE EMPEROR',540,1570,120)}
  }else if(n<0){
    night(t,4);word('NOW DO YOURS!',540,330,150,{...pop(t,Q.now-.05),fill:GOLD,max:980,rot:-2});
    [['MONTH','?','#ff4f8b',200],['DAY','?','#3f8cff',540],['2027','2','#e59a00',880]].forEach(([h,v,c,x],i)=>{tile(h,v,x,660,280,c,{...pop(t,Q.now+.05+i*.1),rot:(i%2?1:-1)*.03});if(i)word('+',x-170,675,140,pop(t,Q.now+.1+i*.1))});
    word('KEEP ADDING UNTIL',540,935,88,pop(t,Q.ready-.05));word('YOU GET ONE DIGIT',540,1040,88,pop(t,Q.ready+.05));
    let c=-1;CD.forEach((s,i)=>{if(t>=s-.03)c=i});
    if(c<0)word('READY?',540,1370,230*b,{...pop(t,Q.ready),fill:GOLD});else{const u=p(t,CD[c],P);g.save();g.translate(540,1375);g.lineWidth=30;g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(0,0,205,0,TAU);g.stroke();g.strokeStyle=GOLD;g.lineCap='round';g.beginPath();g.arc(0,0,205,-Math.PI/2,-Math.PI/2+(1-u)*TAU);g.stroke();g.restore();word(3-c,540,1375,300,{...pop(t,CD[c]-.03,.18)})}
  }else if(t<FIN){
    const[key,title,line,c,d,fy]=Y[n],s=ST[n],q=Q['c'+(n+1)]-.07,f=Q['f'+(n+1)]-.07,l=line.split('|');
    if(t<f){rays(c,d,t);confetti(t,s-.6,.9);
      if(t<q){const k=mix(.35,1,back(p(t,s,.22)));g.save();g.translate(540,900);g.scale(k*b,k*b);g.rotate((1-k)*-.3);g.drawImage(numeral(n),-540,-650);g.restore()}
      else{const u=p(t,q,.3),a=(1-out(u))*Math.PI,fl=Math.cos(a);card(fl<0?'back':key,540,800,650*mix(.6,1,back(p(t,q,.32))),{sx:Math.max(.03,Math.abs(fl)),rot:(1-u)*-.2+Math.sin(t*3)*.012,glow:'rgba(8,10,43,.7)',blur:60});badge(n+1,215,335,mix(40,108,back(u)),d);word(title,540,1470,170,{...pop(t,q+.06),fill:GOLD,max:980})}
    }else{art(key,-20,-20,1120,1960,{zoom:1.02+(t-f)*.05+hit(t,f,.25)*.1,fy});let v=g.createLinearGradient(0,0,0,340);v.addColorStop(0,'rgba(8,10,43,.5)');v.addColorStop(1,'rgba(8,10,43,0)');g.fillStyle=v;g.fillRect(-60,-60,1200,400);veil(960,.93);pill((n+1)+' = '+title,540,1235,66,d,{max:860});l.forEach((x,k)=>word(x,540,1390+k*158,165,{...pop(t,f+.04+k*.2),fill:k?GOLD:'#fff',max:960}))}
    row(n);
  }else{
    night(t,4);confetti(t,FIN,.8);const lit=Math.floor((t-OFF+.02)/P)%9;Y.forEach((s,i)=>{const u=back(p(t,FIN+i*.035,.3));if(t<FIN+i*.035)return;const x=540+(i%3-1)*262,y=mix(1900,642+Math.floor(i/3)*372,u);card(s[0],x,y,218*(t>Q.comment&&i===lit?1.06:1),{blur:26,glow:t>Q.comment&&i===lit?GOLD:'rgba(0,0,0,.6)'});badge(i+1,x-96,y-150,44,s[4])});
    if(t<Q.comment-.05){word("WHAT'S YOUR",540,225,140,pop(t,FIN+.04));word('NUMBER?',540,370,160,{...pop(t,FIN+.24),fill:GOLD})}
    else if(t<Q.free-.05){word('COMMENT IT!',540,300,190,{...pop(t,Q.comment-.03),fill:GOLD,max:980})}
    else{word('FIND YOUR',540,225,140,pop(t,Q.free-.03));word('PERSONAL YEAR',540,370,140,{...pop(t,Q.py-.1),fill:GOLD,max:980})}
    pill('FREE at celestialatlas.app',540,1640,72,'#e0247f',{...pop(t,Q.url-.05),max:900})
  }
  g.setTransform(1,0,0,1,0,0);g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(8,10,43,.95)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02);
fx.whoosh(Q.find - 0.2, 0.4);
for (const m of ["day", "plus2", "p1", "p2", "p3", "p4"])
  fx.snap(Q[m] - 0.05, 0.6);
fx.boom(Q.thirteen, false);
fx.whoosh(Q.is4 - 0.35, 0.3, 0.6);
fx.boom(Q.is4 - 0.08);
fx.whoosh(Q.now - 0.2, 0.3);
// the silent countdown ticks into the drop
for (let i = 1; i <= 3; i++) fx.boom(Q.n1 - beat.period * i, false);
fx.whoosh(Q.n1 - 0.45, 0.45, 0.8);
for (let i = 1; i <= YEARS.length; i++) {
  fx.boom(Q[`n${i}`] - 0.04, i === 1);
  fx.whoosh(Q[`c${i}`] - 0.14, 0.2, 0.6);
  fx.boom(Q[`c${i}`] + 0.06);
  fx.snap(Q[`f${i}`] - 0.05, 0.6);
}
fx.whoosh(Q.so - 0.2, 0.4, 0.7);
fx.boom(Q.comment, false);
fx.boom(Q.url - 0.05);

await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 26 });
