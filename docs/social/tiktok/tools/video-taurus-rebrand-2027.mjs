// "Taurus: The 2027 Rebrand" TikTok video: the year for Taurus told as a brand launch in four phases.
// New Taurus stays pixelated until the Full Moon in Taurus. Dates come from data/sky-2027.json, in US Eastern time.
// Inputs: voiceover.mp3, music.mp3, timing.json and art/ in the post folder; the cast in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-taurus-rebrand-2027.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";
import {
  REBRAND,
  enters,
  moon,
  sky,
  solarEclipse,
} from "./lib/rebrand-kit.mjs";

const DIR = path.join(POSTS, "taurus-rebrand-2027");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;

// ---- dates from the engine's output --------------------------------------------------------
if (
  sky.jan1.uranus.includes("Taurus") ||
  sky.ingresses.some((i) => i.body === "uranus")
)
  throw new Error("Uranus is not out of Taurus all year");
if (sky.stations.some((s) => s.body === "venus"))
  throw new Error("Venus has a station in 2027");
const D = {
  season: enters("sun", "Aries", "Taurus"),
  newMoon: moon("New Moon", "Taurus"),
  venus: `${enters("venus", "Aries", "Taurus")} – ${enters("venus", "Taurus", "Gemini")}`,
  mars: enters("mars", "Virgo", "Libra"),
  jupiter: enters("jupiter", "Leo", "Virgo"),
  eclipse: solarEclipse("Leo"),
  fullMoon: moon("Full Moon", "Taurus"),
};
console.log(D);

