import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MonkBlueprint } from "../types";
import { Sparkles, ShieldAlert, Award, ArrowRight, Zap, Trophy, ShieldCheck, RefreshCw, Compass } from "lucide-react";

interface AisBlueprintGeneratorProps {
  currentBlueprint: MonkBlueprint | null;
  onSaveBlueprint: (blueprint: MonkBlueprint, dailyFocusSkill: string) => void;
}

const DEFAULT_FOCUSES = [
  "Deep Learning & Coding",
  "Physical Strength & Power lifting",
  "Quiet Stoic Meditation",
  "Startup / Business Building",
  "Diet Cleanse & Fasting",
  "Financial Literacy & Investing",
  "Intense Academic Research"
];

const DEFAULT_DISTRACTIONS = [
  "Endless Scrolling (TikTok/Instagram)",
  "Seeking Attention & Status Posting",
  "Late Night Drifting & Parties",
  "Binge Watching & Gaming",
  "Sugar/Alcohol Spike Dopamine",
  "Constant Desktop/Phone Alerts"
];

const STOIC_QUOTES = [
  "\"You have power over your mind - not outside events. Realize this, and you will find strength.\" — Marcus Aurelius",
  "\"Difficulty is what wakes up the soul. Smooth roads only put it to sleep.\" — Epictetus",
  "\"We suffer more often in imagination than in reality.\" — Seneca",
  "\"No man is free who is not master of himself.\" — Epictetus",
  "\"The best revenge is to be unlike him who performed the injury.\" — Marcus Aurelius"
];

