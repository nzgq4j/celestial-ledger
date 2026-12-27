// Shared drawing kit of the evergreen horoscope videos: the twelve painted sign characters in
// posts/zodiac-cast, big outlined words, walls of faces and the closing screen.
// Each video passes its own script, which defines window.draw(t); draw(-1) is the cover.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { FONTS, POSTS, webp } from "./card-video.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "../../../../../celestial-atlas/");
const GLYPHS = createRequire(path.join(APP, "package.json")).resolve(
  "@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-900-normal.woff2",
);
const folder = (dir) =>
  Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".webp"))
      .map((f) => [f.slice(0, -5), webp(path.join(dir, f))]),
  );

const KIT = String.raw`
const I={};for(const k in ART){const m=new Image();m.src=ART[k];m.style.display='none';document.body.append(m);I[k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const kick=t=>Math.exp(-(((t-O+.02)%P+P)%P)*8),beatNo=t=>Math.floor((t-O+.02)/P);
const hit=(t,s,d=.3)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
const H=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const INK='#17130f',YE='#ffd21f',PAPER='#fffaf0';
const SIGNS=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const GL=Object.fromEntries(SIGNS.map((s,i)=>[s,String.fromCodePoint(0x2648+i)]));
const COL={aries:['#ff4a3d','#8f0b12'],taurus:['#5cb84e','#12401c'],gemini:['#ffc52e','#c76a00'],cancer:['#4f86e8','#13246b'],leo:['#ffa726','#9c4300'],virgo:['#9aae5c','#3a4a1c'],libra:['#ff8fb5','#b02a63'],scorpio:['#c4142b','#2c0309'],sagittarius:['#9b52e8','#34107a'],capricorn:['#c98a45','#452409'],aquarius:['#22b8ea','#05508f'],pisces:['#3fb8b4','#3a2280'],mercury:['#2b8f9b','#06262f'],venus:['#e2468f','#4a0a34'],mars:['#e33a1f','#470606'],jupiter:['#3f62e0','#0b1450'],moon:['#6474d8','#141a4c']};
// where each face is, as a fraction of the painting
const FACE={aries:[.58,.345],taurus:[.55,.265],gemini:[.55,.33],cancer:[.46,.3],leo:[.5,.35],virgo:[.47,.34],libra:[.48,.31],scorpio:[.52,.3],sagittarius:[.62,.36],capricorn:[.53,.3],aquarius:[.52,.36],pisces:[.52,.36],mercury:[.55,.35],venus:[.5,.42],mars:[.5,.38],jupiter:[.52,.37],moon:[.5,.41]};
// A painting with its face at height cy, never showing past its edges.
function shot(n,z,{cy=700,dx=0,dy=0,rot=0,f=FACE[n]}={}){const W=1080*z,Hh=1920*z,X=cl(540-f[0]*W,1080-W,0),Y=cl(cy-f[1]*Hh,1920-Hh,0);g.save();g.translate(540+dx,960+dy);g.rotate(rot);g.scale(1.02,1.02);g.drawImage(I[n],X-540,Y-960,W,Hh);g.restore()}
// A painting cropped to a box, face at (ax,ay) of the box.
function tile(n,x,y,w,h,{z=1.55,ax=.5,ay=.5,dim=0,r=0,line=0,grey=0}={}){const W=Math.max(w*z,h*z*.5625),Hh=W*1920/1080,f=FACE[n];g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();if(grey)g.filter='grayscale(1)';g.drawImage(I[n],x+cl(w*ax-f[0]*W,w-W,0),y+cl(h*ay-f[1]*Hh,h-Hh,0),W,Hh);g.filter='none';if(dim){g.fillStyle='rgba(15,8,20,'+dim+')';g.fillRect(x,y,w,h)}g.restore();if(line){g.save();g.strokeStyle='#fff';g.lineWidth=line;g.beginPath();g.roundRect(x,y,w,h,r);g.stroke();g.restore()}}
function shade(top,bot){let l=g.createLinearGradient(0,0,0,560);l.addColorStop(0,'rgba(15,8,20,'+top+')');l.addColorStop(1,'rgba(15,8,20,0)');g.fillStyle=l;g.fillRect(-60,-60,1200,620);l=g.createLinearGradient(0,1060,0,1980);l.addColorStop(0,'rgba(15,8,20,0)');l.addColorStop(.45,'rgba(15,8,20,'+bot+')');l.addColorStop(1,'rgba(15,8,20,'+bot+')');g.fillStyle=l;g.fillRect(-60,1060,1200,920)}
function bg(c,t,cy=860){const l=g.createRadialGradient(540,cy,60,540,cy,1250);l.addColorStop(0,c[0]);l.addColorStop(1,c[1]);g.fillStyle=l;g.fillRect(-60,-60,1200,2040);g.save();g.translate(540,cy);g.rotate(t*.12);g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(-150,-1500);g.lineTo(150,-1500);g.fill()}g.restore()}
function word(s,x,y,size,{col='#fff',o=1,k=1,max=980,rot=0,line=INK,lw=.2}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max){size*=max/w;g.font="900 "+size+"px 'Work Sans'"}g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=line;g.lineWidth=size*lw;if(lw){g.strokeText(s,0,size*.05);g.strokeText(s,0,0)}g.fillStyle=col;g.fillText(s,0,0);g.restore()}
function txt(s,x,y,size,col,{w=900,al='left',max=0}={}){g.save();g.font=w+' '+size+"px 'Work Sans'";const m=g.measureText(s).width;if(max&&m>max){size*=max/m;g.font=w+' '+size+"px 'Work Sans'"}g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y);g.restore()}
function pill(s,x,y,size,fill,col,{o=1,k=1,rot=0,max=900}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha*=o;g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max;g.font="900 "+size+"px 'Work Sans'"}const W=w+size*1.1,h=size*1.65;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle=fill;g.beginPath();g.roundRect(-W/2,-h/2,W,h,h*.32);g.fill();g.shadowColor='transparent';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.06);g.restore()}
function sheet(x,y,w,h,r,fill,k,rot,draw){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=60;g.shadowOffsetY=24;g.fillStyle=fill;g.beginPath();g.roundRect(-w/2,-h/2,w,h,r);g.fill();g.shadowColor='transparent';draw(w,h);g.restore()}
const pop=(t,at,d=.2,m=1.08)=>({o:p(t,at,.05),k:mix(m,1,out(p(t,at,d)))});
// a gold medal with the glyph of a sign
function medal(s,x,y,r,k=1){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=8;const l=g.createLinearGradient(-r,-r,r,r);l.addColorStop(0,'#fff1a8');l.addColorStop(.5,'#ffc928');l.addColorStop(1,'#d98200');g.fillStyle=l;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.shadowColor='transparent';g.strokeStyle='rgba(120,60,0,.45)';g.lineWidth=r*.07;g.beginPath();g.arc(0,0,r*.84,0,7);g.stroke();g.fillStyle='#4a2400';g.font='900 '+r*1.15+"px 'Signs'";g.textAlign='center';g.textBaseline='alphabetic';const m=g.measureText(GL[s]);g.fillText(GL[s],0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore()}
// confetti falling, or sparks rising
function bits(t,cols,{n=34,up=false,a=.9}={}){for(let i=0;i<n;i++){const v=.16+H(i+40)*.24,u=(H(i)+t*v)%1,x=H(i+80)*1160-40+Math.sin(t*1.7+i*2)*36,y=up?2010-u*2100:u*2100-90,z=8+H(i+7)*15;g.save();g.translate(x,y);g.globalAlpha*=a*Math.min(1,u*6,(1-u)*6);g.fillStyle=cols[i%cols.length];if(up){g.shadowColor=cols[0];g.shadowBlur=20;g.beginPath();g.arc(0,0,z*.4,0,7);g.fill()}else{g.rotate(t*2+i);const q=Math.cos(t*4+i);g.fillRect(-z,-z*.6*q,z*2,z*1.2*q)}g.restore()}}
const PARTY=['#ffd21f','#ff5fa2','#4fd8ff','#8ee07f','#ffffff'];
function speed(t,a,cy=720){g.save();g.globalAlpha=a;g.strokeStyle='#ffe9b8';g.lineCap='round';for(let i=0;i<22;i++){const an=H(i)*Math.PI*2,r=560+((H(i+20)+t*2.6)%1)*760;g.lineWidth=4+H(i+3)*6;g.beginPath();g.moveTo(540+Math.cos(an)*r,cy+Math.sin(an)*r);g.lineTo(540+Math.cos(an)*(r+190),cy+Math.sin(an)*(r+190));g.stroke()}g.restore()}
// a wall of faces that pops in tile by tile
function wall(t,names,{x=40,y=250,w=1000,h=1000,cols=3,gap=14,at=-9,step=.03,hl=-1,dim=.45,label=null,z=1.55,r=26}={}){const rows=Math.ceil(names.length/cols),tw=(w-gap*(cols-1))/cols,th=(h-gap*(rows-1))/rows;names.forEach((n,i)=>{const k=back(p(t,at+i*step,.22));if(k<=0)return;const on=hl<0||hl===i,X=x+(i%cols)*(tw+gap)+tw/2,Y=y+Math.floor(i/cols)*(th+gap)+th/2,q=k*(hl===i?1.05:1);g.save();g.translate(X,Y);g.scale(q,q);tile(n,-tw/2,-th/2,tw,th,{r,dim:on?0:dim,line:hl===i?8:0,z});if(label)label(n,i,tw,th,on);g.restore()})}
function brand(){g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=14;g.fillStyle='#fff';g.fillText('CELESTIAL ATLAS',546,100);g.restore()}
// closing screen: two lines, the faces, the address
function finale(t,at,l1,l2,at2,url,names=SIGNS,cols=4){bg(['#8a3fa0','#2a0f3f'],t);bits(t,PARTY,{n:26,a:.7});word(l1,540,235,130,pop(t,at));word(l2,540,390,150,{...pop(t,at2),col:YE});const n=names.length;wall(t,names,{x:60,y:510,w:960,h:930,cols,at:at-.05,step:.02,hl:((beatNo(t)*5)%n+n)%n,dim:.25,z:cols>3?1.7:1.5});pill('celestialatlas.app',540,1575,84,'#fff',INK,{o:p(t,url,.05),k:mix(1.1,1,out(p(t,url,.2)))*(1+kick(t)*.02)});g.save();g.globalAlpha=p(t,url+.25,.2);txt('On Google Play and the web',540,1692,44,'#fff',{w:700,al:'center'});g.restore()}
const base=()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,1080,1920)};
const shake=(t,v)=>g.translate(Math.sin(t*93)*v,Math.cos(t*79)*v);
const top_=()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;brand()};
`;

// js is the video's own script; art adds paintings from its folder to the cast.
export function zodiacPage({ dir, timing, js, cast = true }) {
  const art = {
    ...(cast ? folder(path.join(POSTS, "zodiac-cast")) : {}),
    ...(fs.existsSync(path.join(dir, "art"))
      ? folder(path.join(dir, "art"))
      : {}),
  };
  return `<!doctype html><html><head><style>${FONTS}
@font-face{font-family:'Signs';src:url(data:font/woff2;base64,${fs.readFileSync(GLYPHS).toString("base64")}) format('woff2')}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Stars <span style="font-weight:700">Stars</span> <span style="font-family:Signs">&#9800;</span></div><script>
const ART=${JSON.stringify(art)},Q=${JSON.stringify(timing.cue)},TOTAL=${timing.total};
const P=${timing.beat.period},O=${timing.beat.offset};
${KIT}
${js}
</script></body></html>`;
}
