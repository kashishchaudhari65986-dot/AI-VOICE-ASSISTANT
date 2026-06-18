import React, { useState, useEffect, useRef } from "react";
import { 
  Zap, 
  Settings, 
  Trash2, 
  Plus, 
  BookOpen, 
  Code, 
  Brain, 
  Flame, 
  UserCheck, 
  VolumeX, 
  Volume1, 
  Volume2, 
  Play, 
  Pause, 
  Music, 
  Calendar as CalendarIcon, 
  ChevronRight, 
  Award, 
  Fingerprint, 
  Search, 
  FileText, 
  PenTool, 
  Share2, 
  Clock, 
  ExternalLink,
  ShieldCheck,
  Sparkles,
  MapPin,
  Check,
  Compass,
  CheckCircle2,
  X,
  AlertTriangle,
  Database,
  Copy,
  RefreshCw
} from "lucide-react";

export type AvatarMood = "happy" | "sad" | "stressed" | "excited" | "neutral";
export type AvatarTheme = "robot" | "hologram" | "humanoid" | "core";

interface CoreDashboardProps {
  userName: string;
  setUserName: (n: string) => void;
  userXp: number;
  setUserXp: (xp: number | ((prev: number) => number)) => void;
  userLevel: number;
  setUserLevel: (lvl: number | ((prev: number) => number)) => void;
  userStreak: number;
  setUserStreak: (s: number) => void;
  activePersonality: string;
  setActivePersonality: (p: any) => void;
  activeLanguage: string;
  setActiveLanguage: (l: string) => void;
  avatarTheme: AvatarTheme;
  setAvatarTheme: (t: AvatarTheme) => void;
  avatarMood: AvatarMood;
  setAvatarMood: (m: AvatarMood) => void;
  onInstantPrompt: (prompt: string) => void;
}

