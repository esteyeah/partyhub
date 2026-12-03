import type { GameId } from '@shared/types';
import { BlindTestView } from './blindtest/BlindTestView';
import { ElevenView } from './eleven/ElevenView';
import { PixelView } from './pixel/PixelView';
import { WhoAmIView } from './whoami/WhoAmIView';
import { MovieTitleView } from './movietitle/MovieTitleView';
import { BlindYearView } from './blindyear/BlindYearView';
import { DatesView } from './dates/DatesView';
import { MixView } from './mix/MixView';
import { AuctionView } from './auction/AuctionView';
import { ClosestView } from './closest/ClosestView';
import { QuizView } from './quiz/QuizView';
import { RankView } from './rank/RankView';
import type { GameViewComponent } from './types';
import { VideoView } from './video/VideoView';
import { OrderView } from './order/OrderView';
import { ListView } from './list/ListView';
import { EmojiView, GeoView, TrueFalseView, WordView } from './simple/SimpleView';

/**
 * Registre des vues client : gameId -> composant React.
 * ➜ Nouveau jeu = une ligne ici.
 */
export const GAME_VIEWS: Record<GameId, GameViewComponent> = {
  quiz: QuizView,
  blindtest: BlindTestView,
  video: VideoView,
  rank: RankView,
  pixel: PixelView,
  whoami: WhoAmIView,
  movietitle: MovieTitleView,
  blindyear: BlindYearView,
  dates: DatesView,
  mix: MixView,
  auction: AuctionView,
  closest: ClosestView,
  eleven: ElevenView,
  order: OrderView as never,
  list: ListView,
  geo: GeoView as never,
  emoji: EmojiView as never,
  truefalse: TrueFalseView as never,
  word: WordView as never,
};
