// "The Zodiac Awards" TikTok video: twelve "most likely to" prizes, one for every sign.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-zodiac-awards.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "zodiac-awards");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const js = String.raw`
const WHAT=['TEXT BACK|IN 1 SECOND','BRING|THE SNACKS','SPILL|THE TEA','CRY AT|A COMMERCIAL','LOOK AMAZING|DOING IT','FIX YOUR|SPREADSHEET','TAKE AN HOUR TO|PICK A RESTAURANT','ALREADY|KNOW','BOOK A FLIGHT|BY ACCIDENT','RUN THE COMPANY|BY FRIDAY','MAKE FRIENDS|WITH AN ALIEN','NAP THROUGH|THIS WHOLE SHOW'];
function trophy(x,y,s,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.shadowOffsetY=12;const l=g.createLinearGradient(-110,0,110,0);l.addColorStop(0,'#b86a00');l.addColorStop(.3,'#ffd84a');l.addColorStop(.5,'#fff6c2');l.addColorStop(.7,'#ffc928');l.addColorStop(1,'#a85c00');g.strokeStyle=l;g.lineWidth=22;g.beginPath();g.ellipse(-112,-70,52,62,0,0,7);g.stroke();g.beginPath();g.ellipse(112,-70,52,62,0,0,7);g.stroke();g.fillStyle=l;g.beginPath();g.moveTo(-122,-150);g.lineTo(122,-150);g.bezierCurveTo(122,10,70,50,24,66);g.lineTo(24,130);g.lineTo(-24,130);g.lineTo(-24,66);g.bezierCurveTo(-70,50,-122,10,-122,-150);g.fill();g.shadowColor='transparent';g.fillRect(-72,124,144,28);g.fillStyle='#3a1c08';g.fillRect(-96,150,192,56);g.fillStyle='#b8520a';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?22:52;g.lineTo(Math.cos(a)*r,-66+Math.sin(a)*r)}g.fill();g.restore()}
// red curtains; open slides them apart
function curtain(open,t){[-1,1].forEach(s=>{for(let i=0;i<7;i++){const w=82,x=540+s*(i*w*(1-open*.75)+open*560),l=g.createLinearGradient(x,0,x+s*w,0);l.addColorStop(0,'#7a0716');l.addColorStop(.5,'#d3152f');l.addColorStop(1,'#6a0512');g.fillStyle=l;g.beginPath();g.moveTo(x,-60);g.lineTo(x+s*(w+3),-60);g.lineTo(x+s*(w+3),1980);g.lineTo(x+Math.sin(t*2+i)*8,1980);g.fill()}});g.fillStyle='#8f0b1c';for(let i=0;i<6;i++){g.beginPath();g.ellipse(90+i*180,-10,100,170,0,0,7);g.fill()}g.fillStyle=YE;for(let i=0;i<6;i++){g.beginPath();g.ellipse(90+i*180,150,60,8,0,0,7);g.fill()}}
function bulbs(t,y){for(let i=0;i<14;i++){const on=(i+beatNo(t))%2;g.save();g.fillStyle=on?'#fff6c2':'#a87a10';if(on){g.shadowColor='#ffd21f';g.shadowBlur=26}g.beginPath();g.arc(60+i*74,y,15,0,7);g.fill();g.restore()}}
const spot=(t)=>{g.save();g.globalAlpha=.28;[-1,1].forEach(s=>{const x=540+s*430,a=Math.sin(t*1.6+s)*180;const l=g.createLinearGradient(0,0,0,1700);l.addColorStop(0,'#fff6c2');l.addColorStop(1,'rgba(255,246,194,0)');g.fillStyle=l;g.beginPath();g.moveTo(x-30,-20);g.lineTo(x+30,-20);g.lineTo(540+a+300,1750);g.lineTo(540+a-300,1750);g.fill()});g.restore()};
window.draw=t=>{
  base();
  if(t<0){wall(9,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6});g.fillStyle='rgba(60,6,14,.5)';g.fillRect(0,0,1080,1920);trophy(540,560,1.7);word('THE ZODIAC',540,1040,190);word('AWARDS',540,1245,280,{col:YE});pill('MOST LIKELY TO…',540,1450,80,'#fff',INK,{rot:-3});brand();return}
  let m=-1,w=-1;for(let i=0;i<12;i++){if(t>=Q['m'+i]-.05)m=i;if(t>=Q['w'+i]-.03)w=i}
  let sh=0;for(let i=0;i<12;i++)sh+=hit(t,Q['w'+i],.25)*14;shake(t,sh+hit(t,Q.awards,.3)*12);
  if(m<0){
    bg(['#ffb52e','#8a2c06'],t);spot(t);curtain(out(p(t,.05,.7))*.8,t);const k=back(p(t,.25,.3));if(k)trophy(540,620,1.75*k*(1+kick(t)*.03),Math.sin(t*3)*.05);bits(t,PARTY,{n:30});
    if(t<Q.most-.05){word('WELCOME TO',540,1080,150,pop(t,Q.hook));word('THE ZODIAC',540,1250,190,pop(t,Q.awards-.45));word('AWARDS!',540,1460,260,{...pop(t,Q.awards),col:YE})}else{word('MOST',540,1130,260,pop(t,Q.most));word('LIKELY TO…',540,1360,200,{...pop(t,Q.most+.3),col:YE})}
  }else if(t<Q.did-.05){
    const s=SIGNS[m],a=Q['m'+m];
    if(w<m){curtain(0,t);spot(t);bulbs(t,560);bulbs(t,1330);pill('MOST LIKELY TO',540,420,74,YE,INK,pop(t,a,.2,1.12));const[x,y]=WHAT[m].split('|');word(x,540,820,190,pop(t,a));word(y,540,1040,190,pop(t,a+.12));trophy(540,1540,.62*(1+kick(t)*.05),Math.sin(t*5)*.06)}
    else{const b=Q['w'+m];shot(s,mix(1.22,1.05,out(p(t,b-.03,.25)))+p(t,b,2)*.05,{cy:800});shade(.45,.75);bits(t+m*3,PARTY,{n:44});trophy(200,1300,.6*back(p(t,b,.25)),-.12);medal(s,880,1300,92,back(p(t,b+.05,.25)));word(s.toUpperCase()+'!',540,1490,240,{...pop(t,b-.03,.2,1.15),col:YE});pill(WHAT[m].replace('|',' '),540,235,54,'#fff',INK,{max:880})}
  }else if(t<Q.cta-.06){
    wall(t,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6,at:Q.did-.15,step:.012,hl:((beatNo(t)*5)%12+12)%12,dim:.4});g.fillStyle='rgba(15,8,20,.9)';g.fillRect(-60,725,1200,430);
    if(t<Q.argue-.05){word('DID YOUR SIGN',540,845,165,pop(t,Q.did));word('DESERVE IT?',540,1030,190,{...pop(t,Q.did+.5),col:YE})}else{word('ARGUE IN',540,845,180,pop(t,Q.argue));word('THE COMMENTS!',540,1030,175,{...pop(t,Q.argue+.3),col:YE})}
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.whoosh(0, 0.6, 0.8);
fx.boom(Q.awards);
fx.boom(Q.most, false);
for (let i = 0; i < 12; i++) {
  fx.whoosh(Q[`m${i}`] - 0.2, 0.28, 0.5);
  // a short drum roll before each winner
  for (let k = 0; k < 5; k++) fx.snap(Q[`w${i}`] - 0.26 + k * 0.05, 0.45);
  fx.boom(Q[`w${i}`]);
}
fx.whoosh(Q.did - 0.2, 0.3);
fx.boom(Q.argue, false);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);
fx.snap(beat.offset, 0.3);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 27,
  audio: "192k",
});
