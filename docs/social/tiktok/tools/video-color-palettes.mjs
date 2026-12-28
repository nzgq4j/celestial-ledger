// "Your Color Palette" TikTok video: find your number, then a splash of paint opens the room of each of the twelve.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; the painted rooms in its art folder.
// Usage: node docs/social/tiktok/tools/video-color-palettes.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "color-palettes");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const js = String.raw`
const NUMS=${JSON.stringify(NUMS)},N=NUMS.map(n=>'n'+n);
Object.assign(FACE,{n1:[.55,.31],n2:[.53,.26],n3:[.55,.29],n4:[.56,.33],n5:[.52,.35],n6:[.48,.3],n7:[.48,.33],n8:[.47,.34],n9:[.5,.29],n11:[.5,.35],n22:[.49,.29],n33:[.5,.37]});
// the paint of each number, then its palette
const PAL={n1:['#e0212b','#fff1dc','#1a1414'],n2:['#ff9a66','#fff3e2','#c4663a'],n3:['#ffd60a','#ffffff','#ff5f57'],n4:['#1f6b3c','#bd7638','#e6c083'],n5:['#0fa7b8','#f0dcb8','#ffffff'],n6:['#2a55d8','#fff2cf','#d9913a'],n7:['#57277f','#1d2550','#e8a93a'],n8:['#ea1892','#e7b53a','#181014'],n9:['#d98583','#f3dfc2','#bf6248'],n11:['#a084ea','#d3d6e4','#fbf6ff'],n22:['#0b7a46','#e3b23a','#fbf5e3'],n33:['#ff9fd0','#8fe3ff','#ffe08a','#a9f0c4','#c9b3ff']};
const NAME={n1:'CHERRY RED!',n2:'PEACHES & CREAM!',n3:'LEMON POP!',n4:'FOREST GREEN!',n5:'OCEAN TEAL!',n6:'BLUEBERRY PIE!',n7:'MIDNIGHT PLUM!',n8:'HOT MAGENTA!',n9:'DUSTY ROSE!',n11:'MOONLIT LILAC!',n22:'ROYAL EMERALD!',n33:'OPAL!'};
const LINE={n2:'SOFT AS A HUG!',n3:'SUNGLASSES INDOORS!',n4:'GOES WITH EVERYTHING!',n5:'PERMANENT VACATION!',n6:'COME HUNGRY!',n7:'DO NOT DISTURB!',n9:'GOLDEN HOUR, ALL DAY!',n11:'IS THAT WALL GLOWING?',n22:'FIT FOR A PALACE!',n33:'EVERY COLOR AT ONCE!'};
const TEAL=['#19b8c0','#04505c'];
// one part of the birthday: a white card that shrinks to one digit
function part(t,y,label,big,steps,digit,col,at,go){const u=back(p(t,at,.24));if(u<=0)return;const d=t>=go,q=d?back(p(t,go,.26)):0;g.save();g.translate(540,y);g.scale(u,u);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle='#fff';g.beginPath();g.roundRect(-480,-150,960,300,56);g.fill();g.shadowColor='transparent';txt(label,-430,-92,46,col,{max:560});
  if(!d){txt(big,-430,34,150,INK,{max:860})}
  else{txt(big,-430,0,92,INK,{max:560});txt(steps,-430,92,52,'#5b5168',{w:800,max:590});g.save();g.translate(330,0);g.scale(q,q);g.fillStyle=col;g.beginPath();g.roundRect(-120,-120,240,240,54);g.fill();word(digit,0,10,210,{lw:0,max:196});g.restore()}
  g.restore()}
