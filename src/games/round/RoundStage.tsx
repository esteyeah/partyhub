'use client';

import { AnimatePresence, Reorder, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PlayerPublic, RoomSnapshot, RoundGameView } from '@shared/types';
import { Avatar } from '@/components/ui/Avatar';
import { AnecdoteBox } from '@/components/ui/AnecdoteBox';
import { TimerBar, TimerRing } from '@/components/ui/Timer';
import { CHOICE_STYLES } from '@/lib/colors';
import { sendAction } from '@/lib/net';

/**
 * Vue générique des jeux à manches. Chaque jeu fournit seulement
 * le rendu de sa "consigne" (question, lecteur audio, vidéo…) via `renderPrompt`,
 * et éventuellement un bloc supplémentaire au reveal via `renderReveal`.
 */
export function RoundStage<P, X>({
  view,
  room,
  you,
  introLabel,
  renderPrompt,
  renderReveal,
}: {
  view: RoundGameView<P, X>;
  room: RoomSnapshot;
  you: string;
  introLabel?: string;
  renderPrompt: (prompt: P, view: RoundGameView<P, X>) => ReactNode;
  renderReveal?: (view: RoundGameView<P, X>) => ReactNode;
}) {
  if (view.message) {
    return <div className="panel p-10 text-center text-lg text-zinc-300">{view.message}</div>;
  }
  if (view.phase === 'loading') {
    return (
      <div className="panel flex flex-col items-center gap-4 p-12 text-zinc-400">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-fuchsia-400" />
        Préparation des manches…
      </div>
    );
  }
  if (view.phase === 'intro') {
    return (
      <div className="panel flex flex-col items-center justify-center gap-3 p-12 text-center">
        <motion.p key={view.round} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="text-6xl font-black sm:text-7xl">
          <span className="text-gradient">
            {introLabel ?? 'Manche'} {view.round}
          </span>
          <span className="text-zinc-600">/{view.totalRounds}</span>
        </motion.p>
        <p className="text-zinc-400">Prépare-toi…</p>
        <div className="mt-4 w-48">
          <TimerBar endsAt={view.endsAt} durationMs={view.durationMs} />
        </div>
      </div>
    );
  }

  const isReveal = view.phase === 'reveal';
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <div className="panel overflow-hidden">
          <div className="flex items-center gap-4 border-b border-white/5 px-5 py-3">
            <span className="rounded-lg bg-white/5 px-2.5 py-1 font-mono text-sm font-bold text-zinc-300">
              {view.round}/{view.totalRounds}
            </span>
            {!isReveal && <VoteTimer view={view} />}
            {isReveal && <span className="text-sm font-semibold text-emerald-300">Réponse</span>}
          </div>
          <div className="p-5 sm:p-6">{view.prompt && renderPrompt(view.prompt, view)}</div>
        </div>

        {view.input?.kind === 'choice' && <ChoiceInput view={view} isHost={room.hostId === you} />}
        {view.input?.kind === 'text' && <TextInput view={view} />}
        {view.input?.kind === 'number' && <NumberInput view={view} />}
        {view.input?.kind === 'order' && !isReveal && <OrderInput view={view} />}
        {isReveal && <RevealPanel view={view} players={room.players} extra={renderReveal?.(view)} />}
      </div>

      <aside className="space-y-4">
        <ProgressPanel view={view} players={room.players} you={you} />
        {view.feed.length > 0 && (
          <div className="panel p-4">
            <ul className="space-y-1.5 text-sm">
              <AnimatePresence initial={false}>
                {view.feed.map((f) => (
                  <motion.li key={f.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-200">
                    {f.text}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ChoiceInput<P, X>({ view, isHost }: { view: RoundGameView<P, X>; isHost: boolean }) {
  if (view.input?.kind !== 'choice') return null;
  const { choices, layout } = view.input;
  const reveal = view.reveal;
  const mine = view.me.choice;
  // Mode arbitre : pendant la révélation, seul l'hôte clique (pour donner la bonne réponse)
  const judging = view.phase === 'judge';
  const hostJudging = judging && isHost;
  const voteClosed = view.phase !== 'question';
  const total = reveal?.stats?.reduce((a, b) => a + b, 0) ?? 0;

  if (layout === 'ladder') {
    return (
      <div className="panel p-4">
        <p className={`mb-3 text-center text-sm ${hostJudging ? 'font-bold text-amber-300' : 'text-zinc-400'}`}>
          {reveal
            ? 'Le vrai rang était…'
            : hostJudging
              ? '🧑‍⚖️ Votes clos ! Regarde la révélation et clique sur le VRAI rang'
              : judging
                ? '🎬 Révélation… l’hôte valide le vrai rang'
                : mine !== null
                  ? 'Vote enregistré ✅'
                  : 'Quel est son rang ?'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {choices.map((c, i) => {
            const isCorrect = reveal?.correctIndex === i;
            const near = reveal && reveal.correctIndex !== null && Math.abs(reveal.correctIndex - i) === 1;
            const count = reveal?.stats?.[i] ?? 0;
            return (
              <button
                key={c}
                disabled={hostJudging ? false : !!reveal || mine !== null || voteClosed}
                onClick={() => sendAction(hostJudging ? { type: 'judge', choice: i } : { type: 'answer', choice: i })}
                className={`relative min-w-24 rounded-2xl border px-4 py-3 text-sm font-bold transition ${hostJudging ? 'ring-1 ring-amber-400/40 hover:bg-amber-500/20 ' : ''}${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100 scale-105'
                    : near
                      ? 'border-amber-400/50 bg-amber-500/10 text-amber-100'
                      : mine === i
                        ? 'border-fuchsia-400 bg-fuchsia-500/25'
                        : 'border-white/10 bg-ink-900 hover:border-white/30 hover:bg-white/5 disabled:hover:bg-ink-900'
                } ${mine !== null && mine !== i && !reveal ? 'opacity-40' : ''}`}
              >
                <span className="mr-1 font-mono text-xs text-zinc-500">{i + 1}</span> {c}
                {reveal && count > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] text-black">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {choices.map((c, i) => {
        const s = CHOICE_STYLES[i % CHOICE_STYLES.length];
        const isCorrect = reveal?.correctIndex === i;
        const pct = total ? Math.round(((reveal?.stats?.[i] ?? 0) / total) * 100) : 0;
        const dim = (reveal && !isCorrect) || (!reveal && mine !== null && mine !== i);
        return (
          <motion.button
            key={`${view.round}-${i}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: dim ? 0.35 : 1, y: 0, scale: isCorrect ? 1.02 : 1 }}
            transition={{ delay: reveal ? 0 : i * 0.06 }}
            disabled={!!reveal || mine !== null || voteClosed}
            onClick={() => sendAction({ type: 'answer', choice: i })}
            className={`relative flex min-h-20 items-center gap-3 overflow-hidden rounded-2xl px-5 py-4 text-left text-lg font-bold text-white shadow-lg transition ${s.bg} ${
              !reveal && mine === null ? `${s.hover} hover:-translate-y-0.5 active:scale-95` : ''
            } ${mine === i ? 'ring-4 ring-white' : ''} ${isCorrect ? 'ring-4 ring-emerald-300' : ''}`}
          >
            {reveal && (
              <motion.span initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className="absolute inset-y-0 left-0 bg-black/20" />
            )}
            <span className="relative text-2xl opacity-80">{s.shape}</span>
            <span className="relative flex-1 leading-snug">{c}</span>
            {reveal && <span className="relative font-mono text-base">{pct}%</span>}
            {isCorrect && <span className="relative text-2xl">✅</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

/** Chrono de la manche ; pour les vidéos, il n'apparaît qu'à la coupure de l'extrait */
function VoteTimer<P, X>({ view }: { view: RoundGameView<P, X> }) {
  if (view.voteMs && !view.voteStarted) {
    return <div className="flex-1 text-center text-sm font-semibold text-zinc-400">🎬 Extrait en cours… le chrono démarre à la coupure</div>;
  }
  const d = view.voteMs ?? view.durationMs;
  return (
    <>
      <div className="flex-1">
        <TimerBar endsAt={view.endsAt} durationMs={d} />
      </div>
      <TimerRing endsAt={view.endsAt} durationMs={d} size={48} />
    </>
  );
}

/** Classement : touche une proposition puis une autre pour les échanger, ou utilise les flèches */
function OrderInput<P, X>({ view }: { view: RoundGameView<P, X> }) {
  const n = view.input?.kind === 'order' ? view.input.items.length : 0;
  const [order, setOrder] = useState<number[]>(() => Array.from({ length: n }, (_, i) => i));
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    setOrder(Array.from({ length: n }, (_, i) => i));
    setSel(null);
  }, [view.round, n]);
  if (view.input?.kind !== 'order') return null;
  const { items, top, bottom } = view.input;
  const sent = view.me.locked;
  const shown = sent && view.me.order ? view.me.order : order;
  const move = (from: number, to: number) => {
    if (to < 0 || to >= n) return;
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    setOrder(next);
  };
  const tap = (rank: number) => {
    if (sent) return;
    if (sel === null) setSel(rank);
    else {
      if (sel !== rank) move(sel, rank);
      setSel(null);
    }
  };
  return (
    <div className="panel space-y-2 p-4">
      <div className="text-center text-xs font-semibold uppercase tracking-wider text-lime-300/80">⬆️ {top}</div>
      <Reorder.Group axis="y" values={shown} onReorder={(v) => !sent && (setOrder(v), setSel(null))} className="space-y-2">
      {shown.map((item, rank) => (
        <Reorder.Item
          value={item}
          key={item}
          drag={!sent}
          onClick={() => tap(rank)}
          whileDrag={{ scale: 1.03, zIndex: 10 }}
          className={`flex select-none items-center gap-3 rounded-xl px-3 py-2.5 ${sent ? '' : 'cursor-grab active:cursor-grabbing'} ${sel === rank ? 'bg-lime-500/30 ring-2 ring-lime-300' : 'bg-zinc-800 hover:bg-zinc-700'}`}
        >
          {!sent && <span className="text-zinc-500">⠿</span>}
          <span className="w-6 text-center font-mono text-lg font-black text-lime-300">{rank + 1}</span>
          <span className="flex-1 font-semibold">{items[item]}</span>
          {!sent && (
            <span className="flex gap-1">
              <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), move(rank, rank - 1), setSel(null))} disabled={rank === 0} className="rounded-lg bg-white/10 px-2.5 py-1 disabled:opacity-20">
                ▲
              </button>
              <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), move(rank, rank + 1), setSel(null))} disabled={rank === n - 1} className="rounded-lg bg-white/10 px-2.5 py-1 disabled:opacity-20">
                ▼
              </button>
            </span>
          )}
        </Reorder.Item>
      ))}
      </Reorder.Group>
      <div className="text-center text-xs font-semibold uppercase tracking-wider text-lime-300/80">⬇️ {bottom}</div>
      {sent ? (
        <p className="text-center text-sm font-semibold text-zinc-300">Classement envoyé 🔒</p>
      ) : (
        <>
          <button onClick={() => sendAction({ type: 'order', order })} className="w-full rounded-2xl bg-gradient-to-r from-lime-500 to-emerald-600 py-3 font-bold">
            Valider mon classement
          </button>
          <p className="text-center text-xs text-zinc-500">Fais glisser les propositions, touche-en deux pour les échanger, ou utilise les flèches · −50 pts par rang d’écart</p>
        </>
      )}
    </div>
  );
}

function NumberInput<P, X>({ view }: { view: RoundGameView<P, X> }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText('');
    ref.current?.focus();
  }, [view.round]);
  if (view.input?.kind !== 'number') return null;
  const { min, max, placeholder, decimals } = view.input;
  const value = Number(text.replace(',', '.'));
  const valid = text.trim() !== '' && Number.isFinite(value) && (decimals || Number.isInteger(value)) && value >= min && value <= max;
  const sent = view.me.locked;

  return (
    <div className="panel p-4">
      {!view.reveal && !sent ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) sendAction({ type: 'number', value });
          }}
          className="flex gap-2"
        >
          <input
            ref={ref}
            className="input text-center font-mono text-2xl tracking-widest"
            placeholder={placeholder}
            inputMode={decimals ? 'decimal' : 'numeric'}
            maxLength={max > 9999 ? 15 : 4}
            value={text}
            onChange={(e) => setText(e.target.value.replace(decimals ? /[^0-9.,]/g : /[^0-9]/g, ''))}
            autoComplete="off"
            autoFocus
          />
          <button disabled={!valid} className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 font-bold disabled:opacity-40">
            Valider
          </button>
        </form>
      ) : (
        <p className="text-center text-sm font-semibold text-zinc-300">
          {view.me.choice !== null ? (
            <>
              Ta réponse : <span className="font-mono text-lg text-white">{view.me.choice.toLocaleString('fr-FR', { maximumFractionDigits: 3 })}</span> 🔒
            </>
          ) : (
            'Pas de réponse'
          )}
        </p>
      )}
      {!view.reveal && !sent && (
        <p className="mt-2 text-center text-xs text-zinc-500">
          {max > 9999 ? 'Une seule réponse' : `Entre ${min} et ${max} · une seule réponse`}{decimals ? ' · décimales acceptées (virgule ou point)' : ''} · plus tu es proche et rapide, plus tu marques
        </p>
      )}
    </div>
  );
}

function TextInput<P, X>({ view }: { view: RoundGameView<P, X> }) {
  const [text, setText] = useState('');
  const [shaking, setShaking] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const fb = view.me.feedback;
  const reveal = view.reveal;

  useEffect(() => {
    setText('');
    ref.current?.focus();
  }, [view.round]);
  const fbId = fb && fb.type !== 'found' ? fb.id : null;
  useEffect(() => {
    if (fbId === null) return;
    setShaking(true);
    const t = setTimeout(() => setShaking(false), 400);
    return () => clearTimeout(t);
  }, [fbId]);

  if (view.input?.kind !== 'text') return null;
  const keys = view.input.keys;
  const done = view.me.locked;

  return (
    <div className="panel p-4">
      <div className="mb-3 flex flex-wrap justify-center gap-2">
        {keys.map((k) => {
          const found = view.me.found.includes(k.key);
          return (
            <span key={k.key} className={`rounded-full px-3 py-1 text-sm font-semibold ${found ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-zinc-400'}`}>
              {found ? '✅' : '❔'} {k.label}
            </span>
          );
        })}
      </div>
      {!reveal && !done && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            sendAction({ type: 'guess', text });
            setText('');
          }}
          className="flex gap-2"
        >
          <input
            ref={ref}
            className={`input text-lg ${shaking ? 'animate-shake' : ''}`}
            placeholder={view.input.placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            autoFocus
          />
          <button className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 font-bold">↵</button>
        </form>
      )}
      {fb && !reveal && (
        <p className={`mt-3 text-center text-sm font-semibold ${fb.type === 'found' ? 'text-emerald-300' : fb.type === 'close' ? 'text-amber-300' : 'text-zinc-400'}`}>
          {fb.text}
        </p>
      )}
    </div>
  );
}

function RevealPanel<P, X>({ view, players, extra }: { view: RoundGameView<P, X>; players: PlayerPublic[]; extra?: ReactNode }) {
  const reveal = view.reveal!;
  const byId = new Map(players.map((p) => [p.id, p]));
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="panel p-5">
      {extra}
      <AnecdoteBox anecdote={reveal.anecdote} />
      <ul className="grid gap-2 sm:grid-cols-2">
        {reveal.results.map((r, i) => {
          const p = byId.get(r.playerId);
          if (!p) return null;
          return (
            <motion.li
              key={r.playerId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
              className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2"
            >
              <Avatar player={p} size="xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.nickname}</span>
                <span className="block truncate text-xs text-zinc-500">{r.label ?? 'Pas de réponse'}</span>
              </span>
              <span className={`font-mono text-sm font-bold ${r.points ? 'text-emerald-300' : 'text-zinc-600'}`}>{r.points ? `+${r.points}` : '0'}</span>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}

function ProgressPanel<P, X>({ view, players, you }: { view: RoundGameView<P, X>; players: PlayerPublic[]; you: string }) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const isText = view.input?.kind === 'text';
  return (
    <div className="panel p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Joueurs</h3>
      <ul className="space-y-1.5">
        {ranked.map((p) => {
          const st = view.progress[p.id] ?? 'waiting';
          return (
            <motion.li layout key={p.id} className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 ${p.id === you ? 'bg-white/[0.05]' : ''}`}>
              <Avatar player={p} size="xs" />
              <span className="flex-1 truncate text-sm">{p.nickname}</span>
              {view.phase === 'question' && (
                <span className="text-sm" title={st}>
                  {st === 'waiting' ? <span className="text-zinc-600">…</span> : st === 'partial' ? '🟡' : isText ? '✅' : '🗳️'}
                </span>
              )}
              <span className="w-14 text-right font-mono text-sm font-bold text-zinc-300">{p.score}</span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
