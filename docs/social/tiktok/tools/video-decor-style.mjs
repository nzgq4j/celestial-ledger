// "Your Decor Style" TikTok video: find your number, then a paint roller paints in the room of each of the twelve.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; the painted rooms in its art folder.
// Usage: node docs/social/tiktok/tools/video-decor-style.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "decor-style");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const js = String.raw`
const NUMS=${JSON.stringify(NUMS)},N=NUMS.map(n=>'n'+n);
Object.assign(FACE,{n1:[.42,.39],n2:[.53,.31],n3:[.5,.31],n4:[.5,.34],n5:[.55,.35],n6:[.48,.34],n7:[.48,.36],n8:[.49,.31],n9:[.5,.35],n11:[.5,.35],n22:[.5,.37],n33:[.5,.39]});
const NC={n1:['#ef2b35','#c4121c'],n2:['#ff7a4d','#e4542a'],n3:['#ffc21a','#eda000'],n4:['#3fb535','#238a22'],n5:['#19c0cf','#0895a4'],n6:['#2f66ee','#1a45c0'],n7:['#8a3be0','#6420b4'],n8:['#ee1c98','#c00a74'],n9:['#dd7383','#bb5264'],n11:['#8d86ee','#6259cc'],n22:['#129a55','#0a7540'],n33:['#9a45c8','#742c9c']};
const STYLE={n1:'MINIMALIST!',n2:'JAPANDI!',n3:'MAXIMALIST!',n4:'CRAFTSMAN!',n5:'BOHO!',n6:'COTTAGECORE!',n7:'DARK ACADEMIA!',n8:'ART DECO!',n9:'VINTAGE!',n11:'WHIMSIGOTH!',n22:'INDUSTRIAL!',n33:'BIOPHILIC!'};
const LINE={n2:'TWO OF EVERYTHING!',n3:'MORE IS MORE IS MORE!',n4:'NOT ONE WOBBLY TABLE!',n5:'SOUVENIRS ON EVERY SHELF!',n6:'BLANKETS FOR EVERYBODY!',n7:'BOOKS UP TO THE CEILING!',n8:'GOLD ON TOP OF GOLD!',n9:'EVERY TEAPOT HAS A STORY!',n11:'MOONS ON EVERYTHING!',n22:'THOSE ARE REAL STEEL BEAMS!',n33:'THE LIVING ROOM IS ALIVE!'};
const TEAL=['#19b8c0','#04505c'];
// one part of the birthday: a white card that shrinks to one digit
function part(t,y,label,big,steps,digit,col,at,go){const u=back(p(t,at,.24));if(u<=0)return;const d=t>=go,q=d?back(p(t,go,.26)):0;g.save();g.translate(540,y);g.scale(u,u);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(-480,-150,960,300,56);g.fill();g.shadowColor='transparent';txt(label,-430,-92,46,col,{max:560});
  if(!d){txt(big,-430,34,150,INK,{max:860})}
  else{txt(big,-430,0,92,INK,{max:560});txt(steps,-430,92,52,'#5b5168',{w:800,max:590});g.save();g.translate(330,0);g.scale(q,q);g.fillStyle=col;g.beginPath();g.roundRect(-120,-120,240,240,54);g.fill();word(digit,0,10,210,{lw:0,max:196});g.restore()}
  g.restore()}
