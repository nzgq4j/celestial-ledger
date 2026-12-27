// "Your Dream Home" TikTok video: find your number, then a front door opens on the home of each of the twelve.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; the painted homes in its art folder.
// Usage: node docs/social/tiktok/tools/video-dream-homes.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "dream-homes");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const js = String.raw`
const NUMS=${JSON.stringify(NUMS)},N=NUMS.map(n=>'n'+n);
for(const n of N)FACE[n]=[.5,.4];
const NC={n1:['#ef2b35','#8f0b12'],n2:['#ff7a4d','#a83216'],n3:['#ffc21a','#b87600'],n4:['#3fb535','#14591a'],n5:['#19c0cf','#04646f'],n6:['#2f66ee','#0f2a80'],n7:['#8a3be0','#36107a'],n8:['#ee1c98','#820a50'],n9:['#dd7383','#8a3444'],n11:['#8d86ee','#33298a'],n22:['#129a55','#064a29'],n33:['#9a45c8','#43126b'],q:['#7a2bd6','#2a0f5f']};
const HOME={n1:'GLASS HOUSE ON A CLIFF!',n2:'COZY GARDEN COTTAGE!',n3:'RAINBOW LOFT!',n4:'SOLID BRICK BEAUTY!',n5:'HOME ON WHEELS!',n6:'BIG OLD FARMHOUSE!',n7:'CABIN IN THE WOODS!',n8:'THE PENTHOUSE!',n9:'SUNNY VILLA!',n11:'MOONLIT OBSERVATORY!',n22:'AN ACTUAL CASTLE!',n33:'A LIGHTHOUSE!'};
const LINE={n1:'FIRST ONE UP THE HILL!',n2:'TWO ROCKING CHAIRS!',n3:'KARAOKE IN THE KITCHEN!',n4:'BUILT BY HAND!',n5:'NEW BACKYARD EVERY MORNING!',n6:"EVERYBODY'S STAYING FOR DINNER!",n7:'NO DOORBELL!',n8:'PRIVATE ELEVATOR!',n9:'THE WHOLE BLOCK IS INVITED!',n11:'STARGAZING FROM BED!',n22:'NEEDS ITS OWN ZIP CODE!',n33:'ALWAYS LEAVES THE LIGHT ON!'};
const VIO=['#8a4fe8','#2a0f5f'],DOOR={};
// a painted front door for each number, drawn once
function door(n){if(DOOR[n])return DOOR[n];const c=document.createElement('canvas');c.width=1080;c.height=1920;const d=c.getContext('2d'),[a,b]=NC[n];
  let l=d.createLinearGradient(0,0,1080,1920);l.addColorStop(0,a);l.addColorStop(1,b);d.fillStyle=l;d.fillRect(0,0,1080,1920);
  const panel=(x,y,w,h,r)=>{d.fillStyle='rgba(0,0,0,.26)';d.beginPath();d.roundRect(x-10,y-10,w+20,h+20,r+8);d.fill();d.fillStyle='rgba(255,255,255,.28)';d.beginPath();d.roundRect(x+4,y+4,w+6,h+6,r);d.fill();const q=d.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,a);q.addColorStop(1,b);d.fillStyle=q;d.beginPath();d.roundRect(x,y,w,h,r);d.fill()};
  const gold=(x,y,r)=>{const q=d.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#fffbe0');q.addColorStop(.4,'#ffd34a');q.addColorStop(1,'#a86400');return q};
  panel(130,210,820,1010,[400,400,30,30]);panel(130,1330,370,440,26);panel(580,1330,370,440,26);
  d.strokeStyle='rgba(0,0,0,.35)';d.lineWidth=36;d.strokeRect(0,0,1080,1920);
  d.shadowColor='rgba(0,0,0,.5)';d.shadowBlur=30;d.shadowOffsetY=14;d.fillStyle=gold(1000,1275,58);d.beginPath();d.arc(1000,1275,58,0,7);d.fill();d.shadowColor='transparent';
  const s=n==='q'?'?':n.slice(1),z=s.length>1?600:820;d.font='900 '+z+"px 'Work Sans'";d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';d.strokeStyle='#3a1c00';d.lineWidth=70;d.strokeText(s,540,770);const q=d.createLinearGradient(0,450,0,1100);q.addColorStop(0,'#fff3b0');q.addColorStop(.5,'#ffce35');q.addColorStop(1,'#e08a00');d.fillStyle=q;d.fillText(s,540,770);
  return DOOR[n]=c}
