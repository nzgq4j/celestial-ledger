// "Which Sign Are You Secretly?" TikTok video: a letter for the element, a number for the mode, one sign.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-zodiac-secret-sign.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "zodiac-secret-sign");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const js = String.raw`
// letter = element (fire, earth, air, water), number = mode (cardinal, fixed, mutable)
const SIGN=['aries','leo','sagittarius','capricorn','taurus','virgo','libra','aquarius','gemini','cancer','scorpio','pisces'];
const CODE=i=>'ABCD'[Math.floor(i/3)]+(i%3+1);
const LC=['#ff5a36','#3fa04c','#f2b705','#2f8fe0'],NC=['#e23a8f','#8a4fe8','#12a89d'];
const LINE={aries:'YOU GO FIRST!',leo:'YOU OWN THE ROOM!',sagittarius:'YOU LEFT ALREADY!',capricorn:'YOU HAVE A PLAN!',taurus:'YOU BROUGHT SNACKS!',virgo:'YOU MADE A LIST!',libra:'YOU ASKED EVERYBODY!',aquarius:'YOU BREAK THE RULES!',gemini:'YOU KNOW THE GOSSIP!',cancer:'YOU FEED EVERYBODY!',scorpio:'YOU KNOW THE SECRET!',pisces:'YOU GO WITH IT!'};
function row(k,s,c,at,t,y,h,dim){const u=back(p(t,at-.05,.24));if(u<=0)return;g.save();g.translate(540,y);g.scale(u,u);g.globalAlpha=dim;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle='#fff';g.beginPath();g.roundRect(-480,-h/2,960,h,46);g.fill();g.shadowColor='transparent';g.fillStyle=c;g.beginPath();g.roundRect(-480,-h/2,h,h,46);g.fill();word(k,-480+h/2,6,h*.72,{lw:0});txt(s,-480+h+42,6,96,INK,{max:960-h-84});g.restore()}
function timer(t,a,b,y){const u=p(t,a,b-a);if(u<=0)return;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(100,y,880,46,23);g.fill();g.fillStyle=YE;g.beginPath();g.roundRect(100,y,Math.max(46,880*(1-u)),46,23);g.fill()}
function cash(x,y,w,rot){g.save();g.translate(x,y);g.rotate(rot);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#bfe3b4';g.beginPath();g.roundRect(-w/2,-w*.22,w,w*.44,14);g.fill();g.shadowColor='transparent';g.strokeStyle='#2f7a3b';g.lineWidth=8;g.beginPath();g.roundRect(-w/2+16,-w*.22+16,w-32,w*.44-32,8);g.stroke();g.fillStyle='#2f7a3b';g.beginPath();g.arc(0,0,w*.15,0,7);g.fill();word('$',0,4,w*.22,{lw:0,col:'#e6f7e0'});txt('20',-w/2+36,-w*.12,w*.1,'#2f7a3b');txt('20',w/2-36,w*.12,w*.1,'#2f7a3b',{al:'right'});g.restore()}
const ASK=[['A','SPEND IT!'],['B','SAVE IT!'],['C','TELL EVERYBODY!'],['D','GIVE IT AWAY!']],DO=[['1','TAKE CHARGE!'],['2','REFUSE TO MOVE!'],['3','GO WITH THE FLOW!']];
const grid=(t,at,hl)=>wall(t,SIGN,{x:30,y:330,w:1020,h:1090,cols:3,gap:14,z:1.35,at,step:.02,hl,dim:.3,label:(n,i,w,h)=>{pill(CODE(i),-w/2+62,-h/2+48,50,LC[Math.floor(i/3)],'#fff');pill(n.toUpperCase(),0,h/2-42,38,'#fff',INK,{max:w-60})}});
window.draw=t=>{
  base();
  if(t<0){wall(9,SIGN,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.5});g.fillStyle='rgba(30,8,60,.45)';g.fillRect(0,0,1080,1920);word('WHICH SIGN',540,760,190);word('ARE YOU',540,950,220);word('SECRETLY?',540,1170,230,{col:YE});pill('2 QUESTION QUIZ',540,1370,72,'#fff',INK,{rot:-3});brand();return}
  let r=-1;for(let i=0;i<12;i++)if(t>=Q['r'+i]-.05)r=i;
  let sh=0;for(let i=0;i<12;i++)sh+=hit(t,Q['s'+i],.2)*9;shake(t,sh+hit(t,Q.q1,.3)*12+hit(t,Q.q2,.3)*12);
  if(t<Q.q1-.05){
    const n=SIGN[((beatNo(t)*2*5)%12+12)%12];shot(n,1.1+kick(t)*.02,{cy:760});g.fillStyle='rgba(40,10,80,.5)';g.fillRect(-60,-60,1200,2040);if(t<Q.two-.05){word('?',540,800,720,{col:'rgba(255,255,255,.95)',rot:Math.sin(t*4)*6});word('YOU HAVE A',540,1330,170,pop(t,Q.hook));word('SECRET SIGN!',540,1510,190,{...pop(t,Q.secret),col:YE})}
    else{word('?',540,800,720,{col:'rgba(255,255,255,.95)',rot:Math.sin(t*4)*6});word('2 QUESTIONS!',540,1330,190,pop(t,Q.two));word("LET'S FIND IT!",540,1510,180,{...pop(t,Q.find),col:YE})}
  }else if(t<Q.q2-.05){
    bg(['#27a567','#07402a'],t);pill('QUESTION 1',540,220,62,YE,INK,pop(t,Q.q1,.2,1.15));
    if(t<Q.A-.1){const u=back(p(t,Q.money-.05,.3));if(u)for(let k=0;k<9;k++)cash(140+H(k)*800,((H(k+20)*1900+t*620)%2100)-90,300,Math.sin(t*2+k)*.6);word('YOU FIND',540,760,210,pop(t,Q.money));word('$20!',540,1030,440,{...pop(t,Q.money+.4,.2,1.2),col:YE})}
    else{word('YOU FIND $20!',540,370,150);const rem=t>=Q.rem-.05;ASK.forEach(([k,s],i)=>row(k,s,LC[i],Q[k],t,560+i*210,176,1));if(rem)word('REMEMBER YOUR LETTER!',540,1430,140,{...pop(t,Q.rem),col:YE});timer(t,Q.DEnd+.1,Q.q2-.1,1540)}
  }else if(t<Q.got-.05){
    bg(['#8a4fe8','#2a0f5f'],t);pill('QUESTION 2',540,220,62,YE,INK,pop(t,Q.q2,.2,1.15));
    if(t<Q.n1-.1){word('THE PLAN',540,800,240,pop(t,Q.plan));word('JUST CHANGED!',540,1060,200,{...pop(t,Q.plan+.45),col:YE,rot:-4})}
    else{word('THE PLAN JUST CHANGED!',540,390,130);DO.forEach(([k,s],i)=>row(k,s,NC[i],Q['n'+k],t,620+i*250,206,1));if(t>Q.n3End+.1)word('PICK YOUR NUMBER!',540,1420,140,{...pop(t,Q.n3End+.1),col:YE});timer(t,Q.n3End+.1,Q.got-.1,1540)}
  }else if(r<0){
    bg(['#ff7a1c','#8f1a4a'],t);if(t<Q.here-.05){const a=back(p(t,Q.got,.25)),b=back(p(t,Q.got+.35,.25));sheet(300,860,400,480,70,LC[0],a,-6,()=>word('A?',0,10,250,{lw:0}));sheet(780,860,400,480,70,NC[1],b,6,()=>word('1?',0,10,250,{lw:0}));word('GOT YOUR LETTER',540,370,140,pop(t,Q.got));word('AND YOUR NUMBER?',540,1330,140,{...pop(t,Q.got+.5),col:YE})}else word('HERE WE GO!',540,900,200,pop(t,Q.here,.2,1.2));
  }else if(t<Q.real-.05){
    const s=SIGN[r],a=Q['r'+r],b=Q['s'+r],L=Math.floor(r/3);shot(s,mix(1.16,1.04,out(p(t,a-.05,.25)))+p(t,a,2)*.04,{cy:800});shade(.45,.8);if(t>=b-.03)bits(t,PARTY,{n:22});
    const k=back(p(t,a-.05,.2));sheet(390,265,220,220,52,LC[L],k,-5,()=>word(CODE(r)[0],0,8,190,{lw:0}));sheet(690,265,220,220,52,NC[r%3],back(p(t,a+.1,.2)),5,()=>word(CODE(r)[1],0,8,190,{lw:0}));
    if(t>=b-.03){medal(s,540,1240,84,back(p(t,b-.03,.2)));word(s.toUpperCase(),540,1410,220,{...pop(t,b-.03,.2,1.12),col:YE});word(LINE[s],540,1570,105,{...pop(t,b+.1),max:900})}
  }else if(t<Q.cta-.06){
    bg(['#8a3fa0','#2a0f3f'],t);grid(t,Q.real-.1,((beatNo(t)*5)%12+12)%12);if(t<Q.tell-.05)word('IS THAT YOUR REAL SIGN?',540,235,150,pop(t,Q.real));else word('TELL ME IN THE COMMENTS!',540,235,150,{...pop(t,Q.tell),col:YE});word('LETTER + NUMBER = SECRET SIGN',540,1510,90,{col:YE});
  }else finale(t,Q.cta,'MEET YOUR WHOLE','BIRTH CHART',Q.chart,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.secret, 0.06);
fx.whoosh(Q.q1 - 0.2, 0.3);
fx.boom(Q.q1, false);
for (const k of ["A", "B", "C", "D", "n1", "n2", "n3"]) fx.snap(Q[k], 1);
fx.whoosh(Q.q2 - 0.2, 0.3);
fx.boom(Q.q2, false);
for (const [a, b] of [
  [Q.DEnd, Q.q2],
  [Q.n3End, Q.got],
])
  for (let t = a + 0.2; t < b - 0.15; t += beat.period / 2) fx.snap(t, 0.5);
fx.boom(Q.here, false);
for (let i = 0; i < 12; i++) {
  fx.whoosh(Q[`r${i}`] - 0.18, 0.25, 0.45);
  fx.boom(Q[`s${i}`], i % 3 === 0);
}
fx.whoosh(Q.real - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
