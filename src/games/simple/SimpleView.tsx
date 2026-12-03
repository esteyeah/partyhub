'use client';

import { motion } from 'framer-motion';
import { useRemaining } from '@/lib/hooks';
import type { RoundGameView, SimpleExtra, SimplePrompt } from '@shared/types';
import { RoundStage } from '../round/RoundStage';
import type { GameViewProps } from '../types';

type Props = GameViewProps<RoundGameView<SimplePrompt, SimpleExtra>>;

/** Mot mystère : lettres dévoilées au fil du chrono (calculé à partir de la fin de la manche) */
function MysteryWord({ word, endsAt, durationMs, all }: { word: NonNullable<SimplePrompt['word']>; endsAt: number | null; durationMs: number; all: boolean }) {
  const remaining = useRemaining(endsAt);
  const elapsed = endsAt ? durationMs - remaining : 0;
  const shown = new Set(word.order.slice(0, Math.max(0, Math.floor(elapsed / word.stepMs))));
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {word.letters.map((c, i) => {
        const letter = /\p{L}|\p{N}/u.test(c);
        if (!letter) return <span key={i} className="w-3 text-center text-2xl font-black text-zinc-500">{c === ' ' ? '' : c}</span>;
        const visible = all || shown.has(i);
        return (
          <motion.span
            key={i}
            animate={visible ? { scale: [1.25, 1] } : {}}
            className={`flex h-11 w-9 items-center justify-center rounded-lg text-2xl font-black sm:h-12 sm:w-10 ${visible ? 'bg-amber-400/25 text-amber-100 ring-1 ring-amber-300/50' : 'bg-white/[0.07] text-transparent'}`}
          >
            {visible ? c : '_'}
          </motion.span>
        );
      })}
    </div>
  );
}

function SimpleView({ view, room, you, intro }: Props & { intro: string }) {
  return (
    <RoundStage
      view={view}
      room={room}
      you={you}
      introLabel={intro}
      renderPrompt={(p, v) => (
        <div className="space-y-4 py-2 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{p.label}</div>
          {p.image && (
            <div className="mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="h-full w-full object-cover" />
            </div>
          )}
          {p.emoji && (
            <motion.div key={p.emoji} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl leading-tight tracking-widest sm:text-7xl">
              {p.emoji}
            </motion.div>
          )}
          {p.statement && (
            <motion.h2 key={p.statement} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-black leading-snug sm:text-3xl">
              {p.statement}
            </motion.h2>
          )}
          {p.word && <MysteryWord word={p.word} endsAt={v.phase === 'question' ? v.endsAt : null} durationMs={v.durationMs} all={v.phase === 'reveal'} />}
          {v.phase === 'question' && !p.statement && <p className="text-sm text-zinc-400">{p.question}</p>}
        </div>
      )}
      renderReveal={(v) => (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-4 rounded-2xl bg-gradient-to-r from-sky-500/15 to-emerald-500/10 p-4 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-300/80">Réponse</div>
          <div className="text-2xl font-black">{v.reveal!.answer}</div>
          {v.reveal!.extra?.note && <div className="mt-1 text-sm text-zinc-300">{v.reveal!.extra.note}</div>}
        </motion.div>
      )}
    />
  );
}

export const GeoView = (p: Props) => <SimpleView {...p} intro="Lieu" />;
export const EmojiView = (p: Props) => <SimpleView {...p} intro="Emojis" />;
export const TrueFalseView = (p: Props) => <SimpleView {...p} intro="Affirmation" />;
export const WordView = (p: Props) => <SimpleView {...p} intro="Mot" />;
