// "Your Home Office" TikTok video: find your Expression number from your name, then an elevator opens on the office of each of the twelve.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; the painted offices in its art folder.
// Usage: node docs/social/tiktok/tools/video-home-office.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "home-office");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const js = String.raw`
const NUMS=${JSON.stringify(NUMS)},N=NUMS.map(n=>'n'+n);
Object.assign(FACE,{n1:[.55,.31],n2:[.54,.285],n3:[.47,.27],n4:[.55,.33],n5:[.53,.285],n6:[.48,.32],n7:[.47,.33],n8:[.5,.3],n9:[.5,.29],n11:[.5,.33],n22:[.49,.28],n33:[.5,.37]});
const NC={n1:['#ef2b35','#8e0b15'],n2:['#ff7a4d','#b23a14'],n3:['#ffc21a','#c27a00'],n4:['#3fb535','#15640f'],n5:['#19c0cf','#046a78'],n6:['#2f66ee','#112f8c'],n7:['#8a3be0','#43107f'],n8:['#ee1c98','#8a0650'],n9:['#dd7383','#913b4b'],n11:['#8d86ee','#443ba0'],n22:['#d9a520','#7d5600'],n33:['#c77fe0','#6b2a90']};
const NAME={n1:'THE COMMAND DECK!',n2:'THE PARTNER DESK!',n3:'THE CONTENT STUDIO!',n4:'THE WORKSHOP!',n5:'THE BEACH OFFICE!',n6:'THE SUNROOM!',n7:'THE SECRET LIBRARY!',n8:'THE CORNER OFFICE!',n9:'THE OPEN STUDIO!',n11:'THE IDEA LAB!',n22:'THE SKY TOWER!',n33:'TREEHOUSE CLASSROOM!'};
const LINE={n1:'CAPTAIN SPEAKING!',n2:'TWO CHAIRS! TWO COFFEES!',n3:"AND WE'RE LIVE!",n4:'EVERY PENCIL HAS A HOME!',n5:'SAND IN THE KEYBOARD!',n6:'EVERY PLANT HAS A NAME!',n7:'NOBODY CAN FIND YOU!',n8:'IN YOUR OWN HOUSE!',n9:'EVERYBODY GETS A DESK!',n11:'GENIUS AT MIDNIGHT!',n22:'PLANNING AN ENTIRE CITY!',n33:'GOLD STARS FOR EVERYONE!'};
// one of the app's own keywords for each number
const GIFT={n1:'ORIGINALITY',n2:'COOPERATION',n3:'CREATIVITY',n4:'DISCIPLINE',n5:'CURIOSITY',n6:'CARE',n7:'ANALYSIS',n8:'AMBITION',n9:'COMPASSION',n11:'INSIGHT',n22:'VISION',n33:'GUIDANCE'};
const hop=t=>((beatNo(t)*5)%12+12)%12;
const val=c=>(c.charCodeAt(0)-65)%9+1,VC=v=>NC['n'+v][0];
// a keyboard key with a letter, and the letter's number under it once shown
function key(c,x,y,s,k,{col='#fffaf0',ink=INK,press=0,num=0}={}){if(k<=0)return;g.save();g.translate(x,y+press*10);g.scale(k,k);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(-s/2,-s/2+16-press*10,s,s,s*.2);g.fill();g.fillStyle='#b9ae9c';g.beginPath();g.roundRect(-s/2,-s/2+8-press*6,s,s,s*.2);g.fill();g.fillStyle=col;g.beginPath();g.roundRect(-s/2,-s/2,s,s*.94,s*.2);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.roundRect(-s*.38,-s*.42,s*.76,s*.2,s*.1);g.fill();txt(c,0,num?-s*.1:0,s*(num?.5:.6),ink,{al:'center'});if(num)txt(String(num),0,s*.29,s*.3,ink,{al:'center'});g.restore()}
// the brushed steel lift: u = how far the doors are open
function metal(x,w,c,y=-60,h=2040){const l=g.createLinearGradient(x,0,x+w,0);l.addColorStop(0,c[1]);l.addColorStop(.18,c[0]);l.addColorStop(.42,'#ffffff');l.addColorStop(.5,c[0]);l.addColorStop(.85,c[0]);l.addColorStop(1,c[1]);g.fillStyle=l;g.fillRect(x,y,w,h)}
function doors(c,u,label){const d=u*620;[[-60-d,600],[540+d,600]].forEach(([x,w],i)=>{g.save();g.beginPath();g.rect(x,-60,w,2040);g.clip();metal(x,w,c);g.fillStyle=c[0];g.globalAlpha=.55;g.fillRect(x,-60,w,2040);g.globalAlpha=.16;g.strokeStyle='#fff';g.lineWidth=2;for(let k=0;k<40;k++){const X=x+H(k+i*50)*w;g.beginPath();g.moveTo(X,-60);g.lineTo(X,1980);g.stroke()}g.globalAlpha=1;g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=6;g.beginPath();g.roundRect(x+(i?40:100),330,w-140,1400,30);g.stroke();
    if(label){const s=label.length>1?760:980;g.save();g.translate(i?-d+0:0,0);g.translate(i?2*d:-d,0);word(label,540,960,s,{lw:.1,col:'#fff',max:940,line:'rgba(0,0,0,.36)'});g.restore()}
    g.restore();g.fillStyle='rgba(0,0,0,.5)';g.fillRect(i?x:x+w-5,-60,5,2040)})}
