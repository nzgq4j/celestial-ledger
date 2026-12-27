// "The Zodiac Group Chat" TikTok video: twelve signs, twelve voices, one dinner plan that goes nowhere.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-zodiac-group-chat.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "zodiac-group-chat");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
// sign, second bubble's mark, first bubble, second bubble ("|" is a line break)
const CHAT = [
  ["libra", "decide", "Where are we|eating tonight?", "I can’t decide!"],
  ["aries", "where", "I’m already here!", "WHERE ARE|YOU GUYS?"],
  ["taurus", "couch", "If there’s no pasta…", "I’m not leaving|the couch."],
  [
    "gemini",
    "two",
    "Okay wait,|I have gossip!",
    "Actually, I have|TWO gossips!",
  ],
  [
    "virgo",
    "sheet",
    "There are 3 typos|in this chat.",
    "I made|a spreadsheet.",
  ],
  ["cancer", "cass", "Did everybody eat?", "I made you all|a casserole!"],
  ["sagittarius", "peru", "YOU GUYS!!!", "I’M IN PERU!|By accident!"],
  ["capricorn", "four", "I’m in a meeting.", "You have|four minutes."],
  ["leo", "wait", "Nobody liked|my selfie yet.", "I’ll wait."],
  ["scorpio", "", "I know|what you did.", ""],
  ["aquarius", "", "I taught the toaster|to feel love!", ""],
  ["pisces", "day", "Wait…", "What day is it?"],
];

