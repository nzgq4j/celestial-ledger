// "Pick a card" TikTok video: three face-down cards, a countdown, then each card flips to its
// message, a bonus card for anyone who couldn't choose, and a closing screen.
// Every frame is drawn from HTML at an exact time in Chromium, so motion follows the spoken words.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, cards/ (art from the app's decks).
// 1080 x 1920, 30 fps, H.264 + AAC. Output: <folder>/video.mp4 and cover.png
// Usage: node docs/social/tiktok/tools/video-pick-a-card.mjs [--still seconds,seconds dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(HERE, "../posts/pick-a-card");
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const { chromium } = createRequire(path.join(APP, "package.json"))(
  "playwright",
);
const FPS = 30,
  WORKERS = 4;

// ---- timing: spoken lines -> output time ------------------------------------------------
// Each line is [id, start, end, pause after]; "marks" are single words inside a line.
const TIMING = JSON.parse(
  fs.readFileSync(path.join(DIR, "timing.json"), "utf8"),
);
const { tempo, lines, marks, lead, tail } = TIMING;
const AIR = 0.05; // kept either side of a line
const seg = [];
const cue = {};
let acc = lead;
for (const [k, [id, s, e, pause]] of lines.entries()) {
  // never past the midpoint to the neighbouring line
  const a = Math.max(0, s - AIR, k ? (lines[k - 1][2] + s) / 2 : 0),
    b = Math.min(
      e + AIR,
      k + 1 < lines.length ? (e + lines[k + 1][1]) / 2 : 1e9,
    );
  cue[id] = acc + (s - a) / tempo;
  cue[`${id}End`] = acc + (e - a) / tempo;
  for (const [m, at] of Object.entries(marks))
    if (at >= s && at <= e) cue[m] = acc + (at - a) / tempo;
  seg.push([a, b, acc]);
  acc += (b - a) / tempo + pause;
}
const TOTAL = Math.round((acc + tail) * FPS) / FPS;

// ---- page -------------------------------------------------------------------------------
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (w) =>
  `@font-face{font-family:'Work Sans';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(APP, `node_modules/@fontsource/work-sans/files/work-sans-latin-${w}-normal.woff2`))}) format('woff2');}`;
