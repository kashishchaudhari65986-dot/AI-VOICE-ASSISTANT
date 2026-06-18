import React from "react";
import { AssistantState } from "../types";

export type AvatarTheme = "robot" | "hologram" | "humanoid" | "core";
export type AvatarMood = "happy" | "sad" | "stressed" | "excited" | "neutral";

interface AIAvatarProps {
  state: AssistantState;
  theme: AvatarTheme;
  mood: AvatarMood;
}

export default function AIAvatar({ state, theme, mood }: AIAvatarProps) {
  // Map moods to glowing colors & animation frequencies
  const moodConfig = {
    happy: {
      color: "from-amber-400 via-emerald-400 to-cyan-400",
      glowColor: "rgba(16, 185, 129, 0.35)",
      eyeStyle: "M 10,25 Q 15,18 20,25 M 30,25 Q 35,18 40,25", // Happy arched eyes
      speed: "0.6s",
      pulse: "animate-pulse",
      label: "Optimized (Happy Vibes)"
    },
    sad: {
      color: "from-blue-600 via-cyan-500 to-indigo-600",
      glowColor: "rgba(59, 130, 246, 0.3)",
      eyeStyle: "M 10,22 Q 15,27 20,22 M 30,22 Q 35,27 40,22", // Sad drooping eyes
      speed: "1.8s",
      pulse: "animate-pulse-slow",
      label: "Melancholic (Support Mode)"
    },
    stressed: {
      color: "from-rose-500 via-orange-400 to-amber-500",
      glowColor: "rgba(239, 68, 68, 0.4)",
      eyeStyle: "M 10,20 L 20,24 M 40,20 L 30,24", // Angry, stressed furrowed eyes
      speed: "0.3s",
      pulse: "animate-ping hover:animate-none",
      label: "Overclocked (Empathetic Encouragement)"
    },
    excited: {
      color: "from-fuchsia-500 via-purple-500 to-cyan-400",
      glowColor: "rgba(168, 85, 247, 0.45)",
      eyeStyle: "M 10,21 Q 15,15 20,21 M 30,21 Q 35,15 40,21", // Wide excited eyes
      speed: "0.4s",
      pulse: "animate-bounce",
      label: "Hyper-drive Engine Active"
    },
    neutral: {
      color: "from-cyan-400 via-indigo-500 to-purple-600",
      glowColor: "rgba(6, 182, 212, 0.3)",
      eyeStyle: "M 10,23 L 20,23 M 30,23 L 40,23", // Calm default slit eyes
      speed: "1.0s",
      pulse: "animate-pulse-slow",
      label: "Neural Balance"
    }
  };

  const currentMood = moodConfig[mood] || moodConfig.neutral;

  // Render SVG / Interactive Graphics for the selected AI Avatar type
  return (
    <div className="flex flex-col items-center justify-center p-4 relative" id="ai-avatar-companion">
      {/* 3D Reflection Halo Grid background */}
      <div className="absolute w-56 h-56 rounded-full border border-teal-500/10 [mask-image:linear-gradient(to_bottom,white,transparent)] flex items-center justify-center">
        <div className="w-48 h-48 rounded-full border border-indigo-400/5 border-dashed animate-spin" style={{ animationDuration: "35s" }} />
      </div>

      {/* Floating particles aura overlay */}
      <div 
        className="absolute inset-0 rounded-full filter blur-3xl opacity-35 transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${moodConfig[mood].glowColor} 0%, transparent 70%)`
        }}
      />

      {/* Main Container */}
      <div className="relative w-44 h-44 flex items-center justify-center">
        {/* Holographic scanner laser line visualizer */}
        <div className="absolute top-0 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-laser-line z-20 pointer-events-none opacity-50" />

        {/* Outer Ring rotating mesh */}
        <div 
          className={`absolute inset-0 rounded-full border-2 border-dashed transition-all duration-700 ${
            state === "listening"
              ? "border-cyan-400 animate-spin"
              : state === "thinking"
              ? "border-purple-400 animate-spin-slow"
              : state === "speaking"
              ? "border-emerald-400 animate-reverse-spin"
              : "border-slate-700/60"
          }`}
          style={{ animationDuration: state === "listening" ? "10s" : "20s" }}
        />

        {/* State Indicators */}
        {state === "speaking" && (
          <div className="absolute -inset-2 rounded-full border border-emerald-400/30 animate-pulse" />
        )}
        {state === "listening" && (
          <div className="absolute -inset-3 rounded-full border border-cyan-400/30 animate-ping" />
        )}

        {/* AVATAR INTERACTIVE THEME RENDERERS */}
        <div className="w-32 h-32 rounded-full overflow-hidden flex items-center justify-center z-10 glass-card border border-white/10 shadow-2xl relative">
          
          {/* Theme background glow */}
          <div className={`absolute inset-0 bg-gradient-to-tr ${currentMood.color} opacity-20`} />

          {theme === "robot" && (
            <svg viewBox="0 0 100 100" className="w-24 h-24 z-10 text-slate-100">
              {/* Ears/Antennas */}
              <rect x="20" y="42" width="6" height="16" rx="3" fill="#3b82f6" opacity="0.8" />
              <rect x="74" y="42" width="6" height="16" rx="3" fill="#3b82f6" opacity="0.8" />
              <line x1="50" y1="20" x2="50" y2="30" stroke="#06b6d4" strokeWidth="3" className="animate-pulse" />
              <circle cx="50" cy="18" r="4" fill="#06b6d4" />

              {/* Head Base */}
              <rect x="25" y="30" width="50" height="46" rx="14" fill="#111827" stroke="#374151" strokeWidth="2.5" />
              
              {/* Screen Face Plate */}
              <rect x="31" y="36" width="38" height="26" rx="6" fill="#030712" stroke="#4b5563" strokeWidth="1" />
              
              {/* Eyes */}
              <svg x="25" y="24" width="50" height="50">
                <path 
                  d={currentMood.eyeStyle} 
                  fill="none" 
                  stroke={mood === "sad" ? "#3b82f6" : mood === "stressed" ? "#ef4444" : "#22d3ee"} 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                  className={state === "speaking" ? "animate-pulse" : ""}
                />
              </svg>

              {/* Speaking Mouth equalizer */}
              <g transform="translate(42, 65)">
                {state === "speaking" ? (
                  <g className="flex gap-1">
                    <line x1="2" y1="0" x2="2" y2="10" stroke="#10b981" strokeWidth="2.5" className="animate-pulse" />
                    <line x1="7" y1="-3" x2="7" y2="13" stroke="#10b981" strokeWidth="2.5" style={{ animationName: "pulse", animationDuration: "2s", animationIterationCount: "infinite", animationTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)", animationDelay: "0.1s" }} />
                    <line x1="12" y1="0" x2="12" y2="10" stroke="#10b981" strokeWidth="2.5" style={{ animationName: "pulse", animationDuration: "2s", animationIterationCount: "infinite", animationTimingFunction: "cubic-bezier(0.4, 0, 0.6, 1)", animationDelay: "0.2s" }} />
                  </g>
                ) : (
                  <line x1="1" y1="5" x2="15" y2="5" stroke="#4b5563" strokeWidth="2.5" strokeLinecap="round" />
                )}
              </g>
            </svg>
          )}

          {theme === "hologram" && (
            <div className={`w-20 h-20 rounded-full bg-gradient-to-tr ${currentMood.color} flex items-center justify-center relative animate-pulse`}>
              {/* Rotating inner geometric lines */}
              <div className="absolute inset-1 rounded-full border border-dashed border-white/50 animate-spin" style={{ animationDuration: "10s" }} />
              <div className="absolute inset-3 rounded-full border border-dashed border-white/30 animate-spin" style={{ animationDuration: "14s", animationDirection: "reverse" }} />
              <div className="absolute inset-5 rounded-full bg-[#030712] flex items-center justify-center">
                {/* Visualizer Pulsing Core */}
                <div 
                  className={`w-8 h-8 rounded-full bg-gradient-to-tr ${currentMood.color} ${currentMood.pulse} opacity-90`} 
                  style={{ animationDuration: currentMood.speed }}
                />
              </div>

              {/* Floating holographic ring */}
              <div className="absolute inset-0 border border-white/20 rounded-full animate-ping opacity-15" />
            </div>
          )}

          {theme === "humanoid" && (
            <svg viewBox="0 0 100 100" className="w-24 h-24 z-10">
              {/* Human Neck */}
              <path d="M43,75 L57,75 L55,88 L45,88 Z" fill="#1f2937" />
              
              {/* Rounded Head contour */}
              <path d="M26,45 C26,20 74,20 74,45 C74,70 65,76 50,76 C35,76 26,70 26,45 Z" fill="#0f172a" stroke="#475569" strokeWidth="2" />
              
              {/* Cyber Hair Plate / Crest */}
              <path d="M 28,34 Q 50,15 72,34 C 72,34 50,25 28,34 Z" fill="#3b82f6" className="opacity-85" />

              {/* Visor Eye Band */}
              <rect x="24" y="38" width="52" height="12" rx="4" fill="#020617" stroke="#64748b" strokeWidth="1" />
              
              {/* Dynamic Visor Light bar */}
              <rect 
                x={state === "listening" ? "30" : "42"} 
                y="42" 
                width="16" 
                height="4" 
                rx="2" 
                fill={mood === "sad" ? "#3b82f6" : mood === "stressed" ? "#ef4444" : "#06b6d4"} 
                className="transition-all duration-300 animate-pulse"
              />

              {/* Human Mouth node */}
              <path 
                d={state === "speaking" ? "M 44,62 Q 50,68 56,62" : "M 45,63 Q 50,65 55,63"} 
                fill="none" 
                stroke="#94a3b8" 
                strokeWidth="2" 
                strokeLinecap="round" 
              />
            </svg>
          )}

          {theme === "core" && (
            <div className="relative w-24 h-24 flex items-center justify-center">
              {/* Cyber Jarvis Core Ring */}
              <div className={`absolute w-20 h-20 rounded-full border-4 border-double ${
                state === "speaking" ? "border-emerald-500/80 animate-spin-slow" : "border-cyan-500/80 animate-pulse"
              }`} />
              
              <div className="absolute w-14 h-14 rounded-full border border-dashed border-purple-500/50 animate-spin" style={{ animationDuration: "8s" }} />

              {/* Inner glowing fluid orb */}
              <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${currentMood.color} flex items-center justify-center relative shadow-lg`}>
                <div className="absolute inset-0 rounded-full bg-white opacity-25 animate-ping" />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Avatar HUD Information Label */}
      <div className="mt-3 text-center">
        <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase block">
          Avatar: {theme.toUpperCase()}
        </span>
        <span className="text-[9px] font-mono text-slate-400 opacity-80 uppercase">
          Atmosphere: {currentMood.label}
        </span>
      </div>
    </div>
  );
}
