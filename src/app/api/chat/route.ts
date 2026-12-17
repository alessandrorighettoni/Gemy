import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import {
  executeSkill,
  getEnabledTools,
  requiresSentinelApproval,
} from '@/lib/gemy/skills';
import type {
  AttachmentPayload,
  GemyProfileState,
  PendingAction,
} from '@/lib/gemy/types';

const MODEL_ID = 'gemini-3.5-flash-lite';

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

interface AgentPayload {
  name: string;
  role: string;
  systemPrompt: string;
  enabledSkills: string[];
}

interface ChatRequestBody {
  message?: string;
  previousInteractionId?: string | null;
  profile: GemyProfileState;
  agent?: AgentPayload;
  attachment?: AttachmentPayload | null;
  approval?: {
    approved: boolean;
    pendingAction: PendingAction;
  };
}

function buildSystemInstruction(agent?: AgentPayload): string {
  const persona = agent?.systemPrompt
    ? `Ti chiami ${agent.name} (${agent.role}). ${agent.systemPrompt}`
    : 'Sei GEMY, un compagno AI personale empatico, brillante e concreto.';

  return `${persona}
Parli sempre in italiano con tono naturale e umano.
Hai un sistema di gamification (Goals, XP, Livelli, Streak) e delle Skill per aiutare l utente.
Se l utente ti invia una foto o un documento, analizzalo in modo chiaro e proponi azioni concrete o Goal.
Se l utente chiede di inviare qualcosa all esterno, usa send_external_action così interviene Sentinel.
Rispondi in modo conciso e motivante.`;
}

function buildMultimodalInput(
  promptText: string,
  attachment?: AttachmentPayload | null,
) {
  if (!attachment) return promptText;

  if (attachment.mimeType.startsWith('image/')) {
    return [
      { type: 'text' as const, text: promptText },
      {
        type: 'image' as const,
        data: attachment.dataBase64,
        mime_type: attachment.mimeType,
      },
    ];
  }

  if (attachment.mimeType === 'application/pdf') {
    return [
      { type: 'text' as const, text: promptText },
      {
        type: 'document' as const,
        data: attachment.dataBase64,
        mime_type: 'application/pdf',
      },
    ];
  }

  // Text / CSV / JSON / Markdown fallback
  const decoded = Buffer.from(attachment.dataBase64, 'base64')
    .toString('utf8')
    .slice(0, 12000);
  return `${promptText}\n\n[Contenuto del file "${attachment.name}"]:\n${decoded}`;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY mancante' },
        { status: 500 },
      );
    }

    const body = (await req.json()) as ChatRequestBody;
    const ai = new GoogleGenAI({ apiKey });
    const activeSkillIds =
      body.agent?.enabledSkills ?? body.profile.enabledSkills;
    const tools = getEnabledTools(activeSkillIds);
    const systemInstruction = buildSystemInstruction(body.agent);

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
            system_instruction: systemInstruction,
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
          if (!userMessage && !body.attachment) {
            throw new Error('Messaggio vuoto');
          }

          const effectiveText =
            userMessage ||
            `Analizza questo allegato (${body.attachment?.name}) e dimmi cosa contiene o cosa possiamo farne.`;

          const contextPrefix = `[Stato utente: Livello ${currentProfile.level}, ${currentProfile.xp} XP, Streak ${currentProfile.streak} giorni, Goals attivi: ${currentProfile.goals.length}]\n`;
          const inputPayload = buildMultimodalInput(
            `${contextPrefix}${effectiveText}`,
            body.attachment,
          );

          return ai.interactions.create({
            model: MODEL_ID,
            ...(body.previousInteractionId
              ? { previous_interaction_id: body.previousInteractionId }
              : {}),
            system_instruction: systemInstruction,
            tools,
            input: inputPayload as never,
          });
        })()) as unknown as InteractionResponse;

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
        system_instruction: systemInstruction,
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
