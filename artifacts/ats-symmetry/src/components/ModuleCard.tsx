import { Module } from "../data/questions";
import { ModuleProgress } from "../data/learnerModel";
import { CheckCircle, Lock, PlayCircle } from "lucide-react";

interface ModuleCardProps {
  module: Module;
  progress?: ModuleProgress;
  isUnlocked: boolean;
  onClick: () => void;
}

export function ModuleCard({ module, progress, isUnlocked, onClick }: ModuleCardProps) {
  const isCompleted = progress?.completed ?? false;
  const isStarted = progress?.started ?? false;
  const questionIndex = progress?.questionIndex ?? 0;
  const totalQuestions = progress?.totalQuestions ?? module.questions.length;
  const mastery = progress
    ? Math.round((progress.score / (progress.totalQuestions || module.questions.length)) * 100)
    : 0;
  const resumeProgress = totalQuestions > 0
    ? Math.round((questionIndex / totalQuestions) * 100)
    : 0;

  const moduleColors: Record<string, { from: string; to: string; badge: string }> = {
    module1: { from: "from-indigo-500", to: "to-violet-500", badge: "bg-indigo-100 text-indigo-700" },
    module2: { from: "from-sky-500", to: "to-cyan-600", badge: "bg-sky-100 text-sky-700" },
    module3: { from: "from-emerald-500", to: "to-teal-500", badge: "bg-emerald-100 text-emerald-700" },
    module4: { from: "from-amber-500", to: "to-orange-500", badge: "bg-amber-100 text-amber-700" },
  };
  const colors = moduleColors[module.id] ?? moduleColors.module1;

  return (
    <button
      onClick={isUnlocked ? onClick : undefined}
      disabled={!isUnlocked}
      className={`w-full text-left rounded-2xl border-2 overflow-hidden shadow-sm transition-all duration-200 
        ${isUnlocked ? "cursor-pointer hover:shadow-md hover:-translate-y-0.5 border-slate-200" : "cursor-not-allowed border-slate-200 opacity-60"}
        bg-white`}
    >
      <div className={`h-2 bg-gradient-to-r ${colors.from} ${colors.to}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${colors.badge}`}>
              {module.unit}
            </span>
            <h3 className="mt-2 text-base font-bold text-slate-800">{module.title}</h3>
          </div>
          <div className="flex-shrink-0 mt-1">
            {!isUnlocked ? (
              <Lock size={20} className="text-slate-400" />
            ) : isCompleted ? (
              <CheckCircle size={22} className="text-green-500" />
            ) : isStarted ? (
              <PlayCircle size={22} className="text-indigo-500" />
            ) : (
              <PlayCircle size={22} className="text-slate-400" />
            )}
          </div>
        </div>

        <p className="text-sm text-slate-500 mb-4 leading-relaxed">{module.description}</p>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">{module.questions.length} questions</span>
          {isCompleted ? (
            <span className="font-semibold text-green-600">{mastery}% mastery</span>
          ) : isStarted ? (
            <span className="font-semibold text-indigo-600">
              Resume — Q{questionIndex + 1} of {totalQuestions}
            </span>
          ) : isUnlocked ? (
            <span className="text-slate-400">Not started</span>
          ) : (
            <span className="text-slate-400">Locked</span>
          )}
        </div>

        {(isStarted || isCompleted) && (
          <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${colors.from} ${colors.to} transition-all duration-500`}
              style={{ width: `${isCompleted ? mastery : resumeProgress}%` }}
            />
          </div>
        )}
      </div>
    </button>
  );
}
