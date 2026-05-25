import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DailyLog, MonkBlueprint, MonkProfile } from "./types";
import ProgressTimeline from "./components/ProgressTimeline";
import AisBlueprintGenerator from "./components/AisBlueprintGenerator";
import DailyLogManager from "./components/DailyLogManager";
import { Flame, Trophy, ShieldCheck, Compass, Info, Skull, Calendar, Settings2, Sparkles, RefreshCw, Dumbbell } from "lucide-react";

export default function App() {
  // --- Persistent Storage State Initialization ---
  const [profile, setProfile] = useState<MonkProfile>(() => {
    const data = localStorage.getItem("monk_rebuild_profile");
    if (data) return JSON.parse(data);
    return {
      startDate: new Date().toISOString().split("T")[0],
      customVows: ["Read 10 pages in silence", "Cold ice shower"],
      isStarted: false,
      dailyFocusSkill: "",
    };
  });

  const [blueprint, setBlueprint] = useState<MonkBlueprint | null>(() => {
    const data = localStorage.getItem("monk_rebuild_blueprint");
    return data ? JSON.parse(data) : null;
  });

  const [logs, setLogs] = useState<DailyLog[]>(() => {
    const data = localStorage.getItem("monk_rebuild_logs");
    return data ? JSON.parse(data) : [];
  });

  // Simple visual tabs: "logs" (Daily tracking) or "blueprint" (Phase overview)
  const [activeTab, setActiveTab] = useState<"logs" | "blueprint">("logs");

  // Demonstration and real simulation indices
  const [simulatedDayOffset, setSimulatedDayOffset] = useState<number>(0);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  // Sync state mutations to storage
  useEffect(() => {
    localStorage.setItem("monk_rebuild_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("monk_rebuild_blueprint", JSON.stringify(blueprint));
  }, [blueprint]);

  useEffect(() => {
    localStorage.setItem("monk_rebuild_logs", JSON.stringify(logs));
  }, [logs]);

  // Evaluate the real current day offset index based on start date vs mock index travel
  const calculateCurrentDayIndex = (): number => {
    if (!profile.isStarted) return 0;
    const start = new Date(profile.startDate).getTime();
    const now = Date.now();
    const diffMs = now - start;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const realIndex = Math.max(0, diffDays);
    
    // Combine with timeline offset time travel simulator
    const computedIndex = Math.min(179, realIndex + simulatedDayOffset);
    return Math.max(0, computedIndex);
  };

  const currentDayIndex = calculateCurrentDayIndex();

  // Set selected index to the current simulated index on boot
  useEffect(() => {
    setSelectedDayIndex(currentDayIndex);
  }, [currentDayIndex]);

  const handleStartChronology = () => {
    setProfile((prev) => ({
      ...prev,
      isStarted: true,
      startDate: new Date().toISOString().split("T")[0],
    }));
  };

  const handleSaveBlueprint = (newBlueprint: MonkBlueprint, dailyFocusSkill: string) => {
    setBlueprint(newBlueprint);
    if (newBlueprint) {
      setProfile((prev) => ({
        ...prev,
        isStarted: true,
        dailyFocusSkill: dailyFocusSkill,
      }));
    } else {
      // resets
      setProfile((prev) => ({
        ...prev,
        isStarted: false,
      }));
    }
  };

  const handleUpdateCustomVows = (vows: string[]) => {
    setProfile((prev) => ({
      ...prev,
      customVows: vows,
    }));
  };

  // Add or edit a daily track record log
  const handleSaveLog = (updatedLog: DailyLog) => {
    setLogs((prev) => {
      const filtered = prev.filter((l) => l.dayIndex !== updatedLog.dayIndex);
      return [...filtered, updatedLog].sort((a, b) => a.dayIndex - b.dayIndex);
    });
  };

  // Safe manual full wipe
  const handleWipeState = () => {
    if (confirm("Rhythms of silence are absolute. Are you sure you want to stop this Monk Mode sequence? This deletes all history.")) {
      localStorage.removeItem("monk_rebuild_profile");
      localStorage.removeItem("monk_rebuild_blueprint");
      localStorage.removeItem("monk_rebuild_logs");
      setProfile({
        startDate: new Date().toISOString().split("T")[0],
        customVows: ["Read 10 pages in silence", "Cold ice shower"],
        isStarted: false,
        dailyFocusSkill: "",
      });
      setBlueprint(null);
      setLogs([]);
      setSimulatedDayOffset(0);
      setSelectedDayIndex(0);
      setActiveTab("logs");
    }
  };

  // Determine which phase is currently active based on selected day cell index
  const getCurrentActivePhaseIndex = (dayIdx: number) => {
    // Phase 1: Months 1-2 (days 0 to 59)
    // Phase 2: Months 3-4 (days 60 to 119)
    // Phase 3: Months 5-6 (days 120 to 179)
    if (dayIdx >= 120) return 3;
    if (dayIdx >= 60) return 2;
    return 1;
  };

  const currentPhaseIndex = getCurrentActivePhaseIndex(selectedDayIndex);

  return (
    <div id="monk-mode-app" className="min-h-screen bg-[#070b13] text-gray-200 selection:bg-amber-500/30 selection:text-white pb-16 font-sans">
      
      {/* Dynamic Stoic Top Indicator */}
      <div className="bg-[#0b101c] border-b border-slate-900 px-6 py-2.5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          <span className="text-[10px] uppercase font-mono tracking-widest text-[#a1a1aa] block pt-0.5">
            CONVEX REBUILD PORTAL — MONK INDEX
          </span>
        </div>
        <div id="quick-metrics-header" className="hidden sm:flex items-center gap-4 text-[10px] font-mono text-gray-400">
          <span>PILLARS: 4+ STANDARD</span>
          <span>EST. TIMELINE: 6 MONTHS</span>
          <span>SYSTEM STATE: INDEPENDENT</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-8">
        
        {/* Header Hero Board */}
        <header id="app-hero-header" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-black tracking-tight text-white flex items-center gap-2">
              <Compass className="w-8 h-8 text-amber-400 animate-pulse" />
              MONK MODE <span className="text-amber-400 font-normal">REBUILD</span>
            </h1>
            <p className="text-xs text-gray-450 leading-relaxed font-mono">
              Because silent work creates dangerous results. Eliminate attention. Accumulate power.
            </p>
          </div>

          {profile.isStarted && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="tab-toggle-logs"
                type="button"
                onClick={() => setActiveTab("logs")}
                className={`text-xs px-4 py-2 rounded-xl border font-mono transition duration-150 cursor-pointer ${
                  activeTab === "logs"
                    ? "bg-amber-500/10 border-amber-400 text-amber-200"
                    : "bg-slate-950 border-slate-900 hover:border-slate-800 text-gray-400"
                }`}
              >
                ✓ Vow Registry Tracker
              </button>
              <button
                id="tab-toggle-blueprint"
                type="button"
                disabled={!blueprint}
                onClick={() => setActiveTab("blueprint")}
                className={`text-xs px-4 py-2 rounded-xl border font-mono transition duration-150 disabled:opacity-40 cursor-pointer ${
                  activeTab === "blueprint"
                    ? "bg-amber-500/10 border-amber-400 text-amber-200"
                    : "bg-slate-950 border-slate-900 hover:border-slate-800 text-gray-400"
                }`}
              >
                ⚙ AIStoic Phase Map
              </button>
            </div>
          )}
        </header>

        {/* --- STATE 1: GREETING SCREEN & INITIALIZATION STORY --- */}
        {!profile.isStarted ? (
          <motion.div
            key="story-splash"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#090d16] border border-slate-805 rounded-2xl p-6 md:p-10"
          >
            {/* Left Column: Inspiring narrative prompt */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-mono bg-amber-400/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full uppercase tracking-widest font-bold">
                  THE SILENT CHRONICLE
                </span>
                <h2 className="text-2xl md:text-3xl font-display font-medium text-white tracking-tight mt-1.5 leading-snug">
                  Where could your life be <span className="text-amber-400 font-bold">6 months from now</span> if you started today?
                </h2>
              </div>

              {/* Core story layout block */}
              <div className="border-l-2 border-amber-400 pl-4 space-y-4 text-xs text-gray-400 italic leading-relaxed">
                <p>
                  "He disappeared for 6 months. No posts, no parties, no explanations. While everyone else was busy showing their lives online, he was sitting alone in his room, feeling completely lost. Every day, he watched other people succeed and slowly started hating the person he had become. He felt weak, distracted, and far behind in life."
                </p>
                <p>
                  "But one night, something changed. He turned off his phone, stopped chasing attention, and decided to rebuild himself quietly. The first days were painful. Waking up early, exercising, studying, working alone while nobody noticed his effort."
                </p>
                <p className="font-semibold text-slate-300">
                  "Day by day, pain turned into discipline. Month after month, he became stronger, smarter, and more confident. And when he finally came back after 6 months, people were shocked... Because silent work creates dangerous results."
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center pt-2">
                <button
                  id="start-monk-mode-btn"
                  type="button"
                  onClick={handleStartChronology}
                  className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs px-8 py-3.5 rounded-xl transition shadow-[0_4px_20px_rgba(245,158,11,0.25)] hover:shadow-[0_4px_25px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Skull className="w-5 h-5 text-slate-900 shrink-0" />
                  Begin Monk Mode Rebuild
                </button>
                <p className="text-[10px] text-gray-500 font-mono text-center sm:text-left leading-normal">
                  Requires 180 days of absolute grit.<br /> No subscription needed. Persistent offline state.
                </p>
              </div>
            </div>

            {/* Right Column: Visual bento features list */}
            <div className="lg:col-span-5 bg-slate-950/40 p-5 rounded-2xl border border-slate-900/60 space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                Pillars of reconstruction
              </h3>

              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-400/10 rounded-lg text-amber-400 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Interactive 180-Day Grid</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">Track your daily effort checklist on an elegant dashboard contribution heat-grid. Watch it compile.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 mt-0.5">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">AI Phase Blueprint</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">Generate custom action timeline with Phase 1 (Pain), Phase 2 (Power), and Phase 3 (Danger) schedules tailored to you by Gemini.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 mt-0.5">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Master AI Stoic Coach</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">Submit evening reflection logs directly. Receive an intense, unvarnished strength critique and numeric mental grit scores.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* --- STATE 2: ACTIVE REBUILDING DASHBOARD --- */
          <div className="space-y-6">
            
            {/* Timeline contribution board always visible to motivate */}
            <ProgressTimeline
              logs={logs}
              currentDayIndex={currentDayIndex}
              onSelectDay={(idx) => setSelectedDayIndex(idx)}
              startDateStr={profile.startDate}
            />

            {/* Dynamic workspace wrapper based on tabs selection */}
            <div id="active-tab-panel" className="bg-[#090d16] border border-slate-805 rounded-2xl p-5 md:p-6 shadow-xl">
              <AnimatePresence mode="wait">
                {activeTab === "logs" ? (
                  /* Daily Entry Manager Column */
                  <motion.div
                    key="journal-registry-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-6"
                  >
                    <DailyLogManager
                      logs={logs}
                      currentDayIndex={currentDayIndex}
                      selectedDayIndex={selectedDayIndex}
                      dailyFocusSkill={profile.dailyFocusSkill}
                      customVows={profile.customVows}
                      onSaveLog={handleSaveLog}
                      onUpdateCustomVows={handleUpdateCustomVows}
                      onSelectDay={(idx) => setSelectedDayIndex(idx)}
                    />
                  </motion.div>
                ) : (
                  /* Blueprint Display Map */
                  <motion.div
                    key="blueprint-map-tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    <AisBlueprintGenerator
                      currentBlueprint={blueprint}
                      onSaveBlueprint={handleSaveBlueprint}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* --- Blueprint generator fallback inside logs if not built yet --- */}
            {activeTab === "logs" && !blueprint && (
              <div className="bg-[#0b1222] border border-dashed border-amber-500/30 p-5 rounded-2xl space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-amber-400/10 rounded-xl text-amber-400 shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                      Assemble AI Phase Map Schedule
                    </h3>
                    <p className="text-xs text-slate-400 max-w-xl">
                      You started tracking your daily standard, but you haven't assembled your custom 6-month blueprint roadmap yet. Let Gemini design phase action steps based on your core focus and distractions.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end pr-2">
                  <button
                    id="trigger-blueprint-setup-btn"
                    type="button"
                    onClick={() => setActiveTab("blueprint")}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-display font-bold px-4 py-2 rounded-xl border border-amber-300 transition duration-150 cursor-pointer"
                  >
                    Configure Custom AI Blueprint Map
                  </button>
                </div>
              </div>
            )}

            {/* --- DEMO TRAVEL: PREVIEW STAGE CONTROLLER (Extremely useful for review) --- */}
            <div id="simulation-panel shadow-md" className="bg-[#0c1221] border border-slate-900 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-display font-semibold text-slate-100 flex items-center gap-1.5">
                  <Settings2 className="w-4 h-4 text-slate-400" />
                  Timeline Travel Console
                </h4>
                <p className="text-[10px] text-gray-400 font-mono">
                  Currently viewing <span className="text-amber-400">Day {selectedDayIndex + 1}</span>. Use offset simulation to see Phase transitions.
                </p>
              </div>

              {/* Offset slider / values */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono pr-1 text-slate-450">Simulate Index:</span>
                  {[0, 14, 44, 89, 119, 149].map((val) => {
                    const active = simulatedDayOffset === val;
                    return (
                      <button
                        id={`simulate-day-${val}`}
                        key={val}
                        type="button"
                        onClick={() => {
                          setSimulatedDayOffset(val);
                        }}
                        className={`text-[9.5px] font-mono px-2.5 py-1.5 rounded transition ${
                          active
                            ? "bg-amber-400 text-slate-950 font-bold"
                            : "bg-slate-900 border border-slate-800 text-gray-400 hover:bg-slate-850"
                        }`}
                      >
                        Day {val + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="h-4 w-[1px] bg-slate-800 hidden md:block"></div>

                <button
                  id="reset-monk-mode-btn"
                  type="button"
                  onClick={handleWipeState}
                  className="text-[10px] font-mono bg-red-950/20 text-red-400 border border-red-900/30 px-3 py-1.5 rounded-lg hover:bg-red-950 hover:text-red-300 transition flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Wipe State
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