const js = String.raw`
const D=${JSON.stringify(D)};
Object.assign(FACE,{old:[.52,.27],new:[.53,.285],opening:[.53,.426],glow:[.57,.426],work:[.55,.44],cash:[.55,.437],eclipse:[.47,.31],uranus:[.47,.39]});
const LUX=['#ffd21f','#8be36b','#fff6c2'],ROSE=['#ff9ec4','#ffd21f','#fff'],PH=['GRAND OPENING','GLOW UP','GET TO WORK','CASH IN'];
${REBRAND}
const venus=(t)=>{cam('venus',t,Q.ven,{cy:830,len:6});bits(t,ROSE,{n:30,up:true})};
window.draw=t=>{
  base();
  if(t<0){split(0);shade(.35,.85);pill('OLD',235,330,64,'#fff',INK,{rot:-6});pill('NEW',850,330,64,YE,INK,{rot:6});word('TAURUS',540,1240,300);word('THE 2027',540,1465,190,{col:YE});word('REBRAND',540,1650,215,{col:YE});brand();return}
  shake(t,['taurus','reb','ph1','ph2','ph3','ph4','twist','reveal','s1','s2','s3'].reduce((a,k)=>a+hit(t,Q[k],.28)*13,0));
  if(t<Q.old-.05){
    cam('taurus',t,-.3,{cy:760});speed(t,.35);bits(t,LUX,{n:36,up:true});shade(.5,.7);
    if(t<Q.year-.05)word('TAURUS!',540,1440,300,{...pop(t,-.1,.2,1.08),col:YE,rot:-3});else{word('2027 IS YOUR',540,1360,170,pop(t,Q.year));word('REBRAND!',540,1560,250,{...pop(t,Q.reb,.22,1.2),col:YE,rot:-2})}
  }else if(t<Q.new-.05){
    g.save();g.filter='grayscale(.6)';cam('old',t,Q.old,{cy:760});g.restore();shade(.55,.72);word('OLD TAURUS',540,270,200,pop(t,Q.old));check(t,1400,'NEVER LEAVES THE COUCH',false,Q.couch);check(t,1570,'NEVER CHANGES THE PLAN',false,Q.same)
  }else if(t<Q.plan-.05){
    mosaic(16,1.08+Math.sin(t*2)*.02);shade(.45,.5);word('NEW TAURUS',540,270,200,{...pop(t,Q.new),col:YE});if(t>=Q.soon-.05){g.save();g.translate(540,1180);g.rotate(-.09);g.fillStyle=YE;g.fillRect(-760*out(p(t,Q.soon-.05,.2)),-120,1520,240);g.restore();word('COMING SOON',540,1180,165,{...pop(t,Q.soon),rot:-5.2,col:INK,lw:0})}
  }else if(t<Q.staff-.05){
    bg(['#2f9e5b','#06301f'],t);bits(t,LUX,{n:26,up:true});sheet(540,930,940,1230,46,PAPER,back(p(t,Q.plan-.1,.3)),-2,()=>{txt('TAURUS 2027',0,-490,74,'#0c6b3a',{al:'center'});txt('LAUNCH PLAN',0,-370,126,INK,{al:'center',max:840});PH.forEach((s,i)=>{const y=-180+i*195,k=p(t,Q.plan+.12+i*.11,.14);if(k<=0)return;g.save();g.globalAlpha=k;g.fillStyle='#0c6b3a';g.beginPath();g.arc(-350,y,58,0,7);g.fill();txt(String(i+1),-350,y+4,72,'#fff',{al:'center'});txt(s,-262,y+4,82,INK,{max:660});g.restore()})})
  }else if(t<Q.ura-.05){
    [['uranus',0],['venus',540]].forEach(([n,x],i)=>tile(n,x,mix(i?1920:-1920,0,out(p(t,Q.staff-.1,.25))),540,1920,{z:1.08,ay:.42}));g.fillStyle='#fff';g.fillRect(534,-60,12,2040);shade(.5,.6);two('FIRST, SOME',Q.staff,'STAFF CHANGES!',Q.staff+.45,t,{s:200,y:1350})
  }else if(t<Q.ven-.05){
    // Uranus leaves on "Bye!" and Venus is already standing behind
    const k=Math.pow(p(t,Q.bye+.22,.42),2);if(k>0)venus(t);g.save();if(k>0){g.translate(540,960);g.rotate(k*.6);g.scale(1-k*.55,1-k*.55);g.translate(-540+k*2600,-960-k*1500)}cam('uranus',t,Q.ura,{cy:830,len:6});g.restore();
    if(k<=0)bits(t,['#9fe8ff','#fff','#c7a6ff'],{n:26,up:true});shade(.5,.6);if(k<.3)word('URANUS',540,270,220,{...pop(t,Q.ura,.2,1.15),col:YE});
    if(t<Q.chaos-.05){if(t>=Q.outs-.05)word('OUT OF YOUR SIGN!',540,1480,190,{...pop(t,Q.outs),rot:-2})}else if(t<Q.bye-.05)two('YEARS OF CHAOS,',Q.chaos,'FINALLY OVER!',Q.over-.2,t);else word('BYE!',540,1480,380,{...pop(t,Q.bye,.18,1.25),col:YE,rot:-5});
    if(t>=Q.outs-.05&&k<.3){g.save();g.translate(540,440);g.rotate(-.05);pill('CONTRACT ENDED',0,0,60,'#e0162f','#fff',pop(t,Q.outs));g.restore()}
  }else if(t<Q.ph1-.05){
    venus(t);shade(.5,.6);word('VENUS',540,270,220,{...pop(t,Q.ven,.2,1.15),col:YE});if(t>=Q.rul-.05)pill('YOUR RULER',540,430,56,'#fff',INK,pop(t,Q.rul));
    if(t<Q.glow-.05){if(t>=Q.noret-.05)two('NO RETROGRADE',Q.noret,'ALL YEAR!',Q.noret+.65,t)}else if(t<Q.stay-.05)word("SHE'S THE GLOW!",540,1480,180,{...pop(t,Q.glow),rot:-2});else word("AND SHE'S STAYING!",540,1480,180,{...pop(t,Q.stay),col:YE,rot:2})
  }else if(t<Q.ph2-.05){
    cam('opening',t,Q.ph1,{cy:890,z:1.02,len:8});bits(t,PARTY,{n:40});shade(.6,.72);phase(t,0,Q.ph1,'GRAND OPENING!',Q.open);
    if(t<Q.may-.05){if(t>=Q.season-.05)dates(D.season,'TAURUS SEASON',Q.apr,Q.season,t)}else if(t<Q.plant-.05)dates(D.newMoon,'NEW MOON IN TAURUS',Q.may,Q.moon,t);else if(t<Q.water-.05)word('PLANT IT!',540,1480,250,pop(t,Q.plant,.15,1.15));else if(t<Q.grow-.05)word('WATER IT!',540,1480,250,{...pop(t,Q.water,.15,1.15),col:'#9fe8ff'});else word('WATCH IT GROW!',540,1480,200,{...pop(t,Q.grow,.18,1.08),col:YE,rot:-3})
  }else if(t<Q.ph3-.05){
    cam('glow',t,Q.ph2,{cy:890,z:1.02,len:8});bits(t,ROSE,{n:44,up:true});shade(.6,.72);phase(t,1,Q.ph2,'GLOW UP!',Q.glowup);
    if(t<Q.treat-.05){if(t>=Q.venh-.05)dates('VENUS IN TAURUS',D.venus,Q.venh,Q.may14,t)}else if(t<Q.twice-.05)word('TREAT YOURSELF!',540,1480,190,{...pop(t,Q.treat,.18,1.08),rot:-2});else word('TWICE!',540,1480,330,{...pop(t,Q.twice,.15,1.2),col:YE,rot:3})
  }else if(t<Q.ph4-.05){
    cam('work',t,Q.ph3,{cy:890,z:1.02,len:8});bits(t,['#ffd21f','#fff6c2','#ff9a3c'],{n:40,up:true});shade(.6,.72);phase(t,2,Q.ph3,'GET TO WORK!',Q.work);
    if(t<Q.build-.05){if(t>=Q.mars-.05)dates('MARS IN VIRGO','UNTIL '+D.mars,Q.mars,Q.until,t)}else if(t<Q.polish-.05)word('BUILD IT!',540,1480,260,pop(t,Q.build,.15,1.15));else if(t<Q.lunch-.05)word('POLISH IT!',540,1480,250,{...pop(t,Q.polish,.15,1.12),col:'#ffb52e'});else word('THEN LUNCH!',540,1480,220,{...pop(t,Q.lunch,.18,1.08),col:YE,rot:-3})
  }else if(t<Q.plot-.05){
    cam('cash',t,Q.ph4,{cy:890,z:1.02,len:8});bits(t,['#ffd21f','#ffe98a','#8be36b'],{n:54});shade(.6,.72);phase(t,3,Q.ph4,'CASH IN!',Q.cash);
    if(t<Q.luck-.05){if(t>=Q.jup-.05)dates('JUPITER ENTERS VIRGO',D.jupiter,Q.jup,Q.july,t)}else if(t<Q.raise-.05)two('LUCK, IN',Q.luck,'YOUR ELEMENT!',Q.elem,t);else two('RAISE YOUR',Q.raise,'PRICES!',Q.raise+.4,t,{s:210,y:1370})
  }else if(t<Q.nov-.05){
    cam('eclipse',t,Q.plot,{cy:900,z:1.1,len:7});speed(t,.25,760);bits(t,['#ffe9b8','#ffd21f'],{n:26,up:true});shade(.35,.88);if(t<Q.aug-.05)word('PLOT TWIST!',540,1470,240,{...pop(t,Q.twist,.2,1.08),col:YE,rot:-4});else if(t<Q.home-.05){word(D.eclipse,540,1330,230,{...pop(t,Q.aug),col:YE});word('TOTAL SOLAR ECLIPSE',540,1500,150,pop(t,Q.ecl));word('IN LEO',540,1645,150,pop(t,Q.ecl+.8))}else two('NEW CHAPTER',Q.home,'AT HOME!',Q.ath-.1,t,{s:200})
  }else if(t<Q.reveal-.02){
    const n=Math.round(mix(16,54,p(t,Q.full,Q.reveal-Q.full)));mosaic(n,1.05+p(t,Q.nov,3)*.06);shade(.55,.65);steps(t,4,0);word(D.fullMoon,540,330,300,{...pop(t,Q.nov,.2,1.2),col:YE});if(t>=Q.full-.05)two('FULL MOON',Q.full,'IN TAURUS',Q.full+.4,t,{s:190,y:1370})
  }else if(t<Q.so-.05){
    cam('new',t,Q.reveal,{cy:800,len:8});bits(t,LUX.concat('#fff'),{n:54});shade(.5,.78);if(t<Q.newa-.05)two('THE BIG',Q.rev,'REVEAL!',Q.reveal,t,{s:230,y:1350});else{word('NEW TAURUS',540,270,200,{...pop(t,Q.newa),col:YE});check(t,1340,'STILL COZY.',true,Q.s1,150);check(t,1500,'FULLY BOOKED.',true,Q.s2,150);check(t,1660,'WORTH EVERY PENNY.',true,Q.s3,150)}flash(t,Q.reveal-.02)
  }else if(t<Q.cta-.06){
    split(t);shade(.4,.2);g.fillStyle='rgba(6,20,14,.92)';g.fillRect(-60,1090,1200,430);pill('OLD',235,330,60,'#fff',INK,{rot:-6});pill('NEW',850,330,60,YE,INK,{rot:6});if(t<Q.tell-.05)two('WHAT ARE YOU',Q.so,'REBRANDING?',Q.so+.4,t,{y:1215});else two('TELL ME IN',Q.tell,'THE COMMENTS!',Q.tell+.3,t,{y:1215})
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.taurus, false);
fx.boom(Q.reb);
fx.whoosh(Q.old - 0.2, 0.3);
fx.boom(Q.couch, false);
fx.boom(Q.same, false);
fx.whoosh(Q.new - 0.2, 0.3);
fx.boom(Q.soon, false);
for (let i = 0; i < 4; i++) fx.snap(Q.plan + 0.12 + i * 0.11, 0.8);
for (const k of ["staff", "ura"]) fx.whoosh(Q[k] - 0.22, 0.32);
fx.boom(Q.outs, false);
fx.snap(Q.bye, 1);
fx.whoosh(Q.bye + 0.2, 0.45, 0.8);
fx.chime(Q.ven, 0.05);
for (const k of ["ph1", "ph2", "ph3", "ph4"]) {
  fx.whoosh(Q[k] - 0.25, 0.32);
  fx.boom(Q[k]);
}
for (const k of [
  "plant",
  "water",
  "grow",
  "treat",
  "twice",
  "build",
  "polish",
  "lunch",
  "raise",
])
  fx.snap(Q[k], 1);
fx.chime(Q.glowup, 0.05);
fx.chime(Q.cash, 0.05);
fx.whoosh(Q.plot - 0.2, 0.5, 0.8);
fx.boom(Q.twist, false);
fx.whoosh(Q.nov - 0.2, 0.3);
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
