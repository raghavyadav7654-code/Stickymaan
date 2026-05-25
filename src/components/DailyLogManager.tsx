import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DailyLog } from "../types";
import { Check, ShieldAlert, Sparkles, Send, Award, Trash, Plus, CircleHelp, Trophy, Eye, CheckCircle2 } from "lucide-react";

interface DailyLogManagerProps {
  logs: DailyLog[];
  currentDayIndex: number;
  selectedDayIndex: number;
  dailyFocusSkill: string;
  customVows: string[];
  onSaveLog: (log: DailyLog) => void;
  onUpdateCustomVows: (vows: string[]) => void;
  onSelectDay: (index: number) => void;
}

export default function DailyLogManager({
  logs,
  currentDayIndex,
  selectedDayIndex,
  dailyFocusSkill,
  customVows,
  onSaveLog,
  onUpdateCustomVows,
  onSelectDay,
}: DailyLogManagerProps) {
  // Find or construct the log for selected index
  const logForDay = logs.find((l) => l.dayIndex === selectedDayIndex) || {
    dayIndex: selectedDayIndex,
    dateString: new Date(Date.now() + (selectedDayIndex - currentDayIndex) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    earlyWake: false,
    exercise: false,
    noDeviance: false,
    deepWork: false,
    customVowStatus: {},
    reflectionText: "",
    disciplineScore: 0,
  };

  const [earlyWake, setEarlyWake] = useState(logForDay.earlyWake);
  const [exercise, setExercise] = useState(logForDay.exercise);
  const [cleanse, setCleanse] = useState(logForDay.noDeviance);
  const [deepWork, setDeepWork] = useState(logForDay.deepWork);
  
  // Custom vows completed map
  const [customVowStatus, setCustomVowStatus] = useState<{ [vowName: string]: boolean }>({});
  const [reflection, setReflection] = useState(logForDay.reflectionText);
  const [newCustomVow, setNewCustomVow] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSavedLocally, setIsSavedLocally] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync state whenever selected index or logs array moves
  useEffect(() => {
    const freshLog = logs.find((l) => l.dayIndex === selectedDayIndex);
    if (freshLog) {
      setEarlyWake(freshLog.earlyWake);
      setExercise(freshLog.exercise);
      setCleanse(freshLog.noDeviance);
      setDeepWork(freshLog.deepWork);
      setReflection(freshLog.reflectionText);
      setCustomVowStatus(freshLog.customVowStatus || {});
    } else {
      setEarlyWake(false);
      setExercise(false);
      setCleanse(false);
      setDeepWork(false);
      setReflection("");
      
      const defaultCustoms: { [k: string]: boolean } = {};
      customVows.forEach((v) => {
        defaultCustoms[v] = false;
      });
      setCustomVowStatus(defaultCustoms);
    }
    setIsSavedLocally(false);
    setErrorMessage(null);
  }, [selectedDayIndex, logs, customVows]);

  // Handle custom vow dynamic check
  const handleToggleCustomVow = (vowName: string) => {
    setCustomVowStatus((prev) => ({
      ...prev,
      [vowName]: !prev[vowName],
    }));
  };

  // Add custom ritual vow button in input
  const handleAddCustomVow = () => {
    const text = newCustomVow.trim();
    if (text && !customVows.includes(text)) {
      const updatedVows = [...customVows, text];
      onUpdateCustomVows(updatedVows);
      setCustomVowStatus((prev) => ({
        ...prev,
        [text]: false,
      }));
      setNewCustomVow("");
    }
  };

  // Delete custom ritual vow
  const handleDeleteCustomVow = (vowName: string) => {
    const updatedVows = customVows.filter((v) => v !== vowName);
    onUpdateCustomVows(updatedVows);
    setCustomVowStatus((prev) => {
      const copy = { ...prev };
      delete copy[vowName];
      return copy;
    });
  };

  // Integrity/Discipline score calculation
  const calculateScore = (): number => {
    const coreVows = [earlyWake, exercise, cleanse, deepWork];
    const totalCoreTasks = coreVows.length;
    const completedCoreCount = coreVows.filter(Boolean).length;

    const customVowValues = Object.values(customVowStatus);
    const totalCustomTasks = customVowValues.length;
    const completedCustomCount = customVowValues.filter(Boolean).length;

    const totalTasks = totalCoreTasks + totalCustomTasks;
    const completedTasks = completedCoreCount + completedCustomCount;

    if (totalTasks === 0) return 0;
    return Math.round((completedTasks / totalTasks) * 100);
  };

  const currentCalculatedScore = calculateScore();

  // Save log locally to parent tracker state
  const handleSaveDraft = () => {
    const score = calculateScore();
    const saveObj: DailyLog = {
      dayIndex: selectedDayIndex,
      dateString: logForDay.dateString,
      earlyWake,
      exercise,
      noDeviance: cleanse,
      deepWork,
      customVowStatus,
      reflectionText: reflection,
      disciplineScore: score,
      aiCoachRating: logForDay.aiCoachRating, // preserve past rating
      aiCoachFeedback: logForDay.aiCoachFeedback, // preserve past feedback
    };
    onSaveLog(saveObj);
    setIsSavedLocally(true);
    setTimeout(() => setIsSavedLocally(false), 2500);
  };

  // Submit to tough AI coach endpoint
  const handleSubmitToCoach = async () => {
    setLoading(true);
    setErrorMessage(null);

    const checkStatus = calculateScore();

    try {
      const response = await fetch("/api/reflection/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayIndex: selectedDayIndex,
          earlyWake,
          exercise,
          noDeviance: cleanse,
          deepWork,
          customVowStatus,
          reflectionText: reflection,
          dailyFocusSkill,
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.details || resData.error || "Failed coach analysis request");
      }

      // Save complete log with AI feedback
      const finalLog: DailyLog = {
        dayIndex: selectedDayIndex,
        dateString: logForDay.dateString,
        earlyWake,
        exercise,
        noDeviance: cleanse,
        deepWork,
        customVowStatus,
        reflectionText: reflection,
        disciplineScore: checkStatus,
        aiCoachRating: resData.rating,
        aiCoachFeedback: resData.feedback,
      };

      onSaveLog(finalLog);
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "Failed consulting with master monk tutor.");
    } finally {
      setLoading(false);
    }
  };

  // Visual state for Coach Card Rating Accent
  const getCoachColorTheme = (rating: number) => {
    if (rating >= 90) return {
      border: "border-amber-400/50",
      bg: "bg-amber-950/10",
      text: "text-amber-400",
      pill: "bg-amber-400/10 text-amber-400 border-amber-500/30",
      banner: "The Unrecognizable"
    };
    if (rating >= 70) return {
      border: "border-emerald-500/40",
      bg: "bg-emerald-950/10",
      text: "text-emerald-400",
      pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      banner: "Disciplined Rhythms"
    };
    if (rating >= 40) return {
      border: "border-slate-700",
      bg: "bg-slate-900/60",
      text: "text-slate-350",
      pill: "bg-slate-800 text-slate-300 border-slate-700",
      banner: "Treading Through Boredom"
    };
    return {
      border: "border-red-900/40",
      bg: "bg-red-950/10",
      text: "text-red-400",
      pill: "bg-red-950/30 text-red-300 border-red-950",
      banner: "Honorable Slip"
    };
  };

  const isCurrentDay = selectedDayIndex === currentDayIndex;

  return (
    <div id="journal-manager-parent" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. LEFT MAIN COLUMN: Checklist + Log Entry Area (Columns 7) */}
      <div className="lg:col-span-8 bg-[#090d16] border border-slate-800/60 p-5 rounded-2xl flex flex-col justify-between space-y-5">
        
        {/* Day selection details */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-850 pb-4">
          <div>
            <span className="text-[10px] font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-gray-400 uppercase tracking-widest mr-2">
              JOURNAL REGISTRY
            </span>
            <span className="text-xs text-slate-500 font-mono">Date constraints: {logForDay.dateString}</span>
            <h2 className="text-lg font-display font-bold text-white tracking-tight mt-1 flex items-center gap-2">
              <Eye className="w-4.5 h-4.5 text-amber-400" />
              Inspecting Day {selectedDayIndex + 1} of 180
              {isCurrentDay && <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-sans font-normal">(Today)</span>}
            </h2>
          </div>

          {/* Navigational day selectors */}
          <div className="flex items-center gap-1.5 pt-1 sm:pt-0">
            <button
              id="prev-day-navigation"
              type="button"
              disabled={selectedDayIndex === 0}
              onClick={() => onSelectDay(selectedDayIndex - 1)}
              className="text-xs bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 px-3 py-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              ← Prev Day
            </button>
            <button
              id="next-day-navigation"
              type="button"
              disabled={selectedDayIndex >= currentDayIndex}
              onClick={() => onSelectDay(selectedDayIndex + 1)}
              className="text-xs bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 px-3 py-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next Day →
            </button>
          </div>
        </div>

        {/* Dynamic Warning if editing past/future */}
        {!isCurrentDay && (
          <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center gap-2 text-xs text-gray-400 font-mono">
            <span className="p-1 h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
            Reviewing retroactive history of Day {selectedDayIndex + 1}. You can update checkmarks or reflections below.
          </div>
        )}

        {/* Checklist Division */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
              Sacred Ritual Checkmarks
            </h3>
            <span className="text-xs font-mono text-gray-400">
              Integrity Score: <span className="text-amber-400 font-bold">{currentCalculatedScore}%</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Standard Vow 1: Early Wake */}
            <label
              id="vow-early-wake"
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition ${
                earlyWake
                  ? "bg-slate-900/80 border-amber-500/40 text-white"
                  : "bg-slate-950/30 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
            >
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  checked={earlyWake}
                  onChange={(e) => setEarlyWake(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                  earlyWake ? "bg-amber-400 border-amber-300 text-slate-950" : "border-slate-700"
                }`}>
                  {earlyWake && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold">Quiet Early Wake-Up</p>
                <p className="text-[10px] opacity-70">Waking up before 6:00 AM. Stop late scrolling.</p>
              </div>
            </label>

            {/* Standard Vow 2: Intense Exercise */}
            <label
              id="vow-exercise"
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition ${
                exercise
                  ? "bg-slate-900/80 border-amber-500/40 text-white"
                  : "bg-slate-950/30 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
            >
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  checked={exercise}
                  onChange={(e) => setExercise(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                  exercise ? "bg-amber-400 border-amber-300 text-slate-950" : "border-slate-700"
                }`}>
                  {exercise && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold">Intense Physical Exercise</p>
                <p className="text-[10px] opacity-70">Weights, run, fight form, or meditation discipline. Sweat.</p>
              </div>
            </label>

            {/* Standard Vow 3: Cleanse Dopamines */}
            <label
              id="vow-cleanse"
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition ${
                cleanse
                  ? "bg-slate-900/80 border-amber-500/40 text-white"
                  : "bg-slate-950/30 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
            >
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  checked={cleanse}
                  onChange={(e) => setCleanse(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                  cleanse ? "bg-amber-400 border-amber-300 text-slate-950" : "border-slate-700"
                }`}>
                  {cleanse && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold">Strict Dopamine Cleanse</p>
                <p className="text-[10px] opacity-70">Banned social tracking, zero parties, avoid cheap comfort.</p>
              </div>
            </label>

            {/* Standard Vow 4: Deep Focused Work */}
            <label
              id="vow-deep-work"
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition ${
                deepWork
                  ? "bg-slate-900/80 border-amber-500/40 text-white"
                  : "bg-slate-950/30 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
            >
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  checked={deepWork}
                  onChange={(e) => setDeepWork(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                  deepWork ? "bg-amber-400 border-amber-300 text-slate-950" : "border-slate-700"
                }`}>
                  {deepWork && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold">Deep Focused Skill Work</p>
                <p className="text-[10px] opacity-70">Over 1 hour focused coding on: <span className="text-amber-400 font-mono font-bold">{dailyFocusSkill}</span>.</p>
              </div>
            </label>
          </div>
        </div>

        {/* Divider & Custom vows section */}
        <div className="space-y-3 pt-1 border-t border-slate-900">
          <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
            Personal Custom Ritual Vows
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customVows.map((vow) => {
              const active = !!customVowStatus[vow];
              return (
                <div
                  id={`custom-vow-container-${vow.replace(/\s+/g, '-').toLowerCase()}`}
                  key={vow}
                  className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-850 rounded-xl"
                >
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1 select-none">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => handleToggleCustomVow(vow)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                      active ? "bg-amber-400 border-amber-300 text-slate-950" : "border-slate-700"
                    }`}>
                      {active && <Check className="w-3 h-3 stroke-[2.5px]" />}
                    </div>
                    <span className="text-xs text-gray-200 truncate">{vow}</span>
                  </label>
                  <button
                    id={`delete-custom-vow-${vow.replace(/\s+/g, '-').toLowerCase()}`}
                    type="button"
                    onClick={() => handleDeleteCustomVow(vow)}
                    className="text-gray-500 hover:text-red-400 font-mono text-[9px] hover:bg-red-500/10 p-1.5 rounded transition cursor-pointer"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Add custom vows input form */}
          {customVows.length < 4 && (
            <div className="flex gap-2 max-w-sm pt-1">
              <input
                id="custom-vow-creator-input"
                type="text"
                placeholder="Declare personal vow (e.g., Read 10 pages)"
                value={newCustomVow}
                onChange={(e) => setNewCustomVow(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCustomVow()}
                className="flex-1 bg-slate-950/60 border border-slate-850 rounded-lg text-xs px-3 py-1.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
              />
              <button
                id="add-custom-vow-btn"
                type="button"
                onClick={handleAddCustomVow}
                className="bg-slate-900 border border-slate-800 text-[10px] text-gray-300 px-3 py-1.5 rounded-lg font-mono hover:text-amber-400 hover:border-slate-750 transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Commit Vow
              </button>
            </div>
          )}
        </div>

        {/* Evening Stoic Journal entry */}
        <div id="reflection-log-box" className="space-y-2 pt-1">
          <div className="flex justify-between items-center text-xs font-mono">
            <label className="font-bold text-slate-300 uppercase tracking-widest">
              Unfiltered Reflection log
            </label>
            <span className="text-[10px] text-gray-500">Character logs: {reflection.length}</span>
          </div>
          <textarea
            id="reflection-textbox"
            rows={3}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="No posts, no stories, no validations. Speak to yourself here. How did the boredom taste today? What did you build when nobody was noticing?"
            className="w-full bg-[#070b13] border border-slate-850 rounded-xl text-xs px-4 py-3 text-slate-200 placeholder-slate-650 shadow-inner focus:outline-none resize-none focus:border-amber-500/50"
          />
        </div>

        {/* Footer controls: Save Draft locally & Consulting master coach */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2">
          <p className="text-[11px] text-gray-400 italic font-mono flex items-center gap-1.5 leading-snug">
            <CircleHelp className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            Check items, write, then consult the master monk below.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              id="save-draft-log-btn"
              type="button"
              onClick={handleSaveDraft}
              className={`text-xs border text-slate-300 px-4 py-2 rounded-xl font-mono hover:text-white transition duration-200 cursor-pointer ${
                isSavedLocally
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                  : "bg-slate-900 border-slate-800 hover:bg-slate-850"
              }`}
            >
              {isSavedLocally ? "✓ Draft Log Locked" : "💾 Lock Local Entry"}
            </button>

            <button
              id="consult-coach-btn"
              type="button"
              disabled={loading || !reflection.trim()}
              onClick={handleSubmitToCoach}
              className="bg-amber-400 text-slate-950 font-display text-xs font-bold px-5 py-2 rounded-xl hover:bg-amber-300 shadow-[0_4px_10px_rgba(245,158,11,0.15)] hover:shadow-[0_4px_15px_rgba(245,158,11,0.3)] transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  Consulting Master...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Consult Tough Stoic Coach
                </>
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-950/40 border border-red-800 rounded-xl text-xs text-red-300">
            <p className="font-semibold text-red-200">Coach Connection Blocked:</p>
            <p className="opacity-95">{errorMessage}</p>
          </div>
        )}
      </div>

      {/* 2. RIGHT SIDEBAR COLUMN: AI COACH CRITIQUE VERDICT (Columns 4) */}
      <div id="coach-verdict-column" className="lg:col-span-4 h-full">
        <AnimatePresence mode="wait">
          {loading ? (
            /* Rotating Stoic Loading State */
            <motion.div
              key="verdict-loading"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-[#090d16] border border-slate-800/80 p-5 rounded-2xl flex flex-col items-center justify-center text-center py-14 space-y-4"
            >
              <div className="relative">
                <div className="w-12 h-12 border-3 border-amber-400/10 border-t-amber-400 rounded-full animate-spin"></div>
                <Award className="w-4.5 h-4.5 text-amber-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                  Inspecting Soul...
                </p>
                <p className="text-[10px] text-gray-400 max-w-xs leading-relaxed">
                  The Master Stoic is evaluating today's silence, rituals, and honesty. Please remain in focus.
                </p>
              </div>
            </motion.div>
          ) : logForDay.aiCoachFeedback ? (
            /* Custom Styled Coach Card depending on rating results */
            (() => {
              const theme = getCoachColorTheme(logForDay.aiCoachRating ?? 0);
              return (
                <motion.div
                  key="verdict-feedback"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`border p-5 rounded-2xl flex flex-col space-y-5 transition-all duration-300 ${theme.border} ${theme.bg}`}
                >
                  <div className="flex justify-between items-start border-b border-slate-850/60 pb-4">
                    <div className="space-y-1">
                      <span className={`text-[8px] font-mono border uppercase tracking-wider px-2 py-0.5 rounded font-bold ${theme.pill}`}>
                        {theme.banner}
                      </span>
                      <h4 className="text-sm font-display font-bold text-white tracking-tight">
                        Discipline Critique
                      </h4>
                    </div>
                    {/* Glowing circular scoring representation */}
                    <div className="text-center">
                      <div className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center text-slate-100 ${theme.border}`}>
                        <span className={`text-sm font-display font-extrabold ${theme.text}`}>
                          {logForDay.aiCoachRating}
                        </span>
                        <span className="text-[8px] opacity-60 font-mono -mt-0.5">SCORE</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest block">
                      STOIC RESPONSE
                    </span>
                    <p className="text-xs text-gray-200 leading-relaxed font-mono italic">
                      "{logForDay.aiCoachFeedback}"
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-850/60 flex flex-col space-y-2">
                    <div className="flex justify-between text-[11px] font-mono text-gray-400">
                      <span>Integrity State:</span>
                      <span className={`font-bold ${theme.text}`}>{logForDay.aiCoachRating && logForDay.aiCoachRating >= 80 ? "Sovereign" : "Needs Fire"}</span>
                    </div>
                    <p className="text-[9px] text-gray-500 italic">
                      "One drop of sweat is worth more than a thousand retweets."
                    </p>
                  </div>
                </motion.div>
              );
            })()
          ) : (
            /* Prompt to log a reflection if empty */
            <motion.div
              key="verdict-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[#090d16] border border-dashed border-slate-800/80 p-5 rounded-2xl flex flex-col items-center text-center py-10 space-y-4 text-gray-400"
            >
              <div className="p-3 bg-slate-900 rounded-full text-slate-500">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 px-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                  Awaiting Counsel
                </h4>
                <p className="text-xs text-slate-400 leading-snug">
                  Finish today's vows, write standard reflections of your efforts, and click <strong className="text-amber-400 font-normal">Consult Tough Stoic Coach</strong>.
                </p>
                <p className="text-[10px] text-gray-500 italic leading-snug pt-1">
                  The AI Coach evaluates your integrity code. Be completely authentic.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
