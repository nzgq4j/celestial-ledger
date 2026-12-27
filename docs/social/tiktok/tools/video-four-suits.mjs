// "Four Suits, Four Energies" TikTok video: a tiny sitcom. Four queens share an apartment, an ex
// texts "hey", and each suit reacts in its own way.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-four-suits.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "four-suits");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Four <span style="font-weight:700">Suits</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},Q=${JSON.stringify(Q)};
const P=${beat.period},O=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-O+.02)%P+P)%P)*8);
const hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const H=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const INK='#17130f',YE='#ffd21f',PAPER='#fffaf0';
const SUITS=['wands','cups','swords','pentacles'],NAME={wands:'WANDS',cups:'CUPS',swords:'SWORDS',pentacles:'PENTACLES'},EL={wands:'FIRE!',cups:'WATER!',swords:'AIR!',pentacles:'EARTH!'};
const COL={wands:['#ff7a1c','#a5140a'],cups:['#22b3d6','#0a3a70'],swords:['#a487ea','#33206f'],pentacles:['#4ba656','#0f3a20']};
// where each queen's face is: in the group painting, in her own scene, and in the finale
const FACE={wands:[.275,.262],cups:[.425,.35],swords:[.6,.318],pentacles:[.865,.335]};
const OWN={wands:[.57,.375],cups:[.505,.28],swords:[.37,.315],pentacles:[.58,.255]};
// A painting with point (x,y) centred at height cy, never showing past its edges.
function shot(n,x,y,z,{cy=900,dx=0,dy=0,rot=0}={}){const m=I['a/'+n],s=1080/m.naturalWidth*z,W=m.naturalWidth*s,Hh=m.naturalHeight*s;const X=cl(540-x*W,1080-W,0),Y=cl(cy-y*Hh,1920-Hh,0);g.save();g.translate(540+dx,960+dy);g.rotate(rot);const q=1.02;g.scale(q,q);g.drawImage(m,X-540,Y-960,W,Hh);g.restore()}
function shade(top,bot){let l=g.createLinearGradient(0,0,0,560);l.addColorStop(0,'rgba(15,8,20,'+top+')');l.addColorStop(1,'rgba(15,8,20,0)');g.fillStyle=l;g.fillRect(-60,-60,1200,620);l=g.createLinearGradient(0,1060,0,1980);l.addColorStop(0,'rgba(15,8,20,0)');l.addColorStop(.55,'rgba(15,8,20,'+bot+')');l.addColorStop(1,'rgba(15,8,20,'+bot+')');g.fillStyle=l;g.fillRect(-60,1060,1200,920)}
function bg(c,t){const l=g.createRadialGradient(540,860,60,540,860,1250);l.addColorStop(0,c[0]);l.addColorStop(1,c[1]);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.translate(540,860);g.rotate(t*.12);g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-150,-1500);g.lineTo(150,-1500);g.fill()}g.restore()}
function card(n,x,y,w,{rot=0,sx=1,a=1,sh=36}={}){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(sx,1);if(sh){g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=sh;g.shadowOffsetY=sh*.4}g.drawImage(I['c/'+n],-w/2,-w*.8,w,w*1.6);g.restore()}
function word(s,x,y,size,{col='#fff',o=1,k=1,max=960,rot=0,line=INK,lw=.2}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max){size*=max/w;g.font="900 "+size+"px 'Work Sans'"}g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=line;g.lineWidth=size*lw;if(lw){g.strokeText(s,0,size*.05);g.strokeText(s,0,0)}g.fillStyle=col;g.fillText(s,0,0);g.restore()}
function txt(s,x,y,size,col,{w=900,al='left',max=0}={}){g.save();g.font=w+' '+size+"px 'Work Sans'";const m=g.measureText(s).width;if(max&&m>max){size*=max/m;g.font=w+' '+size+"px 'Work Sans'"}g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y);g.restore()}
function pill(s,x,y,size,fill,col,{o=1,k=1,rot=0,max=900}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max;g.font="900 "+size+"px 'Work Sans'"}const W=w+size*1.1,h=size*1.65;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle=fill;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h*.32);g.fill();g.shadowColor='transparent';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.06);g.restore()}
// a sheet that pops in; draw() works from its centre
function sheet(x,y,w,h,r,fill,k,rot,draw){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=60;g.shadowOffsetY=24;g.fillStyle=fill;g.beginPath();g.roundRect(-w/2,-h/2,w,h,r);g.fill();g.shadowColor='transparent';draw(w,h);g.restore()}
const pop=(t,at,d=.2,m=1.08)=>({o:p(t,at,.05),k:mix(m,1,out(p(t,at,d)))});
// embers, drops, paper or leaves drifting over a scene
function bits(s,t,n=26){for(let i=0;i<n;i++){const v=.12+H(i+40)*.2,down=s==='cups'||s==='pentacles',u=((H(i)+t*v)%1),x=H(i+80)*1160-40+Math.sin(t*1.7+i*2)*36,y=down?u*2100-90:2010-u*2100,z=8+H(i+7)*18;g.save();g.translate(x,y);g.globalAlpha=.85*Math.min(1,u*6,(1-u)*6);
  if(s==='wands'){g.fillStyle=i%3?'#ffb53d':'#fff0b0';g.shadowColor='#ff7a1c';g.shadowBlur=22;g.beginPath();g.arc(0,0,z*.42,0,7);g.fill()}
  else if(s==='cups'){g.fillStyle='rgba(170,232,255,.85)';g.beginPath();g.moveTo(0,-z*1.3);g.quadraticCurveTo(z,z*.2,0,z*.8);g.quadraticCurveTo(-z,z*.2,0,-z*1.3);g.fill()}
  else if(s==='swords'){g.rotate(t*1.6+i);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-z,-z*.7*Math.cos(t*2+i),z*2,z*1.4*Math.cos(t*2+i))}
  else{g.rotate(t*1.3+i);g.fillStyle=i%3?'#8fd06a':'#ffd95a';g.beginPath();g.ellipse(0,0,z*1.1,z*.5,0,0,7);g.fill()}g.restore()}}