export default function AisBlueprintGenerator({
  currentBlueprint,
  onSaveBlueprint,
}: AisBlueprintGeneratorProps) {
  const [selectedFocuses, setSelectedFocuses] = useState<string[]>([]);
  const [selectedDistractions, setSelectedDistractions] = useState<string[]>([]);
  const [customFocus, setCustomFocus] = useState("");
  const [customDistraction, setCustomDistraction] = useState("");
  const [vision, setVision] = useState("");
  const [dailyFocusSkill, setDailyFocusSkill] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Rotation of quotes while generating
  const startQuoteRotation = () => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % STOIC_QUOTES.length);
    }, 4500);
    return interval;
  };

  const handleToggleFocus = (tag: string) => {
    setSelectedFocuses((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleToggleDistraction = (tag: string) => {
    setSelectedDistractions((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomFocus = () => {
    if (customFocus.trim() && !selectedFocuses.includes(customFocus.trim())) {
      setSelectedFocuses((prev) => [...prev, customFocus.trim()]);
      setCustomFocus("");
    }
  };

  const handleAddCustomDistraction = () => {
    if (customDistraction.trim() && !selectedDistractions.includes(customDistraction.trim())) {
      setSelectedDistractions((prev) => [...prev, customDistraction.trim()]);
      setCustomDistraction("");
    }
  };

  const handleGenerateBlueprint = async () => {
    if (selectedFocuses.length === 0) {
      setErrorMsg("Select at least one Focus Area to rebuild yourself.");
      return;
    }
    if (selectedDistractions.length === 0) {
      setErrorMsg("Select at least one Toxic Distraction you pledge to eliminate.");
      return;
    }
    if (!vision.trim()) {
      setErrorMsg("Define your 6-Month Vision. Where will your life be if you start today?");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const intervalId = startQuoteRotation();

    try {
      const response = await fetch("/api/blueprint/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          focusAreas: selectedFocuses,
          badHabits: selectedDistractions,
          vision: vision,
          dailyFocusSkill: dailyFocusSkill || "General Monk Self-Discipline"
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.details || resData.error || "Failed network call");
      }

      onSaveBlueprint(resData, dailyFocusSkill || "General Monk Self-Discipline");
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Something went wrong during generation. Is the Gemini API Key verified?");
    } finally {
      clearInterval(intervalId);
      setLoading(false);
    }
  };

  return (
    <div id="blueprint-architect-root" className="bg-[#0d1323] border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden">
      <AnimatePresence mode="wait">
        {loading ? (
          /* Loading Animation Block */
          <motion.div
            key="loading-spinner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 px-4 text-center min-h-[400px] space-y-8"
          >
            <div className="relative">
              <div className="w-16 h-16 border-4 border-amber-500/10 border-t-amber-400 rounded-full animate-spin"></div>
              <Sparkles className="w-6 h-6 text-amber-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>

            <div className="space-y-3 max-w-lg">
              <h3 className="text-lg font-display font-bold tracking-tight text-white uppercase">
                Forging Your 6-Month Vows...
              </h3>
              <p className="text-xs text-gray-400">
                The AI stoic architect is assembling your phases. Silence is premium. Excuses are eliminated.
              </p>
            </div>

            <motion.div
              key={quoteIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl max-w-xl italic text-xs text-slate-300 font-mono tracking-tight"
            >
              {STOIC_QUOTES[quoteIndex]}
            </motion.div>
          </motion.div>
        ) : !currentBlueprint ? (
          /* Input Configuration Screen */
          <motion.div
            key="config-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="space-y-1">
              <h2 className="text-xl font-display font-semibold tracking-tight text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-400" />
                Forge Your 6-Month Monk Mode Blueprint
              </h2>
              <p className="text-xs text-slate-400">
                Worship silence over status. Answer honesty. Let Gemini build your stoic phase roadmap.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/40 border border-red-800 rounded-xl text-xs text-red-300">
                <p className="font-semibold text-red-200">Execution Error:</p>
                <p className="opacity-95">{errorMsg}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Focus Areas */}
              <div className="space-y-3">
                <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-400" /> 1. Areas to Rebuild & Focus
                </label>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_FOCUSES.map((tag) => {
                    const active = selectedFocuses.includes(tag);
                    return (
                      <button
                        id={`focus-tag-${tag.replace(/\s+/g, '-').toLowerCase()}`}
                        key={tag}
                        type="button"
                        onClick={() => handleToggleFocus(tag)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                          active
                            ? "bg-emerald-500/10 border-emerald-500 text-emerald-300"
                            : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    id="custom-focus-input"
                    type="text"
                    placeholder="Add custom focus area..."
                    value={customFocus}
                    onChange={(e) => setCustomFocus(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddCustomFocus()}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg text-xs px-3 py-1.5 text-slate-200 shadow-inner focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    id="add-custom-focus-btn"
                    type="button"
                    onClick={handleAddCustomFocus}
                    className="bg-slate-800 text-xs text-slate-200 px-3 py-1 rounded-lg border border-slate-700 hover:bg-slate-750 transition"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Right Column: Toxic Distractions */}
              <div className="space-y-3">
                <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-400" /> 2. Distractions to Slaughter
                </label>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_DISTRACTIONS.map((tag) => {
                    const active = selectedDistractions.includes(tag);
                    return (
                      <button
                        id={`distraction-tag-${tag.replace(/\s+/g, '-').toLowerCase()}`}
                        key={tag}
                        type="button"
                        onClick={() => handleToggleDistraction(tag)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                          active
                            ? "bg-rose-500/10 border-rose-500 text-rose-300"
                            : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    id="custom-distraction-input"
                    type="text"
                    placeholder="Add custom killer distraction..."
                    value={customDistraction}
                    onChange={(e) => setCustomDistraction(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddCustomDistraction()}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg text-xs px-3 py-1.5 text-slate-200 shadow-inner focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    id="add-custom-distraction-btn"
                    type="button"
                    onClick={handleAddCustomDistraction}
                    className="bg-slate-800 text-xs text-slate-200 px-3 py-1 rounded-lg border border-slate-700 hover:bg-slate-750 transition"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Career Primary Focus Skill Input */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" /> 3. Daily Primary Working Skill
              </label>
              <input
                id="career-skill-input"
                type="text"
                placeholder="e.g. Next.js Full Stack Architecture, Quantitative Investing, Boxing Form, TOEFL prep..."
                value={dailyFocusSkill}
                onChange={(e) => setDailyFocusSkill(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs px-4 py-2.5 text-slate-200 shadow-inner focus:outline-none focus:border-amber-500/50"
              />
              <p className="text-[10px] text-slate-400 italic">
                Monk mode implies choosing one difficult, highly marketable skill and practicing it for at least 1-2 hours daily in complete silence.
              </p>
            </div>

            {/* Vision Statement Input */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" /> 4. Six-Month Vision Statement
              </label>
              <textarea
                id="six-month-vision-input"
                rows={3}
                placeholder="Where could your life be 6 months from now if you started today? Describe your strength, status, financial/coding skill level, and daily peace in detail."
                value={vision}
                onChange={(e) => setVision(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs px-4 py-3 text-slate-200 shadow-inner focus:outline-none resize-none focus:border-amber-500/50"
              />
            </div>

            {/* Action Call Button */}
            <div className="flex justify-end pt-2">
              <button
                id="forge-blueprint-btn"
                type="button"
                onClick={handleGenerateBlueprint}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold px-6 py-2.5 rounded-xl transition duration-200 flex items-center gap-1 bg-gradient-to-r from-amber-400 to-amber-500 hover:shadow-[0_0_15px_rgba(251,191,36,0.4)] cursor-pointer"
              >
                Assemble Silent Blueprint
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          /* Created Blueprint Phase Display Panel */
          <motion.div
            key="display-blueprint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center bg-[#070b13] p-4 rounded-xl border border-slate-800/60">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-amber-400" />
                  <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                    Custom Self Rebuild Map
                  </span>
                </div>
                <h3 className="text-sm font-display text-gray-400">
                  Target Outcome: <span className="text-white font-medium">"{currentBlueprint.sixMonthVision}"</span>
                </h3>
              </div>
              <button
                id="regenerate-blueprint-trigger"
                type="button"
                onClick={() => {
                  if (confirm("Setting up a new blueprint will replace the current map. Rhythms are sacred. Re-forge?")) {
                    setSelectedFocuses(currentBlueprint.focusAreas);
                    setSelectedDistractions(currentBlueprint.eliminatedDistractions);
                    setVision(currentBlueprint.sixMonthVision);
                    // Reset
                    onSaveBlueprint(null as any, "");
                  }
                }}
                className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-lg font-mono hover:text-white hover:border-slate-700 transition flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Re-Forge
              </button>
            </div>

            {/* 3 Phases Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentBlueprint.phases.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="bg-slate-900/40 border border-slate-805 rounded-xl p-4.5 space-y-4 hover:border-slate-800/90 transition-all shadow-md relative"
                >
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="bg-amber-400/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-wider text-[9px] font-bold">
                      Months {(phase.phaseNumber - 1) * 2 + 1}-{(phase.phaseNumber) * 2}
                    </span>
                    <span className="text-gray-500 font-bold">Phase 0{phase.phaseNumber}</span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-display font-semibold text-white tracking-tight">
                      {phase.title}
                    </h4>
                    <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Focus: <span className="text-slate-200">{phase.focus}</span>
                    </p>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed italic border-l border-slate-800 pl-2.5">
                    {phase.description}
                  </p>

                  <div className="bg-slate-950/60 border border-slate-900/80 p-3 rounded-lg space-y-1">
                    <p className="text-[9px] font-mono font-bold uppercase tracking-wider text-amber-500">
                      Standard Daily Routine expected
                    </p>
                    <p className="text-xs text-gray-200 font-semibold">{phase.dailyMilestone}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Phase Blueprint Steps
                    </p>
                    <ul className="space-y-1 text-xs text-gray-400">
                      {phase.actionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-amber-400 mt-1 select-none font-bold text-[9px]">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            {/* Excluded Distractions Footer banner */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center bg-[#150a0a]/30 border border-rose-950 p-4 rounded-xl text-xs">
              <div className="flex items-start gap-2 max-w-xl">
                <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-rose-200">Sacred Oaths & Strict Distraction Cleansing</p>
                  <p className="text-gray-400 text-[11px] mt-0.5">
                    For 180 days, you are strictly forbidden from engaging in the following vices as a defense of your internal energy:
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 max-w-sm">
                {currentBlueprint.eliminatedDistractions.map((h, i) => (
                  <span
                    key={i}
                    className="bg-rose-950/20 text-rose-300 border border-rose-900/30 text-[9px] font-mono px-2 py-1 rounded"
                  >
                    🚫 {h}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
