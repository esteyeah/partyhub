'use client';

import { useEffect, useMemo, useState } from 'react';
import { CLOSEST_QUESTIONS } from '@content/closest';
import { DATE_EVENTS } from '@content/dates';
import { MEMES } from '@content/memes';
import { MOVIE_TITLES } from '@content/movietitles';
import { PIXEL_ITEMS } from '@content/pixel';
import { QUIZ_QUESTIONS } from '@content/quiz';
import { WHO_ITEMS } from '@content/whoami';
import { YEAR_TRACKS } from '@content/yeartracks';
import { ORDER_THEMES } from '@content/order';
import { EMOJI_CATEGORY_LABELS, EMOJI_ITEMS } from '@content/emoji';
import { GEO_ITEMS } from '@content/geo';
import { TRUEFALSE_ITEMS } from '@content/truefalse';
import { WORD_ITEMS } from '@content/words';
import {
  KIDS_CLOSEST, KIDS_CLOSEST_EXTRA, KIDS_DATES, KIDS_MOVIES, KIDS_ORDER, KIDS_ORDER_EXCLUDE, KIDS_PIXEL, KIDS_QUIZ, KIDS_QUIZ_KEEP, KIDS_WHO, kidsLists,
} from '@content/kids';
import { resolvePreview } from '@/engine/games/blindtest/itunes';
import { resolveWikiImages } from '@/engine/games/pixel/wikiImages';
import { Logo } from '@/components/Logo';

/**
 * Mode animateur : un seul téléphone. Celui qui le tient pose les questions à voix haute,
 * voit la réponse, avance à son rythme (pas de chrono) et compte les points des autres.
 */

interface Card {
  label: string;
  question: string;
  /** Indices dévoilés un par un (Qui suis-je) */
  clues?: string[];
  choices?: string[];
  answer: string;
  note?: string;
  audio?: { artist: string; title: string };
  image?: string;
  /** Liste affichée avec la réponse (classement, exemples de réponses) */
  list?: string[];
  numbered?: boolean;
  /** Photo affichée nette (Où c'est ?) */
  clear?: boolean;
  /** Mot mystère : lettres et ordre de dévoilement */
  word?: { letters: string[]; order: number[] };
}

type Mode = 'mix' | 'quiz' | 'closest' | 'dates' | 'whoami' | 'movietitle' | 'memes' | 'blindyear' | 'pixel' | 'list' | 'order' | 'geo' | 'emoji' | 'truefalse' | 'word';

const MODES: { id: Mode; emoji: string; name: string; hint: string }[] = [
  { id: 'mix', emoji: '🎲', name: 'Méli-mélo', hint: 'Un peu de tous les jeux, au hasard' },
  { id: 'quiz', emoji: '🧠', name: 'Quiz', hint: 'Lis la question et les 4 réponses' },
  { id: 'closest', emoji: '🎯', name: 'Au plus proche', hint: 'Chacun annonce un nombre, le plus proche gagne' },
  { id: 'dates', emoji: '🏛️', name: 'Devine la date', hint: 'Chacun annonce une année' },
  { id: 'whoami', emoji: '🕵️', name: 'Qui suis-je ?', hint: 'Lis les indices un par un' },
  { id: 'movietitle', emoji: '🎞️', name: 'Devine le film', hint: 'Lis le titre québécois / étranger' },
  { id: 'memes', emoji: '💬', name: 'Complète la phrase', hint: 'Lis le début de la réplique' },
  { id: 'blindyear', emoji: '🎵', name: 'Blind test', hint: 'Fais écouter l’extrait : titre, artiste ou année' },
  { id: 'pixel', emoji: '🔍', name: 'Devine l’image', hint: 'Montre l’image floue, puis défloute' },
  { id: 'geo', emoji: '🗺️', name: 'Où c’est ?', hint: 'Montre la photo : dans quel pays ?' },
  { id: 'emoji', emoji: '😀', name: 'Emojis', hint: 'Montre les emojis, ils devinent' },
  { id: 'truefalse', emoji: '✅', name: 'Vrai ou faux', hint: 'Lis l’affirmation, chacun vote' },
  { id: 'word', emoji: '🔤', name: 'Mot mystère', hint: 'Dévoile les lettres une à une' },
  { id: 'list', emoji: '📝', name: 'Cite-en un max', hint: 'Chacun cite un max de réponses, tu valides' },
  { id: 'order', emoji: '🔢', name: 'Classe 7', hint: 'Lis les 7 propositions, ils les classent' },
];

