'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  CloudOff,
  Flame,
  LogIn,
  LogOut,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  auth,
  firebaseConfigured,
  googleProvider,
} from '@/lib/firebase/client';
import { saveGemyState, subscribeGemyState } from '@/lib/firebase/sync';
import { ActionSheet } from '@/components/ActionSheet';
import { AgentEditorModal } from '@/components/AgentEditorModal';
import { InteractModal } from '@/components/InteractModal';
import { MascotAvatar } from '@/components/MascotAvatar';
import { DEFAULT_AGENTS } from '@/lib/gemy/agents';
import { DEFAULT_SKILLS } from '@/lib/gemy/skills';
import type {
  AgentConfig,
  AttachmentPayload,
  ChatMessage,
  GemyMood,
  GemyProfileState,
  PendingAction,
} from '@/lib/gemy/types';

type ViewMode = 'stage' | 'chat' | 'goals';

const INITIAL_PROFILE: GemyProfileState = {
  xp: 60,
  level: 1,
  streak: 1,
  goals: [
    {
      id: 'goal_welcome',
      title: 'Crea il tuo primo Agente personalizzato',
      category: 'productivity',
      progress: 50,
      xpReward: 150,
      completed: false,
    },
  ],
  enabledSkills: DEFAULT_SKILLS.map((s) => s.id),
};

