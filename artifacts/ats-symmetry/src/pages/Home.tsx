import { ModuleCard } from "../components/ModuleCard";
import { modules } from "../data/questions";
import { LearnerState, ModuleProgress } from "../data/learnerModel";
import { GraduationCap, Shapes } from "lucide-react";

interface HomeProps {
  learner: LearnerState;
  onStartModule: (moduleId: string) => void;
}

export function Home({ learner, onStartModule }: HomeProps) {
  const completedCount = Object.values(learner.modules).filter(m => m.completed).length;
  const totalModules = modules.length;

  function isModuleUnlocked(index: number): boolean {
    if (index === 0) return true;
    const prevModule = modules[index - 1];
    return learner.modules[prevModule.id]?.completed ?? false;
  }

  function getProgress(moduleId: string): ModuleProgress | undefined {
    return learner.modules[moduleId];
  }

  const overallMastery = completedCount > 0
    ? Math.round(
        Object.values(learner.modules)
          .filter(m => m.completed)
          .reduce((sum, m) => sum + m.score / m.totalQuestions, 0) / completedCount * 100
      )
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
              <Shapes size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight">Symmetry Tutor</h1>
              <p className="text-xs text-slate-500">Grade 7 · NCERT Chapter 14</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
              {learner.studentName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">{learner.studentName}</p>
              <p className="text-sm text-slate-500">
                {completedCount}/{totalModules} modules completed
                {completedCount > 0 && ` · ${overallMastery}% avg mastery`}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-indigo-600">{completedCount}</div>
              <div className="text-xs text-slate-500">done</div>
            </div>
          </div>
          <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
              style={{ width: `${(completedCount / totalModules) * 100}%` }}
            />
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Modules</h2>
          <p className="text-xs text-slate-400 mt-0.5">Complete modules in order to unlock the next one.</p>
        </div>

        <div className="space-y-4">
          {modules.map((mod, idx) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              progress={getProgress(mod.id)}
              isUnlocked={isModuleUnlocked(idx)}
              onClick={() => onStartModule(mod.id)}
            />
          ))}
        </div>

        <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-2xl px-5 py-4">
          <div className="flex items-start gap-3">
            <GraduationCap size={20} className="text-indigo-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-indigo-800 mb-1">How this works</p>
              <ul className="text-xs text-indigo-700 space-y-1 leading-relaxed">
                <li>• Answer questions in each module.</li>
                <li>• Get one wrong? You'll get a similar question to try again (up to 3 tries).</li>
                <li>• After 3 wrong attempts, you'll see a brief lesson, then practice questions.</li>
                <li>• Complete all modules to master Chapter 14 Symmetry!</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
