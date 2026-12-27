// "Stop the Scroll: Horoscope Edition" TikTok video: sign messages fly past and viewers screenshot one.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-zodiac-screenshot.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "zodiac-screenshot");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const HOLD = 6; // frames each message stays

const js = String.raw`
const HOLD=${HOLD / 30};
const MSG={aries:['GO|FIRST','SAY YES|TODAY','START|THE THING','BE|BRAVE'],taurus:['TREAT|YOURSELF','TAKE IT|SLOW','STAND|YOUR GROUND','EAT|THE PASTA'],gemini:['SEND|THE TEXT','ASK THE|QUESTION','CALL YOUR|BEST FRIEND','GOOD NEWS|IS CLOSE'],cancer:['CALL|HOME','LET THEM|HELP YOU','TRUST|YOUR GUT','LOVE IS|NEAR YOU'],leo:['TAKE|THE STAGE','POST|THE SELFIE','LET THEM|SEE YOU','YOU ARE|THE PRIZE'],virgo:['DONE BEATS|PERFECT','ONE THING|AT A TIME','CLEAR|YOUR DESK','YOU DID|ENOUGH'],libra:['PICK|A SIDE','TEXT YOUR|CRUSH','FORGIVE|AND GLOW','CHOOSE|BEAUTY'],scorpio:['LET IT|GO','KEEP IT|SECRET','TRUST|SLOWLY','YOU ALREADY|KNOW'],sagittarius:['BOOK|THE TRIP','SAY IT|OUT LOUD','LUCK IS|ON YOUR SIDE','TAKE THE|LONG WAY'],capricorn:['ASK FOR|MORE','MAKE|THE PLAN','LOG OFF|EARLY','KEEP|CLIMBING'],aquarius:['BE|WEIRD','CHANGE|THE RULES','TRY THE|NEW THING','FIND|YOUR PEOPLE'],pisces:['TAKE|THE NAP','FOLLOW|THE DREAM','MAKE|SOME ART','GO WITH|THE FLOW']};
// brightness rises once and falls once per round of twelve, so neighbours never flash dark to light
const RING=['scorpio','capricorn','pisces','cancer','taurus','aquarius','leo','gemini','libra','virgo','sagittarius','aries'];
function message(s,m,z){shot(s,z,{cy:690});shade(.35,.8);medal(s,540,1175,78);pill(s.toUpperCase(),540,1300,52,'#fff',INK);const[a,b]=m.split('|');word(a,540,1430,190);word(b,540,1610,190,{col:YE})}
function camera(t){const c='#fff';g.save();g.strokeStyle=c;g.lineWidth=14;g.lineCap='round';[[90,190,1,1],[990,190,-1,1],[90,1800,1,-1],[990,1800,-1,-1]].forEach(([x,y,a,b])=>{g.beginPath();g.moveTo(x+110*a,y);g.lineTo(x,y);g.lineTo(x,y+110*b);g.stroke()});g.restore()}
window.draw=t=>{
  base();
  if(t<0){wall(9,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6});g.fillStyle='rgba(15,8,20,.35)';g.fillRect(0,0,1080,1920);sheet(540,960,1200,820,0,'rgba(200,16,40,.94)',1,-4,()=>{word('STOP',0,-215,330);word('SCREENSHOT TO GET',0,20,120,{max:900});word('YOUR HOROSCOPE',0,165,150,{col:YE,max:930});});brand();return}
  shake(t,hit(t,Q.stop,.3)*18+hit(t,Q.go,.3)*18+hit(t,Q.time,.3)*16);
  const end=Q.time-.04;
  if(t<Q.stars-.05){
    // the feed rushes past, then halts on the word
    const s=t<Q.scroll?t*5200:Q.scroll*5200+260*out(p(t,Q.scroll,.25)),h=640,k0=Math.floor(s/h);for(let k=k0-1;k<k0+4;k++)tile(SIGNS[((k*5)%12+12)%12],0,k*h-s,1080,h-10,{z:1.05,ay:.45});
    g.fillStyle='rgba(190,12,34,'+.62*p(t,Q.stop-.05,.08)+')';g.fillRect(-60,-60,1200,2040);word('STOP!',540,860,400,{...pop(t,Q.stop-.03,.2,1.25),rot:-4});word('SCROLLING!',540,1130,190,{...pop(t,Q.scroll),col:YE,rot:-4});
  }else if(t<Q.think-.05){
    const n=['pisces','cancer','leo'][Math.min(2,Math.floor(p(t,Q.stars,1.7)*3))];shot(n,1.08+kick(t)*.02,{cy:700});shade(.4,.8);bits(t,['#fff1a8','#ffd21f'],{up:true});word('THE STARS HAVE',540,1400,150,pop(t,Q.stars));word('A MESSAGE FOR YOU!',540,1560,160,{...pop(t,Q.msg),col:YE});
  }else if(t<Q.when-.05){
    shot('libra',1.15+p(t,Q.think,3)*.12,{cy:760});shade(.6,.75);if(t<Q.got-.05){word('THINK ABOUT',540,1400,160,pop(t,Q.think));word('YOUR DAY!',540,1570,200,{...pop(t,Q.think+.3),col:YE})}else word('GOT IT?',540,1480,280,pop(t,Q.got,.2,1.15));
  }else if(t<Q.ready-.05){
    // how it works: a phone catches one
    bg(['#3d6df0','#101a55'],t);const go=t<Q.one-.05?Math.floor(t/HOLD):3,s=RING[go%12],f=p(t,Q.shot,.05)*(1-p(t,Q.shot+.05,.35));
    sheet(540,1010,700,1130,86,INK,back(p(t,Q.when-.05,.25)),Math.sin(t*2)*1.5,(w,h)=>{g.save();g.beginPath();g.roundRect(-w/2+20,-h/2+20,w-40,h-40,68);g.clip();const n=t<Q.one-.05?s:'leo';tile(n,-w/2,-h/2,w,h,{z:1.05,ay:.4});const l=g.createLinearGradient(0,100,0,h/2);l.addColorStop(0,'rgba(15,8,20,0)');l.addColorStop(.6,'rgba(15,8,20,.85)');g.fillStyle=l;g.fillRect(-w/2,0,w,h/2);const m=MSG[n][t<Q.one-.05?go%4:3].split('|');word(m[0],0,300,125,{max:600});word(m[1],0,430,125,{max:600,col:YE});if(f){g.fillStyle='rgba(255,255,255,'+f+')';g.fillRect(-w/2,-h/2,w,h)}g.restore()});
    if(t<Q.take-.05){word('WHEN THE SIGNS',540,235,130,pop(t,Q.when));word('START FLYING…',540,375,150,{...pop(t,Q.when+.45),col:YE})}else if(t<Q.one-.05){word('TAKE A',540,235,130,pop(t,Q.take));word('SCREENSHOT!',540,375,160,{...pop(t,Q.shot),col:YE})}else{word('THE ONE YOU CATCH',540,235,130,pop(t,Q.one));word('IS YOUR MESSAGE!',540,375,150,{...pop(t,Q.your),col:YE})}
  }else if(t<Q.go-.03){
    const s=t>=Q.set-.05;bg(s?['#ffc52e','#f07a00']:['#ff4a3d','#a10b16'],t);word(s?'SET?':'READY?',540,900,s?420:300,pop(t,s?Q.set:Q.ready,.2,1.2));
  }else if(t<end){
    const u=t-Q.go,k=Math.floor(u/HOLD+.001),n=RING[k%12];if(t<Q.go+.4){bg(['#1fce74','#04633a'],t);word('GO!',540,900,520,pop(t,Q.go,.2,1.25))}
    else{message(n,MSG[n][Math.floor(k/12)%4],1.02);camera(t);const w=t<Q.catch-.05?'SCREENSHOT NOW!':t<Q.gotone-.05?'CATCH IT!':'GOT ONE?',a=t<Q.catch-.05?Q.go+.4:t<Q.gotone-.05?Q.catch:Q.gotone;pill(w,540,235,72,YE,INK,pop(t,a,.2,1.15))}
  }else if(t<Q.what-.05){shot('aquarius',1.05,{cy:760});g.fillStyle='rgba(190,12,34,.55)';g.fillRect(-60,-60,1200,2040);word("TIME'S",540,820,330,{...pop(t,Q.time,.2,1.2),rot:-3});word('UP!',540,1120,380,{...pop(t,Q.time+.2,.2,1.2),rot:-3,col:YE})}
  else if(t<Q.cta-.06){
    wall(t,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6,hl:((beatNo(t)*5)%12+12)%12,dim:.4});g.fillStyle='rgba(15,8,20,.88)';g.fillRect(-60,720,1200,440);
    if(t<Q.tell-.05){word('WHAT DID',540,840,170,pop(t,Q.what));word('YOU CATCH?',540,1030,190,{...pop(t,Q.catch2),col:YE})}else{word('TELL ME IN',540,840,170,pop(t,Q.tell));word('THE COMMENTS!',540,1030,170,{...pop(t,Q.tell+.3),col:YE})}
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.whoosh(0, 0.4, 0.7);
fx.boom(Q.stop, false);
fx.boom(Q.scroll, false);
fx.chime(Q.stars, 0.06);
fx.whoosh(Q.when - 0.2, 0.35);
for (let t = Q.when; t < Q.one - 0.1; t += HOLD / 30) fx.snap(t, 0.3);
fx.snap(Q.shot, 1);
fx.boom(Q.ready, false);
fx.boom(Q.set, false);
fx.boom(Q.go);
for (let t = Q.go + 0.4; t < Q.time - 0.1; t += beat.period) fx.snap(t, 0.5);
fx.boom(Q.time, false);
fx.whoosh(Q.what - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 27,
  audio: "192k",
});
