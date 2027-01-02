// María's photo post in Spanish for the January challenge to reach 5,000 followers, in her green.
// Usage: node docs/social/tiktok/tools/post-maria-5000.mjs
import { photoPost } from "./lib/photo-post.mjs";

const step = (n, does, how) =>
  `<p class="label">Paso ${n}</p><h2>${does}</h2><p class="plain" style="margin-top:36px">${how}</p>`;
const row = (what, is) =>
  `<div><b style="width:300px">${what}</b><span>${is}</span></div>`;

await photoPost(
  "maria-5000",
  [
    [
      "portada",
      "maria",
      0,
      `<p class="label">El reto de enero</p><p class="goal">5,000</p><p class="sub" style="margin-top:30px">seguidores para el 31 de enero.<br>¿Me ayudas a llegar?</p>`,
      1080,
    ],
    [
      "saca-tu-carta",
      "pentacles-10",
      0.05,
      step(
        1,
        "Saca tu carta gratis",
        "Está en la página Hoy de celestialatlas.app. Es tu propia carta, y cambia todos los días.",
      ),
    ],
    [
      "cuentame",
      "cups-5",
      0.3,
      step(
        2,
        "Cuéntame cuál te salió",
        "Todos los días de enero te enseño la mía. Pon la tuya en los comentarios.",
      ),
    ],
    [
      "sigueme",
      "wands-5",
      0.05,
      step(
        3,
        "Sígueme y no te pierdas ni un día",
        "Y mándale esto a quien siempre te pregunta qué significa su carta.",
      ),
    ],
    [
      "cada-dia",
      "major-17",
      0.1,
      `<p class="label">Cada día te traigo</p><div class="rows">${row("Cielo", "Qué hacen hoy la Luna y los planetas")}${row("Número", "El número del día y qué le gusta")}${row("Carta", "Mi carta de tarot y qué hacer con ella")}</div>`,
    ],
    [
      "premios",
      "major-21",
      0.3,
      `<p class="label">Cuando lleguemos a</p><div class="rows"><div><b>1,000</b><span>Contesto tus preguntas de tarot en un video</span></div><div><b>2,500</b><span>Votas por el tema de mi próximo video</span></div><div><b>5,000</b><span>Eliges el tema de la próxima baraja</span></div></div>`,
    ],
    [
      "empieza-hoy",
      "major-19",
      0,
      `<h1 class="end">Empieza<br><i>hoy mismo.</i></h1><p class="plain" style="margin-top:30px">Tu carta de hoy es gratis</p><p class="label brand">Celestial Atlas</p><p class="url">celestialatlas.app</p>`,
    ],
  ],
  0.92,
  "#0a2a1f",
);
