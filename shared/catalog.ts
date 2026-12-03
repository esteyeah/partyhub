import type { GameId, GameSettings, SettingValue } from './types';

/**
 * Catalogue des mini-jeux : métadonnées + paramètres réglables par l'hôte.
 * Le lobby génère automatiquement les formulaires à partir de ce schéma,
 * et le serveur s'en sert pour valider/nettoyer les réglages reçus.
 *
 * ➜ Pour ajouter un jeu : ajoute une entrée ici, un module serveur dans
 *   server/games/ et une vue client dans src/games/.
 */

export type SettingField =
  | { key: string; label: string; type: 'number'; min: number; max: number; step?: number; default: number; suffix?: string }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; default: string }
  | { key: string; label: string; type: 'boolean'; default: boolean };

export interface GameMeta {
  id: GameId;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  /** Classes Tailwind du dégradé de la carte */
  gradient: string;
  settings: SettingField[];
}

const timeOptions = (values: number[]) => values.map((v) => ({ value: String(v), label: `${v} s` }));

export const GAME_CATALOG: Record<GameId, GameMeta> = {
  quiz: {
    id: 'quiz',
    name: 'Quiz Culture G',
    emoji: '🧠',
    tagline: 'Culture générale, énigmes & pièges',
    description: 'QCM ou réponse libre au clavier (fautes tolérées) : plus tu réponds vite, plus tu marques. Les stats du salon s’affichent après chaque question.',
    gradient: 'from-violet-500 to-indigo-600',
    settings: [
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (énigmes au clavier)' },
          { value: 'libre', label: '⌨️ Réponse libre partout' },
        ],
        default: 'qcm',
      },
      { key: 'rounds', label: 'Questions', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / question', type: 'select', options: timeOptions([10, 15, 20, 30]), default: '20' },
      {
        key: 'category',
        label: 'Catégorie',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'culture', label: '🌍 Culture G' },
          { value: 'enigme', label: '🧩 Énigmes' },
          { value: 'piege', label: '🪤 Pièges' },
        ],
        default: 'mix',
      },
    ],
  },
  blindtest: {
    id: 'blindtest',
    name: 'Blind Test',
    emoji: '🎵',
    tagline: 'Trouve le titre ou l’artiste',
    description: 'Un extrait se lance : QCM ou réponse libre avec tolérance aux fautes. Le premier à trouver marque le plus.',
    gradient: 'from-fuchsia-500 to-rose-600',
    settings: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
          { value: 'libre', label: '⌨️ Réponse libre' },
        ],
        default: 'qcm',
      },
      { key: 'rounds', label: 'Extraits', type: 'number', min: 3, max: 20, default: 8 },
      { key: 'time', label: 'Temps / extrait', type: 'select', options: timeOptions([15, 20, 25, 30]), default: '25' },
      {
        key: 'genre',
        label: 'Playlist',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'fr', label: '🇫🇷 Francophone' },
          { value: 'inter', label: '🌎 International' },
          { value: 'retro', label: '📼 Années 80-2000' },
          { value: 'hard', label: '🔥 Difficile (moins connus)' },
        ],
        default: 'mix',
      },
    ],
  },
  video: {
    id: 'video',
    name: 'Devine la suite',
    emoji: '🎬',
    tagline: 'Vidéo coupée ou réplique à compléter',
    description: 'Une vidéo s’arrête au moment clé (ou une réplique culte est coupée) : vote pour la bonne suite, puis découvre la fin.',
    gradient: 'from-amber-500 to-orange-600',
    settings: [
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
          { value: 'libre', label: '⌨️ Réponse libre' },
        ],
        default: 'qcm',
      },
      {
        key: 'source',
        label: 'Contenu',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Vidéos + mèmes' },
          { value: 'videos', label: '🎬 Vidéos' },
          { value: 'memes', label: '💬 Répliques + suites de films' },
          { value: 'quotes', label: '💬 Complète la phrase' },
          { value: 'sequels', label: '🎞️ Quelle est la suite ? (films)' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Manches', type: 'number', min: 1, max: 20, default: 8 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps de vote', type: 'select', options: timeOptions([10, 15, 20]), default: '15' },
    ],
  },
  pixel: {
    id: 'pixel',
    name: 'Devine l’image',
    emoji: '🔍',
    tagline: 'Célébrités, jeux vidéo, films & séries',
    description:
      'L’image démarre floue et très zoomée, puis se défloute et dézoome petit à petit. Trouve qui ou ce que c’est le plus tôt possible : plus l’image est floue, plus ça rapporte.',
    gradient: 'from-teal-500 to-emerald-600',
    settings: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'libre', label: '⌨️ Réponse libre' },
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
        ],
        default: 'libre',
      },
      {
        key: 'category',
        label: 'Images',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'celeb', label: '⭐ Célébrités' },
          { value: 'game', label: '🎮 Jaquettes de jeux vidéo' },
          { value: 'film', label: '🎬 Affiches de films' },
          { value: 'serie', label: '📺 Affiches de séries' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Images', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / image', type: 'select', options: timeOptions([20, 30, 45]), default: '30' },
    ],
  },
  whoami: {
    id: 'whoami',
    name: 'Qui suis-je ?',
    emoji: '🕵️',
    tagline: 'Trouve la personnalité, le personnage ou l’œuvre',
    description:
      'Les indices tombent un par un, du plus vague (date de naissance…) au plus évident. Tape ta réponse dès que tu as trouvé : moins il a fallu d’indices, plus ça rapporte.',
    gradient: 'from-amber-500 to-orange-600',
    settings: [
      {
        key: 'category',
        label: 'Thème',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'perso', label: '⭐ Personnalités' },
          { value: 'fiction', label: '🦸 Personnages de fiction' },
          { value: 'oeuvre', label: '🎨 Œuvres' },
          { value: 'hard', label: '🔥 Difficile (moins connus)' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Manches', type: 'number', min: 3, max: 20, default: 8 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / indice', type: 'select', options: timeOptions([6, 8, 10, 12]), default: '8' },
    ],
  },
  movietitle: {
    id: 'movietitle',
    name: 'Devine le film',
    emoji: '🎞️',
    tagline: 'Retrouve le film derrière son titre québécois',
    description:
      'Un titre de film tel qu’il est sorti au Québec, en Espagne ou en anglais (souvent hilarant) : retrouve le titre du film en France. QCM ou réponse libre.',
    gradient: 'from-rose-500 to-red-600',
    settings: [
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
          { value: 'libre', label: '⌨️ Réponse libre' },
        ],
        default: 'qcm',
      },
      {
        key: 'lang',
        label: 'Titres',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'qc', label: '🇨🇦 Québécois' },
          { value: 'es', label: '🇪🇸 Espagnols' },
          { value: 'en', label: '🇬🇧 Titres originaux (anglais)' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Films', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / film', type: 'select', options: timeOptions([10, 15, 20, 30]), default: '15' },
    ],
  },
  blindyear: {
    id: 'blindyear',
    name: 'Blind Test des années',
    emoji: '📅',
    tagline: 'Devine l’année de sortie du morceau',
    description:
      'Un extrait se lance : tape l’année de sortie. La précision compte avant tout (année exacte = 1100 pts, chaque année d’écart en retire), la rapidité fait le reste.',
    gradient: 'from-yellow-500 to-amber-600',
    settings: [
      {
        key: 'scope',
        label: 'Playlist',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'fr', label: '🇫🇷 Francophone' },
          { value: 'inter', label: '🌎 International' },
          { value: 'old', label: '📼 Avant 2000' },
          { value: 'new', label: '📱 Depuis 2000' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Extraits', type: 'number', min: 3, max: 20, default: 10 },
      { key: 'time', label: 'Temps / extrait', type: 'select', options: timeOptions([15, 20, 25, 30]), default: '20' },
    ],
  },
  dates: {
    id: 'dates',
    name: 'Devine la date',
    emoji: '🏛️',
    tagline: 'En quelle année ? Histoire & culture',
    description:
      'Un événement historique ou culturel : tape l’année. Barème tolérant (chaque année d’écart retire 10 %), la rapidité compte un peu.',
    gradient: 'from-sky-500 to-blue-600',
    settings: [
      {
        key: 'cat',
        label: 'Thème',
        type: 'select',
        options: [
          { value: 'mix', label: '🎲 Mélange' },
          { value: 'histoire', label: '🏛️ Histoire' },
          { value: 'culture', label: '🎭 Culture' },
        ],
        default: 'mix',
      },
      { key: 'rounds', label: 'Dates', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / date', type: 'select', options: timeOptions([15, 20, 30]), default: '20' },
    ],
  },
  geo: {
    id: 'geo',
    name: 'Où c’est ?',
    emoji: '🗺️',
    tagline: 'Trouve le pays de ce lieu célèbre',
    description:
      'Une photo d’un monument ou d’un paysage célèbre : dans quel pays est-ce ? QCM ou réponse libre.',
    gradient: 'from-emerald-500 to-teal-600',
    settings: [
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
          { value: 'libre', label: '⌨️ Réponse libre' },
        ],
        default: 'qcm',
      },
      { key: 'rounds', label: 'Lieux', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / lieu', type: 'select', options: timeOptions([10, 15, 20, 30]), default: '15' },
    ],
  },
  emoji: {
    id: 'emoji',
    name: 'Devine avec des emojis',
    emoji: '😀',
    tagline: 'Un film, une chanson ou une expression en emojis',
    description:
      'Des emojis cachent un film, un dessin animé, une série, une chanson, un jeu vidéo ou une expression : à toi de deviner ! QCM ou réponse libre.',
    gradient: 'from-yellow-400 to-orange-500',
    settings: [
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM (4 choix)' },
          { value: 'libre', label: '⌨️ Réponse libre' },
        ],
        default: 'qcm',
      },
      { key: 'rounds', label: 'Énigmes', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / énigme', type: 'select', options: timeOptions([15, 20, 30]), default: '20' },
    ],
  },
  truefalse: {
    id: 'truefalse',
    name: 'Vrai ou faux',
    emoji: '✅',
    tagline: 'Des affirmations étonnantes : vrai ou faux ?',
    description:
      'Une affirmation surprenante sur les animaux, la science, l’histoire ou la culture : vrai ou faux ? L’explication s’affiche à la réponse.',
    gradient: 'from-lime-500 to-green-600',
    settings: [
      { key: 'rounds', label: 'Affirmations', type: 'number', min: 3, max: 30, default: 12 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / affirmation', type: 'select', options: timeOptions([8, 10, 15]), default: '10' },
    ],
  },
  word: {
    id: 'word',
    name: 'Le mot mystère',
    emoji: '🔤',
    tagline: 'Les lettres apparaissent une à une',
    description:
      'Un thème et un mot caché : ses lettres se dévoilent petit à petit. Le premier à trouver le mot marque le plus de points.',
    gradient: 'from-amber-500 to-orange-600',
    settings: [
      { key: 'rounds', label: 'Mots', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / mot', type: 'select', options: timeOptions([30, 40, 60]), default: '40' },
    ],
  },
  mix: {
    id: 'mix',
    name: 'Méli-mélo',
    emoji: '🎲',
    tagline: 'Un peu de tous les jeux, dans le désordre',
    description:
      'Des manches piochées au hasard dans tous les jeux (quiz, blind tests, vidéos, images, Qui suis-je, films, dates…). Compose ton 11 n’en fait pas partie.',
    gradient: 'from-fuchsia-500 to-violet-600',
    settings: [
      { key: 'rounds', label: 'Questions', type: 'number', min: 5, max: 50, default: 20 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      {
        key: 'mode',
        label: 'Réponses',
        type: 'select',
        options: [
          { value: 'qcm', label: '🔘 QCM quand c’est possible' },
          { value: 'libre', label: '⌨️ Réponse libre quand c’est possible' },
          { value: 'mixte', label: '🎲 Au hasard' },
        ],
        default: 'qcm',
      },
      { key: 'g_quiz', label: '🧠 Quiz', type: 'boolean', default: true },
      { key: 'g_blindtest', label: '🎵 Blind Test', type: 'boolean', default: true },
      { key: 'g_blindyear', label: '📅 Blind Test des années', type: 'boolean', default: true },
      { key: 'g_video', label: '🎬 Devine la suite', type: 'boolean', default: true },
      { key: 'g_pixel', label: '🔍 Devine l’image', type: 'boolean', default: true },
      { key: 'g_whoami', label: '🕵️ Qui suis-je ?', type: 'boolean', default: true },
      { key: 'g_movietitle', label: '🎞️ Devine le film', type: 'boolean', default: true },
      { key: 'g_dates', label: '🏛️ Devine la date', type: 'boolean', default: true },
      { key: 'g_closest', label: '🎯 Au plus proche', type: 'boolean', default: true },
      { key: 'g_order', label: '🔢 Classe 7', type: 'boolean', default: true },
      { key: 'g_geo', label: '🗺️ Où c’est ?', type: 'boolean', default: true },
      { key: 'g_emoji', label: '😀 Emojis', type: 'boolean', default: true },
      { key: 'g_truefalse', label: '✅ Vrai ou faux', type: 'boolean', default: true },
      { key: 'g_word', label: '🔤 Mot mystère', type: 'boolean', default: true },
      { key: 'g_list', label: '📝 Cite-en un max', type: 'boolean', default: true },
      {
        key: 'list_malus',
        label: '📝 Cite-en un max : mauvaises réponses',
        type: 'select',
        options: [
          { value: '0', label: '😇 Pas de malus' },
          { value: '50', label: '😬 −50 par réponse refusée' },
          { value: '100', label: '😈 −100 par réponse refusée' },
        ],
        default: '0',
      },
      { key: 'g_rank', label: '🏆 Devine le rang', type: 'boolean', default: true },
    ],
  },
  list: {
    id: 'list',
    name: 'Cite-en un max',
    emoji: '📝',
    tagline: 'Cite le plus de réponses possible',
    description:
      'Une question à réponses multiples (un jeu de société, un pays d’Afrique, un rappeur français…). Tape un maximum de réponses avant la fin du chrono, puis l’hôte valide ou refuse chaque réponse. 100 pts par bonne réponse, +50 si tu es le seul à l’avoir trouvée.',
    gradient: 'from-sky-500 to-indigo-600',
    settings: [
      { key: 'rounds', label: 'Questions', type: 'number', min: 1, max: 15, default: 5 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / question', type: 'select', options: timeOptions([45, 60, 90, 120]), default: '60' },
      {
        key: 'malus',
        label: 'Mauvaises réponses',
        type: 'select',
        options: [
          { value: '0', label: '😇 Pas de malus' },
          { value: '50', label: '😬 −50 par réponse refusée' },
          { value: '100', label: '😈 −100 par réponse refusée' },
        ],
        default: '0',
      },
    ],
  },
  order: {
    id: 'order',
    name: 'Classe 7',
    emoji: '🔢',
    tagline: 'Remets 7 propositions dans le bon ordre',
    description:
      'Un thème, 7 propositions (dates, âges, valeurs marchandes, populations, matchs à l’OM…) à classer. Chaque rang d’écart coûte 50 points : place Indila 4e au lieu de 1re et tu perds 150 points. Prends le temps de réfléchir, il y a des pièges !',
    gradient: 'from-lime-500 to-emerald-600',
    settings: [
      { key: 'rounds', label: 'Thèmes', type: 'number', min: 3, max: 15, default: 6 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / thème', type: 'select', options: timeOptions([60, 90, 120]), default: '90' },
    ],
  },
  closest: {
    id: 'closest',
    name: 'Au plus proche',
    emoji: '🎯',
    tagline: 'Une question chiffrée : vise le plus juste',
    description:
      'Années, records, populations, épisodes, distances… Tape ta réponse : plus tu es proche, plus tu marques (la rapidité compte un peu).',
    gradient: 'from-orange-500 to-red-500',
    settings: [
      { key: 'rounds', label: 'Questions', type: 'number', min: 3, max: 25, default: 10 },
      { key: 'kids', label: '👶 Mode −14 ans', type: 'boolean', default: false },
      { key: 'time', label: 'Temps / question', type: 'select', options: timeOptions([15, 20, 30]), default: '20' },
    ],
  },
  rank: {
    id: 'rank',
    name: 'Devine le Rang',
    emoji: '🏆',
    tagline: 'Devine le vrai rang du joueur',
    description:
      'Regarde le gameplay et estime le rang du joueur. 100 pts pour le rang exact, 50 pts à un rang près. Sur les vidéos « guess the rank », l’hôte stoppe avant la révélation puis valide le vrai rang.',
    gradient: 'from-cyan-500 to-sky-600',
    settings: [
      {
        key: 'game',
        label: 'Jeu',
        type: 'select',
        options: [
          { value: 'all', label: '🎲 Tous les clips' },
          { value: 'cs2', label: '🔫 Counter-Strike' },
          { value: 'cs2-pistol', label: '🔫 CS — rounds pistolet uniquement' },
          { value: 'rocket', label: '🚗 Rocket League' },
        ],
        default: 'all',
      },
      { key: 'rounds', label: 'Clips', type: 'number', min: 1, max: 20, default: 6 },
      { key: 'time', label: 'Temps / clip', type: 'select', options: timeOptions([15, 20, 30]), default: '20' },
    ],
  },
  eleven: {
    id: 'eleven',
    name: 'Compose ton 11',
    emoji: '⚽',
    tagline: 'Draft poste par poste, duels & surprises',
    description:
      'À chaque poste, choisis un joueur parmi ceux proposés sans dépasser ton budget. Même choix qu’un autre ? Duel sur une question foot : le perdant hérite d’un joueur surprise…',
    gradient: 'from-emerald-500 to-teal-600',
    settings: [
      {
        key: 'theme',
        label: 'Thème',
        type: 'select',
        options: [
          { value: 'all', label: '🌍 Tous les joueurs' },
          { value: 'ligue1', label: '🇫🇷 Ligue 1' },
          { value: 'premier', label: '🏴 Premier League' },
          { value: 'liga', label: '🇪🇸 Liga' },
          { value: 'seriea', label: '🇮🇹 Serie A' },
          { value: 'bundesliga', label: '🇩🇪 Bundesliga' },
          { value: 'ucl', label: '⭐ Ligue des champions' },
          { value: 'france', label: '🐓 Équipe de France' },
          { value: 'pepites', label: '🌱 Pépites (≤ 23 ans)' },
          { value: 'veterans', label: '🧓 Vétérans (≥ 32 ans)' },
          { value: 'retraites', label: '👴 Spéciale retraités' },
        ],
        default: 'all',
      },
      { key: 'choices', label: 'Choix / poste', type: 'number', min: 3, max: 5, default: 4 },
      {
        key: 'budget',
        label: 'Budget (M€)',
        type: 'number',
        min: 50,
        max: 3000,
        step: 50,
        default: 300,
      },
      {
        key: 'formation',
        label: 'Formation',
        type: 'select',
        options: [
          { value: '4-3-3', label: '4-3-3 (MDC · 2 MC)' },
          { value: '4-3-3-moc', label: '4-3-3 (MDC · MC · MOC)' },
          { value: '4-2-3-1', label: '4-2-3-1' },
          { value: '4-4-2', label: '4-4-2 à plat' },
          { value: '4-4-2-losange', label: '4-4-2 losange' },
          { value: '4-5-1', label: '4-5-1' },
          { value: '3-5-2', label: '3-5-2' },
          { value: '3-4-3', label: '3-4-3' },
          { value: '5-3-2', label: '5-3-2' },
        ],
        default: '4-3-3',
      },
      { key: 'time', label: 'Temps / poste', type: 'select', options: timeOptions([15, 20, 30]), default: '20' },
    ],
  },  auction: {
    id: 'auction',
    name: 'Mercato aux enchères',
    emoji: '💸',
    tagline: 'Compose ton 11 en achetant aux enchères',
    description:
      'Poste par poste, autant de footballeurs que de joueurs sont mis aux enchères. Enchères secrètes (la plus haute offre gagne) ou à tour de rôle (on surenchérit ou on passe). Gère ton budget !',
    gradient: 'from-emerald-500 to-lime-600',
    settings: [
      {
        key: 'mode',
        label: 'Enchères',
        type: 'select',
        options: [
          { value: 'sealed', label: '🤫 Secrètes (une offre chacun)' },
          { value: 'open', label: '🔨 À tour de rôle' },
        ],
        default: 'sealed',
      },
      {
        key: 'theme',
        label: 'Thème',
        type: 'select',
        options: [
          { value: 'all', label: '🌍 Tous les joueurs' },
          { value: 'ligue1', label: '🇫🇷 Ligue 1' },
          { value: 'premier', label: '🏴 Premier League' },
          { value: 'liga', label: '🇪🇸 Liga' },
          { value: 'seriea', label: '🇮🇹 Serie A' },
          { value: 'bundesliga', label: '🇩🇪 Bundesliga' },
          { value: 'ucl', label: '⭐ Ligue des champions' },
          { value: 'france', label: '🐓 Équipe de France' },
          { value: 'pepites', label: '🌱 Pépites (≤ 23 ans)' },
          { value: 'veterans', label: '🧓 Vétérans (≥ 32 ans)' },
          { value: 'retraites', label: '👴 Spéciale retraités' },
        ],
        default: 'all',
      },
      {
        key: 'budget',
        label: 'Budget (M€)',
        type: 'number',
        min: 50,
        max: 3000,
        step: 50,
        default: 300,
      },
      {
        key: 'formation',
        label: 'Formation',
        type: 'select',
        options: [
          { value: '4-3-3', label: '4-3-3 (MDC · 2 MC)' },
          { value: '4-3-3-moc', label: '4-3-3 (MDC · MC · MOC)' },
          { value: '4-2-3-1', label: '4-2-3-1' },
          { value: '4-4-2', label: '4-4-2 à plat' },
          { value: '4-4-2-losange', label: '4-4-2 losange' },
          { value: '4-5-1', label: '4-5-1' },
          { value: '3-5-2', label: '3-5-2' },
          { value: '3-4-3', label: '3-4-3' },
          { value: '5-3-2', label: '5-3-2' },
        ],
        default: '4-3-3',
      },
      { key: 'time', label: 'Temps / offre secrète', type: 'select', options: timeOptions([10, 15, 20, 30]), default: '15' },
      { key: 'blind', label: '🙈 À l’aveugle (suivants cachés, ratés possibles)', type: 'boolean', default: false },
      { key: 'lastPaid', label: '💶 Le dernier footballeur est payant', type: 'boolean', default: false },
    ],
  },

};

export const GAME_IDS = Object.keys(GAME_CATALOG) as GameId[];

export function defaultSettings(id: GameId): GameSettings {
  const out: GameSettings = {};
  for (const f of GAME_CATALOG[id].settings) out[f.key] = f.default;
  return out;
}

/** Nettoie des réglages venant du client (bornes, options valides…). */
export function sanitizeSettings(id: GameId, raw: unknown): GameSettings {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: GameSettings = {};
  for (const f of GAME_CATALOG[id].settings) {
    const v = input[f.key];
    let value: SettingValue = f.default;
    if (f.type === 'number') {
      const n = Number(v);
      if (Number.isFinite(n)) value = Math.min(f.max, Math.max(f.min, Math.round(n)));
    } else if (f.type === 'select') {
      if (typeof v === 'string' && f.options.some((o) => o.value === v)) value = v;
    } else if (typeof v === 'boolean') {
      value = v;
    }
    out[f.key] = value;
  }
  return out;
}
