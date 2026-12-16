// Generated from the app content: numerology number titles and keywords, core number names and
// Life Path compatibility bands in each language, with no dependencies, so the website can label
// shared numbers. numberNames.test.ts checks them.
import type { NumCompatKind } from '../engine/numCompatKind';

export type NumberLocale = "en" | "es" | "fr" | "de";
export type CoreNumberType = "lifePath" | "expression" | "soulUrge" | "personality" | "birthday";

export const NUMBER_MEANINGS: Record<NumberLocale, Record<number, { title: string; keywords: string }>> = {
  "en": {
    "1": {
      "title": "The Initiator",
      "keywords": "Independence · drive · originality"
    },
    "2": {
      "title": "The Diplomat",
      "keywords": "Cooperation · sensitivity · partnership"
    },
    "3": {
      "title": "The Communicator",
      "keywords": "Expression · creativity · joy"
    },
    "4": {
      "title": "The Builder",
      "keywords": "Stability · discipline · reliability"
    },
    "5": {
      "title": "The Explorer",
      "keywords": "Freedom · change · curiosity"
    },
    "6": {
      "title": "The Nurturer",
      "keywords": "Responsibility · care · home"
    },
    "7": {
      "title": "The Seeker",
      "keywords": "Analysis · introspection · wisdom"
    },
    "8": {
      "title": "The Executive",
      "keywords": "Ambition · authority · results"
    },
    "9": {
      "title": "The Humanitarian",
      "keywords": "Compassion · completion · idealism"
    },
    "11": {
      "title": "The Intuitive · Master",
      "keywords": "Insight · inspiration · sensitivity"
    },
    "22": {
      "title": "The Master Builder",
      "keywords": "Vision · execution · legacy"
    },
    "33": {
      "title": "The Master Teacher",
      "keywords": "Compassion · service · guidance"
    }
  },
  "es": {
    "1": {
      "title": "El Iniciador",
      "keywords": "Independencia · empuje · originalidad"
    },
    "2": {
      "title": "El Diplomático",
      "keywords": "Cooperación · sensibilidad · colaboración"
    },
    "3": {
      "title": "El Comunicador",
      "keywords": "Expresión · creatividad · alegría"
    },
    "4": {
      "title": "El Constructor",
      "keywords": "Estabilidad · disciplina · fiabilidad"
    },
    "5": {
      "title": "El Explorador",
      "keywords": "Libertad · cambio · curiosidad"
    },
    "6": {
      "title": "El Protector",
      "keywords": "Responsabilidad · cuidado · hogar"
    },
    "7": {
      "title": "El Buscador",
      "keywords": "Análisis · introspección · sabiduría"
    },
    "8": {
      "title": "El Ejecutivo",
      "keywords": "Ambición · autoridad · resultados"
    },
    "9": {
      "title": "El Humanitario",
      "keywords": "Compasión · culminación · idealismo"
    },
    "11": {
      "title": "El Intuitivo · Maestro",
      "keywords": "Perspicacia · inspiración · sensibilidad"
    },
    "22": {
      "title": "El Maestro Constructor",
      "keywords": "Visión · ejecución · legado"
    },
    "33": {
      "title": "El Maestro Guía",
      "keywords": "Compasión · servicio · orientación"
    }
  },
  "fr": {
    "1": {
      "title": "L'Initiateur",
      "keywords": "Indépendance · élan · originalité"
    },
    "2": {
      "title": "Le Diplomate",
      "keywords": "Coopération · sensibilité · partenariat"
    },
    "3": {
      "title": "Le Communicant",
      "keywords": "Expression · créativité · joie"
    },
    "4": {
      "title": "Le Bâtisseur",
      "keywords": "Stabilité · discipline · fiabilité"
    },
    "5": {
      "title": "L'Explorateur",
      "keywords": "Liberté · changement · curiosité"
    },
    "6": {
      "title": "Le Protecteur",
      "keywords": "Responsabilité · soin · foyer"
    },
    "7": {
      "title": "Le Chercheur",
      "keywords": "Analyse · introspection · sagesse"
    },
    "8": {
      "title": "Le Dirigeant",
      "keywords": "Ambition · autorité · résultats"
    },
    "9": {
      "title": "L'Humaniste",
      "keywords": "Compassion · accomplissement · idéalisme"
    },
    "11": {
      "title": "L'Intuitif · Maître",
      "keywords": "Clairvoyance · inspiration · sensibilité"
    },
    "22": {
      "title": "Le Maître Bâtisseur",
      "keywords": "Vision · réalisation · héritage"
    },
    "33": {
      "title": "Le Maître Enseignant",
      "keywords": "Compassion · service · transmission"
    }
  },
  "de": {
    "1": {
      "title": "Der Initiator",
      "keywords": "Unabhängigkeit · Antrieb · Originalität"
    },
    "2": {
      "title": "Der Diplomat",
      "keywords": "Zusammenarbeit · Feingefühl · Partnerschaft"
    },
    "3": {
      "title": "Der Kommunikator",
      "keywords": "Ausdruck · Kreativität · Freude"
    },
    "4": {
      "title": "Der Baumeister",
      "keywords": "Stabilität · Disziplin · Verlässlichkeit"
    },
    "5": {
      "title": "Der Entdecker",
      "keywords": "Freiheit · Wandel · Neugier"
    },
    "6": {
      "title": "Der Fürsorger",
      "keywords": "Verantwortung · Fürsorge · Zuhause"
    },
    "7": {
      "title": "Der Suchende",
      "keywords": "Analyse · Innenschau · Weisheit"
    },
    "8": {
      "title": "Der Macher",
      "keywords": "Ehrgeiz · Autorität · Ergebnisse"
    },
    "9": {
      "title": "Der Menschenfreund",
      "keywords": "Mitgefühl · Vollendung · Idealismus"
    },
    "11": {
      "title": "Der Intuitive · Meisterzahl",
      "keywords": "Einsicht · Inspiration · Feingefühl"
    },
    "22": {
      "title": "Der Meisterbaumeister",
      "keywords": "Vision · Umsetzung · Vermächtnis"
    },
    "33": {
      "title": "Der Meisterlehrer",
      "keywords": "Mitgefühl · Dienst · Begleitung"
    }
  }
};

