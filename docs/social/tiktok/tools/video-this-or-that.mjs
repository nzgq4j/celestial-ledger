// "This or That" TikTok video: five rounds, each with the same tarot card from two decks, drawn as
// a fight night. Viewers pick a side in every round and comment their five picks.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-this-or-that.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "this-or-that");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
// card, then for each side: painting, its deck, the words on screen
const ROUNDS = [
  [
    "THE LOVERS",
    ["trad-6", "TRADITIONAL", "GOLDEN|ROMANCE"],
    ["cat-6", "WHIMSICAL CATS", "CATS|IN LOVE"],
  ],
  [
    "THE SUN",
    ["prov-19", "PROVENÇAL", "SUNFLOWER|FIELDS"],
    ["neon-19", "NEON CIRCUIT", "ROBOT|SUNSHINE", { z: 1.12, fy: 0.62 }],
  ],
  [
    "THE DEVIL",
    ["cat-15", "WHIMSICAL CATS", "EVIL|KITTY", { b: 1.5 }],
    ["comic-15", "SILVER AGE", "COMIC BOOK|VILLAIN", { b: 1.2 }],
  ],
  [
    "THE MOON",
    ["neon-18", "NEON CIRCUIT", "NEON|MIDNIGHT"],
    ["prov-18", "PROVENÇAL", "PAINTED|MOONBEAMS"],
  ],
  [
    "JUSTICE",
    ["comic-11", "SILVER AGE", "SUPERHERO|JUSTICE"],
    ["trad-11", "TRADITIONAL", "OLD SCHOOL|JUSTICE"],
  ],
];

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">This <span style="font-weight:700">or that Ç</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},R=${JSON.stringify(ROUNDS)},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const SN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#0b0714',GOLD='#ffd23e';
const BLUE=['#0a2a8f','#1f6bff'],RED=['#8d0a1e','#ff2e3f'];
function art(key,x,y,w,h,{zoom=1,fx=.5,fy=.45}={}){const m=I['a/'+key],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h/2-fy*Hh,h-Hh,0),W,Hh)}
function poly(a){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
const TOPX=660,BOTX=420,LEFT=[[-60,-60],[TOPX,-60],[BOTX,1980],[-60,1980]],RIGHT=[[TOPX,-60],[1140,-60],[1140,1980],[BOTX,1980]];
// arena: blue corner, red corner, moving spotlights and a halftone
function side(c,x,t,s){const l=g.createRadialGradient(x,900,60,x,900,1250);l.addColorStop(0,c[1]);l.addColorStop(1,c[0]);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.globalCompositeOperation='screen';for(let i=0;i<3;i++){const a=Math.sin(t*1.3+i*2.1+s)*.35+(i-1)*.3,bx=x+(i-1)*260;const q=g.createLinearGradient(bx,-40,bx+Math.sin(a)*1700,1700);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;poly([[bx-20,-60],[bx+20,-60],[bx+Math.sin(a+.12)*2100,2000],[bx+Math.sin(a-.12)*2100,2000]]);g.fill()}g.restore();g.fillStyle='rgba(0,0,0,.2)';for(let y=1150;y<1950;y+=34){const r=(y-1150)/800*13;for(let k=-1;k<33;k++){g.beginPath();g.arc(k*34+(y/34&1)*17,y,r,0,7);g.fill()}}}
function split(a,b){g.save();poly(LEFT);g.clip();a();g.restore();g.save();poly(RIGHT);g.clip();b();g.restore()}
function bolt(t,k=1){g.save();g.lineJoin='miter';const pts=[];for(let i=0;i<=14;i++){const y=-60+i*146,x=mix(TOPX,BOTX,i/14)+(i%2?1:-1)*(16+14*SN(i+Math.floor(t*12)));pts.push([x,y])}for(const[w,c]of[[34*k,'rgba(255,210,62,.45)'],[16*k,GOLD],[6*k,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.restore()}
function sparks(t,at,x,y,n=46){const u=t-at;if(u<0||u>.8)return;g.save();g.globalAlpha=1-u/.8;for(let i=0;i<n;i++){const a=SN(i)*6.283,v=500+SN(i+50)*1500,d=out(u/.8)*v*.5,l=30+SN(i+9)*60;g.strokeStyle=i%3?GOLD:'#fff';g.lineWidth=4+SN(i+4)*6;g.beginPath();g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.lineTo(x+Math.cos(a)*(d+l),y+Math.sin(a)*(d+l));g.stroke()}g.restore()}
function word(s,x,y,size,{fill='#fff',o=1,k=1,max=980,rot=0,rim=0,align='center'}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.transform(1,0,-.12,1,0,0);g.scale(k,k);g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(rim){g.strokeStyle=rim;g.lineWidth=size*.32;g.strokeText(s,0,0)}g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.18;g.strokeText(s,0,size*.06);g.fillText(s,0,size*.06);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function tag(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=900}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.3,h=size*1.55,d=h*.2;g.fillStyle=INK;poly([[-W/2+d+8,-h/2+9],[W/2+d+8,-h/2+9],[W/2-d+8,h/2+9],[-W/2-d+8,h/2+9]]);g.fill();g.fillStyle=bg;poly([[-W/2+d,-h/2],[W/2+d,-h/2],[W/2-d,h/2],[-W/2-d,h/2]]);g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
function shade(top,bot){if(top){const l=g.createLinearGradient(0,0,0,360);l.addColorStop(0,'rgba(8,4,18,'+top+')');l.addColorStop(1,'rgba(8,4,18,0)');g.fillStyle=l;g.fillRect(-60,-60,1200,420)}if(bot){const l=g.createLinearGradient(0,980,0,1920);l.addColorStop(0,'rgba(8,4,18,0)');l.addColorStop(.42,'rgba(8,4,18,'+bot+')');l.addColorStop(1,'rgba(8,4,18,'+bot+')');g.fillStyle=l;g.fillRect(-60,980,1200,1000)}}
const pop=(t,at,d=.24)=>({o:p(t,at,.05),k:mix(1.9,1,back(p(t,at,d)))});
function card(key,x,y,w,rot,glow){const m=I['c/'+key],h=w*1.6;g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.shadowColor=glow||'rgba(0,0,0,.7)';g.shadowBlur=glow?60:36;g.shadowOffsetY=glow?0:14;g.drawImage(m,-w/2,-h/2,w,h);g.restore()}
function vs(x,y,size,k,t){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=INK;g.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283+t*.5,r=size*(i%2?.78:1.12);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle=GOLD;g.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283+t*.5,r=size*(i%2?.68:1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();word('VS',0,0,size*.95,{fill:'#fff'});g.restore()}
// five round lamps
function lamps(n){for(let i=0;i<5;i++){const x=540+(i-2)*64,y=172;g.fillStyle=INK;g.beginPath();g.arc(x,y,21,0,7);g.fill();g.fillStyle=i<n?GOLD:i===n?'#fff':'#4a4360';g.beginPath();g.arc(x,y,14,0,7);g.fill()}}
const arena=t=>split(()=>side(BLUE,240,t,0),()=>side(RED,840,t,3));
const starts=[1,2,3,4,5].map(n=>Q['r'+n]-.08),UP=Q.up-.08;
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);let sh=0;
  for(const s of[0,...starts,...[1,2,3,4,5].flatMap(n=>[Q['a'+n]-.06,Q['b'+n]-.06,Q['r'+n+'End']+.02]),UP,Q.comment])sh=Math.max(sh,hit(t,s,.22)*14);g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);
  if(t<starts[0]){
    const z=1.02+t*.018+kick(t)*.012;g.filter='brightness(1.45) saturate(1.1)';split(()=>art('cat-15',-60,-20,760,1960,{zoom:1.22*z,fx:.55,fy:.38}),()=>art('comic-15',400,-20,740,1960,{zoom:1.16*z,fx:.49,fy:.4}));g.filter='none';shade(.45,.6);bolt(t);
    if(t<Q.rules-.06){word('THIS',330,1080,270,{fill:'#6fb0ff',max:560,k:1+kick(t)*.04});word('OR',540,1235,130,{});word('THAT?',690,1400,270,{fill:'#ff6a70',max:680,k:1+kick(t)*.04});if(t>=Q.edition-.04)tag('TAROT EDITION',540,1580,74,GOLD,{...pop(t,Q.edition-.04),fill:INK,rot:-2})}
    else{word('SAME CARD',540,1070,170,{...pop(t,Q.rules-.04)});word('TWO DECKS',540,1250,170,{...pop(t,Q.two-.04),fill:GOLD});tag('PICK ONE. FAST!',540,1470,104,'#ff2e3f',{...pop(t,Q.pick-.04),rot:-3})}
  }else if(t<UP){
    let i=0;starts.forEach((s,k)=>{if(t>=s)i=k});const n=i+1,[title,A,B]=R[i],s=starts[i],a=Q['a'+n]-.06,b=Q['b'+n]-.06,v=Q['r'+n+'End']+.02,end=starts[i+1]||UP;
    if(t<a){
      arena(t);bolt(t);word(n<5?'ROUND':'FINAL',540,700,n<5?230:270,{...pop(t,s+.03),max:900});if(n<5)word(''+n,540,980,460,{...pop(t,s+.1),fill:GOLD});else word('ROUND',540,960,270,{...pop(t,s+.12),fill:GOLD,max:900});const c=Q['c'+n]-.04;word(title,540,1330,200,{...pop(t,c),max:960});sparks(t,c,540,1330);
    }else if(t<v){
      const two=t>=b,S=two?B:A,z=two?b:a,d=two?1:-1,u=out(p(t,z,.2)),C=two?RED:BLUE,l=S[2].split('|');
      if(two)art(A[0],-20,-20,1120,1960,{zoom:1.1});else arena(t);
      g.save();g.translate(d*(1-u)*1150,0);const V=S[3]||{};g.filter='brightness('+(V.b||1)+')';art(S[0],-20,-20,1120,1960,{zoom:(V.z||1.02)+(t-z)*.04+hit(t,z,.2)*.08,fy:V.fy||.45});g.filter='none';shade(V.b?.3:.6,.82);tag(two?'THAT':'THIS',540,1105,118,C[1],{rot:d*3});l.forEach((x,k)=>word(x,540,1290+k*160,170,{...pop(t,z+.08+k*.14),fill:k?GOLD:'#fff',max:940}));word(S[1],540,1585,54,{o:p(t,z+.3,.12)});g.restore();
    }else{
      arena(t);bolt(t);const u=back(p(t,v,.28)),bt=Math.floor((t-OFF+.02)/P)%2,k=kick(t);
      word(title,540,300,130,{...pop(t,v),max:940});
      card(A[0],mix(-400,276,u),810,mix(478,492,bt?0:k),-3+Math.sin(t*3)*.8,bt?0:'rgba(120,180,255,.95)');card(B[0],mix(1480,804,u),810,mix(478,492,bt?k:0),3+Math.sin(t*3+1)*.8,bt?'rgba(255,120,120,.95)':0);
      vs(540,810,112,back(p(t,v+.12,.24))*(1+k*.08),t);sparks(t,v+.14,540,810);
      word('THIS',276,1330,190,{...pop(t,v+.04),fill:'#8cc0ff',max:430});word('THAT',804,1330,190,{...pop(t,v+.1),fill:'#ffb0a8',max:430});
      // time left to pick
      const left=1-p(t,v+.15,end-v-.25);g.fillStyle=INK;poly([[92,1484],[1000,1484],[988,1540],[80,1540]]);g.fill();if(left>.01){g.fillStyle=left<.35?'#ff2e3f':GOLD;const w=884*left;poly([[104,1493],[104+w,1493],[92+w,1531],[92,1531]]);g.fill()}word('PICK A SIDE!',540,1612,66,{...pop(t,v+.1)});
    }
    if(t<a||t>=v)lamps(i);
  }else{
    arena(t);if(t<Q.comment-.06){bolt(t);word("TIME'S",540,790,300,{...pop(t,UP+.03),max:940});word('UP!',540,1100,400,{...pop(t,UP+.16),fill:GOLD});sparks(t,UP+.05,540,950,70)}
    else{const f=Q.comment-.06,k=kick(t);word(t<Q.meet-.05?'COMMENT YOUR':'MEET ALL',540,235,140,{...pop(t,t<Q.meet-.05?f:Q.meet-.03),max:960});word(t<Q.meet-.05?'5 PICKS!':'5 DECKS!',540,395,180,{...pop(t,t<Q.meet-.05?Q.five-.04:Q.meet+.1),fill:GOLD});
      tag('THIS',540,535,58,BLUE[1],{...pop(t,f+.1)});tag('THAT',540,1375,58,RED[1],{...pop(t,f+.16)});
      R.forEach((r,i)=>{const x=540+(i-2)*206,u=back(p(t,f+.08+i*.07,.28)),on=Math.floor((t-OFF+.02)/P)%5===i?k:0;if(t<f+.08+i*.07)return;card(r[1][0],x,mix(-300,752,u),194+on*10,0);card(r[2][0],x,mix(2200,1148,u),194+on*10,0);g.save();g.translate(x,950);g.scale(u,u);g.fillStyle=INK;g.beginPath();g.arc(0,0,42,0,7);g.fill();g.fillStyle=GOLD;g.beginPath();g.arc(0,0,34,0,7);g.fill();g.fillStyle=INK;g.font="900 48px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,0,3);g.restore()});
      tag('celestialatlas.app',540,1525,82,GOLD,{...pop(t,Q.url-.05),fill:INK});g.save();g.globalAlpha=p(t,Q.url+.2,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1658);g.restore()}
  }
  g.setTransform(1,0,0,1,0,0);g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.95)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02);
fx.boom(Q.edition, false);
fx.snap(Q.two, 0.6);
fx.boom(Q.pick, false);
const next = [Q.r2, Q.r3, Q.r4, Q.r5, Q.up];
for (let n = 1; n <= 5; n++) {
  fx.boom(Q[`r${n}`] - 0.05);
  fx.boom(Q[`c${n}`], false);
  fx.whoosh(Q[`a${n}`] - 0.16, 0.26, 0.75);
  fx.whoosh(Q[`b${n}`] - 0.16, 0.26, 0.75);
  const v = Q[`r${n}End`] + 0.14;
  fx.boom(v, false);
  // clock ticks while viewers pick
  for (let t = v + beat.period / 2; t < next[n - 1] - 0.2; t += beat.period / 2)
    fx.snap(t, 0.32);
}
fx.boom(Q.up - 0.05);
fx.whoosh(Q.comment - 0.25, 0.3, 0.7);
fx.boom(Q.five, false);
fx.boom(Q.url - 0.05);

await build({ dir: DIR, html, timing, fx, coverAt: 1.6, crf: 26 });
