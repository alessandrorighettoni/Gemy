import { DEFAULT_SKILLS } from './skills';
import type { AgentConfig, MascotOption } from './types';

export const MASCOT_GALLERY: MascotOption[] = [
  {
    id: 'dog',
    name: 'Cane',
    tagline: 'Fedele, attivo e scodinzolante',
    gradient: 'from-[#f0544f] via-[#ff7b54] to-[#ffb26b]',
    accent: 'text-[#ffb26b]',
  },
  {
    id: 'mouse',
    name: 'Topolino',
    tagline: 'Rapido e super curioso',
    gradient: 'from-[#7b5ea7] via-[#9c7fd1] to-[#c4b5fd]',
    accent: 'text-[#c4b5fd]',
  },
  {
    id: 'owl',
    name: 'Gufo',
    tagline: 'Saggio, attento e analitico',
    gradient: 'from-[#8d6e63] via-[#a1887f] to-[#5cc8ff]',
    accent: 'text-[#7fcfff]',
  },
  {
    id: 'cat',
    name: 'Gatto',
    tagline: 'Elegante, agile e indipendente',
    gradient: 'from-[#e65100] via-[#ff7043] to-[#ffb74d]',
    accent: 'text-[#ffb787]',
  },
  {
    id: 'chameleon',
    name: 'Camaleonte',
    tagline: 'Adattabile e creativo',
    gradient: 'from-[#2e7d32] via-[#66bb6a] to-[#a5d6a7]',
    accent: 'text-[#8cf4c8]',
  },
  {
    id: 'bear',
    name: 'Orso',
    tagline: 'Solido, calmo e protettivo',
    gradient: 'from-[#8d6e63] via-[#bcaaa4] to-[#ffe0b2]',
    accent: 'text-[#ffe0b2]',
  },
  {
    id: 'parrot',
    name: 'Pappagallo',
    tagline: 'Espressivo e comunicativo',
    gradient: 'from-[#00bfa5] via-[#ffd54f] to-[#4dd0e1]',
    accent: 'text-[#ffd54f]',
  },
  {
    id: 'raccoon',
    name: 'Procione',
    tagline: 'Ingegnoso e pieno di risorse',
    gradient: 'from-[#607d8b] via-[#90a4ae] to-[#cfd8dc]',
    accent: 'text-[#cfd8dc]',
  },
  {
    id: 'shark',
    name: 'Squalo',
    tagline: 'Veloce, diretto e incisivo',
    gradient: 'from-[#1e88e5] via-[#29b6f6] to-[#80deea]',
    accent: 'text-[#7fcfff]',
  },
];

export const DEFAULT_AGENTS: AgentConfig[] = [
  {
    id: 'agent_gemy',
    name: 'Gemy',
    role: 'Compagno Principale',
    mascot: 'dog',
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
    mascot: 'cat',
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
