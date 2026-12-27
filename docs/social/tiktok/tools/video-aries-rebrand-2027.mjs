// "Aries: The 2027 Rebrand" TikTok video: the year for Aries told as a brand launch in four phases.
// New Aries stays pixelated until the Full Moon in Aries. Dates come from data/sky-2027.json, in US Eastern time.
// Inputs: voiceover.mp3, music.mp3, timing.json and art/ in the post folder; the cast in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-aries-rebrand-2027.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "aries-rebrand-2027");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;

// ---- dates from the engine's output --------------------------------------------------------
const sky = JSON.parse(
  fs.readFileSync(path.join(POSTS, "../data/sky-2027.json"), "utf8"),
);
const day = (row, what) => {
  if (!row) throw new Error(`not in sky-2027.json: ${what}`);
  return new Date(row.date.replace(" UTC", "Z").replace(" ", "T"))
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "America/New_York",
    })
    .toUpperCase();
};
const station = (body, turns) =>
  day(
    sky.stations.find((s) => s.body === body && s.turns === turns),
    `${body} ${turns}`,
  );
const enters = (body, from, to) =>
  day(
    sky.ingresses.find(
      (i) => i.body === body && i.from === from && i.to === to,
    ),
    `${body} into ${to}`,
  );
const moon = (type) =>
  day(
    sky.lunations.find((l) => l.type === type && l.moon.endsWith("Aries")),
    `${type} in Aries`,
  );
for (const body of ["saturn", "neptune"])
  if (
    !sky.jan1[body].includes("Aries") ||
    sky.ingresses.some((i) => i.body === body)
  )
    throw new Error(`${body} is not in Aries all year`);
const eclipse = sky.eclipses.find((e) => e.type === "solar (total)");
if (!eclipse.sun.endsWith("Leo") || !sky.jan1.jupiter.includes("Leo"))
  throw new Error("eclipse or Jupiter is not in Leo");
const D = {
  mars: `${station("mars", "retrograde")} – ${station("mars", "direct")}`,
  season: enters("sun", "Pisces", "Aries"),
  newMoon: moon("New Moon"),
  jupiter: enters("jupiter", "Leo", "Virgo"),
  eclipse: day(eclipse, "total solar eclipse"),
  saturn: `${station("saturn", "retrograde")} – ${station("saturn", "direct")}`,
  fullMoon: moon("Full Moon"),
};
console.log(D);