// the door hinged on its left edge; a = 0 shut, 1 open, swinging into the room
function swing(n,x,y,w,h,a){if(a>=1)return;const c=door(n),S=a<=0?1:40,th=a*Math.PI/2,co=Math.cos(th),si=Math.sin(th)*.62,X=u=>x+u*w*co/(1+u*si);
  for(let i=0;i<S;i++){const u=i/S,v=(i+1)/S,H2=h/(1+(u+v)/2*si);g.drawImage(c,u*1080,0,1080/S,1920,X(u),y+(h-H2)/2,X(v)-X(u)+.8,H2)}
  if(a>0){const l=g.createLinearGradient(x,0,X(1),0);l.addColorStop(0,'rgba(0,0,0,'+a*.25+')');l.addColorStop(1,'rgba(0,0,0,'+a*.6+')');g.fillStyle=l;g.beginPath();g.moveTo(x,y);g.lineTo(X(1),y+(h-h/(1+si))/2);g.lineTo(X(1),y+(h+h/(1+si))/2);g.lineTo(x,y+h);g.fill()}}
// one part of the birthday: a white card that shrinks to one digit
function part(t,y,label,big,steps,digit,col,at,go){const u=back(p(t,at,.24));if(u<=0)return;const d=t>=go,q=d?back(p(t,go,.26)):0;g.save();g.translate(540,y);g.scale(u,u);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(-480,-150,960,300,56);g.fill();g.shadowColor='transparent';txt(label,-430,-92,46,col,{max:560});
  if(!d){txt(big,-430,34,150,INK,{max:860})}
  else{txt(big,-430,0,92,INK,{max:560});txt(steps,-430,92,52,'#5b5168',{w:800,max:590});g.save();g.translate(330,0);g.scale(q,q);g.fillStyle=col;g.beginPath();g.roundRect(-120,-120,240,240,54);g.fill();word(digit,0,10,210,{lw:0});g.restore()}
  g.restore()}
