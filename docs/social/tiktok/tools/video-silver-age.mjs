// "Silver Age Trailer" TikTok video: the comic-book tarot deck introduced like a superhero film.
// Everything is drawn on one canvas from the deck's paintings (art/) and framed cards (cards/).
// Inputs in the post folder: voiceover.mp3, music.mp3, timing.json, art/, cards/.
// Usage: node docs/social/tiktok/tools/video-silver-age.mjs [--still seconds,seconds dir]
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

const DIR = path.join(POSTS, "silver-age-trailer");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const load = (sub) =>
  Object.fromEntries(
    fs
      .readdirSync(path.join(DIR, sub))
      .map((f) => [f.slice(0, -5), webp(path.join(DIR, sub, f))]),
  );
const onBeat = (t) =>
  beat.offset + Math.round((t - beat.offset) / beat.period) * beat.period;
// Six comic panels land one per beat, ending on "rise".
const PANELS = [0, 1, 2, 3, 4, 5].map(
  (k) => onBeat(Q.heroes) + (k * beat.period) / 2,
);
// name, two caption lines, sound word, face position, close-up zoom, colours, sound word position
const HEROES = [
  [
    "major-0",
    "THE FOOL",
    "ONE LEAP.",
    "NO MAP!",
    "WHOOSH!",
    [0.47, 0.15],
    1.7,
    "#ffe23f",
    "#e0311f",
    [800, 1010],
  ],
  [
    "major-1",
    "THE MAGICIAN",
    "EVERY TOOL.",
    "TOTAL POWER!",
    "ZAP!",
    [0.5, 0.2],
    1.75,
    "#fff04a",
    "#7a2bd0",
    [860, 360],
  ],
  [
    "major-8",
    "STRENGTH",
    "SHE DOESN'T FIGHT THE BEAST.",
    "SHE TAMES IT!",
    "ROAR!",
    [0.52, 0.32],
    1.6,
    "#ffd23a",
    "#d8232a",
    [820, 1010],
  ],
].map(([art, name, a, b, sfx, face, zoom, c1, c2, at], i) => ({
  art,
  name,
  a,
  b,
  sfx,
  face,
  zoom,
  c1,
  c2,
  at,
  n: i + 1,
}));

