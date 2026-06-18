import { TaskNote, Reminder, WeatherInfo } from "../types";
import { CloudSun, FileText, CheckSquare, Search, Trash2, Bell, Check, Plus, Calendar } from "lucide-react";
import { useState, FormEvent } from "react";

interface WidgetContainerProps {
  notes: TaskNote[];
  reminders: Reminder[];
  weather: WeatherInfo | null;
  searches: string[];
  onAddNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
  onAddReminder: (content: string, time: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onClearSearches: () => void;
}

export default function WidgetContainer({
  notes,
  reminders,
  weather,
  searches,
  onAddNote,
  onDeleteNote,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onClearSearches
}: WidgetContainerProps) {
  // Input states for quick widget adds
  const [noteInput, setNoteInput] = useState("");
  const [reminderInput, setReminderInput] = useState("");
  const [reminderTime, setReminderTime] = useState("10:00");

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(noteInput);
    setNoteInput("");
  };

  const handleReminderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reminderInput.trim()) return;
    onAddReminder(reminderInput, reminderTime);
    setReminderInput("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="smart-widget-section">
      
      {/* 1. WEATHER CONTAINER */}
      <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between" id="weather-widget">
        <div>
          <h4 className="text-xs font-mono text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider mb-4">
            <CloudSun className="w-4 h-4 text-cyan-400" />
            Weather Sensor
          </h4>
          {weather ? (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300">{weather.location}</span>
                <span className="text-xs bg-cyan-500/10 text-cyan-400 px-2.5 py-1 rounded-full border border-cyan-400/20">
                  {weather.condition}
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-bold text-white tracking-tight">{weather.temp}°C</span>
                <span className="text-xs text-slate-400">Feels sunny</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] font-mono text-slate-400 border-t border-white/5 pt-3">
                <div>Humidity: <span className="text-slate-200">{weather.humidity}%</span></div>
                <div>Wind Speed: <span className="text-slate-200">{weather.windSpeed} km/h</span></div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <CloudSun className="w-10 h-10 text-slate-600 mb-2 animate-bounce" />
              <p className="text-xs text-slate-400" id="weather-p">No active sensors queried.</p>
              <button 
                onClick={() => onAddNote("Default query for weather info")}
                className="text-[10px] text-cyan-450 hover:underline mt-2 inline-block cursor-pointer font-mono"
              >
                Trigger demo scan
              </button>
            </div>
          )}
        </div>
        <div className="text-[10px] text-slate-500 font-mono mt-4 text-right">
          Status: Online 
        </div>
      </div>

      {/* 2. NOTE TAKING CONTAINER */}
      <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col h-70 justify-between" id="notebook-widget">
        <div>
          <h4 className="text-xs font-mono text-indigo-400 flex items-center justify-between gap-1.5 uppercase tracking-wider mb-4">
            <span className="flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-400" /> Notes Pad
            </span>
            <span className="text-[11px] text-slate-500">{notes.length} captured</span>
          </h4>

          {/* Scroller pad */}
          <div className="max-h-36 overflow-y-auto flex flex-col gap-2 pr-1 mb-2">
            {notes.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center italic">No quick-notes recorded.</p>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 group flex justify-between gap-2 items-start hover:border-white/10 transition-all">
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-slate-300 leading-normal">{note.content}</p>
                    <span className="text-[9px] font-mono text-slate-500">{note.timestamp}</span>
                  </div>
                  <button
                    onClick={() => onDeleteNote(note.id)}
                    className="p-1 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Input add note */}
        <form onSubmit={handleNoteSubmit} className="flex gap-1.5 border-t border-white/5 pt-3">
          <input
            type="text"
            placeholder="Record quick note..."
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            className="flex-1 text-xs rounded-lg px-2 my-0.5 py-1.5 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 transition"
          />
          <button
            type="submit"
            className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 3. SET REMINDERS CONTAINER */}
      <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col h-70 justify-between" id="reminders-widget">
        <div>
          <h4 className="text-xs font-mono text-purple-400 flex items-center justify-between gap-1.5 uppercase tracking-wider mb-4">
            <span className="flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-purple-400" /> Scheduler Reminders
            </span>
            <span className="text-[11px] text-slate-500">
              {reminders.filter(r => !r.completed).length} active
            </span>
          </h4>

          {/* Reminders Loop */}
          <div className="max-h-36 overflow-y-auto flex flex-col gap-2 pr-1 mb-2">
            {reminders.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center italic">No pending schedules.</p>
            ) : (
              reminders.map((rem) => (
                <div 
                  key={rem.id} 
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 ${
                    rem.completed 
                      ? "bg-slate-950/20 border-white/5 opacity-50 text-slate-500" 
                      : "bg-slate-900/60 border-white/5 text-slate-200 hover:border-white/10"
                  }`}
                >
                  <div className="flex gap-2 items-start flex-1 min-w-0">
                    <button
                      onClick={() => onToggleReminder(rem.id)}
                      className={`mt-0.5 p-0.5 rounded border transition shrink-0 cursor-pointer ${
                        rem.completed 
                          ? "bg-purple-600/30 border-purple-500/30 text-purple-400" 
                          : "border-slate-600 hover:border-purple-400 text-transparent"
                      }`}
                    >
                      <Check className="w-3 h-3 block" />
                    </button>
                    <div className="flex flex-col min-w-0 pr-1">
                      <p className={`text-xs truncate ${rem.completed ? "line-through" : ""}`}>
                        {rem.content}
                      </p>
                      <span className="text-[9px] font-mono text-purple-400 flex items-center gap-1 mt-0.5">
                        <Bell className="w-2.5 h-2.5" /> {rem.time}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onDeleteReminder(rem.id)}
                    className="p-1 rounded text-slate-500 hover:text-red-400 transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Input Reminder form */}
        <form onSubmit={handleReminderSubmit} className="flex flex-col gap-2 border-t border-white/5 pt-3">
          <div className="flex gap-1.5 items-center">
            <input
              type="text"
              placeholder="What to remind..."
              value={reminderInput}
              onChange={(e) => setReminderInput(e.target.value)}
              className="flex-1 text-xs rounded-lg px-2.5 py-1.5 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 transition min-w-0"
            />
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="text-xs rounded-lg px-1.5 py-1.5 bg-slate-950 border border-white/10 text-slate-200 focus:outline-none focus:border-cyan-400 transition w-20 shrink-0 select-none"
            />
            <button
              type="submit"
              className="p-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition shrink-0"
            >
              <Calendar className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* 4. WEB SEARCH QUEUE MONITOR */}
      <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between" id="search-widget">
        <div>
          <h4 className="text-xs font-mono text-amber-400 flex items-center gap-1.5 uppercase tracking-wider mb-4">
            <Search className="w-4 h-4 text-amber-400" />
            Neural Web Scans
          </h4>
          <div className="flex flex-col gap-2">
            {searches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Search className="w-8 h-8 text-slate-700 mb-2" />
                <p className="text-xs text-slate-500 italic">No web search queries indexed.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-36 overflow-y-auto">
                {searches.map((sq, index) => (
                  <div key={index} className="flex gap-2 items-center p-2 rounded-xl bg-amber-500/5 border border-amber-500/10 text-slate-300">
                    <Search className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-xs font-mono truncate">{sq}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {searches.length > 0 && (
          <button
            onClick={onClearSearches}
            className="text-[10px] text-right font-mono text-amber-400/70 hover:text-amber-400 hover:underline cursor-pointer mt-4"
          >
            Clear Search History
          </button>
        )}
      </div>

    </div>
  );
}
