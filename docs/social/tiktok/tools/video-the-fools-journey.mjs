// "The Fool's Journey" TikTok video: the Major Arcana told as one story. The cat Fool, cut out of
// the deck's own painting (art/hero.webp), walks a storybook trail from card to card.
// Card 13 is shown face down and card 12 is not named, so the post stays clear of TikTok's filters.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-the-fools-journey.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import {
  FONTS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "the-fools-journey");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
// name, words on screen, sky top, sky bottom, ground
const STOPS = [
  ["THE FOOL", "PACK A SNACK|AND LEAP!", "#3a9dff", "#ffe9b0", "#4caf50"],
  ["THE MAGICIAN", "SHOWS YOU|MAGIC", "#3f8fe8", "#ffd6a0", "#5a9e48"],
  ["THE HIGH PRIESTESS", "KNOWS|A SECRET", "#0d1550", "#4a4fb0", "#1f4a5c"],
  ["THE EMPRESS", "EAT|SOMETHING!", "#5fc3ff", "#ffd9e8", "#5cbf5a"],
  ["THE EMPEROR", "SIT UP|STRAIGHT!", "#e8502e", "#ffd08a", "#a5502c"],
  ["THE HIEROPHANT", "GIVES YOU|HOMEWORK", "#e0952c", "#fff0c0", "#8f8a3a"],
  ["THE LOVERS", "OOH...|BUTTERFLIES!", "#ff7fb5", "#ffe0ec", "#5fb56a"],
  ["THE CHARIOT", "AND...|ZOOM!", "#2f8dff", "#cfeaff", "#6fb54a"],
  ["STRENGTH", "HUG|A LION", "#4db2ff", "#fff2b8", "#7dbb3f"],
  ["THE HERMIT", "SAYS|SHHH!", "#0a1240", "#3f62a8", "#a9bddd"],
  ["THE WHEEL", "ROUND AND|ROUND!", "#a566f0", "#ffc58a", "#c98a9a"],
  ["JUSTICE", "PLAY|FAIR!", "#6a3fb5", "#e6c6ff", "#4f8a55"],
  ["NEW POINT OF VIEW", "UPSIDE|DOWN!", "#3c3a9e", "#ffab7a", "#2f6b4a"],
  ["PLOT TWIST", "GOODBYE,|OLD YOU!", "#4b1474", "#ff7a5c", "#5a2a4f"],
  ["TEMPERANCE", "JUST|BREATHE", "#6cc4fb", "#fff0d0", "#4fae86"],
  ["THE DEVIL", "HAS|CAKE!", "#4a1020", "#c8502a", "#4a1a1a"],
  ["THE TOWER", "|BOOM!", "#1a0f3a", "#5a3f8f", "#2a2540"],
  ["THE STAR", "LOOK|UP!", "#081a5a", "#3f7fd0", "#1f5a5a"],
  ["THE MOON", "GETS|WEIRD", "#0a1040", "#5560a8", "#24405a"],
  ["THE SUN", "COMES|OUT!", "#3fb0ff", "#fff07a", "#8ac53a"],
  ["JUDGEMENT", "WAKE|UP!", "#ff9d4a", "#ffe9f0", "#6f9a7a"],
  ["THE WORLD", "THROWS YOU|A PARTY!", "#4fb8ff", "#ffd0f5", "#58b96f"],
];

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Fool <span style="font-weight:700">card</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},S=${JSON.stringify(STOPS)},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
let g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const RN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#1c1030',GOLD='#ffd257',TAU=Math.PI*2;
function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?r*.28:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function art(key,x,y,w,h,{zoom=1,fx=.5,fy=.4}={}){const m=I['a/'+key],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,Hh=m.naturalHeight*s;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h/2-fy*Hh,h-Hh,0),W,Hh)}
function card(key,x,y,w,{rot=0,sx=1,glow='rgba(0,0,0,.6)',blur=40}={}){const h=w*1.6;g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,1);g.shadowColor=glow;g.shadowBlur=blur;g.drawImage(I['c/'+key],-w/2,-h/2,w,h);g.restore()}
function word(s,x,y,size,{fill='#fff',o=1,k=1,max=980,rot=0,rim=0}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(rim){g.strokeStyle=rim;g.lineWidth=size*.32;g.strokeText(s,0,0)}g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.17;g.strokeText(s,0,size*.055);g.fillText(s,0,size*.055);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=880}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.2,h=size*1.6;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2,-h/2+8,W,h,h/2);g.fill();g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h/2);g.fill();g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
const pop=(t,at,d=.24)=>({o:p(t,at,.05),k:mix(.4,1,back(p(t,at,d)))});
const badge=(n,x,y,r,c)=>{g.save();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=r*.13;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.font="900 "+r*1.15+"px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,y+r*.08);g.restore()};
const HX=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),CM=(a,b,k)=>{const A=HX(a),B=HX(b);return'rgb('+A.map((v,i)=>Math.round(mix(v,B[i],k))).join()+')'},SH=(c,k)=>{const v=c[0]==='#'?HX(c):c.match(/\\d+/g).map(Number);return'rgb('+v.map(x=>Math.round(k<0?x*(1+k):x+(255-x)*k)).join()+')'};
// the cat Fool: feet at (x, y)
function hero(x,y,h,{rot=0,sx=1,sq=0}={}){const m=I['a/hero'],w=h*m.naturalWidth/m.naturalHeight;g.save();g.translate(x,y);g.scale(sx*(1+sq),1-sq);g.translate(0,-h/2);g.rotate(rot);g.shadowColor='rgba(28,16,48,.45)';g.shadowBlur=22;g.shadowOffsetY=10;g.drawImage(m,-w/2,-h/2,w,h);g.restore()}
// storybook land: sky, sun or stars, clouds, three rows of hills and the trail
const NIGHT=[2,9,16,17,18];
function land(c,t){const i=cl(Math.floor(c),0,21),j=Math.min(21,i+1)*(c<21.0001?1:0),k=c-i,a=S[i],b=S[c>21?0:j],top=CM(a[2],b[2],k),bot=CM(a[3],b[3],k),gr=CM(a[4],b[4],k),nt=mix(NIGHT.includes(i)?1:0,NIGHT.includes(j)?1:0,k);
  const l=g.createLinearGradient(0,-100,0,1200);l.addColorStop(0,top);l.addColorStop(1,bot);g.fillStyle=l;g.fillRect(-900,-900,2880,3700);
  g.save();g.translate(540,720);g.rotate(t*.12);g.fillStyle='rgba(255,255,255,.09)';for(let r=0;r<12;r++){const q=r/12*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(q)*1900,Math.sin(q)*1900);g.lineTo(Math.cos(q+.26)*1900,Math.sin(q+.26)*1900);g.closePath();g.fill()}g.restore();
  if(nt>0)for(let s=0;s<70;s++){g.globalAlpha=nt*(.35+.6*Math.abs(Math.sin(t*2.5+s)));star((((RN(s)*1300-c*60)%1200)+1200)%1200-60,-300+RN(s+99)*1300,5+RN(s+50)*12,'#fff6d0')}
  g.globalAlpha=.8*(1-nt*.75);g.fillStyle='#fff';for(let s=0;s<7;s++){const x=(((RN(s+7)*1700-c*190)%1700)+1700)%1700-300,y=260+RN(s+17)*620,r=44+RN(s+27)*40;g.beginPath();g.arc(x,y,r,0,TAU);g.arc(x+r*1.1,y+r*.2,r*.8,0,TAU);g.arc(x-r*1.1,y+r*.25,r*.7,0,TAU);g.roundRect(x-r*1.7,y+r*.2,r*3.5,r*.75,r*.37);g.fill()}g.globalAlpha=1;
  [[930,95,330,.34],[1050,70,620,.16],[1165,34,1100,0]].forEach(([y,h,sp,li],n)=>{const X=c*sp,f=x=>y+Math.sin((x+X)/210+n*2)*h*.6+Math.sin((x+X)/97+n)*h*.28;g.fillStyle=SH(gr,li);g.beginPath();g.moveTo(-900,2800);for(let x=-900;x<=1980;x+=20)g.lineTo(x,f(x));g.lineTo(1980,2800);g.fill();
    if(n<2)for(let s=0;s<16;s++){const x=(((s*190+RN(s+n*40)*120-X)%2900)+2900)%2900-900,yy=f(x)+14,q=(n?96:62)*(1+RN(s+5)*.5);g.fillStyle=SH(gr,li-.42);g.beginPath();g.ellipse(x,yy-q*.7,q*.24,q*.8,0,0,TAU);g.fill()}
    else for(let s=0;s<44;s++){const x=(((s*71+RN(s+3)*50-X)%2950)+2950)%2950-900,yy=f(x)+30+RN(s+8)*190;g.fillStyle=['#fff','#ffd257','#ff8fc0','#b7d4ff'][s%4];for(let u=0;u<5;u++){g.beginPath();g.arc(x+Math.cos(u*1.257)*8,yy+Math.sin(u*1.257)*8,6,0,TAU);g.fill()}g.fillStyle='#e58a00';g.beginPath();g.arc(x,yy,5,0,TAU);g.fill()}});
  const v=g.createLinearGradient(0,1240,0,1920);v.addColorStop(0,'rgba(28,16,48,0)');v.addColorStop(1,'rgba(28,16,48,.6)');g.fillStyle=v;g.fillRect(-900,1240,2880,1500);
  g.save();g.strokeStyle='#fff3cf';g.lineWidth=13;g.lineCap='round';g.setLineDash([34,36]);g.lineDashOffset=c*1100;g.beginPath();for(let x=-60;x<=1140;x+=20)g.lineTo(x,1262+Math.sin((x+c*1100)/160)*10);g.stroke();g.restore()}
