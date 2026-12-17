'use client';

import { useState } from 'react';
import { Check, Copy, Pause, Play, Trash2, X } from 'lucide-react';
import { MASCOT_GALLERY } from '@/lib/gemy/agents';
import { DEFAULT_SKILLS } from '@/lib/gemy/skills';
import { MascotAvatar } from './MascotAvatar';
import type { AgentConfig, MascotId } from '@/lib/gemy/types';

interface AgentEditorModalProps {
  initialAgent: AgentConfig | null; // null = create new
  canDelete: boolean;
  onClose: () => void;
  onSave: (agent: AgentConfig) => void;
  onDelete?: (agentId: string) => void;
}

export function AgentEditorModal({
  initialAgent,
  canDelete,
  onClose,
  onSave,
  onDelete,
}: AgentEditorModalProps) {
  const [name, setName] = useState(initialAgent?.name ?? '');
  const [role, setRole] = useState(initialAgent?.role ?? '');
  const [mascot, setMascot] = useState<MascotId>(initialAgent?.mascot ?? 'orb');
  const [systemPrompt, setSystemPrompt] = useState(
    initialAgent?.systemPrompt ??
      'Sei un assistente personale concreto, amichevole e proattivo.',
  );
  const [enabledSkills, setEnabledSkills] = useState<string[]>(
    initialAgent?.enabledSkills ?? DEFAULT_SKILLS.map((s) => s.id),
  );
  const [paused, setPaused] = useState(initialAgent?.paused ?? false);
  const [copied, setCopied] = useState(false);

  const toggleSkill = (id: string) => {
    setEnabledSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleCopyForGeminiWeb = async () => {
    const text = `Nome Gem: ${name || 'Nuovo Agente'}\nRuolo: ${role || 'Assistente'}\n\nIstruzioni:\n${systemPrompt}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initialAgent?.id ?? `agent_${Date.now()}`,
      name: name.trim(),
      role: role.trim() || 'Agente Personale',
      mascot,
      systemPrompt: systemPrompt.trim(),
      enabledSkills,
      paused,
      interactionId: initialAgent?.interactionId ?? null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white">
            {initialAgent ? `Opzioni — ${initialAgent.name}` : 'Crea nuovo Agente'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mascot Picker */}
        <div className="mt-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Scegli Mascotte Animata
          </label>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {MASCOT_GALLERY.map((m) => {
              const selected = mascot === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMascot(m.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500/15'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <MascotAvatar mascot={m.id} size="sm" />
                  <span className="truncate text-[10px] font-medium text-slate-300">
                    {m.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Name & Role */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-300">Nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Es. Atlas"
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Ruolo</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Es. Coach / Studio"
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* System Prompt */}
        <div className="mt-3">
          <label className="text-xs font-medium text-slate-300">
            Personalità e Istruzioni
          </label>
          <textarea
            rows={3}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Skills */}
        <div className="mt-3">
          <label className="text-xs font-medium text-slate-300">
            Skill abilitate
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {DEFAULT_SKILLS.map((sk) => {
              const active = enabledSkills.includes(sk.id);
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => toggleSkill(sk.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {sk.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Extra Actions (Pause, Copy for Gemini Web, Delete) */}
        {initialAgent && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? 'Riattiva' : 'Metti in pausa'}
            </button>

            <button
              type="button"
              onClick={handleCopyForGeminiWeb}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiato!' : 'Copia per Gemini Web'}
            </button>

            {canDelete && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(initialAgent.id)}
                className="ml-auto flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Elimina
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          className="mt-5 w-full rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500"
        >
          {initialAgent ? 'Salva modifiche' : 'Crea Agente'}
        </button>
      </form>
    </div>
  );
}
