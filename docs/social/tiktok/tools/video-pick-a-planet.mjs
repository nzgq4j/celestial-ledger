// "Pick a Planet" TikTok video: choose one of four planets and get its message. The planets are in art/.
// Inputs: voiceover.mp3, music.mp3 and timing.json in the post folder; paintings in posts/zodiac-cast.
// Usage: node docs/social/tiktok/tools/video-pick-a-planet.mjs [--still seconds,seconds dir]
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./lib/card-video.mjs";
import { zodiacPage } from "./lib/zodiac-kit.mjs";

const DIR = path.join(POSTS, "pick-a-planet");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL, beat } = timing;
const js = String.raw`
const PL=['mercury','venus','mars','jupiter'],N=['ONE','TWO','THREE','FOUR'];
const grid=(t,on,cnt,bare)=>PL.forEach((n,i)=>{const at=Q['n'+(i+1)],x=i%2*540,y=i<2?0:960,k=cnt?1:out(p(t,at-.08,.22));if(k<=0){g.save();g.beginPath();g.rect(x,y,540,960);g.clip();g.fillStyle=COL[n][1];g.fillRect(x,y,540,960);word('?',x+270,y+450,360,{col:'rgba(255,255,255,.35)',lw:0});g.restore();return}
  g.save();g.beginPath();g.rect(x,y,540,960);g.clip();g.translate(x+270,y+480);const q=mix(1.25,1,k)*(on===i?1.06:1);g.scale(q,q);tile(n,-270,-480,540,960,{z:1.06,ay:i<2?.48:.4,dim:on>=0&&on!==i?.5:0});g.restore();if(bare)return;const py=i<2?780:1590;pill(N[i],x+270,i<2?190:1130,60,YE,INK,{k:back(p(t,cnt?-9:at,.2))});pill(n.toUpperCase(),x+270,py,64,'#fff',INK,{k:back(p(t,cnt?-9:Q['k'+(i+1)],.2))*(on===i?1.1:1)})});
const cross=()=>{g.fillStyle='#fff';g.fillRect(535,-60,10,2040);g.fillRect(-60,955,1200,10)};
function scene(n,t,at){shot(n,mix(1.2,1.03,out(p(t,at-.05,.3)))+p(t,at,5)*.06+kick(t)*.008,{cy:800,dy:Math.sin(t*2.4)*10,rot:Math.sin(t*1.7)*.012});if(n==='mercury')speed(t,.35,800);bits(t,n==='venus'?['#ff9ccb','#ffd1e4','#ff5fa2']:n==='mars'?['#ffb53d','#ff5a1c']:n==='jupiter'?PARTY:['#dfe6ff','#fff6c2'],{n:28,up:n!=='jupiter'});shade(.5,.6);const i=PL.indexOf(n);word(n==='moon'?'THE MOON':n.toUpperCase(),540,270,210,{...pop(t,at,.2,1.12),col:YE});if(i>=0)pill('YOU PICKED '+N[i],540,415,50,'#fff',INK,pop(t,at+.1))}
const two=(t,a,aa,b,bb)=>{word(a,540,1390,170,pop(t,aa));word(b,540,1560,170,{...pop(t,bb),col:YE})};
window.draw=t=>{
  base();
  if(t<0){PL.forEach((n,i)=>tile(n,i%2*540,i<2?0:960,540,960,{z:1.06,ay:i<2?.42:.46}));cross();sheet(540,960,1200,400,0,INK,1,-3,()=>{word('PICK A PLANET',0,-85,150);word('GET YOUR MESSAGE',0,85,130,{col:YE})});brand();return}
  shake(t,hit(t,Q.stop,.3)*18+['mer','ven','mar','jup','three','two','one'].reduce((a,k)=>a+hit(t,Q[k],.25)*12,0));
  if(t<Q.n1-.05){
    const u=t*1.4;bg(['#5a3fd6','#160a3f'],t);bits(t,['#ffffff','#fff1a8'],{n:30,up:true});PL.concat('moon').forEach((n,i)=>{const a=u+i*Math.PI*2/5,x=540+Math.cos(a)*330,y=870+Math.sin(a)*330,k=back(p(t,i*.05,.25));g.save();g.translate(x,y);g.scale(k,k);g.beginPath();g.arc(0,0,175,0,7);g.clip();tile(n,-175,-175,350,350,{z:1.15,ay:.5});g.restore();g.save();g.translate(x,y);g.scale(k,k);g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.arc(0,0,175,0,7);g.stroke();g.restore()});
    if(t<Q.pick-.05)word('STOP!',540,880,380,{...pop(t,Q.stop-.02,.2,1.25),rot:-4});else{word('PICK A',540,270,190,pop(t,Q.pick));word('PLANET!',540,460,220,{...pop(t,Q.pick+.3),col:YE});if(t>=Q.dont-.05)word("DON'T OVERTHINK IT!",540,1500,160,{...pop(t,Q.dont),rot:-2})}
  }else if(t<Q.mer-.05){
    const c=t>=Q.lock-.05,k=t>=Q.one-.05?['1',Q.one]:t>=Q.two-.05?['2',Q.two]:t>=Q.three-.05?['3',Q.three]:null;let on=-1;if(!c)for(let i=0;i<4;i++)if(t>=Q['n'+(i+1)]-.05)on=i;if(c)on=((beatNo(t)%4)+4)%4;grid(t,on,c);cross();
    if(c&&!k){g.fillStyle=INK;g.fillRect(-60,850,1200,220);word('LOCKED IN?',540,960,190,{...pop(t,Q.lock),col:YE})}if(k){g.save();g.fillStyle='#e0162f';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=50;g.beginPath();g.arc(540,960,230,0,7);g.fill();g.restore();word(k[0],540,975,360,pop(t,k[1],.2,1.3))}
  }else if(t<Q.ven-.05){scene('mercury',t,Q.mer);if(t<Q.mer3-.05)two(t,'SAY',Q.mer2,'THE THING!',Q.mer2+.25);else if(t<Q.send-.05)two(t,'THAT MESSAGE YOU',Q.mer3,'KEEP REWRITING?',Q.mer3+.6);else word('SEND IT!',540,1480,270,{...pop(t,Q.send,.2,1.2),rot:-4,col:YE})}
  else if(t<Q.mar-.05){scene('venus',t,Q.ven);if(t<Q.ven3-.05)two(t,'LET YOURSELF',Q.ven2,'BE LOVED!',Q.loved-.12);else two(t,"YOU DON'T HAVE",Q.ven3,'TO EARN IT!',Q.ven3+.45)}
  else if(t<Q.jup-.05){scene('mars',t,Q.mar);if(t<Q.mar3-.05)two(t,'MAKE',Q.mar2,'YOUR MOVE!',Q.mar2+.25);else two(t,"YOU'RE MORE READY",Q.mar3,'THAN YOU THINK!',Q.mar3+.6)}
  else if(t<Q.cant-.05){scene('jupiter',t,Q.jup);if(t<Q.jup3-.05)word('SAY YES!',540,1480,270,{...pop(t,Q.jup2,.2,1.2),rot:-4});else two(t,'SOMETHING GOOD',Q.jup3,'WANTS MORE ROOM!',Q.jup3+.65)}
  else if(t<Q.moon-.05){grid(t,((beatNo(t)%4)+4)%4,true);cross();g.fillStyle=INK;g.fillRect(-60,850,1200,220);word("COULDN'T CHOOSE?",540,960,160,{...pop(t,Q.cant),col:YE})}
  else if(t<Q.which-.05){scene('moon',t,Q.moon);if(t<Q.rest-.05)two(t,'YOU GOT',Q.moon,'THE MOON!',Q.moonw);else two(t,'REST FIRST,',Q.rest,'THEN DECIDE!',Q.then)}
  else if(t<Q.cta-.06){grid(t,((beatNo(t)%4)+4)%4,true,true);cross();g.fillStyle=INK;g.fillRect(-60,790,1200,340);if(t<Q.tell-.05){word('WHICH PLANET',540,885,150,pop(t,Q.which));word('DID YOU PICK?',540,1040,150,{...pop(t,Q.which+.5),col:YE})}else{word('TELL ME IN',540,885,150,pop(t,Q.tell));word('THE COMMENTS!',540,1040,150,{...pop(t,Q.tell+.3),col:YE})}}
  else finale(t,Q.cta,'SEE WHERE YOUR','PLANETS REALLY ARE',Q.where,Q.url,PL,2);
  top_();
};`;

const fx = soundTrack(TOTAL);
fx.boom(Q.stop, false);
fx.whoosh(Q.pick - 0.2, 0.3);
for (let i = 1; i < 5; i++) {
  fx.whoosh(Q[`n${i}`] - 0.15, 0.25, 0.5);
  fx.snap(Q[`k${i}`], 1);
}
fx.boom(Q.lock, false);
for (const k of ["three", "two", "one"]) fx.boom(Q[k], false);
for (const k of ["mer", "ven", "mar", "jup"]) {
  fx.whoosh(Q[k] - 0.25, 0.32);
  fx.boom(Q[k]);
}
fx.whoosh(Q.send, 0.5, 0.9);
fx.whoosh(Q.cant - 0.2, 0.3);
fx.chime(Q.moon, 0.07);
fx.whoosh(Q.which - 0.2, 0.3);
fx.whoosh(Q.cta - 0.25, 0.35);
fx.boom(Q.url);
fx.snap(beat.offset, 0.3);

await build({
  dir: DIR,
  html: zodiacPage({ dir: DIR, timing, js, cast: false }),
  timing,
  fx,
  coverAt: -1,
  crf: 26,
  audio: "192k",
});
