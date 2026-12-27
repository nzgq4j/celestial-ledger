// "The Day Chart" TikTok video: announces the Day Chart on the Stars page. The planets are cartoon
// characters drawn here; every wheel position, date, sign, retrograde and aspect comes from the
// app's own engine (sky.json, made by sky-day-chart.ts), and the phone shows the real screen.
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, sky.json, art/app.webp.
// Usage: node docs/social/tiktok/tools/video-day-chart.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import {
  FONTS,
  POSTS,
  build,
  readTiming,
  soundTrack,
  webp,
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "day-chart");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const symbols = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
).resolve(
  "@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-800-normal.woff2",
);
const SYM = `@font-face{font-family:Sym;src:url(data:font/woff2;base64,${fs.readFileSync(symbols).toString("base64")}) format('woff2');}`;

const html = `<!doctype html><html><head><style>${FONTS}${SYM}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Sky <span style="font-weight:700">chart</span> <span style="font-family:Sym">\u2648\uFE0E\u2653\uFE0E\u211E</span></div><img id="app" style="display:none" src="${webp(path.join(DIR, "art/app.webp"))}"><script>
const SKY=${fs.readFileSync(path.join(DIR, "sky.json"), "utf8")},Q=${JSON.stringify(Q)},P=${beat.period},OFF=${beat.offset};
let g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-OFF+.02)%P+P)%P)*8),hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const RN=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)},INK='#1c1030',GOLD='#ffd257',TAU=Math.PI*2,N360=x=>((x%360)+360)%360;
const lerpA=(a,b,k)=>N360(a+(((b-a+540)%360+360)%360-180)*k);
function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?r*.28:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function word(s,x,y,size,{fill='#fff',o=1,k=1,sx=1,max=980,rot=0}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k*sx,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*.17;g.strokeText(s,0,size*.055);g.fillText(s,0,size*.055);g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,size,bg,{fill='#fff',o=1,k=1,rot=0,max=880}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);const W=w+size*1.2,h=size*1.6;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2,-h/2+8,W,h,h/2);g.fill();g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h/2);g.fill();g.stroke();g.fillStyle=fill;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
const pop=(t,at,d=.22)=>({o:p(t,at,.05),k:mix(.4,1,back(p(t,at,d)))});
function sym(s,x,y,size,c){g.save();g.font=size+"px Sym";g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s+'\\uFE0E',x,y+size*.04);g.restore()}
const GL=i=>String.fromCharCode(0x2648+i),SN=['ARIES','TAURUS','GEMINI','CANCER','LEO','VIRGO','LIBRA','SCORPIO','SAGITTARIUS','CAPRICORN','AQUARIUS','PISCES'];
const EL=['#ff5a4d','#3fb873','#ffb52e','#3d93ff'];
// ---- the planets, as characters
const NAME=SKY.bodies,BODY={sun:['#ffe66b','#ff9d1c'],moon:['#fffdf0','#c9cbe8'],mercury:['#e6dcff','#9a86cf'],venus:['#ffd0e4','#f2679f'],mars:['#ff8f6b','#d8342b'],jupiter:['#ffdcb0','#d98341'],saturn:['#ffe9a8','#d9a033'],uranus:['#c5fff6','#35bfc4'],neptune:['#8cb8ff','#2f52e0'],pluto:['#f3d3c0','#a8715f']};
function planet(n,x,y,r,{mood='happy',rot=0,lx=0,ly=0,legs=-1,sq=0,t=0,fear=0}={}){g.save();g.translate(x,y);g.rotate(rot);g.scale(1+sq,1-sq);const [a,b]=BODY[n],lw=Math.max(3,r*.06);g.lineJoin=g.lineCap='round';
  if(legs>=0){g.strokeStyle=INK;for(const s of[0,1]){const q=legs*TAU+s*Math.PI,fx=Math.sin(q)*r*.62,fy=r*1.42-Math.max(0,Math.cos(q))*r*.34;for(const[c,w]of[[INK,r*.2],[b,r*.1]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo((s-.5)*r*.45,r*.85);g.quadraticCurveTo((s-.5)*r*.4+r*.22,r*1.12,fx,fy);g.stroke()}g.fillStyle='#ff4f8b';g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.ellipse(fx+r*.12,fy+r*.05,r*.25,r*.13,0,0,TAU);g.fill();g.stroke()}}
  if(n==='sun'){g.save();g.rotate(t*.9);g.fillStyle='#ffb01f';g.strokeStyle=INK;g.lineWidth=lw;for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(-r*.2,-r*.96);g.lineTo(0,-r*(i%2?1.3:1.42));g.lineTo(r*.2,-r*.96);g.closePath();g.fill();g.stroke()}g.restore()}
  const ring=(f)=>{if(n!=='saturn'&&n!=='uranus')return;g.save();g.rotate(n==='saturn'?-.3:1.15);for(const[c,w]of[[INK,r*(n==='saturn'?.36:.18)],[n==='saturn'?'#ffc861':'#e9fffd',r*(n==='saturn'?.24:.08)]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.ellipse(0,0,r*1.55,r*.42,0,f?0:Math.PI,f?Math.PI:TAU);g.stroke()}g.restore()};ring(false);
  const l=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.15);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.save();g.clip();
  if(n==='jupiter'){for(const[yy,h,c]of[[-.62,.16,'#c8693a'],[-.2,.1,'#e8a062'],[.32,.2,'#b9562f'],[.75,.14,'#c8693a']]){g.fillStyle=c;g.globalAlpha=.55;g.fillRect(-r,yy*r,r*2,h*r)}g.globalAlpha=.9;g.fillStyle='#d2402c';g.beginPath();g.ellipse(r*.56,r*.5,r*.24,r*.14,0,0,TAU);g.fill()}
  if(n==='moon'||n==='mercury'){g.fillStyle=n==='moon'?'#b9bbdc':'#8b75c4';g.globalAlpha=.55;for(const[cx,cy,q]of[[-.6,-.5,.18],[.62,-.55,.13],[.7,.35,.17],[-.65,.5,.13],[.1,.82,.16],[0,-.8,.11]]){g.beginPath();g.arc(cx*r,cy*r,q*r,0,TAU);g.fill()}}
  if(n==='mars'){g.fillStyle='#a82018';g.globalAlpha=.4;g.beginPath();g.ellipse(-.2*r,.75*r,.7*r,.16*r,.1,0,TAU);g.ellipse(.4*r,-.7*r,.5*r,.13*r,-.2,0,TAU);g.fill()}
  if(n==='neptune'||n==='venus'){g.strokeStyle='#fff';g.globalAlpha=.35;g.lineWidth=r*.08;for(const yy of[-.62,.66]){g.beginPath();g.moveTo(-r,yy*r);g.bezierCurveTo(-r*.3,yy*r-r*.2,r*.3,yy*r+r*.2,r,yy*r);g.stroke()}}
  if(n==='pluto'){g.fillStyle='#fff3ea';g.globalAlpha=.75;g.beginPath();g.moveTo(.3*r,.95*r);g.bezierCurveTo(-.5*r,.4*r,.1*r,.2*r,.3*r,.5*r);g.bezierCurveTo(.5*r,.2*r,1.1*r,.4*r,.3*r,.95*r);g.fill()}
  g.restore();g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();ring(true);
  // face
  const bl=mood!=='sleep'&&(t*.7+n.length*.37)%1.9<.09,ex=r*.33,ey=-r*.12;if(r>24){g.fillStyle='rgba(255,70,120,.38)';for(const s of[-1,1]){g.beginPath();g.ellipse(s*r*.6,r*.2,r*.15,r*.1,0,0,TAU);g.fill()}}
  for(const s of[-1,1]){if(mood==='sleep'||bl){g.strokeStyle=INK;g.lineWidth=r*.08;g.beginPath();g.arc(s*ex,ey,r*.17,.15*Math.PI,.85*Math.PI);g.stroke();continue}g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=r*.05;const q=mood==='shock'?1.25:1;g.beginPath();g.ellipse(s*ex,ey,r*.22*q,r*.27*q,0,0,TAU);g.fill();g.stroke();const px=s*ex+lx*r*.09,py=ey+ly*r*.1;g.fillStyle=INK;g.beginPath();g.arc(px,py,r*(mood==='shock'?.09:.14),0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-r*.045,py-r*.05,r*.05,0,TAU);g.fill();
    if(mood==='angry'){g.strokeStyle=INK;g.lineWidth=r*.12;g.beginPath();g.moveTo(s*r*.62,-r*.52);g.lineTo(s*r*.12,-r*.3);g.stroke()}}
  g.strokeStyle=INK;g.lineWidth=r*.07;g.beginPath();
  if(mood==='happy'){g.moveTo(-r*.3,r*.26);g.quadraticCurveTo(0,r*.36,r*.3,r*.26);g.quadraticCurveTo(r*.22,r*.7,0,r*.7);g.quadraticCurveTo(-r*.22,r*.7,-r*.3,r*.26);g.closePath();g.fillStyle='#8d1238';g.fill();g.stroke();g.fillStyle='#ff7d9c';g.beginPath();g.ellipse(0,r*.58,r*.13,r*.08,0,0,TAU);g.fill()}
  else if(mood==='angry'){g.roundRect(-r*.32,r*.32,r*.64,r*.24,r*.08);g.fillStyle='#fff';g.fill();g.stroke();g.lineWidth=r*.04;g.beginPath();for(const q of[-.11,.11]){g.moveTo(q*r,r*.32);g.lineTo(q*r,r*.56)}g.moveTo(-r*.32,r*.44);g.lineTo(r*.32,r*.44);g.stroke()}
  else if(mood==='shock'){g.ellipse(0,r*.48,r*.14,r*.2,0,0,TAU);g.fillStyle='#8d1238';g.fill();g.stroke()}
  else if(mood==='sleep'){g.arc(0,r*.42,r*.09,0,TAU);g.stroke()}
  else{g.moveTo(-r*.22,r*.4);g.quadraticCurveTo(r*.05,r*.52,r*.26,r*.32);g.stroke()}
  g.restore()}
// ---- space
function space(t,a,b,{rays=1,spin=.15,fly=0}={}){const l=g.createRadialGradient(540,800,60,540,900,1300);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);
  if(rays){g.save();g.translate(540,800);g.rotate(t*spin);g.fillStyle='rgba(255,255,255,.075)';for(let r=0;r<12;r++){const q=r/12*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(q)*1900,Math.sin(q)*1900);g.lineTo(Math.cos(q+.26)*1900,Math.sin(q+.26)*1900);g.closePath();g.fill()}g.restore()}
  for(let s=0;s<60;s++){g.globalAlpha=.35+.6*Math.abs(Math.sin(t*3+s));star((((RN(s)*1200-fly*(.5+RN(s+7)))%1200)+1200)%1200-60,RN(s+99)*1920,5+RN(s+50)*13,'#fff6d0')}g.globalAlpha=1;
  const v=g.createLinearGradient(0,1230,0,1920);v.addColorStop(0,'rgba(28,16,48,0)');v.addColorStop(1,'rgba(28,16,48,.6)');g.fillStyle=v;g.fillRect(-60,1230,1200,760)}
function bits(t,at){const u=t-at;if(u<0)return;for(let i=0;i<44;i++){const x=RN(i+60)*1080+Math.sin(u*3+i)*50;g.save();g.translate(x,((-80+u*(520+RN(i)*560)+RN(i+30)*1900)%2000)-60);g.rotate(u*4+i);g.fillStyle=['#ffd257','#ff5fa8','#6fd6ff','#b98bff','#fff'][i%5];const h=Math.abs(Math.cos(u*6+i));g.fillRect(-12,-18*h-3,24,36*h+6);g.restore()}}
function lines(t,dir,n=22,y0=230,h=1000){g.save();g.strokeStyle='rgba(255,255,255,.75)';g.lineCap='round';for(let z=0;z<n;z++){const y=y0+RN(z)*h,u=((t*(3000+RN(z+4)*2000)+RN(z+8)*1700)%1700),x=dir>0?u-400:1200-u;g.lineWidth=5+RN(z+2)*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+240+RN(z)*180,y);g.stroke()}g.restore()}
// ---- the wheel: Ascendant on the left, signs run counterclockwise, equal houses, the app's own orbs
const ASP=[[0,8,''],[60,5,'#7db8ff'],[90,7,'#ff5a6e'],[120,7,'#7db8ff'],[180,8,'#ff5a6e']];
const DATE=d=>{const x=new Date(Date.parse(SKY.start)+Math.round(d)*864e5);return x.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'}).toUpperCase()};
const at=d=>{d=cl(d,0,58.999);const i=Math.floor(d),k=d-i,A=SKY.days[i],B=SKY.days[i+1];return{lon:A.lon.map((v,n)=>lerpA(v,B.lon[n],k)),asc:lerpA(A.asc,B.asc,k),mc:lerpA(A.mc,B.mc,k)}};
function spread(L){const o=L.map((v,i)=>({v,i,s:v})).sort((a,b)=>a.v-b.v),n=o.length,G=17;for(let q=0;q<60;q++)for(let k=0;k<n;k++){const a=o[k],b=o[(k+1)%n],gap=k===n-1?b.s+360-a.s:b.s-a.s;if(gap<G){const m=(G-gap)/2;a.s-=m;b.s+=m}}const r=[];o.forEach(e=>r[e.i]=e.s);return r}
function wheel(s,cx,cy,R,t,{hl='',mood='happy',spin=0,fly=1,asp=1,pr=.098,bounce=1}={}){const A=lon=>Math.PI+(s.asc+spin-lon)*Math.PI/180,pt=(lon,r)=>[cx+Math.cos(A(lon))*R*r,cy+Math.sin(A(lon))*R*r];g.save();g.lineCap='round';
  g.shadowColor='rgba(255,210,87,.65)';g.shadowBlur=50;g.fillStyle=INK;g.beginPath();g.arc(cx,cy,R*1.03,0,TAU);g.fill();g.shadowBlur=0;
  for(let i=0;i<12;i++){const on=hl==='sign'&&Math.floor((t*2/P)%2)===i%2;g.fillStyle=EL[i%4];g.beginPath();g.arc(cx,cy,R*(on?1.05:1),A(i*30),A(i*30+30),true);g.arc(cx,cy,R*.8,A(i*30+30),A(i*30));g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke();const q=pt(i*30+15,.9);sym(GL(i),q[0],q[1],R*(on?.2:hl==='sign'?.17:.135),'#fff')}
  g.fillStyle='#1d1450';g.beginPath();g.arc(cx,cy,R*.79,0,TAU);g.fill();
  for(let h=0;h<12;h++){const a=s.asc+h*30;if(hl==='house'){g.fillStyle=['#ff5fa8','#7a4dff','#2fb7e8'][h%3];g.globalAlpha=.9;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R*.79,A(a),A(a+30),true);g.closePath();g.fill();g.globalAlpha=1}g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=h%3?3:8;if(h%3===0)g.strokeStyle=GOLD;g.beginPath();g.moveTo(...pt(a,.36));g.lineTo(...pt(a,.79));g.stroke()}
  g.fillStyle='#120b36';g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();g.arc(cx,cy,R*.36,0,TAU);g.fill();g.stroke();
  if(asp)for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){let d=Math.abs(s.lon[i]-s.lon[j]);d=Math.min(d,360-d);const f=ASP.find(a=>Math.abs(d-a[0])<=a[1]);if(!f||!f[2])continue;g.strokeStyle=f[2];g.lineWidth=5;g.beginPath();g.moveTo(...pt(s.lon[i],.35));g.lineTo(...pt(s.lon[j],.35));g.stroke()}
  if(hl==='house'){for(let h=0;h<12;h++){const q=pt(s.asc+h*30+15,.6),z=1+.12*(h%2?kick(t):1-kick(t));g.font="900 "+R*.17*z+"px 'Work Sans'";g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(h+1,q[0],q[1]);g.fillStyle='#fff';g.fillText(h+1,q[0],q[1])}}
  else{const D=spread(s.lon);[9,8,7,6,5,4,3,2,1,0].forEach(i=>{const u=fly>=1?1:back(cl(fly*2.2-i*.12)),e=pt(D[i],.58),q=pt(s.lon[i],.79),h=i/10*TAU+1,sx=cx+Math.cos(h)*1300,sy=cy+Math.sin(h)*1500,r=R*pr*(hl==='planet'?1.28:1)*(i===0?1.05:1)*(1+(bounce?kick(t+i*P/2)*.07:0));if(u>=1){g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(...e);g.lineTo(...q);g.stroke()}planet(NAME[i],mix(sx,e[0],u),mix(sy,e[1],u),r,{mood,t:t+i,lx:Math.sin(t*3+i),rot:Math.sin(t*5+i)*.08})})}
  if(!spin){const q=pt(s.asc,1.07);pill('AC',q[0],q[1],R*.08,'#d8336f');const m=pt(s.mc,1.09);pill('MC',m[0],m[1],R*.08,'#d8336f')}
  g.restore()}
const heart=(x,y,s,c)=>{g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.7,y-s*.1,x-s*.8,y-s*1.2,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*1.2,x+s*1.7,y-s*.1,x,y+s);g.closePath();g.fill();g.stroke()};
const bolt=(x,y,s,r)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=.1;g.lineJoin='round';g.beginPath();[[.15,-1],[-.5,.15],[-.05,.15],[-.2,1],[.5,-.2],[.08,-.2],[.4,-1]].forEach(q=>g.lineTo(...q));g.closePath();g.fill();g.stroke();g.restore()};
const E=.08,D0=at(0);
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920);
  const cut=[Q.seen,Q.stop,Q.moon,Q.merc,Q.back,Q.wheel,Q.day,Q.planet,Q.see,Q.fight,Q.tap,Q.city,Q.birth,Q.free,Q.quick,Q.guess,Q.go].map(x=>x-E);
  const last=Math.max(0,...cut.filter(c=>c<=t)),jolt=hit(t,last,.16)*(last?1:0);
  g.save();g.translate(540,960);g.scale(1+jolt*.05,1+jolt*.05);g.translate(-540,-960);
  if(t<0){space(1,'#8a3df0','#2a0f66');wheel(D0,540,790,455,1,{});planet('sun',195,1150,165,{t:1,rot:-.12,lx:1,ly:-.6});planet('moon',900,1160,142,{t:1,rot:.12,lx:-1,ly:-.6});word('THE DAY',540,1430,190,{max:900});word('CHART',540,1610,240,{fill:GOLD})}
  else if(t<cut[0]){space(0,'#6d5a9a','#2b2148',{rays:0});wheel(at(20),540,730,450,0,{mood:'sleep',bounce:0});g.save();g.globalCompositeOperation='saturation';g.fillStyle='#777';g.fillRect(-60,-60,1200,2040);g.restore();for(let z=0;z<3;z++){const u=(t*.8+z/3)%1;word('Z',760+u*170+Math.sin(u*9)*20,430-u*230,70+u*70,{o:Math.sin(u*Math.PI)})}word('YOU KNOW YOUR',540,1360,130,{max:940});word('BIRTH CHART',540,1530,180,{fill:GOLD,k:1+kick(t)*.03})}
  else if(t<cut[1]){space(t,'#ff4fa0','#4a1291',{spin:.5});const u=t-cut[0];wheel(at(u*1.2),540,730,450*mix(.75,1,back(p(t,cut[0],.3))),t,{mood:t<Q.today?'shock':'happy',spin:-360*(1-out(p(t,cut[0],.9)))||0});word('BUT HAVE YOU SEEN',540,1350,120,pop(t,Q.seen,.18));word("TODAY'S CHART?",540,1520,170,{...pop(t,Q.today),fill:GOLD})}
  else if(t<cut[2]){space(t,'#2f8dff','#141a6b',{rays:0,fly:t*500});lines(t,-1,16);const u=t-cut[1];['saturn','venus','neptune','mars','jupiter','sun','moon','uranus','mercury','pluto'].forEach((n,i)=>{const ln=[330,570,815,1060][i%4],r=[92,84,80,78,118,112,96,80,68,60][i],v=[620,820,700,900][i%4],m=i%4<2?3:2,x=((u*v+Math.floor(i/4)*1560/m+[330,120,700,420][i%4])%1560)-240;planet(n,x,ln-Math.abs(Math.sin(t*13+i))*34,r,{legs:t*3.4+i*.3,t:t+i,lx:1,rot:.1})});
    if(t<Q.born-.3){word('THE PLANETS',540,1360,140,pop(t,Q.stop,.18));word('DID NOT STOP!',540,1530,185,{...pop(t,Q.notstop-.03),fill:GOLD})}else{word('WHEN YOU',540,1360,140,pop(t,Q.born-.3));word('WERE BORN!',540,1530,185,{...pop(t,Q.born),fill:GOLD})}}
  else if(t<cut[3]){space(t,'#5a4be0','#150f4a',{rays:0,fly:t*160});const d=out(p(t,Q.signs-.1,.3))*0+cl((t-Q.signs+.15)/(cut[3]-Q.signs+.15))*7.6,c=(()=>{let L=SKY.days[0].lon[1],q=at(d).lon[1];return(q<L-1?q+360:q)/30})(),si=Math.floor(c),fr=c-si;
    for(let i=si-2;i<=si+2;i++){const x=540+(i+.5-c)*520,on=i===si,k=on?1.06:.86,w=440*k,h=540*k,j=((i%12)+12)%12,y=930;g.save();g.translate(x,y);g.fillStyle=INK;g.beginPath();g.roundRect(-w/2,-h/2+14,w,h,50);g.fill();g.fillStyle=EL[j%4];g.strokeStyle=on?'#fff':INK;g.lineWidth=on?14:8;g.beginPath();g.roundRect(-w/2,-h/2,w,h,50);g.fill();g.stroke();sym(GL(j),0,60*k,250*k,'#fff');word(SN[j],0,h/2-58,66*k,{max:w-50});g.restore()}
    const hp=Math.abs(Math.sin(fr*Math.PI));planet('moon',540,560-(1-hp)*150-(d?0:kick(t)*30),165,{t,mood:d&&hp<.45?'shock':'happy',lx:1,ly:.6,rot:Math.sin(t*6)*.08,sq:hp>.93?.05:0});pill(DATE(Math.floor(d)),540,215,70,'#d8336f',{k:1+.1*Math.exp(-(d%1)*6)});
    if(t<Q.signs-.06)word('THE MOON?',540,1470,210,{...pop(t,Q.moon),fill:GOLD});else{word('A NEW SIGN',540,1350,150,pop(t,Q.signs));word('EVERY COUPLE OF DAYS!',540,1520,150,{...pop(t,Q.days-.05),fill:GOLD})}}
  else if(t<cut[4]){space(t,'#ff9a3d','#a3208c',{rays:0,fly:t*900});lines(t,-1,30);const u=t-cut[3],go=p(t,Q.always-.25,.3);for(let z=0;z<9;z++){const q=(t*2.4+z/9)%1;g.globalAlpha=(1-q)*.8;g.fillStyle='#fff2dc';g.beginPath();g.arc(400-q*420,1170-q*60*RN(z),24+q*50,0,TAU);g.fill()}g.globalAlpha=1;g.strokeStyle='#fff3cf';g.lineWidth=14;g.setLineDash([80,60]);g.lineDashOffset=t*2600;g.beginPath();g.moveTo(-60,1225);g.lineTo(1140,1225);g.stroke();g.setLineDash([]);
    planet('mercury',mix(-300,540,back(p(t,cut[3],.3)))+Math.sin(t*4)*40*go,790-Math.abs(Math.sin(t*15))*50,280,{legs:t*4.2,t,lx:1,rot:.16,mood:go?'happy':'shock'});for(let z=0;z<4;z++){const q=(t*2+z/4)%1;g.fillStyle='#bfeaff';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.ellipse(330-q*230,560-Math.sin(q*3)*90+z*25,14,24,1,0,TAU);g.fill();g.stroke()}
    word('MERCURY?',540,1360,t<Q.always-.1?200:140,{...pop(t,Q.merc),fill:t<Q.always-.1?GOLD:'#fff'});word('ALWAYS RUNNING!',540,1530,180,{...pop(t,Q.always),fill:GOLD})}
  else if(t<cut[5]){space(t,'#22c0b0','#1a2a78',{rays:0,fly:-t*500});lines(t,1,14);const u=t-cut[4];[['jupiter',500,195],['uranus',975,150]].forEach(([n,y,r],i)=>{const x=(i?900:760)-u*(i?430:330);planet(n,x,y-Math.abs(Math.sin(t*10+i))*16,r,{legs:3-t*2.2+i*.4,t:t+i,lx:-1,mood:'smug',rot:-.12});pill('RETROGRADE',x,y-r*1.42,44,'#d8336f',{...pop(t,Q.back+.2+i*.15),rot:-5})});
    word('AND SOME ARE GOING',540,1360,120,pop(t,Q.back,.18));if(t>=Q.backw-.05)word('BACKWARDS!',540,1530,200,{fill:GOLD,o:1,sx:Math.cos(Math.PI*(1-out(p(t,Q.backw+.22,.25))))||.01,k:mix(.6,1,back(p(t,Q.backw-.05,.18)))})}
  else if(t<cut[6]){space(t,'#7a3df0','#1c0f58',{spin:.4});const f=p(t,cut[5],1.15),z=p(t,Q.wheelEnd,cut[6]-Q.wheelEnd);wheel(D0,540,730,450*mix(1,.8,z*z),t,{fly:f,spin:z?z*z*z*340:0,mood:z>.2?'shock':'happy',asp:f>=1});word('THE WHOLE SKY',540,1350,145,pop(t,Q.wheel,.18));word('ON ONE WHEEL!',540,1520,175,{...pop(t,Q.onone),fill:GOLD})}
  else if(t<cut[7]){space(t,'#ffce3a','#f0357f',{spin:.6});wheel(D0,540,720,mix(360,460,back(p(t,cut[6],.3))),t,{});word("IT'S THE",540,1310,120,pop(t,Q.day-.05,.15));word('DAY CHART!',540,1500,240,{...pop(t,Q.day+.18),fill:GOLD,rot:-3,max:1000});bits(t,cut[6]);g.fillStyle='rgba(255,255,255,'+.75*hit(t,cut[6],.15)+')';g.fillRect(-60,-60,1200,2040)}
  else if(t<cut[8]){const k=t<Q.sign-E?0:t<Q.house-E?1:2,s=[Q.planet,Q.sign,Q.house][k];space(t,['#ff5fa8','#2fa8ff','#8a4dff'][k],['#5a1080','#141a6b','#2a0f66'][k],{spin:.4});wheel(D0,540,730,455*(1+hit(t,s-E,.2)*.06),t,{hl:['planet','sign','house'][k]});word('EVERY',540,1350,150,pop(t,s,.15));word(['PLANET!','SIGN!','HOUSE!'][k],540,1530,235,{...pop(t,s+.12,.18),fill:GOLD})}
  else if(t<cut[9]){space(t,'#ff8fc4','#b32a86',{spin:.3});const b=kick(t),q=p(t,cut[8],.25);planet('sun',mix(-250,345,back(q))+b*14+18,740,205,{t,lx:1,rot:.1+Math.sin(t*7)*.06});planet('mars',mix(1330,755,back(q))-b*14,760,190,{t:t+1,lx:-1,rot:-.1-Math.sin(t*7)*.06});for(let z=0;z<14;z++){const u=((t-cut[8])*.75+RN(z))%1;g.globalAlpha=Math.sin(u*Math.PI);heart(540+(RN(z+5)-.5)*800,900-u*650,26+RN(z+9)*34,['#ff2f6e','#fff','#ffd257'][z%3])}g.globalAlpha=1;pill('SUN TRINE MARS',540,1105,58,'#2f7fff',pop(t,Q.see+.15));word("SEE WHO'S",540,1310,140,pop(t,Q.see,.15));word('GETTING ALONG!',540,1480,170,{...pop(t,Q.see+.28),fill:GOLD})}
  else if(t<cut[10]){space(t,'#ff4a2e','#3d0a2e',{spin:-.8});const s=Math.sin(t*70)*9,q=out(p(t,cut[9],.22)),b=Math.abs(Math.sin((t-cut[9])*9))*30;planet('sun',mix(-250,320,q)+b+s,740,205,{t,mood:'angry',lx:1,rot:.14});planet('saturn',mix(1330,775,q)-b-s,740,185,{t:t+1,mood:'angry',lx:-1,rot:-.14});for(let z=0;z<5;z++)if(Math.floor(t*11+z)%2)bolt(540+(z-2)*52,470+(z%2)*110-60*(z===2),95,(z-2)*.35);pill('SUN SQUARE SATURN',540,1105,58,'#d8222f',pop(t,Q.fight+.12));word("AND WHO'S",540,1310,140,pop(t,Q.fight,.15));word('FIGHTING!',540,1480,215,{...pop(t,Q.fight+.22),fill:GOLD,rot:s*.25})}
  else if(t<cut[11]){space(t,'#2fc6ff','#2a1a90',{spin:.3});const st=P/2,n=Math.max(0,Math.floor((t-Q.tap)/st)+1),u=(t-Q.tap)-(n-1)*st,d=n?n-1+out(cl(u/.18)):0;wheel(at(d),540,832,430,t,{});const pr=n?1-.14*Math.exp(-u*14):1;pill(DATE(n),540,225,86,'#d8336f',{k:pr===1?1:1+.1*Math.exp(-u*10)});for(const s of[-1,1]){const k=s>0?pr:1;g.save();g.translate(540+s*400,225);g.scale(k,k);g.fillStyle=INK;g.beginPath();g.arc(0,8,82,0,TAU);g.fill();g.fillStyle=s>0?GOLD:'#fff';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(0,0,80,0,TAU);g.fill();g.stroke();g.lineWidth=20;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-s*16,-34);g.lineTo(s*20,0);g.lineTo(-s*16,34);g.stroke();g.restore()}if(n){g.strokeStyle='rgba(255,255,255,'+Math.max(0,1-u*4)+')';g.lineWidth=12;g.beginPath();g.arc(940,225,80+u*380,0,TAU);g.stroke()}word('TAP FOR',540,1370,150,pop(t,Q.tap,.15));word('TOMORROW!',540,1540,215,{...pop(t,Q.tap+.25),fill:GOLD})}
  else if(t<cut[12]){space(t,'#ff7ab8','#4a1a9a',{spin:.3});const st=(cut[12]-cut[11])/4,n=Math.min(3,Math.floor((t-cut[11])/st)),u=t-cut[11]-n*st,A=n?SKY.cities[n-1]:SKY.cities[3],B=SKY.cities[n],k=out(cl(u/.16));wheel({lon:A.lon.map((v,i)=>lerpA(v,B.lon[i],k)),asc:lerpA(A.asc,B.asc,k),mc:lerpA(A.mc,B.mc,k)},540,832,430,t,{});pill(B.name,540,225,92,'#2f7fff',{k:1+.16*Math.exp(-u*14)});word('PICK YOUR',540,1370,150,pop(t,Q.city,.15));word('CITY!',540,1540,240,{...pop(t,Q.city+.2),fill:GOLD})}
  else if(t<cut[13]){space(t,'#36d39a','#0f4a7a',{spin:.3});const k=back(p(t,cut[12],.25)),x=p(t,Q.birth+.42,.14);g.save();g.translate(540,730);g.scale(k,k);g.rotate(Math.sin(t*24)*.05*(1-x));for(const s of[-1,1]){g.fillStyle='#ff5a4d';g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.arc(s*200,-290,95,0,TAU);g.fill();g.stroke()}g.fillStyle='#ff5a4d';g.beginPath();g.arc(0,0,350,0,TAU);g.fill();g.stroke();g.fillStyle='#fff8e6';g.beginPath();g.arc(0,0,285,0,TAU);g.fill();g.stroke();for(let i=0;i<12;i++){const a=i/12*TAU;g.lineWidth=i%3?10:20;g.lineCap='round';g.beginPath();g.moveTo(Math.cos(a)*235,Math.sin(a)*235);g.lineTo(Math.cos(a)*262,Math.sin(a)*262);g.stroke()}g.lineWidth=26;for(const[a,l]of[[t*9,190],[t*.9-1,125]]){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.stroke()}g.fillStyle=INK;g.beginPath();g.arc(0,0,26,0,TAU);g.fill();if(x>0){for(const[c,w]of[[INK,112],['#ff2f55',80]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-300,-300);g.lineTo(mix(-300,300,x),mix(-300,300,x));const y=p(t,Q.birth+.54,.12);if(y>0){g.moveTo(300,-300);g.lineTo(mix(300,-300,y),mix(-300,300,y))}g.stroke()}}g.restore();word('NO BIRTH TIME',540,1360,150,pop(t,Q.birth,.15));word('NEEDED!',540,1530,225,{...pop(t,Q.birth+.6),fill:GOLD})}
  else if(t<cut[14]){space(t,'#ffd23f','#ff4f6e',{spin:.8});NAME.forEach((n,i)=>{const c=[2,3,3,2],row=i<2?0:i<5?1:i<8?2:3,o=[0,2,5,8][row],m=c[row];planet(n,540+(i-o-(m-1)/2)*320,270+row*250-Math.abs(Math.sin((t-OFF)/P*Math.PI+(i%2)*Math.PI/2))*60,n==='saturn'?80:98,{t:t+i,rot:Math.sin(t*9+i)*.18})});word("AND IT'S",540,1310,140,pop(t,Q.free,.15));word('FREE!',540,1510,310,{...pop(t,Q.free+.2),fill:GOLD,rot:-4});bits(t,cut[13])}
  else if(t<cut[15]){space(t,'#4a5cf0','#0f0b3a',{spin:.5});const s=t>=Q.what-E;g.save();for(let i=0;i<12;i++){const a=i/12*TAU+t*1.5,x=540+Math.cos(a)*400,y=720+Math.sin(a)*400,on=Math.floor(t/P*4)%12===i;g.fillStyle=EL[i%4];g.strokeStyle=on?'#fff':INK;g.lineWidth=on?12:7;g.beginPath();g.arc(x,y,on?92:78,0,TAU);g.fill();g.stroke();sym(GL(i),x,y,on?120:98,'#fff')}g.restore();planet('moon',540,720,225*(1+kick(t)*.04),{t,mood:s?'smug':'shock',lx:Math.cos(t*1.5*2),ly:Math.sin(t*3),rot:Math.sin(t*5)*.1});if(!s)word('QUICK!',540,1450,270,{...pop(t,Q.quick),fill:GOLD,rot:-4});else{word('WHAT SIGN IS',540,1300,130,pop(t,Q.what,.15));word('THE MOON IN',540,1440,150,pop(t,Q.what+.4,.18));word('RIGHT NOW?',540,1600,190,{...pop(t,Q.now-.05),fill:GOLD})}}
  else if(t<cut[16]){space(t,'#ff5fa8','#3a1280',{spin:.4});for(let i=0;i<12;i++){const u=back(p(t,cut[15]+i*.02,.22)),x=540+(i%3-1)*325,y=280+Math.floor(i/3)*245,on=Math.floor(t/P*4)*5%12===i;if(t<cut[15]+i*.02)continue;g.save();g.translate(x,y);g.scale(u*(on?1.07:1),u*(on?1.07:1));g.fillStyle=INK;g.beginPath();g.roundRect(-150,-102,300,220,34);g.fill();g.fillStyle=EL[i%4];g.strokeStyle=on?'#fff':INK;g.lineWidth=on?11:7;g.beginPath();g.roundRect(-150,-110,300,220,34);g.fill();g.stroke();sym(GL(i),0,-26,130,'#fff');word(SN[i],0,74,42,{max:250});g.restore()}word('GUESS IN',540,1350,150,pop(t,Q.guess,.15));word('THE COMMENTS!',540,1515,180,{...pop(t,Q.comments-.12),fill:GOLD})}
  else{space(t,'#8a3df0','#2a0f66',{spin:.4});const u=back(p(t,cut[16],.35)),W=690,H=W*1120/824,k=1+kick(t)*.012;g.save();g.translate(540,mix(2400,790,u));g.rotate(Math.sin(t*2)*.012);g.scale(k*.93,k*.93);g.shadowColor='rgba(255,210,87,.7)';g.shadowBlur=70;g.fillStyle=INK;g.beginPath();g.roundRect(-W/2-24,-H/2-24,W+48,H+48,64);g.fill();g.shadowBlur=0;g.beginPath();g.roundRect(-W/2,-H/2,W,H,42);g.clip();g.drawImage(document.getElementById('app'),-W/2,-H/2,W,H);g.restore();
    planet('sun',125,1175-kick(t)*24,112,{t,lx:1,rot:-.1});planet('moon',960,1165-kick(t+P/2)*24,108,{t:t+1,lx:-1,rot:.1});planet('saturn',960,245+Math.sin(t*4)*18,72,{t,lx:-1});planet('mars',110,250-Math.sin(t*4)*18,72,{t:t+2,lx:1});
    word('THEN GO CHECK!',540,1395,150,{...pop(t,Q.go),fill:GOLD});pill('celestialatlas.app',540,1545,88,'#d8336f',pop(t,Q.atlas-.1));bits(t,Q.atlas)}
  g.restore();
  g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(28,16,48,.95)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,90);g.restore();
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
for (const k of "seen stop moon merc back wheel tap city birth go".split(" "))
  fx.whoosh(Q[k] - 0.26, 0.32, 0.5);
for (const k of ["today", "notstop", "born", "always", "backw", "onone"])
  fx.boom(Q[k] - 0.03, false);
for (let k = 0; k < 3; k++) fx.snap(Q.signs + 0.55 * k, 0.4);
fx.whoosh(Q.wheelEnd, Q.day - Q.wheelEnd, 0.9);
fx.boom(Q.day - 0.05);
for (const k of ["planet", "sign", "house"]) fx.boom(Q[k] + 0.08, false);
fx.boom(Q.see + 0.25);
for (const d of [0, 0.12, 0.26]) fx.boom(Q.fight + d, false);
for (let k = 0; k < 4; k++) {
  fx.snap(Q.tap + (k * beat.period) / 2, 0.5);
  fx.snap(Q.city - 0.08 + k * 0.23, 0.4);
}
fx.whoosh(Q.birth + 0.4, 0.14, 0.9);
fx.whoosh(Q.birth + 0.54, 0.14, 0.9);
fx.boom(Q.free + 0.18);
fx.boom(Q.quick - 0.03, false);
fx.boom(Q.now - 0.05, false);
for (let k = 0; k < 12; k++) fx.snap(Q.guess - 0.08 + k * 0.022, 0.25);
fx.boom(Q.atlas - 0.1);

await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 26 });
