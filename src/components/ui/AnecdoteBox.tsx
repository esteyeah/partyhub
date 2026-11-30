'use client';

import { motion } from 'framer-motion';

/** Petite anecdote affichée à la révélation : « Anecdrôle » si elle est drôle, sinon « Anecdote » */
export function AnecdoteBox({ anecdote }: { anecdote?: { text: string; funny: boolean } }) {
  if (!anecdote) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className={`mb-4 rounded-2xl border p-3 text-sm ${anecdote.funny ? 'border-amber-400/30 bg-amber-500/10' : 'border-sky-400/30 bg-sky-500/10'}`}
    >
      <div className={`mb-1 text-xs font-black uppercase tracking-wider ${anecdote.funny ? 'text-amber-300' : 'text-sky-300'}`}>
        {anecdote.funny ? '😂 Anecdrôle' : '💡 Anecdote'}
      </div>
      <p className="text-zinc-200">{anecdote.text}</p>
    </motion.div>
  );
}