function bits(t,at,kind){const u=t-at;if(u<0)return;for(let i=0;i<34;i++){const x=RN(i+60)*1080+Math.sin(u*3+i)*50,s=16+RN(i+9)*20;g.save();
  if(kind==='confetti'){g.translate(x,((-80+u*(420+RN(i)*500)+RN(i+30)*1900)%2000)-60);g.rotate(u*4+i);g.fillStyle=['#ffd257','#ff5fa8','#6fd6ff','#b98bff','#fff'][i%5];g.fillRect(-11,-17*Math.abs(Math.cos(u*6+i))-3,22,34*Math.abs(Math.cos(u*6+i))+6)}
  else{g.globalAlpha=p(u,RN(i)*.3,.15);g.translate(x,1250-((u*(260+RN(i)*260)+RN(i+30)*1100)%1150));const w=Math.abs(Math.sin(u*13+i))*.8+.2;g.rotate(Math.sin(u*2+i)*.4);g.fillStyle=['#ff4f8b','#ffd257','#8f6bff','#3fb0ff'][i%4];for(const d of[-1,1]){g.beginPath();g.ellipse(d*s*w*.8,-s*.4,s*w*.85,s*.8,d*.5,0,TAU);g.ellipse(d*s*w*.6,s*.55,s*w*.6,s*.55,-d*.4,0,TAU);g.fill()}g.fillStyle=INK;g.beginPath();g.ellipse(0,0,3.5,s*.8,0,0,TAU);g.fill()}
  g.restore()}}
