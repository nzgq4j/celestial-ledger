// "Whimsical Cats Takeover" TikTok video: a giant cat paw knocks classic tarot cards off the screen
// and the cat version of each card takes its place, with a joke.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, cards/ (art from the app's decks).
// Usage: node docs/social/tiktok/tools/video-cats-takeover.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "whimsical-cats-takeover");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const img = (f) => webp(path.join(DIR, "cards", `${f}.webp`));

// face: where the close-up aims on the card (fractions), and how far it zooms in.
const CARDS = [
  [
    "THE EMPEROR",
    "Pays ZERO rent",
    "Owns the entire house",
    "#ffb36b",
    "#c8323c",
    [0.5, 0.25, 1.75],
  ],
  [
    "FOUR OF CUPS",
    "You served dinner",
    "He wanted the OTHER dinner",
    "#8fe6dc",
    "#1c8a86",
    [0.66, 0.4, 1.9],
  ],
  [
    "THE TOWER",
    "Who knocked it over?",
    "Nobody saw a thing",
    "#c9b2ff",
    "#5b3aa8",
    [0.45, 0.42, 1.35],
  ],
  [
    "FOUR OF PENTACLES",
    "Mine! Mine!",
    "ALSO mine!",
    "#c9ea7a",
    "#5c8a2a",
    [0.52, 0.28, 1.75],
  ],
  [
    "NINE OF SWORDS",
    "It's 3 a.m.",
    "The bowl is HALF EMPTY",
    "#a9c4ff",
    "#3548b8",
    [0.51, 0.6, 1.8],
  ],
  [
    "THE DEVIL",
    "He heard the treat bag",
    "HE'S COMING!",
    "#ff9d7a",
    "#a3202a",
    [0.42, 0.17, 1.8],
  ],
].map(([name, l1, l2, a, glow, face], i) => ({
  name,
  l1,
  l2,
  a,
  glow,
  face,
  old: img(`${i + 1}-old`),
  cat: img(`${i + 1}-cat`),
}));
const WALL = fs
  .readdirSync(path.join(DIR, "cards"))
  .filter((f) => f.startsWith("wall-"))
  .sort()
  .map((f) => img(f.slice(0, -5)));
// The paw connects on the beat nearest to the end of each card's name.
const onBeat = (t) =>
  beat.offset + Math.round((t - beat.offset) / beat.period) * beat.period;
