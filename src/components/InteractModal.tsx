'use client';

import { useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { MascotAvatar } from './MascotAvatar';
import type { AgentConfig, AgentExchangeTurn } from '@/lib/gemy/types';

interface InteractModalProps {
  sourceAgent: AgentConfig;
  otherAgents: AgentConfig[];
  onClose: () => void;
  onXpGained: (xp: number) => void;
}

export function InteractModal({
  sourceAgent,
  otherAgents,
  onClose,
  onXpGained,
}: InteractModalProps) {
  const [targetId, setTargetId] = useState<string>(otherAgents[0]?.id ?? '');
  const [topic, setTopic] = useState('');
  const [turns, setTurns] = useState<AgentExchangeTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const targetAgent = otherAgents.find((a) => a.id === targetId);

  const runExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetAgent || !topic.trim() || loading) return;

    setLoading(true);
    setError(null);
    setTurns([]);

    try {
      const res = await fetch('/api/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentA: sourceAgent,
          agentB: targetAgent,
          topic: topic.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore nella collaborazione');
      setTurns(data.turns ?? []);
      if (data.xpGained) onXpGained(data.xpGained);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore imprevisto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-fuchsia-400" />
            <h2 className="text-base font-bold text-white">
              Filo conduttore tra Agenti
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Select Second Agent */}
        <div className="mt-4">
          <p className="text-xs font-medium text-slate-400">
            Con chi vuoi far interagire <strong className="text-white">{sourceAgent.name}</strong>?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {otherAgents.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setTargetId(ag.id)}
                className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                  targetId === ag.id
                    ? 'border-fuchsia-500 bg-fuchsia-500/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                <MascotAvatar mascot={ag.mascot} size="sm" />
                <span>{ag.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Visual Connection */}
        {targetAgent && (
          <div className="mt-4 flex items-center justify-center gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 py-3">
            <div className="flex flex-col items-center gap-1">
              <MascotAvatar
                mascot={sourceAgent.mascot}
                mood={loading ? 'thinking' : 'idle'}
                size="sm"
              />
              <span className="text-xs font-semibold text-white">
                {sourceAgent.name}
              </span>
            </div>
            <ArrowRight className="h-5 w-5 text-fuchsia-400 animate-pulse" />
            <div className="flex flex-col items-center gap-1">
              <MascotAvatar
                mascot={targetAgent.mascot}
                mood={loading ? 'thinking' : 'idle'}
                size="sm"
              />
              <span className="text-xs font-semibold text-white">
                {targetAgent.name}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={runExchange} className="mt-4 flex gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Su cosa devono collaborare? (es. Piano fitness + lavoro)"
            className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-fuchsia-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !topic.trim() || !targetAgent}
            className="rounded-xl bg-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-fuchsia-500 disabled:opacity-40"
          >
            {loading ? '...' : 'Avvia'}
          </button>
        </form>

        {error && (
          <p className="mt-3 text-xs text-rose-400">{error}</p>
        )}

        {/* Dialogue Turns */}
        {turns.length > 0 && (
          <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className="flex items-start gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-3"
              >
                <MascotAvatar mascot={turn.speakerMascot} size="sm" />
                <div>
                  <div className="text-xs font-bold text-fuchsia-300">
                    {turn.speakerName}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-200">
                    {turn.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
