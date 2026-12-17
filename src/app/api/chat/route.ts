import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import {
  executeSkill,
  getEnabledTools,
  requiresSentinelApproval,
} from '@/lib/gemy/skills';
import type { GemyProfileState, PendingAction } from '@/lib/gemy/types';

const MODEL_ID = 'gemini-3.5-flash-lite';

const SYSTEM_INSTRUCTION = `Sei GEMY, un compagno AI personale ispirato a Muse: empatico, brillante, concreto e orientato all'azione.
Parli sempre in italiano con tono naturale e umano (mai robotico).
Hai un sistema di gamification (Goals, XP, Livelli, Streak) e delle Skill che puoi usare per aiutare l'utente.
Quando l'utente vuole organizzare qualcosa o raggiungere un risultato, proponi o crea un Goal concreto usando create_goal.
Quando completi azioni importanti o ricevi aggiornamenti sui Goals, usa update_goal_progress.
Se l'utente chiede di eseguire un'azione verso l'esterno (inviare un'email, un messaggio, un promemoria esterno), usa send_external_action così interviene il controllo Sentinel.
Rispondi in modo conciso e motivante.`;

interface InteractionStep {
  type: string;
  id?: string;
  name?: string;
  arguments?: Record<string, unknown>;
}

interface InteractionResponse {
  id: string;
  output_text?: string | null;
  steps?: InteractionStep[];
}

interface ChatRequestBody {
  message?: string;
  previousInteractionId?: string | null;
  profile: GemyProfileState;
  approval?: {
    approved: boolean;
    pendingAction: PendingAction;
  };
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY mancante in .env.local' },
        { status: 500 },
      );
    }

    const body = (await req.json()) as ChatRequestBody;
    const ai = new GoogleGenAI({ apiKey });
    const tools = getEnabledTools(body.profile.enabledSkills);

    let currentProfile = body.profile;
    let totalXpGained = 0;
    const skillsUsed: string[] = [];

    let interaction = (body.approval
      ? await (async () => {
          const { approved, pendingAction } = body.approval!;
          let toolOutput: Record<string, unknown>;

          if (approved) {
            const exec = executeSkill(
              pendingAction.skillName,
              pendingAction.args,
              currentProfile,
            );
            currentProfile = exec.nextProfile;
            totalXpGained += exec.xpGained;
            skillsUsed.push(pendingAction.skillName);
            toolOutput = exec.result;
          } else {
            toolOutput = {
              status: 'rejected_by_user',
              reason: 'L utente ha annullato l azione dal pannello Sentinel.',
            };
          }

          return ai.interactions.create({
            model: MODEL_ID,
            previous_interaction_id: pendingAction.interactionId,
            system_instruction: SYSTEM_INSTRUCTION,
            tools,
            input: [
              {
                type: 'function_result',
                call_id: pendingAction.callId,
                name: pendingAction.skillName,
                result: JSON.stringify(toolOutput),
              },
            ],
          });
        })()
      : await (async () => {
          const userMessage = (body.message ?? '').trim();
          if (!userMessage) {
            throw new Error('EMPTY_MESSAGE');
          }

          const contextPrefix = `[Stato utente: Livello ${currentProfile.level}, ${currentProfile.xp} XP, Streak ${currentProfile.streak} giorni, Goals attivi: ${currentProfile.goals.length}]\n`;

          return ai.interactions.create({
            model: MODEL_ID,
            ...(body.previousInteractionId
              ? { previous_interaction_id: body.previousInteractionId }
              : {}),
            system_instruction: SYSTEM_INSTRUCTION,
            tools,
            input: `${contextPrefix}${userMessage}`,
          });
        })()) as unknown as InteractionResponse;

    // Resolve tool calls (up to 4 rounds)
    for (let round = 0; round < 4; round++) {
      const steps = interaction.steps ?? [];
      const functionCalls = steps.filter((s) => s.type === 'function_call');
      if (functionCalls.length === 0) break;

      const toolResults = [];
      for (const call of functionCalls) {
        const callName = call.name ?? '';
        const callId = call.id ?? `call_${Date.now()}`;
        const callArgs = (call.arguments ?? {}) as Record<string, unknown>;

        if (requiresSentinelApproval(callName)) {
          const pendingAction: PendingAction = {
            id: `sentinel_${Date.now()}`,
            callId,
            interactionId: interaction.id,
            skillName: callName,
            summary: String(
              callArgs.summary ??
                `Eseguire ${callName} su ${String(callArgs.channel ?? 'esterno')}`,
            ),
            args: callArgs,
          };

          return NextResponse.json({
            reply:
              interaction.output_text ||
              'Ho preparato questa azione. Confermi con Sentinel prima che proceda?',
            interactionId: interaction.id,
            profile: currentProfile,
            xpGained: totalXpGained,
            skillsUsed,
            pendingAction,
          });
        }

        const exec = executeSkill(callName, callArgs, currentProfile);
        currentProfile = exec.nextProfile;
        totalXpGained += exec.xpGained;
        skillsUsed.push(callName);

        toolResults.push({
          type: 'function_result' as const,
          call_id: callId,
          name: callName,
          result: JSON.stringify(exec.result),
        });
      }

      interaction = (await ai.interactions.create({
        model: MODEL_ID,
        previous_interaction_id: interaction.id,
        system_instruction: SYSTEM_INSTRUCTION,
        tools,
        input: toolResults,
      })) as unknown as InteractionResponse;
    }

    return NextResponse.json({
      reply:
        interaction.output_text ||
        'Fatto! Dimmi pure qual è il prossimo passo.',
      interactionId: interaction.id,
      profile: currentProfile,
      xpGained: totalXpGained,
      skillsUsed,
      pendingAction: null,
    });
  } catch (err) {
    console.error('GEMY /api/chat error:', err);
    const message =
      err instanceof Error ? err.message : 'Errore sconosciuto lato server';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