function speed(t,a){g.save();g.globalAlpha=a;g.strokeStyle='#ffe9b8';g.lineCap='round';for(let i=0;i<22;i++){const an=H(i)*Math.PI*2,r=560+((H(i+20)+t*2.6)%1)*760;g.lineWidth=4+H(i+3)*6;g.beginPath();g.moveTo(560+Math.cos(an)*r,720+Math.sin(an)*r);g.lineTo(560+Math.cos(an)*(r+190),720+Math.sin(an)*(r+190));g.stroke()}g.restore()}
function phone(t,at){const u=back(p(t,at,.3)),b=(hit(t,at+.35,.5)+hit(t,at+1.05,.5))*16;sheet(540+Math.sin(t*110)*b,1000,760,880,96,INK,u,-3+Math.sin(t*90)*b*.1,(w,h)=>{g.save();g.beginPath();g.roundRect(-w/2+24,-h/2+24,w-48,h-48,74);g.clip();const l=g.createLinearGradient(0,-h/2,0,h/2);l.addColorStop(0,'#3b2a6b');l.addColorStop(1,'#d0547f');g.fillStyle=l;g.fillRect(-w/2,-h/2,w,h);txt('11:58',0,-250,190,'#fff',{al:'center'});
  const k=back(p(t,at+.3,.25));g.save();g.translate(0,95);g.scale(k,k);g.fillStyle='rgba(255,255,255,.96)';g.beginPath();g.roundRect(-318,-170,636,340,56);g.fill();g.fillStyle='#e23a5f';g.beginPath();g.arc(-232,-88,46,0,7);g.fill();txt('?',-232,-84,58,'#fff',{al:'center'});txt('YOUR EX',-164,-88,52,'#5b5262');txt('now',282,-88,38,'#948b9c',{w:700,al:'right'});txt('hey',-278,60,158,INK);g.restore();g.restore()})}