const img = (f) => `data:image/webp;base64,${b64(path.join(DIR, "cards", f))}`;
const CARDS = [
  {
    n: "1",
    back: img("1-back.webp"),
    face: img("1-the-star.webp"),
    name: "THE STAR",
    a: "#ffe27a",
    b: "#ffb02e",
    glow: "#2f6bff",
    big: "Hope is back!",
    small: "You can trust good things again.",
  },
  {
    n: "2",
    back: img("2-back.webp"),
    face: img("2-strength.webp"),
    name: "STRENGTH",
    a: "#ffd23f",
    b: "#ff5a36",
    glow: "#ff5a2e",
    big: "Don't force it.",
    small: "Your calm is your superpower.",
  },
  {
    n: "3",
    back: img("3-back.webp"),
    face: img("3-wheel-of-fortune.webp"),
    name: "WHEEL OF FORTUNE",
    a: "#8af3ff",
    b: "#c77dff",
    glow: "#a03cff",
    big: "Change is in motion!",
    small: "Your luck is shifting. Roll with it!",
  },
  {
    n: "?",
    back: img("4-back.webp"),
    face: img("4-the-fool.webp"),
    name: "THE FOOL",
    a: "#ffd9a0",
    b: "#ff8fb1",
    glow: "#ff6f9c",
    big: "Brand new beginning!",
    small: "Take the leap.",
  },
];
const HTML = `<!doctype html><html><head><style>${font(700)}${font(900)}
html,body{margin:0;background:#0d0a27}
#s{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;font-weight:900;color:#fff;
  background:linear-gradient(180deg,#2a1c6e 0%,#1a1240 50%,#0d0a27 100%)}
#s div{position:absolute;box-sizing:border-box}
#glow,#rays,canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
#rays{left:-1000px!important;top:-800px;width:3080px;height:3080px;-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 55%)}
.card{width:600px;height:960px;left:0;top:0;transform-origin:50% 50%}
.card img{position:absolute;inset:0;width:600px;height:960px;border-radius:26px}
.t{left:0;width:1080px;text-align:center;white-space:nowrap;line-height:1}
.grad{-webkit-background-clip:text!important;color:transparent}
.badge{width:120px;height:120px;border-radius:60px;text-align:center;line-height:120px;font-size:76px;color:#1a1240}
</style></head><body><div id="s"><div id="glow"></div><div id="rays"></div><canvas id="c" width="1080" height="1920"></canvas>
<div id="cards"></div><div id="txt"></div><div id="flash" style="inset:0;background:#fff"></div>
<div class="t grad" style="top:84px;font-size:32px;letter-spacing:.42em;text-indent:.42em;background:linear-gradient(90deg,#ffc253,#ff9130)">CELESTIAL ATLAS</div>
</div><script>
const CARDS=${JSON.stringify(CARDS)},Q=${JSON.stringify(cue)},TOTAL=${TOTAL};
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,s,d)=>cl((t-s)/d),out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const mix=(a,b,k)=>a+(b-a)*k;
const hit=(t,s,d=.35)=>t<s?0:Math.exp(-(t-s)*4/d)*(t-s<d*2?1:0); // decaying pulse
const cardEl=CARDS.map(c=>{const d=document.createElement('div');d.className='card';
  d.innerHTML='<img src="'+c.back+'"><img src="'+c.face+'">';$('cards').append(d);return d});
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const STARS=Array.from({length:110},()=>[rnd()*1080,rnd()*1920,1+rnd()*2.6,.25+rnd()*.6,rnd()*6.3,14+rnd()*40]);
const SPARK=Array.from({length:70},()=>[rnd()*6.283,.35+rnd()*.65,3+rnd()*9,rnd()]);
const grad=(a,b)=>'background:linear-gradient(90deg,'+a+','+b+');';
// place(i,{x,y,w,turn,rot,face,o}) : centre x,y, width w, turn 0 = back showing, 1 = face showing
function place(i,{x,y,w,turn=0,rot=0,o=1,z=1,glow=0,col='#fff'}){const e=cardEl[i];if(o<=0){e.style.display='none';return}
  const a=turn*Math.PI,c=Math.cos(a),face=c<0,k=w/600;e.style.display='block';e.style.zIndex=z;e.style.opacity=o;
  const lift=1+Math.sin(a)*.1;
  e.style.transform='translate('+(x-300)+'px,'+(y-480)+'px) rotate('+rot+'deg) scale('+k*lift+') perspective(1800px) rotateY('+(face?(turn-1)*180:turn*180)+'deg)';
  e.children[0].style.visibility=face?'hidden':'visible';e.children[1].style.visibility=face?'visible':'hidden';
  e.style.filter='brightness('+(1+Math.sin(a)*.35)+') drop-shadow(0 '+18/k+'px '+30/k+'px rgba(0,0,0,.55))'+(glow>0.01?' drop-shadow(0 0 '+(50*glow/k)+'px '+col+')':'')}
const T=(html,top,size,{o=1,s=1,y=0,style='',cls='',rot=0}={})=>o<=0?'':'<div class="t '+cls+'" style="top:'+top+'px;font-size:'+size+'px;opacity:'+o+';transform:translateY('+y+'px) scale('+s+') rotate('+rot+'deg);'+style+'">'+html+'</div>';
const pop=(t,at,d=.28)=>({o:p(t,at,.08),s:mix(.55,1,back(p(t,at,d)))});
const badge=(n,x,y,a,b,s=1)=>s<=0?'':'<div class="badge" style="left:'+(x-60)+'px;top:'+(y-60)+'px;transform:scale('+s+');background:linear-gradient(135deg,'+a+','+b+');box-shadow:0 0 40px '+b+'99">'+n+'</div>';
const X=[186,540,894];
const REVEAL=[['n1','c1b','c1c'],['n2','c2b','c2c'],['n3','c3b','c3c'],['n4','c4b','c4c']];
const start=[Q.flip,Q.c2-.24,Q.c3-.24,Q.undecided-.1,Q.comment-.1]; // scene starts
window.draw=t=>{
  const scene=t<start[0]?-1:t<start[1]?0:t<start[2]?1:t<start[3]?2:t<start[4]?3:4;
  let h='',flash=0,burst=-1,cy=760,col=['#6a3fd0'],ray=.10;
  CARDS.forEach((_,i)=>place(i,{o:0}));
  if(scene===-1){
    const cd=[Q.three,Q.two,Q.one],n=cd.findLastIndex(x=>t>=x),counting=n>=0&&t<Q.locked;
    const tick=Math.max(...cd.map(x=>hit(t,x,.4)));
    const says=[Q.w1,Q.w2,Q.w3];
    X.forEach((x,i)=>{const jump=t>=says[i]&&t<says[i]+.42?Math.sin((t-says[i])/.42*Math.PI):0;
      const inn=back(p(t,-.32+i*.06,.5)); // already on screen at t = 0
      const shake=t>Q.dont&&t<Q.three?Math.sin(t*42+i*2)*1.6:0;
      const lock=p(t,Q.locked,.25);
      place(i,{x,y:mix(1500,905,inn)-jump*70+Math.sin(t*2.4+i*1.3)*9,w:322*(1+jump*.14+tick*.07),rot:(i-1)*3.2+shake+Math.sin(t*1.7+i)*.8,z:jump?5:1,
        glow:.25+jump+tick*.8+lock*.7,col:CARDS[i].b,o:1})});
    X.forEach((x,i)=>{const j=hit(t,says[i],.5);h+=badge(i+1,x,1255,CARDS[i].a,CARDS[i].b,1+j*.45+tick*.12)});
    if(!counting&&t<Q.dont){h+=T('STOP SCROLLING',235,60,{style:'letter-spacing:.12em;color:#e8deff',o:1});
      const s=1+Math.sin(t*7)*.018;h+=T('PICK A CARD',330,158,{s,cls:'grad',style:grad('#ffe27a','#ff8a2e')+'letter-spacing:-.02em;padding:10px 0'});
      h+=T('1, 2 or 3?',1385,92,pop(t,Q.w1-.05))}
    else if(!counting&&t<Q.three){h+=T("DON'T",235,130,pop(t,Q.dont));h+=T('OVERTHINK IT',375,132,{...pop(t,Q.dont+.12),cls:'grad',style:grad('#ffe27a','#ff8a2e')+'padding:8px 0'});
      h+=T('Go with your gut.',1385,76,pop(t,Q.dont+.25))}
    else if(counting){const u=(t-cd[n]);h+=T(String(3-n),205,380,{o:1,s:mix(1.9,1,out(cl(u/.18))),cls:'grad',style:grad(CARDS[2-n].a,CARDS[2-n].b)+'padding:0 0 20px'});
      flash=hit(t,cd[n],.2)*.35}
    else{h+=T('LOCKED IN?',300,160,{...pop(t,Q.locked),cls:'grad',style:grad('#ffe27a','#ff8a2e')+'padding:10px 0'})}
    col=['#6a3fd0'];ray=.12+tick*.25;cy=905;
  }else if(scene<4){
    const i=scene,c=CARDS[i],[k0,k1,k2]=REVEAL[i],named=Q[k0],s0=start[i];
    // the card comes to the middle, then flips so the face lands as its name is spoken
    const land=named,fd=.42,turn=io(p(t,land-fd,fd));
    const arr=out(p(t,s0,.34)),leave=p(t,start[i+1]-.16,.16);
    const drift=Math.sin((t-land)*1.6)*1.3;
    const from=i<3?{x:X[i],y:905,w:322}:{x:540,y:2300,w:500};
    if(i===0)[1,2].forEach(j=>place(j,{x:X[j]+arr*900,y:905,w:322,rot:(j-1)*3.2+arr*30,o:1-arr}));
    if(i===1||i===2)from.x=i===1?1600:-500,from.y=760,from.w=600;
    const punch=hit(t,land,.4);
    place(i,{x:mix(from.x,540,arr)-(i%2?-1:1)*leave*1100,y:mix(from.y,780,arr)+Math.sin((t-land)*2)*7,w:mix(from.w,640,arr)*(1+punch*.07+p(t,land,6)*.05),turn,
      rot:mix((i%2?14:-14),drift*.6,arr)-(i%2?-1:1)*leave*18,glow:turn>.5?1:.45,col:c.b,z:4});
    const lo=1-leave;
    if(i<3)h+='<div class="t" style="top:'+150+'px;font-size:58px;opacity:'+lo*p(t,s0+.05,.12)+';letter-spacing:.02em">YOU PICKED <span style="display:inline-block;width:82px;height:82px;line-height:82px;border-radius:41px;color:#1a1240;margin-left:8px;background:linear-gradient(135deg,'+c.a+','+c.b+')">'+c.n+'</span></div>';
    else h+=T("COULDN'T CHOOSE?",146,78,{...pop(t,Q.undecided),cls:'grad',style:grad(c.a,c.b)+'padding:6px 0'});
    const nm=pop(t,land-.08),long=c.name.length>12;
    h+=T(c.name,1322,long?98:138,{o:nm.o*lo,s:nm.s,cls:'grad',style:grad(c.a,c.b)+'letter-spacing:-.02em;padding:6px 0'});
    const q1=pop(t,Q[k1]),q2=pop(t,Q[k2]);
    h+=T(c.big,1474,long?84:92,{o:q1.o*lo,s:q1.s});
    h+=T(c.small,1586,c.small.length>30?52:58,{o:q2.o*lo,s:q2.s,style:'font-weight:700;color:'+c.a});
    flash=t>=land-.04?hit(t,land-.04,.22)*.55:0;burst=t-land;col=[c.glow];ray=.12+p(t,land-.1,.15)*.2;cy=780;
  }else{
    const s0=start[4];
    h+=T('COMMENT',150,96,pop(t,Q.comment));
    h+=T('YOUR NUMBER',250,136,{...pop(t,Q.comment+.1),cls:'grad',style:grad('#ffe27a','#ff8a2e')+'letter-spacing:-.02em;padding:8px 0'});
    X.forEach((x,i)=>{const a=back(p(t,s0+i*.08,.42)),j=hit(t,Q.comment+.35+i*.16,.5);
      place(i,{x,y:mix(2300,745,a)+Math.sin(t*2.4+i*1.3)*7,w:322*(1+j*.08),turn:1,rot:(i-1)*3+Math.sin(t*1.7+i)*.7,glow:.35+j*.6,col:CARDS[i].b});
      h+=badge(i+1,x,1080,CARDS[i].a,CARDS[i].b,a*(1+j*.35))});
    h+=T('Your card of the day',1230,68,pop(t,Q.free-.25));
    h+=T('FREE',1305,210,{...pop(t,Q.free),cls:'grad',style:grad('#ffc253','#ff9130')+'letter-spacing:-.02em;padding:6px 0'});
    h+=T('celestialatlas.app',1550,86,pop(t,Q.url));
    h+=T('On Google Play and the web',1660,42,{o:p(t,Q.url+.2,.2),style:'font-weight:700;color:#e8deff'});
    flash=hit(t,s0,.2)*.3;col=['#ff7a3d'];ray=.16;cy=745;
  }
  $('txt').innerHTML=h;$('txt').style.zIndex=9;$('cards').style.zIndex=4;$('flash').style.zIndex=20;$('flash').style.opacity=flash;
  $('glow').style.background='radial-gradient(75% 45% at 50% '+cy/19.2+'%, '+col[0]+' 0%, transparent 72%), radial-gradient(60% 30% at 85% 100%, #7a2a6a 0%, transparent 70%)';
  $('rays').style.top=(cy-1540)+'px';$('rays').style.opacity=ray;$('rays').style.transform='rotate('+t*14+'deg)';
  $('rays').style.background='repeating-conic-gradient(#fff 0deg 7deg, transparent 9deg 18deg, #fff 20deg)';
  const g=$('c').getContext('2d');g.clearRect(0,0,1080,1920);
  for(const[x,y,r,o,ph,v]of STARS){g.globalAlpha=o*(.65+.35*Math.sin(t*3+ph));g.fillStyle='#fff';g.beginPath();g.arc(x,((y-t*v)%1920+1920)%1920,r,0,7);g.fill()}
  if(burst>=0&&burst<1.3){const k=out(burst/1.3),c=CARDS[scene];for(const[a,v,r,m]of SPARK){const d=330+k*620*v,x=540+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.25;
    g.globalAlpha=(1-burst/1.3);g.fillStyle=m<.33?'#fff':m<.66?c.a:c.b;g.save();g.translate(x,y);g.rotate(burst*3+a);const q=r*(1.4-k*.6);
    g.beginPath();for(let j=0;j<8;j++){const rr=j%2?q*.42:q*1.7;g.lineTo(Math.cos(j*Math.PI/4)*rr,Math.sin(j*Math.PI/4)*rr)}g.fill();g.restore()}}
  g.globalAlpha=1;
};
</script></body></html>`;