const STORAGE_PROFILE_KEY = 'gemy_profile_v2';
const STORAGE_AGENTS_KEY = 'gemy_agents_v2';
const STORAGE_MESSAGES_KEY = 'gemy_messages_v2';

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
  const [view, setView] = useState<ViewMode>('stage');
  const [profile, setProfile] = useState<GemyProfileState>(INITIAL_PROFILE);
  const [agents, setAgents] = useState<AgentConfig[]>(DEFAULT_AGENTS);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [menuAgentId, setMenuAgentId] = useState<string | null>(null);
  const [activeAgentId, setActiveAgentId] = useState<string>(DEFAULT_AGENTS[0].id);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    agent: AgentConfig | null;
  }>({ open: false, agent: null });
  const [interactAgent, setInteractAgent] = useState<AgentConfig | null>(null);

  const [input, setInput] = useState('');
  const [pendingAttachment, setPendingAttachment] =
    useState<AttachmentPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [agentMoods, setAgentMoods] = useState<Record<string, GemyMood>>({});
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');

  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextCloudSaveRef = useRef(false);

  const photoGalleryInputRef = useRef<HTMLInputElement | null>(null);
  const photoCameraInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const p = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (p) setProfile(JSON.parse(p));
      const a = localStorage.getItem(STORAGE_AGENTS_KEY);
      if (a) {
        const parsed = JSON.parse(a) as AgentConfig[];
        if (parsed.length > 0) {
          setAgents(parsed);
          setActiveAgentId(parsed[0].id);
        }
      }
      const m = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (m) setMessages(JSON.parse(m));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Firebase Auth & real-time Firestore subscription
  useEffect(() => {
    if (!firebaseConfigured || !auth) return;
    let unsubFirestore: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (unsubFirestore) {
        unsubFirestore();
        unsubFirestore = null;
      }

      if (!currentUser) {
        setSyncStatus('local');
        return;
      }

      setSyncStatus('syncing');
      unsubFirestore = subscribeGemyState(
        currentUser.uid,
        (cloud) => {
          skipNextCloudSaveRef.current = true;
          if (cloud.profile) setProfile(cloud.profile);
          if (cloud.agents?.length) {
            setAgents(cloud.agents);
          }
          if (cloud.messages) setMessages(cloud.messages);
          setSyncStatus('synced');
        },
        () => setSyncStatus('local'),
      );
    });

    return () => {
      unsubAuth();
      if (unsubFirestore) unsubFirestore();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem(STORAGE_AGENTS_KEY, JSON.stringify(agents));
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages.slice(-60)));
    } catch {
      // ignore storage errors
    }

    if (!user || !firebaseConfigured) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setSyncStatus('syncing');
      saveGemyState(user.uid, { profile, agents, messages })
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('local'));
    }, 500);

    return () => clearTimeout(timer);
  }, [profile, agents, messages, user]);

  useEffect(() => {
    if (view === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, pendingAction, view]);

  const handleGoogleLogin = async () => {
    if (!auth) return;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      await signInWithRedirect(auth, googleProvider);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  const activeAgent =
    agents.find((a) => a.id === activeAgentId) ?? agents[0];
  const menuAgent = agents.find((a) => a.id === menuAgentId) ?? null;

  const setMoodFor = (agentId: string, mood: GemyMood) => {
    setAgentMoods((prev) => ({ ...prev, [agentId]: mood }));
  };

  const speakText = (text: string, agentId: string) => {
    if (
      !voiceEnabled ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    utterance.rate = 1.05;
    utterance.onstart = () => setMoodFor(agentId, 'speaking');
    utterance.onend = () => setMoodFor(agentId, 'idle');
    window.speechSynthesis.speak(utterance);
  };

  const startVoiceForAgent = (agent: AgentConfig) => {
    setActiveAgentId(agent.id);
    setMenuAgentId(null);
    setView('chat');

    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Riconoscimento vocale disponibile su Chrome.');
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

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setPendingAttachment({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataBase64: base64,
      });
      setMenuAgentId(null);
      setView('chat');
      setTimeout(() => chatInputRef.current?.focus(), 100);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if ((!text && !pendingAttachment) || loading || !activeAgent) return;

    const nowTime = new Date().toLocaleTimeString('it-IT', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const attachmentToSend = pendingAttachment;
    setMessages((prev) => [
      ...prev,
      {
        id: `u_${Date.now()}`,
        agentId: activeAgent.id,
        role: 'user',
        text: text || `Allegato: ${attachmentToSend?.name}`,
        attachmentName: attachmentToSend?.name,
        timestamp: nowTime,
      },
    ]);
    if (!textOverride) setInput('');
    setPendingAttachment(null);
    setLoading(true);
    setMoodFor(activeAgent.id, 'thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          previousInteractionId: activeAgent.interactionId,
          profile,
          agent: {
            name: activeAgent.name,
            role: activeAgent.role,
            systemPrompt: activeAgent.systemPrompt,
            enabledSkills: activeAgent.enabledSkills,
          },
          attachment: attachmentToSend,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore risposta');

      if (data.interactionId) {
        setAgents((prev) =>
          prev.map((a) =>
            a.id === activeAgent.id
              ? { ...a, interactionId: data.interactionId }
              : a,
          ),
        );
      }
      if (data.profile) setProfile(data.profile);
      setPendingAction(data.pendingAction ?? null);

      const replyText = data.reply as string;
      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          agentId: activeAgent.id,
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
        setMoodFor(activeAgent.id, 'alert');
      } else if ((data.xpGained ?? 0) > 0) {
        setMoodFor(activeAgent.id, 'happy');
        speakText(replyText, activeAgent.id);
      } else {
        setMoodFor(activeAgent.id, 'idle');
        speakText(replyText, activeAgent.id);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Errore imprevisto';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          agentId: activeAgent.id,
          role: 'system',
          text: `Errore: ${msg}`,
          timestamp: nowTime,
        },
      ]);
      setMoodFor(activeAgent.id, 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleSentinelDecision = async (approved: boolean) => {
    if (!pendingAction || loading || !activeAgent) return;
    setLoading(true);
    setMoodFor(activeAgent.id, 'thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          agent: {
            name: activeAgent.name,
            role: activeAgent.role,
            systemPrompt: activeAgent.systemPrompt,
            enabledSkills: activeAgent.enabledSkills,
          },
          approval: { approved, pendingAction },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Errore Sentinel');

      setPendingAction(null);
      if (data.profile) setProfile(data.profile);

      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          agentId: activeAgent.id,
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
      setMoodFor(activeAgent.id, approved ? 'happy' : 'idle');
      speakText(data.reply, activeAgent.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Errore Sentinel';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          agentId: activeAgent.id,
          role: 'system',
          text: `Errore: ${msg}`,
          timestamp: new Date().toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setMoodFor(activeAgent.id, 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAgent = (saved: AgentConfig) => {
    setAgents((prev) => {
      const exists = prev.some((a) => a.id === saved.id);
      if (exists) return prev.map((a) => (a.id === saved.id ? saved : a));
      return [...prev, saved];
    });
    setActiveAgentId(saved.id);
    setEditorState({ open: false, agent: null });
  };

  const handleDeleteAgent = (agentId: string) => {
    setAgents((prev) => {
      const next = prev.filter((a) => a.id !== agentId);
      if (next.length > 0 && activeAgentId === agentId) {
        setActiveAgentId(next[0].id);
      }
      return next;
    });
    setEditorState({ open: false, agent: null });
  };

  const awardXp = (amount: number) => {
    setProfile((prev) => {
      const xp = prev.xp + amount;
      return { ...prev, xp, level: Math.floor(xp / 250) + 1 };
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
      return { ...prev, xp, level: Math.floor(xp / 250) + 1, goals };
    });
  };

  const agentMessages = messages.filter((m) => m.agentId === activeAgent?.id);
  const xpInLevel = profile.xp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col bg-[#111318] text-[#e2e2e9]">
      {/* Hidden File Pickers for 1-tap Foto & Documenti */}
      <input
        ref={photoGalleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />
      <input
        ref={photoCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.txt,.csv,.md,.json,application/pdf,text/plain"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />

      {/* Top HUD — Material You */}
      <header className="bg-[#111318]/95 px-4 pt-3 pb-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {view === 'chat' && (
              <button
                type="button"
                onClick={() => setView('stage')}
                className="rounded-full bg-[#252a34] p-2.5 text-[#e2e2e9] transition active:scale-90 hover:bg-[#2f3542]"
                title="Torna alle Mascotte"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-[#e2e2e9]">
                  GEMY
                </span>
                <span className="rounded-full bg-[#2a3447] px-2.5 py-0.5 text-[10px] font-semibold text-[#a8c7fa]">
                  {agents.filter((a) => !a.paused).length} attivi
                </span>
              </div>
              <p className="text-[11px] text-[#c4c6d0]">
                Tocca una mascotte • Tieni premuto per parlare
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {firebaseConfigured ? (
              user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  title={`Connesso come ${user.email ?? 'Google'} — Clicca per uscire`}
                  className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {syncStatus === 'syncing' ? 'Sync...' : 'Sync'}
                  </span>
                  <LogOut className="h-3 w-3 opacity-70" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex items-center gap-1 rounded-full border border-indigo-500/40 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/30"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Accedi</span>
                </button>
              )
            ) : (
              <span
                title="Modalità locale (aggiungi le chiavi Firebase per il sync)"
                className="flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2 py-1 text-[10px] text-slate-400"
              >
                <CloudOff className="h-3 w-3" />
                <span className="hidden sm:inline">Locale</span>
              </span>
            )}

            <div className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{profile.streak}d</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1 text-right">
              <div className="flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Zap className="h-3 w-3" />
                <span>Lv.{profile.level}</span>
              </div>
              <div className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`rounded-xl border p-2 transition ${
                voiceEnabled
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
              title="Voce GEMY"
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Material You Segmented Pill Navigation */}
        <nav className="mt-3 grid grid-cols-2 gap-1.5 rounded-full bg-[#1b1f27] p-1">
          <button
            type="button"
            onClick={() => setView('stage')}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              view === 'stage' || view === 'chat'
                ? 'bg-[#a8c7fa] text-[#062e6f] shadow-sm'
                : 'text-[#c4c6d0] hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Palcoscenico
          </button>
          <button
            type="button"
            onClick={() => setView('goals')}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              view === 'goals'
                ? 'bg-[#a8c7fa] text-[#062e6f] shadow-sm'
                : 'text-[#c4c6d0] hover:text-white'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Goals ({profile.goals.filter((g) => !g.completed).length})
          </button>
        </nav>
      </header>

      {/* STAGE VIEW: Always-alive visual mascots */}
      {view === 'stage' && (
        <main className="relative flex-1 overflow-y-auto px-4 py-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {agents.map((agent) => {
              const mood: GemyMood = agent.paused
                ? 'paused'
                : agentMoods[agent.id] ?? 'idle';

              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                      navigator.vibrate(12);
                    }
                    setMenuAgentId(agent.id);
                  }}
                  onPointerDown={() => {
                    if (agent.paused) return;
                    longPressTimerRef.current = setTimeout(() => {
                      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                        navigator.vibrate([15, 30, 15]);
                      }
                      startVoiceForAgent(agent);
                    }, 500);
                  }}
                  onPointerUp={() => {
                    if (longPressTimerRef.current) {
                      clearTimeout(longPressTimerRef.current);
                    }
                  }}
                  onPointerLeave={() => {
                    if (longPressTimerRef.current) {
                      clearTimeout(longPressTimerRef.current);
                    }
                  }}
                  className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-[28px] px-4 py-6 text-center transition active:scale-95 ${
                    agent.paused
                      ? 'bg-[#1b1f27]/50 opacity-65'
                      : 'bg-[#1b1f27] hover:bg-[#232833] shadow-md'
                  }`}
                >
                  {/* Subtle Background Name */}
                  <span className="pointer-events-none absolute inset-x-2 top-2.5 truncate text-center text-lg font-black uppercase tracking-widest text-[#e2e2e9]/[0.11] select-none">
                    {agent.name}
                  </span>

                  <div className="relative z-10 mt-2">
                    <MascotAvatar mascot={agent.mascot} mood={mood} size="lg" />
                  </div>

                  {/* Skill Dots */}
                  <div
                    className="relative z-10 mt-4 flex items-center justify-center gap-1.5"
                    title={`${agent.enabledSkills.length} skill attive`}
                  >
                    {DEFAULT_SKILLS.map((sk) => {
                      const active = agent.enabledSkills.includes(sk.id);
                      return (
                        <span
                          key={sk.id}
                          className={`h-2 w-2 rounded-full transition ${
                            agent.paused
                              ? 'bg-[#44474e]'
                              : active
                                ? 'bg-[#a8c7fa] shadow-[0_0_6px_rgba(168,199,250,0.65)]'
                                : 'bg-[#363945]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </button>
              );
            })}

            {/* Add New Agent Card — Material You FAB-style card */}
            <button
              type="button"
              onClick={() => setEditorState({ open: true, agent: null })}
              className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-[#44474e] bg-[#1b1f27]/40 p-5 text-center transition active:scale-95 hover:border-[#a8c7fa] hover:bg-[#1b1f27]"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2a3447] text-[#a8c7fa]">
                <Plus className="h-8 w-8" />
              </div>
              <span className="mt-3 text-sm font-bold text-[#e2e2e9]">
                Nuovo Agente
              </span>
              <span className="mt-0.5 text-[11px] text-[#c4c6d0]">
                Nome, mascotte & skill
              </span>
            </button>
          </div>
        </main>
      )}

      {/* CHAT VIEW (for selected agent) */}
      {view === 'chat' && activeAgent && (
        <>
          <div className="flex items-center justify-between border-b border-slate-800/60 bg-slate-900/50 px-4 py-2">
            <div className="flex items-center gap-2.5">
              <MascotAvatar
                mascot={activeAgent.mascot}
                mood={agentMoods[activeAgent.id] ?? 'idle'}
                size="sm"
              />
              <div>
                <div className="text-sm font-bold text-white">
                  {activeAgent.name}
                </div>
                <div className="text-[11px] text-slate-400">
                  {activeAgent.role}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMenuAgentId(activeAgent.id)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              Azioni
            </button>
          </div>

          <main className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {agentMessages.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center text-xs text-slate-400">
                Inizia a parlare, scrivere o inviare foto/documenti a{' '}
                <strong className="text-white">{activeAgent.name}</strong>!
              </div>
            )}

            {agentMessages.map((m) => (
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
                  {m.attachmentName && (
                    <div className="mb-1.5 flex items-center gap-1.5 rounded-lg bg-black/25 px-2 py-1 text-xs">
                      <Paperclip className="h-3 w-3" />
                      <span>{m.attachmentName}</span>
                    </div>
                  )}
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
                        className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        Approva
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleSentinelDecision(false)}
                        className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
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
                {activeAgent.name} sta elaborando...
              </div>
            )}
            <div ref={chatEndRef} />
          </main>

          <footer className="border-t border-slate-800/80 bg-slate-950 px-4 py-3">
            {pendingAttachment && (
              <div className="mb-2 flex items-center justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-200">
                <span className="truncate">📎 {pendingAttachment.name}</span>
                <button
                  type="button"
                  onClick={() => setPendingAttachment(null)}
                  className="ml-2 font-bold text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() => startVoiceForAgent(activeAgent)}
                className={`shrink-0 rounded-xl border p-2.5 transition ${
                  listening
                    ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                ref={chatInputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Scrivi a ${activeAgent.name}...`}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />

              <button
                type="submit"
                disabled={loading || (!input.trim() && !pendingAttachment)}
                className="shrink-0 rounded-xl bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-500 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </footer>
        </>
      )}

      {/* GOALS VIEW */}
      {view === 'goals' && (
        <main className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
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
        </main>
      )}

      {/* 6-Option Action Sheet */}
      {menuAgent && (
        <ActionSheet
          agent={menuAgent}
          onClose={() => setMenuAgentId(null)}
          onTalk={() => startVoiceForAgent(menuAgent)}
          onWrite={() => {
            setActiveAgentId(menuAgent.id);
            setMenuAgentId(null);
            setView('chat');
            setTimeout(() => chatInputRef.current?.focus(), 100);
          }}
          onPhotoGallery={() => {
            setActiveAgentId(menuAgent.id);
            photoGalleryInputRef.current?.click();
          }}
          onPhotoCamera={() => {
            setActiveAgentId(menuAgent.id);
            photoCameraInputRef.current?.click();
          }}
          onDocument={() => {
            setActiveAgentId(menuAgent.id);
            docInputRef.current?.click();
          }}
          onInteract={() => {
            setMenuAgentId(null);
            setInteractAgent(menuAgent);
          }}
          onOptions={() => {
            setMenuAgentId(null);
            setEditorState({ open: true, agent: menuAgent });
          }}
        />
      )}

      {/* Create / Edit Agent Modal */}
      {editorState.open && (
        <AgentEditorModal
          initialAgent={editorState.agent}
          canDelete={agents.length > 1}
          onClose={() => setEditorState({ open: false, agent: null })}
          onSave={handleSaveAgent}
          onDelete={handleDeleteAgent}
        />
      )}

      {/* Agent-to-Agent Interaction Modal */}
      {interactAgent && (
        <InteractModal
          sourceAgent={interactAgent}
          otherAgents={agents.filter((a) => a.id !== interactAgent.id && !a.paused)}
          onClose={() => setInteractAgent(null)}
          onXpGained={awardXp}
        />
      )}
    </div>
  );
}
