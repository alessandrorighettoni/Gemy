import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import type { AgentExchangeTurn, MascotId } from '@/lib/gemy/types';

const MODEL_ID = 'gemini-3.5-flash-lite';

interface SimpleAgent {
  id: string;
  name: string;
  role: string;
  mascot: MascotId;
  systemPrompt: string;
}

interface InteractRequestBody {
  agentA: SimpleAgent;
  agentB: SimpleAgent;
  topic: string;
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

    const { agentA, agentB, topic } = (await req.json()) as InteractRequestBody;
    if (!topic?.trim()) {
      return NextResponse.json(
        { error: 'Inserisci un argomento per far interagire gli agenti' },
        { status: 400 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const turns: AgentExchangeTurn[] = [];

    // Turn 1: Agent A opens the collaboration
    const res1 = await ai.interactions.create({
      model: MODEL_ID,
      system_instruction: `Sei ${agentA.name} (${agentA.role}). ${agentA.systemPrompt}. Stai collaborando con ${agentB.name} (${agentB.role}) per aiutare l utente. Parla direttamente a ${agentB.name} in italiano, in massimo 3 frasi concrete.`,
      input: `Tema proposto dall utente: "${topic}". Avvia il confronto con ${agentB.name}.`,
    });
    const text1 = res1.output_text || 'Partiamo da questo punto chiave!';
    turns.push({
      id: `t1_${Date.now()}`,
      speakerId: agentA.id,
      speakerName: agentA.name,
      speakerMascot: agentA.mascot,
      text: text1,
    });

    // Turn 2: Agent B responds & synthesizes
    const res2 = await ai.interactions.create({
      model: MODEL_ID,
      system_instruction: `Sei ${agentB.name} (${agentB.role}). ${agentB.systemPrompt}. Rispondi a ${agentA.name} in italiano, aggiungendo il tuo punto di vista e proponendo 1 passo pratico finale per l utente (massimo 4 frasi).`,
      input: `Tema dell utente: "${topic}". ${agentA.name} ti ha detto: "${text1}"`,
    });
    const text2 = res2.output_text || 'Ottima base, ecco la mia proposta pratica!';
    turns.push({
      id: `t2_${Date.now()}`,
      speakerId: agentB.id,
      speakerName: agentB.name,
      speakerMascot: agentB.mascot,
      text: text2,
    });

    return NextResponse.json({ turns, xpGained: 25 });
  } catch (err) {
    console.error('GEMY /api/interact error:', err);
    const message =
      err instanceof Error ? err.message : 'Errore nel dialogo tra agenti';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
