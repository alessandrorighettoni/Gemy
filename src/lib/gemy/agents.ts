import { DEFAULT_SKILLS } from './skills';
import type { AgentConfig, MascotOption } from './types';

export const MASCOT_GALLERY: MascotOption[] = [
  {
    id: 'orb',
    name: 'Gemy Orb',
    tagline: 'Energia pura e reattiva',
    gradient: 'from-indigo-500 via-violet-500 to-cyan-400',
    accent: 'text-cyan-300',
  },
  {
    id: 'fox',
    name: 'Volpe Tech',
    tagline: 'Veloce, astuta e pratica',
    gradient: 'from-orange-500 via-amber-500 to-rose-500',
    accent: 'text-amber-300',
  },
  {
    id: 'owl',
    name: 'Gufo Saggio',
    tagline: 'Analisi profonda e documenti',
    gradient: 'from-emerald-500 via-teal-500 to-sky-500',
    accent: 'text-emerald-300',
  },
  {
    id: 'bot',
    name: 'Bot Zen',
    tagline: 'Ordine, routine e calma',
    gradient: 'from-sky-500 via-blue-600 to-indigo-500',
    accent: 'text-sky-300',
  },
  {
    id: 'spark',
    name: 'Scintilla',
    tagline: 'Idee creative e slancio',
    gradient: 'from-fuchsia-500 via-pink-500 to-amber-400',
    accent: 'text-pink-300',
  },
];

export const DEFAULT_AGENTS: AgentConfig[] = [
  {
    id: 'agent_gemy',
    name: 'Gemy',
    role: 'Compagno Principale',
    mascot: 'orb',
    systemPrompt:
      'Sei GEMY, il compagno AI principale: empatico, brillante, concreto. Trasformi le idee in Goal con XP e aiuti l utente ogni giorno.',
    enabledSkills: DEFAULT_SKILLS.map((s) => s.id),
    paused: false,
    interactionId: null,
  },
  {
    id: 'agent_coach',
    name: 'Kira',
    role: 'Coach & Abitudini',
    mascot: 'fox',
    systemPrompt:
      'Sei Kira, una coach personale energica e pragmatica. Aiuti l utente con sport, energia, routine quotidiane e sfide pratiche.',
    enabledSkills: ['get_current_context', 'create_goal', 'update_goal_progress'],
    paused: false,
    interactionId: null,
  },
  {
    id: 'agent_sage',
    name: 'Archimede',
    role: 'Analista Documenti',
    mascot: 'owl',
    systemPrompt:
      'Sei Archimede, un analista preciso e chiaro. Riassumi documenti, PDF, foto e dati complessi in punti essenziali e azioni concrete.',
    enabledSkills: ['get_current_context', 'create_goal'],
    paused: false,
    interactionId: null,
  },
];