const js = String.raw`
const D=${JSON.stringify(D)};
Object.assign(FACE,{old:[.5,.33],new:[.57,.33],quiet:[.51,.35],launch:[.54,.33],eclipse:[.49,.39],star:[.54,.335],saturn:[.52,.4],neptune:[.5,.38]});
const FIRE=['#ffd21f','#ff7a1c','#ff3b2f'],PH=['GO QUIET','LAUNCH DAY','GET LOUD','QUALITY CONTROL'];
// new Aries behind a mosaic of n columns
const mz=document.createElement('canvas'),mg=mz.getContext('2d');
function mosaic(n,z=1.08){const h=Math.round(n*16/9);mz.width=n;mz.height=h;mg.drawImage(I.new,0,0,n,h);g.save();g.imageSmoothingEnabled=false;g.translate(540,960);g.scale(z,z);g.drawImage(mz,-540,-960,1080,1920);g.restore()}
const cam=(n,t,at,{cy=800,z=1.04,len=4}={})=>shot(n,mix(z+.2,z,out(p(t,at-.05,.3)))+p(t,at,len)*.07+kick(t)*.01,{cy,rot:Math.sin(t*1.7)*.008});
const two=(a,ta,b,tb,t,{s=170,c1='#fff',c2=YE,y=1390}={})=>{word(a,540,y,s,{...pop(t,ta),col:c1});word(b,540,y+s,s,{...pop(t,tb),col:c2})};
// four step progress bar of the launch plan
function steps(t,n,at){const w=230,x0=540-(4*w+3*16)/2;for(let i=0;i<4;i++){const x=x0+i*(w+16);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.roundRect(x,150,w,16,8);g.fill();const f=i<n?1:i===n?out(p(t,at,.5)):0;if(f>0){g.fillStyle=YE;g.beginPath();g.roundRect(x,150,Math.max(16,w*f),16,8);g.fill()}}}
function phase(t,n,at,name,at2){steps(t,n,at);pill('PHASE '+(n+1),540,250,64,YE,INK,pop(t,at,.2,1.2));if(t>=at2-.05)word(name,540,410,n===3?150:200,pop(t,at2,.2,1.15))}
const dates=(d,what,at,at2,t)=>two(d,at,what,at2,t,{s:165,c1:YE,c2:'#fff'});
function tick(x,y,s,ok,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=ok?'#1fae4b':'#e0162f';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=20;g.beginPath();g.arc(0,0,s,0,7);g.fill();g.shadowColor='transparent';g.strokeStyle='#fff';g.lineWidth=s*.26;g.lineCap=g.lineJoin='round';g.beginPath();if(ok){g.moveTo(-s*.45,s*.02);g.lineTo(-s*.1,s*.38);g.lineTo(s*.48,-s*.36)}else{g.moveTo(-s*.36,-s*.36);g.lineTo(s*.36,s*.36);g.moveTo(s*.36,-s*.36);g.lineTo(-s*.36,s*.36)}g.stroke();g.restore()}
function check(t,y,s,ok,at,size=130){if(t<at-.05)return;const q=pop(t,at);tick(135,y,62,ok,back(p(t,at+.12,.22)));g.save();g.font="900 "+size+"px 'Work Sans'";const w=Math.min(800,g.measureText(s).width);g.restore();word(s,225+w/2,y,size,{...q,max:800})}
const split=(t,k=1)=>{g.save();g.beginPath();g.moveTo(-80,-80);g.lineTo(640,-80);g.lineTo(440,2000);g.lineTo(-80,2000);g.clip();g.filter='grayscale(.85) brightness(.85)';g.drawImage(I.old,-290,0,1130,2009);g.restore();g.save();g.beginPath();g.moveTo(640,-80);g.lineTo(1160,-80);g.lineTo(1160,2000);g.lineTo(440,2000);g.clip();g.drawImage(I.new,165,0,1130,2009);g.restore();g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(640,-80);g.lineTo(440,2000);g.stroke()};
const flash=(t,at,a=.85)=>{const k=1-p(t,at,.3);if(t>=at&&k>0){g.fillStyle='rgba(255,250,235,'+k*a+')';g.fillRect(-90,-90,1260,2100)}};
window.draw=t=>{
  base();
  if(t<0){split(0);shade(.35,.85);pill('OLD',235,330,64,'#fff',INK,{rot:-6});pill('NEW',850,330,64,YE,INK,{rot:6});word('ARIES',540,1240,300);word('THE 2027',540,1465,190,{col:YE});word('REBRAND',540,1650,215,{col:YE});brand();return}
  shake(t,['aries','reb','ph1','ph2','ph3','ph4','twist','reveal','s1','s2','s3'].reduce((a,k)=>a+hit(t,Q[k],.28)*13,0));
  if(t<Q.old-.05){
    cam('aries',t,-.3,{cy:760});speed(t,.35);bits(t,FIRE,{n:36,up:true});shade(.5,.7);
    if(t<Q.year-.05)word('ARIES!',540,1440,330,{...pop(t,-.1,.2,1.25),col:YE,rot:-3});else{word('2027 IS YOUR',540,1360,170,pop(t,Q.year));word('REBRAND!',540,1560,250,{...pop(t,Q.reb,.22,1.2),col:YE,rot:-2})}
  }else if(t<Q.new-.05){
    g.save();g.filter='grayscale(.75)';cam('old',t,Q.old,{cy:760});g.restore();shade(.55,.72);word('OLD ARIES',540,270,200,pop(t,Q.old));check(t,1400,'STARTS EVERYTHING',true,Q.starts);check(t,1570,'FINISHES NOTHING',false,Q.nothing)
  }else if(t<Q.plan-.05){
    mosaic(16,1.08+Math.sin(t*2)*.02);shade(.45,.5);word('NEW ARIES',540,270,200,{...pop(t,Q.new),col:YE});if(t>=Q.soon-.05){g.save();g.translate(540,1180);g.rotate(-.09);g.fillStyle=YE;g.fillRect(-760*out(p(t,Q.soon-.05,.2)),-120,1520,240);g.restore();word('COMING SOON',540,1180,165,{...pop(t,Q.soon),rot:-5.2,col:INK,lw:0})}
  }else if(t<Q.meet-.05){
    bg(['#ff6a3a','#7a0a12'],t);bits(t,FIRE,{n:26,up:true});sheet(540,930,940,1230,46,PAPER,back(p(t,Q.plan-.1,.3)),-2,()=>{txt('ARIES 2027',0,-490,74,'#c4142b',{al:'center'});txt('LAUNCH PLAN',0,-370,126,INK,{al:'center',max:840});PH.forEach((s,i)=>{const y=-180+i*195,k=p(t,Q.plan+.12+i*.11,.14);if(k<=0)return;g.save();g.globalAlpha=k;g.fillStyle='#c4142b';g.beginPath();g.arc(-350,y,58,0,7);g.fill();txt(String(i+1),-350,y+4,72,'#fff',{al:'center'});txt(s,-262,y+4,82,INK,{max:660});g.restore()})})
  }else if(t<Q.sat-.05){
    [['saturn',0],['neptune',540]].forEach(([n,x],i)=>tile(n,x,mix(i?1920:-1920,0,out(p(t,Q.meet-.1,.25))),540,1920,{z:1.08,ay:.42}));g.fillStyle='#fff';g.fillRect(534,-60,12,2040);shade(.5,.6);two('MEET',Q.meet,'YOUR TEAM!',Q.meet+.3,t,{s:210,y:1350})
  }else if(t<Q.nep-.05){
    cam('saturn',t,Q.sat,{cy:830,len:6});bits(t,['#ffe9b8','#fff'],{n:22,up:true});shade(.5,.6);word('SATURN',540,270,220,{...pop(t,Q.sat,.2,1.15),col:YE});if(t>=Q.sat2-.05&&t<Q.strict-.05)two('IN YOUR SIGN',Q.sat2,'ALL YEAR',Q.sat2+.45,t);else if(t<Q.build-.05){if(t>=Q.strict-.05)two('STRICT.',Q.strict,'LOVES A DEADLINE.',Q.dead,t)}else two('BUILD SOMETHING',Q.build,'THAT LASTS!',Q.lasts-.2,t);if(t>=Q.sat2-.05)pill('YOUR NEW BOSS',540,430,56,'#fff',INK,pop(t,Q.sat2))
  }else if(t<Q.ph1-.05){
    cam('neptune',t,Q.nep,{cy:830,len:6});bits(t,['#9fe8ff','#fff','#c7a6ff'],{n:30,up:true});shade(.5,.6);word('NEPTUNE',540,270,220,{...pop(t,Q.nep,.2,1.15),col:YE});if(t>=Q.nep2-.05)pill('YOUR ART DIRECTOR',540,430,56,'#fff',INK,pop(t,Q.nep2));if(t>=Q.nep2-.05&&t<Q.vision-.05)two('IN YOUR SIGN',Q.nep2,'ALL YEAR',Q.nep2+.75,t);else if(t<Q.dream-.05){if(t>=Q.vision-.05)word("SHE'S THE VISION!",540,1480,170,{...pop(t,Q.vision),rot:-2})}else two('DREAM UP A',Q.dream,'WHOLE NEW YOU!',Q.you-.15,t)
  }else if(t<Q.ph2-.05){
    cam('quiet',t,Q.ph1,{cy:900,z:1.14,len:7});shade(.65,.75);phase(t,0,Q.ph1,'GO QUIET',Q.quiet);
    if(t<Q.edit-.05){if(t>=Q.mars-.05)dates('MARS RETROGRADE',D.mars,Q.mars,Q.jan,t)}else if(t<Q.delete-.05)word('EDIT!',540,1480,280,pop(t,Q.edit,.15,1.2));else if(t<Q.noone-.05)word('DELETE!',540,1480,260,{...pop(t,Q.delete,.15,1.2),col:'#ff5a4d'});else word('TELL NO ONE!',540,1480,190,{...pop(t,Q.noone,.18,1.15),col:YE,rot:-3})
  }else if(t<Q.ph3-.05){
    cam('launch',t,Q.ph2,{cy:900,z:1.2,len:7});bits(t,PARTY,{n:46});shade(.55,.7);phase(t,1,Q.ph2,'LAUNCH DAY!',Q.launch);
    if(t<Q.apr-.05){if(t>=Q.season-.05)dates(D.season,'ARIES SEASON',Q.mar,Q.season,t)}else if(t<Q.sign-.05)dates(D.newMoon,'NEW MOON IN ARIES',Q.apr,Q.moon,t);else two('SIGN YOUR NAME',Q.sign,'ON IT!',Q.sign+.4,t)
  }else if(t<Q.plot-.05){
    cam('star',t,Q.ph3,{cy:900,z:1.2,len:7});bits(t,['#ffd21f','#fff6c2','#ff7a1c'],{n:44});shade(.55,.7);phase(t,2,Q.ph3,'GET LOUD!',Q.loud);
    if(t<Q.seen-.05){if(t>=Q.jup-.05)dates('JUPITER IN LEO','UNTIL '+D.jupiter,Q.jup,Q.until,t)}else if(t<Q.fun-.05)word('BE SEEN!',540,1480,250,pop(t,Q.seen,.15,1.2));else if(t<Q.stage-.05)word('HAVE FUN!',540,1480,250,{...pop(t,Q.fun,.15,1.2),col:'#ffb52e'});else word('TAKE THE STAGE!',540,1480,180,{...pop(t,Q.stage,.18,1.15),col:YE,rot:-3})
  }else if(t<Q.ph4-.05){
    cam('eclipse',t,Q.plot,{cy:900,z:1.12,len:7});speed(t,.25,760);bits(t,['#ffe9b8','#ffd21f'],{n:26,up:true});shade(.35,.88);if(t<Q.aug-.05)word('PLOT TWIST!',540,1470,240,{...pop(t,Q.twist,.2,1.25),col:YE,rot:-4});else if(t<Q.spot-.05){word(D.eclipse,540,1330,230,{...pop(t,Q.aug),col:YE});word('TOTAL SOLAR ECLIPSE',540,1500,150,pop(t,Q.ecl));word('IN LEO',540,1645,150,pop(t,Q.ecl+.8))}else two('BRAND NEW',Q.spot,'SPOTLIGHT!',Q.spot+.35,t,{s:200})
  }else if(t<Q.oct-.05){
    cam('saturn',t,Q.ph4,{cy:930,z:1.22,len:6});shade(.7,.7);phase(t,3,Q.ph4,'QUALITY CONTROL',Q.qc);
    if(t<Q.fix-.05){if(t>=Q.satr-.05)dates('SATURN RETROGRADE',D.saturn,Q.satr,Q.nine-.1,t)}else{word('FIX THE',540,1390,190,pop(t,Q.fix));word('WOBBLY BITS!',540,1570,190,{...pop(t,Q.fix+.25),col:YE,rot:Math.sin(t*22)*4})}
  }else if(t<Q.reveal-.02){
    const n=Math.round(mix(16,54,p(t,Q.full,Q.reveal-Q.full)));mosaic(n,1.05+p(t,Q.oct,3)*.06);shade(.55,.65);steps(t,4,0);word(D.fullMoon,540,330,300,{...pop(t,Q.oct,.2,1.2),col:YE});if(t>=Q.full-.05)two('FULL MOON',Q.full,'IN ARIES',Q.full+.4,t,{s:190,y:1370})
  }else if(t<Q.so-.05){
    cam('new',t,Q.reveal,{cy:800,len:8});bits(t,FIRE.concat('#fff6c2'),{n:54});shade(.5,.78);if(t<Q.newa-.05)two('THE BIG',Q.rev,'REVEAL!',Q.reveal,t,{s:230,y:1350});else{word('NEW ARIES',540,270,200,{...pop(t,Q.newa),col:YE});check(t,1340,'STARTS IT.',true,Q.s1,150);check(t,1500,'FINISHES IT.',true,Q.s2,150);check(t,1660,'OWNS IT.',true,Q.s3,150)}flash(t,Q.reveal-.02)
  }else if(t<Q.cta-.06){
    split(t);shade(.4,.2);g.fillStyle='rgba(15,8,20,.92)';g.fillRect(-60,1090,1200,430);pill('OLD',235,330,60,'#fff',INK,{rot:-6});pill('NEW',850,330,60,YE,INK,{rot:6});if(t<Q.tell-.05)two('WHAT ARE YOU',Q.so,'REBRANDING?',Q.so+.4,t,{y:1215});else two('TELL ME IN',Q.tell,'THE COMMENTS!',Q.tell+.3,t,{y:1215})
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.aries, false);
fx.boom(Q.reb);
fx.whoosh(Q.old - 0.2, 0.3);
fx.snap(Q.starts, 0.9);
fx.boom(Q.nothing, false);
fx.whoosh(Q.new - 0.2, 0.3);
fx.boom(Q.soon, false);
for (let i = 0; i < 4; i++) fx.snap(Q.plan + 0.12 + i * 0.11, 0.8);
for (const k of ["meet", "sat", "nep"]) fx.whoosh(Q[k] - 0.22, 0.32);
fx.chime(Q.nep, 0.05);
for (const k of ["ph1", "ph2", "ph3", "ph4"]) {
  fx.whoosh(Q[k] - 0.25, 0.32);
  fx.boom(Q[k], k !== "ph1");
}
for (const k of ["edit", "delete", "noone", "seen", "fun", "stage", "fix"])
  fx.snap(Q[k], 1);
fx.boom(Q.launch);
fx.whoosh(Q.plot - 0.2, 0.5, 0.8);
fx.boom(Q.twist, false);
fx.whoosh(Q.oct - 0.2, 0.3);
for (let i = 0; i < 12; i++) fx.snap(Q.reveal - 0.6 + i * 0.05, 0.5);
fx.boom(Q.reveal);
fx.chime(Q.reveal, 0.06);
for (const k of ["s1", "s2", "s3"]) fx.boom(Q[k], k === "s3");
fx.whoosh(Q.so - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);
fx.snap(beat.offset + beat.period, 0.3);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 27,
  audio: "192k",
});
