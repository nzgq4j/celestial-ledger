// Eastern calendar and monthly-cycle text in Spanish, French and German. Keys mirror EASTERN_EN and
// PERSONAL_MONTH_EN in engine/easternText.ts.
import type { EasternText } from '../engine/easternText';

export const EASTERN_ES: EasternText = {
  animals: {
    rat: { name: 'Rata', keywords: 'Ingeniosa · rápida · adaptable', trait: 'La tradición asocia a la Rata con el ingenio, el ahorro y la habilidad de ver las oportunidades antes que nadie.' },
    ox: { name: 'Buey', keywords: 'Constante · paciente · fiable', trait: 'La tradición asocia al Buey con la paciencia, el trabajo duro y la fiabilidad.' },
    tiger: { name: 'Tigre', keywords: 'Audaz · enérgico · protector', trait: 'La tradición asocia al Tigre con el valor, la independencia y un instinto protector.' },
    rabbit: { name: 'Conejo', keywords: 'Amable · diplomático · refinado', trait: 'La tradición asocia al Conejo con la diplomacia, la amabilidad y el gusto por la belleza.' },
    dragon: { name: 'Dragón', keywords: 'Ambicioso · vivo · seguro', trait: 'La tradición asocia al Dragón con la vitalidad, la ambición y la buena fortuna.' },
    snake: { name: 'Serpiente', keywords: 'Sabia · discreta · intuitiva', trait: 'La tradición asocia a la Serpiente con la perspicacia, la calma y la estrategia silenciosa.' },
    horse: { name: 'Caballo', keywords: 'Libre · enérgico · cálido', trait: 'La tradición asocia al Caballo con la energía, la independencia y el gusto por el movimiento.' },
    goat: { name: 'Cabra', keywords: 'Dulce · creativa · atenta', trait: 'La tradición asocia a la Cabra con la creatividad, la bondad y la necesidad de un entorno tranquilo.' },
    monkey: { name: 'Mono', keywords: 'Listo · juguetón · inventivo', trait: 'La tradición asocia al Mono con el ingenio, la curiosidad y el humor.' },
    rooster: { name: 'Gallo', keywords: 'Preciso · franco · diligente', trait: 'La tradición asocia al Gallo con la observación aguda, la honestidad y el trabajo constante.' },
    dog: { name: 'Perro', keywords: 'Leal · justo · sincero', trait: 'La tradición asocia al Perro con la lealtad, la honestidad y un fuerte sentido de la justicia.' },
    pig: { name: 'Cerdo', keywords: 'Generoso · tranquilo · cálido', trait: 'La tradición asocia al Cerdo con la generosidad, la sinceridad y el disfrute de la vida.' },
  },
  elements: {
    wood: { name: 'Madera', theme: 'crecimiento, planes y brotes nuevos' },
    fire: { name: 'Fuego', theme: 'calidez, visibilidad y expresión' },
    earth: { name: 'Tierra', theme: 'estabilidad, cuidado y terreno firme' },
    metal: { name: 'Metal', theme: 'claridad, estructura y determinación' },
    water: { name: 'Agua', theme: 'reflexión, fluidez y escucha' },
  },
  relations: {
    same: { label: 'Tu propio animal', text: 'Comparte tu animal de nacimiento. La tradición considera el regreso de tu propio animal un momento para la calma y el cuidado.' },
    secret: { label: 'Amigos secretos', text: 'Vuestros animales forman una de las seis parejas tradicionales de aliados, asociada al apoyo discreto y la cooperación.' },
    trine: { label: 'Aliados naturales', text: 'Vuestros animales pertenecen al mismo grupo tradicional de tres, asociado con el entendimiento fácil.' },
    clash: { label: 'Animales opuestos', text: 'Vuestros animales están enfrentados, una combinación que la tradición relaciona con cambios y fricciones. Buen momento para avanzar con cuidado y flexibilidad.' },
    neutral: { label: 'Neutral', text: 'La tradición no ve un vínculo ni un choque especial entre estos animales: un fondo tranquilo y abierto.' },
  },
  yang: 'Yang',
  yin: 'Yin',
};

export const PERSONAL_MONTH_ES: Record<number, string> = {
  1: 'Un mes de comienzos: buen momento para empezar lo que llevas tiempo planeando.',
  2: 'Un mes de paciencia y colaboración: deja que las cosas avancen a su ritmo.',
  3: 'Un mes de expresión: comparte ideas, conecta y crea.',
  4: 'Un mes de estructura: organiza, planifica y haz el trabajo constante.',
  5: 'Un mes de cambio: prueba algo nuevo y mantente flexible.',
  6: 'Un mes de hogar y cuidado: dedica tiempo a las personas cercanas.',
  7: 'Un mes de reflexión: estudia, descansa y piensa las cosas con calma.',
  8: 'Un mes de ambición: el trabajo, el dinero y las decisiones pasan a primer plano.',
  9: 'Un mes de cierre: termina, ordena y suelta lo que ya está hecho.',
};