const chip=(s,x,y,size,col,k,rot=0)=>sheet(x,y,size,size,size*.23,col,k,rot,()=>word(s,0,size*.04,size*.72,{lw:0,max:size*.84}));
// a paint roller; dir 1 = rolling down (handle above), -1 = rolling up (handle below)
function roller(x,y,w,col,dir=1,spin=0){g.save();g.translate(x,y);g.scale(1,-dir);const h=150;
  g.lineCap='round';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=26;g.shadowOffsetY=10;
  g.strokeStyle='#8d949c';g.lineWidth=26;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2+44,0);g.lineTo(w/2+44,170);g.lineTo(0,215);g.lineTo(0,300);g.stroke();g.strokeStyle='#dfe4e8';g.lineWidth=9;g.stroke();
  g.fillStyle='#ffb300';g.beginPath();g.roundRect(-36,290,72,300,34);g.fill();g.shadowColor='transparent';g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.roundRect(-20,306,16,264,8);g.fill();
  const l=g.createLinearGradient(0,-h/2,0,h/2);l.addColorStop(0,'rgba(0,0,0,.5)');l.addColorStop(.35,'rgba(255,255,255,.35)');l.addColorStop(.6,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(0,0,0,.5)');
  g.fillStyle=col;g.beginPath();g.roundRect(-w/2,-h/2,w,h,26);g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.2)';for(let i=0;i<60;i++){const v=((H(i+9)+spin)%1)*h-h/2;g.beginPath();g.arc((H(i)-.5)*w,v,4+H(i+30)*7,0,7);g.fill()}g.restore();
  g.fillStyle=l;g.beginPath();g.roundRect(-w/2,-h/2,w,h,26);g.fill();g.fillStyle='#4b5157';g.beginPath();g.roundRect(-w/2-14,-46,18,92,8);g.roundRect(w/2-4,-46,18,92,8);g.fill();g.restore()}
// paints a picture onto the screen in strips, up and down in turn, with the wet edge under the roller
function paint(u,draw,col,n=2,first=1){if(u<=0)return;if(u>=1){draw();return}const w=1080/n;let R=null;g.save();g.beginPath();
  for(let i=0;i<n;i++){const q=cl(u*n-i);if(q<=0)continue;const d=i%2?-first:first,e=q*2180-130,x=i*w;if(q<1)R=[x+w/2,d>0?e:1920-e,d];
    const Y=k=>{const y=e+Math.sin(k*9+i*4)*14+Math.sin(k*23+i)*9;return d>0?y:1920-y},z=d>0?-60:1980;g.moveTo(x-1,z);for(let k=0;k<=12;k++)g.lineTo(x-1+k*(w+2)/12,Y(k/12));g.lineTo(x+w+1,z);g.closePath()}
  g.clip();draw();g.restore();if(R)roller(R[0],R[1],w*.93,col,R[2],u*7)}
// the paint of a number: the wall in its colour, the number in white, and a paint chip label
function coat(n,t,at){const [a,b]=NC[n],l=g.createLinearGradient(0,0,0,1920);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);
  g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<9;i++)g.fillRect(i*240-60,-60,120,2040);const s=n.slice(1),k=mix(1.25,1,out(p(t,at,.2)));word(s,540,800,s.length>1?760:980,{k,lw:.1,col:'#fff',max:960,line:'rgba(0,0,0,.28)'});
  pill(s.length>1?'MASTER NUMBER':'LIFE PATH',540,1420,86,s.length>1?YE:'#fff',INK,{k,rot:-3})}
// a room: starts close on the decor and pulls back to show who lives there
function room(n,t,at){const u=io(p(t,at+.1,.8));shot(n,mix(1.34,1.03,u)+p(t,at+.9,3)*.045,{cy:mix(700,790,u)})}
const crowd=(t,at,hl,o={})=>wall(t,N,{x:40,y:330,w:1000,h:1180,cols:3,gap:16,z:1.05,at,step:.02,hl,dim:.3,...o});
const hop=t=>((beatNo(t)*5)%12+12)%12;
// a bare room waiting for paint
function bare(){let l=g.createLinearGradient(0,0,0,1500);l.addColorStop(0,'#efe6d8');l.addColorStop(1,'#d9cbb6');g.fillStyle=l;g.fillRect(-60,-60,1200,1560);l=g.createLinearGradient(0,1500,0,1920);l.addColorStop(0,'#8a5a34');l.addColorStop(1,'#4a2c16');g.fillStyle=l;g.fillRect(-60,1500,1200,480);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=5;for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(540+i*120,1500);g.lineTo(540+i*330,1980);g.stroke()}g.fillStyle='#fffaf0';g.fillRect(-60,1440,1200,70);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(-60,1506,1200,8)}
// two rooms side by side: the style and the accent
function combo(t,a1,a2,l1,l2){[['n7',a1,285,-3,l1,'DARK ACADEMIA'],['n3',a2,795,3,l2,'MAXIMALIST']].forEach(([n,at,x,rot,lab,name])=>{const k=back(p(t,at,.25));if(k<=0)return;g.save();g.translate(x,1010);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=46;g.shadowOffsetY=18;g.fillStyle='#fff';g.beginPath();g.roundRect(-238,-440,476,880,48);g.fill();g.shadowColor='transparent';tile(n,-222,-424,444,660,{z:1.03,r:36});txt(lab,0,290,48,NC[n][1],{al:'center',max:430});txt(name,0,365,54,INK,{al:'center',max:430});g.restore()});
  const k=back(p(t,a2+.1,.2));if(k>0){g.save();g.translate(540,1010);g.scale(k,k);g.fillStyle=YE;g.beginPath();g.arc(0,0,78,0,7);g.fill();g.fillStyle=INK;g.fillRect(-42,-10,84,20);g.fillRect(-10,-42,20,84);g.restore()}}
