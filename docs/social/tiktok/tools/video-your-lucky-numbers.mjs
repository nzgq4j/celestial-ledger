// "Your Lucky Number" TikTok video: find it from a birthday, meet all twelve, then six new ones a day in the app.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; characters and app captures in its art folder.
// Usage: node docs/social/tiktok/tools/video-your-lucky-numbers.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "your-lucky-numbers");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const js = String.raw`
const NUMS=${JSON.stringify(NUMS)},N=NUMS.map(n=>'n'+n);
// middle of each numeral
Object.assign(FACE,{n1:[.47,.38],n2:[.5,.41],n3:[.49,.38],n4:[.5,.4],n5:[.52,.41],n6:[.5,.4],n7:[.5,.4],n8:[.5,.41],n9:[.5,.4],n11:[.5,.43],n22:[.5,.42],n33:[.5,.43]});
const NC={n1:'#e3202a',n2:'#f2622e',n3:'#f0b400',n4:'#35a62c',n5:'#12aebd',n6:'#2458e0',n7:'#7a2bd6',n8:'#e0128a',n9:'#c9586a',n11:'#6b62d8',n22:'#0f8a4c',n33:'#7c2fa8'};
// titles as in the app
const TITLE={n1:'THE INITIATOR',n2:'THE DIPLOMAT',n3:'THE COMMUNICATOR',n4:'THE BUILDER',n5:'THE EXPLORER',n6:'THE NURTURER',n7:'THE SEEKER',n8:'THE EXECUTIVE',n9:'THE HUMANITARIAN',n11:'THE INTUITIVE',n22:'THE MASTER BUILDER',n33:'THE MASTER TEACHER'};
const LINE={n1:'ALREADY STARTED!',n2:"EVERYBODY'S FAVORITE!",n3:'HAS A STORY!',n4:'ACTUALLY READ THE INSTRUCTIONS!',n5:'ALREADY PACKED!',n6:'DID YOU EAT?',n7:'HAS QUESTIONS!',n8:'RUNS THE MEETING!',n9:'HUGS EVERYBODY!',n11:'ALREADY KNEW THAT!',n22:'THINKS BIG!',n33:'SO RARE!'};
const VIO=['#8a4fe8','#2a0f5f'],TODAY=[9,14,18,23,32,36];
// one part of the birthday: a white card that shrinks to one digit
function part(t,y,label,big,steps,digit,col,at,go){const u=back(p(t,at,.24));if(u<=0)return;const d=t>=go,q=d?back(p(t,go,.26)):0;g.save();g.translate(540,y);g.scale(u,u);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(-480,-150,960,300,56);g.fill();g.shadowColor='transparent';txt(label,-430,-92,46,col,{max:560});
  if(!d){txt(big,-430,34,150,INK,{max:860})}
  else{txt(big,-430,0,92,INK,{max:560});txt(steps,-430,92,52,'#5b5168',{w:800,max:590});g.save();g.translate(330,0);g.scale(q,q);g.fillStyle=col;g.beginPath();g.roundRect(-120,-120,240,240,54);g.fill();word(digit,0,10,210,{lw:0});g.restore()}
  g.restore()}
