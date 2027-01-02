import path from "node:path";
import { POSTS } from "./card-video.mjs";

// María's scenes are dark green and gold.
export const theme = {
  ink: "4,15,11",
  back: ["#17523c", "#0a2a1f"],
  warm: ["#b98a2c", "#2f5a2c", "#06180f"],
  tint: "#1f7a55",
  moon: "#a3bfb0",
  glyph: "#08231a",
  accent: "#17523c",
  ground: ["#2f6b4a", "#123f2c"],
  night: "2,10,7",
  disc: "#03100b",
  coin: "4,26,18",
};

// María as the host of the daily post (lib/daily.mjs), in Mexican Spanish.
export const MARIA = {
  series: path.resolve(POSTS, "../series/daily-es"),
  theme,
  tempo: 1,
  open: 2.72,
  close: 8.4,
  closeEnd: 7.36,
  lead: 13, // her smile before the closing line
  bodyAt: 2.85,
  T: {
    day: "DÍA {} DE 31",
    here: "Así viene tu día.",
    hereAt: 1.05,
    number: "EL NÚMERO DE HOY",
    card: "MI CARTA DE HOY",
    free: "TU CARTA DE HOY ES GRATIS",
    own: "Saca la tuya",
    tell: "¿Cuál te salió?",
    cover: ["Tu día", "carta astral, número y tarot"],
    coverDay: 1250, // clear of the accent in "día"
    from: 1, // midnight in Mexico City
    zone: {
      name: "TIEMPO DEL CENTRO (CDMX)",
      add: -1,
      am: "a.\u200am.",
      pm: "p.\u200am.",
    },
    end: {
      reach: "QUEREMOS LLEGAR A",
      goal: 0.8,
      month: ["seguidores este mes", 1.46],
      go: 3.32,
      follow: "Seguir",
      see: 4.58,
      lines: [
        ["A ver a dónde nos llevan", 4.78],
        ["las estrellas", 6.2],
        ["juntos.", 6.75],
      ],
      chime: 6.8,
      smile: 8.2,
    },
  },
};
