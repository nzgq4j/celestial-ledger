// Zodiac sign art with no dependencies, shared by the app (horoscope share cards drawn on the
// device) and the website (link preview cards rendered on the server).
// Sign names match the app content (signArt.test.ts checks them).

export const SIGN_SLUGS = ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"] as const;
export type SignSlug = (typeof SIGN_SLUGS)[number];

/** Zodiac glyphs, with the text-presentation selector so they never render as emoji. */
export const SIGN_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map(g => g + '\uFE0E');

export const SIGN_NAMES: Record<'en' | 'es' | 'fr' | 'de', readonly string[]> = {
  en: ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"],
  es: ["Aries","Tauro","Géminis","Cáncer","Leo","Virgo","Libra","Escorpio","Sagitario","Capricornio","Acuario","Piscis"],
  fr: ["Bélier","Taureau","Gémeaux","Cancer","Lion","Vierge","Balance","Scorpion","Sagittaire","Capricorne","Verseau","Poissons"],
  de: ["Widder","Stier","Zwillinge","Krebs","Löwe","Jungfrau","Waage","Skorpion","Schütze","Steinbock","Wassermann","Fische"],
};

/** "Week of {date}" in each language, as in the app content. */
export const WEEK_OF = { en: 'Week of {date}', es: 'Semana del {date}', fr: 'Semaine du {date}', de: 'Woche vom {date}' } as const;

/** Constellation figures in a 100 × 82 box (from the earlier website), by sign. */
export const CONSTELLATIONS: Record<SignSlug, { points: readonly (readonly [number, number])[]; edges: readonly (readonly [number, number])[] }> = {
  aries: { points: [[12,49],[30,39],[51,35],[72,41],[88,55]], edges: [[0,1],[1,2],[2,3],[3,4]] },
  taurus: { points: [[12,17],[34,37],[50,53],[66,37],[89,16],[27,69],[73,69]], edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[2,6]] },
  gemini: { points: [[27,16],[29,40],[30,68],[70,17],[68,41],[66,70],[48,31],[49,58]], edges: [[0,1],[1,2],[3,4],[4,5],[1,6],[6,4],[2,7],[7,5]] },
  cancer: { points: [[16,26],[37,37],[51,51],[72,27],[85,18],[70,68],[89,76]], edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6]] },
  leo: { points: [[18,54],[30,33],[49,23],[60,39],[49,54],[67,66],[88,55]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[4,0]] },
  virgo: { points: [[10,30],[27,41],[43,32],[56,49],[76,43],[91,55],[61,71],[38,66]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,1]] },
  libra: { points: [[17,57],[35,35],[50,20],[66,35],[84,57],[50,62]], edges: [[0,1],[1,2],[2,3],[3,4],[1,5],[5,3],[0,5],[5,4]] },
  scorpio: { points: [[10,26],[24,36],[39,32],[51,47],[65,54],[79,50],[89,65],[78,76]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]] },
  sagittarius: { points: [[18,25],[42,36],[67,22],[84,12],[72,46],[51,59],[29,68],[79,72]], edges: [[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[4,7],[5,1]] },
  capricorn: { points: [[12,33],[34,20],[58,29],[83,20],[73,53],[51,72],[28,59]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,5]] },
  aquarius: { points: [[10,28],[27,18],[43,31],[60,20],[78,33],[91,24],[16,60],[34,49],[51,62],[69,51],[88,63]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[6,7],[7,8],[8,9],[9,10],[2,8]] },
  pisces: { points: [[11,29],[24,18],[35,32],[25,46],[48,49],[69,44],[81,27],[91,39],[81,56]], edges: [[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6],[6,7],[7,8],[8,5]] },
};
