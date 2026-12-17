export type GoalCategory = 'health' | 'career' | 'productivity' | 'finance';

export type GemyMood = 'idle' | 'thinking' | 'speaking' | 'happy' | 'alert' | 'paused';

export type MascotId =
  | 'dog'
  | 'mouse'
  | 'owl'
  | 'cat'
  | 'chameleon'
  | 'bear'
  | 'parrot'
  | 'raccoon'
  | 'shark';

export interface MascotOption {
  id: MascotId;
  name: string;
  tagline: string;
  gradient: string;
  accent: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  mascot: MascotId;
  systemPrompt: string;
  enabledSkills: string[];
  paused: boolean;
  interactionId: string | null;
}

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

export interface AttachmentPayload {
  name: string;
  mimeType: string;
  dataBase64: string;
}

export interface ChatMessage {
  id: string;
  agentId: string;
  role: 'user' | 'gemy' | 'system';
  text: string;
  attachmentName?: string;
  skillsUsed?: string[];
  xpGained?: number;
  timestamp: string;
}

export interface AgentExchangeTurn {
  id: string;
  speakerId: string;
  speakerName: string;
  speakerMascot: MascotId;
  text: string;
}

export interface GemyProfileState {
  xp: number;
  level: number;
  streak: number;
  goals: Goal[];
  enabledSkills: string[];
}
