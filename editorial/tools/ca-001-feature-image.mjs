// Draws the CA-001 feature image as SVG and renders the sizes listed in the roadmap (section 7D).
// Original vector illustration made in this repository: no image service or stock asset is used.
// Run from the repository root: node editorial/tools/ca-001-feature-image.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PKG = "editorial/articles/ca-001-how-astrology-readings-work";
// images/ holds what the website serves; media/ holds the master and the other crops (not served).
const OUT = `${PKG}/images`;
const MEDIA = `${PKG}/media`;
const W = 2400;
const H = 1350;

// Seeded random numbers, so the drawing is the same on every run.
let seed = 20261217;
const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

const C = {
  ivory: "#f4ecdc",
  ivoryDeep: "#e9dec7",
  ink: "#16224a",
  indigo: "#3b4a86",
  gold: "#b8924a",
  vellum: "#fbf7ee",
};

// Lower sheet: a schematic chart wheel. Plain rings and tick marks only, with no glyphs, numbers
// or planet positions, so it cannot be read as a calculated chart.
function wheel(cx, cy, r) {
  const parts = [];
  for (const [k, w, o] of [
    [1, 3, 0.9],
    [0.86, 1.6, 0.8],
    [0.62, 1.4, 0.7],
    [0.2, 1.2, 0.6],
  ])
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="${C.ink}" stroke-width="${w}" opacity="${o}"/>`,
    );
  for (let i = 0; i < 360; i += 2) {
    const len = i % 30 === 0 ? 0.14 : i % 10 === 0 ? 0.07 : 0.035;
    const a = (i * Math.PI) / 180;
    const r1 = r * 0.86;
    const r2 = r * (0.86 + len);
    parts.push(
      `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + Math.min(r2, r) * Math.cos(a)}" y2="${cy + Math.min(r2, r) * Math.sin(a)}" stroke="${C.ink}" stroke-width="${i % 30 === 0 ? 1.6 : 1}" opacity="0.75"/>`,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i * 30 + 8) * Math.PI) / 180;
    parts.push(
      `<line x1="${cx + r * 0.2 * Math.cos(a)}" y1="${cy + r * 0.2 * Math.sin(a)}" x2="${cx + r * 0.86 * Math.cos(a)}" y2="${cy + r * 0.86 * Math.sin(a)}" stroke="${C.indigo}" stroke-width="1.1" opacity="0.55"/>`,
    );
  }
  // A few faint chords between arbitrary points on the inner ring, drawn as decoration.
  const pts = [17, 83, 140, 205, 262, 318].map((d) => (d * Math.PI) / 180);
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 2; j < pts.length; j += 2)
      parts.push(
        `<line x1="${cx + r * 0.62 * Math.cos(pts[i])}" y1="${cy + r * 0.62 * Math.sin(pts[i])}" x2="${cx + r * 0.62 * Math.cos(pts[j])}" y2="${cy + r * 0.62 * Math.sin(pts[j])}" stroke="${C.indigo}" stroke-width="1" opacity="0.35"/>`,
      );
  return parts.join("");
}

// Upper sheet: handwriting suggested by loose strokes, with no legible letters or numbers.
function scribbles(x, y, w, lines, gap) {
  const parts = [];
  for (let l = 0; l < lines; l++) {
    let px = x + (l === 0 ? 0 : rand() * 30);
    const py = y + l * gap;
    const end = x + w * (0.55 + rand() * 0.45);
    let d = `M ${px} ${py}`;
    while (px < end) {
      const step = 10 + rand() * 16;
      const amp = 5 + rand() * 9;
      d += ` q ${step / 2} ${-amp} ${step} 0 t ${step} ${rand() * 4 - 2}`;
      px += step * 2;
      if (rand() < 0.16) {
        px += 14 + rand() * 18;
        d += ` m ${14 + rand() * 18} 0`;
      }
    }
    parts.push(
      `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.78"/>`,
    );
  }
  return parts.join("");
}

