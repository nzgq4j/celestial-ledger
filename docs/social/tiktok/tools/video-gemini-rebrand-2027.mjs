// "Gemini: The 2027 Rebrand" TikTok video: the year for Gemini told as a brand launch in four phases.
// New Gemini stays pixelated until the Full Moon in Gemini. Dates come from data/sky-2027.json, in US Eastern time.
// Inputs: voiceover.mp3, music.mp3, timing.json and art/ in the post folder; the cast in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-gemini-rebrand-2027.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";
import {
  REBRAND,
  allYear,
  day,
  enters,
  moon,
  sky,
  solarEclipse,
} from "./lib/rebrand-kit.mjs";

const DIR = path.join(POSTS, "gemini-rebrand-2027");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;

// ---- dates from the engine's output --------------------------------------------------------
allYear("uranus", "Gemini");
const mercury = sky.stations.filter((s) => s.body === "mercury");
if (
  mercury.map((s) => s.turns).join() !==
  "retrograde,direct,retrograde,direct,retrograde,direct"
)
  throw new Error("Mercury does not have three full retrogrades in 2027");
const D = {
  mercury: [0, 2, 4].map(
    (i) =>
      `${day(mercury[i], "retrograde")} – ${day(mercury[i + 1], "direct")}`,
  ),
  season: enters("sun", "Taurus", "Gemini"),
  newMoon: moon("New Moon", "Gemini"),
  venus: `${enters("venus", "Taurus", "Gemini")} – ${enters("venus", "Gemini", "Cancer")}`,
  jupiter: enters("jupiter", "Leo", "Virgo"),
  eclipse: solarEclipse("Leo"),
  fullMoon: moon("Full Moon", "Gemini"),
};
console.log(D);