// the display over the doors: an arrow going up and the floor
function display(label,t,k=1){if(k<=0)return;g.save();g.translate(540,250);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.fillStyle='#161018';g.beginPath();g.roundRect(-230,-80,460,160,36);g.fill();g.shadowColor='transparent';g.strokeStyle='#d8b25a';g.lineWidth=10;g.stroke();const y=((t*1.8)%1)*-24+10;g.fillStyle='#ff9d1c';g.shadowColor='#ff7a00';g.shadowBlur=26;g.beginPath();g.moveTo(-120,y-44);g.lineTo(-62,y+30);g.lineTo(-178,y+30);g.closePath();g.fill();txt(label,70,8,130,'#ff9d1c',{al:'center',max:240});g.restore()}
// lift buttons: hl lights one of them
function panel(t,at,hl,y0=700,step=.03){N.forEach((n,i)=>{const k=back(p(t,at+i*step,.22));if(k<=0)return;const x=240+(i%3)*300,y=y0+(i/3|0)*270,on=hl===i;g.save();g.translate(x,y);g.scale(k*(on?1.1:1),k*(on?1.1:1));g.shadowColor=on?NC[n][0]:'rgba(0,0,0,.45)';g.shadowBlur=on?70:26;g.shadowOffsetY=on?0:10;g.fillStyle=on?'#fff':'#d8dde2';g.beginPath();g.arc(0,0,122,0,7);g.fill();g.shadowColor='transparent';g.fillStyle=on?NC[n][0]:'#f4f1ea';g.beginPath();g.arc(0,0,102,0,7);g.fill();txt(n.slice(1),0,8,on?120:112,on?'#fff':INK,{al:'center'});g.restore()})}
function cabin(){metal(-60,1200,['#aeb6bd','#59626b']);g.fillStyle='rgba(20,18,34,.28)';g.fillRect(-60,-60,1200,2040);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=5;g.strokeRect(60,190,960,1640)}
function office(n,t,at){const u=io(p(t,at,.7));shot(n,mix(1.22,1.02,u)+p(t,at+.8,3)*.04,{cy:mix(700,FACE[n][1]*1920+20,u)})}
// a staff badge strip with the number and its strength
function strip(n,t,at){const k=back(p(t,at,.25));sheet(540,1500,860,176,36,'#fff',k,-1.5,()=>{g.fillStyle=NC[n][0];g.beginPath();g.roundRect(-430,-88,190,176,[36,0,0,36]);g.fill();word(n.slice(1),-335,6,130,{lw:.12,line:'rgba(0,0,0,.35)'});txt('STRENGTH AT WORK',-205,-42,40,'#6a6075',{w:800,max:590});txt(GIFT[n],-205,30,82,INK,{max:600})})}
// the whole badge on its lanyard
function badge(n,x,y,s,rot,k=1){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle='#2a2433';g.lineWidth=34*s;g.beginPath();g.moveTo(-150*s,-1500*s);g.lineTo(0,-20*s);g.lineTo(150*s,-1500*s);g.stroke();g.scale(s*k,s*k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=60;g.shadowOffsetY=20;g.fillStyle='#fff';g.beginPath();g.roundRect(-330,0,660,960,54);g.fill();g.shadowColor='transparent';g.fillStyle=NC[n][0];g.beginPath();g.roundRect(-330,0,660,150,[54,54,0,0]);g.fill();g.fillStyle='#2a2433';g.beginPath();g.roundRect(-70,22,140,30,15);g.fill();txt('MY HOME OFFICE',0,104,58,'#fff',{al:'center',max:560});tile(n,-280,180,560,480,{z:1.25,r:30});txt('STRENGTH AT WORK',0,722,44,'#6a6075',{al:'center',w:800});txt(GIFT[n],0,808,104,INK,{al:'center',max:580});g.fillStyle='#2a2433';for(let i=0,X=-200;X<200;i++){const w=4+H(i+n.length)*12;g.fillRect(X,872,w,48);X+=w+5+H(i+30)*8}g.restore()}
// the name of the example as keys, row by row
const WORDS=['RUBY','JANE','COLE'],SUM=[21,12,17];
function nameKeys(t,at,step,numAt,nstep){let i=0;WORDS.forEach((w,r)=>{[...w].forEach((c,j)=>{const a=at+i*step,na=numAt+i*nstep,on=numAt<90&&t>=na;key(c,numAt<90?150+j*190:240+j*200,720+r*250,176,back(p(t,a,.16)),{press:hit(t,a+.05,.12),num:on?val(c):0,col:on?VC(val(c)):'#fffaf0',ink:on?'#fff':INK});i++});if(numAt<90){const k=back(p(t,numAt+(i-1)*nstep+.05,.2));word('='+SUM[r],955,722+r*250,120,{k,col:YE,max:180})}})}
// letters A to Z in nine columns; which are lit follows the voice
function chart(t){const u=t<Q.b2-.03?1:t<Q.i9-.03?2:t<Q.i9m0-.02?2+Math.floor(p(t,Q.i9,Q.i9m0-Q.i9)*6.99):t<Q.j1m0-.02?9:t<Q.j1m1?10:10+Math.floor(p(t,Q.j1m1,.34)*16.99);
  for(let v=1;v<=9;v++){const x=100+(v-1)*110,k=back(p(t,Q.a1-.12+v*.015,.2));if(k<=0)continue;g.save();g.translate(x,560);g.scale(k,k);g.fillStyle=VC(v);g.beginPath();g.arc(0,0,48,0,7);g.fill();txt(String(v),0,5,66,'#fff',{al:'center'});g.restore()}
  for(let i=0;i<26;i++){const c=String.fromCharCode(65+i),x=100+(i%9)*110,y=720+(i/9|0)*150,on=i<u,now=i===u-1&&u<11;key(c,x,y,98*(now?1.2:1),back(p(t,Q.a1-.1+i*.008,.2)),{col:on?VC(val(c)):'#fffaf0',ink:on?'#fff':'#8b8294'})}
  const big=t<Q.b2-.03?['A','1',Q.a1]:t<Q.i9-.03?['B','2',Q.b2]:t<Q.j1m0-.02?['I','9',Q.i9m0]:['J','1',Q.j1m0];if(t>=big[2]-.03){const k=back(p(t,big[2]-.03,.2));sheet(540,1400,620,270,56,'#fff',k,-2,()=>{key(big[0],-180,-8,190,1,{col:VC(+big[1]),ink:'#fff'});txt('=',0,4,150,INK,{al:'center'});txt(big[1],180,8,210,VC(+big[1]),{al:'center'})})}}
window.draw=t=>{
  base();
  if(t<0){wall(9,['n1','n3','n5','n8','n7','n33'],{x:0,y:0,w:1080,h:1920,cols:2,gap:8,r:0,z:1.05});g.fillStyle='rgba(20,8,40,.3)';g.fillRect(0,0,1080,1920);word("WHAT'S YOUR",540,745,180);word('HOME',540,945,340,{col:YE});word('OFFICE?',540,1190,300,{col:YE});pill('YOUR NAME KNOWS',540,1420,68,'#fff',INK,{rot:-3});brand();return}
  let r=-1;N.forEach((n,i)=>{if(t>=Q[n]-.3)r=i});
  let sh=hit(t,Q.hook,.3)*8+hit(t,Q.knockm0,.2)*10+hit(t,Q.grabm0,.25)*8;for(const n of N)sh+=hit(t,Q[n]-.04,.2)*12;shake(t,sh);
  if(t<Q.grab-.3){
    const S=[['n5',Q.mini,'THE BEACH?'],['n7',Q.maxi,'A LIBRARY?'],['n33',Q.jung,'AN ACTUAL TREEHOUSE?']],i=S.filter(x=>t>=x[1]-.12).length-1;
    if(i<0){shot(N[hop(t)],1.05+kick(t)*.025,{cy:720});shade(.35,.75);word('YOUR NAME KNOWS',540,1290,150,pop(t,Q.hook));word('YOUR PERFECT',540,1430,150,pop(t,Q.hook+.55));word('HOME OFFICE!',540,1595,190,{...pop(t,Q.hookm0,.2,1.15),col:YE})}
    else{shot(S[i][0],mix(1.3,1.05,out(p(t,S[i][1]-.12,.4))),{cy:720});shade(.35,.75);g.fillStyle='rgba(255,255,255,'+hit(t,S[i][1]-.12,.12)*.8+')';g.fillRect(-60,-60,1200,2040);word(S[i][2],540,1450,200,{...pop(t,S[i][1],.2,1.15),col:i===2?YE:'#fff'})}
  }else if(t<Q.num-.08){
    cabin();panel(t,Q.grab-.25,t>Q.grabm0-.05?hop(t):-1,720,.012);word('HOP IN',540,270,200,pop(t,Q.grab));word('THE ELEVATOR!',540,460,200,{...pop(t,Q.grabm0,.2,1.2),col:YE});
  }else if(t<Q.a1-.12){
    bg(['#19b8c0','#04505c'],t);bits(t,PARTY,{n:16,a:.5});
    if(t<Q.sp-.04){word('FIRST, YOUR',540,640,170,pop(t,Q.num));word('EXPRESSION',540,850,240,{...pop(t,Q.numm0,.2,1.15),col:YE});word('NUMBER!',540,1060,240,{...pop(t,Q.numm0+.45,.2,1.1),col:YE})}
    else{word('SPELL YOUR',540,260,150,pop(t,Q.sp));word('FULL BIRTH NAME!',540,420,170,{...pop(t,Q.spm0),col:YE});nameKeys(t,Q.sp+.05,.085,99,0)}
  }else if(t<Q.add-.05){
    bg(['#7a2bd6','#2a0f5f'],t);word(t<Q.j1-.04?'LETTERS TO NUMBERS!':'J STARTS AGAIN AT 1!',540,330,150,{...pop(t,t<Q.j1-.04?Q.a1:Q.j1),col:t<Q.j1-.04?'#fff':YE});chart(t);
  }else if(t<Q.mast-.05){
    bg(['#ff7a1c','#8f1a4a'],t);
    if(t<Q.shr-.04){word('ADD UP',540,260,170,pop(t,Q.add));word('EVERY LETTER!',540,430,180,{...pop(t,Q.addm0),col:YE});nameKeys(t,-9,0,Q.add,.05)}
    else{word('SHRINK IT DOWN!',540,420,190,{...pop(t,Q.shr),col:YE});sheet(540,800,940,240,56,'#fff',back(p(t,Q.shr,.2)),0,()=>txt('21 + 12 + 17 = 50',0,8,100,INK,{al:'center',max:840}));sheet(540,1140,940,320,60,'#fff',back(p(t,Q.shr+.25,.22)),0,()=>{txt('5 + 0  =',-370,8,140,INK,{max:480});g.fillStyle=NC.n5[0];g.beginPath();g.roundRect(170,-118,236,236,50);g.fill();word('5',288,10,200,{lw:0})})}
  }else if(t<Q.got-.1){
    bg(['#7a2bd6','#2a0f5f'],t);if(t<Q.keep-.05)word('11, 22 AND 33?',540,330,170,pop(t,Q.mast));else{bits(t,PARTY,{n:30});word('KEEP THOSE!',540,330,200,{...pop(t,Q.keep,.2,1.12),col:YE})}
    [['n11',Q.mast],['n22',Q.mastm0],['n33',Q.mastm1]].forEach(([n,at],i)=>{const k=back(p(t,at-.05,.24));if(k<=0)return;g.save();g.translate(540,680+i*370);g.scale(k*(1+(t>Q.keep?kick(t)*.02:0)),k);g.fillStyle=NC[n][0];g.beginPath();g.roundRect(-470,-175,940,350,50);g.fill();tile(n,-470,-175,500,350,{z:1,r:50});g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-470,-175,940,350,50);g.stroke();word(n.slice(1),250,8,270,{col:YE});g.restore()});
  }else if(t<Q.tw-.08){
    const n=N[Math.max(r,0)],a=Q[n],b=Q[n+'m0'],c=Q[n+'m1'],prev=()=>{if(r>0){const q=N[r-1];office(q,t,Q[q+'m0']-.2);shade(.2,.8)}else{cabin();panel(t,-9,t<Q.knock-.05?hop(t):Math.floor(p(t,Q.knock,.9)*11.99),720);
        if(t<Q.knock-.05)word('GOT YOUR NUMBER?',540,380,170,pop(t,Q.got));else word('GOING UP!',540,380,240,{...pop(t,Q.knock,.2,1.2),col:YE})}};
    if(r<0)prev();else{
      const shut=out(p(t,a-.3,.22)),open=io(p(t,b-.22,.42));
      if(t<b-.22){if(shut<1)prev();doors(NC[n],1-shut,n.slice(1));display(n.slice(1),t,shut)}
      else{office(n,t,b-.2);shade(.2,.8);if(open<1){doors(NC[n],open,n.slice(1));display(n.slice(1),t,1-open)}}
      if(open>=1)bits(t,PARTY,{n:14,a:.6});
      if(t>=b-.02){word(NAME[n],540,1330,190,{...pop(t,b,.2,1.15),col:YE,max:980});strip(n,t,Math.min(b+.45,c-.15));word(LINE[n],540,1690,120,{...pop(t,c-.03),max:960})}
    }
  }else if(t<Q.boss-.06){
    const n=N[hop(t)];bg(NC[n],t);bits(t,PARTY,{n:20,a:.7});badge(n,540,590,1.12,Math.sin((t-Q.tw)*4)*.05*Math.exp(-(t-Q.tw)*.5),1);
    if(t<Q.st-.04){word('NOW, CHECK',540,300,150,pop(t,Q.tw));word('YOUR BADGE!',540,470,190,{...pop(t,Q.twm1-.12,.2,1.15),col:YE})}else{word("THAT'S YOUR",540,300,150,pop(t,Q.st));word('STRENGTH AT WORK!',540,460,170,{...pop(t,Q.stm0),col:YE})}
  }else if(t<Q.tell-.06){
    shot('n8',mix(1.5,1.15,out(p(t,Q.boss-.06,.4))),{cy:720});shade(.35,.8);word('DOES YOUR',540,1370,180,pop(t,Q.boss));word('BOSS KNOW?',540,1560,230,{...pop(t,Q.bossm0+.1,.2,1.15),col:YE});
  }else if(t<Q.cta-.06){
    bg(['#2458e0','#0b1450'],t);wall(t,N,{x:40,y:420,w:1000,h:1100,cols:3,gap:16,z:1.05,at:Q.tell-.1,step:.02,hl:hop(t),dim:.3});word('TELL ME YOUR NUMBER',540,205,140,pop(t,Q.tell));word('IN THE COMMENTS!',540,340,160,{...pop(t,Q.tellm0),col:YE});
  }else finale(t,Q.cta,'AND GET YOUR','EXPRESSION NUMBER',Q.ctam0,Q.urlm0,N,4);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.hookm0, 0.06);
