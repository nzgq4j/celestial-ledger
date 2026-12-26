// "Stop the Scroll" TikTok video: think of a question, take a screenshot while 48 cards fly past,
// and the card you catch is your answer. Red, amber and green like a traffic light.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-stop-the-scroll.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import {
  FONTS,
  FPS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "stop-the-scroll");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
const HOLD = 6; // frames each card stays up: long enough to read in a screenshot

// [deck and card, the answer it gives]
const ANSWERS = [
  ["cat-major-0", "TAKE|THE LEAP"],
  ["neon-major-1", "YOU HAVE|THE POWER"],
  ["trad-major-2", "TRUST|YOUR GUT"],
  ["prov-major-3", "LET IT|GROW"],
  ["comic-major-4", "TAKE|CHARGE"],
  ["trad-major-5", "ASK SOMEONE|WISE"],
  ["cat-major-6", "FOLLOW|YOUR HEART"],
  ["comic-major-7", "FULL SPEED|AHEAD"],
  ["prov-major-8", "BE BRAVE|BE KIND"],
  ["cat-major-9", "SLEEP|ON IT"],
  ["neon-major-10", "YOUR LUCK|IS TURNING"],
  ["comic-major-11", "DO THE|RIGHT THING"],
  ["prov-major-14", "FIND THE|BALANCE"],
  ["trad-major-17", "YES. KEEP|HOPING"],
  ["neon-major-18", "LOOK|CLOSER"],
  ["prov-major-19", "A BIG|YES!"],
  ["cat-major-20", "COMEBACK|TIME"],
  ["comic-major-21", "YOU'VE|GOT THIS"],
  ["prov-wands-0", "START|NOW"],
  ["trad-wands-1", "MAKE|A PLAN"],
  ["comic-wands-2", "IT'S ON|ITS WAY"],
  ["cat-wands-3", "CELEBRATE|FIRST"],
  ["trad-wands-5", "YOU|WIN"],
  ["neon-wands-7", "GOOD NEWS|FAST"],
  ["cat-wands-12", "OWN|THE ROOM"],
  ["comic-wands-13", "LEAD|THE WAY"],
  ["neon-cups-0", "OPEN|YOUR HEART"],
  ["prov-cups-1", "IT'S|MUTUAL"],
  ["cat-cups-2", "CALL YOUR|FRIENDS"],
  ["trad-cups-5", "AN OLD|FRIEND KNOWS"],
  ["cat-cups-8", "WISH|GRANTED"],
  ["prov-cups-9", "HAPPY|ENDING"],
  ["comic-cups-11", "MAKE THE|FIRST MOVE"],
  ["neon-cups-12", "TRUST THE|FEELING"],
  ["comic-swords-0", "TELL|THE TRUTH"],
  ["trad-swords-1", "TIME|TO DECIDE"],
  ["cat-swords-3", "REST|FIRST"],
  ["prov-swords-5", "MOVE|ON"],
  ["neon-swords-10", "ASK MORE|QUESTIONS"],
  ["comic-swords-12", "SAY IT|CLEARLY"],
  ["prov-pentacles-0", "TAKE THE|OFFER"],
  ["trad-pentacles-2", "TEAM|UP"],
  ["cat-pentacles-6", "BE|PATIENT"],
  ["trad-pentacles-7", "KEEP|PRACTICING"],
  ["neon-pentacles-8", "TREAT|YOURSELF"],
  ["comic-pentacles-9", "THINK|LONG TERM"],
  ["prov-pentacles-12", "TAKE CARE|OF YOU"],
  ["neon-pentacles-13", "PLAY|IT SAFE"],
];
const MAJORS =
  "The Fool,The Magician,The High Priestess,The Empress,The Emperor,The Hierophant,The Lovers,The Chariot,Strength,The Hermit,Wheel of Fortune,Justice,The Hanged Man,Death,Temperance,The Devil,The Tower,The Star,The Moon,The Sun,Judgement,The World".split(
    ",",
  );
const RANKS =
  "Ace,Two,Three,Four,Five,Six,Seven,Eight,Nine,Ten,Page,Knight,Queen,King".split(
    ",",
  );