const js = String.raw`
const D=${JSON.stringify(D)};
Object.assign(FACE,{old:[.5,.32],new:[.5,.34],draft:[.5,.46],live:[.5,.43],charm:[.5,.475],home:[.5,.41],eclipse:[.5,.37],uranus:[.47,.39]});
const SUN=['#ffd21f','#fff6c2','#7fd4ff'],ROSE=['#ff9ec4','#ffd21f','#fff'],PH=['FIRST DRAFT','GO LIVE','TURN ON THE CHARM','OPEN HEADQUARTERS'];
${REBRAND}
// both twins, old above new, with a slanted divider
const band=(n,x,y,top,gray)=>{g.save();g.beginPath();if(top){g.moveTo(-90,-90);g.lineTo(1170,-90);g.lineTo(1170,560);g.lineTo(-90,650)}else{g.moveTo(-90,650);g.lineTo(1170,560);g.lineTo(1170,2010);g.lineTo(-90,2010)}g.clip();if(gray)g.filter='grayscale(.85) brightness(.85)';g.drawImage(I[n],x-60,y-50,1200,2133);g.restore()};
const twins=()=>{band('old',0,-235,true,true);band('new',0,275,false);g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(-90,650);g.lineTo(1170,560);g.stroke();pill('OLD',930,480,60,'#fff',INK,{rot:-6});pill('NEW',930,690,60,YE,INK,{rot:6})};
window.draw=t=>{
  base();
  if(t<0){twins();shade(.3,.85);word('GEMINI',540,1290,290);word('THE 2027',540,1500,180,{col:YE});word('REBRAND',540,1680,205,{col:YE});brand();return}
  shake(t,['gemini','reb','ph1','ph2','ph3','ph4','twist','reveal','s1','s2','s3'].reduce((a,k)=>a+hit(t,Q[k],.28)*13,0));
  if(t<Q.old-.05){
    cam('gemini',t,-.3,{cy:760});speed(t,.35);bits(t,SUN,{n:36,up:true});shade(.5,.7);
    if(t<Q.year-.05)word('GEMINI!',540,1440,300,{...pop(t,-.1,.2,1.08),col:YE,rot:-3});else{word('2027 IS YOUR',540,1360,170,pop(t,Q.year));word('REBRAND!',540,1560,250,{...pop(t,Q.reb,.22,1.2),col:YE,rot:-2})}
  }else if(t<Q.new-.05){
    g.save();g.filter='grayscale(.6)';cam('old',t,Q.old,{cy:760});g.restore();shade(.55,.72);word('OLD GEMINI',540,270,200,pop(t,Q.old));check(t,1400,'FORTY TABS OPEN',false,Q.tabs);check(t,1570,'ZERO TEXTS ANSWERED',false,Q.texts)
  }else if(t<Q.plan-.05){
    mosaic(16,1.08+Math.sin(t*2)*.02);shade(.45,.5);word('NEW GEMINI',540,270,200,{...pop(t,Q.new),col:YE});if(t>=Q.soon-.05){g.save();g.translate(540,1180);g.rotate(-.09);g.fillStyle=YE;g.fillRect(-760*out(p(t,Q.soon-.05,.2)),-120,1520,240);g.restore();word('COMING SOON',540,1180,165,{...pop(t,Q.soon),rot:-5.2,col:INK,lw:0})}
  }else if(t<Q.meet-.05){
    bg(['#ffc21f','#a85a00'],t);bits(t,['#fff','#1b1626','#fff6c2'],{n:26,up:true});sheet(540,930,940,1230,46,PAPER,back(p(t,Q.plan-.1,.3)),-2,()=>{txt('GEMINI 2027',0,-490,74,'#b56a00',{al:'center'});txt('LAUNCH PLAN',0,-370,126,INK,{al:'center',max:840});PH.forEach((s,i)=>{const y=-180+i*195,k=p(t,Q.plan+.12+i*.11,.14);if(k<=0)return;g.save();g.globalAlpha=k;g.fillStyle='#b56a00';g.beginPath();g.arc(-350,y,58,0,7);g.fill();txt(String(i+1),-350,y+4,72,'#fff',{al:'center'});txt(s,-262,y+4,82,INK,{max:660});g.restore()})})
  }else if(t<Q.ura-.05){
    [['uranus',0],['mercury',540]].forEach(([n,x],i)=>tile(n,x,mix(i?1920:-1920,0,out(p(t,Q.meet-.1,.25))),540,1920,{z:1.08,ay:.42}));g.fillStyle='#fff';g.fillRect(534,-60,12,2040);shade(.5,.6);two('MEET',Q.meet,'YOUR TEAM!',Q.meet+.3,t,{s:210,y:1350})
  }else if(t<Q.mer-.05){
    // Uranus, evicted from Taurus, tumbles in with the suitcase
    const k=1-out(p(t,Q.ura-.05,.32));bg(['#ffc21f','#a85a00'],t);g.save();if(k>0){g.translate(540,960);g.rotate(-k*.5);g.translate(-540-k*1300,-960)}cam('uranus',t,Q.ura,{cy:830,len:6});g.restore();
    if(k<=0)bits(t,['#9fe8ff','#fff','#c7a6ff'],{n:26,up:true});shade(.5,.6);word('URANUS',540,270,220,{...pop(t,Q.ura,.2,1.15),col:YE});if(t>=Q.moved-.05)pill('NEW ROOMMATE',540,430,56,'#fff',INK,pop(t,Q.moved));
    if(t<Q.insign-.05){if(t>=Q.moved-.05)word('JUST MOVED IN!',540,1480,200,{...pop(t,Q.moved),rot:-2})}else if(t<Q.chaos-.05)two('IN YOUR SIGN',Q.insign,'ALL YEAR!',Q.ally,t);else if(t<Q.genius-.05)word('CHAOS!',540,1480,300,{...pop(t,Q.chaos,.15,1.1),col:'#ff5a4d',rot:Math.sin(t*24)*4});else if(t<Q.desk-.05)word('GENIUS!',540,1480,280,{...pop(t,Q.genius,.15,1.1),col:YE});else two('GIVE HIM',Q.desk,'A DESK!',Q.desk+.25,t,{s:210,y:1370})
  }else if(t<Q.ph1-.05){
    cam('mercury',t,Q.mer,{cy:t<Q.edits-.05?800:720,len:6});bits(t,['#ffd21f','#fff','#7ff0d0'],{n:28,up:true});shade(.5,.65);word('MERCURY',540,270,220,{...pop(t,Q.mer,.2,1.15),col:YE});if(t>=Q.rul-.05)pill('YOUR RULER',540,430,56,'#fff',INK,pop(t,Q.rul));
    if(t<Q.notp-.05){if(t>=Q.rul+.35)two('RETROGRADE',Q.rul+.4,'THREE TIMES!',Q.three,t,{s:190,y:1370})}else if(t<Q.edits-.05)word('NOT A PROBLEM!',540,1480,200,{...pop(t,Q.notp),rot:-2});else{word('3 ROUNDS OF EDITS!',540,1270,170,{...pop(t,Q.edits),col:YE});D.mercury.forEach((d,i)=>{const at=Q.edits+.18+i*.2;if(t>=at)pill(d,540,1420+i*130,72,'#fff',INK,pop(t,at))})}
  }else if(t<Q.ph2-.05){
    cam('draft',t,Q.ph1,{cy:920,z:1.02,len:8});shade(.6,.72);phase(t,0,Q.ph1,'FIRST DRAFT',Q.draft);
    if(t<Q.bio-.05){if(t>=Q.merc-.05)dates('MERCURY RETROGRADE',D.mercury[0],Q.merc,Q.feb,t)}else if(t<Q.send-.05)two('REWRITE',Q.bio,'THE BIO!',Q.bio+.3,t,{s:200,y:1370});else two('DO NOT',Q.send,'HIT SEND!',Q.send+.4,t,{s:210,y:1370,c2:'#ff5a4d'})
  }else if(t<Q.ph3-.05){
    cam('live',t,Q.ph2,{cy:890,z:1.02,len:8});bits(t,PARTY,{n:46});shade(.55,.72);phase(t,1,Q.ph2,'GO LIVE!',Q.live);
    if(t<Q.june-.05){if(t>=Q.season-.05)dates(D.season,'GEMINI SEASON',Q.may,Q.season,t)}else if(t<Q.intro-.05)dates(D.newMoon,'NEW MOON IN GEMINI',Q.june,Q.moon,t);else if(t<Q.both-.05)two('INTRODUCE',Q.intro,'YOURSELF!',Q.intro+.3,t,{s:200,y:1370});else word('BOTH OF YOU!',540,1480,210,{...pop(t,Q.both,.18,1.08),col:YE,rot:-3})
  }else if(t<Q.ph4-.05){
    cam('charm',t,Q.ph3,{cy:930,z:1.02,len:8});bits(t,ROSE,{n:44,up:true});shade(.6,.72);phase(t,2,Q.ph3,'TURN ON THE CHARM!',Q.charm);
    if(t<Q.flirt-.05){if(t>=Q.ven-.05)dates('VENUS IN GEMINI',D.venus,Q.ven,Q.jun8,t)}else if(t<Q.mingle-.05)word('FLIRT!',540,1480,330,pop(t,Q.flirt,.15,1.1));else if(t<Q.again-.05)word('MINGLE!',540,1480,280,{...pop(t,Q.mingle,.15,1.08),col:'#ff9ec4'});else word('FLIRT AGAIN!',540,1480,220,{...pop(t,Q.again,.18,1.08),col:YE,rot:-3})
  }else if(t<Q.plot-.05){
    cam('home',t,Q.ph4,{cy:860,z:1.02,len:8});bits(t,['#ffd21f','#8be36b','#fff6c2'],{n:36,up:true});shade(.65,.72);phase(t,3,Q.ph4,'OPEN HEADQUARTERS!',Q.hq);
    if(t<Q.luck-.05){if(t>=Q.jup-.05)dates('JUPITER ENTERS VIRGO',D.jupiter,Q.jup,Q.july,t)}else if(t<Q.couch-.05)two('LUCK',Q.luck,'COMES HOME!',Q.luck+.25,t,{s:200,y:1370});else two('BUY THE',Q.couch,'GOOD COUCH!',Q.couch+.2,t,{s:200,y:1370})
  }else if(t<Q.dec-.05){
    cam('eclipse',t,Q.plot,{cy:860,z:1.05,len:7});speed(t,.25,760);bits(t,['#ffe9b8','#ffd21f'],{n:26,up:true});shade(.35,.88);if(t<Q.aug-.05)word('PLOT TWIST!',540,1470,240,{...pop(t,Q.twist,.2,1.08),col:YE,rot:-4});else if(t<Q.voice-.05){word(D.eclipse,540,1330,230,{...pop(t,Q.aug),col:YE});word('TOTAL SOLAR ECLIPSE',540,1500,150,pop(t,Q.ecl));word('IN LEO',540,1645,150,pop(t,Q.ecl+.8))}else if(t<Q.ears-.05)word('BRAND NEW VOICE!',540,1470,200,{...pop(t,Q.voice),rot:-2});else two("AND EVERYBODY'S",Q.ears,'LISTENING!',Q.listen,t,{s:190})
  }else if(t<Q.reveal-.02){
    const n=Math.round(mix(16,54,p(t,Q.full,Q.reveal-Q.full)));mosaic(n,1.05+p(t,Q.dec,3)*.06);shade(.55,.65);steps(t,4,0);word(D.fullMoon,540,330,300,{...pop(t,Q.dec,.2,1.2),col:YE});if(t>=Q.full-.05)two('FULL MOON',Q.full,'IN GEMINI',Q.full+.4,t,{s:190,y:1370})
  }else if(t<Q.so-.05){
    cam('new',t,Q.reveal,{cy:800,len:8});bits(t,SUN.concat('#fff'),{n:54});shade(.5,.78);if(t<Q.newg-.05)two('THE BIG',Q.rev,'REVEAL!',Q.reveal,t,{s:230,y:1350});else{word('NEW GEMINI',540,270,200,{...pop(t,Q.newg),col:YE});check(t,1340,'TWO MINDS.',true,Q.s1,150);check(t,1500,'ONE PLAN.',true,Q.s2,150);check(t,1660,'STILL TALKING.',true,Q.s3,150)}flash(t,Q.reveal-.02)
  }else if(t<Q.cta-.06){
    twins();shade(.3,.3);g.fillStyle='rgba(15,10,24,.94)';g.fillRect(-60,1180,1200,430);if(t<Q.tell-.05)two('WHAT ARE YOU',Q.so,'REBRANDING?',Q.so+.4,t,{y:1305});else two('TELL ME IN',Q.tell,'THE COMMENTS!',Q.tell+.3,t,{y:1305})
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.gemini, false);
fx.boom(Q.reb);
fx.whoosh(Q.old - 0.2, 0.3);
fx.boom(Q.tabs, false);
fx.boom(Q.texts, false);
fx.whoosh(Q.new - 0.2, 0.3);
fx.boom(Q.soon, false);
for (let i = 0; i < 4; i++) fx.snap(Q.plan + 0.12 + i * 0.11, 0.8);
for (const k of ["meet", "ura", "mer"]) fx.whoosh(Q[k] - 0.22, 0.32);
fx.boom(Q.moved, false);
fx.chime(Q.genius, 0.05);
for (let i = 0; i < 3; i++) fx.snap(Q.edits + 0.18 + i * 0.2, 0.9);
for (const k of ["ph1", "ph2", "ph3", "ph4"]) {
  fx.whoosh(Q[k] - 0.25, 0.32);
  fx.boom(Q[k]);
}
for (const k of [
  "chaos",
  "desk",
  "bio",
  "send",
  "intro",
  "both",
  "flirt",
  "mingle",
  "again",
  "couch",
])
  fx.snap(Q[k], 1);
fx.boom(Q.live);
fx.chime(Q.charm, 0.05);
fx.whoosh(Q.plot - 0.2, 0.5, 0.8);
fx.boom(Q.twist, false);
fx.whoosh(Q.dec - 0.2, 0.3);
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