export const EASTERN_FR: EasternText = {
  animals: {
    rat: { name: 'Rat', keywords: 'Débrouillard · vif · adaptable', trait: 'La tradition associe le Rat à la vivacité d’esprit, à l’économie et à l’art de repérer tôt les occasions.' },
    ox: { name: 'Buffle', keywords: 'Constant · patient · fiable', trait: 'La tradition associe le Buffle à la patience, au travail et à la fiabilité.' },
    tiger: { name: 'Tigre', keywords: 'Audacieux · fougueux · protecteur', trait: 'La tradition associe le Tigre au courage, à l’indépendance et à un instinct protecteur.' },
    rabbit: { name: 'Lapin', keywords: 'Doux · diplomate · raffiné', trait: 'La tradition associe le Lapin à la diplomatie, à la gentillesse et au sens du beau.' },
    dragon: { name: 'Dragon', keywords: 'Ambitieux · éclatant · confiant', trait: 'La tradition associe le Dragon à la vitalité, à l’ambition et à la chance.' },
    snake: { name: 'Serpent', keywords: 'Sage · discret · intuitif', trait: 'La tradition associe le Serpent à la perspicacité, au calme et à la stratégie silencieuse.' },
    horse: { name: 'Cheval', keywords: 'Libre · énergique · chaleureux', trait: 'La tradition associe le Cheval à l’énergie, à l’indépendance et au goût du mouvement.' },
    goat: { name: 'Chèvre', keywords: 'Douce · créative · attentionnée', trait: 'La tradition associe la Chèvre à la créativité, à la bonté et au besoin d’un cadre paisible.' },
    monkey: { name: 'Singe', keywords: 'Malin · joueur · inventif', trait: 'La tradition associe le Singe à l’ingéniosité, à la curiosité et à l’humour.' },
    rooster: { name: 'Coq', keywords: 'Précis · franc · travailleur', trait: 'La tradition associe le Coq à l’observation, à l’honnêteté et au travail assidu.' },
    dog: { name: 'Chien', keywords: 'Loyal · juste · sincère', trait: 'La tradition associe le Chien à la loyauté, à l’honnêteté et à un sens aigu de la justice.' },
    pig: { name: 'Cochon', keywords: 'Généreux · paisible · chaleureux', trait: 'La tradition associe le Cochon à la générosité, à la sincérité et au plaisir de vivre.' },
  },
  elements: {
    wood: { name: 'Bois', theme: 'croissance, projets et jeunes pousses' },
    fire: { name: 'Feu', theme: 'chaleur, visibilité et expression' },
    earth: { name: 'Terre', theme: 'stabilité, soin et terrain solide' },
    metal: { name: 'Métal', theme: 'clarté, structure et détermination' },
    water: { name: 'Eau', theme: 'réflexion, fluidité et écoute' },
  },
  relations: {
    same: { label: 'Votre propre animal', text: 'Il partage votre animal de naissance. La tradition voit le retour de son propre animal comme un temps de stabilité et de prudence.' },
    secret: { label: 'Amis secrets', text: 'Vos animaux forment l’une des six paires traditionnelles d’alliés, associée au soutien discret et à la coopération.' },
    trine: { label: 'Alliés naturels', text: 'Vos animaux appartiennent au même groupe traditionnel de trois, associé à une compréhension facile.' },
    clash: { label: 'Animaux opposés', text: 'Vos animaux se font face, une combinaison que la tradition relie au changement et aux frictions. Un bon moment pour avancer avec prudence et souplesse.' },
    neutral: { label: 'Neutre', text: 'La tradition ne voit ni lien ni opposition particulière entre ces animaux : un fond égal et ouvert.' },
  },
  yang: 'Yang',
  yin: 'Yin',
};

export const PERSONAL_MONTH_FR: Record<number, string> = {
  1: 'Un mois de commencements : le bon moment pour lancer ce que vous préparez.',
  2: 'Un mois de patience et de partenariat : laissez les choses mûrir à leur rythme.',
  3: 'Un mois d’expression : partagez vos idées, créez des liens, créez tout court.',
  4: 'Un mois de structure : organisez, planifiez et faites le travail de fond.',
  5: 'Un mois de changement : essayez quelque chose de nouveau et restez souple.',
  6: 'Un mois pour le foyer et les proches : donnez du temps à ceux qui comptent.',
  7: 'Un mois de réflexion : étudiez, reposez-vous et prenez le temps de penser.',
  8: 'Un mois d’ambition : travail, argent et décisions passent au premier plan.',
  9: 'Un mois d’achèvement : terminez, rangez et laissez partir ce qui est fini.',
};