const chip=(s,x,y,size,col,k,rot=0)=>sheet(x,y,size,size,size*.23,col,k,rot,()=>word(s,0,size*.04,size*.72,{lw:0,max:size*.84}));
// the outline of a paint splat of radius r
function splat(r,x,y,seed=0){g.beginPath();const K=390;for(let i=0;i<=K;i++){const a=i/K*Math.PI*2,v=i/K*13,j=Math.floor(v)%13,f=v-Math.floor(v),arm=Math.pow(.5-.5*Math.cos(f*Math.PI*2),1.6)*(.1+H(j+seed)*.36),q=r*(.82+arm+Math.sin(a*3+seed)*.04);g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
// opens a picture through a splat of paint, with a wet rim and flying drops
function splash(u,draw,col,seed=0,x=540,y=860){if(u<=0)return;if(u>=1){draw();return}const r=out(u)*1950;
  g.save();splat(r,x,y,seed);g.fillStyle=col;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40;g.shadowOffsetY=14;g.fill();g.restore();
  g.save();splat(Math.max(1,r-140*(1-u)-30),x,y,seed);g.clip();draw();g.restore();
  for(let i=0;i<26;i++){const a=H(i+seed)*Math.PI*2,d=r*(1.02+H(i+50)*.5),z=(12+H(i+90)*46)*(1-u*.5),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d+u*u*260;g.fillStyle=col;g.beginPath();g.ellipse(X,Y,z,z*1.25,a,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(X-z*.3,Y-z*.4,z*.2,0,7);g.fill()}}
// wet paint in one colour, running down from the top, with the number in white
function coat(n,t,at){const c=PAL[n],l=g.createLinearGradient(0,0,0,1920);
  if(n==='n33')c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));else{l.addColorStop(0,c[0]);l.addColorStop(1,c[0])}g.fillStyle=l;g.fillRect(-60,-60,1200,2040);
  g.fillStyle='rgba(0,0,0,.1)';g.beginPath();g.moveTo(-60,-60);for(let i=0;i<10;i++){const x=i*124-20,h=130+H(i+n.length*3)*210+(t-at)*150;g.lineTo(x,120);g.bezierCurveTo(x+16,120,x+10,h,x+40,h);g.bezierCurveTo(x+72,h,x+64,120,x+84,120)}g.lineTo(1140,-60);g.fill();
  const s=n.slice(1),k=mix(1.3,1,out(p(t,at,.2)));word(s,540,840,s.length>1?760:980,{k,lw:.1,col:'#fff',max:960,line:'rgba(0,0,0,.34)'});pill(s.length>1?'MASTER NUMBER':'LIFE PATH',540,1440,86,s.length>1?YE:'#fff',INK,{k,rot:-3})}
// a room: starts close on the splash of paint and pulls back
function room(n,t,at){const u=io(p(t,at+.05,.8));shot(n,mix(1.3,1.02,u)+p(t,at+.85,3)*.045,{cy:mix(640,FACE[n][1]*1920+40,u)})}
// the colours of a palette as paint chips
function chips(n,t,at,y){const c=PAL[n],w=c.length>3?150:220,G=18,W=c.length*w+(c.length-1)*G;c.forEach((x,i)=>{const k=back(p(t,at+i*.07,.24));if(k<=0)return;g.save();g.translate(540-W/2+w/2+i*(w+G),y);g.rotate((i%2?2:-2)*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle='#fff';g.beginPath();g.roundRect(-w/2,-66,w,132,22);g.fill();g.shadowColor='transparent';g.fillStyle=x;g.beginPath();g.roundRect(-w/2+9,-57,w-18,114,15);g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.stroke();g.restore()})}
const crowd=(t,at,hl,o={})=>wall(t,N,{x:40,y:330,w:1000,h:1180,cols:3,gap:16,z:1.05,at,step:.02,hl,dim:.3,...o});
const hop=t=>((beatNo(t)*5)%12+12)%12;
// a can of paint; o = how far the lid has flown off
function can(x,y,s,col,o,k=1){if(k<=0)return;g.save();g.translate(x,y);g.scale(s*k,s*k);
  if(o>0){g.fillStyle=col;const h=Math.sin(Math.min(1,o)*Math.PI*.62)*430;g.strokeStyle=col;g.lineCap='round';[[-170,.62,44],[-88,.92,58],[-4,1.12,70],[84,.86,56],[164,.58,42]].forEach(([dx,m,w])=>{g.lineWidth=w;g.beginPath();g.moveTo(dx*.36,-118);g.quadraticCurveTo(dx*.42,-130-h*m*.8,dx,-130-h*m);g.stroke();g.beginPath();g.arc(dx,-130-h*m,w*.68,0,7);g.fill()});g.beginPath();g.ellipse(0,-132,100,30+h*.16,0,0,7);g.fill();for(let i=0;i<9;i++){const a=-Math.PI*(.12+H(i)*.76),d=(150+H(i+9)*430)*Math.min(1.3,o),z=10+H(i+4)*20;g.beginPath();g.arc(Math.cos(a)*d*.7,-140+Math.sin(a)*d+o*o*110,z,0,7);g.fill()}}
  g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.shadowOffsetY=14;const l=g.createLinearGradient(-120,0,120,0);l.addColorStop(0,'#8d949c');l.addColorStop(.25,'#f2f5f7');l.addColorStop(.6,'#c3c9ce');l.addColorStop(1,'#7c838a');g.fillStyle=l;g.beginPath();g.roundRect(-120,-130,240,270,18);g.fill();g.shadowColor='transparent';g.fillStyle=col;g.fillRect(-120,-62,240,140);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-92,-62,26,140);
  g.fillStyle='#6b7278';g.beginPath();g.ellipse(0,-130,122,26,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(0,-130,106,20,0,0,7);g.fill();for(let i=0;i<4;i++){const h=26+H(i+col.length+i)*54;g.beginPath();g.roundRect(-84+i*46,-124,24,h,12);g.fill()}
  const q=Math.max(0,o);g.save();g.translate(q*190,-138-q*760+q*q*420);g.rotate(q*4);g.fillStyle='#d9dee2';g.beginPath();g.ellipse(0,0,124,28,0,0,7);g.fill();g.strokeStyle='#8d949c';g.lineWidth=8;g.stroke();g.restore();g.restore()}
// an empty room waiting for paint: walls, sofa and accents each take a colour
function bare(){let l=g.createLinearGradient(0,0,0,1500);l.addColorStop(0,'#f3ece0');l.addColorStop(1,'#ddd1be');g.fillStyle=l;g.fillRect(-60,-60,1200,1560);floor()}
function floor(){const l=g.createLinearGradient(0,1300,0,1920);l.addColorStop(0,'#a8764a');l.addColorStop(1,'#5a3820');g.fillStyle=l;g.fillRect(-60,1300,1200,680);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=5;for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(540+i*120,1300);g.lineTo(540+i*330,1980);g.stroke()}g.fillStyle='#fffaf0';g.fillRect(-60,1240,1200,64);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-60,1302,1200,8)}
function sofa(c){const b=(x,y,w,h,r,d)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();if(d){g.fillStyle='rgba(0,0,0,'+d+')';g.fill()}};g.save();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(500,1412,420,34,0,0,7);g.fill();g.fillStyle='#4a2c16';g.fillRect(170,1360,30,54);g.fillRect(800,1360,30,54);b(150,960,700,330,70,.1);b(180,1160,320,150,40,0);b(504,1160,320,150,40,0);b(110,1270,780,110,40,.14);b(80,1090,130,290,60,.05);b(790,1090,130,290,60,.05);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.roundRect(190,984,620,34,17);g.roundRect(200,1174,280,20,10);g.roundRect(524,1174,280,20,10);g.fill();g.restore()}
function accents(c){g.save();g.fillStyle='#3a3036';g.fillRect(962,860,14,520);g.beginPath();g.ellipse(969,1384,74,18,0,0,7);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(905,690);g.lineTo(1033,690);g.lineTo(1072,866);g.lineTo(866,866);g.closePath();g.fill();
  [[312,1112,-12],[668,1118,10]].forEach(([x,y,r])=>{g.save();g.translate(x,y);g.rotate(r*Math.PI/180);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=18;g.shadowOffsetY=6;g.fillStyle=c;g.beginPath();g.roundRect(-76,-76,152,152,30);g.fill();g.shadowColor='transparent';g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=5;g.beginPath();g.roundRect(-60,-60,120,120,22);g.stroke();g.restore()});
  g.fillStyle='#fff';g.fillRect(330,610,340,260);g.fillStyle=c;g.fillRect(350,630,300,220);g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(500,740,66,0,7);g.fill();g.restore()}