const chip=(s,x,y,size,col,k,rot=0)=>sheet(x,y,size,size,size*.23,col,k,rot,()=>word(s,0,size*.04,size*.72,{lw:0,max:size*.84}));
// a home: the camera starts close to the house and pulls back to show who lives there
function home(n,t,at){const u=io(p(t,at+.05,.85));shot(n,mix(1.42,1.03,u)+p(t,at+.9,3)*.045,{cy:mix(620,850,u),f:[.5,mix(.17,.4,u)]})}
const crowd=(t,at,hl,o={})=>wall(t,N,{x:40,y:330,w:1000,h:1180,cols:3,gap:16,z:1.05,at,step:.02,hl,dim:.3,...o});
const hop=t=>((beatNo(t)*5)%12+12)%12;
window.draw=t=>{
  base();
  if(t<0){wall(9,N,{x:0,y:0,w:1080,h:1920,cols:3,gap:8,r:0,z:1.05});g.fillStyle='rgba(30,8,60,.4)';g.fillRect(0,0,1080,1920);word("WHAT'S YOUR",540,760,180);word('DREAM',540,960,320,{col:YE});word('HOME?',540,1220,320,{col:YE});pill('YOUR BIRTHDAY KNOWS',540,1440,70,'#fff',INK,{rot:-3});brand();return}
  let r=-1;N.forEach((n,i)=>{if(t>=Q[n]-.2)r=i});
  let sh=hit(t,Q.hook,.3)*8+hit(t,Q.knock,.2)*16+hit(t,Q.knockm0,.2)*20;for(const n of N)sh+=hit(t,Q[n]-.04,.2)*12;shake(t,sh);
  if(t<Q.open-.05){
    const n=t<Q.loft-.05?N[hop(t)]:t<Q.cozy-.05?'n3':t<Q.cas-.05?'n2':'n22',a=t<Q.loft-.05?-9:t<Q.cozy-.05?Q.loft:t<Q.cas-.05?Q.cozy:Q.cas;shot(n,(a<0?1.05+kick(t)*.025:mix(1.25,1.05,out(p(t,a-.05,.3)))),{cy:720});shade(.35,.75);
    if(t<Q.loft-.05){word('YOUR BIRTHDAY',540,1290,150,pop(t,Q.hook));word('KNOWS YOUR',540,1430,140,pop(t,Q.hookm0));word('DREAM HOME!',540,1590,190,{...pop(t,Q.hookm1,.2,1.15),col:YE})}
    else word(n==='n3'?'CITY LOFT?':n==='n2'?'COZY COTTAGE?':'FULL-ON CASTLE?',540,1450,200,{...pop(t,a,.2,1.15),col:n==='n22'?YE:'#fff'});
  }else if(t<Q.num-.05){
    bg(VIO,t);bits(t,PARTY,{n:20,a:.6});word("LET'S OPEN",540,210,150,pop(t,Q.open));word('SOME DOORS!',540,360,170,{...pop(t,Q.openm0),col:YE});
    N.forEach((n,i)=>{const w=300,h=330,X=60+(i%3)*330,Y=490+Math.floor(i/3)*350,k=back(p(t,Q.open-.05+i*.02,.22));if(k<=0)return;g.save();g.translate(X+w/2,Y+h/2);g.scale(k,k);g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2-8,-h/2-8,w+16,h+16,16);g.fill();g.beginPath();g.roundRect(-w/2,-h/2,w,h,10);g.clip();tile(n,-w/2,-h/2,w,h,{z:1.05});swing(n,-w/2,-h/2-h*.03,w,h*1.06,io(p(t,Q.openm0+.12+((i*5)%12)*.045,.42)));g.restore()});
  }else if(t<Q.add-.05){
    bg(VIO,t);bits(t,PARTY,{n:16,a:.5});
    if(t<Q.sh-.05){word('FIRST,',540,230,130,pop(t,Q.num));word('YOUR NUMBER!',540,365,150,{...pop(t,Q.numm0),col:YE})}else word(t<Q.shm1-.05?'SHRINK YOUR MONTH!':t<Q.shm2-.05?'SHRINK YOUR DAY!':'SHRINK YOUR YEAR!',540,300,170,{...pop(t,t<Q.shm1-.05?Q.sh:t<Q.shm2-.05?Q.shm1:Q.shm2),col:YE});
    part(t,640,'MONTH','JULY','7th month','7',NC.n1[0],Q.num,Q.shm0);
    part(t,1000,'DAY','24','2 + 4 = 6','6',NC.n5[0],Q.num+.12,Q.shm1);
    part(t,1360,'YEAR','1985','1+9+8+5 = 23 → 5','5',NC.n8[0],Q.num+.24,Q.shm2+.15);
  }else if(t<Q.mast-.05){
    bg(['#ff7a1c','#8f1a4a'],t);const c=[NC.n1[0],NC.n5[0],NC.n8[0]];
    if(t<Q.again-.05)word('ADD THEM UP!',540,420,180,pop(t,Q.add));else word('AND SHRINK IT AGAIN!',540,420,180,{...pop(t,Q.again),col:YE});
    [0,1,2].forEach(i=>chip('765'[i],210+i*330,760,240,c[i],back(p(t,Q.add+i*.1,.22)),(i-1)*4));[0,1].forEach(i=>word('+',375+i*330,760,130,{k:back(p(t,Q.add+.08+i*.1,.2))}));
    if(t<Q.again-.05)word('= 18',540,1160,260,{...pop(t,Q.add+.4,.2,1.15),col:YE});
    else sheet(540,1160,900,300,60,'#fff',back(p(t,Q.again,.24)),0,()=>{txt('18  →  1 + 8  =',-390,8,104,INK,{max:560});g.fillStyle='#7a2bd6';g.beginPath();g.roundRect(190,-110,220,220,50);g.fill();word('9',300,10,190,{lw:0})});
  }else if(t<Q.got-.05){
    bg(['#e0128a','#4a0a34'],t);if(t<Q.keep-.05)word('11, 22 AND 33?',540,330,170,pop(t,Q.mast));else{bits(t,PARTY,{n:30});word('KEEP THOSE!',540,330,200,{...pop(t,Q.keep,.2,1.12),col:YE})}
    [['n11',Q.mast],['n22',Q.mastm0],['n33',Q.mastm1]].forEach(([n,at],i)=>{const k=back(p(t,at-.05,.24));if(k<=0)return;g.save();g.translate(540,680+i*370);g.scale(k*(1+(t>Q.keep?kick(t)*.02:0)),k);g.fillStyle=NC[n][0];g.beginPath();g.roundRect(-470,-175,940,350,50);g.fill();tile(n,-470,-175,500,350,{z:1,r:50});g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-470,-175,940,350,50);g.stroke();word(n.slice(1),250,8,270,{col:YE});g.restore()});
  }else if(r<0){
    g.save();const z=1+hit(t,Q.knock,.2)*.03+hit(t,Q.knockm0,.2)*.045;g.translate(540,960);g.scale(z*1.03,z*1.03);g.translate(-540,-960);swing('q',0,0,1080,1920,0);g.restore();
    for(const a of[Q.knock,Q.knockm0]){const u=p(t,a,.45);if(u>0&&u<1){g.strokeStyle='rgba(255,243,176,'+(1-u)+')';g.lineWidth=18;for(const k of[0,1]){g.beginPath();g.arc(540,770,380+u*320+k*70,0,7);g.stroke()}}}
    if(t<Q.knock-.05){word('GOT YOUR',540,1370,170,pop(t,Q.got));word('NUMBER?',540,1540,200,{...pop(t,Q.got+.3),col:YE})}
    else{word('KNOCK,',540,1370,210,{...pop(t,Q.knock,.15,1.3),rot:-4});word('KNOCK!',540,1560,250,{...pop(t,Q.knockm0,.15,1.3),rot:3,col:YE})}
  }else if(t<Q.so-.05){
    const n=N[r],a=Q[n],b=Q[n+'m0'],c=Q[n+'m2'],shut=io(p(t,a-.2,.16)),open=io(p(t,b-.12,.42));
    if(open>0){home(n,t,b-.12);shade(.2,.8*p(t,b,.2));if(t>=b-.03){if(open>=1)bits(t,PARTY,{n:18});word(HOME[n],540,1420,170,{...pop(t,b-.03,.2,1.12),col:YE,max:960});word(LINE[n],540,1570,112,{...pop(t,c-.03),max:920})}
      swing(n,0,0,1080,1920,open)}
    else{if(shut<1){if(r>0){home(N[r-1],t,Q[N[r-1]+'m0']-.12);shade(.2,.8)}else swing('q',0,0,1080,1920,0)}
      swing(n,0,0,1080,1920,1-shut);if(shut>=1&&r>8)pill('MASTER NUMBER',540,1275,64,YE,INK,pop(t,a,.2,1.2))}
  }else if(t<Q.trade-.05){
    bg(['#e3202a','#5a0410'],t);crowd(t,Q.so-.1,hop(t),{y:420,h:1100});word('SO, ARE YOU',540,200,140,pop(t,Q.so));word('MOVING IN?',540,335,170,{...pop(t,Q.som0-.12),col:YE});
  }else if(t<Q.tell-.05){
    bg(['#19c0cf','#04424f'],t);word('OR ARE YOU TRADING',540,300,150,pop(t,Q.trade));word('WITH YOUR BEST FRIEND?',540,450,150,{...pop(t,Q.tradem0),col:YE});
    const u=io(p(t,Q.tradem0-.1,.55)),k=back(p(t,Q.trade-.05,.25)),A=u*Math.PI;[['n7',0,-6],['n3',Math.PI,6]].map(([n,o,q])=>[n,-Math.cos(A+o),Math.sin(A+o),q]).sort((x,y)=>x[2]-y[2]).forEach(([n,cx,s,q])=>{g.save();g.translate(540+cx*234,1010+s*60);g.rotate(q*Math.PI/180);const z=k*(1+s*.14);g.scale(z,z);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=20;g.fillStyle='#fff';g.beginPath();g.roundRect(-246,-406,492,812,52);g.fill();g.shadowColor='transparent';tile(n,-230,-390,460,780,{z:1.02,r:40});g.restore()});
    g.save();g.translate(540,1010);const m=back(p(t,Q.trade+.15,.25));g.scale(m,m);g.fillStyle=YE;g.beginPath();g.arc(0,0,92,0,7);g.fill();g.strokeStyle=g.fillStyle=INK;g.lineWidth=17;for(const s of[1,-1]){g.save();g.scale(s,s);g.beginPath();g.moveTo(-48,-24);g.lineTo(28,-24);g.stroke();g.beginPath();g.moveTo(58,-24);g.lineTo(20,-54);g.lineTo(20,6);g.fill();g.restore()}g.restore();
  }else if(t<Q.cta-.06){
    bg(['#8a3fa0','#2a0f3f'],t);crowd(t,Q.tell-.1,hop(t),{y:420,h:1100});word('TELL ME YOUR NUMBER',540,210,140,pop(t,Q.tell));word('IN THE COMMENTS!',540,345,160,{...pop(t,Q.tellm0),col:YE});
  }else finale(t,Q.cta,'AND MEET ALL','YOUR NUMBERS',Q.ctam0,Q.urlm0,N,4);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.hookm1, 0.06);
