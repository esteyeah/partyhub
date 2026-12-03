import { LIST_QUESTIONS, type ListQuestion } from '@content/lists';
import type { GameAction, ListView } from '@shared/types';
import { freshOrder, remember } from '../../utils/history';
import { levenshtein, normalize, tolerance } from '../../utils/fuzzy';
import { GameModule } from '../GameModule';
import { ANECDOTES } from '@content/anecdotes';
import { kidsLists } from '@content/kids';

type Settings = { rounds: number; time: string; malus?: string; kids?: boolean };

const INTRO_MS = 3000;
const REVEAL_MS = 10000;
const MAX_ANSWERS = 60;
export const POINTS = 100;
export const UNIQUE_BONUS = 50;

interface Group {
  key: string;
  label: string;
  /** Réponse de la liste connue (validée d'office) */
  known: boolean;
  valid: boolean;
  by: string[];
}

/**
 * Cite-en un max : chacun tape un maximum de réponses pendant le chrono,
 * puis l'hôte valide ou refuse chaque réponse (celles de la liste sont validées d'office).
 * 100 pts par bonne réponse, +50 si on est le seul à l'avoir trouvée.
 */
export class ListGame extends GameModule<Settings> {
  readonly gameId = 'list' as const;
  private questions: ListQuestion[] = [];
  /** Questions imposées (Méli-mélo) */
  preset?: ListQuestion[];
  private index = -1;
  private phase: ListView['phase'] = 'intro';
  private endsAt: number | null = null;
  private answers = new Map<string, string[]>();
  private groups: Group[] = [];
  private gained: Record<string, number> = {};

  start() {
    this.questions = this.preset ?? freshOrder('list', kidsLists(!!this.settings.kids), (q) => q.q).slice(0, this.settings.rounds);
    this.next();
  }

  private q() {
    return this.questions[this.index];
  }

  private next() {
    this.clearTimers();
    this.index++;
    if (this.index >= this.questions.length) return this.ctx.finish();
    remember('list', this.q().q);
    this.answers.clear();
    this.groups = [];
    this.gained = {};
    this.phase = 'intro';
    this.endsAt = this.now() + INTRO_MS;
    this.setTimer(INTRO_MS, () => this.startQuestion());
    this.ctx.sync();
  }

  private startQuestion() {
    this.phase = 'question';
    const ms = Number(this.settings.time) * 1000;
    this.endsAt = this.now() + ms;
    this.setTimer(ms, () => this.startValidation());
    this.ctx.sync();
  }

  /** Réponse connue correspondante (tolérance aux fautes) */
  private knownMatch(text: string): string | null {
    const n = normalize(text);
    if (!n) return null;
    for (const a of this.q().answers) {
      const variants = a.split('|');
      for (const v of variants) {
        const nv = normalize(v);
        if (nv === n || levenshtein(nv, n) <= tolerance(nv.length)) return variants[0];
      }
    }
    return null;
  }

  private startValidation() {
    this.clearTimers();
    const groups = new Map<string, Group>();
    for (const [pid, list] of this.answers) {
      for (const text of list) {
        const known = this.knownMatch(text);
        const key = known ? `k:${normalize(known)}` : `u:${normalize(text)}`;
        let g = groups.get(key);
        if (!g) {
          g = { key, label: known ?? text, known: !!known, valid: !!known, by: [] };
          groups.set(key, g);
        }
        if (!g.by.includes(pid)) g.by.push(pid);
      }
    }
    // Les réponses à valider d'abord, puis les plus citées
    this.groups = [...groups.values()].sort((a, b) => Number(a.known) - Number(b.known) || b.by.length - a.by.length);
    this.phase = 'validate';
    this.endsAt = null;
    if (!this.groups.length) return this.reveal();
    this.ctx.sync();
  }

  private reveal() {
    this.clearTimers();
    this.gained = {};
    const malus = Number(this.settings.malus ?? 0);
    for (const g of this.groups) {
      if (!g.valid) {
        // Option : malus pour chaque réponse refusée
        if (malus) for (const pid of g.by) this.gained[pid] = (this.gained[pid] ?? 0) - malus;
        continue;
      }
      for (const pid of g.by) this.gained[pid] = (this.gained[pid] ?? 0) + POINTS + (g.by.length === 1 && this.answers.size > 1 ? UNIQUE_BONUS : 0);
    }
    for (const [pid, pts] of Object.entries(this.gained)) if (pts) this.ctx.addScore(pid, pts);
    this.phase = 'reveal';
    this.endsAt = this.now() + REVEAL_MS;
    this.setTimer(REVEAL_MS, () => this.next());
    this.ctx.sync();
  }

  onAction(playerId: string, action: GameAction) {
    if (this.phase === 'question') {
      const list = this.answers.get(playerId) ?? [];
      if (action.type === 'listAdd') {
        const text = String(action.text ?? '').trim().slice(0, 60);
        if (!text || list.length >= MAX_ANSWERS) return;
        // Doublon (même réponse, ou même réponse connue)
        const k = this.knownMatch(text);
        if (list.some((x) => normalize(x) === normalize(text) || (k && this.knownMatch(x) === k))) return;
        this.answers.set(playerId, [...list, text]);
      } else if (action.type === 'listRemove') {
        this.answers.set(playerId, list.filter((x) => x !== action.text));
      } else return;
      this.ctx.sync();
      return;
    }
    if (this.phase === 'validate' && this.ctx.isHost(playerId)) {
      if (action.type === 'listToggle') {
        const g = this.groups.find((x) => x.key === action.key);
        if (g) g.valid = !g.valid;
        this.ctx.sync();
      } else if (action.type === 'listConfirm') this.reveal();
    }
  }

  skip() {
    if (this.phase === 'intro') this.startQuestion();
    else if (this.phase === 'question') this.startValidation();
    else if (this.phase === 'validate') this.reveal();
    else this.next();
  }

  view(playerId: string): ListView {
    const q = this.q();
    const show = this.phase !== 'intro';
    const valid = new Set(this.groups.filter((g) => g.valid).map((g) => normalize(g.label)));
    return {
      kind: 'list',
      gameId: 'list',
      phase: this.phase,
      round: Math.max(1, this.index + 1),
      totalRounds: this.questions.length,
      endsAt: this.endsAt,
      durationMs: this.phase === 'intro' ? INTRO_MS : this.phase === 'reveal' ? REVEAL_MS : Number(this.settings.time) * 1000,
      question: show && q ? q.q : null,
      mine: this.answers.get(playerId) ?? [],
      counts: Object.fromEntries([...this.ctx.players()].map((p) => [p.id, this.answers.get(p.id)?.length ?? 0])),
      groups: this.phase === 'validate' || this.phase === 'reveal' ? this.groups.map(({ key, label, known, valid, by }) => ({ key, label, known, valid, by })) : [],
      gained: this.gained,
      malus: Number(this.settings.malus ?? 0),
      anecdote: this.phase === 'reveal' && q ? ANECDOTES[q.q] : undefined,
      missed:
        this.phase === 'reveal' && q
          ? q.answers.map((a) => a.split('|')[0]).filter((a) => !valid.has(normalize(a))).sort(() => Math.random() - 0.5).slice(0, 12)
          : [],
    };
  }
}
