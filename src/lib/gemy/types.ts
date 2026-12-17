export type GoalCategory = 'health' | 'career' | 'productivity' | 'finance';

export type GemyMood = 'idle' | 'thinking' | 'speaking' | 'happy' | 'alert';

export interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export interface SkillDef {
  id: string;
  name: string;
  label: string;
  description: string;
  enabled: boolean;
  requiresApproval: boolean;
}

export interface PendingAction {
  id: string;
  callId: string;
  interactionId: string;
  skillName: string;
  summary: string;
  args: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'gemy' | 'system';
  text: string;
  skillsUsed?: string[];
  xpGained?: number;
  timestamp: string;
}

export interface GemyProfileState {
  xp: number;
  level: number;
  streak: number;
  goals: Goal[];
  enabledSkills: string[];
}
