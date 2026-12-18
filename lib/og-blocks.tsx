import "server-only";

// Text for the cards rendered on the server (next/og), laid out like the cards the app draws on
// the device: paragraphs, small amber labels and gold lines, at the largest size that fits the box.
// Satori cannot measure text before drawing, so widths are estimated on the safe side for
// Work Sans (wider than its average letter).

export type TextBlock = { kind: "text" | "label" | "gold"; text: string };

const LEAD = 1.42;
const LABEL = 0.72;

/** Lines `text` needs at `size` px in a box `width` px wide (estimated). */
function lineCount(text: string, size: number, width: number, upper: boolean) {
  const per = size * (upper ? 0.7 : 0.56) + (upper ? 1 : 0);
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const w = word.length * per;
    const gap = used ? per : 0;
    if (used && used + gap + w > width) {
      lines += 1 + Math.floor(w / width);
      used = w % width;
    } else used += gap + w;
  }
  return lines;
}

/** Height the blocks need at body size `size` (estimated). */
export function blocksHeight(blocks: TextBlock[], size: number, width: number) {
  let h = 0;
  blocks.forEach((b, i) => {
    if (b.kind === "label") {
      if (i > 0) h += size * 0.7;
      h += lineCount(b.text, size * LABEL, width, true) * size * LABEL * 1.6;
    } else {
      if (i > 0 && blocks[i - 1].kind !== "label") h += size * 0.45;
      h += lineCount(b.text, size, width, false) * size * LEAD;
    }
  });
  return h;
}

/** The largest body size from `max` down to `min` at which the blocks fit `width` × `height`. */
export function fitSize(
  blocks: TextBlock[],
  width: number,
  height: number,
  max: number,
  min: number,
) {
  let size = max;
  while (size > min && blocksHeight(blocks, size, width) > height) size -= 1;
  return size;
}

/** The blocks as Satori elements at body size `size`. */
export function Blocks({
  blocks,
  size,
  width,
}: {
  blocks: TextBlock[];
  size: number;
  width: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width }}>
      {blocks.map((b, i) =>
        b.kind === "label" ? (
          <div
            key={i}
            style={{
              display: "flex",
              marginTop: i > 0 ? Math.round(size * 0.7) : 0,
              fontSize: Math.round(size * LABEL),
              fontWeight: 600,
              letterSpacing: 1,
              lineHeight: 1.6,
              color: "#ffb547",
            }}
          >
            {b.text.toUpperCase()}
          </div>
        ) : (
          <div
            key={i}
            style={{
              display: "flex",
              marginTop:
                i > 0 && blocks[i - 1].kind !== "label"
                  ? Math.round(size * 0.45)
                  : 0,
              fontSize: size,
              fontWeight: b.kind === "gold" ? 600 : 400,
              lineHeight: LEAD,
              color: b.kind === "gold" ? "#ffc966" : "#d9dce6",
            }}
          >
            {b.text}
          </div>
        ),
      )}
    </div>
  );
}

/** Stars around the card's edge (from starField). */
export const drawStars = (
  stars: { x: number; y: number; size: number; o: number; gold: boolean }[],
) =>
  stars.map((s, i) => (
    <div
      key={i}
      style={{
        position: "absolute",
        left: s.x,
        top: s.y,
        width: s.size,
        height: s.size,
        borderRadius: s.size,
        background: s.gold ? "#ffc966" : "#efe6d2",
        opacity: s.o,
      }}
    />
  ));

/** The app's amber-to-orange accent gradient. */
export const ACCENT = "linear-gradient(135deg, #ffd25e 0%, #ff8a2b 100%)";
export const VIOLET_BRIGHT = "#b9a6ff";
export const MUTED = "#aeb6cc";

/** Text filled with the accent gradient, in Work Sans 800 (the app's section headings). */
export const gradTitle = (sans: string) => ({
  fontFamily: sans,
  fontWeight: 800,
  backgroundImage: ACCENT,
  backgroundClip: "text" as const,
  color: "transparent",
});

/** Letter-spaced capitals; without a colour, the accent gradient (the brand line). */
export const caps = (size: number, spacing: number, color?: string) => ({
  fontSize: size,
  fontWeight: color ? 600 : 800,
  letterSpacing: spacing,
  ...(color
    ? { color }
    : {
        backgroundImage: ACCENT,
        backgroundClip: "text" as const,
        color: "transparent",
      }),
});

/** A violet pill around a short caption (the app's chip). */
export const pill = (size: number) => ({
  display: "flex",
  fontSize: size,
  fontWeight: 600,
  letterSpacing: Math.round(size / 5),
  color: VIOLET_BRIGHT,
  padding: `${Math.round(size * 0.45)}px ${Math.round(size * 0.9)}px`,
  borderRadius: 999,
  background: "rgba(139,108,255,0.2)",
  border: "2px solid rgba(139,108,255,0.6)",
});

/** The app's card: an indigo panel with a violet glow at its top and a violet border. */
export const PANEL = {
  display: "flex",
  borderRadius: 28,
  border: "2px solid rgba(139,108,255,0.45)",
  backgroundImage:
    "radial-gradient(ellipse at 50% 0%, rgba(139,108,255,0.26) 0%, rgba(139,108,255,0) 70%), linear-gradient(180deg, #1f184d 0%, #1b1545 100%)",
  boxShadow: "0 14px 40px rgba(139,108,255,0.35)",
} as const;

/** The rounded violet frame inset `inset` px. */
export const Frame = ({
  w,
  h,
  inset,
}: {
  w: number;
  h: number;
  inset: number;
}) => (
  <div
    style={{
      position: "absolute",
      left: inset,
      top: inset,
      width: w - inset * 2,
      height: h - inset * 2,
      border: "2px solid rgba(139,108,255,0.55)",
      borderRadius: 36,
      display: "flex",
    }}
  />
);
