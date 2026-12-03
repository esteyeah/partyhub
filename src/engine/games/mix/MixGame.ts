import { RANK_CLIPS } from '@content/rank';
import { defaultSettings } from '@shared/catalog';
import type { GameId, GameSettings, MixExtra, MixPrompt } from '@shared/types';
import { customCounts } from '../../customContent';
import { shuffle } from '../../utils/random';
import { BlindTestGame } from '../blindtest/BlindTestGame';
import { BlindYearGame } from '../blindyear/BlindYearGame';
import { ClosestGame } from '../closest/ClosestGame';
import { DatesGame } from '../dates/DatesGame';
import type { GameContext } from '../GameModule';
import { MovieTitleGame } from '../movietitle/MovieTitleGame';
import { EmojiGame, GeoGame, TrueFalseGame, WordGame } from '../simple/SimpleGames';
import { PixelGame } from '../pixel/PixelGame';
import { QuizGame } from '../quiz/QuizGame';
import { RankGame } from '../rank/RankGame';
import { RoundGame, type ChoiceScore, type RoundSpec } from '../RoundGame';
import { VideoGame } from '../video/VideoGame';
import { WhoAmIGame } from '../whoami/WhoAmIGame';
import { OrderGame } from '../order/OrderGame';
import { ListGame } from '../list/ListGame';
import { LIST_QUESTIONS, type ListQuestion } from '@content/lists';
import { freshOrder } from '../../utils/history';
import type { AnyGameView, GameAction } from '@shared/types';
import { kidsLists } from '@content/kids';

type Settings = { rounds: number; mode: string } & Record<string, string | number | boolean>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRoundGame = RoundGame<any, any, any, any>;
type Ctor = new (ctx: GameContext, settings: never) => AnyRoundGame;

const SUB_GAMES: Partial<Record<GameId, Ctor>> = {
  quiz: QuizGame as unknown as Ctor,
  blindtest: BlindTestGame as unknown as Ctor,
  video: VideoGame as unknown as Ctor,
  pixel: PixelGame as unknown as Ctor,
  whoami: WhoAmIGame as unknown as Ctor,
  movietitle: MovieTitleGame as unknown as Ctor,
  blindyear: BlindYearGame as unknown as Ctor,
  dates: DatesGame as unknown as Ctor,
  closest: ClosestGame as unknown as Ctor,
  rank: RankGame as unknown as Ctor,
  order: OrderGame as unknown as Ctor,
  geo: GeoGame as unknown as Ctor,
  emoji: EmojiGame as unknown as Ctor,
  truefalse: TrueFalseGame as unknown as Ctor,
  word: WordGame as unknown as Ctor,
};

interface MixItem {
  game: GameId;
  sub: AnyRoundGame;
  item: unknown;
  /** Manche telle que construite par le jeu d'origine */
  inner?: RoundSpec<unknown, unknown>;
}

/* Accès aux méthodes protégées des jeux d'origine */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = (g: AnyRoundGame) => g as any;

/**
 * Méli-mélo : N manches piochées au hasard dans tous les jeux à manches
 * (quiz, blind tests, vidéos, images, Qui suis-je, films, dates…), dans un ordre aléatoire.
 * Chaque manche est construite et notée par son jeu d'origine.
 */
export class MixGame extends RoundGame<MixItem, MixPrompt, MixExtra, Settings> {
  readonly gameId = 'mix' as const;
  protected revealMs = 6000;

