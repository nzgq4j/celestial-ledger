// "Meet the decks" TikTok video: The Magician turns into each of the app's five decks in turn, and
// four more cards from each deck land on the music's beat.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, cards/ (art from the app's decks).
// Usage: node docs/social/tiktok/tools/video-meet-the-decks.mjs [--still seconds,seconds dir]
import path from "node:path";
import {
  FONTS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "meet-the-decks");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
// Deck names are the app's (celestial-atlas/src/engine/tarotDecks.ts).
const DECKS = [
  [
    "TRADITIONAL",
    "#ffe08a",
    "#d99a2b",
    "#a01828",
    "Timeless. Golden.",
    "Straight out of the Renaissance",
  ],
  [
    "PROVENÇAL",
    "#ffe14d",
    "#ffa41f",
    "#2456d8",
    "Sunflowers & lavender",
    "Starry skies in the south of France",
  ],
  [
    "WHIMSICAL CATS",
    "#ffd3dc",
    "#ff8fa8",
    "#d0607e",
    "Tarot, but…",
    "EVERYONE'S A CAT!",
  ],
  [
    "SILVER AGE",
    "#ffe23f",
    "#ff5a2e",
    "#e0381f",
    "Vintage comic heroes",
    "Capes and all!",
  ],
  [
    "NEON CIRCUIT",
    "#74f5ff",
    "#d36bff",
    "#7a1fd0",
    "Cyberpunk cities",
    "Glowing in the dark",
  ],
].map(([name, a, b, glow, l1, l2], i) => ({
  name,
  a,
  b,
  glow,
  l1,
  l2,
  img: ["magician", "back", 1, 2, 3, 4].map((f) =>
    webp(path.join(DIR, "cards", `${i + 1}-${f}.webp`)),
  ),
}));
// Four cards land on the beats nearest to evenly spaced points of each deck's spoken line.
const onBeat = (t) =>
  beat.offset + Math.round((t - beat.offset) / beat.period) * beat.period;
const END = [Q.n2, Q.n3, Q.n4, Q.n5, Q.five];
const THROWS = [1, 2, 3, 4, 5].map((n, i) => {
  const s = Q[`d${n}a`],
    e = END[i] - 0.45;
  const hits = [0, 1, 2, 3].map((k) => onBeat(s + ((e - s) * (k + 0.35)) / 4));
  for (let k = 1; k < 4; k++)
    if (hits[k] <= hits[k - 1]) hits[k] = hits[k - 1] + beat.period;
  return hits;
});

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#0d0a27}
#s{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;font-weight:900;color:#fff;background:#120c30}
#s div{position:absolute;box-sizing:border-box}
#bg,canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
#rays{left:-1000px;top:-760px;width:3080px;height:3080px;-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 55%);background:repeating-conic-gradient(#fff 0deg 7deg,transparent 9deg 18deg,#fff 20deg)}
.card{width:600px;height:960px;left:0;top:0}
.card img{position:absolute;left:0;top:0;width:600px;height:960px;border-radius:26px;box-shadow:0 26px 60px rgba(0,0,0,.55)}
.t{left:0;width:1080px;text-align:center;white-space:nowrap;line-height:1}
.grad{-webkit-background-clip:text!important;color:transparent}
.badge{border-radius:50%;text-align:center;color:#1a1240}
</style></head><body><div id="s"><canvas id="bg" width="1080" height="1920"></canvas><div id="rays"></div>
<canvas id="c" width="1080" height="1920"></canvas><div id="cards"></div><div id="txt" style="z-index:9"></div><div id="flash" style="inset:0;background:#fff;z-index:20"></div>
<div class="t grad" style="top:84px;font-size:32px;letter-spacing:.42em;text-indent:.42em;background:linear-gradient(90deg,#ffc253,#ff9130);z-index:9">CELESTIAL ATLAS</div>
</div><script>
const DECKS=${JSON.stringify(DECKS)},Q=${JSON.stringify(Q)},THROWS=${JSON.stringify(THROWS)},TOTAL=${TOTAL},BEAT=${JSON.stringify(beat)};
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,s,d)=>cl((t-s)/d),out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2),mix=(a,b,k)=>a+(b-a)*k;
const hit=(t,s,d=.35)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
// one element per picture: E[deck][0 magician, 1 back, 2-5 more cards]
const E=DECKS.map(d=>d.img.map(src=>{const e=document.createElement('div');e.className='card';e.innerHTML='<img src="'+src+'">';$('cards').append(e);return e}));
let BGS=[];
window.ready=()=>{BGS=DECKS.map((d,i)=>{const c=document.createElement('canvas');c.width=14;c.height=24;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(E[i][1].firstChild,0,0,14,24);return c})};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const STARS=Array.from({length:90},()=>[rnd()*1080,rnd()*1920,1+rnd()*2.6,.25+rnd()*.6,rnd()*6.3,14+rnd()*40]);
const SPARK=Array.from({length:70},()=>[rnd()*6.283,.35+rnd()*.65,3+rnd()*9,rnd()]);
const grad=(a,b)=>'background:linear-gradient(90deg,'+a+','+b+');';
function put(e,x,y,w,{rot=0,ry=0,o=1,z=1,glow=0,col='#fff',br=1}={}){if(o<=0){e.style.display='none';return}
  const k=w/600;e.style.display='block';e.style.zIndex=z;e.style.opacity=o;
  e.style.transform='translate('+(x-300)+'px,'+(y-480)+'px) rotate('+rot+'deg) scale('+k+') perspective(1800px) rotateY('+ry+'deg)';
  const m=e.firstChild.style;m.filter=br===1?'':'brightness('+br+')';
  m.boxShadow='0 '+26/k+'px '+50/k+'px rgba(0,0,0,.55)'+(glow>.01?',0 0 '+70*glow/k+'px '+col:'')}
