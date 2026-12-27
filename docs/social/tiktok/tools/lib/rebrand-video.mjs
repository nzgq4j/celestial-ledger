// One "2027 Rebrand" TikTok video from a short script: hook, old and new, launch plan, team of two
// planets, four phases, plot twist, pixelated reveal and closing screen. Used by Cancer to Pisces.
//
// A scene is { team, name, pill, beats }, { phase, beats }, { twist: true, beats } or
// { reveal: [date line, …beats] }. A beat is [spoken text, line, line, line]: the first line appears
// with the first word and each next one at a "|" in the spoken text. In the first beat of a team
// scene the first "|" is the pill under the planet's name.
import path from "node:path";
import { POSTS, build, readTiming, soundTrack } from "./card-video.mjs";
import { zodiacPage } from "./zodiac-kit.mjs";
import { REBRAND, day, sky } from "./rebrand-kit.mjs";

const NUM = ["one", "two", "three", "four"];

// nth lunation of a type in a sign, US Eastern time
export const lunation = (type, sign, n = 0) => {
  const l = sky.lunations.filter(
    (x) => x.type === type && x.moon.endsWith(sign),
  )[n];
  return day(l, `${type} ${n + 1} in ${sign}`);
};
// "FEB 3 – MAR 1": a stay in a sign, from entering it to entering the next one
export const stay = (body, before, sign, after) => {
  const moves = sky.ingresses.filter((i) => i.body === body);
  const k = moves.findIndex((i) => i.from === before && i.to === sign);
  const out = moves[k + 1];
  if (k < 0 || out?.from !== sign || out.to !== after)
    throw new Error(
      `${body} does not cross ${sign} from ${before} to ${after}`,
    );
  return `${day(moves[k], body)} – ${day(out, body)}`;
};

function script(spec) {
  const N = spec.name;
  const lines = [
    ["sign", `${N}!`],
    ["year", "Twenty twenty-seven is your |rebrand!"],
    ["old", `Old ${N}?`, "gap"],
    ["x1", spec.old[0][0]],
    ["x2", spec.old[1][0], "slack"],
    ["new", `New ${N}?`, "gap"],
    ["soon", "Coming soon!"],
    ["plan", "Here's the launch plan!", "slack"],
    ["meet", "Meet your team!", "gap"],
  ];
  let phase = 0;
  const scenes = spec.scenes.map((s, i) => {
    const id = `s${i}`;
    const out = { ...s, id, beats: [] };
    const beat = (b, k) => {
      const key = `${id}b${k}`;
      lines.push([key, b[0], k === 0 && s.team ? "gap" : ""]);
      out.beats.push({ id: key, t: b.slice(1) });
    };
    if (s.phase) {
      out.n = phase;
      lines.push([id, `Phase ${NUM[phase++]}!`, "gap"], [`${id}n`, s.say]);
    }
    if (s.twist) lines.push([id, "Plot |twist!", "gap"]);
    (s.beats ?? s.reveal).forEach(beat);
    lines.at(-1)[2] += " slack";
    if (s.team || s.reveal) out.id = `${id}b0`;
    return out;
  });
  lines.push(
    ["rev", "The big |reveal!", "slack"],
    ["newa", `New ${N}!`, "gap"],
    ...spec.checks.map((c, i) => [`k${i + 1}`, c[0], i === 2 ? "slack" : ""]),
    ["so", "So what are you |rebranding?", "gap"],
    ["tell", "Tell me in the |comments!"],
    [
      "cta",
      "And get your |free daily horoscope, at |celestialatlas dot app!",
      "gap",
    ],
  );
  return { lines, scenes };
}

// every date in a text as "JAN 7,FEB 3", whether spoken or written
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const DAYS =
  "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth twenty-first twenty-second twenty-third twenty-fourth twenty-fifth twenty-sixth twenty-seventh twenty-eighth twenty-ninth thirtieth thirty-first".split(
    " ",
  );
const dates = (text) =>
  [
    ...text.matchAll(
      new RegExp(
        `\\b(${MONTHS.map((m) => `${m}|${m.slice(0, 3)}`).join("|")}) (\\d+|[a-z-]+)`,
        "gi",
      ),
    ),
  ]
    .map(([, m, d]) => [m.slice(0, 3).toUpperCase(), +d || DAYS.indexOf(d) + 1])
    .filter(([, d]) => d > 0)
    .join(";");

