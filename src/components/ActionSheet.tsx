'use client';

import {
  Camera,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { MascotAvatar } from './MascotAvatar';
import type { AgentConfig } from '@/lib/gemy/types';

interface ActionSheetProps {
  agent: AgentConfig;
  onClose: () => void;
  onTalk: () => void;
  onWrite: () => void;
  onPhotoGallery: () => void;
  onPhotoCamera: () => void;
  onDocument: () => void;
  onInteract: () => void;
  onOptions: () => void;
}

export function ActionSheet({
  agent,
  onClose,
  onTalk,
  onWrite,
  onPhotoGallery,
  onPhotoCamera,
  onDocument,
  onInteract,
  onOptions,
}: ActionSheetProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/75 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <MascotAvatar
              mascot={agent.mascot}
              mood={agent.paused ? 'paused' : 'idle'}
              size="sm"
            />
            <div>
              <h3 className="text-base font-bold text-white">{agent.name}</h3>
              <p className="text-xs text-slate-400">
                {agent.paused ? 'In pausa temporanea' : agent.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 6 Actions Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onTalk}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/15 p-3.5 text-left transition hover:bg-indigo-500/25 disabled:opacity-40"
          >
            <div className="rounded-xl bg-indigo-500 p-2 text-white">
              <Mic className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Parlami</div>
              <div className="text-[11px] text-indigo-200/80">Usa microfono</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onWrite}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/15 p-3.5 text-left transition hover:bg-cyan-500/25 disabled:opacity-40"
          >
            <div className="rounded-xl bg-cyan-500 p-2 text-slate-950">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Scrivimi</div>
              <div className="text-[11px] text-cyan-200/80">Apri chat</div>
            </div>
          </button>

          <div className="flex flex-col gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Camera className="h-4 w-4 text-emerald-400" />
              <span>Foto</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={onPhotoCamera}
                disabled={agent.paused}
                className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600/80 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <Camera className="h-3 w-3" /> Scatta
              </button>
              <button
                type="button"
                onClick={onPhotoGallery}
                disabled={agent.paused}
                className="flex items-center justify-center gap-1 rounded-lg bg-slate-800 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
              >
                <ImageIcon className="h-3 w-3" /> Galleria
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onDocument}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-left transition hover:bg-amber-500/20 disabled:opacity-40"
          >
            <div className="rounded-xl bg-amber-500 p-2 text-slate-950">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Documenti</div>
              <div className="text-[11px] text-amber-200/80">PDF, TXT, CSV</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onInteract}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/15 p-3.5 text-left transition hover:bg-fuchsia-500/25 disabled:opacity-40"
          >
            <div className="rounded-xl bg-fuchsia-500 p-2 text-white">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Interagisci</div>
              <div className="text-[11px] text-fuchsia-200/80">Con altro agente</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOptions}
            className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-800/80 p-3.5 text-left transition hover:bg-slate-800"
          >
            <div className="rounded-xl bg-slate-700 p-2 text-slate-200">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Opzioni</div>
              <div className="text-[11px] text-slate-400">Config, pausa, info</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
