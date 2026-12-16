import "server-only";

// Text for the cards rendered on the server (next/og), laid out like the cards the app draws on
// the device: paragraphs, small gold labels and gold lines, at the largest size that fits the box.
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
              color: "#e3c27e",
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
              color: b.kind === "gold" ? "#c9a35a" : "#d3d7e3",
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
        background: s.gold ? "#e3c27e" : "#efe6d2",
        opacity: s.o,
      }}
    />
  ));

/** Letter-spaced capitals. */
export const caps = (size: number, spacing: number, color = "#c9a35a") => ({
  fontSize: size,
  fontWeight: 600,
  letterSpacing: spacing,
  color,
});

/** The thin gold frame inset `inset` px. */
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
      border: "2px solid rgba(201,163,90,0.55)",
      display: "flex",
    }}
  />
);