const PAGE = String.raw`
const PH=SP.scenes.filter(s=>s.phase).map(s=>s.phase.replace(/!$/,'')),GO=COL[SP.sign],LUX=SP.bits;
${REBRAND}
const M=(id,n)=>Q[id+'m'+n]??Q[id]+.35*(n+1);
const at_=(t,a)=>t>=a-.05;
// the current beat of a scene
function beats(t,s,{team=false,twist=false}={}){let b=null,i=0;s.beats.forEach((x,k)=>{if(at_(t,Q[x.id])){b=x;i=k}});if(!b||!b.t.length)return;const o=team&&i===0&&s.pill,when=k=>o?M(b.id,k+1):k?M(b.id,k-1):Q[b.id],L=b.t,num=/\d/.test(L[0]),last=i===s.beats.length-1;
  if(L.length===3){word(L[0],540,1330,230,{...pop(t,when(0)),col:YE});word(L[1],540,1500,150,pop(t,when(1)));word(L[2],540,1645,150,pop(t,when(2)))}
  else if(L.length===2)two(L[0],when(0),L[1],when(1),t,{s:twist?190:170,c1:num?YE:'#fff',c2:num?'#fff':YE});
  else if(at_(t,when(0))){const n=L[0].length;word(L[0],540,1480,n<9?280:n<13?225:n<18?185:165,{...pop(t,when(0),.16,1.08),col:last?YE:'#fff',rot:last?-3:i%2?2:-1})}}
function halves(){const X=(n,c,a,b)=>cl(c-FACE[n][0]*1130,a,b);g.save();g.beginPath();g.moveTo(-80,-80);g.lineTo(640,-80);g.lineTo(440,2000);g.lineTo(-80,2000);g.clip();g.filter='grayscale(.75) brightness(.9)';g.drawImage(I.old,X('old',275,-490,-80),0,1130,2009);g.restore();g.save();g.beginPath();g.moveTo(640,-80);g.lineTo(1160,-80);g.lineTo(1160,2000);g.lineTo(440,2000);g.clip();g.drawImage(I.new,X('new',800,30,440),0,1130,2009);g.restore();g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(640,-80);g.lineTo(440,2000);g.stroke()}
const TEAM=SP.scenes.filter(s=>s.team),START=SP.scenes.map(s=>Q[s.id]),RV=SP.scenes.find(s=>s.reveal);
const JOLT=['sign','yearm0','revm0','k1','k2','k3',...SP.scenes.filter(s=>s.phase||s.twist).map(s=>s.id)];
window.draw=t=>{
  base();
  if(t<0){halves();shade(.35,.88);pill('OLD',235,330,64,'#fff',INK,{rot:-6});pill('NEW',850,330,64,YE,INK,{rot:6});word(SP.big,540,1240,300);word('THE 2027',540,1465,190,{col:YE});word('REBRAND',540,1650,215,{col:YE});brand();return}
  shake(t,JOLT.reduce((a,k)=>a+hit(t,Q[k],.28)*13,0));
  if(t<Q.old-.05){
    cam(SP.sign,t,-.3,{cy:760});speed(t,.35);bits(t,LUX,{n:36,up:true});shade(.5,.7);
    if(t<Q.year-.05)word(SP.big+'!',540,1440,300,{...pop(t,-.1,.2,1.08),col:YE,rot:-3});else{word('2027 IS YOUR',540,1360,170,pop(t,Q.year));word('REBRAND!',540,1560,250,{...pop(t,Q.yearm0,.22,1.2),col:YE,rot:-2})}
  }else if(t<Q.new-.05){
    g.save();g.filter='grayscale(.5)';cam('old',t,Q.old,{cy:760});g.restore();shade(.55,.76);word('OLD '+SP.big,540,270,200,pop(t,Q.old));check(t,1400,SP.old[0],false,Q.x1);check(t,1570,SP.old[1],false,Q.x2)
  }else if(t<Q.plan-.05){
    mosaic(16,1.08+Math.sin(t*2)*.02);shade(.45,.5);word('NEW '+SP.big,540,270,200,{...pop(t,Q.new),col:YE});if(at_(t,Q.soon)){g.save();g.translate(540,1180);g.rotate(-.09);g.fillStyle=YE;g.fillRect(-760*out(p(t,Q.soon-.05,.2)),-120,1520,240);g.restore();word('COMING SOON',540,1180,165,{...pop(t,Q.soon),rot:-5.2,col:INK,lw:0})}
  }else if(t<Q.meet-.05){
    bg(GO,t);bits(t,LUX,{n:26,up:true});sheet(540,930,940,1230,46,PAPER,back(p(t,Q.plan-.1,.3)),-2,()=>{txt(SP.big+' 2027',0,-490,74,GO[1],{al:'center'});txt('LAUNCH PLAN',0,-370,126,INK,{al:'center',max:840});PH.forEach((s,i)=>{const y=-180+i*195,k=p(t,Q.plan+.12+i*.11,.14);if(k<=0)return;g.save();g.globalAlpha=k;g.fillStyle=GO[1];g.beginPath();g.arc(-350,y,58,0,7);g.fill();txt(String(i+1),-350,y+4,72,'#fff',{al:'center'});txt(s,-262,y+4,82,INK,{max:660});g.restore()})})
  }else if(t<START[0]-.05){
    TEAM.forEach((s,i)=>tile(s.team,i*540,mix(i?1920:-1920,0,out(p(t,Q.meet-.1,.25))),540,1920,{z:1.08,ay:.42}));g.fillStyle='#fff';g.fillRect(534,-60,12,2040);shade(.5,.6);two('MEET YOUR',Q.meet,'TEAM!',Q.meet+.4,t,{s:220,y:1350})
  }else if(t<Q.so-.05){
    let k=START.length-1;while(k>0&&t<START[k]-.05)k--;const s=SP.scenes[k];
    if(s.team){cam(s.team,t,Q[s.id],{cy:830,len:6});bits(t,LUX,{n:26,up:true});shade(.5,.6);word(s.name,540,270,220,{...pop(t,Q[s.id],.2,1.15),col:YE});const a=M(s.id,0);if(s.pill&&at_(t,a))pill(s.pill,540,430,56,'#fff',INK,pop(t,a));beats(t,s,{team:true})}
    else if(s.phase){cam('p'+(s.n+1),t,Q[s.id],{cy:890,z:1.02,len:8});bits(t,LUX,{n:42,up:s.n%2===1});shade(.6,.74);steps(t,s.n,Q[s.id]);pill('PHASE '+(s.n+1),540,250,64,YE,INK,pop(t,Q[s.id],.2,1.2));if(at_(t,Q[s.id+'n']))word(s.phase,540,410,200,pop(t,Q[s.id+'n'],.2,1.15));beats(t,s)}
    else if(s.twist){cam('twist',t,Q[s.id],{cy:880,z:1.04,len:7});speed(t,.25,760);bits(t,['#ffe9b8','#ffd21f'],{n:26,up:true});shade(.3,.86);if(t<Q[s.beats[0].id]-.05)word('PLOT TWIST!',540,1470,240,{...pop(t,Q[s.id+'m0'],.2,1.08),col:YE,rot:-4});else beats(t,s,{twist:true})}
    else if(t<Q.revm0-.02){const n=Math.round(mix(16,54,p(t,START[k],Q.revm0-START[k])));mosaic(n,1.05+p(t,START[k],4)*.06);shade(.55,.65);steps(t,4,0);word(s.date,540,330,300,{...pop(t,Q[s.id],.2,1.2),col:YE});if(t<Q.rev-.05)beats(t,{beats:s.beats.slice(1)});else word('THE BIG',540,1480,240,pop(t,Q.rev))}
    else{cam('new',t,Q.revm0,{cy:800,len:8});bits(t,LUX.concat('#fff'),{n:54});shade(.5,.82);if(t<Q.newa-.05)two('THE BIG',Q.rev,'REVEAL!',Q.revm0,t,{s:230,y:1350});else{word('NEW '+SP.big,540,270,200,{...pop(t,Q.newa),col:YE});SP.checks.forEach((c,i)=>check(t,1340+i*160,c,true,Q['k'+(i+1)],150))}flash(t,Q.revm0-.02)}
  }else if(t<Q.cta-.06){
    halves();shade(.4,.2);g.fillStyle='rgba(12,8,24,.93)';g.fillRect(-60,1090,1200,430);pill('OLD',235,330,60,'#fff',INK,{rot:-6});pill('NEW',850,330,60,YE,INK,{rot:6});if(t<Q.tell-.05)two('WHAT ARE YOU',Q.so,'REBRANDING?',Q.som0-.1,t,{y:1215});else two('TELL ME IN',Q.tell,'THE COMMENTS!',Q.tellm0-.1,t,{y:1215})
  }else finale(t,Q.cta,'YOUR FREE','DAILY HOROSCOPE',Q.ctam0,Q.ctam1);
  top_();
};`;