const SWAT = [1, 2, 3, 4, 5, 6].map((n) =>
  Math.min(onBeat(Q[`c${n}End`] - 0.05), Q[`c${n}a`] + 0.05),
);
const START = [1, 2, 3, 4, 5, 6].map((n) => Q[`c${n}`] - 0.12);
// In the intro the six classic cards turn into cats one after another.
const FLIP = [0, 1, 2, 3, 4, 5].map((k) => Q.cat - 0.05 + k * 0.08);

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#2a1030}
#s{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;font-weight:900;color:#fff;background:#2a1030}
#s div{position:absolute;box-sizing:border-box}
#bg,canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
#rays{left:-1000px;top:-760px;width:3080px;height:3080px;-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 55%);background:repeating-conic-gradient(#fff 0deg 7deg,transparent 9deg 18deg,#fff 20deg)}
.card{width:600px;height:960px;left:0;top:0;border-radius:26px;overflow:hidden}
.card img{position:absolute;left:0;top:0;width:600px;height:960px}
.t{left:0;width:1080px;text-align:center;white-space:nowrap;line-height:1}
.grad{-webkit-background-clip:text!important;color:transparent}
.badge{border-radius:50%;text-align:center;color:#3a1238}
</style></head><body><div id="s"><canvas id="bg" width="1080" height="1920"></canvas><div id="rays"></div>
<canvas id="c" width="1080" height="1920"></canvas><div id="cards"></div>
<canvas id="paw" width="1080" height="1920" style="z-index:30"></canvas><div id="txt" style="z-index:32"></div><div id="flash" style="inset:0;background:#fff;z-index:40"></div>
<div class="t grad" style="top:84px;font-size:32px;letter-spacing:.42em;text-indent:.42em;background:linear-gradient(90deg,#ffd9a0,#ffab8a);z-index:33">CELESTIAL ATLAS</div>
</div><script>
const CARDS=${JSON.stringify(CARDS)},WALL=${JSON.stringify(WALL)},Q=${JSON.stringify(Q)},SWAT=${JSON.stringify(SWAT)},START=${JSON.stringify(START)},FLIP=${JSON.stringify(FLIP)},TOTAL=${TOTAL},BEAT=${JSON.stringify(beat)};
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,s,d)=>cl((t-s)/d),out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2),mix=(a,b,k)=>a+(b-a)*k;
const hit=(t,s,d=.35)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const mk=src=>{const e=document.createElement('div');e.className='card';e.innerHTML='<img src="'+src+'">';$('cards').append(e);return e};
const OLD=CARDS.map(c=>mk(c.old)),CAT=CARDS.map(c=>mk(c.cat)),W=WALL.map(mk),ALL=[...OLD,...CAT,...W];
let seed=9;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const PRINTS=Array.from({length:26},(_,i)=>[(i%5)*250+rnd()*120-40,Math.floor(i/5)*380+rnd()*200,26+rnd()*26,rnd()*1.2-.6]);
const SPARK=Array.from({length:60},()=>[rnd()*6.283,.35+rnd()*.65,5+rnd()*11,rnd()]);
const TRAIL=Array.from({length:12},(_,i)=>[150+i%2*190+i*62,1890-i*165,i%2?.35:.15]);
const grad=(a,b)=>'background:linear-gradient(90deg,'+a+','+b+');';
// zoom z aims at face (fx,fy) and pans it toward the middle of the card without showing past its edge
function put(e,x,y,w,{rot=0,ry=0,o=1,z=1,glow=0,col='#fff',zoom=1,fx=.5,fy=.5}={}){if(o<=0||y<-900||y>2800||x<-900||x>2000){e.style.display='none';return}
  const k=w/600,s=e.style;s.display='block';s.zIndex=z;s.opacity=o;
  s.transform='translate('+(x-300)+'px,'+(y-480)+'px) rotate('+rot+'deg) scale('+k+') perspective(1800px) rotateY('+ry+'deg)';
  s.boxShadow='0 '+26/k+'px '+50/k+'px rgba(0,0,0,.5)'+(glow>.01?',0 0 '+70*glow/k+'px '+col:'');
  const tx=cl(300-fx*600*zoom,600-600*zoom,0),ty=cl(440-fy*960*zoom,960-960*zoom,0);
  e.firstChild.style.transformOrigin='0 0';e.firstChild.style.transform=zoom===1?'':'translate('+tx+'px,'+ty+'px) scale('+zoom+')'}
const T=(html,top,size,{o=1,s=1,r=0,style='',cls=''}={})=>o<=0?'':'<div class="t '+cls+'" style="top:'+top+'px;font-size:'+size+'px;opacity:'+o+';transform:scale('+s+') rotate('+r+'deg);'+style+'">'+html+'</div>';
const pop=(t,at,d=.28)=>({o:p(t,at,.08),s:mix(.5,1,back(p(t,at,d)))});
const size=(s,max,k=1000)=>Math.min(max,Math.floor(k/(s.length*.585)));
const badge=(n,x,y,r,s=1)=>s<=0?'':'<div class="badge" style="width:'+2*r+'px;height:'+2*r+'px;line-height:'+2*r+'px;font-size:'+r*1.25+'px;left:'+(x-r)+'px;top:'+(y-r)+'px;transform:scale('+s+');background:linear-gradient(135deg,#fff0d8,#ffb48f);box-shadow:0 0 30px #ff9f7aaa">'+n+'</div>';
const SH='text-shadow:0 6px 24px rgba(40,8,48,.75);';
const A='#fff0c9',B='#ffa98c';
// ---- drawn paws ----
function pawprint(g,x,y,r,rot,col,a){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=a;g.fillStyle=col;
  g.beginPath();g.moveTo(0,-r*.35);g.bezierCurveTo(r*.75,-r*.3,r*1.05,r*.75,r*.45,r*.85);g.bezierCurveTo(r*.2,r*.88,r*.15,r*.7,0,r*.7);g.bezierCurveTo(-r*.15,r*.7,-r*.2,r*.88,-r*.45,r*.85);g.bezierCurveTo(-r*1.05,r*.75,-r*.75,-r*.3,0,-r*.35);g.fill();
  for(const[a1,b1,q]of[[-.95,-.25,-.5],[-.38,-.95,-.15],[.38,-.95,.15],[.95,-.25,.5]]){g.beginPath();g.ellipse(a1*r,b1*r,r*.27,r*.4,q,0,7);g.fill()}g.restore()}
