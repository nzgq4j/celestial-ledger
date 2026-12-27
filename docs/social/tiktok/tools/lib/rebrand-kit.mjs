// Shared parts of the "2027 Rebrand" TikTok videos, one per sign: dates read from the engine's
// output, and the drawing helpers of the launch plan (phases, dates, checklists, pixelated reveal).
// A video defines PH (its four phase names) and FACE entries for its own paintings, among them
// "old" and "new".
import fs from "node:fs";
import path from "node:path";
import { POSTS } from "./card-video.mjs";

export const sky = JSON.parse(
  fs.readFileSync(path.join(POSTS, "../data/sky-2027.json"), "utf8"),
);
// a row of sky-2027.json as "JAN 10", US Eastern time
export const day = (row, what) => {
  if (!row) throw new Error(`not in sky-2027.json: ${what}`);
  return new Date(row.date.replace(" UTC", "Z").replace(" ", "T"))
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "America/New_York",
    })
    .toUpperCase();
};
export const station = (body, turns) =>
  day(
    sky.stations.find((s) => s.body === body && s.turns === turns),
    `${body} ${turns}`,
  );
export const enters = (body, from, to) =>
  day(
    sky.ingresses.find(
      (i) => i.body === body && i.from === from && i.to === to,
    ),
    `${body} into ${to}`,
  );
export const moon = (type, sign) =>
  day(
    sky.lunations.find((l) => l.type === type && l.moon.endsWith(sign)),
    `${type} in ${sign}`,
  );
export const allYear = (body, sign) => {
  if (
    !sky.jan1[body].includes(sign) ||
    sky.ingresses.some((i) => i.body === body)
  )
    throw new Error(`${body} is not in ${sign} all year`);
};
export const solarEclipse = (sign, type = "total") => {
  const e = sky.eclipses.find((x) => x.type === `solar (${type})`);
  if (!e.sun.endsWith(sign)) throw new Error(`eclipse is not in ${sign}`);
  return day(e, `${type} solar eclipse`);
};

export const REBRAND = String.raw`
// the "new" painting behind a mosaic of n columns
const mz=document.createElement('canvas'),mg=mz.getContext('2d');
function mosaic(n,z=1.08){const h=Math.round(n*16/9);mz.width=n;mz.height=h;mg.drawImage(I.new,0,0,n,h);g.save();g.imageSmoothingEnabled=false;g.translate(540,960);g.scale(z,z);g.drawImage(mz,-540,-960,1080,1920);g.restore()}
const cam=(n,t,at,{cy=800,z=1.04,len=4}={})=>shot(n,mix(z+.2,z,out(p(t,at-.05,.3)))+p(t,at,len)*.07+kick(t)*.01,{cy,rot:Math.sin(t*1.7)*.008});
const two=(a,ta,b,tb,t,{s=170,c1='#fff',c2=YE,y=1390}={})=>{word(a,540,y,s,{...pop(t,ta),col:c1});word(b,540,y+s,s,{...pop(t,tb),col:c2})};
// four step progress bar of the launch plan
function steps(t,n,at){const w=230,x0=540-(4*w+3*16)/2;for(let i=0;i<4;i++){const x=x0+i*(w+16);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.roundRect(x,150,w,16,8);g.fill();const f=i<n?1:i===n?out(p(t,at,.5)):0;if(f>0){g.fillStyle=YE;g.beginPath();g.roundRect(x,150,Math.max(16,w*f),16,8);g.fill()}}}
function phase(t,n,at,name,at2){steps(t,n,at);pill('PHASE '+(n+1),540,250,64,YE,INK,pop(t,at,.2,1.2));if(t>=at2-.05)word(name,540,410,n===3?150:200,pop(t,at2,.2,1.15))}
const dates=(d,what,at,at2,t)=>two(d,at,what,at2,t,{s:165,c1:YE,c2:'#fff'});
function tick(x,y,s,ok,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=ok?'#1fae4b':'#e0162f';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=20;g.beginPath();g.arc(0,0,s,0,7);g.fill();g.shadowColor='transparent';g.strokeStyle='#fff';g.lineWidth=s*.26;g.lineCap=g.lineJoin='round';g.beginPath();if(ok){g.moveTo(-s*.45,s*.02);g.lineTo(-s*.1,s*.38);g.lineTo(s*.48,-s*.36)}else{g.moveTo(-s*.36,-s*.36);g.lineTo(s*.36,s*.36);g.moveTo(s*.36,-s*.36);g.lineTo(-s*.36,s*.36)}g.stroke();g.restore()}
function check(t,y,s,ok,at,size=130){if(t<at-.05)return;const q=pop(t,at);tick(135,y,62,ok,back(p(t,at+.12,.22)));g.save();g.font="900 "+size+"px 'Work Sans'";const w=Math.min(800,g.measureText(s).width);g.restore();word(s,225+w/2,y,size,{...q,max:800})}
const split=(t,k=1)=>{g.save();g.beginPath();g.moveTo(-80,-80);g.lineTo(640,-80);g.lineTo(440,2000);g.lineTo(-80,2000);g.clip();g.filter='grayscale(.85) brightness(.85)';g.drawImage(I.old,-290,0,1130,2009);g.restore();g.save();g.beginPath();g.moveTo(640,-80);g.lineTo(1160,-80);g.lineTo(1160,2000);g.lineTo(440,2000);g.clip();g.drawImage(I.new,165,0,1130,2009);g.restore();g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(640,-80);g.lineTo(440,2000);g.stroke()};
const flash=(t,at,a=.85)=>{const k=1-p(t,at,.3);if(t>=at&&k>0){g.fillStyle='rgba(255,250,235,'+k*a+')';g.fillRect(-90,-90,1260,2100)}};
`;