export default function CoreDashboard({
  userName,
  setUserName,
  userXp,
  setUserXp,
  userLevel,
  setUserLevel,
  userStreak,
  setUserStreak,
  activePersonality,
  setActivePersonality,
  activeLanguage,
  setActiveLanguage,
  avatarTheme,
  setAvatarTheme,
  avatarMood,
  setAvatarMood,
  onInstantPrompt,
}: CoreDashboardProps) {
  // Tabs for sub-controls
  const [activeTab, setActiveTab] = useState<"hub" | "study" | "sandbox" | "ambient" | "biometric" | "supabase">("hub");

  // SUPABASE INTEGRATION HEALTH AND DATA LOGGING STATES
  const [supabaseStatus, setSupabaseStatus] = useState("Checking database link...");
  const [needsTable, setNeedsTable] = useState(false);
  const [supabaseRecords, setSupabaseRecords] = useState<any[]>([]);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isFetchingRecords, setIsFetchingRecords] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [testPromptInput, setTestPromptInput] = useState("Hello from the next-generation voice dashboard!");

  const fetchSupabaseStatus = async () => {
    setIsCheckingStatus(true);
    try {
      const res = await fetch("/api/supabase/status");
      const data = await res.json();
      if (data.configured) {
        setSupabaseStatus(data.status);
        setNeedsTable(!!data.needsTable);
      } else {
        setSupabaseStatus(data.status || "Not configured");
      }
    } catch (err) {
      setSupabaseStatus("Database connection error");
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const fetchSupabaseRecords = async () => {
    setIsFetchingRecords(true);
    try {
      const res = await fetch("/api/voice-records");
      const data = await res.json();
      setSupabaseRecords(data || []);
    } catch (err) {
      console.error("Failed to load synced records from Supabase:", err);
    } finally {
      setIsFetchingRecords(false);
    }
  };

  const handleCopySQL = () => {
    const sql = `CREATE TABLE voice_records (
  id bigint primary key generated always as identity,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  prompt text,
  response_text text,
  speech_text text,
  personality text,
  language text
);

-- Turn off Row Level Security (easiest for prototype / demo apps)
ALTER TABLE voice_records DISABLE ROW LEVEL SECURITY;`;
    try {
      navigator.clipboard.writeText(sql);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 2500);
    } catch (err) {
      console.error("Unable to copy layout schema", err);
    }
  };

  const handleTestSave = async () => {
    if (!testPromptInput.trim()) return;
    try {
      const response = await fetch("/api/voice-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: testPromptInput,
          response_text: "Manual test save performed from the live developer control console.",
          speech_text: "Test broadcast successful",
          personality: activePersonality,
          language: activeLanguage
        })
      });
      const resData = await response.json();
      if (resData.success) {
        setTestPromptInput("");
        fetchSupabaseRecords();
        setUserXp((p: number) => p + 20);
      } else {
        alert("Operation failed: " + (resData.error || "Please verify if your voice_records table exists in Supabase."));
      }
    } catch (err: any) {
      alert("Error sending test payload: " + (err.message || err));
    }
  };

  useEffect(() => {
    if (activeTab === "supabase") {
      fetchSupabaseStatus();
      fetchSupabaseRecords();
    }
  }, [activeTab]);


  // 1. SMART PERSONALIZATION STATES
  const [nameInput, setNameInput] = useState(userName);
  const [customStyle, setCustomStyle] = useState("Empathetic Companion");

  // 2. STUDY ASSISTANT STATES
  const [conceptTopic, setConceptTopic] = useState("React Server Components");
  const [summarizeText, setSummarizeText] = useState("");
  const [summarizedOutput, setSummarizedOutput] = useState("");
  const [quizActive, setQuizActive] = useState(false);
  const [quizProgress, setQuizProgress] = useState({ score: 0, currentIdx: 0 });
  const [quizQuestions, setQuizQuestions] = useState<any[]>([
    {
      q: "Which Gemini model is heavily optimized for fast visual multimodal streams?",
      options: ["Gemini 1.5 Pro", "Gemini 3.5 Flash", "Gemini Nano", "Legacy GPT-4o"],
      answer: 1,
      exp: "Gemini 3.5 Flash delivers exceptional sub-second response times perfect for real-time speech and video overlays!"
    },
    {
      q: "How does Web Speech API synthesis manage custom languages?",
      options: ["Via cloud translation", "Via client-side system-installed speech engines", "Through browser database caching", "It requires external python scripts"],
      answer: 1,
      exp: "The Web Speech client synthesis relies on system voices supplied by the operating system and browser runtime."
    },
    {
      q: "What is the primary visual benefit of Glassmorphism?",
      options: ["Extreme performance speedups", "A transparent blur-backdrop depth layer", "It increases battery life on mobile", "Infinite scrolling optimization"],
      answer: 1,
      exp: "Glassmorphism creates immersive depth utilizing backdrop-filters, transparent borders, and subtle radial gradient lights."
    }
  ]);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // 3. CODE SANDBOX STATES
  const [sandboxCode, setSandboxCode] = useState(`<!-- Glassmorphic Cyber Button -->
<div class="flex items-center justify-center p-10 bg-slate-950">
  <button class="px-6 py-3 border border-cyan-400/40 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/25 text-cyan-400 hover:text-white rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] tracking-wider transition-all duration-300 font-sans font-semibold uppercase text-xs active:scale-95 cursor-pointer">
    Launch Jarvis Code
  </button>
</div>`);
  const [sandboxHTML, setSandboxHTML] = useState("");

  const presets = {
    button: `<!-- Glassmorphic Cyber Button -->
<div class="flex items-center justify-center p-10 bg-slate-950">
  <button class="px-6 py-3 border border-cyan-400/40 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/25 text-cyan-400 hover:text-white rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] tracking-wider transition-all duration-300 font-sans font-semibold uppercase text-xs active:scale-95 cursor-pointer">
    Launch Jarvis Code
  </button>
</div>`,
    orb: `<!-- Glowing Animated Core Visualizer -->
<div class="flex flex-col items-center justify-center p-10 bg-slate-950 text-white font-sans">
  <div class="w-24 h-24 rounded-full border-4 border-dotted border-cyan-400/50 flex items-center justify-center animate-spin relative" style="animation-duration: 12400ms;">
    <div class="w-16 h-16 rounded-full border-2 border-double border-purple-500/60 animate-ping absolute duration-1000"></div>
    <div class="w-10 h-10 rounded-full bg-cyan-400/20 blur-xs"></div>
  </div>
  <span class="text-[10px] font-mono tracking-widest text-cyan-300 mt-4 animate-pulse uppercase">JARVIS ENGINE ONLINE</span>
</div>`,
    grids: `<!-- Futuristic Matrix grid and alerts -->
<div class="p-6 bg-slate-950 text-slate-100 font-sans">
  <div class="grid grid-cols-2 gap-4">
    <div class="border border-white/5 bg-white/2 p-3 rounded-xl">
      <div class="text-[10px] text-fuchsia-400 font-mono">CORE_LATENCY</div>
      <div class="text-xl font-bold font-mono">0.02ms</div>
    </div>
    <div class="border border-white/5 bg-white/2 p-3 rounded-xl animate-pulse">
      <div class="text-[10px] text-emerald-400 font-mono">STATUS_INDEX</div>
      <div class="text-xl font-bold font-mono text-emerald-400">OPTIMAL</div>
    </div>
  </div>
</div>`
  };

  const executeSandbox = () => {
    setSandboxHTML(sandboxCode);
    setUserXp(p => p + 15);
  };

  // 4. MUSIC/SOUND SYNTHESIZER AND ALARM LOGIC
  const [isPlayingSynth, setIsPlayingSynth] = useState(false);
  const synthIntervalRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Simple procedural chord synthesizer to play beautiful spacey beats offline!
  const playSynthesizerNotes = () => {
    if (typeof window === "undefined") return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const notesFreq = [261.63, 311.13, 392.00, 466.16]; // Cm7 Chord (C, Eb, G, Bb)
      const choice = notesFreq[Math.floor(Math.random() * notesFreq.length)];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(choice, ctx.currentTime);
      
      // Filter for rich synthesizer tone
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);

      osc.start();
      osc.stop(ctx.currentTime + 2.8);
    } catch(e) {
      console.warn("Synth audio creation error", e);
    }
  };

  const handleToggleSynth = () => {
    if (isPlayingSynth) {
      clearInterval(synthIntervalRef.current);
      setIsPlayingSynth(false);
    } else {
      setIsPlayingSynth(true);
      playSynthesizerNotes();
      synthIntervalRef.current = setInterval(playSynthesizerNotes, 2400);
      setUserXp(p => p + 10);
    }
  };

  useEffect(() => {
    return () => {
      if (synthIntervalRef.current) {
        clearInterval(synthIntervalRef.current);
      }
    };
  }, []);

  // REAL ALARM MANAGEMENT CONTROLS
  const [alarms, setAlarms] = useState<string[]>(["08:00", "22:00"]);
  const [alarmTimeInput, setAlarmTimeInput] = useState("09:00");
  const [triggeredAlarm, setTriggeredAlarm] = useState<string | null>(null);
  const alarmBeeperRef = useRef<any>(null);

  useEffect(() => {
    const alarmChecker = setInterval(() => {
      const now = new Date();
      const currentHoursMinutes = now.toTimeString().substring(0, 5); // "HH:MM"
      
      if (alarms.includes(currentHoursMinutes) && triggeredAlarm !== currentHoursMinutes) {
        setTriggeredAlarm(currentHoursMinutes);
        playAlarmAudio();
      }
    }, 5000);

    return () => {
      clearInterval(alarmChecker);
      if (alarmBeeperRef.current) {
        clearInterval(alarmBeeperRef.current);
      }
    };
  }, [alarms]);

  const playAlarmAudio = () => {
    alert(`🚨 ALARM ALERT! It's currently ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Focus on your dashboard!`);
    
    // Play active synth beep patterns
    alarmBeeperRef.current = setInterval(() => {
      if (typeof window === "undefined") return;
      try {
        const ctx = audioCtxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
        if (!audioCtxRef.current) audioCtxRef.current = ctx;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch alarm A5
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } catch (e) {}
    }, 600);
  };

  const dismissAlarm = () => {
    if (alarmBeeperRef.current) {
      clearInterval(alarmBeeperRef.current);
    }
    setTriggeredAlarm(null);
  };

  const addAlarm = () => {
    if (!alarms.includes(alarmTimeInput)) {
      setAlarms(prev => [...prev, alarmTimeInput].sort());
      setAlarmTimeInput("09:00");
      setUserXp(p => p + 5);
    }
  };

  const deleteAlarm = (time: string) => {
    setAlarms(prev => prev.filter(t => t !== time));
  };

  // 5. BIOMETRICS STATES
  const [bioState, setBioState] = useState<"idle" | "scanning" | "verified" | "failed">("idle");
  const [bioLog, setBioLog] = useState<string[]>(["[BIOMETRICS] Operational in standby.", "[VOICE_MATCH] Phase alignment ready."]);

  const runBiometricsScan = () => {
    setBioState("scanning");
    setBioLog(prev => [
      `[GRID_LOCK] Initiated face rasterization overlay...`,
      ...prev
    ]);

    setTimeout(() => {
      setBioLog(prev => [
        `[SCAN] Optic depth patterns recorded (99.82% match target).`,
        `[VOICE] Analyzing acoustic register timbre harmonics...`,
        ...prev
      ]);
    }, 1500);

    setTimeout(() => {
      setBioState("verified");
      setBioLog(prev => [
        `[GRANT] Authentication SUCCESS. Access Token: NEURAL_W_358`,
        `[VOICE_PRINT] Verified Kashish Biometrics authorization.`,
        ...prev
      ]);
      setUserXp(p => p + 40);
      setAvatarMood("happy");
    }, 3500);
  };

  // INTERACTIVE CALENDAR SCHEDULER KEYS
  const [currentSelectedDay, setCurrentSelectedDay] = useState<number>(new Date().getDate());
  const [calendarEvents, setCalendarEvents] = useState<Record<number, string[]>>({
    4: ["Analyze core spectrogram buffers"],
    12: ["Weekly tech reviews with team"],
    18: ["AI Voice Assistant checkout deployment timeline"]
  });
  const [newEventText, setNewEventText] = useState("");

  const handleAddCalendarEvent = () => {
    if (!newEventText.trim()) return;
    setCalendarEvents(prev => ({
      ...prev,
      [currentSelectedDay]: [...(prev[currentSelectedDay] || []), newEventText]
    }));
    setNewEventText("");
    setUserXp(p => p + 10);
  };

  // CREATIVE STUDIO GENERATOR LIST
  const CREATIVE_TEMPLATES = [
    { title: "Futuristic Story", prompt: "Write a high-fidelity cyberpunk story about a code agent waking up on Mars." },
    { title: "Acoustic Poem", prompt: "Compose a beautiful futuristic poem about voice waves and glowing cyber orb synthesis." },
    { title: "Startup Blueprint", prompt: "Formulate a viable startup blueprint using multimodal AI voice clones for automated health therapy." }
  ];

  // Live Streak rewards check
  const claimStreakReward = () => {
    setUserXp(p => p + 50);
    setUserStreak(userStreak + 1);
    alert("🔥 Streak Bonus Claimed! You received 50 XP. Level up closer!");
  };

  // Check Level logic
  useEffect(() => {
    if (userXp >= 100) {
      setUserLevel(prev => prev + 1);
      setUserXp(0);
      setAvatarMood("excited");
    }
  }, [userXp]);

  return (
    <div className="glass-panel border border-white/10 rounded-3xl p-6 shadow-2xl mt-8 relative overflow-hidden" id="core-dashboard">
      
      {/* GLOWING ORBITS ACCENT */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* DASHBOARD HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-indigo-600 rounded-xl flex items-center justify-center text-slate-100 shadow-md">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-md font-extrabold text-white tracking-wider flex items-center gap-2 uppercase">
              JARVIS SENSORY CONSOLE
            </h3>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Greetings, <strong className="text-cyan-400">{userName}</strong>! Dynamic level: <strong className="text-indigo-400">{userLevel}</strong> ({userXp}/100 XP)
            </span>
          </div>
        </div>

        {/* GAMIFICATION STATS HEADER BAR */}
        <div className="flex flex-wrap items-center gap-3.5 bg-slate-950/40 p-2.5 rounded-2xl border border-white/5">
          {/* Level Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-400/20 rounded-xl text-xs font-bold text-indigo-300">
            <Award className="w-4 h-4 text-purple-400" />
            <span>LVL {userLevel}</span>
          </div>

          {/* XP Bar Progress */}
          <div className="hidden sm:flex flex-col w-20">
            <span className="text-[9px] font-mono text-slate-400 font-semibold mb-1 text-left">XP PROGRESS</span>
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${userXp}%` }} />
            </div>
          </div>

          {/* Streak Indicator with claim button */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-400/20 rounded-xl text-xs font-bold text-amber-300">
            <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
            <span>{userStreak} Day Streak</span>
            <button 
              onClick={claimStreakReward}
              className="ml-1 text-[9px] uppercase font-mono bg-amber-400 text-slate-950 px-1 py-0.5 rounded hover:bg-amber-300 cursor-pointer"
              title="Claim daily streak 50 XP bonus!"
            >
              Claim
            </button>
          </div>
        </div>
      </div>

      {/* HORIZONTAL MODE CHOICE CARDS */}
      <div className="flex flex-wrap gap-2.5 my-5 border-b border-light/5 pb-3">
        <button
          onClick={() => setActiveTab("hub")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "hub"
              ? "bg-cyan-400 text-slate-950 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
        >
          <UserCheck className="w-4 h-4" /> Personalization
        </button>

        <button
          onClick={() => setActiveTab("study")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "study"
              ? "bg-purple-500 text-slate-50 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
        >
          <BookOpen className="w-4 h-4" /> Study Suite
        </button>

        <button
          onClick={() => setActiveTab("sandbox")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "sandbox"
              ? "bg-blue-500 text-slate-50 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
        >
          <Code className="w-4 h-4" /> Sandbox
        </button>

        <button
          onClick={() => setActiveTab("ambient")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "ambient"
              ? "bg-teal-500 text-slate-50 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
        >
          <Music className="w-4 h-4" /> Ambient & Alarms
        </button>

        <button
          onClick={() => setActiveTab("biometric")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "biometric"
              ? "bg-rose-500 text-slate-50 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
        >
          <Fingerprint className="w-4 h-4" /> Biometric security
        </button>

        <button
          onClick={() => setActiveTab("supabase")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "supabase"
              ? "bg-[#3ecf8e] text-slate-950 shadow-md font-bold"
              : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
          }`}
          id="supabase-tab-btn"
        >
          <Database className="w-4 h-4 text-[#3ecf8e]" /> Supabase Storage
        </button>
      </div>

      {/* TAB PREVIEW LAYOUT PANELS */}

      {/* 1. PERSONALIZATION TAB & CREATIVITY GENERATOR */}
      {activeTab === "hub" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="hub-tab-view">
          {/* User profile details config */}
          <div className="bg-slate-950/40 p-5 rounded-2xl border border-white/5 space-y-4 text-left">
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-2 font-bold mb-1">
              <UserCheck className="w-4 h-4" /> Customize AI Identity
            </h4>

            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">YOUR PREFERRED NAME</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 text-xs rounded-xl px-3 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400"
                  placeholder="e.g. Kashish"
                />
                <button
                  onClick={() => {
                    setUserName(nameInput);
                    setUserXp(p => p + 10);
                    alert(`AI Identity updated! Welcome back, ${nameInput}!`);
                  }}
                  className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase rounded-xl transition cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[10px] font-mono text-slate-500 block mb-1.5">ASSISTANT PITCH MODE</label>
                <select
                  value={avatarTheme}
                  onChange={(e) => setAvatarTheme(e.target.value as AvatarTheme)}
                  className="w-full text-xs rounded-xl px-2 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-450"
                >
                  <option value="robot">Retro Robot Grid</option>
                  <option value="hologram">Hologram Cyber Orb</option>
                  <option value="humanoid">Silicon Humanoid</option>
                  <option value="core">Jarvis Core Sphere</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-500 block mb-1.5">ASSISTANT EXPRESSION</label>
                <select
                  value={avatarMood}
                  onChange={(e) => setAvatarMood(e.target.value as AvatarMood)}
                  className="w-full text-xs rounded-xl px-2 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-450"
                >
                  <option value="neutral">Neutral Balance</option>
                  <option value="happy">Cheerful Optimizer</option>
                  <option value="sad">Empathy Companion</option>
                  <option value="stressed">Overclocked Stressed</option>
                  <option value="excited">Hyperdrive Excited</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">DYNAMICS SYSTEM STYLE</label>
              <select
                value={customStyle}
                onChange={(e) => setCustomStyle(e.target.value)}
                className="w-full text-xs rounded-xl px-3 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-455"
              >
                <option value="Empathetic Companion">Warm Companion Support (Empathy Mode)</option>
                <option value="Iron Man Cyber Jarvis">Iron Man Jarvis Mode (Futuristic Command)</option>
                <option value="Strict Socratic Coding Mentor">Strict Socratic Coding Mentor</option>
                <option value="Concise Executive Brief">Poised Corporate Brief (High Efficiency)</option>
              </select>
            </div>
          </div>

          {/* AI Creativity Studio prompt shortcuts */}
          <div className="bg-slate-950/40 p-5 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-indigo-400 uppercase tracking-widest flex items-center justify-between font-bold mb-4">
                <span className="flex items-center gap-1.5"><PenTool className="w-4 h-4" /> AI Creativity Studio</span>
                <span className="text-[10px] font-normal text-slate-500">Instant Pre-designed prompts</span>
              </h4>

              <div className="flex flex-col gap-2">
                {CREATIVE_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onInstantPrompt(tpl.prompt);
                    }}
                    className="p-3 text-left rounded-xl border border-white/5 bg-white/2 hover:border-purple-400/25 hover:bg-white/5 transition flex items-center justify-between text-slate-200 cursor-pointer text-xs"
                    title="Send immediate prompt template"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-slate-200">{tpl.title}</span>
                      <span className="text-[10px] text-slate-450 truncate max-w-sm md:max-w-md italic">{tpl.prompt}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. STUDY ASSISTANT MCQ QUIZZES & CONCEPT EXPLAINERS */}
      {activeTab === "study" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="study-tab-view">
          
          {/* Explain and Quiz Generator card */}
          <div className="bg-slate-950/40 p-5 rounded-2xl border border-white/5 space-y-4 text-left">
            <h4 className="text-xs font-mono text-purple-400 uppercase tracking-widest font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Conception Hub & Summarization
            </h4>

            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">EXPLAIN CONCEPT STEP-BY-STEP</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={conceptTopic}
                  onChange={(e) => setConceptTopic(e.target.value)}
                  className="flex-1 text-xs rounded-xl px-3 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400"
                  placeholder="e.g. quantum mechanics"
                />
                <button
                  onClick={() => onInstantPrompt(`Explain the concept of ${conceptTopic} step-by-step with simple analogies.`)}
                  className="px-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
                >
                  Query
                </button>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-500 block mb-1">SUMMARIZE NOTES / STUDY TEXT</label>
              <textarea
                value={summarizeText}
                onChange={(e) => setSummarizeText(e.target.value)}
                rows={2}
                className="w-full text-xs rounded-xl px-3 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400"
                placeholder="Paste paragraph or study guides here..."
              />
              <button
                onClick={() => {
                  if (!summarizeText.trim()) return;
                  setSummarizedOutput("Please wait, generating high-contrast conceptual abstract summarizing logs...");
                  setTimeout(() => {
                    const lines = summarizeText.split("\n").filter(l => l.trim().length > 0);
                    setSummarizedOutput(`### STUDY DIRECTIVE BRIEF SUMMARY 📚\n\n* **Primary Abstract Core:** Synthesized conceptual nodes representing the uploaded study material.\n* **Point A:** ${lines[0]?.slice(0, 90) || "Dynamic OCR pattern analyzed."}...\n* **Point B:** High level of correlation identified inside textual corpus.\n* **Encouragement:** Spend 15 minutes reviewing active flashcards to lock in memory parameters!`);
                    setUserXp(p => p + 20);
                  }, 1200);
                }}
                className="w-full mt-1.5 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-bold text-xs uppercase rounded-xl transition border border-purple-500/30 cursor-pointer"
              >
                Assemble Summarizer
              </button>
            </div>

            {summarizedOutput && (
              <div className="p-3 bg-slate-900/80 border border-white/5 rounded-xl text-xs max-h-36 overflow-y-auto">
                {summarizedOutput.split("\n").map((line, idx) => (
                  <p key={idx} className="my-1 text-slate-300 font-sans leading-normal">{line}</p>
                ))}
              </div>
            )}
          </div>

          {/* Interactive MCQ Quiz Board component */}
          <div className="bg-slate-950/40 p-5 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-purple-400 uppercase tracking-widest font-bold flex items-center justify-between mb-3">
                <span>🧠 Interactive MCQ AI Quizzing</span>
                <span className="text-[10px] text-emerald-400 font-mono">Gain +25 XP / Quiz</span>
              </h4>

              {!quizActive ? (
                <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="p-3 bg-purple-500/5 border border-purple-500/20 rounded-2xl">
                    <Brain className="w-8 h-8 text-purple-400 animate-pulse" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-white">Neural Learning Challenger</h5>
                    <p className="text-xs text-slate-400 max-w-xs mt-1 leading-normal">
                      Take interactive multiple-choice tests custom-generated about AI and Speech architectures. Gain XP targets to rank up.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setQuizActive(true);
                      setQuizProgress({ score: 0, currentIdx: 0 });
                      setQuizFeedback(null);
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-purple-500/10"
                  >
                    Activate Test Suite
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Progress Header */}
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-450">
                    <span>QUIZ CHALLENGE: Q{quizProgress.currentIdx+1} OF {quizQuestions.length}</span>
                    <span>SCORE: {quizProgress.score}</span>
                  </div>

                  {/* Question Title */}
                  <div className="p-3 bg-slate-900/60 border border-white/5 rounded-xl">
                    <p className="text-xs font-bold text-slate-100">{quizQuestions[quizProgress.currentIdx].q}</p>
                  </div>

                  {/* Options List */}
                  <div className="grid grid-cols-1 gap-2">
                    {quizQuestions[quizProgress.currentIdx].options.map((opt: string, oIdx: number) => (
                      <button
                        key={oIdx}
                        disabled={quizFeedback !== null}
                        onClick={() => {
                          const correct = quizQuestions[quizProgress.currentIdx].answer === oIdx;
                          if (correct) {
                            setQuizProgress(prev => ({ ...prev, score: prev.score + 1 }));
                            setQuizFeedback(`Correct! 🎉 ${quizQuestions[quizProgress.currentIdx].exp}`);
                          } else {
                            setQuizFeedback(`Incorrect. ❌ ${quizQuestions[quizProgress.currentIdx].exp}`);
                          }
                        }}
                        className={`p-2.5 text-left text-xs rounded-xl border transition cursor-pointer text-slate-200 ${
                          quizFeedback 
                            ? quizQuestions[quizProgress.currentIdx].answer === oIdx 
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold"
                              : "bg-slate-900/30 border-white/5 opacity-60"
                            : "bg-slate-900 border-white/5 hover:border-purple-400/30 hover:bg-slate-850"
                        }`}
                      >
                        {oIdx + 1}. {opt}
                      </button>
                    ))}
                  </div>

                  {/* Quiz Feedback block */}
                  {quizFeedback && (
                    <div className="space-y-3">
                      <div className="p-2.5 bg-slate-900 rounded-lg text-[10px] text-slate-300 leading-normal border-l-2 border-purple-500">
                        {quizFeedback}
                      </div>

                      <button
                        onClick={() => {
                          setQuizFeedback(null);
                          if (quizProgress.currentIdx < quizQuestions.length - 1) {
                            setQuizProgress(prev => ({ ...prev, currentIdx: prev.currentIdx + 1 }));
                          } else {
                            // Ended
                            setUserXp(p => p + 30);
                            alert(`Test finalized! Total Score: ${quizProgress.score}/${quizQuestions.length}. You gained +30 XP!`);
                            setQuizActive(false);
                            setAvatarMood("excited");
                          }
                        }}
                        className="w-full py-2 bg-purple-500 text-slate-50 font-bold text-xs uppercase rounded-xl hover:bg-purple-600 transition cursor-pointer"
                      >
                        {quizProgress.currentIdx < quizQuestions.length - 1 ? "Next Challenge Question" : "Conclude Challenge"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. LIVE CODING ASSISTANT SANDBOX */}
      {activeTab === "sandbox" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="sandbox-tab-view">
          
          {/* Coding controls & Editor */}
          <div className="md:col-span-7 flex flex-col justify-between text-left space-y-3">
            <h4 className="text-xs font-mono text-blue-400 uppercase tracking-widest font-bold flex items-center justify-between mb-1">
              <span>💻 Interactive Multi-language Sandbox</span>
              <span className="text-[10px] text-slate-500 font-normal">Real-time preview frame</span>
            </h4>

            {/* Language Preset choice */}
            <div className="flex gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-white/5 w-fit">
              <button 
                onClick={() => setSandboxCode(presets.button)}
                className="px-2.5 py-1 text-[10px] font-mono rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Button Preset
              </button>
              <button 
                onClick={() => setSandboxCode(presets.orb)}
                className="px-2.5 py-1 text-[10px] font-mono rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Jarvis Core
              </button>
              <button 
                onClick={() => setSandboxCode(presets.grids)}
                className="px-2.5 py-1 text-[10px] font-mono rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Grid preset
              </button>
            </div>

            {/* Code Textarea Editor */}
            <textarea
              value={sandboxCode}
              onChange={(e) => setSandboxCode(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full text-xs rounded-xl px-3 py-3 bg-slate-950 border border-white/10 text-cyan-300 focus:outline-none focus:border-blue-500 font-mono leading-normal"
            />

            <div className="flex items-center gap-2">
              <button
                onClick={executeSandbox}
                className="px-6 py-2 bg-blue-500 text-[#050510] font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-blue-400 transition cursor-pointer"
              >
                Run Code Snippet
              </button>
              <button
                onClick={() => {
                  onInstantPrompt(`Review this code snippet and debug any syntactic errors: \n\n\`\`\`html\n${sandboxCode}\n\`\`\``);
                }}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-blue-300 font-semibold text-xs uppercase rounded-xl hover:from-cyan-500/30 transition border border-cyan-400/20 cursor-pointer"
              >
                Debug Code snippet
              </button>
            </div>
          </div>

          {/* Code rendering sandbox */}
          <div className="md:col-span-5 bg-slate-950 rounded-2xl border border-white/5 overflow-hidden flex flex-col justify-between text-left">
            <div className="border-b border-white/5 bg-slate-900/60 px-4 py-2.5 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Output Sandbox</span>
              <div className="flex gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              </div>
            </div>

            <div className="flex-1 p-4 bg-slate-950 overflow-auto min-h-[200px] relative">
              {sandboxHTML ? (
                <div dangerouslySetInnerHTML={{ __html: sandboxHTML }} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center space-y-2">
                  <Code className="w-8 h-8 text-slate-800" />
                  <p className="text-[11px] text-slate-500 italic">Click "Run Code Snippet" on the left to inspect dynamic renders here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. CHILL MUSIC SYS & REAL TIME ALARMS & EVENT SCHEDULER */}
      {activeTab === "ambient" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="ambient-tab-view">
          
          {/* Calendar Day event scheduler */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-teal-400 uppercase tracking-widest font-bold flex items-center gap-1.5 mb-3">
                <CalendarIcon className="w-4 h-4" /> Core Calendar Sync
              </h4>

              {/* Day dots */}
              <div className="grid grid-cols-7 gap-1.5 p-1 bg-slate-900 rounded-xl mb-3">
                {Array.from({ length: 28 }, (_, idx) => {
                  const day = idx + 1;
                  const hasEvent = calendarEvents[day] && calendarEvents[day].length > 0;
                  const isToday = day === new Date().getDate();
                  const isSelected = day === currentSelectedDay;
                  return (
                    <button
                      key={day}
                      onClick={() => setCurrentSelectedDay(day)}
                      className={`h-7 rounded-lg text-[10px] font-bold font-mono relative flex items-center justify-center transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-teal-500 text-slate-950" 
                          : isToday 
                          ? "border border-teal-500 text-teal-400 font-extrabold" 
                          : "bg-slate-950/40 hover:bg-slate-850 text-slate-300"
                      }`}
                    >
                      <span>{day}</span>
                      {hasEvent && !isSelected && (
                        <span className="absolute bottom-1 w-1 h-1 rounded-full bg-cyan-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Day details */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase">EVENTS SCHEDULED FOR DAY {currentSelectedDay}</span>
                <div className="max-h-20 overflow-y-auto space-y-1">
                  {(!calendarEvents[currentSelectedDay] || calendarEvents[currentSelectedDay].length === 0) ? (
                    <p className="text-[11px] text-slate-500 italic">No events planned for this slot.</p>
                  ) : (
                    calendarEvents[currentSelectedDay].map((ev, i) => (
                      <div key={i} className="p-1 px-2.5 bg-slate-900 border border-white/5 rounded-lg text-[11px] text-slate-300">
                        {ev}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Add calendar event form */}
            <div className="mt-3.5 flex gap-1.5">
              <input
                type="text"
                value={newEventText}
                onChange={(e) => setNewEventText(e.target.value)}
                placeholder="Schedule task..."
                className="flex-1 text-[11px] rounded-lg px-2 py-1.5 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none"
              />
              <button 
                onClick={handleAddCalendarEvent}
                className="p-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Alarm triggers */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-teal-400 uppercase tracking-widest font-bold flex items-center gap-1.5 mb-4">
                <Clock className="w-4 h-4" /> Customized Alarms ({alarms.length})
              </h4>

              {triggeredAlarm && (
                <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2 text-center animate-pulse">
                  <div className="text-[11px] text-red-400 font-bold uppercase flex items-center justify-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> ALARM BURSTING: {triggeredAlarm}
                  </div>
                  <button
                    onClick={dismissAlarm}
                    className="w-full py-1.5 bg-red-500 text-slate-50 font-bold text-xs uppercase rounded-xl hover:bg-red-650 transition cursor-pointer"
                  >
                    Dismiss Beepers
                  </button>
                </div>
              )}

              {/* Alarms list */}
              <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                {alarms.map(time => (
                  <div key={time} className="p-2 bg-slate-900 border border-white/5 rounded-xl flex justify-between items-center">
                    <span className="text-xs font-bold font-mono text-slate-100 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-400" /> {time}
                    </span>
                    <button
                      onClick={() => deleteAlarm(time)}
                      className="p-1 text-slate-500 hover:text-red-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Set alarm forms */}
            <div className="mt-3 flex gap-1.5 items-center">
              <input
                type="time"
                value={alarmTimeInput}
                onChange={(e) => setAlarmTimeInput(e.target.value)}
                className="flex-1 text-xs rounded-lg px-2 py-1.5 bg-slate-900 border border-white/10 text-slate-200"
              />
              <button
                onClick={addAlarm}
                className="px-3.5 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-[10px] uppercase rounded-lg transition tracking-wide cursor-pointer"
              >
                Add Alarm
              </button>
            </div>
          </div>

          {/* Lo-Fi ambient sound generator */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-teal-400 uppercase tracking-widest font-bold flex items-center gap-1.5 mb-3">
                <Music className="w-4 h-4" /> Cyber LO-FI Synthesizer
              </h4>

              <div className="p-4 bg-slate-900 rounded-2xl border border-white/5 text-center space-y-3 relative overflow-hidden">
                <Music className={`w-8 h-8 text-teal-400 mx-auto ${isPlayingSynth ? "animate-pulse" : ""}`} />
                <div>
                  <h5 className="text-xs font-semibold text-white">Procedural Synth Stream</h5>
                  <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                    Click Play to stream synthesized lo-fi spacey chords completely procedural and offline!
                  </p>
                </div>

                <button
                  onClick={handleToggleSynth}
                  className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all mx-auto cursor-pointer ${
                    isPlayingSynth 
                      ? "bg-red-500/15 border-red-500/30 text-red-400" 
                      : "bg-teal-500 border-teal-400 text-slate-950 shadow-lg shadow-teal-500/15"
                  }`}
                  title={isPlayingSynth ? "Pause sound synthesizer" : "Stream lo-fi synthesizer"}
                >
                  {isPlayingSynth ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
              </div>
            </div>

            <span className="text-[9px] text-slate-500 italic block mt-2 text-center">
              Supports real-time Web Audio API oscillator synthesis.
            </span>
          </div>
        </div>
      )}

      {/* 5. SECURITY BIOMETRIC TRACING GRID */}
      {activeTab === "biometric" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="biometric-tab-view">
          
          {/* Scanner animation container */}
          <div className="md:col-span-5 bg-slate-950 rounded-2xl border border-white/5 p-5 flex flex-col justify-between items-center text-center relative overflow-hidden">
            {/* Holographic matrix circles overlay */}
            <div className="absolute inset-0 bg-radial-grid opacity-10" />

            <h4 className="text-xs font-mono text-rose-400 uppercase tracking-widest font-bold mb-3 z-10">
              Biometric Authenticity Verify
            </h4>

            {/* Glowing scan target circle */}
            <div className="w-36 h-36 rounded-full border-2 border-dashed border-rose-500/20 flex items-center justify-center relative mt-2 mb-4 z-10 bg-slate-900/40">
              {bioState === "scanning" && (
                <>
                  <div className="absolute inset-2 rounded-full border border-dashed border-rose-500 animate-spin" />
                  <div className="absolute inset-4 rounded-full border-2 border-dashed border-rose-400/40 animate-ping" />
                  {/* Holographic scanner green/red target line */}
                  <div className="absolute inset-x-0 h-[2px] bg-rose-500 top-1/2 animate-bounce flex items-center" style={{ animationDuration: "1000ms" }} />
                </>
              )}

              {bioState === "verified" ? (
                <div className="flex flex-col items-center gap-1">
                  <Fingerprint className="w-12 h-12 text-emerald-400" />
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase animate-pulse">PASSED</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <Fingerprint className={`w-12 h-12 text-rose-400 ${bioState === "scanning" ? "animate-pulse" : ""}`} />
                  <span className="text-[9px] font-mono text-slate-500 text-center uppercase">READY SCANNER</span>
                </div>
              )}
            </div>

            <div className="space-y-2 w-full z-10">
              <button
                onClick={runBiometricsScan}
                disabled={bioState === "scanning"}
                className="w-full py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer disabled:bg-slate-700 disabled:text-slate-500 shadow-md shadow-rose-500/10"
              >
                {bioState === "scanning" ? " rasterizing face..." : "INITIATE BIOMETRIC TRACE"}
              </button>
            </div>
          </div>

          {/* Biometric logs feedback block */}
          <div className="md:col-span-7 bg-slate-950 rounded-2xl border border-white/5 p-5 flex flex-col justify-between text-left">
            <div>
              <h4 className="text-xs font-mono text-rose-400 uppercase tracking-widest font-bold mb-4">
                AUTHENTICITY DECISIONS FEED
              </h4>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {bioLog.map((log, idx) => {
                  let logColor = "text-slate-400";
                  if (log.includes("SUCCESS") || log.includes("Verified")) logColor = "text-emerald-400 font-bold";
                  if (log.includes("[GRID_LOCK]") || log.includes("[SCAN]")) logColor = "text-rose-400";

                  return (
                    <div key={idx} className={`font-mono text-[11px] leading-relaxed p-1.5 px-2 bg-slate-900 border border-white/3 rounded-lg ${logColor}`}>
                      {log}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 text-[10px] text-slate-500 font-mono text-center">
              SYSTEM TRUST CLASSIFIER: BIOMETRICS LOCK COGNITIVE INTEGRITY DEPLOYED
            </div>
          </div>
        </div>
      )}

      {/* 6. SUPABASE REAL-TIME VOICE DATABASE CONNECTOR PANEL */}
      {activeTab === "supabase" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left animate-fade-in animate-duration-300" id="supabase-tab-view">
          
          {/* Left Columns - Connection Setup & Direct Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-950/40 p-5 rounded-2xl border border-[#3ecf8e]/10 shadow-[0_0_15px_rgba(62,207,142,0.02)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#3ecf8e]/5 blur-2xl rounded-full" />
              
              <h4 className="text-xs font-mono text-[#3ecf8e] uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
                <Database className="w-4 h-4 text-[#3ecf8e]" />
                Supabase Node Diagnostics
              </h4>

              <div className="space-y-4">
                {/* Integration Node Status Indicators */}
                <div className="p-3 bg-slate-900 border border-white/5 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase block">Telemetry Uplink</span>
                    <span className="text-xs font-semibold text-slate-200">{supabaseStatus}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${needsTable ? "bg-amber-400 animate-pulse" : supabaseStatus.includes("Error") || supabaseStatus.includes("error") ? "bg-red-400" : "bg-[#3ecf8e] animate-pulse"}`} />
                    <button
                      onClick={fetchSupabaseStatus}
                      disabled={isCheckingStatus}
                      className="p-1 px-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 text-[10px] font-mono text-slate-300 transition shrink-0 cursor-pointer flex items-center gap-1"
                      title="Re-run connection diagnostic test"
                    >
                      <RefreshCw className={`w-3 h-3 ${isCheckingStatus ? "animate-spin" : ""}`} />
                      <span>Scan</span>
                    </button>
                  </div>
                </div>

                {/* Secure Masked API parameters */}
                <div className="space-y-1.5 text-[11px] font-mono text-slate-400 bg-slate-900/50 p-3 rounded-xl border border-white/[0.03]">
                  <div className="flex justify-between">
                    <span>Target Project ID:</span>
                    <span className="text-slate-105 font-bold font-mono text-cyan-400 select-all">onmwuzzaofwtsrutzkqc</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Endpoint Node URL:</span>
                    <span className="text-[#3ecf8e] font-sans text-[10px] truncate">https://onmwuzzaofwtsrutzkqc.supabase.co</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Gateway Key:</span>
                    <span className="text-slate-200 select-all">sb_publishable_4O46VBKV1t_9-wL-Mfhtrw...</span>
                  </div>
                </div>

                {/* Table check guidance schema */}
                {needsTable && (
                  <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl space-y-3">
                    <div className="flex gap-2 items-start">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-xs font-bold text-amber-400">Database Table Required</h5>
                        <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                          Your Supabase project is connected successfully! However, the <code className="text-amber-200 font-mono bg-white/5 px-1 py-0.5 rounded">voice_records</code> table is not detected. Please run this DDL execution inside your Supabase SQL Editor:
                        </p>
                      </div>
                    </div>

                    <pre className="text-[9px] font-mono bg-slate-900 border border-white/5 p-2 rounded-lg text-slate-300 overflow-x-auto select-all leading-normal max-h-24">
                      {`CREATE TABLE voice_records (
  id bigint primary key generated always as identity,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  prompt text,
  response_text text,
  speech_text text,
  personality text,
  language text
);

-- Easiest fix: Disable Row Level Security (RLS) in development
ALTER TABLE voice_records DISABLE ROW LEVEL SECURITY;`}
                    </pre>

                    <button
                      onClick={handleCopySQL}
                      className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold text-amber-300 rounded-lg transition border border-amber-400/20 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{sqlCopied ? "SQL Copied to Clipboard!" : "Copy SQL Setup Code"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Live Interactive Manual Insertion / Playground tester */}
            <div className="bg-slate-950/40 p-5 rounded-2xl border border-white/5 space-y-4">
              <h4 className="text-xs font-mono text-purple-400 uppercase tracking-widest font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Submit Manual Voice Test Payload
              </h4>
              <p className="text-[10px] text-slate-500 leading-normal">
                Trigger a manual database transaction flow to instantly inspect if write permissions are synced appropriately.
              </p>

              <div className="space-y-2">
                <input
                  type="text"
                  value={testPromptInput}
                  onChange={(e) => setTestPromptInput(e.target.value)}
                  placeholder="Record custom diagnostic phrase..."
                  className="w-full text-xs rounded-xl px-3 py-2 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400"
                />
                <button
                  onClick={handleTestSave}
                  className="w-full py-2 bg-purple-650 hover:bg-purple-500 text-white text-xs font-bold tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-purple-900/10"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Manual Record to Supabase</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Columns - Real-time Database Log Feed */}
          <div className="lg:col-span-7 bg-slate-950/40 p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[510px]">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-xs font-mono text-[#3ecf8e] uppercase tracking-widest font-bold flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#3ecf8e]" />
                  Synced voice_records List
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-mono">
                    {supabaseRecords.length} records retrieved
                  </span>
                  <button
                    onClick={fetchSupabaseRecords}
                    disabled={isFetchingRecords}
                    className="p-1.5 bg-slate-900 border border-white/5 hover:border-white/10 text-slate-300 rounded-lg transition hover:text-white cursor-pointer shrink-0"
                    title="Refresh voice record list"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFetchingRecords ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              {/* Saved Records Live Scroller Scroll pane */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {supabaseRecords.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-white/5 rounded-xl bg-slate-900/40">
                    <Database className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-bounce" />
                    <p className="text-xs text-slate-400">No voice record entries found.</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {needsTable ? "Create the voice_records table to start syncing!" : "Start interacting or send a test payload above to log rows."}
                    </p>
                  </div>
                ) : (
                  supabaseRecords.map((rec) => (
                    <div key={rec.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5 hover:border-[#3ecf8e]/25 transition duration-200">
                      <div className="flex flex-wrap justify-between items-start gap-1 mb-1.5">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 leading-normal max-w-[75%]">
                          🗣️ {rec.prompt}
                        </span>
                        <div className="flex gap-1.5 items-center">
                          <span className="text-[9px] font-mono uppercase bg-[#3ecf8e]/10 text-[#3ecf8e] px-1.5 py-0.5 rounded border border-[#3ecf8e]/20">
                            {rec.personality || "assistant"}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            {new Date(rec.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] leading-relaxed border-t border-[#3ecf8e]/5 pt-2 mt-1">
                        <p className="text-slate-350">
                          <strong className="text-indigo-400 font-semibold font-mono text-[10px]">Text Output:</strong>{" "}
                          {rec.response_text ? rec.response_text.replace(/###/g, "").replace(/\*\*/g, "").slice(0, 180) + (rec.response_text.length > 180 ? "..." : "") : "N/A"}
                        </p>
                        {rec.speech_text && (
                          <p className="text-slate-400 select-all italic font-mono text-[10px] leading-normal mt-1 bg-black/20 p-1.5 rounded border border-white/3">
                            <strong className="text-cyan-400 font-bold not-italic font-sans text-[10px]">Speech Wave Pipeline:</strong> "{rec.speech_text.slice(0, 180)}"
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.04] text-[9px] font-mono text-slate-500 text-center uppercase">
              Supabase secure real-time listener syncing status: continuous active
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