function sheet(x, y, w, h, rot, body, opacity) {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <rect x="${x + 10}" y="${y + 16}" width="${w}" height="${h}" fill="#3a2f1c" opacity="0.10" filter="url(#soft)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.vellum}" opacity="${opacity}" stroke="#d8cbb0" stroke-width="1.2"/>
    ${body}
  </g>`;
}

const grain = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.10 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>
  ${grain}
  <radialGradient id="light" cx="22%" cy="12%" r="95%"><stop offset="0" stop-color="#fff8ea"/><stop offset="0.6" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.ivoryDeep}"/></radialGradient>
  <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26346b"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
  <linearGradient id="pencil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a74"/><stop offset="0.5" stop-color="#1c2a5c"/><stop offset="1" stop-color="#121c44"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#light)"/>
<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.9"/>

<!-- Closed cloth-bound book, upper right -->
<g transform="rotate(-9 1880 330)">
  <rect x="1580" y="150" width="620" height="400" rx="10" fill="#000" opacity="0.14" filter="url(#soft)"/>
  <rect x="1568" y="128" width="620" height="400" rx="10" fill="url(#cloth)"/>
  <rect x="1568" y="128" width="46" height="400" rx="8" fill="#0f1838"/>
  <rect x="2188" y="140" width="10" height="376" fill="#efe4cc"/>
  <rect x="1660" y="190" width="460" height="276" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.75"/>
  <circle cx="1890" cy="328" r="70" fill="none" stroke="${C.gold}" stroke-width="1.6" opacity="0.6"/>
</g>

<!-- Lower vellum sheet with the chart wheel -->
${sheet(430, 160, 900, 1000, -6, wheel(880, 660, 390), 0.96)}

<!-- Upper vellum sheet with notes, offset to the right -->
${sheet(1000, 520, 780, 700, 5, scribbles(1080, 640, 600, 9, 58) + `<line x1="1080" y1="1170" x2="1520" y2="1170" stroke="${C.indigo}" stroke-width="1.4" opacity="0.5"/>`, 0.82)}

<!-- Pencil with a gold ferrule -->
<g transform="rotate(-28 1880 1060)">
  <rect x="1560" y="1082" width="640" height="34" rx="6" fill="#000" opacity="0.16" filter="url(#soft)"/>
  <rect x="1560" y="1060" width="560" height="30" fill="url(#pencil)"/>
  <rect x="2120" y="1060" width="44" height="30" fill="${C.gold}"/>
  <rect x="2164" y="1062" width="40" height="26" rx="6" fill="#c98f86"/>
  <polygon points="1560,1060 1490,1075 1560,1090" fill="#e6cfa2"/>
  <polygon points="1512,1070 1490,1075 1512,1080" fill="${C.ink}"/>
</g>
</svg>`;

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(MEDIA, { recursive: true });
const master = await sharp(Buffer.from(svg)).png().toBuffer();

const crop = async (w, h, file, fmt, dir = OUT) => {
  // Fit the master to the target height or width, then take the centre.
  let img = sharp(master).resize(w, h, { fit: "cover", position: "centre" });
  img =
    fmt === "webp"
      ? img.webp({ quality: 86 })
      : fmt === "jpg"
        ? img.jpeg({ quality: 88, mozjpeg: true })
        : img.png();
  await img.toFile(path.join(dir, file));
};

await sharp(master).toFile(
  path.join(MEDIA, "ca-001-reading-methodology-master.png"),
);
await crop(1600, 900, "ca-001-reading-methodology.webp", "webp");
await crop(1200, 630, "ca-001-reading-methodology-social.jpg", "jpg");
await crop(1200, 900, "ca-001-reading-methodology-4x3.jpg", "jpg", MEDIA);
await crop(1080, 1080, "ca-001-reading-methodology-square.jpg", "jpg", MEDIA);
console.log("written to", OUT, "and", MEDIA);