const chip=(s,x,y,size,col,k,rot=0)=>sheet(x,y,size,size,size*.23,col,k,rot,()=>word(s,0,size*.04,size*.72,{lw:0,max:size*.84}));
// a lucky number tile in the look of the app
function gold(n,x,y,w,h,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='#31246b';g.beginPath();g.roundRect(-w/2,-h/2,w,h,50);g.fill();g.shadowColor='transparent';g.strokeStyle='#ffc65c';g.lineWidth=6;g.stroke();const l=g.createLinearGradient(-w/3,-h/3,w/3,h/3);l.addColorStop(0,'#ffdb63');l.addColorStop(1,'#ff9b2e');word(String(n),0,8,h*.62,{lw:0,col:l});g.restore()}
// a phone with a capture of the app; z zooms on the point fx,fy of the capture
function phone(img,x,y,w,{k=1,rot=0,flip=1}={}){if(k<=0)return;const m=I[img],h=w*m.naturalHeight/m.naturalWidth;g.save();g.translate(x,y+h/2);g.rotate(rot);g.scale(k*Math.max(.02,flip),k);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=70;g.shadowOffsetY=26;g.fillStyle='#0b0714';g.beginPath();g.roundRect(-w/2-22,-h/2-22,w+44,h+44,92);g.fill();g.shadowColor='transparent';g.beginPath();g.roundRect(-w/2,-h/2,w,h,70);g.clip();g.drawImage(m,-w/2,-h/2,w,h);g.restore()}
const crowd=(t,at,hl,o={})=>wall(t,N,{x:40,y:330,w:1000,h:1180,cols:3,gap:16,z:1.12,at,step:.02,hl,dim:.3,...o});
window.draw=t=>{
  base();
  if(t<0){wall(9,N,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.12});g.fillStyle='rgba(30,8,60,.42)';g.fillRect(0,0,1080,1920);word("WHAT'S YOUR",540,770,180);word('LUCKY',540,970,310,{col:YE});word('NUMBER?',540,1210,250,{col:YE});pill('GRAB YOUR BIRTHDAY',540,1420,70,'#fff',INK,{rot:-3});brand();return}
  let r=-1;N.forEach((n,i)=>{if(t>=Q[n]-.05)r=i});
  let sh=0;for(const n of N)sh+=hit(t,Q[n],.2)*9;shake(t,sh+hit(t,Q.hook,.3)*8+hit(t,Q.ninem0,.3)*12+hit(t,Q.wait,.3)*10);
  if(t<Q.grab-.05){
    const n=N[((beatNo(t)*5)%12+12)%12];shot(n,1.06+kick(t)*.025,{cy:740});shade(.4,.75);
    if(t<Q.born-.05){word('YOU HAVE A',540,1330,170,pop(t,Q.hook));word('LUCKY NUMBER!',540,1510,190,{...pop(t,Q.hookm0),col:YE})}
    else if(t<Q.find-.05){word('AND YOU WERE',540,1330,160,pop(t,Q.born));word('BORN WITH IT!',540,1510,190,{...pop(t,Q.born+.45),col:YE})}
    else word("LET'S FIND IT!",540,1430,210,{...pop(t,Q.find,.2,1.15),col:YE});
  }else if(t<Q.unless-.05){
    bg(VIO,t);bits(t,PARTY,{n:16,a:.5});
    if(t<Q.sm-.05)word('GRAB YOUR BIRTHDAY!',540,290,170,{...pop(t,Q.grab),col:YE});
    else if(t<Q.each-.05)word(t<Q.sd-.05?'SHRINK THE MONTH!':t<Q.sy-.05?'SHRINK THE DAY!':'SHRINK THE YEAR!',540,290,170,pop(t,t<Q.sd-.05?Q.sm:t<Q.sy-.05?Q.sd:Q.sy));
    else word('ONE DIGIT EACH!',540,290,190,{...pop(t,Q.each,.2,1.12),col:YE});
    part(t,600,'MONTH','MARCH','3rd month','3','#e3202a',Q.grab,Q.smm0);
    part(t,960,'DAY','14','1 + 4 = 5','5','#12aebd',Q.grab+.12,Q.sdm0);
    part(t,1320,'YEAR','1990','1+9+9+0 = 19 → 10 → 1','1','#e0128a',Q.grab+.24,Q.sym0);
  }else if(t<Q.add-.05){
    bg(['#e0128a','#4a0a34'],t);if(t<Q.keep-.05)word('UNLESS YOU SEE',540,330,170,pop(t,Q.unless));else{bits(t,PARTY,{n:30});word('THOSE, YOU KEEP!',540,330,190,{...pop(t,Q.keep,.2,1.12),col:YE})}
    [['n11',Q.unlessm0],['n22',Q.unlessm1],['n33',Q.unlessm2]].forEach(([n,at],i)=>{const k=back(p(t,at-.05,.24));if(k<=0)return;g.save();g.translate(540,680+i*370);g.scale(k*(1+(t>Q.keep?kick(t)*.02:0)),k);g.fillStyle=NC[n];g.beginPath();g.roundRect(-470,-175,940,350,50);g.fill();tile(n,-470,-175,500,350,{z:1,r:50});g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-470,-175,940,350,50);g.stroke();word(n.slice(1),250,8,270,{col:YE});g.restore()});
  }else if(t<Q.ex-.05){
    bg(['#ff7a1c','#8f1a4a'],t);const c=['#e3202a','#12aebd','#e0128a'];
    if(t<Q.again-.05)word('NOW ADD THEM UP!',540,420,180,pop(t,Q.add));else word('AND SHRINK IT AGAIN!',540,420,180,{...pop(t,Q.again),col:YE});
    [0,1,2].forEach(i=>chip('?',210+i*330,760,240,c[i],back(p(t,Q.add+i*.1,.22)),(i-1)*4));[0,1].forEach(i=>word('+',375+i*330,760,130,{k:back(p(t,Q.add+.08+i*.1,.2))}));
    if(t>=Q.again-.05){sheet(540,1200,900,300,60,'#fff',back(p(t,Q.again,.24)),0,()=>{txt('18  →  1 + 8  =',-390,8,104,INK,{max:560});g.fillStyle='#7a2bd6';g.beginPath();g.roundRect(190,-110,220,220,50);g.fill();word('9',300,10,190,{lw:0})})}
  }else if(t<Q.got-.05){
    if(t<Q.nine-.05){bg(VIO,t);word('MARCH 14, 1990',540,480,170,pop(t,Q.ex));const c=['#e3202a','#12aebd','#e0128a'],a=[Q.x3,Q.x5,Q.x1],l=['MARCH','14','1990'];
      [0,1,2].forEach(i=>{const X=210+i*330,on=t>=a[i]-.04;chip(on?'351'[i]:'',X,900,280,on?c[i]:'rgba(255,255,255,.16)',on?back(p(t,a[i]-.04,.2)):1);word(l[i],X,1130,78,{o:p(t,Q['exm'+Math.max(0,i-1)]-(i?0:.3),.05),max:290});if(i<2)word('+',375+i*330,900,110,{k:back(p(t,a[i+1]-.04,.2))})})}
    else{shot('n9',mix(1.16,1.05,out(p(t,Q.nine-.05,.25))),{cy:760});shade(.4,.8);bits(t,PARTY,{n:34});word('3 + 5 + 1 =',540,1340,150,pop(t,Q.nine));word("THAT'S A NINE!",540,1510,190,{...pop(t,Q.ninem0,.2,1.15),col:YE})}
  }else if(r<0){
    bg(['#e3202a','#5a0410'],t);crowd(t,Q.got-.05,-1);g.fillStyle='rgba(30,8,40,.45)';g.fillRect(-60,-60,1200,2040);if(t<Q.here-.05)word('GOT YOURS?',540,900,250,pop(t,Q.got,.2,1.15));else word('HERE WE GO!',540,900,250,{...pop(t,Q.here,.2,1.2),col:YE});
  }else if(t<Q.wait-.05){
    const n=N[r],a=Q[n],b=Q[n+'m0'],c=Q[n+'m1'];shot(n,mix(1.2,1.03,out(p(t,a-.05,.25)))+p(t,a,2.6)*.05,{cy:740});shade(.25,.85);if(t>=b-.03)bits(t,PARTY,{n:22});
    if(r>8)pill('MASTER NUMBER',540,215,58,YE,INK,pop(t,a,.2,1.2));
    if(t>=b-.03){word(TITLE[n],540,1420,170,{...pop(t,b-.03,.2,1.12),col:YE,max:940});word(LINE[n],540,1570,112,{...pop(t,c-.03),max:900})}
    else if(r<9)word(n.slice(1)+'!',540,1470,260,pop(t,a,.18,1.25));
  }else if(t<Q.tap-.05){
    bg(['#3a2a8c','#0f0a2b'],t);bits(t,['#ffc65c','#ffdb63','#ffffff'],{n:26,a:.7});
    if(t<Q.one-.05)word('BUT WAIT!',540,900,270,pop(t,Q.wait,.2,1.25));
    else if(t<Q.six-.05){word("THAT'S",540,480,200,pop(t,Q.one));word('JUST ONE!',540,700,230,{...pop(t,Q.onem0-.2),col:YE});gold(9,540,1160,460,460,back(p(t,Q.one,.25)))}
    else{if(t<Q.every-.05){word('THE APP GIVES YOU',540,330,150,pop(t,Q.six));word('SIX!',540,520,290,{...pop(t,Q.sixm0,.2,1.2),col:YE})}else{word('EVERY',540,320,190,pop(t,Q.every));word('SINGLE DAY!',540,510,190,{...pop(t,Q.every+.3),col:YE})}
      TODAY.forEach((n,i)=>gold(n,205+(i%3)*335,860+Math.floor(i/3)*330,300,295,back(p(t,Q.six+.1+i*.12,.22))*(1+(t>Q.every?kick(t)*.03*(beatNo(t)%2===i%2):0))));pill('YOUR LUCKY NUMBERS',540,1470,70,'#fff',INK,pop(t,Q.every+.1))}
  }else if(t<Q.ask-.05){
    bg(['#3a2a8c','#0f0a2b'],t);const x=t>=Q.tom-.05,press=Q.tap+.16,z=x?1:mix(1,1.24,io(p(t,press+.1,.45))),f=x?p(t,Q.new-.12,.24):0;
    g.save();g.translate(540,1330-(z-1)*830);g.scale(z,z);g.translate(-540,-1330);phone(!x?(t<press?'today':'tapped'):(f<.5?'tapped':'tomorrow'),540,430,820,{k:mix(.9,1,back(p(t,Q.tap-.05,.25))),flip:x?Math.abs(1-2*f):1});
    if(!x){const v=p(t,press-.05,.5);if(v>0&&v<1){g.strokeStyle='rgba(255,219,99,'+(1-v)+')';g.lineWidth=14;g.beginPath();g.arc(295,1450,50+v*170,0,7);g.stroke()}if(t>=Q.tapm1-.05)pill("Expression 9 × Today's date 7 = 63 → 23",540,1587,40,YE,INK,{...pop(t,Q.tapm1),max:760});if(t<press+.35){g.fillStyle='rgba(255,255,255,'+.75*(1-p(t,press+.15,.2))+')';g.beginPath();g.arc(295,1450,mix(74,46,p(t,Q.tap-.02,.16)),0,7);g.fill()}}g.restore();
    {const l=g.createLinearGradient(0,0,0,480);l.addColorStop(0,'#2a1f68');l.addColorStop(.9,'#2a1f68');l.addColorStop(1,'rgba(42,31,104,0)');g.fillStyle=l;g.fillRect(-60,-60,1200,540)}
    if(!x){word('TAP ONE!',540,210,140,pop(t,Q.tap));word('SEE WHERE IT CAME FROM!',540,330,104,{...pop(t,Q.tapm0),col:YE})}else{word('TOMORROW?',540,210,140,pop(t,Q.tom));word('A WHOLE NEW SIX!',540,330,130,{...pop(t,Q.new),col:YE});if(t>Q.new)bits(t,['#ffc65c','#ffdb63','#ffffff'],{n:26})}
  }else if(t<Q.cta-.06){
    bg(['#8a3fa0','#2a0f3f'],t);crowd(t,Q.ask-.1,((beatNo(t)*5)%12+12)%12);if(t<Q.tell-.05)word("SO WHAT'S YOUR NUMBER?",540,230,150,pop(t,Q.ask));else word('TELL ME IN THE COMMENTS!',540,230,150,{...pop(t,Q.tell),col:YE});
  }else{
    bg(['#8a3fa0','#2a0f3f'],t);bits(t,PARTY,{n:26,a:.7});word('GET YOUR SIX',540,235,150,pop(t,Q.cta));word('LUCKY NUMBERS',540,400,160,{...pop(t,Q.ctam0),col:YE});word('TODAY',540,560,150,pop(t,Q.ctam1));
    crowd(t,Q.cta-.05,((beatNo(t)*5)%12+12)%12,{x:60,y:670,w:960,h:790,cols:4,dim:.25});pill('celestialatlas.app',540,1585,84,'#fff',INK,{o:p(t,Q.urlm0,.05),k:mix(1.1,1,out(p(t,Q.urlm0,.2)))*(1+kick(t)*.02)});
  }
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.hookm0, 0.06);
fx.whoosh(Q.grab - 0.2, 0.3);
for (const k of ["smm0", "sdm0", "sym0"]) fx.snap(Q[k], 1);
fx.whoosh(Q.unless - 0.2, 0.3);
for (const k of ["unlessm0", "unlessm1", "unlessm2"]) fx.snap(Q[k], 1);
fx.chime(Q.keep, 0.06);
fx.whoosh(Q.add - 0.2, 0.3);
for (const k of ["x3", "x5", "x1"]) fx.snap(Q[k], 1);
fx.boom(Q.ninem0);
for (let t = Q.gotEnd + 0.05; t < Q.here - 0.1; t += beat.period / 2)
  fx.snap(t, 0.5);
fx.boom(Q.here, false);
NUMS.forEach((n, i) => {
  fx.whoosh(Q[`n${n}`] - 0.18, 0.25, 0.45);
  fx.boom(Q[`n${n}m0`], i % 3 === 0 || n > 9);
});
fx.boom(Q.wait, false);
for (let i = 0; i < 6; i++) fx.snap(Q.six + 0.1 + i * 0.12, 0.8);
fx.chime(Q.every, 0.06);
fx.whoosh(Q.tap - 0.25, 0.3);
fx.snap(Q.tap + 0.16, 1.1);
fx.whoosh(Q.new - 0.15, 0.3);
fx.chime(Q.new, 0.06);
fx.whoosh(Q.ask - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.urlm0);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js, cast: false }),
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
