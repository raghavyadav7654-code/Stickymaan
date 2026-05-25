import { motion } from "motion/react";
import { DailyLog } from "../types";
import { Flame, Trophy, CalendarDays, BarChart2 } from "lucide-react";

interface ProgressTimelineProps {
  logs: DailyLog[];
  currentDayIndex: number;
  onSelectDay: (index: number) => void;
  startDateStr: string;
}

export default function ProgressTimeline({
  logs,
  currentDayIndex,
  onSelectDay,
  startDateStr,
}: ProgressTimelineProps) {
  const totalDays = 180;
  
  // Calculate analytics
  const completedLogs = logs.filter((l) => l.disciplineScore > 0);
  const totalCompleted = completedLogs.length;

  // Streak calculation
  let currentStreak = 0;
  const sortedLogs = [...logs].sort((a, b) => a.dayIndex - b.dayIndex);
  for (let i = currentDayIndex; i >= 0; i--) {
    const log = sortedLogs.find((l) => l.dayIndex === i);
    if (log && log.disciplineScore >= 70) {
      currentStreak++;
    } else if (i !== currentDayIndex) {
      // Allow current day to be incomplete, but break if past day is incomplete
      break;
    }
  }

  // Average grit score
  const avgGrit =
    completedLogs.length > 0
      ? Math.round(
          completedLogs.reduce((acc, curr) => acc + (curr.aiCoachRating ?? curr.disciplineScore), 0) /
            completedLogs.length
        )
      : 0;

  // Calculate day cells color helper
  const getCellStyles = (index: number) => {
    const log = logs.find((l) => l.dayIndex === index);
    const isCurrent = index === currentDayIndex;
    let bgClass = "bg-[#131b2d] border-gray-800";
    let hoverScale = "hover:scale-125";

    if (index > currentDayIndex) {
      bgClass = "bg-[#090d16] border-slate-900 opacity-60 cursor-not-allowed";
      hoverScale = "";
    } else if (log) {
      const score = log.aiCoachRating ?? log.disciplineScore;
      if (score === 0 && log.reflectionText) {
        bgClass = "bg-red-950/40 border-red-900 text-red-400";
      } else if (score >= 90) {
        bgClass = "bg-amber-400 border-amber-300 text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.3)]";
      } else if (score >= 70) {
        bgClass = "bg-amber-600/80 border-amber-500 text-white";
      } else if (score >= 40) {
        bgClass = "bg-slate-700 border-slate-600 text-slate-100";
      } else if (score > 0) {
        bgClass = "bg-red-900/40 border-red-800 text-slate-300";
      } else {
        // Log exists but is empty
        bgClass = "bg-[#1c263e] border-slate-700";
      }
    } else if (isCurrent) {
      bgClass = "bg-[#1a2542] border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.2)]";
    }

    return { bgClass, hoverScale };
  };

  // Organize 180 days into 6 months of 30 days or general cols
  const renderGrid = () => {
    return (
      <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-30 gap-1.5 p-4 bg-[#0d1323] border border-slate-800 rounded-xl overflow-x-auto">
        {Array.from({ length: totalDays }).map((_, i) => {
          const { bgClass, hoverScale } = getCellStyles(i);
          const log = logs.find((l) => l.dayIndex === i);
          const score = log ? (log.aiCoachRating ?? log.disciplineScore) : 0;
          const isCurrent = i === currentDayIndex;

          return (
            <div key={i} className="relative group flex justify-center">
              <button
                id={`day-cell-${i}`}
                type="button"
                disabled={i > currentDayIndex}
                onClick={() => onSelectDay(i)}
                className={`w-6 h-6 rounded-md border text-[8px] font-mono flex items-center justify-center font-bold transition-all duration-300 cursor-pointer ${bgClass} ${hoverScale}`}
              >
                {i + 1}
              </button>
              {/* Tooltip */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col bg-[#121a30] text-gray-200 text-xs px-3 py-2 rounded-lg shadow-xl border border-slate-700 min-w-44 z-30 pointer-events-none">
                <p className="font-semibold text-slate-300">
                  Day {i + 1} {isCurrent && <span className="text-amber-400 font-bold">(Today)</span>}
                </p>
                {i > currentDayIndex ? (
                  <p className="text-gray-500 italic">Locked. Wait for daylight.</p>
                ) : log && log.disciplineScore > 0 ? (
                  <>
                    <p className="text-amber-400 font-mono font-bold text-[10px] mt-0.5">
                      Grit Score: {score}/100
                    </p>
                    <p className="text-[10px] opacity-70 truncate">
                      {log.reflectionText ? `"${log.reflectionText}"` : "No reflection"}
                    </p>
                  </>
                ) : (
                  <p className="text-gray-400 italic">Click to record efforts</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div id="progress-timeline-container" className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Core Metric 1: Timeline Day */}
        <div id="metric-timeline" className="bg-[#0d1323] border border-slate-800/80 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="p-3 bg-slate-900 rounded-lg text-slate-300">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Current Timeline</p>
            <p className="text-lg font-display font-medium text-white">
              Day <span className="text-amber-400 font-bold">{currentDayIndex + 1}</span>
              <span className="text-xs text-gray-400 font-sans"> / 180</span>
            </p>
          </div>
        </div>

        {/* Core Metric 2: Grit Streak */}
        <div id="metric-streak" className="bg-[#0d1323] border border-slate-800/80 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Discipline Streak</p>
            <p className="text-lg font-display font-medium text-white">
              <span className="text-amber-400 font-bold">{currentStreak}</span>{" "}
              Day{currentStreak !== 1 && "s"}
            </p>
          </div>
        </div>

        {/* Core Metric 3: Average Grit Score */}
        <div id="metric-grit" className="bg-[#0d1323] border border-slate-800/80 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Average Grit Code</p>
            <p className="text-lg font-display font-medium text-white">
              <span className="text-amber-400 font-bold">{avgGrit}</span>
              <span className="text-xs text-gray-400 font-sans"> %</span>
            </p>
          </div>
        </div>

        {/* Core Metric 4: Total Completed */}
        <div id="metric-completed" className="bg-[#0d1323] border border-slate-800/80 p-4 rounded-xl flex items-center space-x-3.5">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Logged Integrity</p>
            <p className="text-lg font-display font-medium text-white">
              <span className="text-emerald-400 font-bold">{totalCompleted}</span>
              <span className="text-xs text-gray-400 font-sans"> / 180 days</span>
            </p>
          </div>
        </div>
      </div>

      {/* Grid Canvas Panel */}
      <div className="bg-[#070a13] border border-slate-800/60 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h3 className="text-sm font-display font-semibold text-gray-200 tracking-tight">
              180-Day Quiet Rebuilding Matrix
            </h3>
            <p className="text-xs text-gray-400">
              Hover daily cells to inspect progress or logs. Click unlocked cells to modify.
            </p>
          </div>

          {/* Color Code Legend */}
          <div id="grid-legend" className="flex flex-wrap items-center gap-2.5 text-[10px] font-mono text-gray-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800/60">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block shadow-[0_0_4px_rgba(251,191,36,0.3)]"></span> Ultimate (90+)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-600/80 inline-block"></span> Strong (70-89)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-700 inline-block"></span> Moderate (40-69)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-red-900/40 border border-red-800 inline-block"></span> Slip (1-39)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-[#131b2d] inline-block mb-0.5"></span> Unlogged / Future
            </span>
          </div>
        </div>

        {renderGrid()}

        <p className="text-[10px] text-gray-500 font-mono text-center">
          "Silent work creates dangerous results. Keep filling the matrix."
        </p>
      </div>
    </div>
  );
}