const browser = await chromium.launch();
const newPage = async () => {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(HTML, { waitUntil: "load" });
  await pg.evaluate(async () => {
    await Promise.all([...document.images].map((i) => i.decode()));
    window.draw(0);
    await document.fonts.ready;
  });
  return pg;
};
const shot = async (pg, t, file, type = "jpeg") => {
  await pg.evaluate((x) => window.draw(x), t);
  await pg.screenshot({
    path: file,
    type,
    ...(type === "jpeg" ? { quality: 95 } : {}),
  });
};
const st = process.argv.indexOf("--still");
if (st > 0) {
  const pg = await newPage();
  const list = process.argv[st + 1].split(",").map(Number);
  for (const [k, t] of list.entries())
    await shot(
      pg,
      t,
      path.join(process.argv[st + 2], `${String(k).padStart(2, "0")}.jpg`),
    );
  await browser.close();
  console.log(TOTAL, JSON.stringify(cue));
  process.exit(0);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pick-a-card-"));
const N = Math.round(TOTAL * FPS);
let next = 0;
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    const pg = await newPage();
    while (next < N) {
      const f = next++;
      await shot(
        pg,
        f / FPS,
        path.join(tmp, `${String(f).padStart(5, "0")}.jpg`),
      );
    }
  }),
);
const cover = await newPage();
await shot(cover, cue.w1 - 0.06, path.join(DIR, "cover.png"), "png");
await browser.close();

