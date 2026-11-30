'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { ListView as View, PlayerPublic } from '@shared/types';
import { Avatar } from '@/components/ui/Avatar';
import { AnecdoteBox } from '@/components/ui/AnecdoteBox';
import { TimerRing } from '@/components/ui/Timer';
import { sendAction } from '@/lib/net';
import type { GameViewProps } from '../types';

export function ListView({ view, room, you }: GameViewProps<View>) {
  const players = new Map(room.players.map((p) => [p.id, p]));
  const isHost = room.hostId === you;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <div className="panel flex items-center gap-4 p-4">
          <span className="rounded-lg bg-white/5 px-2.5 py-1 font-mono text-sm font-bold text-zinc-300">
            {view.round}/{view.totalRounds}
          </span>
          <div className="flex-1 text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-300/80">📝 Cite-en un max</div>
            <motion.h2 key={view.question ?? ''} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-xl font-black sm:text-2xl">
              {view.question ?? 'Prépare-toi…'}
            </motion.h2>
          </div>
          {view.endsAt && <TimerRing endsAt={view.endsAt} durationMs={view.durationMs} size={52} />}
        </div>
        {view.phase === 'question' && <Answering view={view} />}
        {(view.phase === 'validate' || view.phase === 'reveal') && <Validation view={view} players={players} isHost={isHost} you={you} />}
      </div>
      <aside className="panel space-y-2 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Joueurs</div>
        {room.players
          .filter((p) => p.connected)
          .map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <Avatar player={p} size="sm" />
              <span className={`flex-1 truncate ${p.id === you ? 'font-bold' : ''}`}>{p.nickname}</span>
              {view.phase === 'reveal' ? (
                <span className={`font-mono font-bold ${(view.gained[p.id] ?? 0) < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{(view.gained[p.id] ?? 0) < 0 ? '' : '+'}{view.gained[p.id] ?? 0}</span>
              ) : (
                <span className="font-mono text-sm text-zinc-400">{view.counts[p.id] ?? 0} rép.</span>
              )}
            </div>
          ))}
      </aside>
    </div>
  );
}

function Answering({ view }: { view: View }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText('');
    ref.current?.focus();
  }, [view.round]);
  return (
    <div className="panel space-y-3 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) sendAction({ type: 'listAdd', text: text.trim() });
          setText('');
        }}
        className="flex gap-2"
      >
        <input ref={ref} className="input" placeholder="Tape une réponse puis Entrée" value={text} onChange={(e) => setText(e.target.value)} maxLength={60} autoComplete="off" autoFocus />
        <button className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-5 font-bold">Ajouter</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {view.mine.map((a) => (
            <motion.button
              key={a}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              onClick={() => sendAction({ type: 'listRemove', text: a })}
              className="rounded-full bg-sky-500/20 px-3 py-1 text-sm font-semibold text-sky-100 hover:bg-rose-500/30"
              title="Retirer"
            >
              {a} ✕
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <p className="text-center text-xs text-zinc-500">
        {view.mine.length} réponse{view.mine.length > 1 ? 's' : ''}{view.malus ? ` · ⚠️ −${view.malus} par réponse refusée` : ''} · les petites fautes sont tolérées · clique sur une réponse pour la retirer
      </p>
    </div>
  );
}

function Validation({ view, players, isHost, you }: { view: View; players: Map<string, PlayerPublic>; isHost: boolean; you: string }) {
  const validating = view.phase === 'validate';
  return (
    <div className="panel space-y-3 p-4">
      <p className="text-center text-sm text-zinc-300">
        {validating
          ? isHost
            ? 'Clique sur une réponse pour la valider ✅ ou la refuser ❌, puis confirme. Les réponses connues sont déjà validées.'
            : 'L’hôte valide les réponses…'
          : `+100 par bonne réponse, +50 si tu es le seul à l’avoir trouvée${view.malus ? ` · −${view.malus} par réponse refusée` : ''}`}
      </p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {view.groups.map((g) => (
          <button
            key={g.key}
            disabled={!validating || !isHost}
            onClick={() => sendAction({ type: 'listToggle', key: g.key })}
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm ${g.valid ? 'bg-emerald-500/15' : 'bg-rose-500/15 line-through decoration-rose-300/60'} ${g.by.includes(you) ? 'ring-1 ring-white/30' : ''}`}
          >
            <span>{g.valid ? '✅' : '❌'}</span>
            <span className="flex-1 font-semibold">
              {g.label}
              {!g.known && validating && <span className="ml-1 text-xs text-amber-300">à vérifier</span>}
            </span>
            <span className="flex -space-x-1" title={g.by.map((id) => players.get(id)?.nickname).join(', ')}>
              {g.by.map((id) => players.get(id) && <Avatar key={id} player={players.get(id)!} size="xs" />)}
            </span>
          </button>
        ))}
      </div>
      {validating && isHost && (
        <button onClick={() => sendAction({ type: 'listConfirm' })} className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 py-3 font-bold">
          Confirmer la validation
        </button>
      )}
      {view.phase === 'reveal' && <AnecdoteBox anecdote={view.anecdote} />}
      {view.phase === 'reveal' && view.missed.length > 0 && (
        <p className="text-center text-xs text-zinc-400">Personne n’a pensé à : {view.missed.join(', ')}…</p>
      )}
    </div>
  );
}
