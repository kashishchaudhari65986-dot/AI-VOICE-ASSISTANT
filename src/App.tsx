import React, { useState, useEffect, useRef, FormEvent } from "react";
import { Message, VoiceSettings, TaskNote, Reminder, WeatherInfo, AssistantState } from "./types";
import WaveformOverlay from "./components/WaveformOverlay";
import AIPersonalityConfig from "./components/AIPersonalityConfig";
import WidgetContainer from "./components/WidgetContainer";
import AIAvatar, { AvatarTheme, AvatarMood } from "./components/AIAvatar";
import CoreDashboard from "./components/CoreDashboard";
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  Send, 
  Trash2, 
  Download, 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  ExternalLink,
  ChevronDown,
  HelpCircle,
  MessageSquare,
  Activity,
  User,
  Bot,
  Zap,
  Globe,
  Settings,
  X,
  Search,
  Volume1,
  Check,
  CheckCircle,
  Mail,
  Smartphone,
  CheckCircle2,
  FileText,
  Star,
  Eye,
  Image as ImageIcon,
  Flame,
  Award,
  BookOpen,
  Code,
  Fingerprint,
  Calendar as CalendarIcon,
  ShieldCheck,
  Play,
  Pause,
  ArrowRight
} from "lucide-react";

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState(true);

  // Advanced Creative Personalization States
  const [userName, setUserName] = useState("Kashish");
  const [userXp, setUserXp] = useState(30);
  const [userLevel, setUserLevel] = useState(1);
  const [userStreak, setUserStreak] = useState(3);
  const [avatarTheme, setAvatarTheme] = useState<AvatarTheme>("core");
  const [avatarMood, setAvatarMood] = useState<AvatarMood>("neutral");
  const [isJarvisMode, setIsJarvisMode] = useState(false);
  
  // Real-Time Vision States
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageMime, setUploadedImageMime] = useState<string | null>(null);
  
  // Conversations Memory Searches
  const [chatSearch, setChatSearch] = useState("");
  const [starredChats, setStarredChats] = useState<string[]>([]);
  const [translatorMode, setTranslatorMode] = useState(false);
  const [voiceStyleClone, setVoiceStyleClone] = useState<string>("neutral");
  const [clonedPitch, setClonedPitch] = useState<number>(1.0);
  
  // Assistant states
  const [assistantState, setAssistantState] = useState<AssistantState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  
  // Audio Speech Recognition Ref
  const recognitionRef = useRef<any>(null);
  const wakeWordRecognitionRef = useRef<any>(null);
  const [micActive, setMicActive] = useState(false);

  // Chat conversation memory
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-system",
      role: "assistant",
      content: `### Welcome back, **Kashish**! 👋 \n\nI am configured and active in premium mode. Speak naturally, ask conceptual study summaries on any topic, run HTML/JS in my coding sandbox, or toggle continuous wakewords!\n\n**Try asking:** \n* "Explain Quantum Physics step-by-step with analogies." \n* "Translate 'I love futuristic assistants' to French." \n* "What's the weather today in Delhi?"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedQuestions: [
        "Explain quantum physics",
        "Generate a study quiz",
        "Let's play ambient tunes"
      ]
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Configuration settings
  const [settings, setSettings] = useState<VoiceSettings>({
    speed: 1.0,
    voiceURI: "",
    selectedPersonality: "friendly",
    wakeWordEnabled: false,
    selectedLanguage: "en-US"
  });

  // Smart capabilities data widgets
  const [notes, setNotes] = useState<TaskNote[]>([
    { id: "note-1", content: "Optimize Web Speech synthesis API buffer sizes", timestamp: "10:15 AM" },
    { id: "note-2", content: "Analyze Gemini 3.5 Flash output response latency", timestamp: "10:20 AM" }
  ]);
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: "rem-1", content: "Check API key validation logs", time: "15:00", timestamp: "10:15 AM", completed: false },
    { id: "rem-2", content: "Daily assistant sync-up", time: "11:30", timestamp: "10:15 AM", completed: true }
  ]);
  const [weather, setWeather] = useState<WeatherInfo | null>({
    location: "San Francisco",
    temp: 21,
    condition: "Sunny Intervals",
    humidity: 62,
    windSpeed: 14
  });
  const [searches, setSearches] = useState<string[]>([
    "Gemini 3.5 multi-modal standard audio input",
    "Web Speech Synthesis custom voice configurations"
  ]);

  // UI state controllers
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Speech Recognition setup (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = settings.selectedLanguage;

      rec.onstart = () => {
        setMicActive(true);
        setAssistantState("listening");
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setMicActive(false);
        setAssistantState("idle");
      };

      rec.onend = () => {
        setMicActive(false);
        if (assistantState === "listening") {
          setAssistantState("idle");
        }
      };

      recognitionRef.current = rec;
    }
  }, [settings.selectedLanguage, assistantState]);

  // Continuous Wake Word ("Hey Assistant") parser loop
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && settings.wakeWordEnabled) {
      const wakeRec = new SpeechRecognition();
      wakeRec.continuous = true;
      wakeRec.interimResults = true;
      wakeRec.lang = settings.selectedLanguage;

      wakeRec.onresult = (event: any) => {
        const lastResultIndex = event.results.length - 1;
        const transcript = event.results[lastResultIndex][0].transcript.toLowerCase();
        
        if (transcript.includes("hey assistant") || transcript.includes("wake up") || transcript.includes("hello assistant")) {
          // Play a small notification audio beep
          playAcousticChime();
          // Trigger the active microphone listening
          startListening();
        }
      };

      wakeRec.onend = () => {
        if (settings.wakeWordEnabled) {
          try {
            wakeRec.start();
          } catch(e) {}
        }
      };

      try {
        wakeRec.start();
        wakeWordRecognitionRef.current = wakeRec;
      } catch (e) {
        console.error("Wake word recognition initialization error:", e);
      }
    } else {
      if (wakeWordRecognitionRef.current) {
        try {
          wakeWordRecognitionRef.current.stop();
        } catch(e) {}
        wakeWordRecognitionRef.current = null;
      }
    }

    return () => {
      if (wakeWordRecognitionRef.current) {
        try {
          wakeWordRecognitionRef.current.stop();
        } catch(e) {}
      }
    };
  }, [settings.wakeWordEnabled, settings.selectedLanguage]);

  // Scroll chat history to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, assistantState]);

  // Micro-feedback chime trigger
  const playAcousticChime = () => {
    if (typeof window !== "undefined" && "AudioContext" in window) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } catch (e) {
        console.warn("AudioContext chime muted by chrome user gesture safeguards.");
      }
    }
  };

  // Speaks response via browser SpeechSynthesis
  const speakText = (text: string) => {
    if (isMuted) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      console.warn("Speech Synthesis is not supported in this user environment.");
      return;
    }

    // Cancel existing speak cues
    window.speechSynthesis.cancel();

    // Clean text to ensure fluid reading
    const cleanSpeech = text
      .replace(/[*#`_\-]/g, "") // remove formatting symbols
      .replace(/\[.*\]\(.*\)/g, "") // remove markdown links
      .replace(/(\r\n|\n|\r)/gm, " "); // flatten line breaks

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.lang = settings.selectedLanguage;
    utterance.rate = settings.speed;
    utterance.pitch = clonedPitch;

    // Direct synthesizer selector map
    if (settings.voiceURI) {
      const voices = window.speechSynthesis.getVoices();
      const match = voices.find(v => v.voiceURI === settings.voiceURI);
      if (match) {
        utterance.voice = match;
      }
    }

    utterance.onstart = () => {
      setAssistantState("speaking");
    };

    utterance.onend = () => {
      setAssistantState("idle");
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Utterance error:", e);
      setAssistantState("idle");
    };

    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // Recognition already online or failed
        console.warn("MIC context active, toggled rest state.");
      }
    } else {
      alert("Microphone Web Speech API is not supported in this browser. Please try typing your prompt in the text box below.");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch(e) {}
    }
    setMicActive(false);
    setAssistantState("idle");
    
    // Stop speaking
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Main input message event pipeline
  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Create unique user message token
    const userMsgId = `user-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update system messages history list
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsGenerating(true);
    setAssistantState("thinking");

    // Pre-emptively stop current voice synthesis readouts
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    // Prepare history package
    const historyPayload = messages
      .filter(m => m.id !== "welcome-system")
      .map(m => ({
        role: m.role,
        content: m.content
      }));

    try {
      // Connect to full-stack secure API endpoint
      const clientApiKey = (((import.meta as any).env?.VITE_GEMINI_API_KEY) || "") as string;
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      if (clientApiKey) {
        headers["x-gemini-api-key"] = clientApiKey;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: trimmed,
          history: historyPayload,
          personality: settings.selectedPersonality,
          language: settings.selectedLanguage,
          image: uploadedImage,
          imageMimeType: uploadedImageMime
        })
      });

      // Clear the image attachment after sending
      setUploadedImage(null);
      setUploadedImageMime(null);

      if (!response.ok) {
        let serverErrorMsg = "";
        try {
          const errorData = await response.json();
          serverErrorMsg = errorData.error || errorData.message || JSON.stringify(errorData);
        } catch {
          try {
            serverErrorMsg = await response.text();
          } catch {
            serverErrorMsg = `Status code: ${response.status}`;
          }
        }
        throw new Error(serverErrorMsg || `Status: ${response.status}`);
      }

      const data = await response.json();

      // Create AI Response message token
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.text,
        speechText: data.speechText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: data.suggestedQuestions || [],
        action: data.action
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsGenerating(false);

      // Award dynamic XP on happy conversation turn!
      setUserXp((prev: number) => {
        const nextXp = prev + 15;
        if (nextXp >= 100) {
          setUserLevel((l: number) => l + 1);
          setAvatarMood("excited");
          return 0;
        }
        return nextXp;
      });

      // Perform reactive widgets mapping based on dynamic system actions schema returned
      if (data.action) {
        executeSmartAction(data.action, trimmed);
      }

      // Read audio output aloud
      speakText(data.speechText || data.text);

    } catch (e: any) {
      console.error("API error details:", e);
      setIsGenerating(false);
      setAssistantState("idle");

      // Handle fail gracefully
      const errId = `err-${Date.now()}`;
      setMessages(prev => [...prev, {
        id: errId,
        role: "assistant",
        content: `### System Connection Error\n\nI was unable to retrieve a neural response.\n\n**Details**: ${e.message || "Unknown Connection Failure"}\n\nPlease verify your internet connection, or configure your valid \`GEMINI_API_KEY\` in the Settings tab.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  // Executes actionable device tools returned in metadata
  const executeSmartAction = (action: { type: string; payload?: string }, userQuery: string) => {
    switch (action.type) {
      case "weather":
        const city = action.payload || "San Francisco";
        // Generate pseudo random immersive weather telemetry values
        const conditions = ["Sunny intervals", "Overcast", "Deep Storm", "Clear Neural Skyline", "Misty Cloudfront"];
        setWeather({
          location: city,
          temp: Math.floor(Math.random() * 15) + 12, // 12-27 deg
          condition: conditions[Math.floor(Math.random() * conditions.length)],
          humidity: Math.floor(Math.random() * 40) + 50,
          windSpeed: Math.floor(Math.random() * 12) + 8
        });
        break;

      case "reminder":
        const text = action.payload || userQuery.substring(0, 40);
        // Extract a fallback 10:00 schedule time
        const timeMatch = userQuery.match(/\b([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]\b/) || ["15:00"];
        const newReminder: Reminder = {
          id: `rem-${Date.now()}`,
          content: text.replace(/remind me to /i, "").substring(0, 50),
          time: timeMatch[0],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          completed: false
        };
        setReminders(prev => [newReminder, ...prev]);
        break;

      case "note":
        const noteContent = action.payload || userQuery;
        const newNote: TaskNote = {
          id: `note-${Date.now()}`,
          content: noteContent.substring(0, 120),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setNotes(prev => [newNote, ...prev]);
        break;

      case "web_search":
        const query = action.payload || userQuery;
        setSearches(prev => [query, ...prev]);
        break;
      
      default:
        break;
    }
  };

  // Clears active chat history
  const handleClearChat = () => {
    setMessages([
      {
        id: "cleared-sys",
        role: "assistant",
        content: "Conversation history cleared. Awaiting your voice input request...",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAssistantState("idle");
  };

  // Export current talk transcript to file
  const handleExportChat = () => {
    const formattedTranscript = messages.map(m => {
      return `[${m.timestamp}] ${m.role === "user" ? "User" : "AI Assistant"}: ${m.content}`;
    }).join("\n\n");

    const blob = new Blob([formattedTranscript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `voice-assistant-transcript-${new Date().toISOString().substring(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Contact form submission logic
  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactForm({ name: "", email: "", message: "" });
      setContactSubmitted(false);
    }, 4000);
  };

  // Helper lists for the Static UI documentation sections
  const FAQ_DATA = [
    {
      q: "Does AI Voice Assistant support real-time audio wake word triggers?",
      a: "Yes! By turning on the Continuous Wakeword toggle, you enable offline browser analysis of your speech. Saying 'Hey Assistant' or 'Wake up' automatically flashes the aura red-cyan and initiates parsing."
    },
    {
      q: "Can I use multiple languages?",
      a: "Absolutely. I support multi-language speech recognition and replies for English, Spanish, French, German, Japanese, and Hindi. Simply change the language toggle in the configuration panel."
    },
    {
      q: "Why isn't voice output speaking?",
      a: "Ensure your volume is up and review the 'Mute Synthesizer' status in the header. If running inside a sandboxed IFrame, browser security policies require user interaction (like clicking any button on the screen first) before playing synthesized audio blocks."
    },
    {
      q: "How does the widget-based action model function?",
      a: "Gemini parses your queries into a highly organized JSON action response. When you mention things like 'What is the weather in Delhi', 'Take a note that...', or 'Remind me to do X', my dashboard's sensory panels react automatically by setting reminders, noting values, and running web scans."
    }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result as string);
      setUploadedImageMime(file.type);
      setUserXp((p: number) => p + 10);
      alert("Image analysis frame uploaded successfully!");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`min-h-screen relative flex flex-col justify-between overflow-hidden transition-colors duration-500 font-sans ${isDark ? "bg-[#050510] text-[#f8fafc]" : "bg-slate-50 text-slate-900"}`} id="root-theme-wrapper">
      
      {/* 1. ATMOSPHERIC ORBITS & BLURRED SPHERES */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden select-none">
        <div className="absolute top-[-10%] left-[-15%] w-[550px] h-[550px] bg-cyan-500/15 rounded-full blur-[140px] animate-mesh-1" />
        <div className="absolute bottom-[-10%] right-[-15%] w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] animate-mesh-2" />
        <div className="absolute top-[35%] left-[25%] w-[450px] h-[450px] bg-indigo-600/10 rounded-full blur-[120px]" />
      </div>

      {/* 2. HEADER NAVIGATION */}
      <header className="relative z-10 border-b border-white/[0.04] bg-white/[0.01] backdrop-blur-md" id="master-header">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          
          {/* Logo element */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/10">
              <Zap className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 uppercase">
                AI Voice Assistant
              </span>
              <div className="text-[10px] font-mono tracking-wider opacity-60 text-cyan-400">V3.5 NEURAL ENGINE</div>
            </div>
          </div>

          {/* Quick Info & Option Controls */}
          <div className="flex items-center gap-3">
            
            {/* Real-time status badge */}
            <div className="hidden md:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest">Acoustic Core Online</span>
            </div>

            {/* Jarvis Mode HUD toggle */}
            <button
              onClick={() => {
                setIsJarvisMode(!isJarvisMode);
                if (!isJarvisMode) {
                  setAvatarTheme("core");
                  setAvatarMood("excited");
                  setUserXp(p => p + 25);
                }
              }}
              className={`px-3 py-2 rounded-xl border text-[11px] font-mono transition-all flex items-center gap-1.5 cursor-pointer h-[38px] ${
                isJarvisMode 
                  ? "bg-cyan-500 border-cyan-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)]" 
                  : "bg-white/5 border-white/10 text-cyan-400 hover:bg-white/10"
              }`}
              title="Toggle advanced full screen Jarvis HUD cockpit"
              id="jarvis-hud-toggle"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isJarvisMode ? "HUD ACTIVE" : "LAUNCH HUD"}</span>
            </button>

            {/* Quick Mute Toggle */}
            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (!isMuted && typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                }
              }}
              className={`p-2 rounded-xl border transition-all truncate cursor-pointer h-[38px] ${
                isMuted 
                  ? "bg-red-500/10 border-red-500/30 text-red-400" 
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
              title={isMuted ? "Unmute vocal synthesizer" : "Mute vocal synthesizer"}
              id="synthesizer-mute-toggle"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Dark & Light Presets Switch */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer h-[38px]"
              title="Toggle Light/Dark Visual Master themes"
              id="theme-preset-toggle"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-950" />}
            </button>

            {/* Config button */}
            <button
              onClick={() => setShowConfigModal(!showConfigModal)}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 hover:from-cyan-500/20 hover:to-indigo-500/20 border border-cyan-400/30 text-cyan-400 rounded-xl text-xs font-semibold tracking-wider transition hover:scale-105 flex items-center gap-1.5 cursor-pointer h-[38px]"
              id="vocal-config-open-btn"
            >
              <Settings className="w-3.5 h-3.5 animate-spin-slow" />
              <span>TUNER CENTER</span>
            </button>
          </div>
        </div>
      </header>

      {/* FULL SCREEN COCKPIT HUD OVERLAY (JARVIS MODE) */}
      {isJarvisMode && (
        <div className="fixed inset-0 z-50 bg-[#02020a] text-[#f8fafc] p-6 flex flex-col justify-between overflow-y-auto animate-fade-in font-sans" id="jarvis-cockpit-hud">
          {/* Neon background grid and particle clusters */}
          <div className="absolute inset-0 bg-radial-grid opacity-15 pointer-events-none" />
          
          {/* HUD Status Header */}
          <div className="relative z-10 flex flex-wrap justify-between items-center gap-4 border-b border-cyan-500/20 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
              <div>
                <h2 className="text-md font-black tracking-widest text-cyan-400 uppercase">JARVIS COCKPIT MODULE</h2>
                <span className="text-[10px] font-mono text-slate-500">NEURAL PHASE SECURE ACCESSED: TRUE</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold font-mono text-indigo-400 uppercase tracking-widest">SPEEK FEED: OPTIMAL</span>
              <button
                onClick={() => setIsJarvisMode(false)}
                className="px-4 py-1.5 border border-rose-500/30 hover:border-rose-450 bg-rose-500/10 text-rose-400 rounded-xl text-xs font-bold tracking-wide transition cursor-pointer"
              >
                EXIT JARVIS COCKPIT
              </button>
            </div>
          </div>

          {/* Central Immersive Layout Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 my-6 items-stretch">
            
            {/* HUD Left panel: Avatar Core Orb Orbit & Diagnostics */}
            <div className="lg:col-span-4 bg-slate-950/60 p-5 rounded-3xl border border-cyan-500/15 flex flex-col justify-between text-left">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 tracking-wider">HOLOGRAPHIC CHANNELS</span>
                
                {/* Large beautiful core avatar centered */}
                <div className="py-8 flex justify-center">
                  <AIAvatar theme={avatarTheme} mood={avatarMood} state={assistantState} />
                </div>
                
                <div className="space-y-1 bg-cyan-500/5 p-3 rounded-xl border border-cyan-400/10 text-center">
                  <span className="text-xs font-bold text-white uppercase block">Identity Matrix Alignment</span>
                  <span className="text-[10px] font-sans text-slate-400 block mt-0.5">
                    Theme: <strong className="text-cyan-400">{avatarTheme.toUpperCase()}</strong> | Energy Mood: <strong className="text-indigo-400">{avatarMood.toUpperCase()}</strong>
                  </span>
                </div>
              </div>

              {/* Fake systems stats & sensors log */}
              <div className="space-y-2 border-t border-white/5 pt-4 text-[10px] font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>COGNOMEN LOG:</span>
                  <span className="text-white font-bold">{userName} (LVL {userLevel})</span>
                </div>
                <div className="flex justify-between">
                  <span>CORE FREQUENCY RATE:</span>
                  <span className="text-cyan-400">124 bits/s (4.2 GHz)</span>
                </div>
                <div className="flex justify-between">
                  <span>ACOUSTIC PARSING LEVEL:</span>
                  <span className="text-emerald-400">OPTIMAL RANGE</span>
                </div>
                <div className="flex justify-between">
                  <span>WAVEFORM CHANNELS:</span>
                  <span className="text-cyan-300">ACTIVE FLUID OSCILLATOR</span>
                </div>
              </div>
            </div>

            {/* HUD Middle panel: Live Scroll chat memory */}
            <div className="lg:col-span-5 bg-slate-950/60 p-5 rounded-3xl border border-indigo-500/15 flex flex-col justify-between text-left">
              <div>
                <span className="text-[10px] font-mono text-indigo-400 tracking-wider">SECURE CHAT TRANSMISSIONS</span>
                
                <div className="mt-3 max-h-[290px] overflow-y-auto space-y-3 pr-1">
                  {messages.map((m, idx) => (
                    <div key={idx} className={`p-3 rounded-2xl border ${m.role === "user" ? "bg-cyan-500/5 border-cyan-400/20 ml-6" : "bg-slate-900 border-white/5 mr-6"}`}>
                      <span className="text-[9px] font-mono text-slate-500 block mb-1">{m.role === "user" ? "USER" : "AI"} ({m.timestamp})</span>
                      <p className="text-xs text-slate-100">{m.content.replace(/###/g, "").replace(/\*\*/g, "")}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Send input within HUD */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inputText.trim()) return;
                  handleSendMessage(inputText);
                }}
                className="mt-4 flex gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder="Task command Jarvis mode directly..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 text-xs bg-slate-900 border border-cyan-450/20 rounded-xl px-3 py-2 text-cyan-200 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="p-2 bg-cyan-400 text-slate-950 rounded-lg cursor-pointer hover:bg-cyan-350 transition text-xs font-bold"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* HUD Right panel: Action Targets shortcuts */}
            <div className="lg:col-span-3 bg-slate-950/60 p-5 rounded-3xl border border-purple-500/15 flex flex-col justify-between text-left">
              <div>
                <span className="text-[10px] font-mono text-purple-400 tracking-wider">NEURAL SHORTCUT TRIGGERS</span>
                
                <div className="mt-4 flex flex-col gap-2">
                  <button 
                    onClick={() => handleSendMessage("Let's run study session!")} 
                    className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-left text-[11px] text-purple-300 hover:bg-purple-500/20 transition cursor-pointer"
                  >
                    ⚡ Initiate Study Quiz
                  </button>
                  <button 
                    onClick={() => handleSendMessage("Perform automated diagnostic test on coding module.")} 
                    className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-left text-[11px] text-blue-300 hover:bg-blue-500/20 transition cursor-pointer"
                  >
                    🛠️ Code Sandbox Audit
                  </button>
                  <button 
                    onClick={() => handleSendMessage("Check current global status sync.")} 
                    className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-left text-[11px] text-cyan-300 hover:bg-cyan-500/20 transition cursor-pointer"
                  >
                    🌐 Global Status Check
                  </button>
                </div>
              </div>

              <div className="text-center font-mono text-[9px] text-slate-600 uppercase">
                COCKPIT COGNITIVE TELEMETRY SECURE INTENSITY: EXTREME
              </div>
            </div>

          </div>

          {/* HUD Footer ticker */}
          <div className="border-t border-cyan-500/20 pt-3 relative z-10 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span>JARVIS SYSTEM TETHER STATUS: OPERATING OPTIMAL</span>
            <span>SYSTEM CHANNELS REGISTER SECURE SEC: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      {/* Primary Scroll Container */}
      <div className="relative z-10 flex-1 flex flex-col items-center w-full" id="root-scroll-body">
        
        {/* LANDING SECTION 1: HERO SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center justify-between" id="hero-landing-section">
          
          {/* Left Column Text details */}
          <div className="lg:col-span-7 flex flex-col text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/10 to-teal-500/10 border border-purple-500/20 w-fit">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold tracking-wider text-indigo-300 uppercase">
                Acoustic Multi-lingual AI Companion
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-transparent bg-clip-text bg-gradient-to-br from-white via-indigo-100 to-indigo-300" id="hero-title-main">
              Your Personal <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                AI Voice Assistant
              </span>
            </h1>

            <p className="text-base md:text-xl text-slate-400 leading-relaxed max-w-2xl" id="hero-subtitle">
              Talk, Ask, Learn, and Get Things Done with AI. A beautifully crafted responsive speech synthesizer paired with Gemini's reasoning. Speak naturally or write requests.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <button
                onClick={() => {
                  const target = document.getElementById("acoustic-panel-stage");
                  target?.scrollIntoView({ behavior: "smooth" });
                  startListening();
                }}
                className="px-8 py-4 bg-gradient-to-r from-cyan-400 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-[#050510] font-bold rounded-2xl transition-all duration-300 hover:shadow-[0_0_35px_rgba(6,182,212,0.45)] transform hover:-translate-y-0.5 tracking-wider cursor-pointer"
                id="hero-talk-btn"
              >
                Start Talking Now 🎙️
              </button>

              <button
                onClick={() => {
                  const target = document.getElementById("acoustic-panel-stage");
                  target?.scrollIntoView({ behavior: "smooth" });
                  handleSendMessage("Tell me a creative riddle about voice assistants.");
                }}
                className="px-6 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl transition duration-300 flex items-center gap-2 cursor-pointer"
                id="hero-demo-btn"
              >
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Try Instant Demo Case</span>
              </button>
            </div>

            {/* Notification alert for iframe workspace */}
            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl max-w-xl text-xs text-amber-300 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Workspace Tip:</strong> For high-performance microphone parsing, make sure to grant mic permissions to the application frame.
              </span>
            </div>
          </div>

          {/* Right Column illustration */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-cyan-500/5 rounded-full filter blur-3xl animate-pulse" />
            
            {/* Immersive neural model vector card */}
            <div className="relative glass-card border-cyan-500/20 p-8 rounded-3xl flex flex-col items-center text-center max-w-sm w-full shadow-2xl">
              <div className="absolute top-4 right-4 text-[10px] font-mono select-none px-2 py-0.5 rounded bg-cyan-400/10 text-cyan-300 uppercase">
                LIVE SPECTROGRAM
              </div>

              {/* Holographic sound circles */}
              <div className="w-48 h-48 rounded-full border border-dashed border-cyan-400/20 flex items-center justify-center mb-6 relative">
                <div className="absolute inset-4 rounded-full border border-purple-500/30 animate-pulse-slow" />
                <div className="absolute inset-8 rounded-full border border-cyan-400/40 animate-spin" style={{ animationDuration: "20s" }} />
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500/20 to-purple-600/20 flex items-center justify-center animate-pulse">
                  <Mic className="w-8 h-8 text-cyan-400 animate-bounce" />
                </div>
              </div>

              <span className="text-sm font-semibold text-slate-200">Continuous Neural Wake Ready</span>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Say "Hey Assistant" at any time. The system listens continuously and automatically flashes response patterns.
              </p>

              {/* Status pill grid */}
              <div className="grid grid-cols-2 gap-2 w-full mt-4 text-[10px] font-mono text-slate-400 pt-3 border-t border-white/5">
                <div className="text-left">Sample Rate: <span className="text-cyan-400">48kHz</span></div>
                <div className="text-right">Acoustic Latency: <span className="text-indigo-400">&lt;15ms</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* LANDING SECTION 2: CENTRAL INTERACTIVE INTERFACE */}
        <section 
          id="acoustic-panel-stage" 
          className="w-full max-w-6xl mx-auto px-6 py-6 scroll-mt-24"
        >
          <div className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col gap-6 shadow-2xl relative" id="voice-assistant-ui-outer">
            
            {/* Visual Header Inside Interface Panel */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <Bot className="w-6 h-6 text-cyan-400" />
                <div>
                  <h2 className="text-md font-bold text-white tracking-wider flex items-center gap-1.5 uppercase leading-none">
                    Acoustic Intelligence Console
                  </h2>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Mode: <span className="text-cyan-400 font-mono font-medium">{settings.selectedPersonality.toUpperCase()} CHARACTER</span> • Input Lang: <span className="text-indigo-400 font-mono font-medium">{settings.selectedLanguage}</span>
                  </span>
                </div>
              </div>

              {/* Quick Config Pills & Helpers */}
              <div className="flex items-center gap-2">
                
                {/* Export Transcript */}
                <button
                  onClick={handleExportChat}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/10 flex items-center gap-1.5 cursor-pointer"
                  title="Download conversation log text file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export Chat</span>
                </button>

                {/* Clear Log */}
                <button
                  onClick={handleClearChat}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition flex items-center gap-1.5 cursor-pointer"
                  title="Reset discussion memory grid"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear Log</span>
                </button>
              </div>
            </div>

            {/* Inner Grid layout: Left is Waveform Control / Right is Conversation Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[420px]">
              
              {/* Left Column (4 Cols): Neural Spectrogram Waveform Controls */}
              <div className="lg:col-span-4 flex flex-col justify-between p-6 bg-slate-950/40 rounded-2xl border border-white/5 relative overflow-hidden" id="interactive-or-controller">
                <div className="space-y-4">
                  <span className="text-xs font-semibold text-slate-400 tracking-wider font-mono">NEURAL MIC CONTROLLER</span>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Tap the main microphone or toggle controls to send dynamic voice signals. Supported by Speech Recognition API.
                  </p>
                </div>

                {/* Main animated AI Avatar and orb waveform displays */}
                <div className="py-2 flex flex-col items-center gap-4">
                  <AIAvatar theme={avatarTheme} mood={avatarMood} state={assistantState} />
                  <WaveformOverlay state={assistantState} isMuted={isMuted} />
                </div>

                {/* Action Controls for Microphone & Speech */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    
                    {/* STOP VOCAL SPEECH BUTTON */}
                    <button
                      onClick={stopListening}
                      disabled={assistantState === "idle"}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-semibold tracking-wider transition ${
                        assistantState !== "idle"
                          ? "bg-red-500/15 border-red-500/30 text-red-400 hover:bg-red-500/25"
                          : "bg-white/2 border-white/5 text-slate-500 cursor-not-allowed"
                      }`}
                      id="vocal-stop-button"
                    >
                      <MicOff className="w-4 h-4" />
                      <span>STOP READING</span>
                    </button>

                    {/* INTERACTIVE MIC RECORD TRIGER */}
                    <button
                      onClick={micActive ? stopListening : startListening}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 border shadow-lg cursor-pointer shrink-0 ${
                        micActive
                          ? "bg-cyan-400 border-cyan-300 text-slate-950 scale-110 shadow-cyan-450/40"
                          : "bg-indigo-600 border-indigo-500 hover:bg-indigo-500 text-white hover:shadow-indigo-555/40"
                      }`}
                      title={micActive ? "Stop listening now" : "Activate microphone to speak"}
                      id="mic-vocal-launcher"
                    >
                      <Mic className={`w-7 h-7 ${micActive ? "animate-pulse" : ""}`} />
                    </button>
                  </div>

                  {micActive && (
                    <div className="text-center">
                      <span className="text-[10px] text-cyan-400 font-mono tracking-widest animate-pulse uppercase">
                        🎤 ACTIVE FEED TRANSMITTING...
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column (8 Cols): Conversation Feed & Scrolling Log */}
              <div className="lg:col-span-8 flex flex-col justify-between bg-white/[0.01] rounded-2xl border border-white/5 overflow-hidden relative" id="chat-scrolling-view">
                
                {/* Conversation search filter header */}
                <div className="p-3 border-b border-white/5 bg-slate-950/40 flex flex-wrap gap-2 items-center justify-between z-10">
                  <div className="relative flex-1 min-w-[150px]">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search discussion threads..."
                      value={chatSearch}
                      onChange={(e) => setChatSearch(e.target.value)}
                      className="w-full text-xs bg-slate-900 border border-white/5 rounded-lg pl-8 pr-3 py-1 text-slate-300 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTranslatorMode(!translatorMode);
                        setUserXp(p => p + 5);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono border transition flex items-center gap-1 cursor-pointer ${
                        translatorMode 
                          ? "bg-purple-500/10 border-purple-400 text-purple-300 font-bold" 
                          : "bg-slate-900 border-white/5 text-slate-500 hover:text-slate-300"
                      }`}
                      title="Direct input translator mode"
                    >
                      <Globe className="w-3 h-3 text-purple-400" />
                      <span>Trans: {translatorMode ? "ON" : "OFF"}</span>
                    </button>
                  </div>
                </div>

                {/* Scrolling Message Container */}
                <div className="flex-1 overflow-y-auto p-4 max-h-[380px] flex flex-col gap-4" id="chat-messages-scroll-area">
                  {messages
                    .filter(msg => msg.content.toLowerCase().includes(chatSearch.toLowerCase()))
                    .map((msg) => {
                      const isUser = msg.role === "user";
                      const isStarred = starredChats.includes(msg.id);
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-3 max-w-[85%] ${isUser ? "self-end flex-row-reverse" : "self-start"}`}
                        >
                          {/* Avatar badge */}
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                            isUser ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" : "bg-purple-500/10 border-purple-500/20 text-purple-400"
                          }`}>
                            {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                          </div>

                          {/* Content text block */}
                          <div className="flex flex-col">
                            <div className={`rounded-2xl px-4 py-3 border text-sm leading-relaxed relative group ${
                              isUser
                                ? "bg-cyan-500/5 border-cyan-400/20 text-cyan-50"
                                : "bg-slate-950/60 border-white/5 text-slate-100"
                            }`}>
                              {/* Star thread item indicator */}
                              <div className="absolute right-2.5 top-2 opacity-50 hover:opacity-100 transition z-10 flex gap-1.5">
                                <button
                                  onClick={() => {
                                    if (isStarred) {
                                      setStarredChats(prev => prev.filter(id => id !== msg.id));
                                    } else {
                                      setStarredChats(prev => [...prev, msg.id]);
                                      setUserXp(p => p + 5);
                                    }
                                  }}
                                  className={`p-1 rounded cursor-pointer ${
                                    isStarred ? "text-amber-400" : "text-slate-500 hover:text-slate-300"
                                  }`}
                                  title="Star conversation node"
                                >
                                  <Star className={`w-3 h-3 ${isStarred ? "fill-amber-400" : ""}`} />
                                </button>
                              </div>

                              <div className="prose prose-invert max-w-none text-xs md:text-sm pr-4">
                                {/* Extremely simple and safe local parsing for markdown bold / headers */}
                                {msg.content.split("\n").map((line, li) => {
                                  let lineContent = line;
                                  
                                  // Parse primary Markdown headers
                                  if (lineContent.startsWith("### ")) {
                                    return <h4 key={li} className="font-bold text-base text-indigo-300 mt-2 mb-1">{lineContent.replace("### ", "")}</h4>;
                                  }
                                  if (lineContent.startsWith("## ")) {
                                    return <h3 key={li} className="font-bold text-lg text-indigo-200 mt-3 mb-1.5">{lineContent.replace("## ", "")}</h3>;
                                  }
                                  if (lineContent.startsWith("* ")) {
                                    return <li key={li} className="text-slate-300 ml-4 list-disc my-0.5">{lineContent.replace("* ", "")}</li>;
                                  }
                                  
                                  // Bold parsing replacing '**' with span
                                  const parts = lineContent.split("**");
                                  if (parts.length > 2) {
                                    return (
                                      <p key={li} className="my-1 text-slate-200">
                                        {parts.map((part, index) => (
                                          index % 2 === 1 ? <strong key={index} className="text-cyan-400 font-semibold">{part}</strong> : part
                                        ))}
                                      </p>
                                    );
                                  }

                                  return <p key={li} className="my-1 text-slate-300">{lineContent}</p>;
                                })}
                              </div>

                              {/* Prompt suggestion buttons inside model bubble response */}
                              {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                                <div className="mt-3.5 pt-3.5 border-t border-white/[0.04] flex flex-wrap gap-1.5 align-middle">
                                  <span className="text-[10px] font-mono text-slate-500 uppercase flex items-center mr-1">Suggested:</span>
                                  {msg.suggestedQuestions.map((q, qIndex) => (
                                    <button
                                      key={qIndex}
                                      onClick={() => handleSendMessage(q)}
                                      className="px-2.5 py-1 text-[11px] bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/20 text-indigo-300 rounded-lg hover:text-white transition cursor-pointer"
                                    >
                                      "{q}"
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                            
                            <span className={`text-[10px] text-slate-500 mt-1 font-mono ${isUser ? "text-right" : "text-left"}`}>
                              {isStarred ? "⭐ STARRED | " : ""}{msg.timestamp}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                  {/* Typing Indicator / Agent Thinking loading wave */}
                  {isGenerating && (
                    <div className="flex gap-3 max-w-[85%] self-start">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 animate-bounce" />
                      </div>
                      <div className="rounded-2xl px-4 py-3 bg-slate-950/40 border border-white/5 text-sm flex items-center gap-1.5 text-slate-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                        <span className="ml-1 text-xs font-mono">Synthesizing Gemini context...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Text input prompt submission bar */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inputText.trim()) return;
                    handleSendMessage(inputText);
                  }}
                  className="p-3 bg-slate-950/60 border-t border-white/5 flex flex-col gap-2 relative"
                >
                  {/* Thumbnail attachment preview */}
                  {uploadedImage && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-cyan-500/10 border border-cyan-400/20 w-fit">
                      <div className="flex items-center gap-2">
                        <img 
                          src={uploadedImage} 
                          alt="Staged content preview" 
                          className="w-8 h-8 rounded object-cover border border-white/10" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[10px] text-cyan-400 font-mono font-semibold">Visual Frame Primed</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          setUploadedImage(null);
                          setUploadedImageMime(null);
                        }}
                        className="ml-3 p-1 rounded bg-slate-900 text-slate-400 hover:text-red-400 cursor-pointer"
                        title="Delete image upload attachment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2 items-center w-full">
                    {/* Multimodal upload trigger */}
                    <label className="p-2.5 bg-slate-900 border border-white/10 hover:border-cyan-400/30 text-slate-400 hover:text-cyan-400 rounded-xl transition cursor-pointer shrink-0">
                      <ImageIcon className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder='Type a command or ask a question ("Explain binary tree", "Let us take notes")...'
                      className="flex-1 text-sm bg-white/2 border border-white/10 rounded-xl px-4 py-2.5 my-0.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
                    />

                    <button
                      type="submit"
                      className="p-2.5 bg-cyan-400 hover:bg-cyan-305 text-slate-950 rounded-xl transition duration-200 shadow-lg cursor-pointer shrink-0"
                      title="Send message text"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>

              </div>

            </div>

          </div>
        </section>

        {/* CORE INTEGRATION: THE NEXT-GEN PRODUCTIVITY, STUDY, CODING & GAMIFIED DASHBOARD */}
        <section className="w-full max-w-7xl mx-auto px-6 py-6" id="core-interactive-dashboard">
          <CoreDashboard
            userName={userName}
            setUserName={setUserName}
            userXp={userXp}
            setUserXp={setUserXp}
            userLevel={userLevel}
            setUserLevel={setUserLevel}
            userStreak={userStreak}
            setUserStreak={setUserStreak}
            activePersonality={settings.selectedPersonality}
            setActivePersonality={(pers) => setSettings(prev => ({ ...prev, selectedPersonality: pers }))}
            activeLanguage={settings.selectedLanguage}
            setActiveLanguage={(lang) => setSettings(prev => ({ ...prev, selectedLanguage: lang }))}
            avatarTheme={avatarTheme}
            setAvatarTheme={setAvatarTheme}
            avatarMood={avatarMood}
            setAvatarMood={setAvatarMood}
            onInstantPrompt={handleSendMessage}
          />
        </section>

        {/* REUSE/WIDGET COMPONENT: INTEGRATED REAL TIME DATA MONITOR */}
        <section className="w-full max-w-7xl mx-auto px-6 py-10" id="smart-telemetry-panels">
          <div className="border-b border-white/[0.04] pb-4 mb-6">
            <h3 className="text-lg font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Sensor Telemetry & Devices
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              These companion panels automatically respond when Gemini executes smart tool calls, or you can manage them manually.
            </p>
          </div>

          <WidgetContainer
            notes={notes}
            reminders={reminders}
            weather={weather}
            searches={searches}
            onAddNote={(content) => {
              const newN: TaskNote = {
                id: `note-${Date.now()}`,
                content,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              };
              setNotes(prev => [newN, ...prev]);
            }}
            onDeleteNote={(id) => setNotes(prev => prev.filter(n => n.id !== id))}
            onAddReminder={(content, time) => {
              const newR: Reminder = {
                id: `rem-${Date.now()}`,
                content,
                time,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                completed: false
              };
              setReminders(prev => [newR, ...prev]);
            }}
            onToggleReminder={(id) => setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r))}
            onDeleteReminder={(id) => setReminders(prev => prev.filter(r => r.id !== id))}
            onClearSearches={() => setSearches([])}
          />
        </section>

        {/* CONFIGURATION TUNER OVERLAY DRAWER / MODAL */}
        {showConfigModal && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <button
                onClick={() => setShowConfigModal(false)}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <AIPersonalityConfig
                settings={settings}
                onChange={(updates) => setSettings(prev => ({ ...prev, ...updates }))}
              />

              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-400 to-indigo-600 text-[#050510] font-bold rounded-xl text-xs uppercase tracking-wider hover:scale-105 transition duration-300 cursor-pointer"
                >
                  Confirm Configuration
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LANDING SECTION 3: FEATURES GRID CARDS */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12" id="landing-features-grid-section">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-cyan-400 tracking-widest font-mono uppercase">CAPABILITIES DEPLOYED</span>
            <h2 className="text-3xl font-extrabold tracking-tight">Everything You Need In An Intelligent Speech Assistant</h2>
            <p className="text-sm text-slate-400">
              Leveraging Gemini with specialized local synthesis rendering to make responses fluid, efficient, and natural.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            
            {/* Feature Item 1 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-cyan-400/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400">
                <Mic className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white mb-2">Voice Recognition</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seamless real-time voice processing utilizing standard HTML5 Web Speech engines accurately.
              </p>
            </div>

            {/* Feature Item 2 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-purple-400/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4 text-purple-400">
                <Bot className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white mb-2">Natural Understanding</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Utilizes the state of the art Gemini 3.5 platform to interpret conversational intent in deep detail.
              </p>
            </div>

            {/* Feature Item 3 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-blue-400/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white mb-2">AI-Powered Responses</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Structured responses designed with elegant markdown visualization and audio optimization.
              </p>
            </div>

            {/* Feature Item 4 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-teal-400/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-4 text-teal-400">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white mb-2">Multi-Language Core</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Speak Spanish, French, German, Japanese, and Hindi, with native language synthesis.
              </p>
            </div>

            {/* Feature Item 5 */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-amber-400/30 transition-all duration-300 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 text-amber-400">
                <ZenAutomationIcon />
              </div>
              <h4 className="font-bold text-sm text-white mb-2">Smart Task Automation</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                The AI dynamically triggers notebook updates, sets alarms, and queues live web scans automatically.
              </p>
            </div>

          </div>
        </section>

        {/* LANDING SECTION 4: HOW IT WORKS STEP BY STEP */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12" id="how-it-works-stepper">
          <div className="bg-slate-950/30 border border-white/5 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <h3 className="text-2xl font-extrabold text-white text-center mb-10">How It Works in 4 Simple Steps</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              
              <div className="flex flex-col items-center text-center space-y-3 relative">
                <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-400/35 flex items-center justify-center font-bold text-cyan-400 font-mono text-base shadow">
                  01
                </div>
                <h4 className="font-semibold text-sm text-white">Click Microphone</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Tap the circular mic launcher to turn on speech recognition and begin recording.
                </p>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 relative">
                <div className="w-12 h-12 rounded-full bg-indigo-500/10 border border-indigo-400/35 flex items-center justify-center font-bold text-indigo-400 font-mono text-base shadow">
                  02
                </div>
                <h4 className="font-semibold text-sm text-white">Speak Your Question</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Ask me standard tasks or complex reasoning topics clearly into your microphone input.
                </p>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 relative">
                <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-400/35 flex items-center justify-center font-bold text-purple-400 font-mono text-base shadow">
                  03
                </div>
                <h4 className="font-semibold text-sm text-white">AI Understands</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Gemini translates intents into structured directives, determining personality tone requirements.
                </p>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 relative">
                <div className="w-12 h-12 rounded-full bg-pink-500/10 border border-pink-400/35 flex items-center justify-center font-bold text-pink-400 font-mono text-base shadow">
                  04
                </div>
                <h4 className="font-semibold text-sm text-white">Speech Response</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Receive visual markdown answers alongside precise vocalized Speech Synthesis.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* LANDING SECTION 5: DEMO CONVERSATION SAMPLES */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12" id="demo-convos">
          <div className="border border-white/5 rounded-3xl p-8 bg-gradient-to-br from-indigo-950/20 via-transparent to-cyan-950/10">
            <h3 className="text-xl font-extrabold text-white text-center mb-8">Interact with Pre-Designed Scenario Workflows</h3>
            <p className="text-xs text-slate-400 text-center max-w-xl mx-auto mb-6">
              Click any of the scenarios below to feed instant command flows to the Assistant.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Scenario 1: Weather */}
              <button 
                onClick={() => handleSendMessage("What's the weather today?")}
                className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-cyan-400/20 text-left transition hover:scale-[1.01] block cursor-pointer"
              >
                <div className="text-[10px] font-mono text-cyan-400 mb-2 uppercase tracking-wide">SCENARIO A: SENSOR SCAN</div>
                <div className="font-semibold text-sm text-slate-200 mb-1">User: "What's the weather today?"</div>
                <div className="text-xs text-slate-400 italic">
                  AI: "Today's weather is sunny with a temperature of 21°C."
                </div>
              </button>

              {/* Scenario 2: Jokes */}
              <button 
                onClick={() => handleSendMessage("Tell me a developer joke.")}
                className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-purple-400/20 text-left transition hover:scale-[1.01] block cursor-pointer"
              >
                <div className="text-[10px] font-mono text-purple-400 mb-2 uppercase tracking-wide">SCENARIO B: CREATIVE COMEDY</div>
                <div className="font-semibold text-sm text-slate-200 mb-1">User: "Tell me a joke."</div>
                <div className="text-xs text-slate-400 italic">
                  AI: "Why don't programmers like nature? Too many bugs."
                </div>
              </button>

            </div>
          </div>
        </section>

        {/* LANDING SECTION 6: TELEMETRY STATISTICS SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 py-8" id="statistics-panel">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            
            <div className="glass-panel text-center p-6 rounded-2xl border border-white/5">
              <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-cyan-400 font-mono">10,000+</span>
              <p className="text-[11px] font-mono tracking-widest text-slate-500 uppercase mt-2">Active Users</p>
            </div>

            <div className="glass-panel text-center p-6 rounded-2xl border border-white/5">
              <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-indigo-400 font-mono">100,000+</span>
              <p className="text-[11px] font-mono tracking-widest text-slate-500 uppercase mt-2">Conversations Saved</p>
            </div>

            <div className="glass-panel text-center p-6 rounded-2xl border border-white/5">
              <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-purple-400 font-mono">95%</span>
              <p className="text-[11px] font-mono tracking-widest text-slate-500 uppercase mt-2 font-bold">Accuracy Index</p>
            </div>

            <div className="glass-panel text-center p-6 rounded-2xl border border-white/5">
              <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-teal-400 font-mono">24/7/365</span>
              <p className="text-[11px] font-mono tracking-widest text-slate-500 uppercase mt-2">Live Availability</p>
            </div>

          </div>
        </section>

        {/* LANDING SECTION 7: TESTIMONIALS SLIDER */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12" id="user-reviews-deck">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold text-amber-400 font-mono uppercase tracking-widest">COGNITIVE FEEDBACK</span>
            <h3 className="text-2xl font-extrabold text-white">Reviews from Autonomous Tech Innovators</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "The response time is staggering. Combining the local Speech Synthesis rates with Gemini's high comprehension is a real productivity game-changer."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                <div className="w-8 h-8 rounded-full bg-[#111827] text-cyan-400 flex items-center justify-center font-bold text-[10px]">SC</div>
                <div>
                  <h5 className="text-xs font-bold text-slate-200 leading-none">Sarah Chen</h5>
                  <span className="text-[9px] font-mono text-cyan-400 tracking-wider">Acoustics Researcher</span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "Having standard widget operations like auto reminders and weather scans link up natively reduces context-switching beautifully."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                <div className="w-8 h-8 rounded-full bg-[#111827] text-purple-400 flex items-center justify-center font-bold text-[10px]">MK</div>
                <div>
                  <h5 className="text-xs font-bold text-slate-200 leading-none">Marcus Kaelen</h5>
                  <span className="text-[9px] font-mono text-purple-400 tracking-wider">Lead UI Developer</span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "A pristine experience! The floating waves and immersive reactive color scheme gives me serious spaceship cockpit vibes when talking."
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                <div className="w-8 h-8 rounded-full bg-[#111827] text-teal-400 flex items-center justify-center font-bold text-[10px]">DH</div>
                <div>
                  <h5 className="text-xs font-bold text-slate-200 leading-none">Diana H.</h5>
                  <span className="text-[9px] font-mono text-teal-400 tracking-wider">Creative Studio Director</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* LANDING SECTION 8: FAQ ACCORDION SECTION */}
        <section className="w-full max-w-4xl mx-auto px-6 py-12" id="faq-interactive-fold">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold text-purple-400 font-mono uppercase tracking-widest">HELP SYSTEM</span>
            <h3 className="text-2xl font-extrabold text-white">Frequently Asked Inquiries</h3>
          </div>

          <div className="flex flex-col gap-3">
            {FAQ_DATA.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div 
                  key={index} 
                  className="glass-panel rounded-2xl overflow-hidden border border-white/5 transition duration-300"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full px-5 py-4 text-left flex justify-between items-center gap-4 text-slate-200 cursor-pointer"
                  >
                    <span className="text-sm font-semibold">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  <div 
                    className={`transition-all duration-300 ease-in-out px-5 overflow-hidden text-xs text-slate-450 leading-relaxed ${
                      isOpen ? "max-h-40 pb-4 border-t border-white/5 pt-3" : "max-h-0"
                    }`}
                  >
                    <p className="text-slate-400">{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* LANDING SECTION 9: CONTACT TRANSMITTER */}
        <section className="w-full max-w-4xl mx-auto px-6 py-12" id="contact-panel-anchor">
          <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
              
              <div className="md:col-span-2 space-y-4 text-left">
                <h4 className="text-lg font-bold text-white tracking-wide uppercase flex items-center gap-1.5 leading-none">
                  <Mail className="w-5 h-5 text-cyan-400" /> Need Assistance?
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Have feedback or experiencing audio codec synchronization constraints? Reach out to our AI Labs research deck for instant technical support logs.
                </p>
                <div className="pt-3 space-y-2 text-[11px] font-mono text-slate-500">
                  <div>HQ: San Francisco Corporate Hub</div>
                  <div>Email: labs@aivoiceassistant.ai</div>
                  <div>Status: Responding at &lt;4 hours</div>
                </div>
              </div>

              <div className="md:col-span-3">
                {contactSubmitted ? (
                  <div className="h-full flex flex-col items-center justify-center p-6 bg-cyan-500/5 rounded-2xl border border-cyan-400/20 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-cyan-400 animate-bounce" />
                    <div>
                      <h5 className="text-sm font-bold text-white">FEEDBACK TRANSMITTED</h5>
                      <p className="text-xs text-slate-450 mt-1">Our technical response unit has received your telemetry values. Thank you.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3 text-left">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-500 block mb-1">YOUR NAME</label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full text-xs rounded-xl px-3 py-2 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 text-left"
                          placeholder="e.g. John Doe"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-500 block mb-1">EMAIL ADDRESS</label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full text-xs rounded-xl px-3 py-2 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 text-left"
                          placeholder="yourname@domain.com"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 block mb-1 font-semibold">TRANSMISSION CONTENT</label>
                      <textarea
                        required
                        rows={3}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full text-xs rounded-xl px-3 py-2 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 text-left"
                        placeholder="Define your inquiry description clearly or describe feature suggestions..."
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-cyan-400 hover:bg-cyan-350 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
                    >
                      TRANSMIT MESSAGE
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>
        </section>

      </div>

      {/* 3. FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.04] bg-white/[0.01]" id="master-footer">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-500 uppercase tracking-widest gap-4">
          <div>© 2026 AI VOICE ASSISTANT LABS. ALL RIGHTS RESERVED.</div>
          
          <div className="flex gap-6">
            <a href="#landing-features-grid-section" className="hover:text-cyan-400 transition">Features</a>
            <a href="#how-it-works-stepper" className="hover:text-cyan-400 transition">How It Works</a>
            <a href="#faq-interactive-fold" className="hover:text-cyan-400 transition">FAQ Help</a>
            <a href="#contact-panel-anchor" className="hover:text-cyan-400 transition">Contact</a>
          </div>

          <div className="flex items-center gap-2 text-emerald-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Telemetry Status: OPTIMAL</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

// Inline Helper SVG Micro-Icons for sleek decoration
function ZenAutomationIcon() {
  return (
    <svg className="w-5 h-5 text-current" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