export async function rebrand(spec) {
  const { lines, scenes } = script(spec);
  // every line on screen needs its own cue in the spoken text
  for (const s of spec.scenes)
    (s.beats ?? s.reveal).forEach(([say, ...shown], k) => {
      const cues = say.split("|").length - 1;
      if (cues !== shown.length - 1 + (s.team && k === 0 ? 2 : 0))
        throw new Error(`"${say}" has ${cues} cues for ${shown.length} lines`);
    });
  for (const [say, ...shown] of spec.scenes.flatMap((s) => s.beats ?? s.reveal))
    if (dates(say) !== dates(shown.join(" ")))
      throw new Error(`"${say}" does not match ${shown.join(" / ")}`);
  // the spoken lines, for the timing step
  if (process.argv.includes("--lines")) {
    console.log(JSON.stringify(lines));
    return;
  }
  const dir = path.join(POSTS, `${spec.sign}-rebrand-2027`);
  const timing = readTiming(dir);
  const { cue: Q, total, beat } = timing;
  const missing = lines.map((l) => l[0]).filter((id) => !(id in Q));
  if (missing.length) throw new Error(`timing.json lacks ${missing}`);

  const page = {
    sign: spec.sign,
    big: spec.name.toUpperCase(),
    bits: spec.bits,
    old: spec.old.map((o) => o[1]),
    checks: spec.checks.map((c) => c[1]),
    scenes: scenes.map((s) => ({
      ...s,
      ...(s.reveal ? { date: s.beats[0].t[0] } : {}),
    })),
  };
  const js = `const SP=${JSON.stringify(page)};Object.assign(FACE,{saturn:[.52,.4],neptune:[.5,.38],uranus:[.47,.39],sun:[.5,.36],pluto:[.52,.38]},${JSON.stringify(spec.face)});${PAGE}`;

  const fx = soundTrack(total);
  fx.boom(Q.sign, false);
  fx.boom(Q.yearm0);
  fx.whoosh(Q.old - 0.2, 0.3);
  fx.boom(Q.x1, false);
  fx.boom(Q.x2, false);
  fx.whoosh(Q.new - 0.2, 0.3);
  fx.boom(Q.soon, false);
  for (let i = 0; i < 4; i++) fx.snap(Q.plan + 0.12 + i * 0.11, 0.8);
  fx.whoosh(Q.meet - 0.22, 0.32);
  for (const s of scenes) {
    if (s.team) {
      fx.whoosh(Q[s.id] - 0.22, 0.32);
      fx.chime(Q[s.id], 0.05);
    } else if (s.phase) {
      fx.whoosh(Q[s.id] - 0.25, 0.32);
      fx.boom(Q[s.id]);
      if (s.n % 2) fx.chime(Q[`${s.id}n`], 0.05);
    } else if (s.twist) {
      fx.whoosh(Q[s.id] - 0.2, 0.5, 0.8);
      fx.boom(Q[`${s.id}m0`], false);
    } else fx.whoosh(Q[s.id] - 0.2, 0.3);
    if (!s.reveal) for (const b of s.beats.slice(1)) fx.snap(Q[b.id], 1);
  }
  for (let i = 0; i < 12; i++) fx.snap(Q.revm0 - 0.6 + i * 0.05, 0.5);
  fx.boom(Q.revm0);
  fx.chime(Q.revm0, 0.06);
  for (const k of ["k1", "k2", "k3"]) fx.boom(Q[k], k === "k3");
  fx.whoosh(Q.so - 0.2, 0.3);
  fx.whoosh(Q.cta - 0.25, 0.35);
  fx.boom(Q.ctam1);
  // the music is cut to its last beat two seconds before the end; mark it for tracks without an ending
  if (spec.closingHit) fx.boom(total - 2);

  await build({
    dir,
    html: zodiacPage({ dir, timing, js }),
    timing,
    fx,
    coverAt: -1,
    crf: 27,
    audio: "192k",
  });
}
