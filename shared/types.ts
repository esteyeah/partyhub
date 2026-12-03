/**
 * Types partagés entre le serveur (Socket.io) et le client (Next.js).
 * Le serveur est la seule source de vérité : le client ne fait qu'afficher
 * les "vues" (snapshots) qu'il reçoit et envoyer des actions.
 */

export type GameId = 'quiz' | 'blindtest' | 'video' | 'rank' | 'pixel' | 'whoami' | 'movietitle' | 'blindyear' | 'dates' | 'mix' | 'auction' | 'closest' | 'eleven' | 'order' | 'list' | 'geo' | 'emoji' | 'truefalse' | 'word';

export type SettingValue = string | number | boolean;
export type GameSettings = Record<string, SettingValue>;

export const PLAYER_COLORS = [
  'violet', 'fuchsia', 'rose', 'orange', 'amber', 'lime', 'emerald', 'cyan', 'sky', 'indigo',
] as const;
export type PlayerColor = (typeof PLAYER_COLORS)[number];

export interface PlayerPublic {
  id: string;
  nickname: string;
  emoji: string;
  color: PlayerColor;
  score: number;
  connected: boolean;
  isHost: boolean;
}

export interface PlaylistItem {
  uid: string;
  gameId: GameId;
  settings: GameSettings;
}

export interface ScoreRow {
  playerId: string;
  score: number;
  previousScore: number;
  rank: number;
  previousRank: number;
  gained: number;
}

export interface HistoryEntry {
  gameId: GameId;
  top: { playerId: string; points: number }[];
}

export type RoomPhase = 'lobby' | 'playing' | 'scoreboard' | 'ended';

export interface GameAvailability {
  available: boolean;
  reason?: string;
}

export interface RoomSnapshot {
  code: string;
  phase: RoomPhase;
  hostId: string;
  players: PlayerPublic[];
  playlist: PlaylistItem[];
  currentIndex: number;
  scoreboard: ScoreRow[] | null;
  history: HistoryEntry[];
  availability: Record<GameId, GameAvailability>;
  maxPlayers: number;
}

export interface SyncPayload {
  room: RoomSnapshot;
  game: AnyGameView | null;
  you: string;
  serverNow: number;
}

/* ------------------------------------------------------------------ */
/* Médias                                                              */
/* ------------------------------------------------------------------ */

/** Un extrait vidéo : YouTube (id + bornes en secondes) ou fichier local (public/clips). */
export type Clip =
  | { type: 'youtube'; id: string; start: number; end: number; maskBottom?: number }
  | { type: 'file'; src: string; start: number; end: number; maskBottom?: number };
/* maskBottom : hauteur (en %) d'un cache noir en bas de l'image, pour masquer une barre avec un pseudo */

/* ------------------------------------------------------------------ */
/* Vue générique des jeux "à manches" (Quiz, Blind Test, Vidéo, Rang)  */
/* ------------------------------------------------------------------ */

export type RoundPhase = 'loading' | 'intro' | 'question' | 'judge' | 'reveal';

export type RoundInput =
  | { kind: 'choice'; choices: string[]; layout: 'grid' | 'ladder' }
  | { kind: 'text'; placeholder: string; keys: { key: string; label: string }[] }
  /** Réponse chiffrée (ex : une année) : une seule proposition, verrouillée */
  | { kind: 'number'; placeholder: string; min: number; max: number; decimals?: boolean }
  /** Remettre des propositions dans l'ordre (jeu « Classe 7 ») */
  | { kind: 'order'; items: string[]; top: string; bottom: string };

export type ProgressStatus = 'waiting' | 'answered' | 'partial' | 'done';

export interface RoundResult {
  playerId: string;
  points: number;
  correct: boolean;
  /** Ce que le joueur a répondu (ex: "Diamant") */
  label?: string;
  ms?: number;
}

export interface FeedItem {
  id: number;
  text: string;
}

export interface RoundGameView<P = unknown, X = unknown> {
  kind: 'round';
  gameId: GameId;
  phase: RoundPhase;
  round: number;
  totalRounds: number;
  endsAt: number | null;
  durationMs: number;
  prompt: P | null;
  input: RoundInput | null;
  progress: Record<string, ProgressStatus>;
  feed: FeedItem[];
  me: {
    locked: boolean;
    choice: number | null;
    found: string[];
    feedback: { type: 'close' | 'wrong' | 'found'; text: string; id: number } | null;
    /** Classement envoyé (indices des propositions, du 1er au dernier) */
    order?: number[];
  };
  /** Chrono affiché seulement pendant les `voteMs` dernières ms (vidéo en cours avant) */
  voteMs?: number;
  /** Le chrono de vote a démarré (l'extrait s'est arrêté) */
  voteStarted?: boolean;
  /** Mode arbitre : la réponse n'est pas connue, l'hôte la choisit après la révélation */
  judged?: boolean;
  /** Mode arbitre : l'hôte a stoppé la vidéo (vote en cours) */
  frozen?: boolean;
  reveal: {
    correctIndex: number | null;
    answer: string;
    stats: number[] | null;
    results: RoundResult[];
    extra: X | null;
    /** Anecdrôle (funny) ou anecdote intéressante */
    anecdote?: { text: string; funny: boolean };
  } | null;
  message?: string;
}

