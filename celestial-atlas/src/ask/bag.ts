/**
 * The next of `count` answers. Every answer comes up once before any comes back, and never the same
 * one twice running. `random` returns 0 to 1.
 */
export function answerBag(count: number, random: () => number = Math.random): () => number {
  let bag: number[] = [], last = -1;
  return () => {
    if (!bag.length) {
      bag = Array.from({ length: count }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (count > 1 && bag[bag.length - 1] === last) bag.unshift(bag.pop()!);
    }
    last = bag.pop()!;
    return last;
  };
}
