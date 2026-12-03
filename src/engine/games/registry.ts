import type { GameAvailability, GameId, GameSettings } from '@shared/types';
import { RANK_CLIPS } from '@content/rank';
import { customCounts } from '../customContent';
import { BlindTestGame } from './blindtest/BlindTestGame';
import { ElevenGame } from './eleven/ElevenGame';
import type { GameContext, GameModule } from './GameModule';
import { PixelGame } from './pixel/PixelGame';
import { WhoAmIGame } from './whoami/WhoAmIGame';
import { MovieTitleGame } from './movietitle/MovieTitleGame';
import { BlindYearGame } from './blindyear/BlindYearGame';
import { DatesGame } from './dates/DatesGame';
import { MixGame } from './mix/MixGame';
import { AuctionGame } from './auction/AuctionGame';
import { ClosestGame } from './closest/ClosestGame';
import { QuizGame } from './quiz/QuizGame';
import { RankGame } from './rank/RankGame';
import { VideoGame } from './video/VideoGame';
import { OrderGame } from './order/OrderGame';
import { ListGame } from './list/ListGame';
import { EmojiGame, GeoGame, TrueFalseGame, WordGame } from './simple/SimpleGames';

/**
 * Registre des mini-jeux côté serveur.
 * ➜ Nouveau jeu = une entrée ici (+ catalogue partagé + vue client).
 */
interface GameDefinition {
  create(ctx: GameContext, settings: GameSettings): GameModule;
  availability(): GameAvailability;
}

const always = (): GameAvailability => ({ available: true });

export const GAME_REGISTRY: Record<GameId, GameDefinition> = {
  quiz: { create: (ctx, s) => new QuizGame(ctx, s as never), availability: always },
  blindtest: { create: (ctx, s) => new BlindTestGame(ctx, s as never), availability: always },
  video: {
    create: (ctx, s) => new VideoGame(ctx, s as never),
    availability: always, // vidéos Rocket League + mèmes intégrés
  },
  rank: {
    create: (ctx, s) => new RankGame(ctx, s as never),
    // Disponible uniquement s'il existe des clips au rang vérifié (intégrés ou ajoutés via /admin)
    availability: () =>
      RANK_CLIPS.length + customCounts().rank
        ? { available: true }
        : { available: false, reason: 'Ajoute des clips depuis l’espace admin' },
  },
  pixel: { create: (ctx, s) => new PixelGame(ctx, s as never), availability: always },
  whoami: { create: (ctx, s) => new WhoAmIGame(ctx, s as never), availability: always },
  movietitle: { create: (ctx, s) => new MovieTitleGame(ctx, s as never), availability: always },
  blindyear: { create: (ctx, s) => new BlindYearGame(ctx, s as never), availability: always },
  dates: { create: (ctx, s) => new DatesGame(ctx, s as never), availability: always },
  mix: { create: (ctx, s) => new MixGame(ctx, s as never), availability: always },
  auction: { create: (ctx, s) => new AuctionGame(ctx, s as never), availability: always },
  closest: { create: (ctx, s) => new ClosestGame(ctx, s as never), availability: always },
  list: { create: (ctx, s) => new ListGame(ctx, s as never), availability: always },
  order: { create: (ctx, s) => new OrderGame(ctx, s as never), availability: always },
  geo: { create: (ctx, s) => new GeoGame(ctx, s as never), availability: always },
  emoji: { create: (ctx, s) => new EmojiGame(ctx, s as never), availability: always },
  truefalse: { create: (ctx, s) => new TrueFalseGame(ctx, s as never), availability: always },
  word: { create: (ctx, s) => new WordGame(ctx, s as never), availability: always },
  eleven: { create: (ctx, s) => new ElevenGame(ctx, s as never), availability: always },
};

export function availabilityMap(): Record<GameId, GameAvailability> {
  return Object.fromEntries(
    (Object.keys(GAME_REGISTRY) as GameId[]).map((id) => [id, GAME_REGISTRY[id].availability()]),
  ) as Record<GameId, GameAvailability>;
}