const js = String.raw`
const CHAT=${JSON.stringify(CHAT)};
function bubble(s,at,t,y,side,col,fg,size=92){const k=back(p(t,at,.22));if(k<=0)return 0;const L=s.split('|');g.save();g.font='900 '+size+"px 'Work Sans'";const m=Math.max(...L.map(l=>g.measureText(l).width));if(m>820)size*=820/m;const w=Math.min(m,820)+100,h=L.length*size*1.08+66,x=side<0?60+w/2:1020-w/2;g.translate(x+side*w*.4,y+h);g.scale(k,k);g.translate(-side*w*.4,-h);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle=col;g.beginPath();g.roundRect(-w/2,0,w,h,58);g.fill();g.beginPath();g.moveTo(side*(w/2-100),h-8);g.lineTo(side*(w/2-20),h+44);g.lineTo(side*(w/2-34),h-46);g.fill();g.shadowColor='transparent';L.forEach((l,i)=>txt(l,0,33+size*1.08*(i+.5)+size*.04,size,fg,{al:'center'}));g.restore();return h+30}
function bar(s,n){g.fillStyle='rgba(15,8,20,.78)';g.beginPath();g.roundRect(60,160,960,130,44);g.fill();SIGNS.slice(0,3).forEach((q,i)=>{g.save();g.beginPath();g.arc(132+i*52,225,42,0,7);g.clip();tile(q,90+i*52,183,84,84,{z:1.9});g.restore();g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(132+i*52,225,42,0,7);g.stroke()});txt('THE GROUP CHAT',310,205,50,'#fff',{max:680});txt(s,310,256,34,YE,{w:700})}
function face(q,x,y,r,o){g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();tile(q,x-r,y-r,r*2,r*2,{z:1.9,...o});g.restore()}
window.draw=t=>{
  base();
  if(t<0){wall(9,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6});g.fillStyle='rgba(15,8,20,.3)';g.fillRect(0,0,1080,1920);sheet(540,960,1000,760,90,'#fff',1,-3,()=>{txt('THE ZODIAC',0,-225,150,INK,{al:'center',max:860});txt('GROUP CHAT',0,-60,150,'#7b3ff0',{al:'center',max:860});g.fillStyle='#e9e3f4';g.beginPath();g.roundRect(-420,70,840,220,50);g.fill();txt('Aries has left the chat.',0,182,76,'#5b5262',{al:'center',max:760})});brand();return}
  const say=CHAT.map(c=>Q['c_'+c[0]]);let i=-1;say.forEach((a,k)=>{if(t>=a-.07)i=k});
  shake(t,hit(t,Q.where,.5)*14+hit(t,Q.peru,.5)*12+hit(t,Q.left+.5,.3)*14+hit(t,Q.hook,.2)*8);
  if(i<0){
    wall(t,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6,at:-.25,step:.02,hl:t<Q.chat?-1:((beatNo(t)*5)%12+12)%12});g.fillStyle='rgba(15,8,20,.88)';g.fillRect(-60,690,1200,500);
    if(t<Q.chat-.05){word('WHAT IF ALL',540,815,150,pop(t,Q.hook));word('12 SIGNS',540,1040,260,{...pop(t,Q.all12),col:YE})}else{word('WERE IN ONE',540,815,150,pop(t,Q.chat-.05));word('GROUP CHAT?',540,1030,200,{...pop(t,Q.chat+.2),col:YE})}
  }else if(t<Q.left-.05){
    const[s,m,a,b]=CHAT[i],at=say[i],m2=m?Q[m]:0,z=t<m2||!m2?mix(1.12,1.05,out(p(t,at-.07,.25)))+p(t,at,3)*.05:mix(1.32,1.25,out(p(t,m2-.05,.25)))+p(t,m2,2)*.05,loud=s==='aries'&&t>=m2||s==='sagittarius';
    shot(s,z,{cy:s==='virgo'?760:800,dx:loud?Math.sin(t*61)*7:0,dy:loud?Math.cos(t*73)*7:Math.sin(t*3)*5,rot:s==='pisces'?Math.sin(t*1.8)*.02:0});if(loud)speed(t,.45,800);if(s==='leo')bits(t,['#fff1a8','#ffd21f'],{n:24});if(s==='aquarius'||s==='pisces')bits(t,['#9ff0ff','#ffffff'],{n:20,up:true});if(s==='scorpio'){g.fillStyle='rgba(10,0,4,'+.3*p(t,at,1)+')';g.fillRect(-60,-60,1200,2040)}
    shade(.45,.55);bar(s.toUpperCase()+' IS TYPING…');medal(s,150,1172,66,back(p(t,at-.05,.2)));word(s.toUpperCase(),235+cl(s.length*42,0,360),1178,100,{...pop(t,at-.05),max:640});const h=bubble(a,at-.04,t,1265,-1,'#fff',INK);if(m2)bubble(b,m2-.04,t,1265+(a.includes('|')?296:196),1,COL[s][0],['gemini','leo','taurus','virgo','libra','aquarius','pisces'].includes(s)?INK:'#fff')
  }else if(t<Q.which-.05){
    bg(['#5b3aa8','#1c0f3d'],t);bar(t<Q.left+.55?'12 MEMBERS':'11 MEMBERS');[['capricorn','You have four minutes.'],['leo','I’ll wait.'],['scorpio','I know what you did.'],['aquarius','I taught the toaster to feel love!'],['pisces','What day is it?']].forEach(([s,m],k)=>{const y=410+k*170;face(s,130,y,62);g.save();g.font="900 52px 'Work Sans'";const w=Math.min(780,g.measureText(m).width+70);g.restore();g.fillStyle='#fff';g.beginPath();g.roundRect(215,y-56,w,112,46);g.fill();txt(m,250,y+3,52,INK,{max:w-70})});
    const u=io(p(t,Q.left+.35,.45));if(u<1){g.save();g.translate(-u*1300,0);g.rotate(-u*.25);shot('aries',1.05,{cy:760});g.restore()}
    word('ARIES HAS',540,1340,190,pop(t,Q.left));word('LEFT THE CHAT!',540,1530,190,{...pop(t,Q.left+.45),col:YE});
  }else if(t<Q.cta-.06){
    wall(t,SIGNS,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.6,hl:((beatNo(t)*5)%12+12)%12,dim:.4,label:(n,k,w,h,on)=>pill(n.toUpperCase(),0,h/2-50,38,on?YE:'#fff',INK,{max:w-70})});g.fillStyle='rgba(15,8,20,.9)';g.fillRect(-60,725,1200,430);
    const a=t<Q.tell-.05?['SO, WHICH ONE','ARE YOU?',Q.which,.35]:t<Q.send-.05?['TELL ME IN','THE COMMENTS!',Q.tell,.3]:['SEND THIS TO','YOUR GROUP CHAT!',Q.send,.5];word(a[0],540,845,160,pop(t,a[2]));word(a[1],540,1030,180,{...pop(t,a[2]+a[3]),col:YE});
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.free,Q.url);
  top_();
};`;

const fx = soundTrack(TOTAL);
for (let i = 0; i < 12; i++) fx.snap(i * 0.03, 0.4);
fx.boom(Q.chat, false);
for (const [s, m] of CHAT) {
  fx.whoosh(Q[`c_${s}`] - 0.2, 0.26, 0.4);
  fx.chime(Q[`c_${s}`] - 0.06, 0.03);
  if (m) fx.snap(Q[m] - 0.04, 0.9);
}
fx.boom(Q.c_scorpio, false);
fx.boom(Q.left, false);
fx.whoosh(Q.left + 0.35, 0.5, 0.9);
fx.whoosh(Q.which - 0.2, 0.3);
fx.whoosh(Q.send - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);
fx.snap(beat.offset, 0.3);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js }),
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