function chart(t,at){sheet(540,800,880,900,36,PAPER,back(p(t,at,.28)),-2.5,(w,h)=>{g.fillStyle='#c3242e';g.beginPath();g.arc(0,-h/2+36,22,0,7);g.fill();txt('WHAT “hey” MEANS',0,-335,82,INK,{al:'center',max:790});[['BORED',.93,'#e4572e'],['LONELY',.66,'#2e86c9'],['HUNGRY',.8,'#f0a818'],['WRONG NUMBER',.42,'#7d5fd0']].forEach(([s,v,c],i)=>{const y=-215+i*164;txt(s,-385,y,50,INK);g.fillStyle='#e9dfcd';g.beginPath();g.roundRect(-385,y+34,770,66,16);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(-385,y+34,Math.max(32,770*v*out(p(t,at+.12+i*.09,.4))),66,16);g.fill()})})}
function request(t,at){sheet(540,1010,820,600,64,'#fff',back(p(t,at,.28)),2,(w,h)=>{g.fillStyle='#1f9d4d';g.beginPath();g.arc(0,-175,72,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=20;g.lineCap=g.lineJoin='round';const u=p(t,at+.15,.2);g.beginPath();g.moveTo(-32,-173);g.lineTo(-8,-148);if(u>0)g.lineTo(-8+44*u,-148-54*u);g.stroke();txt('$40.00',0,-5,190,INK,{al:'center'});txt('REQUEST SENT',0,125,66,'#1f9d4d',{al:'center'});txt('For: snacks, and my time',0,215,46,'#6b6472',{w:700,al:'center',max:720})})}
function slip(s,y,at,t,rot){if(t<at)return;const k=mix(1.5,1,out(p(t,at,.16)));sheet(540,y,880,170,14,PAPER,k,rot,(w)=>{txt(s,0,6,104,INK,{al:'center',max:800});g.fillStyle='#c3242e';g.beginPath();g.arc(-w/2+38,-46,15,0,7);g.arc(w/2-38,-46,15,0,7);g.fill()})}
// the queen's name over her close-up
function who(s,t,at){const f=FACE[s];shot('group',f[0],f[1],mix(2.05,2.35,out(p(t,at-.05,1.1)))*(1+.12*(1-out(p(t,at-.05,.22)))),{cy:760});shade(.3,.75);word('QUEEN OF',540,1330,130,pop(t,at));word(NAME[s]+'?',540,1490,220,{...pop(t,at+.3),col:COL[s][0]==='#a487ea'?'#cdb9ff':s==='wands'?'#ff9a3c':s==='cups'?'#5fd6f5':'#8ee07f'})}
const DECKS=['techno','comic','traditional','provencal','cat'];
function means(s,t,at,words){bg(COL[s],t);bits(s,t,30);DECKS.map((d,i)=>[d,i]).sort((a,b)=>Math.abs(b[1]-2)-Math.abs(a[1]-2)).forEach(([d,i])=>{const k=i-2,u=out(p(t,at-.05+Math.abs(k)*.06,.32));card(d+'-'+s+'-12',540+k*172*u,890+k*k*22*u+Math.sin(t*2.4+i)*6,(k?380:460)*(1+(k?0:kick(t)*.02)),{rot:k*8*u})});
  word(NAME[s]+' ARE',540,235,120,pop(t,at));word(EL[s],540,385,210,{...pop(t,at+.45),col:YE});let c=null;for(const w of words)if(t>=w[0]-.03)c=w;if(c)word(c[1],540,1455,230,{...pop(t,c[0],.18),max:980})}
function brand(){g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore()}
function tile(s,i,t,on){const x=i%2*540,y=i<2?0:960,o=OWN[s],m=I['a/'+s],W=mix(960,1010,.5+.5*Math.sin(t*1.5+i))*(on?1.08:1),Hh=W*m.naturalHeight/m.naturalWidth;g.save();g.beginPath();g.rect(x,y,540,960);g.clip();g.drawImage(m,x+cl(270-o[0]*W,540-W,0),y+cl(470-o[1]*Hh,960-Hh,0),W,Hh);if(!on){g.fillStyle='rgba(15,8,20,.45)';g.fillRect(x,y,540,960)}g.restore()}
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);
  if(t<0){shot('finale',.5,.5,1);shade(.55,.75);word('WHO HAS',540,1330,170,{});word('YOUR PHONE?',540,1500,170,{col:YE,max:980});word('FOUR SUITS. FOUR ENERGIES.',540,1650,72,{max:960});brand();return}
  const sh=[[Q.four,.2,12],[Q.rooms,.25,14],[Q.but,.3,16]].reduce((a,[s,d,v])=>a+hit(t,s,d)*v,0);g.translate(Math.sin(t*93)*sh,Math.cos(t*79)*sh);
  if(t<Q.rooms-.04){
    // four strips slam in, one queen each
    SUITS.forEach((s,i)=>{const u=out(p(t,i*.09-.05,.22)),m=I['a/group'],f=FACE[s],W=2050,Hh=W*m.naturalHeight/m.naturalWidth;g.save();g.beginPath();g.rect(i*270+4,0,262,1920);g.clip();g.translate(0,(1-u)*(i%2?1920:-1920));bg(COL[s],t);g.drawImage(m,i*270+135-f[0]*W,760-f[1]*Hh,W,Hh);const l=g.createLinearGradient(0,1000,0,1500);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,COL[s][1]);g.fillStyle=l;g.fillRect(i*270,1000,270,920);g.restore()});
    word('FOUR',540,1310,230,pop(t,Q.four-.2));word('SUITS!',540,1510,230,{...pop(t,Q.four+.28),col:YE});
  }else if(t<Q.ex-.25){
    const z=mix(1.18,1,out(p(t,Q.rooms-.04,.3)))*mix(1,1.5,io(p(t,Q.text-.1,1)));shot('group',.52,.5,z,{cy:960});shade(.35,.6);
    if(t<Q.text-.04){word('FOUR',540,1370,190,pop(t,Q.rooms));word('ROOMMATES!',540,1545,190,{...pop(t,Q.rooms+.2),col:YE,max:980})}else word('ONE TEXT…',540,1440,200,pop(t,Q.text));
  }else if(t<Q.qw-.05){
    shot('group',.52,.71,1.9+p(t,Q.ex,3)*.2,{cy:960});g.fillStyle='rgba(15,8,20,.5)';g.fillRect(-60,-60,1200,2040);phone(t,Q.ex-.2);word('FROM YOUR EX!',540,350,170,{...pop(t,Q.ex),col:YE,max:980});
  }else if(t<Q.w-.05)who('wands',t,Q.qw);
  else if(t<Q.wf-.05){
    const u=p(t,Q.w-.05,2.6),j=9;shot('wands',.57,.42,mix(1.5,1.12,out(p(t,Q.w-.05,.5)))+u*.05,{cy:820,dx:Math.sin(t*61)*j,dy:Math.cos(t*73)*j,rot:Math.sin(t*5)*.012});speed(t,.55);bits('wands',t*3,30);shade(.2,.65);
    if(t<Q.car-.04)word('SHOES ON!',540,1420,220,{...pop(t,Q.w),rot:-3});else{word("I'M ALREADY",540,1370,170,{...pop(t,Q.car),rot:-3});word('IN THE CAR!',540,1540,190,{...pop(t,Q.car+.45),rot:-3,col:YE,max:980})}
  }else if(t<Q.qc-.05)means('wands',t,Q.wf,[[Q.drive,'DRIVE!'],[Q.passion,'PASSION!'],[Q.zero,'ZERO PATIENCE!']]);
  else if(t<Q.c-.05)who('cups',t,Q.qc);
  else if(t<Q.cf-.05){
    const u=p(t,Q.c-.05,6),z=t<Q.poem-.05?mix(1.55,1.7,p(t,Q.c,2.8)):mix(1,1.09,p(t,Q.poem,2.4));shot('cups',.505,.3,z,{cy:700,dy:Math.sin(t*2.2)*10,rot:Math.sin(t*1.6)*.012});bits('cups',t*3.2,44);shade(.2,.6);
    if(t<Q.poem-.05){word('THEY SAID…',540,1340,150,pop(t,Q.c));word('“hey”',540,1500,260,{...pop(t,Q.hey,.25,1.8),col:'#ffb3cf'})}
    else{word('THAT IS BASICALLY',540,1365,140,{...pop(t,Q.poem),max:960});word('A LOVE POEM!',540,1530,190,{...pop(t,Q.poem+.85),col:'#ffb3cf',max:980})}
  }else if(t<Q.qs-.05)means('cups',t,Q.cf,[[Q.feel,'ALL FEELING'],[Q.feel+.9,'ALL THE TIME!']]);
  else if(t<Q.s-.05)who('swords',t,Q.qs);
  else if(t<Q.sf-.05){
    const c=t>=Q.s2-.2,z=t<Q.punct?1.02:t<Q.time?1.3:1.75;shot('swords',t<Q.punct?.5:t<Q.time?.45:.38,.315,z*(1+.05*(1-out(p(t,t<Q.punct?Q.s:t<Q.time?Q.punct:Q.time,.25))))+p(t,Q.s,5)*.04,{cy:680});shade(.3,.6);if(!c)bits('swords',t*.7,10);
    if(!c){slip('LOWERCASE “h”',1190,Q.s,t,-2);slip('NO PUNCTUATION',1385,Q.punct,t,1.5);slip('11:58 P.M.',1580,Q.time,t,-1.5)}
    else{g.fillStyle='rgba(15,8,20,.45)';g.fillRect(-60,-60,1200,2040);chart(t,Q.s2-.2);word('I MADE A CHART.',540,1440,170,{...pop(t,Q.s2),max:980,col:'#d9c8ff'})}
  }else if(t<Q.qp-.05)means('swords',t,Q.sf,[[Q.thoughts,'THOUGHTS!'],[Q.truth,'TRUTH!'],[Q.over,'OVERTHINKING!']]);
  else if(t<Q.p-.05)who('pentacles',t,Q.qp);
  else if(t<Q.pf-.05){
    const c=t>=Q.p2-.06;shot('pentacles',.58,.27,t<Q.owe-.05?1.75:mix(1.02,1.12,p(t,Q.owe,3)),{cy:700,dy:t<Q.owe?Math.sin(t*16)*5:0});bits('pentacles',t,14);shade(.25,.65);
    if(t<Q.owe-.05)word('MMM.',540,1430,260,pop(t,Q.p+.05));else if(!c){word('DO THEY STILL',540,1370,150,{...pop(t,Q.owe),max:980});word('OWE US $40?',540,1530,180,{...pop(t,Q.owe+.6),col:YE,max:980})}
    else request(t,Q.p2-.06);
  }else if(t<Q.all-.05)means('pentacles',t,Q.pf,[[Q.money,'MONEY!'],[Q.home,'HOME!'],[Q.snacks,'GOOD SNACKS!']]);
  else if(t<Q.who-.05){
    const b=t>=Q.but-.05;shot('finale',b?.51:.5,b?.44:.48,b?mix(1.35,1.6,out(p(t,Q.but-.05,1.8))):mix(1.15,1,out(p(t,Q.all-.05,1.6))),{cy:830,rot:Math.sin(t*1.8)*.012});shade(.4,.75);
    if(!b){word('ALL FOUR',540,1400,190,pop(t,Q.all));word('LIVE IN YOU!',540,1570,180,{...pop(t,Q.all+.55),col:YE,max:980})}else{word('BUT ONLY ONE',540,1400,160,{...pop(t,Q.but),max:980});word('HAS YOUR PHONE!',540,1560,170,{...pop(t,Q.but+.75),col:YE,max:980})}
  }else if(t<Q.pull-.05){
    const n=Math.floor((t-O+.02)/P)%4,all=t>=Q.tell-.05;SUITS.forEach((s,i)=>tile(s,i,t,all||i===n));g.fillStyle='#fff';g.fillRect(535,0,10,1920);g.fillRect(0,955,1080,10);SUITS.forEach((s,i)=>pill(NAME[s],270+i%2*540,i<2?790:1130,58,COL[s][1],'#fff',{k:all?1+kick(t)*.04:i===n?1.12:1}));
    g.fillStyle=INK;g.fillRect(-60,865,1200,190);if(!all)word('SO, WHO IS IT?',540,960,150,{...pop(t,Q.who),col:YE,max:980});else word('TELL ME IN THE COMMENTS!',540,960,150,{...pop(t,Q.tell),col:YE,max:980});
  }else{
    bg(['#8a3fa0','#2a0f3f'],t);const s0=Q.suit-.05,n=Math.max(0,Math.floor((t-s0)/P)),u=t<s0?0:1,f=((t-s0)%P)/P,w=t<s0?1:Math.max(.03,Math.abs(Math.cos(Math.PI*cl((f-.0)*2.2,0,1)*.5+Math.PI/2)));
    [-1,1].forEach(k=>card('back',540+k*250,850,430,{rot:k*10}));const name=u?'traditional-'+SUITS[Math.min(n,99)%4]+'-12':'back',hold=t>Q.url+1.2;card(hold?'traditional-wands-12':name,540,830,600*(1+kick(t)*.015),{sx:hold?1:w,rot:Math.sin(t*2)*1.5,sh:60});
    word('PULL A CARD',540,235,150,pop(t,Q.pull));word('WHICH SUIT',540,1365,150,pop(t,Q.suit));word('SHOWS UP?',540,1505,150,{...pop(t,Q.suit+.4),col:YE});pill('celestialatlas.app',540,1640,74,'#fff',INK,pop(t,Q.url));g.save();g.globalAlpha=p(t,Q.url+.25,.2);txt('On Google Play and the web',540,1748,42,'#fff',{w:700,al:'center'});g.restore();
  }
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;brand();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
for (let i = 0; i < 4; i++) fx.snap(0.05 + i * 0.09, 0.6);
fx.boom(Q.rooms, false);
fx.whoosh(Q.ex - 0.45, 0.35);
// the phone buzzes twice
for (const s of [Q.ex + 0.15, Q.ex + 0.85])
  for (let k = 0; k < 9; k++) fx.snap(s + k * 0.03, 0.4);
fx.chime(Q.textEnd, 0.06);
for (const c of [Q.qw, Q.qc, Q.qs, Q.qp]) fx.whoosh(c - 0.25, 0.32);
for (const c of [Q.wf, Q.cf, Q.sf, Q.pf]) {
  fx.whoosh(c - 0.2, 0.28);
  fx.boom(c + 0.45);
}
fx.whoosh(Q.w - 0.1, 1.1, 0.9);
fx.whoosh(Q.car, 1.2, 0.9);
fx.chime(Q.hey, 0.05);
for (const c of [Q.s, Q.punct, Q.time]) fx.snap(c, 0.8);
fx.boom(Q.s2 - 0.15, false);
fx.chime(Q.p2 + 0.1, 0.09);
fx.whoosh(Q.all - 0.3, 0.6, 0.8);
fx.boom(Q.but, false);
fx.whoosh(Q.who - 0.2, 0.3);
fx.boom(Q.tell, false);
fx.whoosh(Q.pull - 0.2, 0.3);
for (let t = Q.suit; t < Q.url + 1.1; t += beat.period) fx.snap(t, 0.5);
fx.boom(Q.url);

await build({
  dir: DIR,
  html,
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