// letters of the example name become numbers
function letters(t,at,at2){const rows=['MAYA','ROSE','LANE'],val=c=>(c.charCodeAt(0)-65)%9+1;let i=0;rows.forEach((s,r)=>[...s].forEach((c,j)=>{const x=192+j*232,y=690+r*240,k=back(p(t,at+i*.02,.2)),u=p(t,at2-.1+i*.03,.2),f=Math.abs(Math.cos(u*Math.PI));i++;if(k<=0)return;const d=u>.5;g.save();g.translate(x,y);g.scale(k*Math.max(.04,f),k);g.fillStyle=d?NC[N[val(c)-1]][0]:'#fff';g.beginPath();g.roundRect(-104,-104,208,208,38);g.fill();txt(d?String(val(c)):c,0,8,150,d?'#fff':INK,{al:'center'});g.restore()}));
  word('= 3',540,1450,230,{...pop(t,at2+.38,.2,1.15),col:YE})}
window.draw=t=>{
  base();
  if(t<0){const c=['n1','n3','n7','n8','n11','n33'];wall(9,c,{x:0,y:0,w:1080,h:1920,cols:2,gap:8,r:0,z:1.05});g.fillStyle='rgba(20,8,40,.3)';g.fillRect(0,0,1080,1920);word("WHAT'S YOUR",540,745,180);word('DECOR',540,945,320,{col:YE});word('STYLE?',540,1200,320,{col:YE});pill('YOUR BIRTHDAY KNOWS',540,1420,68,'#fff',INK,{rot:-3});brand();return}
  let r=-1;N.forEach((n,i)=>{if(t>=Q[n]-.3)r=i});
  let sh=hit(t,Q.hook,.3)*8+hit(t,Q.knockm0,.2)*10;for(const n of N)sh+=hit(t,Q[n]-.02,.2)*12;shake(t,sh);
  if(t<Q.grab-.3){
    const S=[['n1',Q.mini,'MINIMALIST?'],['n3',Q.maxi,'MAXIMALIST?'],['n33',Q.jung,'TOTAL JUNGLE?']],s=S.filter(x=>t>=x[1]-.05).pop();
    shot(s?s[0]:N[hop(t)],s?mix(1.25,1.05,out(p(t,s[1]-.05,.3))):1.05+kick(t)*.025,{cy:720});shade(.35,.75);
    if(!s){word('YOUR BIRTHDAY',540,1290,150,pop(t,Q.hook));word('ALREADY PICKED',540,1430,140,pop(t,Q.hookm0));word('YOUR DECOR STYLE!',540,1590,190,{...pop(t,Q.hookm1,.2,1.15),col:YE})}
    else word(s[2],540,1450,200,{...pop(t,s[1],.2,1.15),col:s[0]==='n33'?YE:'#fff'});
  }else if(t<Q.num-.05){
    bare();const C=['n1','n2','n3','n4','n5','n6','n7','n8'],u=p(t,Q.grab-.2,1.25);paint(u,()=>C.forEach((n,i)=>{g.fillStyle=NC[n][0];g.fillRect(i*270%1080-1,i>3?960:-60,272,1080)}),NC[C[Math.min(3,Math.floor(u*4))]][0],4);
    word('GRAB A',540,780,200,pop(t,Q.grab));word('PAINT ROLLER!',540,980,230,{...pop(t,Q.grabm0),col:YE});
  }else if(t<Q.add-.05){
    bg(TEAL,t);bits(t,PARTY,{n:16,a:.5});
    if(t<Q.sh-.05){word('FIRST,',540,230,130,pop(t,Q.num));word('YOUR NUMBER!',540,365,150,{...pop(t,Q.numm0),col:YE})}else word(t<Q.shm1-.05?'SHRINK YOUR MONTH!':t<Q.shm2-.05?'SHRINK YOUR DAY!':'SHRINK YOUR YEAR!',540,300,170,{...pop(t,t<Q.shm1-.05?Q.sh:t<Q.shm2-.05?Q.shm1:Q.shm2),col:YE});
    part(t,640,'MONTH','JULY','7th month','7',NC.n1[0],Q.num,Q.shm0);
    part(t,1000,'DAY','24','2 + 4 = 6','6',NC.n6[0],Q.num+.12,Q.shm1);
    part(t,1360,'YEAR','1984','1+9+8+4 = 22','22',NC.n22[0],Q.num+.24,Q.shm2+.15);
  }else if(t<Q.mast-.05){
    bg(['#ff7a1c','#8f1a4a'],t);const c=[NC.n1[0],NC.n6[0],NC.n22[0]];
    if(t<Q.again-.05)word('ADD THEM UP!',540,420,180,pop(t,Q.add));else word('AND SHRINK IT AGAIN!',540,420,180,{...pop(t,Q.again),col:YE});
    [0,1,2].forEach(i=>chip(['7','6','22'][i],210+i*330,760,240,c[i],back(p(t,Q.add+i*.08,.2)),(i-1)*4));[0,1].forEach(i=>word('+',375+i*330,760,130,{k:back(p(t,Q.add+.06+i*.08,.2))}));
    if(t<Q.again-.05)word('= 35',540,1160,260,{...pop(t,Q.add+.25,.2,1.15),col:YE});
    else sheet(540,1160,900,300,60,'#fff',back(p(t,Q.again,.24)),0,()=>{txt('35  →  3 + 5  =',-390,8,104,INK,{max:560});g.fillStyle=NC.n8[0];g.beginPath();g.roundRect(190,-110,220,220,50);g.fill();word('8',300,10,190,{lw:0})});
  }else if(t<Q.got-.1){
    bg(['#7a2bd6','#2a0f5f'],t);if(t<Q.keep-.05)word('11, 22 AND 33?',540,330,170,pop(t,Q.mast));else{bits(t,PARTY,{n:30});word('KEEP THOSE!',540,330,200,{...pop(t,Q.keep,.2,1.12),col:YE})}
    [['n11',Q.mast],['n22',Q.mastm0],['n33',Q.mastm1]].forEach(([n,at],i)=>{const k=back(p(t,at-.05,.24));if(k<=0)return;g.save();g.translate(540,680+i*370);g.scale(k*(1+(t>Q.keep?kick(t)*.02:0)),k);g.fillStyle=NC[n][0];g.beginPath();g.roundRect(-470,-175,940,350,50);g.fill();tile(n,-470,-175,500,350,{z:1,r:50});g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-470,-175,940,350,50);g.stroke();word(n.slice(1),250,8,270,{col:YE});g.restore()});
  }else if(t<Q.tw-.08){
    const n=N[Math.max(r,0)],a=Q[n],b=Q[n+'m0'],c=Q[n+'m1'],prev=()=>{if(r>0){room(N[r-1],t,Q[N[r-1]+'m0']-.2);shade(.2,.8)}else{bare();
        if(t<Q.knock-.05){word('GOT YOUR',540,620,190,pop(t,Q.got));word('NUMBER?',540,820,240,{...pop(t,Q.got+.25),col:YE})}else{word("LET'S",540,600,240,pop(t,Q.knock));word('DECORATE!',540,820,270,{...pop(t,Q.knockm0,.2,1.2),col:YE})}
        if(r<0){const w=Math.sin(t*9)*26;roller(540+w,1180,520,NC.n1[0],-1,t)}}};
    if(r<0)prev();else{
      const u=io(p(t,b-.24,.5));
      if(u<1){const q=p(t,a-.3,.3);if(q<1)prev();paint(q,()=>coat(n,t,a),NC[n][0],1,r%2?1:-1)}
      paint(u,()=>{room(n,t,b-.2);shade(.2,.8)},NC[n][0],2,r%2?1:-1);
      if(u>=1)bits(t,PARTY,{n:18});
      if(u>=.5||t>b+.05)word(STYLE[n],540,1420,210,{...pop(t,b+.02,.2,1.15),col:YE,max:960});
      if(n==='n1'){word('ONE CHAIR!',540,1590,130,{...pop(t,c-.03)});word('BUT WHAT A CHAIR!',540,1735,112,{...pop(t,Q.n1m2-.03)})}else word(LINE[n],540,1580,112,{...pop(t,c-.03),max:920});
    }
  }else if(t<Q.exp-.06){
    bg(['#e0128a','#4a0a34'],t);speed(t,.35,860);word('WANT A',540,760,220,pop(t,Q.tw));word('TWIST?',540,1010,330,{...pop(t,Q.twm0,.2,1.2),col:YE,rot:-4});
  }else if(t<Q.hid-.06){
    bg(['#e0128a','#4a0a34'],t);word('YOUR EXPRESSION NUMBER',540,260,140,pop(t,Q.exp));word('IS YOUR ACCENT STYLE!',540,410,150,{...pop(t,Q.expm1-.2),col:YE});combo(t,Q.exp,Q.expm1-.2,'LIFE PATH = STYLE','EXPRESSION = ACCENT');
  }else if(t<Q.so-.08){
    bg(TEAL,t);word("IT'S HIDING IN YOUR",540,260,140,pop(t,Q.hid));word('FULL BIRTH NAME!',540,410,160,{...pop(t,Q.hidm0),col:YE});letters(t,Q.hid,Q.hidm0);
  }else if(t<Q.tell-.06){
    bg(['#8a3fa0','#2a0f3f'],t);bits(t,PARTY,{n:24});word("SO, WHAT'S YOUR",540,250,140,pop(t,Q.so));word('COMBO?',540,420,230,{...pop(t,Q.som0-.05,.2,1.15),col:YE});combo(t,Q.so-.1,Q.so,'LIFE PATH 7','EXPRESSION 3');
  }else if(t<Q.cta-.06){
    bg(['#2458e0','#0b1450'],t);crowd(t,Q.tell-.1,hop(t),{y:420,h:1100});word('TELL ME',540,205,140,pop(t,Q.tell));word('IN THE COMMENTS!',540,340,160,{...pop(t,Q.tellm0-.2),col:YE});
  }else finale(t,Q.cta,'AND GET','BOTH NUMBERS',Q.ctam0,Q.urlm0,N,4);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.hookm1, 0.06);
