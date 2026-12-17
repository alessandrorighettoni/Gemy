'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import { GemyMascot } from '@/components/GemyMascot';
import { DEFAULT_SKILLS } from '@/lib/gemy/skills';
import type {
  ChatMessage,
  GemyMood,
  GemyProfileState,
  PendingAction,
} from '@/lib/gemy/types';

type Tab = 'chat' | 'goals' | 'skills';

const INITIAL_PROFILE: GemyProfileState = {
  xp: 60,
  level: 1,
  streak: 1,
  goals: [
    {
      id: 'goal_welcome',
      title: 'Configura GEMY sul tuo Pixel 9',
      category: 'productivity',
      progress: 50,
      xpReward: 150,
      completed: false,
    },
  ],
  enabledSkills: DEFAULT_SKILLS.map((s) => s.id),
};

const QUICK_IDEAS = [
  'Crea un Goal per allenarmi 3 volte a settimana',
  'Che ore sono e a che livello sono arrivato?',
  'Prepara un promemoria email per domani mattina (test Sentinel)',
];

const STORAGE_KEY = 'gemy_profile_v1';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function HomePage() {
  const [tab, setTab] = useState<Tab>('chat');
  const [profile, setProfile] = useState<GemyProfileState>(INITIAL_PROFILE);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'gemy',
      text: 'Ciao! Sono GEMY, il tuo compagno AI. Dimmi un obiettivo che vuoi raggiungere oggi e lo trasformiamo in una Quest con XP, oppure prova a chiedermi un’azione esterna per testare Sentinel!',
      timestamp: 'Ora',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState<GemyMood>('idle');
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GemyProfileState;
        setProfile(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingAction]);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    utterance.rate = 1.05;
    utterance.onstart = () => setMood('speaking');
    utterance.onend = () => setMood('idle');
    window.speechSynthesis.speak(utterance);
  };

  const toggleMic = () => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Riconoscimento vocale non supportato in questo browser. Usa Chrome.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'it-IT';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const nowTime = new Date().toLocaleTimeString('it-IT', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: 'user', text, timestamp: nowTime },
    ]);
    if (!textOverride) setInput('');
    setLoading(true);
    setMood('thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          previousInteractionId: interactionId,
          profile,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Errore nella risposta di GEMY');
      }

      if (data.interactionId) setInteractionId(data.interactionId);
      if (data.profile) setProfile(data.profile);
      setPendingAction(data.pendingAction ?? null);

      const replyText = data.reply as string;
      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          role: 'gemy',
          text: replyText,
          skillsUsed: data.skillsUsed,
          xpGained: data.xpGained,
          timestamp: new Date().toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);

      if (data.pendingAction) {
        setMood('alert');
      } else if ((data.xpGained ?? 0) > 0) {
        setMood('happy');
        speakText(replyText);
      } else {
        setMood('idle');
        speakText(replyText);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Errore imprevisto';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'system',
          text: `Errore: ${msg}`,
          timestamp: nowTime,
        },
      ]);
      setMood('alert');
    } finally {
      setLoading(false);
    }
  };

  const handleSentinelDecision = async (approved: boolean) => {
    if (!pendingAction || loading) return;
    setLoading(true);
    setMood('thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          approval: { approved, pendingAction },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore Sentinel');

      setPendingAction(null);
      if (data.interactionId) setInteractionId(data.interactionId);
      if (data.profile) setProfile(data.profile);

      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          role: 'gemy',
          text: data.reply,
          skillsUsed: data.skillsUsed,
          xpGained: data.xpGained,
          timestamp: new Date().toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setMood(approved ? 'happy' : 'idle');
      speakText(data.reply);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Errore Sentinel';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'system',
          text: `Errore: ${msg}`,
          timestamp: new Date().toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setMood('alert');
    } finally {
      setLoading(false);
    }
  };

  const toggleSkill = (skillId: string) => {
    setProfile((prev) => {
      const exists = prev.enabledSkills.includes(skillId);
      return {
        ...prev,
        enabledSkills: exists
          ? prev.enabledSkills.filter((id) => id !== skillId)
          : [...prev.enabledSkills, skillId],
      };
    });
  };

  const completeGoalManually = (goalId: string) => {
    setProfile((prev) => {
      let gained = 0;
      const goals = prev.goals.map((g) => {
        if (g.id === goalId && !g.completed) {
          gained = g.xpReward;
          return { ...g, progress: 100, completed: true };
        }
        return g;
      });
      const xp = prev.xp + gained;
      return {
        ...prev,
        xp,
        level: Math.floor(xp / 250) + 1,
        goals,
      };
    });
    setMood('happy');
  };

  const xpInLevel = profile.xp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col bg-slate-950 text-slate-100">
      {/* Top HUD */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <GemyMascot mood={mood} />

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{profile.streak}d</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-right">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                <Zap className="h-3.5 w-3.5" />
                <span>Lv.{profile.level}</span>
                <span className="text-slate-400 font-normal">({profile.xp} XP)</span>
              </div>
              <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              title={voiceEnabled ? 'Disattiva voce' : 'Attiva voce GEMY'}
              className={`rounded-xl border p-2 transition ${
                voiceEnabled
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              tab === 'chat'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Chat & Voce
          </button>
          <button
            type="button"
            onClick={() => setTab('goals')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              tab === 'goals'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Goals ({profile.goals.filter((g) => !g.completed).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('skills')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              tab === 'skills'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            Skill ({profile.enabledSkills.length})
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-4">
        {tab === 'chat' && (
          <div className="flex flex-col gap-3">
            {/* Quick Ideas */}
            {messages.length <= 2 && (
              <div className="flex flex-wrap gap-2 pb-1">
                {QUICK_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => sendMessage(idea)}
                    className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-left text-xs text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : m.role === 'system'
                        ? 'border border-rose-500/40 bg-rose-950/40 text-rose-200'
                        : 'border border-slate-800 bg-slate-900 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {(m.skillsUsed?.length || m.xpGained) ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-1.5 text-[11px]">
                      {m.skillsUsed?.map((sk, idx) => (
                        <span
                          key={`${sk}_${idx}`}
                          className="rounded-md bg-slate-800 px-1.5 py-0.5 text-indigo-300"
                        >
                          ⚡ {sk}
                        </span>
                      ))}
                      {m.xpGained ? (
                        <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                          +{m.xpGained} XP
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <span className="mt-1 px-1 text-[10px] text-slate-500">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {/* Sentinel Human-in-the-Loop Card */}
            {pendingAction && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-950/25 p-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Supervisione Sentinel
                    </p>
                    <p className="mt-1 text-sm text-slate-200">
                      {pendingAction.summary}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleSentinelDecision(true)}
                        className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        Approva
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleSentinelDecision(false)}
                        className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                      >
                        Rifiuta
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {loading && (
              <div className="text-xs text-slate-400 animate-pulse">
                GEMY sta elaborando...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}

        {tab === 'goals' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">
                I tuoi Goals (Quest attive)
              </h2>
              <span className="text-xs text-slate-400">
                Chiedi in chat a GEMY di crearne di nuovi
              </span>
            </div>

            {profile.goals.map((goal) => (
              <div
                key={goal.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-300">
                      {goal.category}
                    </span>
                    <h3
                      className={`mt-1.5 text-sm font-semibold ${
                        goal.completed ? 'line-through text-slate-500' : 'text-white'
                      }`}
                    >
                      {goal.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-bold text-emerald-300">
                    +{goal.xpReward} XP
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {goal.progress}%
                  </span>
                  {!goal.completed && (
                    <button
                      type="button"
                      onClick={() => completeGoalManually(goal.id)}
                      className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-emerald-600 hover:text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completa
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'skills' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Queste Skill sono condivise tra Web App e Pixel 9: attivale o disattivale in tempo reale.
            </p>
            {DEFAULT_SKILLS.map((skill) => {
              const active = profile.enabledSkills.includes(skill.id);
              return (
                <div
                  key={skill.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {skill.label}
                      </span>
                      {skill.requiresApproval && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          Sentinel
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {skill.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSkill(skill.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {active ? 'Attiva' : 'Off'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Chat Input Bar */}
      {tab === 'chat' && (
        <footer className="border-t border-slate-800/80 bg-slate-950 px-4 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleMic}
              title="Parla con GEMY"
              className={`shrink-0 rounded-xl border p-2.5 transition ${
                listening
                  ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Scrivi o parla con GEMY..."
              className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="shrink-0 rounded-xl bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-500 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </footer>
      )}
    </div>
  );
}