for (const k of ["mini", "maxi", "jung"]) {
  fx.whoosh(Q[k] - 0.2, 0.3, 0.6);
  fx.snap(Q[k], 1);
}
fx.whoosh(Q.grab - 0.25, 0.3);
fx.chime(Q.grabm0, 0.06);
fx.whoosh(Q.num - 0.2, 0.3);
for (let i = 0; i < 12; i++) fx.snap(Q.sp + 0.05 + i * 0.085, 0.45);
for (const k of ["a1", "b2", "i9m0", "j1m0"]) fx.snap(Q[k], 1);
fx.whoosh(Q.add - 0.2, 0.3);
for (let i = 0; i < 12; i++) fx.snap(Q.add + i * 0.05, 0.4);
fx.chime(Q.shr + 0.35, 0.06);
fx.whoosh(Q.mast - 0.2, 0.3);
for (const k of ["mast", "mastm0", "mastm1"]) fx.snap(Q[k], 1);
fx.chime(Q.keep, 0.06);
fx.whoosh(Q.got - 0.2, 0.3);
fx.whoosh(Q.knock, 1.2, 0.8);
for (const n of NUMS) {
  fx.boom(Q[`n${n}`] - 0.06, false);
  fx.chime(Q[`n${n}m0`] - 0.24, 0.05);
  fx.whoosh(Q[`n${n}m0`] - 0.2, 0.4, 0.6);
}
fx.whoosh(Q.tw - 0.25, 0.35);
fx.snap(Q.twm1, 1);
fx.chime(Q.stm0, 0.06);
fx.whoosh(Q.boss - 0.2, 0.3);
fx.snap(Q.bossm0, 1);
fx.whoosh(Q.tell - 0.2, 0.3);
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