// ---- sound effects, made here: whoosh, card snap with a low hit, countdown ticks ----------
const SR = 48000;
const fx = new Float32Array(Math.ceil(TOTAL * SR));
let rs = 11;
const noise = () => ((rs = (rs * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (at, len, fn) => {
  const s0 = Math.round(at * SR);
  for (let k = 0; k < len * SR; k++)
    if (s0 + k >= 0 && s0 + k < fx.length)
      fx[s0 + k] += fn(k / SR, k / SR / len);
};
const whoosh = (at) => {
  let lp = 0;
  add(at, 0.36, (_, u) => {
    const cut = 0.03 + 0.22 * Math.sin(Math.PI * u);
    lp += cut * (noise() - lp);
    return lp * Math.sin(Math.PI * u) ** 2 * 0.55;
  });
};
const land = (at) => {
  add(at, 0.03, (t) => noise() * Math.exp(-t * 160) * 0.35);
  let ph = 0;
  add(at, 0.45, (t) => {
    ph += (2 * Math.PI * (48 + 90 * Math.exp(-t * 22))) / SR;
    return Math.sin(ph) * Math.exp(-t * 8) * 0.5;
  });
  [1567.98, 1975.53, 2349.32, 3135.96].forEach((f, k) =>
    add(
      at + 0.03 + k * 0.05,
      0.7,
      (t) => Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7) * 0.07,
    ),
  );
};
const tick = (at, f) =>
  add(
    at,
    0.25,
    (t) => Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 18) * 0.28,
  );
tick(cue.three, 659);
tick(cue.two, 784);
tick(cue.one, 988);
for (const k of ["n1", "n2", "n3", "n4"]) {
  const l = cue[k];
  whoosh(l - 0.4);
  land(l - 0.04);
}
whoosh(cue.comment - 0.2);
const wav = Buffer.alloc(44 + fx.length * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + fx.length * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(fx.length * 2, 40);
fx.forEach((v, k) =>
  wav.writeInt16LE(
    Math.round(Math.max(-1, Math.min(1, v)) * 32767),
    44 + k * 2,
  ),
);
fs.writeFileSync(path.join(tmp, "fx.wav"), wav);

// ---- mix and encode ---------------------------------------------------------------------
const D = TOTAL.toFixed(3);
const parts = seg.map(
  ([a, b, at], k) =>
    `[1:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS,atempo=${tempo},afade=t=in:d=0.015,adelay=${Math.round(at * 1000)}:all=1[s${k}]`,
);
parts.push(
  `${seg.map((_, k) => `[s${k}]`).join("")}amix=inputs=${seg.length}:duration=longest:normalize=0,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=${D},asplit=2[vk][vm]`,
  `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-21:TP=-3:LRA=7,aresample=48000,atrim=0:${D}[mn]`,
  `[mn][vk]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=300[md]`,
  `[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.55[fx]`,
  `[md][vm][fx]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.84:level=0,atrim=0:${D},afade=t=out:st=${(TOTAL - 0.9).toFixed(3)}:d=0.9[aout]`,
);
await new Promise((ok, no) =>
  spawn(
    "ffmpeg",
    [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", path.join(tmp, "%05d.jpg")],
      ...["-i", path.join(DIR, "voiceover.mp3")],
      ...["-i", path.join(DIR, "music.mp3")],
      ...["-i", path.join(tmp, "fx.wav")],
      ...["-filter_complex", parts.join(";"), "-map", "0:v", "-map", "[aout]"],
      ...["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"],
      ...["-colorspace", "bt709", "-color_primaries", "bt709"],
      ...["-color_trc", "bt709", "-color_range", "tv"],
      ...["-c:v", "libx264", "-preset", "medium", "-crf", "22", "-r", "30"],
      ...["-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", D],
      ...["-movflags", "+faststart", path.join(DIR, "video.mp4")],
    ],
    { stdio: "inherit" },
  ).on("exit", (c) => (c ? no(new Error(`ffmpeg exit ${c}`)) : ok())),
);
fs.rmSync(tmp, { recursive: true });
const secs = execFileSync("ffprobe", [
  ...["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0"],
  path.join(DIR, "video.mp4"),
]).toString();
console.log("done:", path.join(DIR, "video.mp4"), secs.trim(), "s");