for (const k of ["mini", "maxi", "jung"]) {
  fx.whoosh(Q[k] - 0.2, 0.25, 0.5);
  fx.snap(Q[k], 1);
}
for (let i = 0; i < 4; i++) fx.whoosh(Q.grab - 0.2 + i * 0.31, 0.3, 0.6);
fx.whoosh(Q.num - 0.2, 0.3);
for (const k of ["shm0", "shm1", "shm2"]) fx.snap(Q[k], 1);
fx.whoosh(Q.add - 0.2, 0.3);
fx.chime(Q.again + 0.3, 0.06);
fx.whoosh(Q.mast - 0.2, 0.3);
for (const k of ["mast", "mastm0", "mastm1"]) fx.snap(Q[k], 1);
fx.chime(Q.keep, 0.06);
fx.whoosh(Q.got - 0.2, 0.3);
fx.boom(Q.knockm0, false);
NUMS.forEach((n, i) => {
  fx.whoosh(Q[`n${n}`] - 0.3, 0.3, 0.5);
  fx.boom(Q[`n${n}`], false);
  fx.whoosh(Q[`n${n}m0`] - 0.24, 0.5, 0.7);
  if (i % 3 === 0 || n > 9) fx.chime(Q[`n${n}m0`] + 0.25, 0.05);
});
fx.whoosh(Q.tw - 0.25, 0.35);
fx.boom(Q.twm0, false);
fx.snap(Q.expm1 - 0.2, 1);
fx.whoosh(Q.hidm0 - 0.1, 0.5);
fx.chime(Q.hidm0 + 0.5, 0.06);
fx.whoosh(Q.so - 0.2, 0.3);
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