function shuffle<T>(a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const fmt = (v: number) => v.toLocaleString('fr-FR', { maximumFractionDigits: 3 });

/** Thèmes proposés pour chaque jeu (« all » = tout) */
const THEMES: Partial<Record<Mode, { id: string; label: string }[]>> = {
  quiz: [{ id: 'all', label: 'Tout' }, { id: 'culture', label: '🌍 Culture G' }, { id: 'foot', label: '⚽ Foot' }, { id: 'enigme', label: '🧩 Énigmes' }, { id: 'piege', label: '🪤 Pièges' }],
  dates: [{ id: 'all', label: 'Tout' }, { id: 'histoire', label: '🏛️ Histoire' }, { id: 'culture', label: '🎭 Culture' }],
  whoami: [{ id: 'all', label: 'Tout' }, { id: 'perso', label: '⭐ Personnalités' }, { id: 'fiction', label: '🦸 Fiction' }, { id: 'oeuvre', label: '🎨 Œuvres' }, { id: 'hard', label: '🔥 Difficile' }],
  movietitle: [{ id: 'all', label: 'Tout' }, { id: 'qc', label: '🇨🇦 Québécois' }, { id: 'en', label: '🇬🇧 Titres originaux' }, { id: 'es', label: '🇪🇸 Espagnol' }],
  emoji: [{ id: 'all', label: 'Tout' }, ...Object.entries(EMOJI_CATEGORY_LABELS).map(([id, label]) => ({ id, label }))],
  memes: [{ id: 'all', label: 'Tout' }, { id: 'quotes', label: '💬 Répliques' }, { id: 'sequels', label: '🎞️ Suites de films' }],
  blindyear: [{ id: 'all', label: 'Tout' }, { id: 'fr', label: '🇫🇷 Francophone' }, { id: 'inter', label: '🌎 International' }, { id: 'old', label: '📼 Avant 2000' }, { id: 'new', label: '📱 Depuis 2000' }],
  pixel: [{ id: 'all', label: 'Tout' }, { id: 'celeb', label: '⭐ Célébrités' }, { id: 'game', label: '🎮 Jeux vidéo' }, { id: 'film', label: '🎬 Films' }, { id: 'serie', label: '📺 Séries' }],
};

function buildDeck(mode: Mode, theme = 'all', kids = false): Card[] {
  const all = theme === 'all';
  switch (mode) {
    case 'mix': {
      // Méli-mélo : on pioche dans chaque jeu à tour de rôle, dans le désordre
      const decks = (['quiz', 'closest', 'dates', 'whoami', 'movietitle', 'memes', 'blindyear', 'pixel', 'list', 'order', 'geo', 'emoji', 'truefalse', 'word'] as Mode[]).map((m) => buildDeck(m, 'all', kids));
      const out: Card[] = [];
      while (decks.some((d) => d.length)) for (const d of shuffle(decks)) if (d.length) out.push(d.shift()!);
      return out;
    }
    case 'quiz':
      return shuffle((kids ? [...QUIZ_QUESTIONS.filter((q) => KIDS_QUIZ_KEEP.has(q.question)), ...KIDS_QUIZ] : QUIZ_QUESTIONS).filter((q) => all || (theme === 'foot' ? q.theme === 'foot' : q.category === theme))).map((q) => ({
        label: q.category === 'enigme' ? '🧩 Énigme' : '🧠 Quiz',
        question: q.question,
        choices: q.category === 'enigme' ? undefined : q.choices,
        answer: q.choices[q.answer],
        note: q.explanation,
      }));
    case 'closest':
      return shuffle(kids ? [...CLOSEST_QUESTIONS.filter((q) => KIDS_CLOSEST.has(q.q)), ...KIDS_CLOSEST_EXTRA] : CLOSEST_QUESTIONS).map((q) => ({ label: '🎯 Au plus proche', question: q.q, answer: fmt(q.answer) + (q.unit ? ` ${q.unit}` : '') }));
    case 'dates':
      return shuffle(DATE_EVENTS.filter((e) => (!kids || KIDS_DATES.has(e.text)) && (all || e.cat === theme))).map((e) => ({ label: e.cat === 'histoire' ? '🏛️ Histoire' : '🎭 Culture', question: `${e.text} : en quelle année ?`, answer: String(e.year) }));
    case 'whoami':
      return shuffle(WHO_ITEMS.filter((w) => (!kids || KIDS_WHO.has(w.name)) && (all || (theme === 'hard' ? w.hard : w.cat === theme)))).map((w) => ({ label: '🕵️ Qui suis-je ?', question: 'Qui suis-je ?', clues: w.clues, answer: w.name }));
    case 'movietitle':
      return shuffle(MOVIE_TITLES.filter((m) => (!kids || KIDS_MOVIES.has(m.answer)) && (all || m.lang === theme))).map((m) => ({
        label: m.lang === 'qc' ? '🇨🇦 Titre québécois' : m.lang === 'es' ? '🇪🇸 Titre espagnol' : '🇬🇧 Titre original',
        question: `« ${m.foreign} »`,
        answer: m.answer,
        note: `Sorti en ${m.year}`,
      }));
    case 'memes':
      return shuffle(MEMES.filter((m) => (!kids || m.kind === 'sequel') && (all || (theme === 'sequels' ? m.kind === 'sequel' : m.kind !== 'sequel')))).map((m) => ({
        label: m.kind === 'sequel' ? '🎞️ Quelle est la suite ?' : '💬 Complète la phrase',
        question: m.text,
        choices: m.choices,
        answer: m.choices[m.answer],
        note: m.source,
      }));
    case 'blindyear':
      return shuffle(
        YEAR_TRACKS.filter((t) => all || (theme === 'fr' ? t.fr : theme === 'inter' ? !t.fr : theme === 'old' ? t.year < 2000 : t.year >= 2000)),
      ).map((t) => ({
        label: '🎵 Blind test',
        question: 'Titre, artiste… et année ?',
        answer: `${t.title} — ${t.artist}`,
        note: `Sorti en ${t.year}`,
        audio: { artist: t.artist, title: t.title },
      }));
    case 'pixel':
      return shuffle(PIXEL_ITEMS.filter((p) => (!kids || KIDS_PIXEL.has(p.name)) && (all || p.cat === theme))).map((p) => ({ label: '🔍 Devine l’image', question: 'Qui ou qu’est-ce que c’est ?', answer: p.name, image: `wiki:${p.wiki}` }));
    case 'geo':
      return shuffle(GEO_ITEMS.filter((g) => !kids || g.kids)).map((g) => ({
        label: '🗺️ Où c’est ?',
        question: 'Dans quel pays se trouve ce lieu ?',
        answer: g.country,
        note: g.city ? `${g.place} — ${g.city}` : g.place,
        image: `wiki:${g.wiki}`,
        clear: true,
      }));
    case 'emoji':
      return shuffle(EMOJI_ITEMS.filter((e) => (!kids || e.kids) && (all || e.cat === theme))).map((e) => ({
        label: `😀 ${EMOJI_CATEGORY_LABELS[e.cat]}`,
        question: e.e,
        answer: e.answer,
      }));
    case 'truefalse':
      return shuffle(TRUEFALSE_ITEMS.filter((t) => !kids || t.kids)).map((t) => ({
        label: '✅ Vrai ou faux ?',
        question: t.s,
        choices: ['✅ Vrai', '❌ Faux'],
        answer: t.v ? '✅ Vrai' : '❌ Faux',
        note: t.why,
      }));
    case 'word':
      return shuffle(WORD_ITEMS.filter((w) => !kids || w.kids)).map((w) => {
        const letters = [...w.w.toUpperCase()];
        const order = shuffle(letters.map((c, i) => (/\p{L}|\p{N}/u.test(c) ? i : -1)).filter((i) => i >= 0));
        return { label: `🔤 ${w.hint}`, question: 'Trouve le mot mystère !', answer: w.w, word: { letters, order } };
      });
    case 'list':
      return shuffle(kidsLists(kids)).map((q) => ({
        label: '📝 Cite-en un max',
        question: q.q,
        answer: `${q.answers.length} réponses connues — exemples :`,
        list: shuffle(q.answers.map((a) => a.split('|')[0])),
      }));
    case 'order':
      return shuffle(kids ? [...ORDER_THEMES.filter((t) => !t.rare && !KIDS_ORDER_EXCLUDE.has(t.id)), ...KIDS_ORDER] : ORDER_THEMES).map((t) => {
        // 7 propositions aux valeurs toutes différentes
        const seen = new Set<string | number>();
        const items = shuffle(t.items).filter((x) => (seen.has(x.value) ? false : (seen.add(x.value), true))).slice(0, 7);
        const sorted = [...items].sort((a, b) => {
          const c = typeof a.value === 'number' && typeof b.value === 'number' ? a.value - b.value : String(a.value).localeCompare(String(b.value), 'fr');
          return t.dir === 'asc' ? c : -c;
        });
        return {
          label: '🔢 Classe 7',
          question: t.q,
          choices: items.map((x) => x.label),
          answer: `${t.top} → ${t.bottom}`,
          list: sorted.map((x) => (x.show ? `${x.label} (${x.show})` : x.label)),
          numbered: true,
        };
      });
  }
}

export default function AnimateurPage() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [theme, setTheme] = useState('all');
  const [deck, setDeck] = useState<Card[]>([]);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [clue, setClue] = useState(1);
  const [players, setPlayers] = useState<{ name: string; score: number }[]>([]);
  const [newName, setNewName] = useState('');
  const [kids, setKids] = useState(false);

  const card = deck[i];

  const start = (m: Mode, t = 'all') => {
    setMode(m);
    setTheme(t);
    setDeck(buildDeck(m, t, kids));
    setI(0);
    setShown(false);
    setClue(1);
  };
  const go = (d: number) => {
    setI((x) => Math.max(0, Math.min(deck.length - 1, x + d)));
    setShown(false);
    setClue(1);
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-5">
      <div className="mb-5 flex items-center justify-between">
        <Logo />
        {mode && (
          <button onClick={() => setMode(null)} className="rounded-xl px-3 py-1.5 text-sm text-zinc-400 hover:bg-white/10 hover:text-white">
            ← Jeux
          </button>
        )}
      </div>

      {!mode ? (
        <div className="space-y-4">
          <div className="panel p-5">
            <h1 className="text-2xl font-black">🎤 Mode animateur</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Un seul téléphone : tu poses les questions à voix haute aux autres, tu vois la réponse, pas de chrono. Les autres ne touchent pas l’écran !
            </p>
          </div>
          <button
            onClick={() => setKids((k) => !k)}
            className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left font-bold transition ${kids ? 'bg-emerald-500/20 ring-1 ring-emerald-400/50' : 'bg-white/[0.05]'}`}
          >
            <span>
              👶 Mode −14 ans
              <span className="block text-xs font-normal text-zinc-400">Questions et références adaptées aux enfants</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-xs ${kids ? 'bg-emerald-500 text-black' : 'bg-white/10 text-zinc-400'}`}>{kids ? 'Activé' : 'Désactivé'}</span>
          </button>
          <div className="grid grid-cols-2 gap-3">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => start(m.id)} className="panel p-4 text-left transition hover:-translate-y-0.5 hover:bg-white/[0.06]">
                <div className="text-3xl">{m.emoji}</div>
                <div className="mt-1 font-bold">{m.name}</div>
                <div className="text-xs text-zinc-500">{m.hint}</div>
              </button>
            ))}
          </div>
          <Scores players={players} setPlayers={setPlayers} newName={newName} setNewName={setNewName} />
        </div>
      ) : card ? (
        <div className="space-y-4">
          {THEMES[mode] && (
            <div className="flex flex-wrap gap-2">
              {THEMES[mode]!.map((t) => (
                <button
                  key={t.id}
                  onClick={() => start(mode, t.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${theme === t.id ? 'bg-fuchsia-500/30 text-white ring-1 ring-fuchsia-400/60' : 'bg-white/[0.05] text-zinc-400'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{card.label}</span>
            <span className="font-mono">
              {i + 1}/{deck.length}
            </span>
          </div>

          <div className="panel space-y-4 p-5">
            {card.image && <PixelImage key={card.image} wiki={card.image.slice(5)} sharp={shown || !!card.clear} onMissing={() => setDeck((d) => d.filter((c) => c !== card))} />}
            {card.audio && <Audio key={card.answer} {...card.audio} />}
            <h2 className={`font-black leading-snug ${card.label.startsWith('😀') ? 'text-center text-6xl tracking-widest' : 'text-2xl'}`}>{card.question}</h2>
            {card.word && (
              <>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {card.word.letters.map((c, k) => {
                    if (!/\p{L}|\p{N}/u.test(c)) return <span key={k} className="w-3 text-center text-2xl font-black text-zinc-500">{c === ' ' ? '' : c}</span>;
                    const visible = shown || card.word!.order.slice(0, clue - 1).includes(k);
                    return (
                      <span key={k} className={`flex h-11 w-9 items-center justify-center rounded-lg text-2xl font-black ${visible ? 'bg-amber-400/25 text-amber-100' : 'bg-white/[0.07] text-zinc-600'}`}>
                        {visible ? c : '_'}
                      </span>
                    );
                  })}
                </div>
                {!shown && clue - 1 < card.word.order.length && (
                  <button onClick={() => setClue((c) => c + 1)} className="w-full rounded-xl bg-amber-500/20 py-2 font-bold text-amber-200">
                    Dévoiler une lettre ({clue - 1}/{card.word.order.length})
                  </button>
                )}
              </>
            )}
            {card.clues && (
              <ol className="space-y-2">
                {card.clues.slice(0, shown ? card.clues.length : clue).map((c, k) => (
                  <li key={k} className="flex gap-3 rounded-xl bg-white/[0.04] px-3 py-2">
                    <span className="font-mono font-black text-amber-300">{k + 1}</span>
                    {c}
                  </li>
                ))}
              </ol>
            )}
            {card.clues && !shown && clue < card.clues.length && (
              <button onClick={() => setClue((c) => c + 1)} className="w-full rounded-xl bg-amber-500/20 py-2 font-bold text-amber-200">
                Indice suivant ({clue + 1}/{card.clues.length})
              </button>
            )}
            {card.choices && (
              <div className="grid grid-cols-2 gap-2">
                {card.choices.map((c, k) => (
                  <div key={k} className={`rounded-xl px-3 py-2 text-sm font-semibold ${shown && c === card.answer ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50' : 'bg-white/[0.05]'}`}>
                    {String.fromCharCode(65 + k)}. {c}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Réponse : visible par l'animateur (bandeau discret, à toucher pour l'afficher en grand) */}
          <button onClick={() => setShown((s) => !s)} className={`w-full rounded-2xl p-4 text-left transition ${shown ? 'bg-emerald-500/15 ring-1 ring-emerald-400/40' : 'bg-white/[0.04]'}`}>
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{shown ? 'Réponse (touchée pour cacher)' : 'Réponse pour toi (touche pour l’afficher en grand)'}</div>
            <div className={`mt-1 font-black ${shown ? 'text-2xl text-emerald-200' : 'text-base text-zinc-300'}`}>{card.answer}</div>
            {card.note && <div className="text-sm text-zinc-400">{card.note}</div>}
            {card.list && (
              <div className={`mt-2 ${card.numbered ? 'space-y-1' : 'flex flex-wrap gap-1.5'}`}>
                {card.list.map((x, k) =>
                  card.numbered ? (
                    <div key={k} className="text-sm text-zinc-200">
                      <span className="mr-2 font-mono font-black text-amber-300">{k + 1}.</span>
                      {x}
                    </div>
                  ) : (
                    <span key={k} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300">
                      {x}
                    </span>
                  ),
                )}
              </div>
            )}
          </button>

          <div className="flex gap-3">
            <button disabled={i === 0} onClick={() => go(-1)} className="flex-1 rounded-2xl bg-white/[0.06] py-3 font-bold disabled:opacity-30">
              ← Précédente
            </button>
            <button onClick={() => go(1)} className="flex-[2] rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-3 font-bold">
              Suivante →
            </button>
          </div>

          <Scores players={players} setPlayers={setPlayers} newName={newName} setNewName={setNewName} compact />
        </div>
      ) : (
        <div className="panel p-6 text-center text-zinc-400">
          Aucune question pour ce thème.{' '}
          <button onClick={() => start(mode, 'all')} className="font-bold text-fuchsia-300">
            Tout afficher
          </button>
        </div>
      )}
    </main>
  );
}

function Scores({
  players,
  setPlayers,
  newName,
  setNewName,
  compact,
}: {
  players: { name: string; score: number }[];
  setPlayers: (f: (p: { name: string; score: number }[]) => { name: string; score: number }[]) => void;
  newName: string;
  setNewName: (s: string) => void;
  compact?: boolean;
}) {
  const sorted = useMemo(() => players.map((p, k) => ({ ...p, k })).sort((a, b) => b.score - a.score), [players]);
  return (
    <div className="panel p-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">🏆 Points des joueurs</h3>
      <ul className="space-y-1.5">
        {sorted.map((p) => (
          <li key={p.k} className="flex items-center gap-2">
            <span className="flex-1 truncate font-semibold">{p.name}</span>
            <button onClick={() => setPlayers((ps) => ps.map((x, k) => (k === p.k ? { ...x, score: x.score - 1 } : x)))} className="h-8 w-8 rounded-lg bg-white/10 font-bold">
              −
            </button>
            <span className="w-8 text-center font-mono font-black">{p.score}</span>
            <button onClick={() => setPlayers((ps) => ps.map((x, k) => (k === p.k ? { ...x, score: x.score + 1 } : x)))} className="h-8 w-8 rounded-lg bg-emerald-500/30 font-bold">
              +
            </button>
          </li>
        ))}
      </ul>
      {(!compact || players.length === 0) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            setPlayers((ps) => [...ps, { name: newName.trim().slice(0, 20), score: 0 }]);
            setNewName('');
          }}
          className="mt-2 flex gap-2"
        >
          <input className="input text-sm" placeholder="Ajouter un joueur (facultatif)" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button className="rounded-xl bg-white/10 px-3 text-sm font-bold">+</button>
        </form>
      )}
    </div>
  );
}

function Audio({ artist, title }: { artist: string; title: string }) {
  const [src, setSrc] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    resolvePreview(artist, title).then((r) => setSrc(r?.previewUrl ?? null));
  }, [artist, title]);
  if (src === undefined) return <p className="text-sm text-zinc-500">Chargement de l’extrait…</p>;
  if (src === null) return <p className="text-sm text-rose-300">Extrait introuvable, passe à la suivante.</p>;
  return <audio src={src} controls autoPlay className="w-full" />;
}

function PixelImage({ wiki, sharp, onMissing }: { wiki: string; sharp: boolean; onMissing: () => void }) {
  const [src, setSrc] = useState<string | null | undefined>(undefined);
  const [step, setStep] = useState(0);
  useEffect(() => {
    resolveWikiImages([wiki]).then((m) => setSrc(m.get(wiki) ?? null));
  }, [wiki]);
  useEffect(() => {
    // Image indisponible : la carte est retirée automatiquement
    if (src === null) onMissing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);
  const level = sharp ? 6 : step;
  const blur = [26, 20, 15, 10, 6, 3, 0][level];
  const scale = [3.4, 2.8, 2.3, 1.9, 1.5, 1.2, 1][level];
  if (src === undefined) return <p className="text-sm text-zinc-500">Chargement de l’image…</p>;
  if (src === null) return <p className="text-sm text-zinc-500">Image indisponible, on passe à la suivante…</p>;
  return (
    <div className="space-y-2">
      <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" onError={() => setSrc(null)} className="h-full w-full object-contain transition-all duration-500" style={{ filter: `blur(${blur}px)`, transform: `scale(${scale})` }} />
      </div>
      {!sharp && step < 6 && (
        <button onClick={() => setStep((s) => s + 1)} className="w-full rounded-xl bg-teal-500/20 py-2 font-bold text-teal-200">
          Déflouter un peu ({step + 1}/6)
        </button>
      )}
    </div>
  );
}