export interface QuizPrompt {
  category: 'culture' | 'enigme' | 'piege';
  categoryLabel: string;
  question: string;
}
export interface QuizExtra {
  explanation?: string;
}

export interface BlindPrompt {
  audioUrl: string;
}
export interface BlindExtra {
  title: string;
  artist: string;
  artwork?: string;
}

export interface VideoPrompt {
  /** Extrait vidéo… */
  clip?: Clip;
  /** …ou réplique à compléter (« Complète la phrase ») */
  quote?: { text: string; source: string };
  question: string;
}
export interface VideoExtra {
  revealClip?: Clip;
  explanation?: string;
  /** Réplique complète, pour « Complète la phrase » */
  fullQuote?: string;
}

export interface RankPrompt {
  game: string;
  clip: Clip;
  context?: string;
}
export interface RankExtra {
  source?: string;
}

export interface PixelPrompt {
  image: string;
  category: 'celeb' | 'game' | 'film' | 'serie';
  categoryLabel: string;
}
export interface WhoPrompt {
  categoryLabel: string;
  clues: string[];
  /** Intervalle entre deux indices */
  clueMs: number;
}
export type WhoExtra = Record<string, never>;

/** Jeux « simples » : Où c'est ?, Emojis, Vrai ou faux, Mot mystère */
export interface SimplePrompt {
  label: string;
  question: string;
  emoji?: string;
  statement?: string;
  image?: string;
  /** Mot mystère : lettres du mot, ordre de dévoilement, intervalle entre deux lettres */
  word?: { letters: string[]; order: number[]; stepMs: number };
}
export interface SimpleExtra {
  note?: string;
  image?: string;
}

export interface MovieTitlePrompt {
  foreign: string;
  flag: string;
  langLabel: string;
}
export interface MovieTitleExtra {
  year: number;
}

export interface BlindYearPrompt {
  audioUrl: string;
}
export interface BlindYearExtra {
  title: string;
  artist: string;
  year: number;
  artwork?: string;
}

export interface DatesPrompt {
  text: string;
  catLabel: string;
}
export interface DatesExtra {
  year: number;
}

/** Méli-mélo : une manche d'un autre jeu, emballée */
export interface OrderPrompt {
  question: string;
}
export interface OrderExtra {
  /** Bon ordre : indices des propositions */
  correct: number[];
  /** Valeur affichée pour chaque proposition (ex : « 613 matchs ») */
  shows: string[];
}

export interface MixPrompt {
  game: GameId;
  inner: unknown;
}
export interface MixExtra {
  inner: unknown;
}

export interface ClosestPrompt {
  question: string;
  unit: string;
}
export interface ClosestExtra {
  answer: number;
  unit?: string;
}

export interface PixelExtra {
  image: string;
}

/* ------------------------------------------------------------------ */
/* Compose ton 11                                                      */
/* ------------------------------------------------------------------ */

export type FootPos = 'GK' | 'DEF' | 'MID' | 'ATT';

export interface Footballer {
  id: string;
  name: string;
  pos: FootPos;
  /** Postes détaillés (GB, DG, DC, DD, MDC, MC, MOC, MG, MD, AG, AD, BU) — le 1er est le poste principal */
  roles: string[];
  nat: string;
  flag: string;
  club: string;
  league: string;
  rating: number;
  age?: number;
  /** Joueur retraité (thème « Spéciale retraités ») */
  retired?: boolean;
  /** Prix fictif en M€ */
  price: number;
}

export interface ElevenSlot {
  pos: FootPos;
  label: string;
  /** Coordonnées en % sur le terrain (0,0 = haut gauche) */
  x: number;
  y: number;
}

/** Équipe d'un joueur, poste par poste (dans l'ordre des slots) */
export interface ElevenTeam {
  picks: (Footballer | null)[];
  spent: number;
}

/** Comment un footballeur a été obtenu */
export type ElevenHow = 'pick' | 'duel' | 'auto' | 'surprise-star' | 'surprise-mid' | 'surprise-flop' | 'broke';

export interface ElevenOutcome {
  playerId: string;
  footballer: Footballer;
  how: ElevenHow;
  price: number;
}

export interface ElevenDuel {
  footballer: Footballer;
  players: string[];
  /** Joueurs ayant déjà répondu (sans dévoiler la réponse) */
  answered: string[];
  /** Réponses dévoilées après le duel */
  answers: Record<string, number | null> | null;
  winner: string | null;
  /** Personne n'a trouvé : tirage au sort */
  byChance: boolean;
  /** Joueurs ayant trouvé au clavier pendant la phase libre */
  found: string[];
  /** Le gagnant a trouvé au clavier */
  byKeyboard: boolean;
}

export interface ElevenTeamResult {
  playerId: string;
  picks: (Footballer | null)[];
  spent: number;
  note: number;
  points: number;
  best: boolean;
}

