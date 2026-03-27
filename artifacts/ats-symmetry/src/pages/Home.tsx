import { ModuleCard } from "../components/ModuleCard";
import { modules } from "../data/questions";
import { LearnerState, ModuleProgress } from "../data/learnerModel";
import { GraduationCap, Shapes, LogOut } from "lucide-react";
import type { LoggedInStudent } from "./Login";

interface HomeProps {
  learner: LearnerState;
  student: LoggedInStudent;
  onStartModule: (moduleId: string) => void;
  onLogout: () => void;
}

export function Home({ learner, student, onStartModule, onLogout }: HomeProps) {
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

  const completedModules = Object.values(learner.modules).filter(m => m.completed);
  const overallMastery = completedModules.length > 0
    ? Math.round(
        completedModules.reduce((sum, m) => sum + m.score / m.totalQuestions, 0) / completedModules.length * 100
      )
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
              <Shapes size={22} className="text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight">Symmetry Tutor</h1>
              <p className="text-xs text-slate-500">Grade 7 · NCERT Chapter 14 · Adaptive Learning</p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-medium"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Student progress card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg flex-shrink-0">
              {student.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800">{student.username}</p>
              <p className="text-xs text-slate-400">ID #{student.id}</p>
              <p className="text-sm text-slate-500">
                {completedCount}/{totalModules} modules completed
                {completedCount > 0 && ` · ${overallMastery}% avg mastery`}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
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

        {/* Module list */}
        <div className="mb-4">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Modules</h2>
          <p className="text-xs text-slate-400 mt-0.5">Complete modules in order to unlock the next.</p>
        </div>

        <div className="space-y-4 mb-6">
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

        {/* How it works */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl px-5 py-4">
          <div className="flex items-start gap-3">
            <GraduationCap size={20} className="text-indigo-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-indigo-800 mb-2">How the adaptive system works</p>
              <ol className="text-xs text-indigo-700 space-y-1.5 leading-relaxed list-none">
                <li>
                  <span className="inline-block w-5 h-5 rounded-full bg-indigo-200 text-indigo-800 text-center leading-5 font-bold mr-1.5 text-[10px]">1</span>
                  You get a question. Answer it correctly → move forward and earn a point.
                </li>
                <li>
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-center leading-5 font-bold mr-1.5 text-[10px]">2</span>
                  Wrong? A <strong>similar question</strong> on the same concept is shown (Retry 1).
                </li>
                <li>
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-300 text-amber-900 text-center leading-5 font-bold mr-1.5 text-[10px]">3</span>
                  Still wrong? Another <strong>similar question</strong> is shown (Retry 2).
                </li>
                <li>
                  <span className="inline-block w-5 h-5 rounded-full bg-blue-200 text-blue-800 text-center leading-5 font-bold mr-1.5 text-[10px]">4</span>
                  Wrong all 3 times? A <strong>short lesson</strong> explains the concept, then you move on.
                </li>
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
