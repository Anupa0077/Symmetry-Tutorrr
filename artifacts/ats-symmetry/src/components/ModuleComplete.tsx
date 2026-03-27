import { Trophy, Star, RotateCcw, Home } from "lucide-react";

interface ModuleCompleteProps {
  moduleTitle: string;
  score: number;
  total: number;
  onContinue: () => void;
  onRetry: () => void;
}

export function ModuleComplete({ moduleTitle, score, total, onContinue, onRetry }: ModuleCompleteProps) {
  const mastery = Math.round((score / total) * 100);

  function getMasteryLabel() {
    if (mastery >= 80) return { label: "Excellent!", color: "text-green-600", bg: "bg-green-50 border-green-200" };
    if (mastery >= 60) return { label: "Good job!", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" };
    return { label: "Keep practising!", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" };
  }

  const { label, color, bg } = getMasteryLabel();

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-8 text-center">
        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
          <Trophy size={32} className="text-yellow-300" />
        </div>
        <h2 className="text-white text-2xl font-bold">Module Complete!</h2>
        <p className="text-violet-200 mt-1 text-sm">{moduleTitle}</p>
      </div>

      <div className="px-6 py-6 text-center">
        <div className={`rounded-xl border px-6 py-5 mb-5 ${bg}`}>
          <div className={`text-5xl font-extrabold mb-1 ${color}`}>{mastery}%</div>
          <div className={`text-lg font-semibold ${color}`}>{label}</div>
          <p className="text-slate-600 text-sm mt-2">You scored {score} out of {total} questions correctly.</p>
        </div>

        <div className="flex items-center justify-center gap-1 mb-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={24}
              className={i < Math.round(mastery / 20) ? "text-yellow-400 fill-yellow-400" : "text-slate-200 fill-slate-200"}
            />
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <RotateCcw size={16} />
            Retry
          </button>
          <button
            onClick={onContinue}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            <Home size={16} />
            Back to Modules
          </button>
        </div>
      </div>
    </div>
  );
}