function grow(u,draw,x,y,m){if(u<=0)return;g.save();if(u<1){splat(out(u)*m,x,y,3);g.clip()}draw();g.restore()}
function design(t,a,b,c){bare();grow(p(t,a,.5),()=>{g.fillStyle=PAL.n5[0];g.fillRect(-60,-60,1200,1300);const l=g.createLinearGradient(0,0,0,1240);l.addColorStop(0,'rgba(255,255,255,.14)');l.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=l;g.fillRect(-60,-60,1200,1300)},540,760,1800);floor();sofa('#e4dccd');grow(p(t,b,.45),()=>sofa(PAL.n7[0]),500,1190,900);accents('#cfc6b8');grow(p(t,c,.45),()=>accents(PAL.n3[0]),640,1000,1100)}
// which number chooses which part of the room, and where that number comes from
function role(t,at,at2,share,part,num,from,d){word(part,540,250,190,pop(t,at,.2,1.15));word(num,540,420,130,{...pop(t,at2),col:YE});const k=back(p(t,at2+.05,.24));sheet(540,1610,960,200,46,'#fff',k,0,()=>{txt(from[0],-440,-44,44,'#5b5168',{w:800,max:640});txt(from[1],-440,32,74,INK,{max:660});g.fillStyle=PAL[d][0];g.beginPath();g.roundRect(256,-82,206,164,36);g.fill();word(d.slice(1),359,8,140,{lw:.14})});pill(share,170,1450,64,YE,INK,{k:back(p(t,at,.24)),rot:-5})}
// the three colours of the example as cards
function trio(t,at){[['n5','WALLS','LIFE PATH'],['n7','SOFA','EXPRESSION'],['n3','POP','SOUL URGE']].forEach(([n,a,b],i)=>{const k=back(p(t,at+i*.12,.25));if(k<=0)return;g.save();g.translate(200+i*340,1010);g.rotate((i-1)*3*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=46;g.shadowOffsetY=18;g.fillStyle='#fff';g.beginPath();g.roundRect(-160,-420,320,840,42);g.fill();g.shadowColor='transparent';tile(n,-146,-406,292,500,{z:1.5,r:32});g.fillStyle=PAL[n][0];g.beginPath();g.roundRect(-146,112,292,110,22);g.fill();txt(a,0,290,76,INK,{al:'center',max:280});txt(b,0,362,42,'#5b5168',{al:'center',max:280,w:800});g.restore()})}
window.draw=t=>{
  base();
  if(t<0){wall(9,['n1','n3','n5','n8','n7','n33'],{x:0,y:0,w:1080,h:1920,cols:2,gap:8,r:0,z:1.05});g.fillStyle='rgba(20,8,40,.3)';g.fillRect(0,0,1080,1920);word("WHAT'S YOUR",540,745,180);word('COLOR',540,945,320,{col:YE});word('PALETTE?',540,1190,300,{col:YE});pill('YOUR BIRTHDAY KNOWS',540,1420,68,'#fff',INK,{rot:-3});brand();return}
  let r=-1;N.forEach((n,i)=>{if(t>=Q[n]-.3)r=i});
  let sh=hit(t,Q.hook,.3)*8+hit(t,Q.knockm0,.2)*10+hit(t,Q.grabm0,.25)*10;for(const n of N)sh+=hit(t,Q[n]-.02,.2)*12;shake(t,sh);
  if(t<Q.grab-.3){
    const S=[['n1',Q.mini,'CHERRY RED?'],['n5',Q.maxi,'OCEAN TEAL?'],['n33',Q.jung,'TOTAL RAINBOW?']],i=S.filter(x=>t>=x[1]-.15).length-1;
    const one=k=>{if(k<0){shot(N[hop(t)],1.05+kick(t)*.025,{cy:720});shade(.35,.75)}else{shot(S[k][0],mix(1.25,1.05,out(p(t,S[k][1]-.1,.35))),{cy:720});shade(.35,.75)}};
    if(i<0)one(-1);else{const u=p(t,S[i][1]-.15,.4);if(u<1)one(i-1);splash(u,()=>one(i),PAL[S[i][0]][0],i)}
    if(i<0){word('YOUR BIRTHDAY',540,1290,150,pop(t,Q.hook));word('KNOWS YOUR',540,1430,150,pop(t,Q.hookm0));word('COLOR PALETTE!',540,1590,190,{...pop(t,Q.hookm1,.2,1.15),col:YE})}
    else word(S[i][2],540,1450,200,{...pop(t,S[i][1],.2,1.15),col:i===2?YE:'#fff'});
  }else if(t<Q.num-.05){
    bare();const o=p(t,Q.grabm0,.9);[['n3',300,1130,1.1],['n8',780,1130,1.1],['n1',190,1440,1.25],['n5',540,1450,1.35],['n4',890,1440,1.25]].forEach(([n,x,y,s],i)=>can(x,y,s,PAL[n][0],cl(o*1.25-i*.05),back(p(t,Q.grab-.2+i*.05,.25))));
    word('POP OPEN',540,300,210,pop(t,Q.grab));word('THE PAINT!',540,510,240,{...pop(t,Q.grabm0,.2,1.2),col:YE});
  }else if(t<Q.add-.05){
    bg(TEAL,t);bits(t,PARTY,{n:16,a:.5});
    if(t<Q.sh-.02){word('FIRST,',540,230,130,pop(t,Q.num));word('YOUR NUMBER!',540,365,150,{...pop(t,Q.numm0),col:YE})}else word(t<Q.shm1-.05?'SHRINK YOUR MONTH!':t<Q.shm2-.05?'SHRINK YOUR DAY!':'SHRINK YOUR YEAR!',540,300,170,{...pop(t,t<Q.shm1-.05?Q.sh:t<Q.shm2-.05?Q.shm1:Q.shm2),col:YE});
    part(t,640,'MONTH','AUGUST','8th month','8',PAL.n8[0],Q.num,Q.shm0);
    part(t,1000,'DAY','24','2 + 4 = 6','6',PAL.n6[0],Q.num+.12,Q.shm1);
    part(t,1360,'YEAR','1989','1+9+8+9 = 27, 2+7 = 9','9',PAL.n9[0],Q.num+.24,Q.shm2-.1);
  }else if(t<Q.mast-.05){
    bg(['#ff7a1c','#8f1a4a'],t);const c=[PAL.n8[0],PAL.n6[0],PAL.n9[0]];
    if(t<Q.again-.03)word('ADD THEM UP!',540,420,180,pop(t,Q.add));else word('AND SHRINK IT AGAIN!',540,420,180,{...pop(t,Q.again),col:YE});
    [0,1,2].forEach(i=>chip(['8','6','9'][i],210+i*330,760,240,c[i],back(p(t,Q.add+i*.06,.2)),(i-1)*4));[0,1].forEach(i=>word('+',375+i*330,760,130,{k:back(p(t,Q.add+.06+i*.06,.2))}));
    if(t<Q.again-.03)word('= 23',540,1160,260,{...pop(t,Q.add+.18,.2,1.15),col:YE});
    else sheet(540,1160,900,300,60,'#fff',back(p(t,Q.again,.24)),0,()=>{txt('23  →  2 + 3  =',-390,8,104,INK,{max:560});g.fillStyle=PAL.n5[0];g.beginPath();g.roundRect(190,-110,220,220,50);g.fill();word('5',300,10,190,{lw:0})});
  }else if(t<Q.got-.1){
    bg(['#7a2bd6','#2a0f5f'],t);if(t<Q.keep-.05)word('11, 22 AND 33?',540,330,170,pop(t,Q.mast));else{bits(t,PARTY,{n:30});word('KEEP THOSE!',540,330,200,{...pop(t,Q.keep,.2,1.12),col:YE})}
    [['n11',Q.mast],['n22',Q.mastm0],['n33',Q.mastm1]].forEach(([n,at],i)=>{const k=back(p(t,at-.05,.24));if(k<=0)return;g.save();g.translate(540,680+i*370);g.scale(k*(1+(t>Q.keep?kick(t)*.02:0)),k);g.fillStyle=n==='n33'?'#c77fe0':PAL[n][0];g.beginPath();g.roundRect(-470,-175,940,350,50);g.fill();tile(n,-470,-175,500,350,{z:1,r:50});g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.roundRect(-470,-175,940,350,50);g.stroke();word(n.slice(1),250,8,270,{col:YE});g.restore()});
  }else if(t<Q.tw-.08){
    const n=N[Math.max(r,0)],a=Q[n],b=Q[n+'m0'],c=Q[n+'m1'],prev=()=>{if(r>0){room(N[r-1],t,Q[N[r-1]+'m0']-.15);shade(.2,.8)}else{bare();can(540,1330+Math.sin(t*13)*10,2.1,PAL.n1[0],r<0?0:p(t,a-.3,.3));
        if(t<Q.knock-.05){word('GOT YOUR',540,440,190,pop(t,Q.got));word('NUMBER?',540,640,240,{...pop(t,Q.got+.25),col:YE})}else{word("LET'S",540,440,230,pop(t,Q.knock));word('SPLASH!',540,670,290,{...pop(t,Q.knockm0,.2,1.2),col:YE})}}};
    if(r<0)prev();else{
      const u=p(t,b-.2,.5);
      if(u<1){const q=p(t,a-.3,.34);if(q<1)prev();splash(q,()=>coat(n,t,a),PAL[n][0],r)}
      splash(u,()=>{room(n,t,b-.15);shade(.2,.8)},PAL[n][1],r+20);
      if(u>=1)bits(t,PAL[n],{n:22});
      if(t>=b-.02){word(NAME[n],540,1330,200,{...pop(t,b,.2,1.15),col:YE,max:980});chips(n,t,b+.12,1500)}
      if(n==='n1')word(t<Q.n1m2-.03?'WALK IN LIKE YOU':'OWN THE PLACE!',540,1660,120,pop(t,t<Q.n1m2-.03?c-.03:Q.n1m2-.03));
      else if(n==='n8')word(t<Q.n8m2-.03?'SUBTLE?':'NEVER MET HER!',540,1660,120,pop(t,t<Q.n8m2-.03?c-.03:Q.n8m2-.03));
      else word(LINE[n],540,1660,120,{...pop(t,c-.03),max:940});
    }
  }else if(t<Q.six-.06){
    bg(['#e0128a','#4a0a34'],t);speed(t,.35,860);word('NOW, THE',540,700,200,pop(t,Q.tw));word('DESIGNER',540,910,260,{...pop(t,Q.twm0-.1,.2,1.15),col:YE});word('TRICK!',540,1160,330,{...pop(t,Q.twm1-.1,.2,1.2),col:YE,rot:-4});
  }else if(t<Q.wa-.08){
    bg(['#3b3550','#15101f'],t);let y=260;[[60,'n5',Q.six],[30,'n7',Q.sixm0],[10,'n3',Q.sixm1-.05]].forEach(([v,n,at])=>{const h=v*13.6,u=out(p(t,at-.05,.22));if(u>0){g.fillStyle=PAL[n][0];g.beginPath();g.roundRect(60,y,960*u,h-12,28);g.fill();word(v+'%',540,y+h/2,v===60?400:v===30?250:120,pop(t,at,.2,1.2))}y+=h});
  }else if(t<Q.so-.1){
    design(t,Q.wa-.1,Q.so1-.1,Q.one+.35);
    if(t<Q.so1-.06)role(t,Q.wa,Q.wam0,'60%','WALLS!','YOUR LIFE PATH',['BIRTHDAY','AUG 24, 1989'],'n5');
    else if(t<Q.one-.06)role(t,Q.so1,Q.so1m0,'30%','SOFA!','YOUR EXPRESSION',['FULL BIRTH NAME','LUNA MAE ROSE'],'n7');
    else role(t,Q.one,Q.onem0,'10%','ONE BRIGHT POP!','YOUR SOUL URGE',['VOWELS OF THE NAME','U A  A E  O E'],'n3');
  }else if(t<Q.tell-.06){
    bg(['#8a3fa0','#2a0f3f'],t);bits(t,PARTY,{n:24});word('SO, WHAT ARE YOUR',540,250,140,pop(t,Q.so));word('3 COLORS?',540,420,230,{...pop(t,Q.som0-.05,.2,1.15),col:YE});trio(t,Q.so-.1);
  }else if(t<Q.cta-.06){
    bg(['#2458e0','#0b1450'],t);crowd(t,Q.tell-.1,hop(t),{y:420,h:1100});word('TELL ME',540,205,140,pop(t,Q.tell));word('IN THE COMMENTS!',540,340,160,{...pop(t,Q.tellm0),col:YE});
  }else finale(t,Q.cta,'AND GET','ALL 3 NUMBERS',Q.ctam0,Q.urlm0,N,4);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.hook, false);
fx.chime(Q.hookm1, 0.06);
for (const k of ["mini", "maxi", "jung"]) {
  fx.whoosh(Q[k] - 0.2, 0.35, 0.6);
  fx.snap(Q[k], 1);
}
fx.whoosh(Q.grab - 0.25, 0.3);
fx.snap(Q.grabm0, 1);
fx.whoosh(Q.grabm0, 0.6, 0.7);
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
  fx.whoosh(Q[`n${n}m0`] - 0.2, 0.45, 0.7);
  if (i % 3 === 0 || n > 9) fx.chime(Q[`n${n}m0`] + 0.2, 0.05);
});
fx.whoosh(Q.tw - 0.25, 0.35);
fx.boom(Q.twm1, false);
for (const k of ["six", "sixm0", "sixm1"]) fx.snap(Q[k], 1);
for (const at of [Q.wa - 0.1, Q.so1 - 0.1, Q.one + 0.35])
  fx.whoosh(at, 0.45, 0.7);
fx.chime(Q.onem0, 0.06);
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