const nameOf = (key) => {
  const [, suit, n] = key.split("-");
  return suit === "major"
    ? MAJORS[n]
    : `${RANKS[n]} of ${suit[0].toUpperCase()}${suit.slice(1)}`;
};
const DATA = ANSWERS.map(([k, a]) => [k, nameOf(k).toUpperCase(), a]);

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Stop <span style="font-weight:700">Stop</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},DATA=${JSON.stringify(DATA)},Q=${JSON.stringify(Q)};
const P=${beat.period},O=${beat.offset},HOLD=${HOLD / FPS};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-O+.02)%P+P)%P)*8);
const hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const H=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const INK='#17130f',YE='#ffd21f',RED=['#ff4a3d','#b40d17'],AMB=['#ffc52e','#f07a00'],GRN=['#1fce74','#047a48'];
let ORDER=DATA.map((_,i)=>i);
// Brightness rises once and falls once over the run, so neighbouring cards never flash dark to light.
window.ready=()=>{const x=document.createElement('canvas');x.width=x.height=8;const h=x.getContext('2d',{willReadFrequently:true});const l=DATA.map(([n],i)=>{h.drawImage(I['c/'+n],0,0,8,8);const d=h.getImageData(0,0,8,8).data;let s=0;for(let j=0;j<256;j+=4)s+=.3*d[j]+.59*d[j+1]+.11*d[j+2];return[i,s]}).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);ORDER=[...l.filter((_,i)=>i%2===0),...l.filter((_,i)=>i%2).reverse()]};
function bg(c,t){const l=g.createRadialGradient(540,860,60,540,860,1250);l.addColorStop(0,c[0]);l.addColorStop(1,c[1]);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.translate(540,860);g.rotate(t*.12);g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-150,-1500);g.lineTo(150,-1500);g.fill()}g.restore()}
function art(n,y,h=1920,z=1){const m=I['a/'+n],s=Math.max(1080/m.naturalWidth,h/m.naturalHeight)*z,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,540-W/2,y+(h-Hh)/2,W,Hh)}
function card(n,x,y,w,{rot=0,sx=1,a=1,sh=36}={}){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(sx,1);if(sh){g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=sh;g.shadowOffsetY=sh*.4}g.drawImage(I['c/'+n],-w/2,-w*.8,w,w*1.6);g.restore()}
function word(s,x,y,size,{col='#fff',o=1,k=1,max=960,rot=0,line=INK,lw=.2}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max){size*=max/w;g.font="900 "+size+"px 'Work Sans'"}g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=line;g.lineWidth=size*lw;if(lw){g.strokeText(s,0,size*.05);g.strokeText(s,0,0)}g.fillStyle=col;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,fill,col,{o=1,k=1,rot=0,max=900}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max;g.font="900 "+size+"px 'Work Sans'"}const W=w+size*1.1,h=size*1.65;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle=fill;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h*.32);g.fill();g.shadowColor='transparent';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.06);g.restore()}
// road sign
function sign(l,x,y,r,{k=1,rot=0}={}){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const oct=q=>{g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath()};g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=70;g.shadowOffsetY=24;oct(r);g.fillStyle='#fff';g.fill();g.shadowColor='transparent';oct(r*.93);const c=g.createLinearGradient(0,-r,0,r);c.addColorStop(0,'#f0252f');c.addColorStop(1,'#c00a18');g.fillStyle=c;g.fill();
  const n=l.length,sz=n>1?r*.5:r*.62;l.forEach((s,i)=>word(s,0,(i-(n-1)/2)*sz*1.02+r*.02,sz,{lw:0,max:r*1.62}));g.restore()}
