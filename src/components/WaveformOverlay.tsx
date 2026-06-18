import { AssistantState } from "../types";

interface WaveformOverlayProps {
  state: AssistantState;
  isMuted: boolean;
}

export default function WaveformOverlay({ state, isMuted }: WaveformOverlayProps) {
  // Waveform heights or bar numbers for SVG/Flex rendering
  const bars = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    delay: `${(i % 5) * 0.15}s`,
    duration: `${0.8 + (i % 3) * 0.25}s`,
    height: i % 2 === 0 ? "h-6" : "h-12"
  }));

  return (
    <div className="flex flex-col items-center justify-center p-6 relative" id="wf-overlay-container">
      {/* Background Aura Glow */}
      <div
        className={`absolute inset-0 rounded-full filter blur-3xl opacity-20 transition-all duration-700 ${
          state === "listening"
            ? "bg-cyan-500 scale-110"
            : state === "thinking"
            ? "bg-purple-500 animate-pulse"
            : state === "speaking"
            ? "bg-blue-500 animate-pulse-slow"
            : "bg-indigo-600"
        }`}
      />

      {/* Main Intelligent Orb */}
      <div
        className={`w-40 h-40 rounded-full flex items-center justify-center relative transition-all duration-500 border glass-card ${
          state === "listening"
            ? "border-cyan-400/50 ring-4 ring-cyan-500/20"
            : state === "thinking"
            ? "border-purple-400/50 ring-4 ring-purple-500/20"
            : state === "speaking"
            ? "border-blue-400/50 ring-4 ring-blue-500/20"
            : "border-indigo-500/30"
        }`}
      >
        {/* Active listening ripple rings */}
        {state === "listening" && (
          <>
            <div className="absolute inset-0 rounded-full border border-cyan-400 animate-ping opacity-25" />
            <div className="absolute -inset-4 rounded-full border border-cyan-400/40 animate-pulse-slow opacity-10" />
          </>
        )}
        {state === "thinking" && (
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-purple-400/40 animate-spin" style={{ animationDuration: "12s" }} />
        )}

        {/* Pulse scale indicators */}
        <div
          className={`absolute inset-2 rounded-full bg-gradient-to-tr transition-all duration-700 ${
            state === "listening"
              ? "from-cyan-900/40 to-cyan-750/30 font-bold"
              : state === "thinking"
              ? "from-purple-950/40 to-fuchsia-900/30"
              : state === "speaking"
              ? "from-blue-950/40 to-indigo-900/30"
              : "from-indigo-950/40 to-slate-900/30"
          }`}
        />

        {/* Central visual indicator or soundwave lines */}
        <div className="z-10 flex items-center justify-center gap-1.5 h-16 w-28 px-1">
          {isMuted ? (
            <div className="text-red-400 text-xs font-mono font-medium tracking-wider uppercase">Muted</div>
          ) : state === "idle" ? (
            // Idle dormant state: brief sleek flat indicator
            <div className="flex items-center gap-1.5 h-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-1.5 rounded-full bg-indigo-400/50 transition-all duration-500"
                />
              ))}
            </div>
          ) : (
            // Active waveform lines dance
            bars.map((bar) => {
              // Custom state multipliers
              let speed = bar.duration;
              let scale = "scale-y-100";
              let color = "bg-indigo-400";

              if (state === "listening") {
                speed = bar.duration;
                color = "bg-gradient-to-t from-cyan-400 to-teal-300";
              } else if (state === "thinking") {
                speed = "1.8s";
                color = "bg-gradient-to-t from-purple-400 to-fuchsia-400";
                scale = "scale-y-50";
              } else if (state === "speaking") {
                speed = "0.7s";
                color = "bg-gradient-to-t from-blue-400 to-cyan-300";
              }

              return (
                <div
                  key={bar.id}
                  className={`w-1 rounded-full transition-colors duration-300 ${color} ${scale}`}
                  style={{
                    height: state === "speaking" ? "2.5rem" : state === "listening" ? "2rem" : "1rem",
                    animationName: "wave-dance",
                    animationDuration: speed,
                    animationIterationCount: "infinite",
                    animationTimingFunction: "ease-in-out",
                    animationDelay: bar.delay,
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Decorative text label below waveform element */}
      <div className="mt-4 flex flex-col items-center">
        <span
          className={`text-xs font-mono tracking-widest uppercase transition-all duration-300 ${
            state === "listening"
              ? "text-cyan-400 font-bold tracking-[0.25em]"
              : state === "thinking"
              ? "text-purple-400 animate-pulse tracking-[0.2em]"
              : state === "speaking"
              ? "text-blue-400 tracking-[0.15em]"
              : "text-slate-500"
          }`}
          id="wf-status-label"
        >
          {state === "listening"
            ? "AWAITING VOICE INPUT..."
            : state === "thinking"
            ? "ANALYST BRAIN ACTIVE..."
            : state === "speaking"
            ? "BROADCASTING RESPONSE"
            : "ASSISTANT READY"}
        </span>
        <span className="text-[10px] text-slate-400 mt-1" id="wf-sub-info">
          {state === "listening"
            ? "Microphone is on. Speak clearly."
            : state === "thinking"
            ? "Structuring responses with Gemini"
            : state === "speaking"
            ? "Playing Speech Synthesis audio"
            : "Click mic or type to converse"}
        </span>
      </div>
    </div>
  );
}