// the trail along the top, with the cat on it
function trail(c){const X=i=>76+i*44.2;g.save();g.strokeStyle='rgba(28,16,48,.55)';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(X(0),182);g.lineTo(X(21),182);g.stroke();for(let i=0;i<22;i++){g.fillStyle=i<=c+.01?GOLD:'#fff';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.arc(X(i),182,i<=c+.01?14:10,0,TAU);g.fill();g.stroke()}g.restore();hero(X(cl(c,0,21)),196,88)}
const AT=S.map((_,i)=>Q['k'+i]-.2).concat(Q.again-.25),FIN=Q.so-.1,DLY=Q.draw-.1;
const cam=t=>{let c=0;AT.forEach((s,i)=>{if(i&&t>=s)c=i-1+out(p(t,s,.36))});return c};
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);
  if(t<0){land(0,1);[['17',-.34,250,640],['19',.3,850,640],['0',0,550,600]].forEach(([k,r,x,y])=>card(k,x,y,k==='0'?560:430,{rot:r,blur:50}));hero(250,1330,620,{rot:-.05});word("THE FOOL'S",560,1420,180,{max:900});word('JOURNEY',540,1595,230,{fill:GOLD,max:980})}
  else if(t<Q.k0-.2){
    land(0,t);const h=t>=Q.hero-.08;
    if(!h){S.forEach((_,i)=>{const u=out(p(t+.25,i*.012,.35)),a=(i/22)*TAU+t*.5;card(i===13?'back':i,540+Math.cos(a)*430*u,700+Math.sin(a)*440*u,176,{rot:a+Math.PI/2,blur:16})});hero(540,900,400*(1+kick(t)*.04),{rot:Math.sin(t*7)*.05});word('THE WHOLE TAROT',540,1390,140,{max:960});word('IS ONE STORY',540,1550,170,{fill:GOLD,max:980,k:1+kick(t)*.02})}
    else{const k=back(p(t,Q.hero-.08,.3));hero(540,1250,mix(400,940,k),{rot:Math.sin(t*6)*.03});word("AND YOU'RE",540,1390,150,pop(t,Q.hero));word('THE HERO!',540,1555,210,{...pop(t,Q.hero+.35),fill:GOLD,max:980})}
  }else if(t<FIN){
    const c=cam(t),n=Math.min(22,Math.round(c)),i=n%22,s=AT[n],w=n>21?Q.again-.05:Q['w'+n]-.06,mv=n?1-p(t,s,.36):0;let sh=n===16?hit(t,w,.7)*30:hit(t,w,.2)*6;if(n===7&&t>w)sh=9;
    const fl=out(p(t,Q.w12-.06,.4))*(1-p(t,AT[13]-.02,.3)),flip=fl*Math.PI;
    g.save();g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);g.translate(540,720);g.rotate(flip);g.translate(-540,-720);
    land(n===7&&t>w?c+Math.sin(0):c,t+(n===7&&t>w?(t-w)*6:0));
    for(const q of[n-1,n,n+1]){if(q<0||q>22)continue;const x=600+(q-c)*1100;if(x<-420||x>1500)continue;const here=q===n?hit(t,w,.2)*.05:0;let sx=1,rot=Math.sin(t*2+q)*.012,k=q%22;
      if(q===13){sx=Math.max(.04,Math.abs(Math.cos(out(p(t,Q.k13,.7))*TAU)));k='back'}if(q===10&&t>w)rot+=Math.sin((t-w)*7)*.12;if(q===7&&t>w)rot+=Math.sin(t*50)*.012;
      card(k,x,720,640*(1+here),{sx,rot,glow:q===19||q===17?'#ffe27a':'rgba(28,16,48,.6)',blur:q===19||q===17?90:44});if(q===13){word('13',x,730,330,{k:sx,fill:GOLD})}}
    // the cat hops along, and leaps at the start and the end
    const lp=n===0?p(t,Q.leap-.1,.62):n===22?p(t,Q.again-.2,.62):0,hop=mv>0&&mv<1?Math.abs(Math.sin(mv*Math.PI*2))*90:kick(t)*14,jy=Math.sin(lp*Math.PI)*430;
    if(n===16&&t>w)hero(215,1290-out(p(t,w,.5))*230,430,{rot:p(t,w,.7)*TAU});else hero(215,1290-hop-jy,430,{rot:Math.sin(t*(mv?22:6))*(mv?.09:.03)+(lp>0&&lp<1?lp*TAU:0),sq:kick(t)*.02});
    if(n===6&&t>w)bits(t,w,'fly');if(n===21&&t>w)bits(t,w,'confetti');
    if(n===7&&t>w){g.strokeStyle='rgba(255,255,255,.8)';g.lineCap='round';for(let z=0;z<22;z++){const y=230+RN(z)*1000,x=1200-((t-w)*(3600+RN(z+4)*2000)+RN(z+8)*1500)%1700;g.lineWidth=5+RN(z+2)*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+260+RN(z)*200,y);g.stroke()}}
    g.restore();
    if(n===16&&t>=w-.02){const u=t-w;g.save();g.translate(Math.sin(t*91)*sh,Math.cos(t*79)*sh);art('16',-40,-40,1160,2000,{zoom:1.04+u*.08,fy:.2});g.restore();const v=g.createLinearGradient(0,1100,0,1700);v.addColorStop(0,'rgba(28,16,48,0)');v.addColorStop(1,'rgba(28,16,48,.85)');g.fillStyle=v;g.fillRect(0,1100,1080,820);hero(240,1330-out(p(t,w,.4))*160,400,{rot:-.3+Math.sin(t*9)*.25})}
    // words
    if(mv<.6||n===0){const L=n>21?['YOU LEAP','AGAIN!']:S[i][1].split('|'),nm=n>21?'AND THEN?':n<12?n+' · '+S[i][0]:n===12||n===13?S[i][0]:n+' · '+S[i][0];pill(nm,540,1345,62,'#d8336f',{...pop(t,(n===17?Q.star-.05:n>21?s:s+.12),.2),max:800});const y=[1470,1618];if(n===16){if(t>=w)word('BOOM!',540,1540,330,{...pop(t,w,.16),fill:GOLD,max:1000,rot:-4})}else L.forEach((x,k)=>word(x,540,y[k],k?168:138,{...pop(t,w+k*(n===0?.45:.13),.2),fill:k?GOLD:'#fff',max:960}))}
    trail(Math.min(21,c));
  }else if(t<DLY){
    land(0,t);S.forEach((_,i)=>{const u=back(p(t,FIN+i*.018,.28));if(t<FIN+i*.018)return;const x=540+(i%6-2.5)*166,y=mix(1900,600+Math.floor(i/6)*268,u),on=t>Q.tell&&Math.floor(t/P*2)*5%22===i;card(i===13?'back':i,x,y,152*(on?1.12:1),{rot:i===12?Math.PI:0,blur:18,glow:on?GOLD:'rgba(28,16,48,.6)'});badge(i,x-58,y-104,31,'#d8336f')});
    hero(872,1550-kick(t)*16,300,{rot:Math.sin(t*6)*.05});
    if(t<Q.tell-.05){word('WHICH CARD',540,225,140,pop(t,FIN+.05));word('ARE YOU ON?',540,375,160,{...pop(t,FIN+.35),fill:GOLD,max:980})}else{word('TELL ME IN',540,225,140,pop(t,Q.tell-.03));word('THE COMMENTS!',540,375,150,{...pop(t,Q.tell+.2),fill:GOLD,max:980})}
  }else{
    land(19,t);const u=p(t,DLY,.4),a=(1-out(u))*Math.PI,f=Math.cos(a);card(f<0?'back':'daily',610,920,570*mix(.6,1,back(u)),{sx:Math.max(.03,Math.abs(f)),rot:Math.sin(t*3)*.015,glow:'#fff2a8',blur:90});hero(225,1430-kick(t)*20,520,{rot:Math.sin(t*6)*.05});
    word('DRAW YOUR FREE',540,195,120,pop(t,DLY+.06));word('DAILY CARD',540,325,150,{...pop(t,Q.daily),fill:GOLD});pill('celestialatlas.app',540,1550,88,'#d8336f',pop(t,Q.url-.05));bits(t,Q.url,'confetti')
  }
  g.setTransform(1,0,0,1,0,0);g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(28,16,48,.95)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,90);g.restore();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02);
fx.whoosh(Q.hero - 0.2, 0.3);
for (let i = 0; i < STOPS.length; i++) {
  if (i) fx.whoosh(Q[`k${i}`] - 0.25, 0.3, 0.5);
  if (i === 16) {
    for (const d of [0, 0.09, 0.2]) fx.boom(Q.w16 - 0.05 + d, false);
    fx.whoosh(Q.w16 - 0.05, 0.9, 1.1);
  } else fx.boom(Q[`w${i}`] - 0.05, [0, 6, 17, 19, 21].includes(i));
}
fx.whoosh(Q.leap - 0.1, 0.5, 0.8);
for (let k = 0; k < 6; k++) fx.whoosh(Q.w7 + k * 0.09, 0.14, 0.7);
fx.whoosh(Q.w12 - 0.1, 0.5, 0.9);
fx.whoosh(Q.again - 0.2, 0.5, 0.8);
for (let k = 0; k < 11; k++) fx.snap(Q.so - 0.08 + k * 0.036, 0.35);
fx.boom(Q.tell, false);
fx.whoosh(Q.draw - 0.2, 0.3);
fx.boom(Q.url - 0.05);

await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 26 });
