import type { GemyProfileState, Goal, GoalCategory, SkillDef } from './types';

export const DEFAULT_SKILLS: SkillDef[] = [
  {
    id: 'get_current_context',
    name: 'get_current_context',
    label: 'Contesto & Stato',
    description: 'Legge data/ora attuale, livello XP, streak e obiettivi attivi.',
    enabled: true,
    requiresApproval: false,
  },
  {
    id: 'create_goal',
    name: 'create_goal',
    label: 'Crea Goal (Quest)',
    description: 'Trasforma un obiettivo personale in una Quest con ricompensa XP.',
    enabled: true,
    requiresApproval: false,
  },
  {
    id: 'update_goal_progress',
    name: 'update_goal_progress',
    label: 'Aggiorna Progresso',
    description: 'Avanza la percentuale di un Goal e assegna XP al completamento.',
    enabled: true,
    requiresApproval: false,
  },
  {
    id: 'send_external_action',
    name: 'send_external_action',
    label: 'Azione Esterna (Sentinel)',
    description:
      'Invia un messaggio/promemoria esterno. Richiede sempre approvazione umana Sentinel.',
    enabled: true,
    requiresApproval: true,
  },
];

export const TOOL_DEFINITIONS = [
  {
    type: 'function' as const,
    name: 'get_current_context',
    description:
      'Restituisce data, ora corrente, livello XP, streak e lista dei Goal attivi dell utente.',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    type: 'function' as const,
    name: 'create_goal',
    description:
      'Crea un nuovo Goal (missione) nella dashboard di gamification dell utente.',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Titolo breve e motivante del Goal.',
        },
        category: {
          type: 'string',
          enum: ['health', 'career', 'productivity', 'finance'],
          description: 'Categoria del Goal.',
        },
        xpReward: {
          type: 'number',
          description: 'Ricompensa in XP (tra 50 e 500).',
        },
      },
      required: ['title', 'category', 'xpReward'],
    },
  },
  {
    type: 'function' as const,
    name: 'update_goal_progress',
    description:
      'Aggiorna il progresso (0-100) di un Goal esistente. Se raggiunge 100 assegna gli XP.',
    parameters: {
      type: 'object',
      properties: {
        goalId: {
          type: 'string',
          description: 'ID del Goal da aggiornare.',
        },
        progress: {
          type: 'number',
          description: 'Nuova percentuale di completamento (0-100).',
        },
      },
      required: ['goalId', 'progress'],
    },
  },
  {
    type: 'function' as const,
    name: 'send_external_action',
    description:
      'Prepara un azione esterna sensibile (es. invio email, messaggio o spesa) che richiede conferma Sentinel.',
    parameters: {
      type: 'object',
      properties: {
        channel: {
          type: 'string',
          description: 'Canale o destinazione (es. Email, WhatsApp, Promemoria).',
        },
        summary: {
          type: 'string',
          description: 'Descrizione chiara di cosa verra inviato o eseguito.',
        },
      },
      required: ['channel', 'summary'],
    },
  },
];

export function getEnabledTools(enabledSkillIds: string[]) {
  return TOOL_DEFINITIONS.filter((t) => enabledSkillIds.includes(t.name));
}

export function requiresSentinelApproval(skillName: string): boolean {
  const def = DEFAULT_SKILLS.find((s) => s.name === skillName);
  return Boolean(def?.requiresApproval);
}

export function calculateLevel(xp: number): number {
  return Math.floor(xp / 250) + 1;
}

export function executeSkill(
  name: string,
  args: Record<string, unknown>,
  profile: GemyProfileState,
): { result: Record<string, unknown>; nextProfile: GemyProfileState; xpGained: number } {
  const nextProfile: GemyProfileState = {
    ...profile,
    goals: profile.goals.map((g) => ({ ...g })),
  };
  let xpGained = 0;

  if (name === 'get_current_context') {
    return {
      result: {
        now: new Date().toISOString(),
        level: nextProfile.level,
        xp: nextProfile.xp,
        streak: nextProfile.streak,
        goals: nextProfile.goals,
      },
      nextProfile,
      xpGained: 0,
    };
  }

  if (name === 'create_goal') {
    const title = String(args.title ?? 'Nuovo obiettivo').trim();
    const rawCat = String(args.category ?? 'productivity');
    const category: GoalCategory = ['health', 'career', 'productivity', 'finance'].includes(rawCat)
      ? (rawCat as GoalCategory)
      : 'productivity';
    const xpReward = Math.min(500, Math.max(50, Number(args.xpReward ?? 100)));

    const newGoal: Goal = {
      id: `goal_${Date.now()}`,
      title,
      category,
      progress: 0,
      xpReward,
      completed: false,
    };
    nextProfile.goals.unshift(newGoal);
    // Bonus XP for starting a new quest
    xpGained = 20;
    nextProfile.xp += xpGained;
    nextProfile.level = calculateLevel(nextProfile.xp);

    return {
      result: { status: 'created', goal: newGoal, bonusXp: xpGained },
      nextProfile,
      xpGained,
    };
  }

  if (name === 'update_goal_progress') {
    const goalId = String(args.goalId ?? '');
    const progress = Math.min(100, Math.max(0, Number(args.progress ?? 0)));
    const target = nextProfile.goals.find((g) => g.id === goalId);

    if (!target) {
      return {
        result: { status: 'not_found', goalId },
        nextProfile,
        xpGained: 0,
      };
    }

    const wasCompleted = target.completed;
    target.progress = progress;
    if (progress >= 100 && !wasCompleted) {
      target.completed = true;
      xpGained = target.xpReward;
      nextProfile.xp += xpGained;
      nextProfile.level = calculateLevel(nextProfile.xp);
    }

    return {
      result: { status: 'updated', goal: target, xpGained },
      nextProfile,
      xpGained,
    };
  }

  if (name === 'send_external_action') {
    xpGained = 15;
    nextProfile.xp += xpGained;
    nextProfile.level = calculateLevel(nextProfile.xp);
    return {
      result: {
        status: 'executed_after_sentinel_approval',
        channel: args.channel ?? 'external',
        summary: args.summary ?? '',
        xpGained,
      },
      nextProfile,
      xpGained,
    };
  }

  return {
    result: { error: `Unknown skill: ${name}` },
    nextProfile,
    xpGained: 0,
  };
}