const FUR=[['#f0a04b','#c96f24','#ffd9a3'],['#9aa3b5','#6a7388','#dfe4ee'],['#3a3540','#1f1b26','#6b6476'],['#f6e8d5','#dcc3a2','#fffaf2'],['#b98a5e','#7d5432','#ecd0ae'],['#3a3540','#1f1b26','#6b6476']];
// an arm reaching in from the right (dir 1) or left (dir -1), toes at x,y, pads toward the viewer
const TOES=[[52,-104],[0,-38],[0,38],[52,104]];
const TUFT=Array.from({length:120},()=>[rnd(),rnd()]);
function arm(g,x,y,dir,rot,f){const[c,d,l]=FUR[f];g.save();g.translate(x,y);g.scale(dir,1);g.rotate(rot);
  // fluffy silhouette: every shape is a ring of fur spikes
  const furry=(cx,cy,rx,ry,n,sp,q)=>{g.beginPath();for(let i=0;i<n*2;i++){const an=i/n*Math.PI,r=i%2?1:1+sp*(.6+TUFT[(i+q)%120][0]*.8);g.lineTo(cx+Math.cos(an)*rx*r,cy+Math.sin(an)*ry*r)}g.closePath();g.fill()};
  const limb=(w)=>{g.beginPath();g.moveTo(170,-w);for(let i=0;i<30;i++){const xx=170+i*46;g.lineTo(xx+30,-w-12-TUFT[i][0]*16);g.lineTo(xx+46,-w-i*1.2)}g.lineTo(1560,w+40);for(let i=29;i>=0;i--){const xx=170+i*46;g.lineTo(xx+30,w+12+TUFT[i+40][0]*16+i*1.2);g.lineTo(xx,w+i*1.2)}g.closePath();g.fill()};
  const body=()=>{limb(112);furry(178,0,158,150,34,.06,5);TOES.forEach(([a,b],i)=>furry(a,b,62,54,17,.09,i*9))};
  g.fillStyle='#fff8ea';g.strokeStyle='#5a3a4a';g.lineWidth=3;TOES.forEach(([a,b])=>{g.beginPath();g.moveTo(a-44,b-13);g.quadraticCurveTo(a-96,b-6,a-106,b+12);g.quadraticCurveTo(a-80,b+12,a-44,b+13);g.closePath();g.fill();g.stroke()});
  g.shadowColor='rgba(20,0,30,.5)';g.shadowBlur=50;g.shadowOffsetY=26;g.fillStyle=d;body();g.shadowColor='transparent';
  const gr=g.createLinearGradient(0,-150,0,170);gr.addColorStop(0,l);gr.addColorStop(.35,c);gr.addColorStop(1,c);g.save();g.translate(4,-7);g.scale(.975,.955);g.fillStyle=gr;body();g.restore();
  g.fillStyle=d;g.globalAlpha=.75;for(let i=0;i<7;i++){const xx=430+i*165;g.beginPath();g.moveTo(xx,-122);g.quadraticCurveTo(xx+66,-50,xx+26,34);g.quadraticCurveTo(xx+110,-50,xx+62,-122);g.fill();g.beginPath();g.moveTo(xx+80,128);g.quadraticCurveTo(xx+120,80,xx+96,20);g.quadraticCurveTo(xx+160,80,xx+136,128);g.fill()}
  g.globalAlpha=1;const bean=(cx,cy,rx,ry)=>{g.fillStyle='#c9667c';g.beginPath();g.ellipse(cx,cy+4,rx,ry,0,0,7);g.fill();g.fillStyle='#f59bab';g.beginPath();g.ellipse(cx,cy,rx*.94,ry*.92,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(cx-rx*.25,cy-ry*.4,rx*.3,ry*.16,-.2,0,7);g.fill()};
  TOES.forEach(([a,b])=>bean(a+2,b,32,26));
  for(const[o,cl2]of[[4,'#c9667c'],[0,'#f59bab']]){g.fillStyle=cl2;g.beginPath();g.moveTo(108,o);g.bezierCurveTo(112,-74,214,-104,238,-66);g.bezierCurveTo(250,-44,228,-26,232,o);g.bezierCurveTo(228,26,250,44,238,66+o);g.bezierCurveTo(214,104+o,112,74,108,o);g.fill()}
  g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(160,-42,30,11,-.5,0,7);g.fill();g.restore()}
// swat path: slides in, taps, pushes through, and pulls back out. Hits the card's side at time h.
function swat(g,t,h,dir,f,y=800){const inn=out(p(t,h-.3,.24)),push=out(p(t,h-.03,.2)),gone=io(p(t,h+.24,.3));if(t<h-.3||gone>=1)return;
  const edge=540+dir*300,x=mix(mix(540+dir*760,edge+dir*20,inn)-dir*push*330,540+dir*900,gone);
  arm(g,x,y-Math.sin(inn*3.14)*70+push*50,dir,mix(.18,-.16,push),f)}
const GRID=[[205,640],[540,640],[875,640],[205,1150],[540,1150],[875,1150]];
window.draw=t=>{
  let k=-1;START.forEach((s,i)=>{if(t>=s)k=i});if(t>=Q.wall-.12)k=6;if(t>=Q.which-.1)k=7;if(t>=Q.meet-.1)k=8;
  let h='',flash=0,burst=-1,cy=800,glow='#c4527e',ac=A,by=800;
  ALL.forEach(e=>put(e,0,0,1,{o:0}));
  const g=$('paw').getContext('2d');g.clearRect(0,0,1080,1920);
  const pulse=1+.012*Math.exp(-(((t-BEAT.offset)%BEAT.period+BEAT.period)%BEAT.period)*9);
  const shake=x=>{const a=hit(t,x,.28)*16;return[Math.sin(t*95)*a,Math.cos(t*83)*a]};
  if(k<0){
    GRID.forEach(([x,y],i)=>{const u=io(p(t,FLIP[i]-.12,.3)),e=u<.5?OLD[i]:CAT[i],ry=u<.5?u*180:(u-1)*180,j=hit(t,FLIP[i]+.1,.35),wob=t>Q.taking?Math.sin(t*16+i*1.7)*2.6:0;
      put(e,x,y,296*(1+j*.1)*pulse,{ry,rot:[-2,1.2,2,1.5,-1.5,-2][i]+wob,z:2+i,glow:.2+j,col:'#ffd6a0'})});
    if(t<Q.taking-.06){h+=T('WHAT IF EVERY',150,74);h+=T('TAROT CARD',228,130,{cls:'grad',style:grad(A,B)+'padding:6px 0;letter-spacing:-.02em'});
      if(t<Q.uhoh-.05)h+=T('was a CAT?',1450,150,{...pop(t,Q.cat-.12),style:SH});else h+=T('Uh oh…',1450,150,{...pop(t,Q.uhoh),r:-4,style:SH})}
    else{h+=T("THEY'RE",150,90,pop(t,Q.taking));h+=T('TAKING OVER',240,140,{...pop(t,Q.taking+.18),cls:'grad',style:grad(A,B)+'padding:6px 0;letter-spacing:-.03em'});h+=T('SEND TREATS!',1450,120,{...pop(t,Q.taking+.35),style:SH+'color:'+A})}
    TRAIL.forEach(([x,y,r],i)=>{const a=p(t,Q.uhoh+i*.1,.07)*(1-p(t,START[0]-.15,.15));if(a>0)pawprint(g,x,y,62*mix(1.5,1,a),r,'#2a1030',a*.82)});
    flash=hit(t,Q.cat,.2)*.35;burst=t-Q.cat;
  }else if(k<6){
    const c=CARDS[k],n=k+1,s=START[k],h0=SWAT[k],dir=k%2?-1:1,la=Q['c'+n+'a'],lb=Q['c'+n+'b'],[fx,fy,fz]=c.face;glow=c.glow;ac=c.a;by=790;
    const [sx,sy]=shake(h0);
    // cat card waits behind, then jumps forward when the classic card is knocked away
    const up=back(p(t,h0,.34)),z1=io(p(t,lb-.1,.26)),zoom=mix(1,fz,z1)*(1+.03*p(t,lb,2));
    if(t>=h0-.02)put(CAT[k],540+sx,790+sy,mix(500,600,up)*(1+hit(t,lb+.1,.35)*.05)*pulse,{rot:Math.sin((t-h0)*2.1)*1.3+hit(t,lb,.4)*Math.sin(t*50)*1.6,z:4,glow:.9,col:c.a,zoom,fx,fy});
    if(k){const q=p(t,s-.02,.28);if(q<1)put(CAT[k-1],540,790+out(q)*1700,600,{rot:q*14*dir,z:5,zoom:CARDS[k-1].face[2],fx:CARDS[k-1].face[0],fy:CARDS[k-1].face[1]})}
    const drop=back(p(t,s+(k?.04:0),.3)),f=Math.max(0,t-h0);
    put(OLD[k],540-dir*(f*2100),mix(-700,790,drop)-f*500+f*f*3300,600,{rot:-dir*f*230+Math.sin(t*3)*.8,z:8,glow:.35,col:'#ffd27a'});
    swat(g,t,h0,dir,k);
    const nm=pop(t,s+.1),ns=c.name.length>14?80:c.name.length>11?92:108;
    h+='<div class="t" style="top:148px;opacity:'+nm.o+';transform:scale('+nm.s+');font-size:'+ns+'px;'+'"><span style="display:inline-block;vertical-align:middle;width:100px;height:100px;line-height:100px;border-radius:50px;font-size:64px;color:#3a1238;margin-right:20px;background:linear-gradient(135deg,#fff0d8,#ffb48f)">'+n+'</span><span class="grad" style="vertical-align:middle;'+grad('#fff6e0',c.a)+'">'+c.name+'</span></div>';
    const lv=1-p(t,(START[k+1]??Q.wall-.12)-.08,.08),a=pop(t,la-.03),b=pop(t,lb-.03);
    h+=T(c.l1,1325,size(c.l1,112),{o:a.o*lv,s:a.s,style:SH});
    h+=T(c.l2,1465,size(c.l2,124),{o:b.o*lv,s:b.s*(1+hit(t,lb+.1,.3)*.08),style:SH+'color:'+c.a});
    flash=hit(t,h0,.18)*.45;burst=t-h0;
  }else if(k===6){
    // a wall of cats scrolls past in four columns, alternating direction
    const s=Q.wall-.12,u=t-s,sp=1.3*(1+u*.15);glow='#b84a7a';
    W.forEach((e,i)=>{const col=i%4,row=Math.floor(i/4),H=436*5,d=col%2?1:-1;let y=((row*436+d*u*330*sp+col*110)%H+H)%H-200;put(e,142+col*265,y,250,{rot:[-1.5,1,-1,1.5][col],z:2,o:p(t,s,.1)})});
    if(u<.3)put(CAT[5],540,790+out(p(t,s,.28))*1700,600,{rot:p(t,s,.28)*14,z:6,zoom:CARDS[5].face[2],fx:CARDS[5].face[0],fy:CARDS[5].face[1]});
    const pn='<div style="left:70px;top:640px;width:940px;height:520px;border-radius:60px;background:rgba(58,14,58,.9);box-shadow:0 30px 80px rgba(0,0,0,.5);z-index:1;transform:scale('+back(p(t,s+.05,.3))+')"></div>';
    h+=pn+'<div style="inset:0;z-index:2">'+T('78',670,270,{...pop(t,s+.1),cls:'grad',style:grad(A,B)+'padding:4px 0;letter-spacing:-.04em'})+T(t<Q.run-.05?'tarot cards':'ALL run by cats',985,t<Q.run-.05?120:108,pop(t,t<Q.run-.05?s+.2:Q.run))+'</div>';
    flash=hit(t,s,.2)*.35;
  }else{
    const s=Q.which-.1,end=k===8;glow='#b84a7a';
    GRID.forEach(([x,y],i)=>{const a=back(p(t,s+i*.06,.38)),j=hit(t,Q.comment+i*.1,.45);if(t<s+i*.06)return;const yy=y-20;
      put(CAT[i],mix(540,x,a),mix(2400,yy,a)+Math.sin(t*2.3+i)*5,290*(1+j*.08)*pulse,{rot:[-2.5,0,2.5,2,-1.5,-2][i]+Math.sin(t*1.8+i)*.7,z:3+i,glow:.3+j*.8,col:CARDS[i].a});
      h+=badge(i+1,x-122,yy-206,46,a*(1+j*.35))});
    if(!end){const q=t<Q.comment-.05;h+=T(q?'WHICH ONE IS':'COMMENT',150,q?84:84,pop(t,q?s+.05:Q.comment));h+=T(q?'YOUR CAT?':'1 to 6 👇',235,140,{...pop(t,q?s+.15:Q.comment+.1),cls:q?'grad':'',style:q?grad(A,B)+'padding:6px 0':''})}
    else{h+=T('MEET THE',150,84,pop(t,Q.meet));h+=T('WHIMSICAL CATS',240,116,{...pop(t,Q.meet+.12),cls:'grad',style:grad(A,B)+'padding:6px 0;letter-spacing:-.02em'})}
    h+=T('celestialatlas.app',1430,100,{...pop(t,Q.url-.05),style:SH});h+=T('On Google Play and the web',1560,44,{o:p(t,Q.url+.2,.2),style:'font-weight:700;color:#ffe6d6'});
    flash=hit(t,s,.2)*.3;
  }
  $('txt').innerHTML=h;$('flash').style.opacity=flash;
  $('rays').style.opacity=.13+(k>=0&&k<6?hit(t,SWAT[k],.5)*.2:0);$('rays').style.transform='rotate('+t*14+'deg)';
  const b=$('bg').getContext('2d');b.globalAlpha=1;b.fillStyle='#2a1030';b.fillRect(0,0,1080,1920);
  const gr=b.createRadialGradient(540,cy,0,540,cy,1150);gr.addColorStop(0,glow);gr.addColorStop(.7,glow+'66');gr.addColorStop(1,glow+'11');b.fillStyle=gr;b.fillRect(0,0,1080,1920);
  for(const[x,y,r,ro]of PRINTS)pawprint(b,x,((y-t*46)%2050+2050)%2050-70,r,ro,'#fff',.11);b.globalAlpha=1;
  const lg=b.createLinearGradient(0,1150,0,1920);lg.addColorStop(0,'rgba(34,8,40,0)');lg.addColorStop(.5,'rgba(34,8,40,.6)');lg.addColorStop(1,'rgba(34,8,40,.88)');b.fillStyle=lg;b.fillRect(0,1150,1080,770);
  const l2=b.createLinearGradient(0,0,0,400);l2.addColorStop(0,'rgba(34,8,40,.8)');l2.addColorStop(1,'rgba(34,8,40,0)');b.fillStyle=l2;b.fillRect(0,0,1080,400);
  const c=$('c').getContext('2d');c.clearRect(0,0,1080,1920);
  if(burst>=0&&burst<1.2){const q=out(burst/1.2);for(const[a,v,r,m]of SPARK){const d=330+q*640*v,x=540+Math.cos(a)*d,y=by+Math.sin(a)*d*1.25;
    if(m<.4)pawprint(c,x,y,r*1.7,a+burst*2,m<.2?'#fff':ac,1-burst/1.2);else{c.globalAlpha=1-burst/1.2;c.fillStyle=m<.7?'#fff':ac;c.save();c.translate(x,y);c.rotate(burst*3+a);c.beginPath();for(let j=0;j<8;j++){const rr=j%2?r*.42:r*1.7;c.lineTo(Math.cos(j*Math.PI/4)*rr,Math.sin(j*Math.PI/4)*rr)}c.fill();c.restore()}}}
  c.globalAlpha=1;
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
FLIP.forEach((x) => fx.snap(x + 0.02, 0.4));
fx.boom(Q.cat);
for (let i = 0; i < 12; i++) fx.snap(Q.uhoh + i * 0.1, 0.22);
SWAT.forEach((h, i) => {
  fx.whoosh(START[i] - 0.05, 0.28, 0.35);
  fx.whoosh(h - 0.28, 0.3, 0.6);
  fx.snap(h, 0.7);
  fx.boom(h);
  fx.whoosh(h + 0.05, 0.45, 0.35);
});
fx.whoosh(Q.wall - 0.25, 0.5, 0.5);
fx.boom(Q.wall, false);
fx.whoosh(Q.which - 0.25);
fx.boom(Q.which);

await build({ dir: DIR, html, timing, fx, coverAt: Q.uhoh - 0.1 });