for (const k of ["loft", "cozy", "cas"]) {
  fx.whoosh(Q[k] - 0.2, 0.25, 0.5);
  fx.snap(Q[k], 1);
}
fx.whoosh(Q.openm0, 0.5);
fx.chime(Q.openm0 + 0.3, 0.06);
fx.whoosh(Q.num - 0.2, 0.3);
for (const k of ["shm0", "shm1", "shm2"]) fx.snap(Q[k], 1);
fx.whoosh(Q.add - 0.2, 0.3);
fx.chime(Q.again + 0.3, 0.06);
fx.whoosh(Q.mast - 0.2, 0.3);
for (const k of ["mast", "mastm0", "mastm1"]) fx.snap(Q[k], 1);
fx.chime(Q.keep, 0.06);
fx.whoosh(Q.got - 0.2, 0.3);
fx.boom(Q.knock, false);
fx.boom(Q.knockm0, false);
NUMS.forEach((n, i) => {
  fx.boom(Q[`n${n}`] - 0.04, false);
  fx.whoosh(Q[`n${n}m0`] - 0.15, 0.4, 0.6);
  if (i % 3 === 0 || n > 9) fx.chime(Q[`n${n}m0`] + 0.2, 0.05);
});
fx.whoosh(Q.so - 0.2, 0.3);
fx.whoosh(Q.tradem0 - 0.1, 0.5);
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
