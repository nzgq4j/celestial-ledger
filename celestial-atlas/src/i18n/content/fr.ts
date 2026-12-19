// French reader-facing content. Keys match the English pack; only values are translated.
import type { Content } from '../../engine/content';
import { SYNTHESIS_FR } from '../synthesis/fr';
import { EASTERN_FR, PERSONAL_MONTH_FR } from '../easternContent';

export const FR: Content = {
  "locale": "fr-FR",
  "lowercaseInline": true,
  "signs": [
    {
      "name": "Bélier",
      "dates": "21 mars – 19 avr.",
      "ruler": "Mars",
      "keywords": "Audacieux, direct, combatif",
      "style": "énergie directe, rapide, toujours prête à se lancer la première",
      "core": "Vous avancez par l'action et réglez les détails en chemin. Votre grand atout, c'est l'élan ; votre leçon, c'est d'aller jusqu'au bout.",
      "love": "Vous voulez de la franchise et un peu de jeu de séduction. L'ennui met fin à une histoire plus vite qu'un conflit.",
      "work": "Vous vous épanouissez quand il faut lancer quelque chose : lancements, redressements, tout ce qui offre une victoire claire.",
      "shadow": "L'impatience. Comptez jusqu'à dix avant d'envoyer votre réponse."
    },
    {
      "name": "Taureau",
      "dates": "20 avr. – 20 mai",
      "ruler": "Vénus",
      "keywords": "Stable, sensuel, loyal",
      "style": "énergie stable, sensuelle et guidée par vos valeurs",
      "core": "Vous construisez lentement et vous gardez ce que vous bâtissez. On vous fait confiance parce que vous ne changez pas de version.",
      "love": "La loyauté et la présence physique comptent plus que les grands gestes. Soyez là, avec constance.",
      "work": "Excellent avec l'argent, l'artisanat et tout ce qui récompense la patience.",
      "shadow": "L'entêtement : tenir une position bien après qu'elle a cessé de vous servir."
    },
    {
      "name": "Gémeaux",
      "dates": "21 mai – 20 juin",
      "ruler": "Mercure",
      "keywords": "Curieux, vif, sociable",
      "style": "énergie curieuse, vive et bavarde",
      "core": "Vous comprenez le monde en parlant, en lisant et en reliant les idées entre elles. La variété vous garde en éveil.",
      "love": "Il vous faut un partenaire avec qui parler pendant des heures. L'entente intellectuelle passe en premier.",
      "work": "À l'aise dans la communication, la vente, l'écriture, l'enseignement : tout ce qui fait circuler les idées.",
      "shadow": "La dispersion. Terminez une chose avant d'en commencer trois autres."
    },
    {
      "name": "Cancer",
      "dates": "21 juin – 22 juil.",
      "ruler": "Lune",
      "keywords": "Protecteur, intuitif, attentionné",
      "style": "énergie protectrice, intuitive et tournée vers le foyer",
      "core": "Vous percevez instantanément l'ambiance émotionnelle d'une pièce. Le besoin de sécurité et d'appartenance guide la plupart de vos choix.",
      "love": "Profondément loyal dès que vous vous sentez en sécurité. Vous montrez votre amour en prenant soin des autres.",
      "work": "Naturellement doué pour le soin, l'accueil, l'immobilier et la création d'équipes soudées comme une famille.",
      "shadow": "Vous replier au lieu de dire ce qui vous a blessé."
    },
    {
      "name": "Lion",
      "dates": "23 juil. – 22 août",
      "ruler": "Soleil",
      "keywords": "Chaleureux, expressif, généreux",
      "style": "énergie chaleureuse, expressive et généreuse",
      "core": "Vous apportez de l'énergie partout où vous entrez, et cela se remarque. Vous donnez le meilleur de vous-même quand votre travail est vu et apprécié.",
      "love": "Généreux et affectueux ; vous avez besoin de vous sentir choisi, pas simplement toléré.",
      "work": "Leadership, scène, direction artistique : partout où l'assurance est une monnaie.",
      "shadow": "Prendre une critique comme une attaque personnelle."
    },
    {
      "name": "Vierge",
      "dates": "23 août – 22 sept.",
      "ruler": "Mercure",
      "keywords": "Précis, pratique, serviable",
      "style": "énergie précise, pratique et soucieuse de bien faire",
      "core": "Vous repérez ce qui ne va pas et vous le réparez discrètement. Être utile, c'est votre façon de montrer que vous tenez aux gens.",
      "love": "Vous montrez votre amour par des services rendus ; il vous faut un partenaire qui remarque les petites choses.",
      "work": "Excellent en analyse, en relecture, dans la santé et l'organisation : partout où le détail compte.",
      "shadow": "Un perfectionnisme qui tourne à l'autocritique."
    },
    {
      "name": "Balance",
      "dates": "23 sept. – 22 oct.",
      "ruler": "Vénus",
      "keywords": "Diplomate, juste, esthète",
      "style": "énergie diplomate, esthétique et tournée vers l'autre",
      "core": "Vous voyez chaque point de vue et cherchez l'issue la plus juste. La beauté et l'équilibre ne sont pas un luxe pour vous : ce sont des besoins.",
      "love": "Le couple est central. Vous vous épanouissez avec quelqu'un qui fait sa part du chemin.",
      "work": "À l'aise dans la négociation, le design, le droit, les métiers humains : partout où le discernement et le tact comptent.",
      "shadow": "Éviter le conflit jusqu'à ce que la rancœur s'accumule."
    },
    {
      "name": "Scorpion",
      "dates": "23 oct. – 21 nov.",
      "ruler": "Pluton et Mars",
      "keywords": "Intense, perspicace, loyal",
      "style": "énergie intense, perspicace, du tout ou rien",
      "core": "Vous allez au fond des choses ou pas du tout. Vous lisez facilement les intentions et vous oubliez peu.",
      "love": "La confiance se gagne lentement, puis se donne entièrement. Un engagement à moitié ne vous convient pas.",
      "work": "Recherche, finance, psychologie, gestion de crise : tout ce qui demande de voir sous la surface.",
      "shadow": "Mettre les gens à l'épreuve au lieu de leur demander directement."
    },
    {
      "name": "Sagittaire",
      "dates": "22 nov. – 21 déc.",
      "ruler": "Jupiter",
      "keywords": "Aventureux, franc, optimiste",
      "style": "énergie aventureuse, franche, qui voit grand",
      "core": "Vous avez besoin d'espace pour explorer : des lieux, des idées, des convictions. L'optimisme est votre moteur.",
      "love": "Vous voulez un partenaire qui soit aussi un compagnon de voyage, au sens propre ou non. La liberté et l'honnêteté comptent avant tout.",
      "work": "Enseignement, voyage, édition, stratégie : un travail qui ouvre sur un horizon.",
      "shadow": "Trop promettre, puis chercher une porte de sortie."
    },
    {
      "name": "Capricorne",
      "dates": "22 déc. – 19 janv.",
      "ruler": "Saturne",
      "keywords": "Discipliné, stratégique, déterminé",
      "style": "énergie disciplinée, stratégique, pensée pour le long terme",
      "core": "Vous jouez sur le long terme et vous l'emportez souvent. Les responsabilités vous semblent naturelles, parfois trop.",
      "love": "Stable, engagé et discrètement romantique. Vous montrez votre amour en construisant un avenir.",
      "work": "Management, finance, architecture, entrepreneuriat : tout ce qui a une structure et des échelons à gravir.",
      "shadow": "Travailler pour ne pas ressentir ses émotions, au lieu de les vivre."
    },
    {
      "name": "Verseau",
      "dates": "20 janv. – 18 févr.",
      "ruler": "Uranus et Saturne",
      "keywords": "Indépendant, inventif, attaché à ses principes",
      "style": "énergie indépendante, inventive et tournée vers l'avenir",
      "core": "Vous pensez autrement et vous l'assumez. Les causes et les communautés comptent davantage pour vous que les conventions.",
      "love": "Il vous faut de l'amitié au cœur de la relation et de l'espace pour rester vous-même.",
      "work": "Technologie, sciences, engagement militant, conception de systèmes : un travail qui change la façon de faire.",
      "shadow": "Prendre de la distance dès que les émotions s'en mêlent."
    },
    {
      "name": "Poissons",
      "dates": "19 févr. – 20 mars",
      "ruler": "Neptune et Jupiter",
      "keywords": "Imaginatif, empathique, fluide",
      "style": "énergie imaginative, empathique et fluide",
      "core": "Vous absorbez ce qui vous entoure : les humeurs, la musique, les histoires des autres. La créativité et la compassion vous viennent facilement.",
      "love": "Romantique et dévoué ; votre travail consiste à choisir des partenaires qui donnent autant que vous.",
      "work": "Art, musique, soin, milieu associatif : tout ce qui relie les gens à ce qui a du sens.",
      "shadow": "Fuir au lieu de poser une limite."
    }
  ],
  "elements": {
    "Fire": "Feu",
    "Earth": "Terre",
    "Air": "Air",
    "Water": "Eau"
  },
  "modalities": {
    "Cardinal": "Cardinal",
    "Fixed": "Fixe",
    "Mutable": "Mutable"
  },
  "bodies": {
    "sun": {
      "name": "Soleil",
      "governs": "Identité profonde : qui vous êtes au fond de vous et ce qui vous donne de l'énergie",
      "practical": "Appuyez-vous dessus pour choisir votre travail et vos objectifs."
    },
    "moon": {
      "name": "Lune",
      "governs": "Besoins émotionnels : ce qui vous rassure et votre façon de réagir sous la pression",
      "practical": "Respectez-la quand vous êtes fatigué ou contrarié."
    },
    "rising": {
      "name": "Ascendant",
      "governs": "Première impression : l'image que vous renvoyez et votre façon d'aborder les situations nouvelles",
      "practical": "C'est l'énergie que les gens rencontrent en premier."
    },
    "mercury": {
      "name": "Mercure",
      "governs": "Pensée et communication : votre façon de réfléchir, d'apprendre et de parler",
      "practical": "Servez-vous-en pour choisir votre façon d'étudier, d'écrire et de négocier."
    },
    "venus": {
      "name": "Vénus",
      "governs": "Amour et valeurs : ce que vous trouvez beau et votre façon de montrer votre affection",
      "practical": "Servez-vous-en pour comprendre ce dont vous avez besoin chez un partenaire."
    },
    "mars": {
      "name": "Mars",
      "governs": "Énergie et conflit : votre façon d'agir, de rivaliser et de vous mettre en colère",
      "practical": "Travaillez avec cette énergie, pas contre elle."
    },
    "jupiter": {
      "name": "Jupiter",
      "governs": "Expansion et chance : là où circulent les occasions et la générosité",
      "practical": "Dans ce domaine, dites oui."
    },
    "saturn": {
      "name": "Saturne",
      "governs": "Discipline et leçons : là où vous affrontez la pression et gagnez en maîtrise",
      "practical": "Ici, un effort lent et régulier est ce qui rapporte le plus."
    },
    "uranus": {
      "name": "Uranus",
      "governs": "Changement et indépendance : là où vous cassez les schémas et voulez de la liberté",
      "practical": "Expérimentez ici ; les règles habituelles vous conviennent le moins."
    },
    "neptune": {
      "name": "Neptune",
      "governs": "Imagination et idéaux : là où vous rêvez, brouillez les frontières et cherchez du sens",
      "practical": "Laissez la créativité vous guider ici, et vérifiez les faits."
    },
    "pluto": {
      "name": "Pluton",
      "governs": "Profondeur et transformation : là où vous allez jusqu'au fond pour reconstruire",
      "practical": "Ici, le changement est lent et durable. Relâchez votre emprise."
    }
  },
  "midheaven": "Milieu du Ciel",
  "retro": {
    "mercury": "Vérifiez deux fois messages, projets de voyage et contrats. Un bon moment pour revenir sur d'anciens travaux.",
    "venus": "Faites le point sur vos relations et vos dépenses. Attendez avant tout grand changement d'apparence ou de décor.",
    "mars": "L'énergie se tourne vers l'intérieur. Revoyez votre stratégie au lieu de forcer de nouveaux combats.",
    "jupiter": "La croissance devient intérieure : réexaminez vos convictions et vos projets à long terme.",
    "saturn": "Revoyez vos engagements et vos structures. Consolidez vos fondations sans bruit.",
    "uranus": "Le changement opère d'abord à l'intérieur. Remarquez où vous avez besoin de plus d'espace.",
    "neptune": "Les illusions se dissipent. Une bonne période pour vérifier ce qui est réel.",
    "pluto": "D'anciens schémas reviennent pour être examinés. Laissez partir ce qui ne vous correspond plus."
  },
  "phases": [
    [
      "Nouvelle Lune",
      "Fixez vos intentions. Un départ en douceur : planifiez plutôt que de forcer."
    ],
    [
      "Premier croissant",
      "Faites les premiers petits pas vers ce que vous avez mis en route."
    ],
    [
      "Premier quartier",
      "Moment de décision. Franchissez le premier obstacle."
    ],
    [
      "Gibbeuse croissante",
      "Affinez et ajustez. Vous y êtes presque."
    ],
    [
      "Pleine Lune",
      "Émotions et visibilité à leur comble. Les choses se révèlent : célébrez ou lâchez prise."
    ],
    [
      "Gibbeuse décroissante",
      "Partagez ce que vous avez appris. Place à la gratitude et à la générosité."
    ],
    [
      "Dernier quartier",
      "Laissez partir ce qui n'a pas fonctionné. Faites de la place."
    ],
    [
      "Dernier croissant",
      "Reposez-vous et rechargez vos batteries avant le prochain cycle."
    ]
  ],
  "aspects": {
    "Conjunction": {
      "name": "Conjonction",
      "text": "se mêlent et s'amplifient : cette énergie est concentrée en vous."
    },
    "Sextile": {
      "name": "Sextile",
      "text": "coopèrent facilement : une occasion, mais à vous de la saisir."
    },
    "Square": {
      "name": "Carré",
      "text": "créent une friction qui vous pousse à grandir. Ici, la tension devient moteur."
    },
    "Trine": {
      "name": "Trigone",
      "text": "circulent naturellement : un talent inné que vous tenez peut-être pour acquis."
    },
    "Opposition": {
      "name": "Opposition",
      "text": "tirent dans des directions opposées. Votre travail consiste à équilibrer les deux, pas à choisir."
    }
  },
  "num": {
    "1": {
      "title": "L'Initiateur",
      "keywords": "Indépendance · élan · originalité",
      "core": "Vous êtes fait pour lancer des choses et les faire à votre manière. Votre confiance grandit chaque fois que vous agissez sans attendre la permission.",
      "love": "Il vous faut un partenaire qui respecte votre indépendance et ne vous dispute pas le volant.",
      "work": "Fondateur, responsable, indépendant : des rôles où c'est vous qui fixez la direction.",
      "challenge": "Demander de l'aide sans y voir une faiblesse."
    },
    "2": {
      "title": "Le Diplomate",
      "keywords": "Coopération · sensibilité · partenariat",
      "core": "C'est vous qui faites fonctionner les partenariats. Vous remarquez ce dont les autres ont besoin et vous rapprochez les gens en toute discrétion.",
      "love": "Profondément dévoué ; vous vous épanouissez avec un soutien rassurant et constant, et un vrai travail d'équipe.",
      "work": "Médiateur, conseiller, associé, éditeur : des rôles qui font tourner l'ensemble.",
      "challenge": "Dire ce que vous voulez avant d'avoir vérifié ce que veulent tous les autres."
    },
    "3": {
      "title": "Le Communicant",
      "keywords": "Expression · créativité · joie",
      "core": "Vous êtes là pour vous exprimer : par les mots, l'art, l'humour ou le style. Votre énergie porte les autres.",
      "love": "Il vous faut de la légèreté, de la conversation et un partenaire qui aime vous voir briller.",
      "work": "Écriture, design, scène, marketing : tout ce qui est créatif et social.",
      "challenge": "Mener vos projets à terme une fois l'enthousiasme du début retombé."
    },
    "4": {
      "title": "Le Bâtisseur",
      "keywords": "Stabilité · discipline · fiabilité",
      "core": "Vous construisez des choses qui durent. Systèmes, routines et travail acharné sont vos outils pour concrétiser vos projets.",
      "love": "Loyal et fiable ; vous montrez votre amour en créant de la sécurité.",
      "work": "Ingénierie, organisation, finance, métiers manuels : un travail qui récompense la rigueur.",
      "challenge": "Accepter que les plans changent sans avoir l'impression que tout s'écroule."
    },
    "5": {
      "title": "L'Explorateur",
      "keywords": "Liberté · changement · curiosité",
      "core": "Vous apprenez en faisant et vous avez besoin de variété pour vous sentir vivant. Le changement ne vous fait pas peur ; l'immobilité, si.",
      "love": "Il vous faut un partenaire partant pour l'aventure, qui ne confond pas votre besoin d'espace avec de la distance.",
      "work": "Voyage, vente, médias, entrepreneuriat : tout ce qui va vite et varie.",
      "challenge": "Vous engager dans la partie ennuyeuse d'un projet ou d'une relation, celle du milieu."
    },
    "6": {
      "title": "Le Protecteur",
      "keywords": "Responsabilité · soin · foyer",
      "core": "Vous prenez soin des gens et des lieux. Les autres viennent naturellement vers vous pour trouver du soutien et des conseils.",
      "love": "Dévoué et tourné vers la famille ; vous avez besoin que l'on reconnaisse ce que vous donnez.",
      "work": "Enseignement, santé, design, accueil : un travail qui améliore la vie des gens.",
      "challenge": "Trop donner, puis en éprouver de la rancœur."
    },
    "7": {
      "title": "Le Chercheur",
      "keywords": "Analyse · introspection · sagesse",
      "core": "Vous avez besoin de comprendre comment les choses fonctionnent vraiment. La solitude et l'étude vous ressourcent.",
      "love": "Vous vous ouvrez lentement ; un partenaire qui respecte votre monde intérieur gagne votre confiance.",
      "work": "Recherche, sciences, technologie, écriture : un travail qui récompense la profondeur.",
      "challenge": "Faire confiance aux gens avant d'avoir toutes les données."
    },
    "8": {
      "title": "Le Dirigeant",
      "keywords": "Ambition · autorité · résultats",
      "core": "Vous êtes taillé pour la réussite et le succès matériel. Vous comprenez l'argent, les leviers et l'autorité.",
      "love": "Vous voulez un partenaire solide qui respecte votre ambition, et il faut parfois vous rappeler de prendre du temps pour l'autre.",
      "work": "Affaires, finance, droit, direction : des rôles à grande échelle et à fort enjeu.",
      "challenge": "Équilibrer l'ambition avec le repos et les relations."
    },
    "9": {
      "title": "L'Humaniste",
      "keywords": "Compassion · accomplissement · idéalisme",
      "core": "Vous voyez la situation dans son ensemble et vous tenez à laisser les choses en meilleur état. Vous avez souvent vécu plusieurs vies en une.",
      "love": "Généreux et romantique ; il vous faut un partenaire qui partage vos valeurs.",
      "work": "Associatif, arts, soin, enseignement, action internationale : tout ce qui a un sens.",
      "challenge": "Laisser partir ce qui est terminé sans vous y attarder."
    },
    "11": {
      "title": "L'Intuitif · Maître",
      "keywords": "Clairvoyance · inspiration · sensibilité",
      "core": "Un nombre maître : une intuition aiguisée et la capacité d'inspirer. Vous savez souvent les choses avant de pouvoir les expliquer.",
      "love": "Très sensible ; il vous faut de la profondeur émotionnelle et de la douceur.",
      "work": "Accompagnement, art, enseignement, travail visionnaire.",
      "challenge": "Canaliser votre nervosité et vos doutes."
    },
    "22": {
      "title": "Le Maître Bâtisseur",
      "keywords": "Vision · réalisation · héritage",
      "core": "Un nombre maître : une grande vision alliée au sens pratique pour la concrétiser. Vous pouvez bâtir des choses qui vous survivront.",
      "love": "Il vous faut un partenaire qui soutient l'ampleur de ce que vous construisez.",
      "work": "Grands projets, institutions, architecture, systèmes.",
      "challenge": "La pression : l'écart entre votre potentiel et votre quotidien peut sembler lourd."
    },
    "33": {
      "title": "Le Maître Enseignant",
      "keywords": "Compassion · service · transmission",
      "core": "Un nombre maître : rare et tourné vers le service. Vous élevez les autres par le soin, l'enseignement et l'exemple.",
      "love": "Inconditionnel et dévoué ; vous avez besoin, vous aussi, de recevoir du soin.",
      "work": "Enseignement, soin, mentorat, animation de communautés.",
      "challenge": "Porter le poids de tout le monde."
    }
  },
  "numTypes": {
    "lifePath": {
      "label": "Chemin de vie",
      "frame": "Votre direction profonde : les leçons et les forces auxquelles vous revenez sans cesse. Calculé à partir de votre date de naissance complète."
    },
    "expression": {
      "label": "Expression",
      "frame": "Vos talents naturels et l'image que vous renvoyez. Calculé à partir de chaque lettre de votre nom de naissance complet."
    },
    "soulUrge": {
      "label": "Nombre intime",
      "frame": "Ce que vous désirez le plus, au fond de vous. Calculé à partir des voyelles de votre nom."
    },
    "personality": {
      "label": "Personnalité",
      "frame": "La première impression que vous donnez. Calculé à partir des consonnes de votre nom."
    },
    "birthday": {
      "label": "Jour de naissance",
      "frame": "Un don précis qui vous vient facilement. Calculé à partir du jour de votre naissance."
    }
  },
  "personalYear": {
    "1": "Une année de commencement. Lancez, postulez, démarrez : ce que vous entamez maintenant donne le ton des neuf années suivantes.",
    "2": "Une année de patience. Les relations et les partenariats se développent ; les résultats arrivent plus lentement. Coopérez.",
    "3": "Une année sociale et créative. Acceptez les invitations et montrez votre travail.",
    "4": "Une année de construction. Travail soutenu, budgets, habitudes de santé. Les fondations posées maintenant pourront porter leurs fruits plus tard.",
    "5": "Une année de changement. Voyages, déménagements, nouvelles rencontres. Restez souple et ouvert à l'imprévu.",
    "6": "Une année du foyer et des responsabilités. La famille, les engagements et le soin des autres passent au premier plan.",
    "7": "Une année de réflexion. Étudiez, reposez-vous, prenez du recul. Ne forcez pas les grands changements extérieurs.",
    "8": "Une année de pouvoir. La carrière et l'argent bougent. Demandez ce que vous valez.",
    "9": "Une année d'achèvement. Terminez, lâchez prise, faites le tri. Faites de la place pour le nouveau départ de l'an prochain."
  },
  "personalDay": {
    "1": "Lancez quelque chose. Envoyez l'e-mail, passez l'appel, faites le premier pas.",
    "2": "Écoutez plus que vous ne parlez. Les petites attentions vont loin.",
    "3": "Voyez du monde, créez, partagez. Une bonne journée pour une tâche créative.",
    "4": "Organisez-vous. Paperasse, budget et tâches ménagères sont plutôt satisfaisants aujourd'hui.",
    "5": "Attendez-vous à l'inattendu. Changez un peu votre routine.",
    "6": "Concentrez-vous sur votre foyer et sur les personnes qui comptent pour vous.",
    "7": "Ralentissez. Lisez, réfléchissez, faites une promenade en solitaire.",
    "8": "Occupez-vous d'argent et d'affaires. Formulez votre demande avec assurance.",
    "9": "Bouclez ce qui est en cours. Désencombrez et laissez partir une chose."
  },
  "horoscope": {
    "open": {
      "Fire": [
        "Votre énergie est au plus haut : concentrez-la sur un objectif clair.",
        "La confiance vous porte ; méfiez-vous simplement de l'envie de vous précipiter.",
        "Un geste audacieux peut payer si vous avez fait vos devoirs.",
        "Vous êtes à votre meilleur quand vous prenez les devants."
      ],
      "Earth": [
        "En ce moment, des progrès réguliers valent mieux que les coups d'éclat.",
        "Des choix pratiques vous préparent à de vrais gains.",
        "Votre patience est un atout pendant que les autres se précipitent.",
        "Concentrez-vous sur le concret : l'argent, la santé, la routine."
      ],
      "Air": [
        "Les conversations ouvrent des portes : allez vers les autres.",
        "Vos idées sont vives ; notez-les avant qu'elles ne s'envolent.",
        "Les contacts et l'apprentissage sont favorisés.",
        "Un regard neuf résout un vieux problème."
      ],
      "Water": [
        "Fiez-vous à votre lecture des gens ; votre instinct est juste.",
        "L'honnêteté émotionnelle renforce vos liens les plus proches.",
        "Faites de la place au repos : vous absorbez beaucoup.",
        "Le travail créatif coule de source quand vous cessez de trop réfléchir."
      ]
    },
    "love": [
      "Si quelque chose est resté non dit, dites-le simplement : la clarté vaut mieux que les suppositions.",
      "Prévoyez un moment simple avec une personne qui compte pour vous. Votre présence compte plus que le programme.",
      "Célibataire ? On vous remarque plus que vous ne le pensez. Allez là où sont les gens.",
      "N'interprétez pas trop une réponse lente. Si c'est important, posez la question directement.",
      "Un ancien lien pourrait refaire surface. Décidez de ce que vous voulez vraiment avant de répondre.",
      "Les petits gestes font mouche : un message, un café, un détail dont vous vous souvenez.",
      "Les tensions à la maison s'apaisent si vous faites preuve de curiosité plutôt que de vouloir avoir raison.",
      "Accordez à quelqu'un le bénéfice du doute ; la plupart des frictions viennent de malentendus.",
      "Prenez du temps pour vos propres besoins avant d'être là pour ceux de tout le monde.",
      "Être honnête sur vos attentes vous épargne des semaines de confusion.",
      "Observez ce que vous ressentez après un moment avec quelqu'un ; cela en dit plus que n'importe quelle analyse.",
      "L'affection grandit avec l'attention. Posez une question et écoutez vraiment la réponse.",
    ],
    "work": [
      "Choisissez la tâche qui fait vraiment avancer les choses et faites-la en premier.",
      "Une discussion avec un responsable ou un client se passe mieux si vous apportez des chiffres.",
      "Mettez à jour votre CV ou votre portfolio : quelqu'un cherche peut-être.",
      "Déléguez ce qui vous épuise ; votre temps sera mieux employé ailleurs.",
      "Vérifiez les détails avant d'appuyer sur « Envoyer ».",
      "Une idée que vous gardez sous le coude est prête. Présentez-la.",
      "Refusez une réunion et protégez un créneau de concentration.",
      "Demandez un second avis à un collègue : la collaboration vaut mieux que l'effort solitaire.",
      "Revoyez votre budget ou vos factures ; les petites fuites s'additionnent.",
      "Terminez quelque chose que vous avez commencé. L'élan naît de l'achèvement.",
      "Notez ce que vous avez terminé cette semaine ; l'étape suivante n'en sera que plus claire.",
      "Une petite amélioration d'une tâche routinière vous fera gagner du temps pendant des mois.",
    ],
    "well": [
      "Sortez vingt minutes ; cela remet votre humeur à zéro.",
      "En ce moment, le sommeil est votre investissement le plus rentable.",
      "Bougez d'une façon qui vous plaît vraiment.",
      "Moins d'écrans ce soir : votre esprit a besoin de calme.",
      "Buvez plus d'eau et mangez un vrai repas à midi.",
      "Prenez le rendez-vous que vous repoussez depuis un moment.",
      "Écrivez cinq minutes dans un carnet : qu'est-ce qui vous pèse vraiment ?",
      "Renoncez à une obligation. Le repos n'est pas facultatif.",
      "Étirez-vous entre deux tâches ; la tension s'accumule sans bruit.",
      "Appelez un ami qui vous fait rire.",
      "Prenez un repas lentement, sans téléphone, et remarquez la différence.",
      "Pendant une minute, expirez plus longtemps que vous n'inspirez ; le corps se calme rapidement.",
    ],
    "keynotes": [
      "Propice aux discussions d'argent",
      "Énergie sociale à son comble",
      "Repos et remise à zéro",
      "Journée favorable pour commencer quelque chose",
      "Rattrapez votre retard",
      "Romance favorisée",
      "Demandez des retours",
      "Projets et voyages se déroulent en douceur"
    ],
    "days": [
      "lundi",
      "mardi",
      "mercredi",
      "jeudi",
      "vendredi",
      "samedi",
      "dimanche"
    ],
    "moonRel": {
      "same": "La Lune en {moon} partage votre élément : votre instinct et vos émotions sont alignés. Fiez-vous à votre première impression aujourd'hui.",
      "support": "La Lune en {moon} soutient votre signe. Les autres sont réceptifs ; c'est une bonne journée pour demander quelque chose.",
      "tense": "La Lune en {moon} frotte contre votre élément. Attendez-vous à de petites frictions : évitez les grandes décisions sous le coup de l'agacement."
    },
    "focus": ["Aujourd'hui, mieux vaut terminer que commencer. Votre tempérament ({keywords}) est le plus utile quand il boucle un dossier en suspens.", "Choisissez une priorité et laissez le reste attendre. Le signe {sign} donne le meilleur de lui-même avec un objectif clair.", "Remarquez où vous vous retenez par habitude. Un petit pas sincère en avant suffit pour aujourd'hui.", "Le thème du jour est l'écoute. Laissez l'autre finir avant de répondre : vous entendrez peut-être ce qu'il veut vraiment dire.", "L'ordre autour de vous aide l'ordre intérieur. Dégagez un bureau, une boîte de réception ou une liste avant midi.", "La générosité porte plus loin que d'habitude. Proposez votre aide là où elle vous coûte peu et compte beaucoup pour quelqu'un.", "Fiez-vous à votre énergie plutôt qu'à l'horloge. Gardez le travail exigeant pour le moment où vous avez l'esprit le plus clair.", "Une question que vous évitez mérite une réponse directe. Le signe {sign} s'en sort le mieux en la nommant franchement.", "Faites de la place au jeu. Une heure plus légère recharge l'énergie ({keywords}) sur laquelle vous comptez.", "Faites le point avant de décider. Regardez ce qui a fonctionné la dernière fois et laissez cela guider votre choix.", "Poser des limites est une forme de bienveillance aujourd'hui. Dire ce que vous pouvez faire ou non clarifie toutes vos relations.", "La curiosité est votre meilleur outil. Posez une question de plus que d'habitude et suivez la réponse."],
    "reflect": ["Que feriez-vous aujourd'hui si vous faisiez un peu plus confiance à votre jugement ?", "Quel engagement vous demande plus qu'il ne vous rend ?", "Qui vous a apporté son soutien récemment, et le lui avez-vous dit ?", "Quelle petite habitude rendrait la semaine prochaine plus facile ?", "Où attendez-vous une permission dont vous n'avez pas besoin ?", "Quel sentiment revient sans cesse, et vers quoi pourrait-il vous orienter ?", "À quoi ressemblerait le repos si vous le preniez au sérieux ?", "Quelle conversation détendrait l'atmosphère si vous l'engagiez ?", "Quelle réussite personnelle est passée inaperçue aux yeux des autres ?", "De quoi pouvez-vous vous défaire sans rien perdre d'essentiel ?", "Où souhaitez-vous plus d'honnêteté dans votre vie, à commencer par vous-même ?", "À quoi ressemble une bonne journée pour vous, et celle-ci s'en approche-t-elle ?"],
    "wellElement": { "Fire": "Les signes de Feu tournent souvent à plein régime : alternez l'effort avec une vraie pause pour que l'énergie ne devienne pas de l'agitation.", "Earth": "Les signes de Terre portent souvent beaucoup en silence : une marche, quelques étirements ou un vrai repas vous aident à en déposer une partie.", "Air": "Les signes d'Air vivent souvent dans leur tête : un moment loin des écrans et des conversations laisse vos pensées se poser.", "Water": "Les signes d'Eau absorbent souvent l'humeur ambiante : un peu de solitude vous aide à distinguer vos émotions de celles des autres." },
    "overview": "{open} {sign}, vous donnez le meilleur de vous-même avec une {style} : servez-vous-en.",
    "trap": " Attention à votre piège habituel : {shadow}",
    "weekOf": "Semaine du {date}",
    "bestDay": "Meilleur jour de la semaine : {day}.",
    "keyDates": "Dates clés : {list}.",
    "keyDate": "{date} — {note}",
    "keyDateSeparator": " ; "
  },
  "compat": {
    "sign": {
      "mirror": {
        "band": "Effet miroir",
        "body": "Deux signes {sa} se comprennent tout de suite, et partagent les mêmes angles morts. Veillez à ce que quelqu'un s'occupe de ce qu'aucun de vous deux n'aime faire.",
      },
      "opposite": {
        "band": "Opposés qui s'attirent",
        "body": "{sa} et {sb} se font face aux deux extrémités du zodiaque, d'où une forte attraction. Chacun a ce qui manque à l'autre ; le travail consiste à le respecter plutôt qu'à vouloir le changer.",
      },
      "same": {
        "band": "Accord naturel",
        "body": "{sa} et {sb} sont deux signes de l'élément {element} : vous fonctionnez avec le même carburant. Un rythme facile, des valeurs partagées et moins de malentendus.",
      },
      "support": {
        "band": "Complémentaires",
        "body": "{sa} apporte l'élément {a} et {sb} l'élément {b}, et les deux se nourrissent. Vous révélez les forces de l'autre tant que vous continuez à vous parler.",
      },
      "tense": {
        "band": "Duo pour grandir",
        "body": "{sa} vit l'élément {a} et {sb} l'élément {b} : vous fonctionnez différemment. Cela demande des efforts, mais c'est ainsi que vous apprendrez le plus l'un de l'autre.",
      },
      "modality": { "Cardinal": "Deux signes cardinaux aiment tous deux lancer les choses : mettez-vous d'accord sur qui mène quel projet.", "Fixed": "Deux signes fixes sont loyaux et constants, et tout aussi têtus : décidez tôt comment sortir d'une impasse.", "Mutable": "Deux signes mutables s'adaptent facilement l'un à l'autre : veillez à ce que quelqu'un s'engage quand même sur un plan.", "CardinalFixed": "Un signe cardinal qui lance les choses et un signe fixe qui les fait durer : un partage utile quand chacun respecte le rôle de l'autre.", "CardinalMutable": "Un signe cardinal donne la direction et un signe mutable ajuste les détails, ce qui fonctionne mieux quand les projets sont dits à voix haute.", "FixedMutable": "Un signe fixe tient bon pendant qu'un signe mutable s'adapte : l'un apporte la stabilité, l'autre garde les choses en mouvement." },
      "tail": "{a} apporte son côté {aKeywords} ; {b}, son côté {bKeywords}. En pratique : {aLove}"
    },
    "num": {
      "mirror": {
        "band": "Effet miroir",
        "body": "Le {a} et le {b} partagent le même nombre de base : vous vous comprenez d'instinct. Attention à ne pas vous disputer le même rôle.",
      },
      "natural": {
        "band": "Accord naturel",
        "body": "Le {a} et le {b} partagent un même rythme de fond. Les objectifs et le tempo s'accordent sans trop de négociation.",
      },
      "complementary": {
        "band": "Complémentaires",
        "body": "Le {a} et le {b} ont des forces différentes qui s'emboîtent bien. Répartissez clairement les rôles et vous vous couvrez mutuellement.",
      },
      "growth": {
        "band": "Duo pour grandir",
        "body": "Le {a} et le {b} ont des priorités différentes. Cela fonctionne quand vous exprimez vos besoins au lieu de les supposer.",
      },
      "tail": "Vous ({a}, {aTitle}) apportez {aKeywords}. L'autre ({b}, {bTitle}) apporte {bKeywords}."
    }
  },
  "report": {
    "headings": {
      "core": "Votre plan de fond",
      "emotional": "Votre paysage émotionnel",
      "seen": "Comment les autres vous voient",
      "love": "Amour",
      "work": "Travail et argent",
      "year": "Cette année",
      "growth": "Votre axe de progression"
    },
    "positions": [
      "Ce qui vous soutient",
      "Ce qu'il faut travailler",
      "Vers où cela mène"
    ],
    "core": "{first}, vous êtes Soleil en {sun}, avec un Chemin de vie {lifePath} : {lpTitle}. {sunCore} {lpCore}",
    "moonUncertain": "Sans heure de naissance, votre Lune pourrait être en {signs} ; elle n'est donc pas prise en compte ici. Votre Nombre intime {soulUrge} ({suTitle}) dit ceci : {suCore}",
    "or": " ou ",
    "moon": "Votre Lune est en {moon} : vous vivez vos émotions avec une {moonStyle}. Votre Nombre intime {soulUrge} ({suTitle}) ajoute ceci : {suCore}",
    "rising": "Avec un Ascendant {rising}, les gens découvrent d'abord votre {risingStyle}. ",
    "noRising": "Ajoutez votre heure de naissance pour découvrir votre Ascendant. ",
    "personality": "Votre nombre de Personnalité {personality} ({peTitle}) le confirme : {peKeywords}.",
    "love": "Vénus en {venus} : vous exprimez votre affection avec une {venusStyle}. {sunLove} {lpLove}",
    "work": "{sunWork} {lpWork} Saturne en {saturn} montre où la discipline paie : mettez une {saturnStyle} au service de vos objectifs à long terme.",
    "year": "Vous êtes en Année personnelle {year}. {yearText}",
    "transitOne": " En ce moment, {planets} transite en {sun}, votre signe solaire : ce domaine de votre vie pourrait se faire plus présent.",
    "transitMany": " En ce moment, {planets} transitent en {sun}, votre signe solaire : ce domaine de votre vie pourrait se faire plus présent.",
    "and": " et ",
    "moonPhase": " La Lune est en phase de {phase} : {phaseText}",
    "growth": "{challenge} En tant que {sun}, surveillez aussi : {shadow}"
  },
  "tarot": {
    "cards": {
      "major-0": {
        "name": "Le Mat",
        "upright": "Nouveaux départs, spontanéité, un saut dans l'inconnu : dites oui avant d'avoir tracé chaque étape.",
        "reversed": "Imprudence ou hésitation : soit vous sautez sans parachute, soit vous avez trop peur pour sauter."
      },
      "major-1": {
        "name": "Le Bateleur",
        "upright": "Vous avez déjà tous les outils nécessaires : l'ingéniosité et la persévérance transforment les idées en résultats.",
        "reversed": "Du talent sans suivi, ou quelqu'un (peut-être vous) qui utilise son savoir-faire pour manipuler plutôt que pour construire."
      },
      "major-2": {
        "name": "La Papesse",
        "upright": "Fiez-vous au savoir silencieux sous le bruit ; tout n'a pas encore besoin d'être dit à voix haute.",
        "reversed": "Ignorer votre intuition, trop vous confier trop tôt, ou des secrets qui doivent être mis au jour."
      },
      "major-3": {
        "name": "L'Impératrice",
        "upright": "Abondance, créativité et croissance nourrie : les choses sont prêtes à s'épanouir si vous en prenez soin.",
        "reversed": "L'épuisement à force de trop donner, le soin de soi négligé, ou un blocage créatif qui demande du repos, pas de la force."
      },
      "major-4": {
        "name": "L'Empereur",
        "upright": "La structure, la discipline et des limites claires créent la stabilité dont vous avez besoin pour avancer.",
        "reversed": "Rigidité ou besoin de tout contrôler : des règles appliquées pour elles-mêmes plutôt que pour vous."
      },
      "major-5": {
        "name": "Le Pape",
        "upright": "Les conseils de la tradition, de mentors ou de systèmes établis vous sont précieux en ce moment.",
        "reversed": "Remettre en question les conventions, ou dépasser des conseils qui ne correspondent plus à votre situation."
      },
      "major-6": {
        "name": "Les Amoureux",
        "upright": "Un choix important d'alignement : avec une personne, une valeur ou un chemin qui vous ressemble vraiment.",
        "reversed": "Un décalage, de l'indécision, ou une relation fondée sur la commodité plutôt que sur un vrai lien."
      },
      "major-7": {
        "name": "Le Chariot",
        "upright": "La volonté et la concentration orientent des forces opposées dans une même direction : la discipline vous mène au but.",
        "reversed": "Perdre le cap, disperser ses efforts, ou forcer l'avancée sans plan clair."
      },
      "major-8": {
        "name": "La Force",
        "upright": "Un courage calme et patient : influencer par une confiance tranquille plutôt que par la force.",
        "reversed": "Le doute de soi, ou vouloir passer en force là où il faudrait de la douceur."
      },
      "major-9": {
        "name": "L'Ermite",
        "upright": "Prenez du recul et réfléchissez seul ; la réponse ne se trouve pas dans le bruit.",
        "reversed": "Un isolement qui a basculé dans la solitude, ou éviter les autres alors que vous avez besoin d'eux."
      },
      "major-10": {
        "name": "La Roue de Fortune",
        "upright": "Le changement est déjà en marche : un tournant de chance ou de circonstances qui ne dépend pas entièrement de vous.",
        "reversed": "Se sentir coincé dans un cycle, ou résister à un changement qui arrive de toute façon."
      },
      "major-11": {
        "name": "La Justice",
        "upright": "Équité, responsabilité et conséquences qui se manifestent : la cause et l'effet deviennent visibles.",
        "reversed": "Un déséquilibre non résolu, ou quelqu'un (peut-être vous) qui fuit ses responsabilités."
      },
      "major-12": {
        "name": "Le Pendu",
        "upright": "Une pause volontaire ; lâcher le contrôle vous révèle un angle que vous ne voyiez pas.",
        "reversed": "Tergiverser, vous sacrifier, ou repousser une décision qui doit vraiment être prise."
      },
      "major-13": {
        "name": "La Mort",
        "upright": "Une vraie fin libère de la place pour la suite : résistez à l'envie de vous accrocher.",
        "reversed": "Résister à un changement nécessaire, ou une fin qui traîne plus longtemps que nécessaire."
      },
      "major-14": {
        "name": "Tempérance",
        "upright": "Patience et modération : concilier des besoins opposés en quelque chose de viable.",
        "reversed": "Excès, impatience, ou forcer un accord qui a besoin de plus de temps pour se faire."
      },
      "major-15": {
        "name": "Le Diable",
        "upright": "Regardez honnêtement ce qui a prise sur vous : une habitude, une dynamique ou une peur qui vous retient.",
        "reversed": "Se libérer de cette emprise, ou enfin nommer une dépendance que vous évitiez."
      },
      "major-16": {
        "name": "La Tour",
        "upright": "Une vérité soudaine et déstabilisante fissure des fondations fragiles : cela devait arriver.",
        "reversed": "Éviter un effondrement attendu depuis longtemps, ou une peur du changement qui maintient debout une structure bancale."
      },
      "major-17": {
        "name": "L'Étoile",
        "upright": "L'espoir et un renouveau tranquille après des temps difficiles : une raison de faire de nouveau confiance.",
        "reversed": "Découragement ou perte de foi ; l'espoir est toujours là, simplement plus difficile à ressentir en ce moment."
      },
      "major-18": {
        "name": "La Lune",
        "upright": "Les choses ne sont pas encore tout à fait claires : fiez-vous à votre intuition plutôt qu'aux suppositions, le temps que le brouillard se lève.",
        "reversed": "Une confusion qui se dissipe, ou de l'anxiété et des illusions qui déformaient la réalité."
      },
      "major-19": {
        "name": "Le Soleil",
        "upright": "Clarté, confiance et véritable bonne fortune : un signe tout simplement positif.",
        "reversed": "Une joie retardée, ou un succès qui ne se concrétise pas encore pleinement ; le positif reste bien réel."
      },
      "major-20": {
        "name": "Le Jugement",
        "upright": "Un réveil et l'occasion de faire honnêtement le bilan du passé avant d'aller de l'avant.",
        "reversed": "Le doute de soi, ou le refus d'un bilan qui serait en réalité libérateur."
      },
      "major-21": {
        "name": "Le Monde",
        "upright": "Accomplissement et cycle bouclé : un chapitre se referme avec tout ce qu'il vous a apporté.",
        "reversed": "Des affaires inachevées, ou être si près du but que s'arrêter maintenant serait du gâchis."
      },
      "wands-0": {
        "name": "As de Bâtons",
        "upright": "Une étincelle neuve : un vrai nouveau départ dans votre travail et les projets qui vous passionnent.",
        "reversed": "Des retards ou des doutes freinent ce nouveau départ dans votre travail et les projets qui vous passionnent."
      },
      "wands-1": {
        "name": "Deux de Bâtons",
        "upright": "Un choix ou un partenariat prend forme autour de votre travail et des projets qui vous passionnent.",
        "reversed": "De l'indécision ou un déséquilibre s'installe autour de votre travail et des projets qui vous passionnent."
      },
      "wands-2": {
        "name": "Trois de Bâtons",
        "upright": "Une croissance naissante grâce à la collaboration dans votre travail et les projets qui vous passionnent.",
        "reversed": "Un revers ou une déception ralentit vos progrès dans votre travail et les projets qui vous passionnent."
      },
      "wands-3": {
        "name": "Quatre de Bâtons",
        "upright": "Une pause pour consolider ce que vous avez construit dans votre travail et les projets qui vous passionnent.",
        "reversed": "De la stagnation, ou une stabilité devenue routine, dans votre travail et les projets qui vous passionnent."
      },
      "wands-4": {
        "name": "Cinq de Bâtons",
        "upright": "Des frictions ou un signal d'alerte dans votre travail et les projets qui vous passionnent.",
        "reversed": "Un conflit qui s'apaise enfin, ou une confrontation nécessaire que vous évitez, dans votre travail et les projets qui vous passionnent."
      },
      "wands-5": {
        "name": "Six de Bâtons",
        "upright": "Coopération et retour à l'équilibre dans votre travail et les projets qui vous passionnent.",
        "reversed": "Un vieux schéma qui refait surface, ou une générosité à sens unique, dans votre travail et les projets qui vous passionnent."
      },
      "wands-6": {
        "name": "Sept de Bâtons",
        "upright": "Le moment de réévaluer votre stratégie dans votre travail et les projets qui vous passionnent.",
        "reversed": "Un trop-plein, ou un plan à repenser, dans votre travail et les projets qui vous passionnent."
      },
      "wands-7": {
        "name": "Huit de Bâtons",
        "upright": "Des choses qui avancent vite, avec un véritable élan, dans votre travail et les projets qui vous passionnent.",
        "reversed": "Des retards, des efforts dispersés ou des limites que vous vous imposez dans votre travail et les projets qui vous passionnent."
      },
      "wands-8": {
        "name": "Neuf de Bâtons",
        "upright": "Tout près de la ligne d'arrivée, en puisant dans votre résilience, dans votre travail et les projets qui vous passionnent.",
        "reversed": "De la fatigue ou de la méfiance après une longue période dans votre travail et les projets qui vous passionnent."
      },
      "wands-9": {
        "name": "Dix de Bâtons",
        "upright": "Un cycle qui s'achève, pour le meilleur ou pour le pire, dans votre travail et les projets qui vous passionnent.",
        "reversed": "Un poids qui vous accable, ou un fardeau qui se lève enfin, dans votre travail et les projets qui vous passionnent."
      },
      "wands-10": {
        "name": "Valet de Bâtons",
        "upright": "La curiosité d'un élève, prêt à apprendre, autour de votre travail et des projets qui vous passionnent.",
        "reversed": "De l'immaturité, ou une nouvelle à vérifier, autour de votre travail et des projets qui vous passionnent."
      },
      "wands-11": {
        "name": "Cavalier de Bâtons",
        "upright": "Une quête audacieuse, parfois imprudente, autour de votre travail et des projets qui vous passionnent.",
        "reversed": "De l'impatience, ou une quête au point mort, autour de votre travail et des projets qui vous passionnent."
      },
      "wands-12": {
        "name": "Reine de Bâtons",
        "upright": "Une maîtrise intuitive et une autorité bienveillante autour de votre travail et des projets qui vous passionnent.",
        "reversed": "De l'insécurité, ou une bienveillance qui finit par vous épuiser, autour de votre travail et des projets qui vous passionnent."
      },
      "wands-13": {
        "name": "Roi de Bâtons",
        "upright": "Une autorité assurée et une vraie maîtrise autour de votre travail et des projets qui vous passionnent.",
        "reversed": "Une autorité exercée de façon trop contrôlante ou écrasante autour de votre travail et des projets qui vous passionnent."
      },
      "cups-0": {
        "name": "As de Coupes",
        "upright": "Une étincelle neuve : un vrai nouveau départ en amour et dans vos relations.",
        "reversed": "Des retards ou des doutes freinent ce nouveau départ en amour et dans vos relations."
      },
      "cups-1": {
        "name": "Deux de Coupes",
        "upright": "Un choix ou un partenariat prend forme autour de l'amour et de vos relations.",
        "reversed": "De l'indécision ou un déséquilibre s'installe autour de l'amour et de vos relations."
      },
      "cups-2": {
        "name": "Trois de Coupes",
        "upright": "Une croissance naissante grâce à la collaboration en amour et dans vos relations.",
        "reversed": "Un revers ou une déception ralentit vos progrès en amour et dans vos relations."
      },
      "cups-3": {
        "name": "Quatre de Coupes",
        "upright": "Une pause pour consolider ce que vous avez construit en amour et dans vos relations.",
        "reversed": "De la stagnation, ou une stabilité devenue routine, en amour et dans vos relations."
      },
      "cups-4": {
        "name": "Cinq de Coupes",
        "upright": "Des frictions ou un signal d'alerte en amour et dans vos relations.",
        "reversed": "Un conflit qui s'apaise enfin, ou une confrontation nécessaire que vous évitez, en amour et dans vos relations."
      },
      "cups-5": {
        "name": "Six de Coupes",
        "upright": "Coopération et retour à l'équilibre en amour et dans vos relations.",
        "reversed": "Un vieux schéma qui refait surface, ou une générosité à sens unique, en amour et dans vos relations."
      },
      "cups-6": {
        "name": "Sept de Coupes",
        "upright": "Le moment de réévaluer votre stratégie en amour et dans vos relations.",
        "reversed": "Un trop-plein, ou un plan à repenser, en amour et dans vos relations."
      },
      "cups-7": {
        "name": "Huit de Coupes",
        "upright": "Des choses qui avancent vite, avec un véritable élan, en amour et dans vos relations.",
        "reversed": "Des retards, des efforts dispersés ou des limites que vous vous imposez en amour et dans vos relations."
      },
      "cups-8": {
        "name": "Neuf de Coupes",
        "upright": "Tout près de la ligne d'arrivée, en puisant dans votre résilience, en amour et dans vos relations.",
        "reversed": "De la fatigue ou de la méfiance après une longue période en amour et dans vos relations."
      },
      "cups-9": {
        "name": "Dix de Coupes",
        "upright": "Un cycle qui s'achève, pour le meilleur ou pour le pire, en amour et dans vos relations.",
        "reversed": "Un poids qui vous accable, ou un fardeau qui se lève enfin, en amour et dans vos relations."
      },
      "cups-10": {
        "name": "Valet de Coupes",
        "upright": "La curiosité d'un élève, prêt à apprendre, autour de l'amour et de vos relations.",
        "reversed": "De l'immaturité, ou une nouvelle à vérifier, autour de l'amour et de vos relations."
      },
      "cups-11": {
        "name": "Cavalier de Coupes",
        "upright": "Une quête audacieuse, parfois imprudente, autour de l'amour et de vos relations.",
        "reversed": "De l'impatience, ou une quête au point mort, autour de l'amour et de vos relations."
      },
      "cups-12": {
        "name": "Reine de Coupes",
        "upright": "Une maîtrise intuitive et une autorité bienveillante autour de l'amour et de vos relations.",
        "reversed": "De l'insécurité, ou une bienveillance qui finit par vous épuiser, autour de l'amour et de vos relations."
      },
      "cups-13": {
        "name": "Roi de Coupes",
        "upright": "Une autorité assurée et une vraie maîtrise autour de l'amour et de vos relations.",
        "reversed": "Une autorité exercée de façon trop contrôlante ou écrasante autour de l'amour et de vos relations."
      },
      "swords-0": {
        "name": "As d'Épées",
        "upright": "Une étincelle neuve : un vrai nouveau départ dans vos décisions et votre clarté d'esprit.",
        "reversed": "Des retards ou des doutes freinent ce nouveau départ dans vos décisions et votre clarté d'esprit."
      },
      "swords-1": {
        "name": "Deux d'Épées",
        "upright": "Un choix ou un partenariat prend forme autour de vos décisions et de votre clarté d'esprit.",
        "reversed": "De l'indécision ou un déséquilibre s'installe autour de vos décisions et de votre clarté d'esprit."
      },
      "swords-2": {
        "name": "Trois d'Épées",
        "upright": "Une croissance naissante grâce à la collaboration dans vos décisions et votre clarté d'esprit.",
        "reversed": "Un revers ou une déception ralentit vos progrès dans vos décisions et votre clarté d'esprit."
      },
      "swords-3": {
        "name": "Quatre d'Épées",
        "upright": "Une pause pour consolider ce que vous avez construit dans vos décisions et votre clarté d'esprit.",
        "reversed": "De la stagnation, ou une stabilité devenue routine, dans vos décisions et votre clarté d'esprit."
      },
      "swords-4": {
        "name": "Cinq d'Épées",
        "upright": "Des frictions ou un signal d'alerte dans vos décisions et votre clarté d'esprit.",
        "reversed": "Un conflit qui s'apaise enfin, ou une confrontation nécessaire que vous évitez, dans vos décisions et votre clarté d'esprit."
      },
      "swords-5": {
        "name": "Six d'Épées",
        "upright": "Coopération et retour à l'équilibre dans vos décisions et votre clarté d'esprit.",
        "reversed": "Un vieux schéma qui refait surface, ou une générosité à sens unique, dans vos décisions et votre clarté d'esprit."
      },
      "swords-6": {
        "name": "Sept d'Épées",
        "upright": "Le moment de réévaluer votre stratégie dans vos décisions et votre clarté d'esprit.",
        "reversed": "Un trop-plein, ou un plan à repenser, dans vos décisions et votre clarté d'esprit."
      },
      "swords-7": {
        "name": "Huit d'Épées",
        "upright": "Des choses qui avancent vite, avec un véritable élan, dans vos décisions et votre clarté d'esprit.",
        "reversed": "Des retards, des efforts dispersés ou des limites que vous vous imposez dans vos décisions et votre clarté d'esprit."
      },
      "swords-8": {
        "name": "Neuf d'Épées",
        "upright": "Tout près de la ligne d'arrivée, en puisant dans votre résilience, dans vos décisions et votre clarté d'esprit.",
        "reversed": "De la fatigue ou de la méfiance après une longue période dans vos décisions et votre clarté d'esprit."
      },
      "swords-9": {
        "name": "Dix d'Épées",
        "upright": "Un cycle qui s'achève, pour le meilleur ou pour le pire, dans vos décisions et votre clarté d'esprit.",
        "reversed": "Un poids qui vous accable, ou un fardeau qui se lève enfin, dans vos décisions et votre clarté d'esprit."
      },
      "swords-10": {
        "name": "Valet d'Épées",
        "upright": "La curiosité d'un élève, prêt à apprendre, autour de vos décisions et de votre clarté d'esprit.",
        "reversed": "De l'immaturité, ou une nouvelle à vérifier, autour de vos décisions et de votre clarté d'esprit."
      },
      "swords-11": {
        "name": "Cavalier d'Épées",
        "upright": "Une quête audacieuse, parfois imprudente, autour de vos décisions et de votre clarté d'esprit.",
        "reversed": "De l'impatience, ou une quête au point mort, autour de vos décisions et de votre clarté d'esprit."
      },
      "swords-12": {
        "name": "Reine d'Épées",
        "upright": "Une maîtrise intuitive et une autorité bienveillante autour de vos décisions et de votre clarté d'esprit.",
        "reversed": "De l'insécurité, ou une bienveillance qui finit par vous épuiser, autour de vos décisions et de votre clarté d'esprit."
      },
      "swords-13": {
        "name": "Roi d'Épées",
        "upright": "Une autorité assurée et une vraie maîtrise autour de vos décisions et de votre clarté d'esprit.",
        "reversed": "Une autorité exercée de façon trop contrôlante ou écrasante autour de vos décisions et de votre clarté d'esprit."
      },
      "pentacles-0": {
        "name": "As de Deniers",
        "upright": "Une étincelle neuve : un vrai nouveau départ côté argent, carrière et vie quotidienne.",
        "reversed": "Des retards ou des doutes freinent ce nouveau départ côté argent, carrière et vie quotidienne."
      },
      "pentacles-1": {
        "name": "Deux de Deniers",
        "upright": "Un choix ou un partenariat prend forme autour de l'argent, de la carrière et de la vie quotidienne.",
        "reversed": "De l'indécision ou un déséquilibre s'installe autour de l'argent, de la carrière et de la vie quotidienne."
      },
      "pentacles-2": {
        "name": "Trois de Deniers",
        "upright": "Une croissance naissante grâce à la collaboration côté argent, carrière et vie quotidienne.",
        "reversed": "Un revers ou une déception ralentit vos progrès côté argent, carrière et vie quotidienne."
      },
      "pentacles-3": {
        "name": "Quatre de Deniers",
        "upright": "Une pause pour consolider ce que vous avez construit côté argent, carrière et vie quotidienne.",
        "reversed": "De la stagnation, ou une stabilité devenue routine, côté argent, carrière et vie quotidienne."
      },
      "pentacles-4": {
        "name": "Cinq de Deniers",
        "upright": "Des frictions ou un signal d'alerte côté argent, carrière et vie quotidienne.",
        "reversed": "Un conflit qui s'apaise enfin, ou une confrontation nécessaire que vous évitez, côté argent, carrière et vie quotidienne."
      },
      "pentacles-5": {
        "name": "Six de Deniers",
        "upright": "Coopération et retour à l'équilibre côté argent, carrière et vie quotidienne.",
        "reversed": "Un vieux schéma qui refait surface, ou une générosité à sens unique, côté argent, carrière et vie quotidienne."
      },
      "pentacles-6": {
        "name": "Sept de Deniers",
        "upright": "Le moment de réévaluer votre stratégie côté argent, carrière et vie quotidienne.",
        "reversed": "Un trop-plein, ou un plan à repenser, côté argent, carrière et vie quotidienne."
      },
      "pentacles-7": {
        "name": "Huit de Deniers",
        "upright": "Des choses qui avancent vite, avec un véritable élan, côté argent, carrière et vie quotidienne.",
        "reversed": "Des retards, des efforts dispersés ou des limites que vous vous imposez côté argent, carrière et vie quotidienne."
      },
      "pentacles-8": {
        "name": "Neuf de Deniers",
        "upright": "Tout près de la ligne d'arrivée, en puisant dans votre résilience, côté argent, carrière et vie quotidienne.",
        "reversed": "De la fatigue ou de la méfiance après une longue période côté argent, carrière et vie quotidienne."
      },
      "pentacles-9": {
        "name": "Dix de Deniers",
        "upright": "Un cycle qui s'achève, pour le meilleur ou pour le pire, côté argent, carrière et vie quotidienne.",
        "reversed": "Un poids qui vous accable, ou un fardeau qui se lève enfin, côté argent, carrière et vie quotidienne."
      },
      "pentacles-10": {
        "name": "Valet de Deniers",
        "upright": "La curiosité d'un élève, prêt à apprendre, autour de l'argent, de la carrière et de la vie quotidienne.",
        "reversed": "De l'immaturité, ou une nouvelle à vérifier, autour de l'argent, de la carrière et de la vie quotidienne."
      },
      "pentacles-11": {
        "name": "Cavalier de Deniers",
        "upright": "Une quête audacieuse, parfois imprudente, autour de l'argent, de la carrière et de la vie quotidienne.",
        "reversed": "De l'impatience, ou une quête au point mort, autour de l'argent, de la carrière et de la vie quotidienne."
      },
      "pentacles-12": {
        "name": "Reine de Deniers",
        "upright": "Une maîtrise intuitive et une autorité bienveillante autour de l'argent, de la carrière et de la vie quotidienne.",
        "reversed": "De l'insécurité, ou une bienveillance qui finit par vous épuiser, autour de l'argent, de la carrière et de la vie quotidienne."
      },
      "pentacles-13": {
        "name": "Roi de Deniers",
        "upright": "Une autorité assurée et une vraie maîtrise autour de l'argent, de la carrière et de la vie quotidienne.",
        "reversed": "Une autorité exercée de façon trop contrôlante ou écrasante autour de l'argent, de la carrière et de la vie quotidienne."
      }
    },
    "decks": {
      "cat": {
        "name": "Les Chats fantaisistes",
        "tagline": "Des chats de livre d'images incarnent chaque archétype : couleurs douces, charme fou."
      },
      "traditional": {
        "name": "Traditionnel",
        "tagline": "Le jeu classique : une symbolique intemporelle en couleurs riches et dorures."
      },
      "comic": {
        "name": "Âge d'argent",
        "tagline": "Les héros des comics de l'âge d'or réinterprètent les arcanes à l'encre franche et en trame."
      },
      "techno": {
        "name": "Circuit néon",
        "tagline": "Circuits imprimés et lueurs holographiques pour un jeu de l'ère numérique."
      },
      "provencal": {
        "name": "Provençal",
        "tagline": "Champs de lavande baignés de soleil et lin délavé de la campagne française."
      }
    },
    "spreads": {
      "daily": {
        "name": "Tirage du jour",
        "time": "1 min",
        "blurb": "Une carte. Une idée claire à emporter dans votre journée.",
        "positions": [
          "Aujourd'hui"
        ]
      },
      "ppf": {
        "name": "Passé, présent, futur",
        "time": "3 min",
        "blurb": "Une lecture rapide de votre parcours jusqu'ici et de la direction que vous prenez.",
        "positions": [
          "Passé",
          "Présent",
          "Futur"
        ]
      },
      "love5": {
        "name": "Tirage amoureux",
        "time": "5 min",
        "blurb": "Un regard ciblé sur une relation, réelle ou espérée.",
        "positions": [
          "Vous",
          "L'autre",
          "Le lien",
          "Défi",
          "Potentiel"
        ]
      },
      "celtic": {
        "name": "Croix celtique",
        "time": "10 min",
        "blurb": "Le tirage classique en dix cartes, pour une vision complète et nuancée.",
        "positions": [
          "Présent",
          "Défi",
          "Fondation",
          "Passé récent",
          "Issue possible",
          "Futur proche",
          "Votre approche",
          "Influences extérieures",
          "Espoirs et craintes",
          "Issue finale"
        ]
      },
      "grand": {
        "name": "Grand tirage Vie et Amour",
        "time": "15 min et +",
        "blurb": "La lecture la plus approfondie : la vie et l'amour ensemble, avec tous les arcanes majeurs et mineurs en jeu.",
        "positions": [
          "Où vous en êtes",
          "Désir profond",
          "Influence du passé",
          "Amour : situation actuelle",
          "Amour : ce dont vous avez besoin",
          "Amour : obstacle",
          "Carrière et vocation",
          "Argent et sécurité",
          "Développement personnel",
          "Famille et foyer",
          "Influence cachée",
          "Conseil",
          "Futur proche",
          "Issue à long terme"
        ]
      }
    },
    "reversedSuffix": " à l'envers",
    "synthesis": SYNTHESIS_FR
  },
  personalMonth: PERSONAL_MONTH_FR,
  eastern: EASTERN_FR,
  "notification": {
    "title": "Jour personnel {day} · Lune en {moon}"
  }
};
