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
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[32px] bg-[#1b1f27] p-5 shadow-2xl sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Material You Drag Handle */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#44474e] sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-3.5">
            <MascotAvatar
              mascot={agent.mascot}
              mood={agent.paused ? 'paused' : 'idle'}
              size="md"
            />
            <div>
              <h3 className="text-lg font-bold tracking-tight text-[#e2e2e9]">
                {agent.name}
              </h3>
              <p className="text-xs text-[#c4c6d0]">
                {agent.paused ? 'In pausa temporanea' : agent.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#282d37] p-2.5 text-[#c4c6d0] transition active:scale-90 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 6 Material You Tonal Cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onTalk}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-[24px] bg-[#2a3447] p-4 text-left transition active:scale-95 hover:bg-[#323e54] disabled:opacity-40"
          >
            <div className="rounded-2xl bg-[#a8c7fa] p-2.5 text-[#062e6f]">
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#e2e2e9]">Parlami</div>
              <div className="text-[11px] text-[#a8c7fa]">Microfono</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onWrite}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-[24px] bg-[#2b2a42] p-4 text-left transition active:scale-95 hover:bg-[#353450] disabled:opacity-40"
          >
            <div className="rounded-2xl bg-[#d0bcff] p-2.5 text-[#381e72]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#e2e2e9]">Scrivimi</div>
              <div className="text-[11px] text-[#d0bcff]">Apri chat</div>
            </div>
          </button>

          <div className="flex flex-col justify-between rounded-[24px] bg-[#1f332b] p-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#e2e2e9]">
              <Camera className="h-4 w-4 text-[#8cf4c8]" />
              <span>Foto</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onPhotoCamera}
                disabled={agent.paused}
                className="flex items-center justify-center gap-1 rounded-full bg-[#8cf4c8] py-1.5 text-[11px] font-bold text-[#003824] transition active:scale-95 disabled:opacity-40"
              >
                <Camera className="h-3 w-3" /> Scatta
              </button>
              <button
                type="button"
                onClick={onPhotoGallery}
                disabled={agent.paused}
                className="flex items-center justify-center gap-1 rounded-full bg-[#2a4238] py-1.5 text-[11px] font-semibold text-[#c4eed0] transition active:scale-95 disabled:opacity-40"
              >
                <ImageIcon className="h-3 w-3" /> Galleria
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onDocument}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-[24px] bg-[#362c1e] p-4 text-left transition active:scale-95 hover:bg-[#423625] disabled:opacity-40"
          >
            <div className="rounded-2xl bg-[#ffb787] p-2.5 text-[#4d2600]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#e2e2e9]">Documenti</div>
              <div className="text-[11px] text-[#ffb787]">PDF, TXT, CSV</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onInteract}
            disabled={agent.paused}
            className="flex items-center gap-3 rounded-[24px] bg-[#382534] p-4 text-left transition active:scale-95 hover:bg-[#452e40] disabled:opacity-40"
          >
            <div className="rounded-2xl bg-[#efb8c8] p-2.5 text-[#492532]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#e2e2e9]">Interagisci</div>
              <div className="text-[11px] text-[#efb8c8]">Con altro agente</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOptions}
            className="flex items-center gap-3 rounded-[24px] bg-[#252a34] p-4 text-left transition active:scale-95 hover:bg-[#2f3542]"
          >
            <div className="rounded-2xl bg-[#44474e] p-2.5 text-[#e2e2e9]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#e2e2e9]">Opzioni</div>
              <div className="text-[11px] text-[#c4c6d0]">Config & Pausa</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
