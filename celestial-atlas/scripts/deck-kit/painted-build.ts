// Builds a painted deck: one WebP per card, named by card id, into
// src/assets/cards/{deck}/, and the card back beside that folder. It also
// writes small JPEGs to share-art/{deck}/ for the server's share images
// (next/og cannot draw WebP); they are outside src/, so the app never ships them.
//
// Each card is a painting ({deck}'s paintings/{id}.webp, 804 × 1332) with the
// deck's own SVG frame laid over it.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { H, W, WINDOW, type FrameSpec, type Suit } from './painted-frame.ts';

/** Output pixels per card unit: 600 × 960, over four times the size of a card in a spread. */
const SCALE = 2;
/** WebP quality, unless a deck needs smaller files. */
const QUALITY = 60;
const SUITS: readonly Suit[] = ['wands', 'cups', 'swords', 'pentacles'];

const win = { width: WINDOW.width * SCALE, height: WINDOW.height * SCALE };

interface PaintedDeck {
  /** Deck id, used for the output folder names. */
  id: string;
  /** Folder holding one painting per card id, and back.webp. */
  paintings: string;
  /** The SVG laid over each painting. */
  frame: (spec: FrameSpec) => string;
  /** The border's main colour, which fills the corners of the JPEG copies. */
  ground: (kind: FrameSpec['kind']) => string;
  /** WebP quality. */
  quality?: number;
}

export async function buildPaintedDeck({ id: deck, paintings, frame, ground, quality = QUALITY }: PaintedDeck): Promise<void> {
  const out = path.resolve(import.meta.dirname, '../../src/assets/cards', deck);
  const shareOut = path.resolve(import.meta.dirname, '../../share-art', deck);

  const load = (id: string) =>
    sharp(path.join(paintings, `${id}.webp`)).resize(win.width, win.height, { fit: 'cover', kernel: 'lanczos3' }).removeAlpha();

  async function compose(painting: Buffer, spec: FrameSpec): Promise<Buffer> {
    return sharp({ create: { width: W * SCALE, height: H * SCALE, channels: 4, background: '#0000' } })
      .composite([
        { input: painting, left: WINDOW.x * SCALE, top: WINDOW.y * SCALE },
        { input: Buffer.from(frame(spec)), density: 72 * SCALE },
      ])
      .webp({ quality, effort: 6, smartSubsample: true })
      .toBuffer();
  }

  /**
   * The back must look the same either way up, so it never shows whether a card
   * will come out reversed: its lower half is the upper half turned 180 degrees,
   * with the two blended across a short band in the middle.
   */
  async function backPainting(): Promise<Buffer> {
    const { data, info } = await load('back').raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;
    const band = 40;
    const turned = Buffer.alloc(data.length);
    for (let y = 0; y < height; y++) {
      const t = Math.min(1, Math.max(0, 0.5 + ((height - 1) / 2 - y) / band));
      const keep = t * t * (3 - 2 * t);
      for (let x = 0; x < width; x++) {
        const a = (y * width + x) * channels;
        const b = ((height - 1 - y) * width + (width - 1 - x)) * channels;
        for (let c = 0; c < channels; c++) turned[a + c] = Math.round(data[a + c] * keep + data[b + c] * (1 - keep));
      }
    }
    return sharp(turned, { raw: { width, height, channels } }).png().toBuffer();
  }

  const cards: { id: string; spec: FrameSpec }[] = [
    ...Array.from({ length: 22 }, (_, i) => ({ id: `major-${i}`, spec: { kind: 'major' as const, number: i } })),
    ...SUITS.flatMap((kind) =>
      Array.from({ length: 14 }, (_, i) => ({ id: `${kind}-${i}`, spec: i < 10 ? { kind, number: i + 1 } : { kind, court: true } })),
    ),
  ];
  const missing = cards.filter(({ id }) => !fs.existsSync(path.join(paintings, `${id}.webp`)));
  if (cards.length !== 78 || missing.length) throw new Error(`Missing paintings: ${missing.map((c) => c.id).join(', ')}`);

  // Everything is composed before the folder is replaced, so a failed build leaves the old deck in place.
  const files = await Promise.all(
    cards.map(async ({ id, spec }) => {
      const data = await compose(await load(id).png().toBuffer(), spec);
      // JPEG has no transparency: the rounded corners take the border's own colour.
      const share = await sharp(data).flatten({ background: ground(spec.kind) }).resize(300, 480).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
      return { id, data, share };
    }),
  );
  const back = await compose(await backPainting(), { kind: 'back' });

  fs.rmSync(out, { recursive: true, force: true });
  fs.rmSync(shareOut, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(shareOut, { recursive: true });
  for (const { id, data, share } of files) {
    fs.writeFileSync(path.join(out, `${id}.webp`), data);
    fs.writeFileSync(path.join(shareOut, `${id}.jpg`), share);
  }
  fs.writeFileSync(`${out}-back.webp`, back);
  fs.rmSync(`${out}-back.svg`, { force: true });
  const total = files.reduce((sum, f) => sum + f.data.length, 0);
  console.log(`Wrote ${files.length} cards (${Math.round(total / 1024)} KB) to ${path.relative(process.cwd(), out)}.`);
}