export interface ElevenView {
  kind: 'eleven';
  gameId: 'eleven';
  /** pick : choix secret · reveal : choix dévoilés · duel : question foot · resolve : attributions · final : notes */
  phase: 'pick' | 'reveal' | 'duel' | 'resolve' | 'final';
  endsAt: number | null;
  durationMs: number;
  formation: string;
  slots: ElevenSlot[];
  slotIndex: number;
  budget: number;
  offers: Footballer[];
  teams: Record<string, ElevenTeam>;
  /** Joueurs ayant fait leur choix pour ce poste */
  picked: string[];
  /** Égalité à 3 ou plus : joueurs qui rechoisissent parmi les footballeurs restants (null sinon) */
  repick: string[] | null;
  me: {
    choice: string | null;
    duelChoice: number | null;
    duelFeedback: { type: 'close' | 'wrong' | 'found'; text: string; id: number } | null;
  };
  /** Duel : d'abord réponse libre au clavier (open), puis 4 propositions (choice) */
  duelStage: 'open' | 'choice';
  /** Choix de chacun, dévoilés après la phase de choix */
  choices: Record<string, string | null> | null;
  duelQuestion: { question: string; choices: string[]; correctIndex: number | null } | null;
  duels: ElevenDuel[];
  outcomes: ElevenOutcome[] | null;
  results: ElevenTeamResult[] | null;
}

/* ------------------------------------------------------------------ */
/* Mercato aux enchères                                                */
/* ------------------------------------------------------------------ */

export interface AuctionSale {
  footballer: Footballer;
  winner: string;
  price: number;
  /** Mode secret : les offres de chacun, dévoilées après la vente */
  bids: Record<string, number> | null;
}

export interface AuctionView {
  kind: 'auction';
  gameId: 'auction';
  mode: 'sealed' | 'open';
  /** bid : enchères en cours · sold : vente conclue · final : notes */
  phase: 'bid' | 'sold' | 'final';
  endsAt: number | null;
  durationMs: number;
  formation: string;
  slots: ElevenSlot[];
  slotIndex: number;
  budget: number;
  teams: Record<string, ElevenTeam>;
  /** Footballeur mis aux enchères */
  current: Footballer | null;
  /** Mode à l'aveugle : les footballeurs suivants sont cachés */
  blind: boolean;
  /** Les autres footballeurs du poste, encore à vendre */
  upcoming: Footballer[];
  /** Joueurs qui n'ont pas encore de footballeur à ce poste (ils peuvent enchérir) */
  bidders: string[];
  /** Mode secret : joueurs ayant déjà fait une offre */
  submitted: string[];
  /** Mode à tour de rôle */
  open: { price: number; leader: string | null; turn: string | null; out: string[]; minRaise: number } | null;
  me: { bid: number | null; maxBid: number };
  lastSale: AuctionSale | null;
  results: ElevenTeamResult[] | null;
}

export interface ListView {
  kind: 'list';
  gameId: 'list';
  /** intro → question (on cite) → validate (l'hôte valide) → reveal (points) */
  phase: 'intro' | 'question' | 'validate' | 'reveal';
  round: number;
  totalRounds: number;
  endsAt: number | null;
  durationMs: number;
  question: string | null;
  /** Mes réponses */
  mine: string[];
  /** Nombre de réponses de chaque joueur */
  counts: Record<string, number>;
  /** Réponses regroupées (validation et révélation) */
  groups: { key: string; label: string; known: boolean; valid: boolean; by: string[] }[];
  gained: Record<string, number>;
  /** Points perdus par réponse refusée (0 = pas de malus) */
  malus: number;
  anecdote?: { text: string; funny: boolean };
  /** Quelques bonnes réponses que personne n'a citées */
  missed: string[];
}

export type AnyGameView = RoundGameView | ElevenView | AuctionView | ListView;

/* ------------------------------------------------------------------ */
/* Actions envoyées par le client                                      */
/* ------------------------------------------------------------------ */

export type GameAction =
  | { type: 'answer'; choice: number }
  | { type: 'guess'; text: string }
  /** Réponse chiffrée (ex : une année) */
  | { type: 'number'; value: number }
  /** Classement : indices des propositions dans l'ordre choisi */
  | { type: 'order'; order: number[] }
  /** Cite-en un max : ajouter / retirer une réponse ; hôte : valider ou refuser, puis confirmer */
  | { type: 'listAdd'; text: string }
  | { type: 'listRemove'; text: string }
  | { type: 'listToggle'; key: string }
  | { type: 'listConfirm' }
  | { type: 'pick'; footballerId: string }
  /** Enchères : offre (montant en M€) ou passer son tour */
  | { type: 'bid'; amount: number }
  | { type: 'pass' }
  /** L'extrait vidéo s'est arrêté chez ce joueur (démarre le chrono de vote) */
  | { type: 'clipEnded' }
  /** Hôte, mode arbitre : stopper la vidéo avant la révélation */
  | { type: 'freeze' }
  /** Hôte, mode arbitre : indiquer la bonne réponse */
  | { type: 'judge'; choice: number };