const T=(html,top,size,{o=1,s=1,style='',cls=''}={})=>o<=0?'':'<div class="t '+cls+'" style="top:'+top+'px;font-size:'+size+'px;opacity:'+o+';transform:scale('+s+');'+style+'">'+html+'</div>';
const pop=(t,at,d=.28)=>({o:p(t,at,.08),s:mix(.55,1,back(p(t,at,d)))});
const badge=(n,x,y,r,i,s=1)=>s<=0?'':'<div class="badge" style="width:'+2*r+'px;height:'+2*r+'px;line-height:'+2*r+'px;font-size:'+r*1.25+'px;left:'+(x-r)+'px;top:'+(y-r)+'px;transform:scale('+s+');background:linear-gradient(135deg,'+DECKS[i].a+','+DECKS[i].b+');box-shadow:0 0 40px '+DECKS[i].b+'aa">'+n+'</div>';
const START=[Q.n1-.12,Q.n2-.12,Q.n3-.12,Q.n4-.12,Q.n5-.12,Q.five-.12],LAND=[Q.d1,Q.d2,Q.d3,Q.d4,Q.d5];
const PILE=[[-26,10,-7],[30,-14,6],[-18,-6,-4],[14,8,3.5]];
const GRID=[[205,560],[540,560],[875,560],[372,1030],[708,1030]];
const SHORT=['Traditional','Provençal','Cats','Silver Age','Neon Circuit'];
const G='#ffe27a',H='#ff8a2e';
window.draw=t=>{
  let k=-1;START.forEach((s,i)=>{if(t>=s)k=i});
  let h='',flash=0,burst=-1,bd=0,cy=792,ray=.13;
  E.flat().forEach(e=>put(e,0,0,1,{o:0}));
  const pulse=1+.012*Math.exp(-(((t-BEAT.offset)%BEAT.period+BEAT.period)%BEAT.period)*9);
  if(k<0){
    // one card, then five worlds fan out of it, then back to one
    const f=back(p(t,Q.w5-.05,.4))*(1-io(p(t,Q.magician-.1,.35))),w=mix(600,300,f)*pulse;
    [0,4,1,3,2].forEach((d,zi)=>{const u=[-2,-1,1.0e-9,1,2],pos={0:0,1:-2,2:-1,3:1,4:2}[d];
      put(E[d][0],540+pos*182*f,mix(815,880+Math.abs(pos)**2*20,f),w,{rot:pos*6*f+Math.sin(t*1.6+d)*(.6+f*.5),z:d===0?9:f>.5?6-Math.abs(pos):1,glow:.5+f*.4,col:DECKS[d].b,o:d===0||f>.01?1:0})});
    if(t<Q.w5-.05){h+=T('ONE CARD',175,150,{cls:'grad',style:grad(G,H)+'padding:8px 0;letter-spacing:-.02em'});h+=T('Wait for it…',1385,72,{o:p(t,.35,.2)})}
    else if(t<Q.magician-.05){h+=T('FIVE',150,190,{...pop(t,Q.w5),cls:'grad',style:grad(G,H)+'padding:8px 0;letter-spacing:-.02em'});h+=T('DIFFERENT WORLDS',355,96,pop(t,Q.w5+.35));h+=T('Same card.',1300,110,pop(t,Q.w5+.7));h+=T('5 art styles!',1435,110,{...pop(t,Q.w5+.95),cls:'grad',style:grad(G,H)+'padding:6px 0'})}
    else{h+=T('THE MAGICIAN',185,130,{...pop(t,Q.magician),cls:'grad',style:grad(G,H)+'padding:8px 0;letter-spacing:-.02em'});h+=T('Now watch the magic ✦',1385,78,pop(t,Q.watch))}
    flash=hit(t,Q.w5,.2)*.4;burst=t-Q.w5;cy=900;bd=0;
  }else if(k<5){
    const d=DECKS[k],land=LAND[k],s=START[k],n=k+1;bd=k;
    // spin: previous top card -> this deck's back -> this deck's Magician, landing on the deck's name
    const u=io(p(t,s,Math.max(.3,land-s))),turn=u*3,half=Math.round(turn),ry=(turn-half)*180;
    const prev=k?E[k-1][5]:E[0][0],spin=u<1?(half===0?prev:half===1||half===2?E[k][1]:E[k][0]):E[k][0];
    const thr=THROWS[k],top=thr.filter(x=>t>=x-.05).length;
    if(k)[0,2,3,4].forEach((c,j)=>{const q=p(t,s,.3);if(q<1)put(E[k-1][c],540+[-1,1,-1,1][j]*q*1100,792+PILE[j][1]-q*200,590,{rot:PILE[j][2]*(1+q*5),z:1,o:1-q*.4})});
    const lift=Math.sin(u*Math.PI)*.08;
    put(spin,540,792,600*(1+lift+hit(t,land,.4)*.08)*(top?1:pulse),{ry,rot:u<1?0:Math.sin((t-land)*1.6)*1.1,z:5,glow:u<1?.6:.9,col:d.b,br:1+Math.sin(Math.abs(ry)/90*1.57)*.3});
    thr.forEach((x,j)=>{const a=out(p(t,x-.2,.2));if(a<=0)return;const dir=j%2?1:-1,w=hit(t,x,.3);
      put(E[k][j+2],mix(540+dir*1000,540+PILE[j][0],a),mix(1000,792+PILE[j][1],a),600*(1+w*.05),{rot:mix(dir*40,PILE[j][2],a),z:6+j,glow:.55+w*.6,col:d.b})});
    const nm=pop(t,land-.05);
    if(t>=s)h+='<div class="t" style="top:146px;opacity:'+nm.o+';transform:scale('+nm.s+');font-size:'+(d.name.length>11?84:100)+'px"><span style="display:inline-block;vertical-align:middle;width:104px;height:104px;line-height:104px;border-radius:52px;font-size:68px;color:#1a1240;margin-right:22px;background:linear-gradient(135deg,'+d.a+','+d.b+')">'+n+'</span><span class="grad" style="vertical-align:middle;'+grad(d.a,d.b)+'">'+d.name+'</span></div>';
    const lv=1-p(t,START[k+1]-.1,.1),l1=pop(t,Q['d'+n+'a']),l2=pop(t,Q['d'+n+'b']);
    h+=T(d.l1,1345,d.l1.length>19?84:104,{o:l1.o*lv,s:l1.s});
    h+=T(d.l2,1480,d.l2.length>30?54:d.l2.length>24?60:84,{o:l2.o*lv,s:l2.s,style:'color:'+d.a});
    flash=hit(t,land,.2)*.5;burst=t-land;
  }else{
    const s=START[5],gone=p(t,s,.3);
    if(gone<1)[2,3,4,5].forEach((c,j)=>put(E[4][c],540+(j%2?1:-1)*gone*1100,792,600,{rot:PILE[j][2]*(1+gone*5),z:1+j}));
    GRID.forEach(([x,y],i)=>{const a=back(p(t,s+i*.09,.42)),j=hit(t,Q.comment+i*.14,.5);if(t<s+i*.09)return;
      put(E[i][0],mix(540,x,a),mix(2300,y,a)+Math.sin(t*2.2+i)*5,276*(1+j*.08)*pulse,{rot:[-3,0,3,-2,2][i]+Math.sin(t*1.7+i)*.6,z:3+i,glow:.4+j*.7,col:DECKS[i].b});
      h+=badge(i+1,x-112,y-196,44,i,a*(1+j*.35));
      h+='<div style="left:'+(x-170)+'px;top:'+(y+178)+'px;width:340px;text-align:center;opacity:'+p(t,s+.3+i*.09,.15)+'"><span style="font-size:32px;background:rgba(13,10,39,.88);border-radius:30px;padding:8px 20px;white-space:nowrap">'+SHORT[i]+'</span></div>'});
    if(t<Q.which-.05){h+=T('5 DECKS',145,120,{...pop(t,Q.five),cls:'grad',style:grad(G,H)+'padding:6px 0'});h+=T('78 cards each',1330,92,pop(t,Q.s78))}
    else{h+=T(t<Q.comment-.05?'WHICH ONE ARE YOU?':'COMMENT 1–5',150,t<Q.comment-.05?90:120,{...pop(t,t<Q.comment-.05?Q.which:Q.comment),cls:'grad',style:grad(G,H)+'padding:6px 0'});
      h+=T('Your daily card is <span class="grad" style="'+grad('#ffc253','#ff9130')+'">FREE</span>',1335,82,pop(t,Q.free));
      h+=T('celestialatlas.app',1450,92,pop(t,Q.url));h+=T('On Google Play and the web',1570,42,{o:p(t,Q.url+.2,.2),style:'font-weight:700;color:#e8deff'})}
    flash=hit(t,s,.2)*.35;bd=-1;cy=800;ray=.15;
  }
  $('txt').innerHTML=h;$('flash').style.opacity=flash;
  $('rays').style.opacity=ray+hit(t,k<5&&k>=0?LAND[k]:-9,.5)*.2;$('rays').style.transform='rotate('+t*14+'deg)';
  const b=$('bg').getContext('2d');b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';b.globalAlpha=1;b.fillStyle='#120c30';b.fillRect(0,0,1080,1920);
  const glow=bd<0?'#6a3fd0':DECKS[bd].glow;
  if(bd>=0&&BGS[bd]){b.globalAlpha=.4;b.drawImage(BGS[bd],-120,-120,1320,2160)}
  b.globalAlpha=1;const gr=b.createRadialGradient(540,cy,0,540,cy,1050);gr.addColorStop(0,glow);gr.addColorStop(.75,glow+'33');gr.addColorStop(1,glow+'00');b.fillStyle=gr;b.fillRect(0,0,1080,1920);
  const lg=b.createLinearGradient(0,1100,0,1920);lg.addColorStop(0,'rgba(10,7,28,0)');lg.addColorStop(.45,'rgba(10,7,28,.72)');lg.addColorStop(1,'rgba(10,7,28,.94)');b.fillStyle=lg;b.fillRect(0,1100,1080,820);
  const l2=b.createLinearGradient(0,0,0,380);l2.addColorStop(0,'rgba(10,7,28,.88)');l2.addColorStop(1,'rgba(10,7,28,0)');b.fillStyle=l2;b.fillRect(0,0,1080,380);
  const g=$('c').getContext('2d');g.clearRect(0,0,1080,1920);
  for(const[x,y,r,o,ph,v]of STARS){g.globalAlpha=o*(.65+.35*Math.sin(t*3+ph));g.fillStyle='#fff';g.beginPath();g.arc(x,((y-t*v)%1920+1920)%1920,r,0,7);g.fill()}
  if(burst>=0&&burst<1.3){const q=out(burst/1.3),c=DECKS[Math.max(0,bd)];for(const[a,v,r,m]of SPARK){const d=330+q*620*v,x=540+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.25;
    g.globalAlpha=1-burst/1.3;g.fillStyle=m<.33?'#fff':m<.66?c.a:c.b;g.save();g.translate(x,y);g.rotate(burst*3+a);const z=r*(1.4-q*.6);
    g.beginPath();for(let j=0;j<8;j++){const rr=j%2?z*.42:z*1.7;g.lineTo(Math.cos(j*Math.PI/4)*rr,Math.sin(j*Math.PI/4)*rr)}g.fill();g.restore()}}
  g.globalAlpha=1;
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.whoosh(Q.w5 - 0.2);
fx.boom(Q.w5);
[1, 2, 3, 4, 5].forEach((n, i) => {
  const s = Q[`n${n}`] - 0.12,
    land = Q[`d${n}`];
  fx.whoosh(s, Math.max(0.36, land - s), 0.6);
  fx.boom(land - 0.02);
  for (const x of THROWS[i]) {
    fx.whoosh(x - 0.2, 0.22, 0.3);
    fx.snap(x);
  }
});
fx.whoosh(Q.five - 0.2);
fx.boom(Q.five, false);

await build({ dir: DIR, html, timing, fx, coverAt: Q.w5 + 1.5 });