export const CORE_NUMBER_NAMES: Record<NumberLocale, Record<CoreNumberType, string>> = {
  "en": {
    "lifePath": "Life Path",
    "expression": "Expression",
    "soulUrge": "Soul Urge",
    "personality": "Personality",
    "birthday": "Birthday"
  },
  "es": {
    "lifePath": "Camino de Vida",
    "expression": "Expresión",
    "soulUrge": "Impulso del Alma",
    "personality": "Personalidad",
    "birthday": "Día de Nacimiento"
  },
  "fr": {
    "lifePath": "Chemin de vie",
    "expression": "Expression",
    "soulUrge": "Nombre intime",
    "personality": "Personnalité",
    "birthday": "Jour de naissance"
  },
  "de": {
    "lifePath": "Lebensweg",
    "expression": "Ausdruckszahl",
    "soulUrge": "Seelenzahl",
    "personality": "Persönlichkeitszahl",
    "birthday": "Geburtstagszahl"
  }
};

export const NUM_COMPAT_BANDS: Record<NumberLocale, Record<NumCompatKind, string>> = {
  "en": {
    "mirror": "Mirror match",
    "natural": "Natural match",
    "complementary": "Complementary",
    "growth": "Growth match"
  },
  "es": {
    "mirror": "Pareja espejo",
    "natural": "Afinidad natural",
    "complementary": "Complementarios",
    "growth": "Pareja de crecimiento"
  },
  "fr": {
    "mirror": "Effet miroir",
    "natural": "Accord naturel",
    "complementary": "Complémentaires",
    "growth": "Duo pour grandir"
  },
  "de": {
    "mirror": "Spiegelbild",
    "natural": "Natürliche Verbindung",
    "complementary": "Ergänzend",
    "growth": "Verbindung zum Wachsen"
  }
};
