import { useState, useEffect } from "react";
import { Personality, VoiceSettings } from "../types";
import { ShieldCheck, Sparkles, Volume2, Languages, UserCheck, Zap } from "lucide-react";

interface AIPersonalityConfigProps {
  settings: VoiceSettings;
  onChange: (updates: Partial<VoiceSettings>) => void;
}

export default function AIPersonalityConfig({ settings, onChange }: AIPersonalityConfigProps) {
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    // Load native browser SpeechSynthesis voices
    const loadVoices = () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const voices = window.speechSynthesis.getVoices();
        setBrowserVoices(voices);
      }
    };

    loadVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Standard languages list
  const LANGUAGES = [
    { code: "en-US", name: "English (US)" },
    { code: "es-ES", name: "Spanish (España)" },
    { code: "fr-FR", name: "French (France)" },
    { code: "de-DE", name: "German (Deutschland)" },
    { code: "ja-JP", name: "Japanese (Japan)" },
    { code: "hi-IN", name: "Hindi (India)" }
  ];

  const personalitiesData = [
    {
      id: "friendly" as Personality,
      title: "Friendly Companion",
      desc: "Warm, empathetic, cheerful and full of positive energy.",
      color: "from-cyan-500/10 to-blue-500/5 hover:border-cyan-500/40 border-cyan-500/20 text-cyan-400"
    },
    {
      id: "professional" as Personality,
      title: "Executive",
      desc: "Crips, professional, efficient, and formatted for productivity.",
      color: "from-zinc-500/10 to-zinc-400/5 hover:border-zinc-500/40 border-zinc-500/20 text-zinc-300"
    },
    {
      id: "teacher" as Personality,
      title: "Professor",
      desc: "Knowledgeable, mentor-like, uses helpful analogies and asks recap Qs.",
      color: "from-purple-500/10 to-indigo-500/5 hover:border-purple-500/40 border-purple-500/20 text-purple-400"
    }
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/5 flex flex-col gap-6" id="ai-personality-config-container">
      {/* Configuration Section Title */}
      <h3 className="text-lg font-semibold text-white flex items-center gap-2 border-b border-white/5 pb-3">
        <Sparkles className="w-5 h-5 text-indigo-400" />
        Speech & Brain Center
      </h3>

      {/* Choose Persona */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-mono text-indigo-300 flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5" /> PERSONALITY DIRECTIVE
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {personalitiesData.map((persona) => {
            const isActive = settings.selectedPersonality === persona.id;
            return (
              <button
                key={persona.id}
                onClick={() => onChange({ selectedPersonality: persona.id })}
                className={`p-3 rounded-xl border text-left bg-gradient-to-br transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden ${
                  isActive
                    ? `${persona.color} border-current ring-1 ring-white/10`
                    : "border-white/5 bg-white/2 hover:border-white/20 text-slate-300"
                }`}
                id={`personality-btn-${persona.id}`}
              >
                {isActive && (
                  <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                )}
                <h4 className="font-semibold text-sm text-white mb-1 flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-cyan-400" : "bg-slate-500"}`} />
                  {persona.title}
                </h4>
                <p className="text-xs text-slate-400 leading-normal">{persona.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice Pitch Speed & Selection Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Playback Voice Synthesizer dropdown */}
        <div className="flex flex-col gap-2.5">
          <label className="text-xs font-mono text-indigo-300 flex items-center gap-1" htmlFor="synthesizer-voice-select">
            <Volume2 className="w-3.5 h-3.5" /> SYNTHESIZER VOICE
          </label>
          <select
            id="synthesizer-voice-select"
            value={settings.voiceURI}
            onChange={(e) => onChange({ voiceURI: e.target.value })}
            className="w-full text-sm rounded-xl px-3 py-2.5 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 transition"
          >
            <option value="">-- Natural Browser Standard Voice --</option>
            {browserVoices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-400">
            Available text-to-speech voices depend on your system, browser, and OS.
          </span>
        </div>

        {/* Dynamic Speech speed speed slider */}
        <div className="flex flex-col gap-2.5">
          <label className="text-xs font-mono text-indigo-300 flex items-center justify-between gap-1" htmlFor="voice-speed-slider">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> VOCAL TEMPO
            </span>
            <span className="text-cyan-400">{settings.speed.toFixed(1)}x</span>
          </label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Slower</span>
            <input
              id="voice-speed-slider"
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.speed}
              onChange={(e) => onChange({ speed: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="text-xs text-slate-500">Faster</span>
          </div>
          <span className="text-[10px] text-slate-400">
            Fine-tune talking rates to match your speed preference.
          </span>
        </div>
      </div>

      {/* Language selector and Instant Wake Word Setup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-white/5">
        <div className="flex flex-col gap-2.5">
          <label className="text-xs font-mono text-indigo-300 flex items-center gap-1" htmlFor="recognition-language-select">
            <Languages className="w-3.5 h-3.5" /> CONVERSTION LANGUAGE
          </label>
          <select
            id="recognition-language-select"
            value={settings.selectedLanguage}
            onChange={(e) => onChange({ selectedLanguage: e.target.value })}
            className="w-full text-sm rounded-xl px-3 py-2.5 bg-slate-900 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 transition"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-400">
            Both inputs and Gemini's tone will match this selection perfectly.
          </span>
        </div>

        {/* Wake Word settings panel */}
        <div className="flex flex-col gap-2 justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-xs font-mono text-indigo-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> VOICE WAKE ACTION ("HEY ASSISTANT")
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Toggles continuous speech parsing so saying <code className="text-cyan-400 font-mono">"Hey Assistant"</code> triggers automatic microphone capture.
              </p>
            </div>
            {/* Custom styled switch button */}
            <button
              onClick={() => onChange({ wakeWordEnabled: !settings.wakeWordEnabled })}
              id="wake-word-switch-btn"
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                settings.wakeWordEnabled ? "bg-cyan-500" : "bg-slate-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.wakeWordEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
          <span className="text-[10px] text-slate-500 italic">
            Note: Continuous wake recognition runs directly client-side using Web Speech APIs. No audio streams are kept.
          </span>
        </div>
      </div>
    </div>
  );
}
