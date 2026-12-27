// "This or That: Zodiac Showdown" TikTok video: six pairs of opposite signs, two seconds to choose.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-zodiac-this-or-that.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "zodiac-this-or-that");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const js = String.raw`
const R=[['aries','libra','KICK THE DOOR DOWN','ASK 12 FRIENDS FIRST'],['taurus','scorpio','SNACKS AND A NAP',"EVERYBODY'S SECRETS"],['gemini','sagittarius','TALK ALL NIGHT','LEAVE TONIGHT'],['cancer','capricorn','DINNER AND A HUG','A TEN YEAR PLAN'],['leo','aquarius','BE THE STAR','BUILD A ROBOT'],['virgo','pisces','COLOR CODED LISTS','HEAD IN THE CLOUDS']];
function half(s,y,at,t,from,say,sat,plain=false){const u=out(p(t,at-.06,.22));if(u<=0)return;const x=(1-u)*1080*from;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,1080,960);g.clip();tile(s,0,0,1080,960,{z:1.03+p(t,at,4)*.04,ay:plain?.44:y?.28:.42});if(plain){g.restore();return}const l=g.createLinearGradient(0,y?380:420,0,y?560:640);l.addColorStop(0,'rgba(15,8,20,0)');l.addColorStop(1,'rgba(15,8,20,.72)');g.fillStyle=l;g.fillRect(0,y?380:420,1080,960);medal(s,160,y?500:625,72);word(s.toUpperCase(),620,y?505:630,135,{max:720});if(sat)word(say,540,y?655:785,115,{...pop(t,sat),col:YE});g.restore()}
function clock(t,a,b){const u=p(t,a,b-a),n=Math.max(1,3-Math.floor(u*3)),f=u*3%1;g.save();g.translate(540,960);const q=u>0?1+.18*(1-out(cl(f*2.5)))*(u<1):1;g.scale(q,q);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=40;g.fillStyle=u>0?'#e0162f':INK;g.beginPath();g.arc(0,0,112,0,7);g.fill();g.shadowColor='transparent';g.lineWidth=18;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,112,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-u));g.stroke();word(u>0?String(n):'VS',0,6,u>0?150:92,{lw:0});g.restore()}
window.draw=t=>{
  base();
  if(t<0){half('aries',0,-9,9,-1,'',0,true);half('libra',960,-9,9,1,'',0,true);g.fillStyle=INK;g.fillRect(0,790,1080,340);g.fillStyle=YE;g.fillRect(0,784,1080,8);g.fillRect(0,1128,1080,8);word('THIS OR THAT?',540,885,140);word('ZODIAC SHOWDOWN',540,1035,125,{col:YE});brand();return}
  let r=0;for(let i=1;i<7;i++)if(t>=Q['r'+i]-.05)r=i;
  let sh=0;for(let i=1;i<7;i++)sh+=hit(t,Q['a'+i],.2)*10+hit(t,Q['b'+i],.2)*10;shake(t,sh+hit(t,Q.this,.3)*14+hit(t,Q.time,.3)*16);
  if(t<Q.show-.05){bg(['#e23a5f','#4a0c2a'],t);half('aries',0,-.12,t,-1,'',0,true);half('libra',960,Q.that,t,1,'',0,true);word('THIS',540,760,300,pop(t,Q.this,.2,1.2));word('OR THAT?',540,1210,230,{...pop(t,Q.that,.2,1.2),col:YE})}
  else if(t<Q.opp-.05){wall(t,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6,at:Q.show-.1,step:.012});g.fillStyle='rgba(15,8,20,.88)';g.fillRect(-60,700,1200,480);word('ZODIAC',540,830,230,pop(t,Q.show));word('SHOWDOWN!',540,1050,190,{...pop(t,Q.show+.35),col:YE})}
  else if(t<Q.r1-.05){const q=t>=Q.pick-.05;half(q?'cancer':'leo',0,-9,t,-1,'',0,true);half(q?'capricorn':'aquarius',960,-9,t,1,'',0,true);g.fillStyle='rgba(15,8,20,.92)';g.fillRect(-60,770,1200,380);if(!q){word('OPPOSITE',540,870,170,pop(t,Q.opp));word('SIGNS!',540,1045,190,{...pop(t,Q.opp+.3),col:YE})}else{word('PICK A SIDE',540,870,170,pop(t,Q.pick));word('FAST!',540,1045,210,{...pop(t,Q.pick+.65),col:YE})}}
  else if(t<Q.time-.05){const[a,b,x,y]=R[r-1],n=r<6?Q['r'+(r+1)]-.08:Q.time-.08;bg(r%2?['#e23a5f','#4a0c2a']:['#3d6df0','#101a55'],t);if(t<Q['b'+r]-.02){word(r<6?'ROUND':'FINAL',540,t<Q['a'+r]?820:1300,230,pop(t,Q['r'+r]));word(r<6?String(r):'ROUND!',540,t<Q['a'+r]?1100:1540,r<6?380:230,{...pop(t,Q['r'+r]+.12),col:YE})}
    half(a,0,Q['a'+r],t,-1,x,t>=Q['o'+r]-.05?Q['o'+r]:0);half(b,960,Q['b'+r],t,1,y,t>=Q['p'+r]-.05?Q['p'+r]:0);if(t>=Q['b'+r]){g.fillStyle='#fff';g.fillRect(-60,955,1200,10);clock(t,Q['o'+r+'End']+.05,n)}}
  else if(t<Q.cta-.06){
    if(t<Q.drop-.05){bg(['#ff4a3d','#a10b16'],t);word("TIME'S",540,790,330,{...pop(t,Q.time,.2,1.2),rot:-3});word('UP!',540,1090,400,{...pop(t,Q.time+.2,.2,1.2),rot:-3,col:YE})}
    else{bg(['#3d6df0','#101a55'],t);R.forEach(([a,b],i)=>{const k=back(p(t,Q.drop-.05+i*.05,.22)),y=400+i*152;[[a,290],[b,790]].forEach(([s,x])=>{g.save();g.translate(x,y+62);g.scale(k,k);tile(s,-225,-66,450,132,{r:26,z:1.2,ay:.5});g.fillStyle='rgba(15,8,20,.35)';g.beginPath();g.roundRect(-225,-66,450,132,26);g.fill();word(s.toUpperCase(),0,4,66,{max:410});g.restore()});pill('OR',540,y+62,40,YE,INK,{k})});word('DROP YOUR SIX PICKS',540,260,130,pop(t,Q.drop));word('IN THE COMMENTS!',540,1450,150,{...pop(t,Q.comm),col:YE})}
  }else finale(t,Q.cta,'WHO DO YOU','REALLY MATCH WITH?',Q.match,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.this, false);
fx.boom(Q.that, false);
fx.whoosh(Q.show - 0.2, 0.35);
for (let i = 1; i < 7; i++) {
  fx.boom(Q[`r${i}`], false);
  fx.whoosh(Q[`a${i}`] - 0.12, 0.3, 0.7);
  fx.whoosh(Q[`b${i}`] - 0.12, 0.3, 0.7);
  const a = Q[`o${i}End`] + 0.05,
    b = (i < 6 ? Q[`r${i + 1}`] : Q.time) - 0.08;
  for (let k = 0; k < 3; k++) fx.snap(a + ((b - a) * k) / 3, 1);
}
fx.boom(Q.time);
fx.whoosh(Q.drop - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);
fx.snap(beat.offset, 0.4);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
