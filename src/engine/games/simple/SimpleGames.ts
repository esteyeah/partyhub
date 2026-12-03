import { EMOJI_CATEGORY_LABELS, EMOJI_ITEMS, type EmojiItem } from '@content/emoji';
import { GEO_ITEMS, type GeoItem } from '@content/geo';
import { TRUEFALSE_ITEMS, type TrueFalseItem } from '@content/truefalse';
import { WORD_ITEMS, type WordItem } from '@content/words';
import type { SimpleExtra, SimplePrompt } from '@shared/types';
import { fuzzyMatch } from '../../utils/fuzzy';
import { sample, shuffle } from '../../utils/random';
import { speedPoints } from '../GameModule';
import { RoundGame, type RoundSpec } from '../RoundGame';
import { resolveWikiImages } from '../pixel/wikiImages';

type Settings = { rounds: number; time: string; mode?: string; kids?: boolean };
type Spec = RoundSpec<SimplePrompt, SimpleExtra>;

const kidsPool = <T extends { kids?: boolean }>(all: readonly T[], kids?: boolean) => (kids ? all.filter((x) => x.kids) : [...all]);
const bonus = (order: number) => (order === 0 ? 150 : order === 1 ? 75 : order === 2 ? 25 : 0);
const textInput = (placeholder: string, label: string) => ({ kind: 'text' as const, placeholder, keys: [{ key: 'answer', label }] });

/** Choix multiples : la bonne réponse + 3 autres tirées dans `others` (sans doublon) */
function qcm(answer: string, others: string[]) {
  const choices = shuffle([answer, ...sample([...new Set(others.filter((o) => o !== answer))], 3)]);
  return { input: { kind: 'choice' as const, choices, layout: 'grid' as const }, correctIndex: choices.indexOf(answer) };
}

/* ---------------- 🗺️ Où c'est ? ---------------- */

type GeoRound = GeoItem & { image: string };

export class GeoGame extends RoundGame<GeoRound, SimplePrompt, SimpleExtra, Settings> {
  readonly gameId = 'geo' as const;
  protected historyId(item: unknown) {
    return (item as GeoItem).place;
  }

  protected async prepare(): Promise<GeoRound[]> {
    const picked = this.fresh(kidsPool(GEO_ITEMS, this.settings.kids)).slice(0, this.settings.rounds + 6);
    const images = await resolveWikiImages(picked.map((g) => g.wiki));
    return picked.filter((g) => images.has(g.wiki)).map((g) => ({ ...g, image: images.get(g.wiki)! })).slice(0, this.settings.rounds);
  }

  protected buildRound(g: GeoRound): Spec {
    const time = Number(this.settings.time) * 1000;
    const base = {
      prompt: { label: '🗺️ Où c’est ?', question: 'Dans quel pays se trouve ce lieu ?', image: g.image },
      answer: g.country,
      extra: { note: g.city ? `${g.place} — ${g.city}` : g.place, image: g.image },
    };
    if (this.settings.mode === 'libre') return { ...base, input: textInput('Pays…', 'Pays'), durationMs: Math.max(time, 20_000) };
    return { ...base, ...qcm(g.country, GEO_ITEMS.map((x) => x.country)), durationMs: time };
  }

  protected matchText(g: GeoRound, guess: string, remaining: string[]) {
    if (!remaining.includes('answer')) return { found: [], close: false };
    const r = fuzzyMatch(guess, [g.country]);
    return { found: r === 'exact' ? ['answer'] : [], close: r === 'close' };
  }

  protected textPoints(_k: string, ms: number, order: number, spec: Spec) {
    return speedPoints(ms, spec.durationMs) + bonus(order);
  }
}

/* ---------------- 😀 Devine avec des emojis ---------------- */

export class EmojiGame extends RoundGame<EmojiItem, SimplePrompt, SimpleExtra, Settings> {
  readonly gameId = 'emoji' as const;
  protected historyId(item: unknown) {
    return (item as EmojiItem).answer;
  }