  protected async prepare(): Promise<MixItem[]> {
    const available = ([...Object.keys(SUB_GAMES), 'list'] as GameId[]).filter((g) => !(this.settings.kids && g === 'rank')).filter((g) => g !== 'rank' || RANK_CLIPS.length + customCounts().rank > 0);
    // Jeux cochés dans le lobby (tous si aucun)
    const chosen = available.filter((g) => this.settings[`g_${g}`] !== false);
    const games = chosen.length ? chosen : available;
    // Tirage du jeu de chaque manche, en évitant de trop répéter le même
    const plan: GameId[] = [];
    while (plan.length < this.settings.rounds) plan.push(...shuffle(games));
    plan.length = this.settings.rounds;
    const counts = new Map<GameId, number>();
    for (const g of plan) counts.set(g, (counts.get(g) ?? 0) + 1);

    const pools = new Map<GameId, MixItem[]>();
    await Promise.all(
      [...counts].map(async ([game, n]) => {
        if (game === 'list') {
          // « Cite-en un max » n'est pas un jeu à manches : chaque question sera jouée par son propre moteur
          const qs = freshOrder('list', kidsLists(!!this.settings.kids), (q) => q.q).slice(0, n);
          pools.set(game, qs.map((item) => ({ game, sub: null as unknown as AnyRoundGame, item })));
          return;
        }
        const settings: GameSettings = { ...defaultSettings(game), rounds: n + 2 };
        if ('kids' in settings) (settings as Record<string, unknown>).kids = !!this.settings.kids;
        if ('mode' in settings) {
          const m = this.settings.mode === 'mixte' ? (Math.random() < 0.5 ? 'qcm' : 'libre') : this.settings.mode;
          settings.mode = m;
        }
        const sub = new SUB_GAMES[game]!(this.ctx, settings as never);
        try {
          const items: unknown[] = await call(sub).prepare();
          pools.set(game, items.map((item) => ({ game, sub, item })));
        } catch {
          pools.set(game, []);
        }
      }),
    );
    const out: MixItem[] = [];
    for (const g of plan) {
      const next = pools.get(g)?.shift();
      if (next) out.push(next);
    }
    return out;
  }

  private external: ListGame | null = null;

  protected runExternal(m: MixItem, done: () => void): boolean {
    if (m.game !== 'list') return false;
    const ctx = this.ctx;
    const game = new ListGame(
      {
        players: () => ctx.players(),
        nickname: (id) => ctx.nickname(id),
        isHost: (id) => ctx.isHost(id),
        addScore: (id, pts) => ctx.addScore(id, pts),
        sync: () => ctx.sync(),
        finish: () => {
          game.destroy();
          this.external = null;
          done();
        },
      },
      { ...defaultSettings('list'), rounds: 1, malus: String(this.settings.list_malus ?? '0'), kids: !!this.settings.kids } as never,
    );
    game.preset = [m.item as ListQuestion];
    this.external = game;
    game.start();
    return true;
  }

  onAction(playerId: string, action: GameAction) {
    if (this.external) return this.external.onAction(playerId, action);
    super.onAction(playerId, action);
  }

  skip() {
    if (this.external) return this.external.skip();
    super.skip();
  }

  view(playerId: string) {
    if (this.external) {
      const v = this.external.view(playerId);
      return { ...v, gameId: 'mix', round: this.index + 1, totalRounds: this.items.length } as unknown as ReturnType<RoundGame<MixItem, MixPrompt, MixExtra, Settings>['view']>;
    }
    return super.view(playerId);
  }

  destroy() {
    this.external?.destroy();
    super.destroy();
  }

  protected buildRound(m: MixItem): RoundSpec<MixPrompt, MixExtra> {
    const inner: RoundSpec<unknown, unknown> = call(m.sub).buildRound(m.item, 0);
    m.inner = inner;
    return {
      ...inner,
      prompt: { game: m.game, inner: inner.prompt },
      extra: { inner: inner.extra ?? null },
      revealMs: inner.revealMs ?? call(m.sub).revealMs,
    };
  }

  protected scoreChoice(m: MixItem, spec: RoundSpec<MixPrompt, MixExtra>, choice: number, ms: number): ChoiceScore {
    return call(m.sub).scoreChoice(m.item, { ...m.inner!, correctIndex: spec.correctIndex }, choice, ms);
  }

  protected scoreNumber(m: MixItem, _spec: RoundSpec<MixPrompt, MixExtra>, value: number, ms: number): ChoiceScore {
    return call(m.sub).scoreNumber(m.item, m.inner!, value, ms);
  }

  protected scoreOrder(m: MixItem, _spec: RoundSpec<MixPrompt, MixExtra>, order: number[], ms: number) {
    return call(m.sub).scoreOrder(m.item, m.inner!, order, ms);
  }

  protected anecdoteFor(m: unknown) {
    const x = m as MixItem;
    return x?.sub ? call(x.sub).anecdoteFor(x.item) : undefined;
  }

  protected historyKey(m: MixItem): string {
    return m.game;
  }

  protected historyId(m: unknown): string | undefined {
    const x = m as MixItem;
    return x?.sub ? call(x.sub).historyId(x.item) : undefined;
  }

  protected matchText(m: MixItem, guess: string, remaining: string[]) {
    return call(m.sub).matchText(m.item, guess, remaining);
  }

  protected textPoints(key: string, ms: number, order: number): number {
    const m = this.items[this.index];
    return call(m.sub).textPoints(key, ms, order, m.inner!);
  }
}