export const EASTERN_DE: EasternText = {
  animals: {
    rat: { name: 'Ratte', keywords: 'Findig · schnell · anpassungsfähig', trait: 'Die Tradition verbindet die Ratte mit wachem Verstand, Sparsamkeit und einem Blick für Chancen.' },
    ox: { name: 'Büffel', keywords: 'Beständig · geduldig · verlässlich', trait: 'Die Tradition verbindet den Büffel mit Geduld, Fleiß und Verlässlichkeit.' },
    tiger: { name: 'Tiger', keywords: 'Mutig · lebhaft · beschützend', trait: 'Die Tradition verbindet den Tiger mit Mut, Unabhängigkeit und einem beschützenden Wesen.' },
    rabbit: { name: 'Hase', keywords: 'Sanft · taktvoll · feinsinnig', trait: 'Die Tradition verbindet den Hasen mit Diplomatie, Freundlichkeit und einem Sinn für Schönheit.' },
    dragon: { name: 'Drache', keywords: 'Ehrgeizig · lebendig · selbstsicher', trait: 'Die Tradition verbindet den Drachen mit Lebenskraft, Ehrgeiz und Glück.' },
    snake: { name: 'Schlange', keywords: 'Weise · diskret · intuitiv', trait: 'Die Tradition verbindet die Schlange mit Einsicht, Gelassenheit und stiller Strategie.' },
    horse: { name: 'Pferd', keywords: 'Frei · energisch · herzlich', trait: 'Die Tradition verbindet das Pferd mit Energie, Unabhängigkeit und Freude an Bewegung.' },
    goat: { name: 'Ziege', keywords: 'Sanft · kreativ · fürsorglich', trait: 'Die Tradition verbindet die Ziege mit Kreativität, Güte und dem Wunsch nach ruhiger Umgebung.' },
    monkey: { name: 'Affe', keywords: 'Klug · verspielt · erfinderisch', trait: 'Die Tradition verbindet den Affen mit Einfallsreichtum, Neugier und Humor.' },
    rooster: { name: 'Hahn', keywords: 'Genau · offen · fleißig', trait: 'Die Tradition verbindet den Hahn mit scharfer Beobachtung, Ehrlichkeit und Fleiß.' },
    dog: { name: 'Hund', keywords: 'Treu · gerecht · aufrichtig', trait: 'Die Tradition verbindet den Hund mit Treue, Ehrlichkeit und einem starken Gerechtigkeitssinn.' },
    pig: { name: 'Schwein', keywords: 'Großzügig · gelassen · herzlich', trait: 'Die Tradition verbindet das Schwein mit Großzügigkeit, Aufrichtigkeit und Lebensfreude.' },
  },
  elements: {
    wood: { name: 'Holz', theme: 'Wachstum, Pläne und neue Triebe' },
    fire: { name: 'Feuer', theme: 'Wärme, Sichtbarkeit und Ausdruck' },
    earth: { name: 'Erde', theme: 'Stabilität, Fürsorge und festen Boden' },
    metal: { name: 'Metall', theme: 'Klarheit, Struktur und Entschlossenheit' },
    water: { name: 'Wasser', theme: 'Besinnung, Fluss und Zuhören' },
  },
  relations: {
    same: { label: 'Dein eigenes Tier', text: 'Es ist dein Geburtstier. Die Tradition sieht die Rückkehr des eigenen Tieres als Zeit für Beständigkeit und Umsicht.' },
    secret: { label: 'Heimliche Freunde', text: 'Eure Tiere bilden eines der sechs traditionellen Verbündetenpaare, verbunden mit stiller Unterstützung und Zusammenarbeit.' },
    trine: { label: 'Natürliche Verbündete', text: 'Eure Tiere gehören zur selben traditionellen Dreiergruppe, die mit leichtem Verständnis verbunden wird.' },
    clash: { label: 'Gegenüberliegende Tiere', text: 'Eure Tiere stehen einander gegenüber, eine Verbindung, die die Tradition mit Wandel und Reibung verknüpft. Ein guter Moment, umsichtig und flexibel zu bleiben.' },
    neutral: { label: 'Neutral', text: 'Die Tradition sieht weder eine besondere Verbindung noch einen Konflikt zwischen diesen Tieren: ein ruhiger, offener Hintergrund.' },
  },
  yang: 'Yang',
  yin: 'Yin',
};

export const PERSONAL_MONTH_DE: Record<number, string> = {
  1: 'Ein Monat der Anfänge: eine gute Zeit, um zu beginnen, was du geplant hast.',
  2: 'Ein Monat der Geduld und Partnerschaft: Lass die Dinge in ihrem Tempo wachsen.',
  3: 'Ein Monat des Ausdrucks: Teile Ideen, knüpfe Kontakte und erschaffe etwas.',
  4: 'Ein Monat der Struktur: Ordne, plane und erledige die beständige Arbeit.',
  5: 'Ein Monat des Wandels: Probiere Neues aus und bleib flexibel.',
  6: 'Ein Monat für Zuhause und Fürsorge: Nimm dir Zeit für die Menschen, die dir nahestehen.',
  7: 'Ein Monat der Besinnung: Lerne, ruh dich aus und denk die Dinge in Ruhe durch.',
  8: 'Ein Monat des Ehrgeizes: Arbeit, Geld und Entscheidungen rücken in den Mittelpunkt.',
  9: 'Ein Monat des Abschlusses: Bring zu Ende, räum auf und lass los, was erledigt ist.',
};