  protected prepare() {
    return this.fresh(kidsPool(EMOJI_ITEMS, this.settings.kids)).slice(0, this.settings.rounds);
  }

  protected buildRound(e: EmojiItem): Spec {
    const time = Number(this.settings.time) * 1000;
    const base = {
      prompt: { label: EMOJI_CATEGORY_LABELS[e.cat], question: 'Que représentent ces emojis ?', emoji: e.e },
      answer: e.answer,
    };
    if (this.settings.mode === 'libre') return { ...base, input: textInput('Ta réponse…', 'Réponse'), durationMs: Math.max(time, 25_000) };
    return { ...base, ...qcm(e.answer, EMOJI_ITEMS.filter((x) => x.cat === e.cat).map((x) => x.answer)), durationMs: time };
  }

  protected matchText(e: EmojiItem, guess: string, remaining: string[]) {
    if (!remaining.includes('answer')) return { found: [], close: false };
    const r = fuzzyMatch(guess, [e.answer, ...(e.aliases ?? [])]);
    return { found: r === 'exact' ? ['answer'] : [], close: r === 'close' };
  }

  protected textPoints(_k: string, ms: number, order: number, spec: Spec) {
    return speedPoints(ms, spec.durationMs) + bonus(order);
  }
}

/* ---------------- ✅ Vrai ou faux ---------------- */

export class TrueFalseGame extends RoundGame<TrueFalseItem, SimplePrompt, SimpleExtra, Settings> {
  readonly gameId = 'truefalse' as const;
  protected historyId(item: unknown) {
    return (item as TrueFalseItem).s;
  }

  protected prepare() {
    return this.fresh(kidsPool(TRUEFALSE_ITEMS, this.settings.kids)).slice(0, this.settings.rounds);
  }

  protected buildRound(t: TrueFalseItem): Spec {
    return {
      prompt: { label: '✅ Vrai ou faux ?', question: 'Vrai ou faux ?', statement: t.s },
      input: { kind: 'choice', choices: ['✅ Vrai', '❌ Faux'], layout: 'grid' },
      correctIndex: t.v ? 0 : 1,
      answer: t.v ? '✅ Vrai' : '❌ Faux',
      extra: { note: t.why },
      durationMs: Number(this.settings.time) * 1000,
    };
  }
}

/* ---------------- 🔤 Le mot mystère ---------------- */

const isLetter = (c: string) => /\p{L}|\p{N}/u.test(c);

export class WordGame extends RoundGame<WordItem, SimplePrompt, SimpleExtra, Settings> {
  readonly gameId = 'word' as const;
  protected historyId(item: unknown) {
    return (item as WordItem).w;
  }

  protected prepare() {
    return this.fresh(kidsPool(WORD_ITEMS, this.settings.kids)).slice(0, this.settings.rounds);
  }

  protected buildRound(w: WordItem): Spec {
    const durationMs = Number(this.settings.time) * 1000;
    const letters = [...w.w.toUpperCase()];
    const idx = letters.map((c, i) => (isLetter(c) ? i : -1)).filter((i) => i >= 0);
    // Toutes les lettres sauf une se dévoilent sur 90 % du temps
    const order = shuffle(idx).slice(0, Math.max(1, idx.length - 1));
    const stepMs = Math.round((durationMs * 0.9) / (order.length + 1));
    return {
      prompt: { label: w.hint, question: 'Trouve le mot mystère !', word: { letters, order, stepMs } },
      input: textInput('Le mot…', 'Mot'),
      answer: w.w,
      durationMs,
    };
  }

  protected matchText(w: WordItem, guess: string, remaining: string[]) {
    if (!remaining.includes('answer')) return { found: [], close: false };
    const r = fuzzyMatch(guess, [w.w]);
    return { found: r === 'exact' ? ['answer'] : [], close: r === 'close' };
  }

  protected textPoints(_k: string, ms: number, order: number, spec: Spec) {
    // Trouver tôt (peu de lettres visibles) rapporte beaucoup plus
    return speedPoints(ms, spec.durationMs, 1000, 0.15) + bonus(order);
  }
}