function bubble(s,x,y,size,k,rot,left){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width+size*1.3,h=size*2;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.42);const tx=left?-w*.28:w*.28;g.fill();g.shadowColor='transparent';g.beginPath();g.moveTo(tx-26,h/2-4);g.lineTo(tx+(left?-44:44),h/2+46);g.lineTo(tx+34,h/2-4);g.fill();g.shadowColor='transparent';g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
// phone outline with whatever draw() puts on its screen
function phone(x,y,w,h,rot,draw){g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=60;g.shadowOffsetY=26;g.fillStyle=INK;g.beginPath();g.roundRect(-w/2,-h/2,w,h,74);g.fill();g.shadowColor='transparent';g.beginPath();g.roundRect(-w/2+22,-h/2+22,w-44,h-44,54);g.clip();draw(w-44,h-44);g.restore()}
function light(x,y,on){g.save();g.translate(x,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=20;g.fillStyle=INK;g.beginPath();g.roundRect(-190,-500,380,1000,100);g.fill();g.shadowColor='transparent';[['#ff3b30',-310],['#ffc21a',0],['#2be57f',310]].forEach(([c,dy],i)=>{g.save();if(on===i){g.shadowColor=c;g.shadowBlur=120}g.fillStyle=on===i?c:'#3a332c';g.beginPath();g.arc(0,dy,134,0,7);g.fill();if(on===i){g.shadowColor='transparent';g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-36,dy-54,54,32,-.6,0,7);g.fill()}g.restore()});g.restore()}
const pop=(t,at,d=.2,m=1.45)=>({o:p(t,at,.05),k:mix(m,1,out(p(t,at,d)))});
const FEED=['prov-major-19','comic-major-7','cat-major-0','neon-major-18','trad-major-17','cat-cups-8'],LAST=5;
const FAN=['neon-major-18','comic-major-7','cat-cups-8','prov-major-19','trad-major-17'].map(n=>n);
function fan(t,s,y,w,names){names.forEach((n,i)=>{const k=i-2,u=out(p(t,s+Math.abs(k)*.05,.3));card(n,540+k*w*.47*u,y+k*k*w*.07*u+Math.sin(t*2+i)*6,w,{rot:k*9*u})})}
function flying(t,c){for(let i=0;i<9;i++){const u=((t*(.8+H(i)*.5)+H(i+9))%1.3)-.15;card(DATA[(i*7+3)%48][0],mix(-250,1330,i%2?1-u:u),220+i*185,230,{rot:t*160*(i%2?1:-1)+i*40,sh:18,a:c})}}
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);
  const cover=t<0;if(cover){bg(RED,.4);fan(9,0,640,430,['neon-major-18','comic-major-7','cat-major-0','prov-major-19','trad-major-17']);sign(['STOP'],540,1030,350);word('SCREENSHOT',540,1450,150,{max:980});word('YOUR ANSWER',540,1600,150,{max:980,col:YE});brand();return}
  const sh=hit(t,Q.stop,.35)*26+hit(t,Q.go,.3)*18+hit(t,Q.up,.35)*24;g.translate(Math.sin(t*93)*sh,Math.cos(t*79)*sh);let flash=0;
  if(t<Q.one-.04){
    // the feed flies past, then stops dead under the sign
    const u=p(t,0,Q.stop),pos=u*LAST,n=Math.floor(pos),f=pos-n;[0,1].forEach(k=>{if(n+k<=LAST){const y=(k-f)*1920,z=n+k===LAST;g.save();g.beginPath();g.rect(-60,y-(u<1?0:60),1200,2040);g.clip();art(FEED[n+k],y-(z?334:0),1920,z?1.4:1);g.restore()}});
    if(u<1){g.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<16;i++)g.fillRect(H(i)*1080,((H(i+30)-t*4)%1+1)%1*2200-200,5,260+H(i+5)*260)}
    else{g.fillStyle='rgba(23,19,15,'+.5*p(t,Q.stop,.1)+')';g.fillRect(-60,-60,1200,2040);sign(['STOP'],540,890,410,{k:mix(1.7,1,out(p(t,Q.stop,.16)))*(1+kick(t)*.02),rot:Math.sin(t*9)*2*hit(t,Q.stop,.8)});word('SCROLLING!',540,1440,170,{...pop(t,Q.scrolling),col:YE,max:980});flash=hit(t,Q.stop,.2)*.7}
  }else if(t<Q.think-.04){
    bg(RED,t);const c=['cat-major-0','comic-major-7','trad-major-17','neon-major-18','prov-major-19','cat-cups-8','neon-cups-0','comic-major-21','prov-major-8','trad-major-2'];
    c.forEach((n,i)=>{const a=i/10*Math.PI*2+t*.9,u=out(p(t,Q.one-.04,.35));card(n,540+Math.cos(a)*375*u,700+Math.sin(a)*375*u,235,{rot:a*180/Math.PI+90})});word('?',540,710,330,{col:YE,k:1+kick(t)*.08});
    word('ONE OF THESE',540,1330,140,pop(t,Q.one));word('HAS YOUR ANSWER',540,1480,140,{...pop(t,Q.answer-.45),col:YE,max:980});
  }else if(t<Q.when-.04){
    bg(AMB,t);const w=t>=Q.got-.03;
    if(!w){word('?',540,620,760,{k:mix(1.4,1,out(p(t,Q.think,.2)))*(1+kick(t)*.04),lw:.12});if(t<Q.any-.03){word('THINK OF',540,1240,170,pop(t,Q.think));word('A QUESTION',540,1410,170,{...pop(t,Q.think+.25)})}}
    else{word('GOT IT?',540,1330,240,pop(t,Q.got));word('?',540,620,760,{k:1+kick(t)*.04,lw:.12})}
    if(t>=Q.any-.03){if(!w){word('ANY',540,1240,200,pop(t,Q.any));word('QUESTION!',540,1420,190,pop(t,Q.q2))}
      [['Should I text them?',375,300,-5,1],['Is it a yes?',800,560,4,0],['What do I need to hear?',470,860,-3,1]].forEach(([s,x,y,r,l],i)=>bubble(s,x,y,i==2?54:60,back(p(t,Q.any+i*.2,.25)),r,l))}
  }else if(t<Q.ready-.04){
    bg(AMB,t);const st=t>=Q.card-.04,fl=t<Q.shot?null:hit(t,Q.shot,.25);if(!st)flying(t,1);
    const pick='prov-major-19',k=Math.floor(t*10)%48;
    phone(540,700,600,914,-3,(w,h)=>{g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);const shot=t>=Q.shot-.02,n=shot?pick:DATA[ORDER[k]][0];g.drawImage(I['c/'+n],-w/2+20,-h/2+22,w-40,(w-40)*1.6);if(fl)g.fillStyle='rgba(255,255,255,'+fl+')',g.fillRect(-w/2,-h/2,w,h)});
    if(!st){if(t<Q.shot-.35){word('WHEN THE',540,1360,140,pop(t,Q.when));word('CARDS FLY…',540,1520,160,pop(t,Q.when+.35))}else{word('TAKE A',540,1360,140,pop(t,Q.shot-.35));word('SCREENSHOT!',540,1520,170,{...pop(t,Q.shot-.03),max:980})}}
    else{word('THE CARD YOU CATCH',540,1360,130,{...pop(t,Q.card),max:980});word('IS YOUR ANSWER',540,1510,150,{...pop(t,Q.yours-.25),max:980})}
  }else if(t<Q.go-.02){
    const s=t>=Q.set-.04;bg(s?AMB:RED,t);light(540,690,s?1:0);word(s?'SET':'READY',540,1440,s?330:270,pop(t,s?Q.set:Q.ready));
  }else if(t<Q.up-.03){
    bg(GRN,t);const k=cl(Math.floor((t-Q.go+.001)/HOLD),0,47),[n,nm,a]=DATA[ORDER[k]],[l1,l2]=a.split('|');
    g.fillStyle='rgba(23,19,15,.45)';g.beginPath();g.roundRect(90,152,900,26,13);g.fill();g.fillStyle=YE;g.beginPath();g.roundRect(90,152,Math.max(26,900*(1-p(t,Q.go,Q.up-Q.go))),26,13);g.fill();
    const h=t<Q.now-.04?['GO! GO! GO!',Q.go]:t<Q.catch-.04?['SCREENSHOT NOW!',Q.now]:t<Q.gotone-.04?['CATCH IT!',Q.catch]:['GOT ONE?',Q.gotone];word(h[0],540,262,118,{...pop(t,h[1],.2,1.3),col:YE});
    card(n,540,820,590,{sh:50});pill(nm,540,1322,54,INK,'#fff');word(l1,540,1446,136,{max:940});word(l2,540,1588,136,{max:940,col:YE});
  }else if(t<Q.what-.04){
    bg(RED,t);sign(["TIME'S",'UP!'],540,790,470,{k:mix(1.6,1,out(p(t,Q.up,.16)))});
  }else if(t<Q.missed-.04){
    bg(RED,t);const c=t>=Q.tell-.04;fan(t,Q.what-.04,790,410,['trad-major-2','prov-major-8','cat-major-0','comic-major-21','neon-cups-0']);
    if(!c){word('WHAT DID',540,1330,170,pop(t,Q.what));word('YOU CATCH?',540,1500,170,{...pop(t,Q.what+.2),col:YE})}
    else{[['I got The Fool!',330,330,-5,1],['The World!!!',790,520,5,0],['Strength. Wow.',360,1090,3,1]].forEach(([s,x,y,r,l],i)=>bubble(s,x,y,60,back(p(t,Q.tell+i*.18,.25)),r,l));word('TELL ME IN',540,1370,150,pop(t,Q.tell));word('THE COMMENTS!',540,1525,150,{...pop(t,Q.comments-.1),col:YE,max:980})}
  }else if(t<Q.draw-.04){
    bg(AMB,t);const r=t>=Q.watch-.04;g.save();g.translate(540,720);g.rotate(io(p(t,Q.watch,.7))*Math.PI*2);g.lineCap='round';for(const[c,w]of[[INK,128],['#fff',84]]){g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,300,-1.25,3.9);g.stroke();const e=c===INK?1:0;g.lineJoin='round';g.lineWidth=44;g.beginPath();g.moveTo(-60,-285);g.lineTo(-270,-160);g.lineTo(-290,-400);g.closePath();g.fill();if(e)g.stroke()}g.restore();
    word('MISSED IT?',540,1290,170,pop(t,Q.missed));if(r)word('WATCH IT AGAIN!',540,1460,150,{...pop(t,Q.watch),max:980});
  }else{
    bg(GRN,t);const u=io(p(t,Q.daily-.15,.4)),b=u<.5;card(b?'back':'trad-major-17',540,810,560*(1+kick(t)*.015),{sx:Math.max(.02,Math.abs(Math.cos(u*Math.PI))),rot:Math.sin(t*2)*1.5,sh:60});
    word('DRAW YOUR FREE',540,235,120,pop(t,Q.draw));word('DAILY CARD',540,1375,170,{...pop(t,Q.daily),col:YE});pill('celestialatlas.app',540,1530,78,'#fff',INK,pop(t,Q.url));g.save();g.globalAlpha=p(t,Q.url+.25,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1655);g.restore();
  }
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;brand();if(flash>.01){g.globalAlpha=flash;g.fillStyle='#fff';g.fillRect(0,0,1080,1920);g.globalAlpha=1}
};
function brand(){g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore()}
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.whoosh(0, Q.stop, 0.9);
fx.boom(Q.stop, false);
fx.snap(Q.stop, 0.9);
fx.snap(Q.scrolling, 0.5);
fx.whoosh(Q.one - 0.2, 0.3);
fx.whoosh(Q.think - 0.2, 0.3);
for (let i = 0; i < 3; i++) fx.snap(Q.any + i * 0.2, 0.4);
for (let t = Q.gotEnd + beat.period / 2; t < Q.when - 0.1; t += beat.period / 2)
  fx.snap(t, 0.3);
fx.whoosh(Q.when - 0.2, 0.3);
fx.snap(Q.shot, 0.9);
fx.snap(Q.shot + 0.07, 0.6);
fx.boom(Q.ready, false);
fx.boom(Q.set, false);
fx.whoosh(Q.go - 0.5, 0.52, 0.9);
fx.boom(Q.go);
for (let k = 1; k < DATA.length; k++) fx.snap(Q.go + (k * HOLD) / FPS, 0.22);
fx.boom(Q.up, false);
fx.snap(Q.up, 0.9);
fx.whoosh(Q.what - 0.2, 0.3);
for (let i = 0; i < 3; i++) fx.snap(Q.tell + i * 0.18, 0.35);
fx.whoosh(Q.watch, 0.7, 0.7);
fx.whoosh(Q.draw - 0.2, 0.3);
fx.boom(Q.daily);

await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 26 });