const html = `<!doctype html><html><head><style>${FONTS}
html,body{margin:0;background:#000}canvas{display:block}
#f{position:absolute;left:0;top:0;opacity:0;font:900 20px 'Work Sans'}</style></head><body><canvas id="c" width="1080" height="1920"></canvas><div id="f">Silver Age <span style="font-weight:700">Silver Age</span></div><script>
const ART=${JSON.stringify(load("art"))},CARDS=${JSON.stringify(load("cards"))},HEROES=${JSON.stringify(HEROES)},Q=${JSON.stringify(Q)},PANELS=${JSON.stringify(PANELS)},TOTAL=${TOTAL},BEAT=${JSON.stringify(beat)};
const I={};for(const[o,d]of[[ART,'a/'],[CARDS,'c/']])for(const k in o){const m=new Image();m.src=o[k];m.style.display='none';document.body.append(m);I[d+k]=m}
const g=document.getElementById('c').getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,s,d)=>cl((t-s)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>x<=0?0:x>=1?1:1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2);
const hit=(t,s,d=.35)=>t<s||t>s+d*2?0:Math.exp(-(t-s)*4/d);
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const R=Array.from({length:200},rnd);
const INK='#120a1c';
function dots(){const c=document.createElement('canvas');c.width=c.height=22;const x=c.getContext('2d');x.fillStyle='#000';for(const[a,b]of[[5.5,5.5],[16.5,16.5]]){x.beginPath();x.arc(a,b,3.6,0,7);x.fill()}return g.createPattern(c,'repeat')}
const DOTS=dots();
function halftone(a,x=0,y=0,w=1080,h=1920,col){g.save();g.globalAlpha=a;g.fillStyle=DOTS;g.fillRect(x,y,w,h);g.restore()}
// a painting covering a box, focus (fx,fy) kept as near the middle as its edges allow
function art(name,{x=0,y=0,w=1080,h=1920,zoom=1,fx=.5,fy=.5,f=''}={}){const m=I['a/'+name],s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*zoom,W=m.naturalWidth*s,H=m.naturalHeight*s;
  if(f)g.filter=f;g.drawImage(m,x+cl(w/2-fx*W,w-W,0),y+cl(h*.4-fy*H,h-H,0),W,H);g.filter='none'}
function card(name,x,y,w,{rot=0,f='',a=1,glow=0,col='#fff'}={}){if(a<=0)return;const m=I['c/'+name],h=w*1.6;g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot*Math.PI/180);g.shadowColor=glow?col:'rgba(0,0,0,.6)';g.shadowBlur=glow?60*glow:36;g.shadowOffsetY=glow?0:18;if(f)g.filter=f;g.drawImage(m,-w/2,-h/2,w,h);g.restore()}
function poly(pts){g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath()}
function star(x,y,r1,r2,n,rot,fill,line=12){const pt=k=>Array.from({length:n*2},(_,i)=>{const a=i/n*Math.PI+rot,r=(i%2?r2:r1*(.86+R[(i*7+n)%200]*.28))*k;return[x+Math.cos(a)*r*1.25,y+Math.sin(a)*r]});g.save();g.lineJoin='miter';g.fillStyle=INK;g.translate(12,14);poly(pt(1));g.fill();g.translate(-12,-14);poly(pt(1));g.fillStyle=fill;g.strokeStyle=INK;g.lineWidth=line;g.fill();g.stroke();g.restore()}
// comic lettering: slanted, thick ink outline, hard drop shadow
function word(s,x,y,size,{fill='#fff',fill2,rot=0,k=1,o=1,max=1000,line=.2,skew=-.14,align='center',drop=.07}={}){if(o<=0||k<=0)return;g.save();g.globalAlpha=o;g.font="900 "+size+"px 'Work Sans'";const w=g.measureText(s).width;if(w>max)size*=max/w;g.font="900 "+size+"px 'Work Sans'";
  g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);g.transform(1,0,skew,1,0,0);g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(line){g.strokeStyle=g.fillStyle=INK;g.lineWidth=size*line;g.strokeText(s,size*drop,size*drop);g.fillText(s,size*drop,size*drop);g.strokeText(s,0,0)}
  if(fill2){const q=g.createLinearGradient(0,-size*.42,0,size*.42);q.addColorStop(0,fill);q.addColorStop(1,fill2);g.fillStyle=q}else g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
// yellow narration box, as in old comics
function box(s,x,y,size,{o=1,k=1,rot=0,fill='#ffe45c',col=INK,max=940}={}){if(o<=0)return;g.save();g.font="900 "+size+"px 'Work Sans'";let w=g.measureText(s).width;if(w>max){size*=max/w;w=max}g.font="900 "+size+"px 'Work Sans'";g.globalAlpha=o;g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(k,k);
  const W=w+size*.9,H=size*1.55;g.fillStyle=INK;g.fillRect(-W/2+10,-H/2+12,W,H);g.fillStyle=fill;g.strokeStyle=INK;g.lineWidth=8;g.fillRect(-W/2,-H/2,W,H);g.strokeRect(-W/2,-H/2,W,H);g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.05);g.restore()}
const pop=(t,at,d=.26)=>({o:p(t,at,.06),k:mix(.4,1,back(p(t,at,d)))});
function rays(x,y,c1,c2,rot,n=18){g.fillStyle=c1;g.fillRect(-60,-60,1200,2040);g.fillStyle=c2;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rot,b=a+Math.PI/n;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*2600,y+Math.sin(a)*2600);g.lineTo(x+Math.cos(b)*2600,y+Math.sin(b)*2600);g.fill()}}
function speed(t,x,y,a){if(a<=0)return;g.save();g.globalAlpha=a;g.fillStyle='#fff';const q=Math.floor(t*15);for(let i=0;i<46;i++){const an=i/46*6.283+R[(i+q*13)%200]*.14,r=640+R[(i*3+q*7)%200]*420;g.beginPath();g.moveTo(x+Math.cos(an)*r,y+Math.sin(an)*r*1.35);g.lineTo(x+Math.cos(an-.018)*2300,y+Math.sin(an-.018)*2300);g.lineTo(x+Math.cos(an+.018)*2300,y+Math.sin(an+.018)*2300);g.fill()}g.restore()}
function shade(top,bot){if(top){const l=g.createLinearGradient(0,0,0,420);l.addColorStop(0,'rgba(10,4,20,'+top+')');l.addColorStop(1,'rgba(10,4,20,0)');g.fillStyle=l;g.fillRect(-60,-60,1200,480)}if(bot){const l=g.createLinearGradient(0,980,0,1920);l.addColorStop(0,'rgba(10,4,20,0)');l.addColorStop(.55,'rgba(10,4,20,'+bot+')');l.addColorStop(1,'rgba(10,4,20,'+Math.min(1,bot+.15)+')');g.fillStyle=l;g.fillRect(-60,980,1200,1000)}}
function bolt(x,y,s,k){const q=[[0,0],[-70,250],[10,230],[-60,520],[120,190],[36,205],[110,0]].map(([a,b])=>[x+a*s,y+b*s]);g.save();g.globalAlpha=k;g.shadowColor='#fff7b0';g.shadowBlur=60;g.fillStyle='#fff36b';g.strokeStyle='#fff';g.lineWidth=6;poly(q);g.fill();g.stroke();g.restore()}
// red cape sweeping across the screen, u 0..1
function cape(u,t){if(u<=0||u>=1)return;const lead=mix(-500,1900,u),tail=mix(-2100,1250,io(u));g.save();const gr=g.createLinearGradient(tail,0,lead,0);for(let i=0;i<=12;i++)gr.addColorStop(i/12,['#8d0f17','#e3262b','#b5141d','#ff4a3d'][i%4]);g.fillStyle=gr;g.strokeStyle=INK;g.lineWidth=16;
  g.beginPath();for(let y=-60;y<=1980;y+=30){const x=lead+Math.sin(y*.006+t*9)*110+Math.sin(y*.017-t*6)*36;y===-60?g.moveTo(x,y):g.lineTo(x,y)}for(let y=1980;y>=-60;y-=30)g.lineTo(tail+Math.sin(y*.005+t*7)*130+(y%240<120?46:-46),y);g.closePath();g.fill();g.stroke();
  g.lineWidth=9;g.globalAlpha=.4;for(let i=1;i<8;i++){const b=mix(tail,lead,i/8);g.beginPath();for(let y=-60;y<=1980;y+=40){const x=b+Math.sin(y*.006+t*9-i*.35)*90;y===-60?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}g.restore()}
const PAGE=[['major-21',0,0,.5,.3,1.25],['wands-12',1,0,.5,.22,1.35],['major-7',0,1,.5,.2,1.3],['major-11',1,1,.5,.18,1.35],['wands-11',0,2,.42,.3,1.15],['wands-5',1,2,.6,.38,1.3]];
const GRID=[['major-0',205,660],['major-1',540,660],['major-8',875,660],['major-11',205,1165],['major-21',540,1165],['wands-12',875,1165]];
const DECKX=Q.w3-.12,SH=Q.shadow-.12,DV=Q.devil-.06,TW=Q.tower-.08,HR=Q.heroes-.1,C78=Q.s78-.08,SU=Q.suits-.06,ED=Q.deck-.06,TI=Q.title-.05,LB=Q.okay-.12,HS=HEROES.map((h,i)=>Q['h'+(i+1)]-.04);
window.draw=t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.fillStyle='#000';g.fillRect(0,0,1080,1920);
  let shakes=0,flash=0,brand='#ffcf5a';
  for(const s of[Q.cape,...HS,...HEROES.map(h=>Q['h'+h.n+'b']),DV,TW,Q.fall,...PANELS,Q.rise,C78,SU,ED,TI])shakes=Math.max(shakes,hit(t,s,.3)*(s===TW||s===Q.fall||s===TI?26:14));
  if(t>=Q.fall&&t<HR)shakes=Math.max(shakes,9);
  g.translate(Math.sin(t*97)*shakes,Math.cos(t*83)*shakes);
  if(t<DECKX){
    const z=1+t*.035;g.save();g.translate(540,860);g.scale(z,z);g.translate(-540,-860);
    [['old-cups-6',170,640,-9],['old-pentacles-7',905,620,8],['old-major-5',250,1210,6],['old-swords-3',840,1220,-7],['old-major-9',540,900,1]].forEach(([n,x,y,r],i)=>card(n,x+Math.sin(t*.7+i)*8,y+Math.cos(t*.6+i*2)*8,i===4?470:400,{rot:r,f:'grayscale(1) contrast(.85) brightness('+(i===4?1.05:.72)+')'}));g.restore();
    const v=g.createRadialGradient(540,900,300,540,900,1200);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');g.fillStyle=v;g.fillRect(-60,-60,1200,2040);shade(.85,.75);
    word('IN A WORLD…',540,265,150,{max:940,fill:'#f4f0ff',fill2:'#a9a3c0'});
    const q=pop(t,Q.w2-.02);word('of ORDINARY',540,1395,120,{...q,max:900,fill:'#d6d2e2',fill2:'#8d889e'});word('tarot cards',540,1530,120,{...q,max:900,fill:'#d6d2e2',fill2:'#8d889e'});
    ['Z','z','z'].forEach((s,i)=>{const u=p(t,Q.w2+.35+i*.28,1.3);if(u>0)word(s,700+i*70+u*30,640-i*70-u*50,100-i*16,{o:(1-u*.6),fill:'#cfd6ff',rot:8})});brand='#b8b2cc';
  }else if(t<HS[0]){
    const c=p(t,Q.cape-.04,.1),fl=Math.max(hit(t,DECKX+.05,.18),hit(t,DECKX+.5,.14));
    art('swords-10',{zoom:mix(1.1,1.0,p(t,DECKX,1))+(c?mix(.45,.28,out(p(t,Q.cape,1.2))):0),fx:.55,fy:c?.22:.4,f:c?'':'brightness('+(.24+fl*.8)+') contrast(1.2) saturate(.6)'});
    if(c)speed(t,560,700,.55*(1-p(t,Q.cape,.7)));shade(.75,c?.75:.5);if(!c&&fl>.25)bolt(170,120,1.5,fl);
    if(!c){word('ONE DECK…',540,1330,170,{...pop(t,Q.w3-.03),max:960});word('dares to',540,1500,110,{...pop(t,Q.w4-.02),max:900,fill:'#ffe45c'})}
    else{word('WEAR',540,1235,170,{...pop(t,Q.cape),max:900});const q=pop(t,Q.cape+.28);if(q.o){word('A CAPE!',540,1430,250,{o:q.o,k:q.k,max:960,fill:'#fff36b',fill2:'#ff4a2a',rot:-3})}}
    flash=hit(t,Q.cape,.18)*.6;cape(p(t,HS[0]-.62,.95),t);
  }else if(t<SH){
    let i=0;HS.forEach((s,j)=>{if(t>=s)i=j});const h=HEROES[i],s=HS[i],b=Q['h'+h.n+'b'],a=Q['h'+h.n+'a'],cz=io(p(t,b-.12,.2)),e=out(p(t,s,.4));
    art(h.art,{zoom:mix(mix(1.55,1.06,e)+(t-s)*.02,h.zoom+(t-b)*.03,cz),fx:mix(.5,h.face[0],cz),fy:mix(.25,h.face[1],cz)});
    halftone(.05);speed(t,540,720,Math.max((1-p(t,s,.55))*.8,(1-p(t,b,.5))*.75*(t>=b)));shade(.6,.82);
    // sound-effect burst
    const bu=pop(t,s+.16,.3),gone=1-p(t,b-.12,.1);if(bu.o&&gone>0){g.save();g.globalAlpha=gone;const[x,y]=h.at;g.translate(x,y);g.scale(bu.k*(1+Math.sin(t*22)*.02),bu.k);star(0,0,210,140,13,.2+Math.sin(t*3)*.05,h.c1);g.restore();word(h.sfx,x,y,104,{o:gone,k:bu.k,max:330,fill:'#fff',fill2:'#ffb52e',rot:-9})}
    // name plate
    const np=out(p(t,s+.02,.2));g.save();g.translate(mix(-1200,0,np),0);g.fillStyle=INK;poly([[-60,1180],[1000,1148],[960,1330],[-60,1350]]);g.fill();g.fillStyle=h.c2;poly([[-60,1192],[978,1161],[942,1318],[-60,1336]]);g.fill();g.save();g.clip();halftone(.16,-60,1140,1100,220);g.restore();word(h.name,66,1254,150,{align:'left',max:830,rot:-1.4,fill:'#fff',fill2:'#ffe680'});g.restore();
    const l1=pop(t,a-.02),l2=pop(t,b-.02);box(h.a,540,1420,h.a.length>16?64:86,{...l1,rot:-1});if(l2.o)word(h.b,540,1578,140,{...l2,max:930,rot:-2,fill:h.c1,fill2:'#ff7a1f'});
    flash=hit(t,s,.2)*.75;cape(i?0:p(t,HS[0]-.62,.95),t);
  }else if(t<TW){
    const on=t>=DV;const eye=p(t,SH+.15,.5);
    art('major-15',{zoom:on?mix(1.75,1.5,out(p(t,DV,.4)))-(t-DV)*.12:1.45,fx:.5,fy:.17,f:on?'':'brightness('+(.05+eye*.13)+') saturate(2)'});
    if(on)speed(t,540,560,(1-p(t,DV,.5))*.5);shade(.6,.88);
    if(!on){word('BUT IN THE',540,1290,110,{...pop(t,Q.shadow-.02),fill:'#ffb0a0',max:900});word('SHADOWS…',540,1440,180,{...pop(t,Q.shadow+.3),fill:'#ff6a4a',fill2:'#a3101c',max:940})}
    else{word('THE DEVIL',540,1270,200,{...pop(t,DV),fill:'#ff7a3a',fill2:'#c4101e',max:960});word('IS WAITING!',540,1455,150,{...pop(t,DV+.42),max:920})}
    flash=hit(t,DV,.18)*.35;
  }else if(t<HR){
    const f=t>=Q.fall?io(p(t,Q.fall,.75)):0,crack=[[-80,760],[180,700],[330,800],[520,690],[690,790],[860,670],[1160,740]];
    const part=(up)=>{g.save();poly(up?[[-80,-80],[1160,-80],...crack.slice().reverse()]:[...crack,[1160,2000],[-80,2000]]);if(up){g.translate(f*330,f*-60+f*f*900);g.rotate(f*.42)}else g.translate(-f*30,f*40);poly(up?[[-80,-80],[1160,-80],...crack.slice().reverse()]:[...crack,[1160,2000],[-80,2000]]);g.clip();art('major-16',{zoom:1.12+(t-TW)*.03,fx:.5,fy:.35});if(f){g.strokeStyle='#fff36b';g.lineWidth=16;g.beginPath();crack.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()}g.restore()};
    if(f){const q=g.createRadialGradient(540,760,40,540,760,1000);q.addColorStop(0,'#ffcf4a');q.addColorStop(.4,'#e2401c');q.addColorStop(1,'#2a0a3a');g.fillStyle=q;g.fillRect(-60,-60,1200,2040)}part(false);part(true);
    shade(.55,.8);const k=Math.max(hit(t,TW,.3),hit(t,Q.fall,.3));if(k>.1)bolt(620,-40,1.7,k);
    word('THE TOWER',540,1260,190,{...pop(t,TW+.05),max:960,fill:'#fff',fill2:'#c9a6ff'});word('WILL FALL!',540,1450,190,{...pop(t,Q.fall),max:960,fill:'#fff36b',fill2:'#ff4a2a',rot:-3});
    const bu=pop(t,Q.fall+.12);if(bu.o){g.save();g.translate(330,360);g.scale(bu.k,bu.k);star(0,0,230,150,15,.1,'#ffe23f');g.restore();word('KRAKOOM!',330,360,110,{...bu,max:400,fill:'#fff',fill2:'#ff5a2e',rot:-8})}
    flash=Math.max(hit(t,TW,.2),hit(t,Q.fall,.2))*.8;
  }else if(t<C78){
    g.fillStyle='#fffaf0';g.fillRect(-60,-60,1200,2040);const gone=p(t,Q.rise,.2);
    PAGE.forEach(([n,c,r,fx,fy,z],i)=>{const u=back(p(t,PANELS[i]-.1,.2));if(t<PANELS[i]-.1)return;const x=24+c*522,y=130+r*522,sl=(r%2?-1:1)*22;g.save();g.translate(x+255+(c?1:-1)*(1-u)*700,y+255);g.scale(1+hit(t,PANELS[i],.3)*.06,1+hit(t,PANELS[i],.3)*.06);const pts=c?[[-255+sl,-252],[255,-252],[255,252],[-255-sl,252]]:[[-255,-252],[255+sl,-252],[255-sl,252],[-255,252]];poly(pts);g.save();g.clip();art(n,{x:-285,y:-285,w:570,h:570,zoom:z+(t-HR)*.05,fx,fy});g.restore();g.strokeStyle=INK;g.lineWidth=14;poly(pts);g.stroke();g.restore()});
    const a=pop(t,Q.rise-.02);if(a.o){g.save();g.globalAlpha=.45*gone;g.fillStyle='#12041f';g.fillRect(-60,-60,1200,2040);g.restore();g.save();g.translate(540,900);g.scale(a.k*(1+Math.sin(t*20)*.012),a.k);star(0,0,520,360,19,t*.12,'#e8281e',16);g.restore();word('HEROES',540,790,230,{...a,max:860,fill:'#fff36b',fill2:'#ff9a1f',rot:-3});word('WILL RISE!',540,1000,190,{...a,max:860,rot:-3})}
    else word('AND HEROES…',540,1770,96,{...pop(t,Q.heroes),max:900});
    flash=hit(t,Q.rise,.2)*.6;brand='';
  }else if(t<LB){
    if(t<SU){rays(540,800,'#ffd21f','#ffb000',t*.4);halftone(.1);speed(t,540,800,.5);
      ['major-1','major-8','major-0','major-21','wands-12','major-11'].forEach((n,i)=>{const u=out(p(t,C78+i*.05,.3)),an=(i-2.5)*.42;card(n,540+Math.sin(an)*560*u,1010-Math.cos(an)*430*u+Math.abs(i-2.5)*10,330,{rot:an*45*u})});
      word('78',540,1090,520,{...pop(t,C78),fill:'#fff',fill2:'#ffd9d0',line:.13});word('CARDS!',540,1420,220,{...pop(t,C78+.55),fill:'#ff3b28',fill2:'#c2101c'});flash=hit(t,C78,.2)*.6}
    else if(t<ED){['wands-0','cups-0','swords-0','pentacles-0'].forEach((n,i)=>{const u=out(p(t,SU+i*.07,.18)),x=i*285-60;g.save();poly([[x+60,-60],[x+345,-60],[x+225,2000],[x-60,2000]]);g.clip();g.translate(0,(i%2?1:-1)*(1-u)*2000);art(n,{x:x-130,y:0,w:545,h:1920,zoom:1.0+(t-SU)*.05,fx:[.48,.47,.5,.62][i],fy:.4});g.restore();g.strokeStyle='#fffaf0';g.lineWidth=16;if(i){g.beginPath();g.moveTo(x+60,-60);g.lineTo(x-60,2000);g.stroke()}});
      shade(.5,.8);word('4 SUITS!',540,1400,270,{...pop(t,SU+.18),max:960,fill:'#fff36b',fill2:'#ff8a1f',rot:-3});flash=hit(t,SU,.2)*.6}
    else if(t<TI){rays(540,820,'#1c3f94','#2a5bd0',t*.4);halftone(.12);const u=back(p(t,ED,.3));card('back',540,800,mix(1100,600,u),{rot:mix(-30,-4,u)+Math.sin(t*3)*1.5,glow:1.2,col:'#ffe45c'});shade(0,.6);
      word('ONE EPIC',540,1330,190,{...pop(t,ED),max:940});word('DECK!',540,1510,240,{...pop(t,ED+.75),max:900,fill:'#fff36b',fill2:'#ff4a2a',rot:-3});flash=hit(t,ED,.2)*.6}
    else{rays(540,760,'#d4201c','#f0452a',t*.35);halftone(.14);
      ['major-11','major-0','wands-12','major-8','major-1'].forEach((n,j)=>{const i=[0,4,1,3,2][j],u=out(p(t,TI-.02+j*.03,.35)),k=i-2;card(['major-11','major-0','major-1','major-8','wands-12'][i],540+k*185*u,590+k*k*26*u,350,{rot:k*9*u})});
      const a=pop(t,TI,.34);g.save();g.translate(540,1130);g.scale(a.k,a.k);star(0,0,520,400,21,t*.08,'#ffe23f',18);g.restore();word('SILVER',540,1030,290,{...a,max:850,fill:'#ffffff',fill2:'#8fb0e8',rot:-4,line:.17});word('AGE',540,1255,330,{o:p(t,TI+.4,.06),k:mix(1.8,1,out(p(t,TI+.4,.2))),max:800,fill:'#ff5a3a',fill2:'#b80f1c',rot:-4,line:.17});
      box('THE COMIC BOOK TAROT DECK',540,1540,66,{...pop(t,TI+.8),rot:-1});flash=Math.max(hit(t,TI,.25)*.9,hit(t,TI+.4,.2)*.5);brand='#fff'}
  }else{
    rays(540,860,'#1f4fc0','#2f68e0',t*.25);halftone(.1);shade(.45,.75);const pulse=1+.012*Math.exp(-(((t-BEAT.offset)%BEAT.period+BEAT.period)%BEAT.period)*9);
    GRID.forEach(([n,x,y],i)=>{const u=back(p(t,LB+i*.07,.36)),j=hit(t,Q.comment+i*.1,.45);if(t<LB+i*.07)return;const X=mix(540,x,u),Y=mix(2400,y,u)+Math.sin(t*2.3+i)*5;card(n,X,Y,292*(1+j*.08)*pulse,{rot:[-2.5,0,2.5,2,-1.5,-2][i]+Math.sin(t*1.8+i)*.7,glow:j>.05?j*1.6:0,col:'#fff36b'});
      g.save();g.translate(X-120,Y-205);g.scale(1+j*.35,1+j*.35);star(0,0,58,44,12,.1,'#ffe23f',6);g.restore();word(String(i+1),X-120,Y-203,62,{skew:0,fill:INK,line:0,drop:0})});
    if(t<Q.which-.05)word("I'M OBSESSED!",540,275,170,{...pop(t,Q.okay+.6),max:940,fill:'#fff36b',fill2:'#ff8a1f',rot:-3});
    else if(t<Q.comment-.05){word('WHICH HERO',540,205,140,{...pop(t,Q.which),max:860});word('ARE YOU?',540,335,150,{...pop(t,Q.which+.45),max:900,fill:'#fff36b',fill2:'#ff8a1f'})}
    else if(t<Q.meet-.05){word('COMMENT',540,205,130,{...pop(t,Q.comment),max:860});word('1 to 6!',540,335,160,{...pop(t,Q.comment+.2),max:900,fill:'#fff36b',fill2:'#ff8a1f'})}
    else{word('MEET THE',540,195,100,{...pop(t,Q.meet),max:860});word('SILVER AGE',540,325,170,{...pop(t,Q.meet+.3),max:900,fill:'#fff36b',fill2:'#ff4a2a'})}
    const u=pop(t,Q.url-.05);if(u.o){box('celestialatlas.app',540,1510,96,{...u,rot:-1});g.save();g.globalAlpha=p(t,Q.url+.2,.2);g.fillStyle='#fff';g.font="700 42px 'Work Sans'";g.textAlign='center';g.fillText('On Google Play and the web',540,1645);g.restore()}
    flash=hit(t,LB,.2)*.5;brand='#fff';
  }
  g.setTransform(1,0,0,1,0,0);
  if(brand){g.save();g.font="900 32px 'Work Sans'";g.letterSpacing='13px';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=14;g.fillStyle=brand;g.fillText('CELESTIAL ATLAS',546,100);g.restore()}
  if(flash>.01){g.globalAlpha=flash;g.fillStyle='#fff';g.fillRect(0,0,1080,1920);g.globalAlpha=1}
};
</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.boom(0.02, false);
fx.boom(Q.w3 - 0.12, false);
fx.boom(Q.cape, false);
fx.whoosh(Q.h1 - 0.66, 0.9, 0.9);
for (const h of HEROES) {
  const s = Q[`h${h.n}`] - 0.04;
  if (h.n > 1) fx.whoosh(s - 0.28, 0.32, 0.6);
  fx.boom(s);
  fx.snap(s + 0.2, 0.6);
  fx.whoosh(Q[`h${h.n}b`] - 0.2, 0.24, 0.4);
  fx.boom(Q[`h${h.n}b`], false);
}
fx.boom(Q.devil - 0.06, false);
for (const s of [Q.tower - 0.08, Q.fall]) {
  fx.boom(s, false);
  fx.whoosh(s, 0.9, 0.9);
  fx.snap(s, 0.9);
}
PANELS.forEach((x) => fx.snap(x, 0.6));
fx.boom(Q.rise);
for (const s of [Q.s78 - 0.08, Q.suits - 0.06, Q.deck - 0.06]) {
  fx.whoosh(s - 0.18, 0.22, 0.5);
  fx.boom(s, false);
}
fx.whoosh(Q.title - 0.35, 0.36, 0.8);
fx.boom(Q.title - 0.05);
fx.boom(Q.title + 0.35, false);
fx.whoosh(Q.okay - 0.3);

await build({ dir: DIR, html, timing, fx, coverAt: Q.title + 1.35 });
