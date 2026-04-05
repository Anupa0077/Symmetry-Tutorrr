import { useState, useEffect } from "react";
import { modules } from "./data/questions";
import {
  LearnerState,
  createInitialLearnerState,
  getOrInitModuleProgress
} from "./data/learnerModel";
import { Home } from "./pages/Home";
import { ModuleSession } from "./pages/ModuleSession";
import { Login, type LoggedInStudent } from "./pages/Login";
import {
  fetchProgress,
  saveProgress,
  serializePendingChecks,
  deserializePendingChecks,
  type ModuleProgressRecord,
} from "./api/progressApi";
import type { PendingCheck } from "./data/pendingChecks";

type AppView =
  | { kind: "home" }
  | { kind: "module"; moduleId: string; initialState: SessionInitialState };

export interface SessionInitialState {
  questionIndex: number;
  score: number;
  pendingChecks: PendingCheck[];
}

const STUDENT_KEY = "ats_student";

function getStoredStudent(): LoggedInStudent | null {
  try {
    const raw = localStorage.getItem(STUDENT_KEY);
    if (raw) return JSON.parse(raw) as LoggedInStudent;
  } catch {}
  return null;
}

function saveStudent(student: LoggedInStudent) {
  try {
    localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
  } catch {}
}

function buildLearnerFromRecords(
  username: string,
  records: ModuleProgressRecord[]
): LearnerState {
  const learner = createInitialLearnerState(username);
  for (const rec of records) {
    const mod = modules.find(m => m.id === rec.moduleId);
    learner.modules[rec.moduleId] = {
      moduleId: rec.moduleId,
      started: rec.questionIndex > 0 || rec.completed,
      completed: rec.completed,
      score: rec.score,
      totalQuestions: rec.totalQuestions || mod?.questions.length || 0,
      questionIndex: rec.questionIndex,
      conceptStates: {},
    };
  }
  return learner;
}

/** Fetch BKT concept knowledge for a student → { conceptTag: pKnow 0-100 } */
async function fetchConceptKnowledge(studentId: number): Promise<Record<string, number>> {
  try {
    const res = await fetch(`/api/students/${studentId}/concept-knowledge`);
    if (!res.ok) return {};
    const data = await res.json() as {
      conceptKnowledge: Array<{ conceptTag: string; pKnow: number }>;
    };
    const map: Record<string, number> = {};
    for (const row of data.conceptKnowledge) {
      map[row.conceptTag] = Math.round(row.pKnow * 100);
    }
    return map;
  } catch {
    return {};
  }
}

export default function App() {
  const storedStudent = getStoredStudent();
  const [student, setStudent] = useState<LoggedInStudent | null>(storedStudent);
  const [learner, setLearner] = useState<LearnerState>(createInitialLearnerState("Student"));
  const [progressRecords, setProgressRecords] = useState<ModuleProgressRecord[]>([]);
  const [conceptKnowledge, setConceptKnowledge] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(!!storedStudent);
  const [view, setView] = useState<AppView>({ kind: "home" });

  useEffect(() => {
    if (!student) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      fetchProgress(student.id),
      fetchConceptKnowledge(student.id),
    ])
      .then(([records, ck]) => {
        setProgressRecords(records);
        setConceptKnowledge(ck);
        setLearner(buildLearnerFromRecords(student.username, records));
      })
      .catch(() => setLearner(createInitialLearnerState(student.username)))
      .finally(() => setLoading(false));
  }, [student?.id]);

  function handleLogin(s: LoggedInStudent) {
    saveStudent(s);
    setStudent(s);
    setView({ kind: "home" });
  }

  function handleLogout() {
    try { localStorage.removeItem(STUDENT_KEY); } catch {}
    setStudent(null);
    setLearner(createInitialLearnerState("Student"));
    setProgressRecords([]);
    setConceptKnowledge({});
    setView({ kind: "home" });
  }

  function handleStartModule(moduleId: string) {
    if (!student) return;
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) return;

    const rec = progressRecords.find(r => r.moduleId === moduleId);
    const questionIndex = rec && !rec.completed ? rec.questionIndex : 0;
    const score = rec && !rec.completed ? rec.score : 0;
    const pendingChecks = rec && !rec.completed && rec.pendingChecks.length > 0
      ? deserializePendingChecks(rec.pendingChecks, student.id)
      : [];

    setLearner(prev => {
      const updated = { ...prev };
      const progress = getOrInitModuleProgress(updated, moduleId, mod.questions.length);
      progress.started = true;
      updated.modules = { ...updated.modules, [moduleId]: progress };
      return updated;
    });

    setView({ kind: "module", moduleId, initialState: { questionIndex, score, pendingChecks } });
  }

  function handleProgressUpdate(
    moduleId: string,
    questionIndex: number,
    score: number,
    pendingChecks: PendingCheck[],
    completed: boolean
  ) {
    if (!student) return;
    const mod = modules.find(m => m.id === moduleId);
    const totalQuestions = mod?.questions.length ?? 0;

    setLearner(prev => {
      const updated = { ...prev };
      const p = getOrInitModuleProgress(updated, moduleId, totalQuestions);
      p.questionIndex = questionIndex;
      p.score = score;
      p.completed = completed;
      if (questionIndex > 0 || completed) p.started = true;
      updated.modules = { ...updated.modules, [moduleId]: p };
      return updated;
    });

    const serialized = serializePendingChecks(pendingChecks);
    setProgressRecords(prev => {
      const payload: ModuleProgressRecord = { moduleId, questionIndex, score, completed, totalQuestions, pendingChecks: serialized };
      const exists = prev.find(r => r.moduleId === moduleId);
      return exists ? prev.map(r => r.moduleId === moduleId ? payload : r) : [...prev, payload];
    });

    saveProgress(student.id, {
      moduleId, questionIndex, score, completed, totalQuestions, pendingChecks: serialized,
    });
  }

  function handleModuleComplete(moduleId: string, score: number, total: number) {
    handleProgressUpdate(moduleId, total, score, [], true);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading your progress…</p>
        </div>
      </div>
    );
  }

  if (!student) {
    return <Login apiBase="" onLogin={handleLogin} />;
  }

  if (view.kind === "home") {
    return (
      <Home
        learner={learner}
        student={student}
        onStartModule={handleStartModule}
        onLogout={handleLogout}
      />
    );
  }

  const mod = modules.find(m => m.id === view.moduleId);
  if (!mod) return null;

  return (
    <ModuleSession
      module={mod}
      learner={learner}
      student={student}
      initialState={view.initialState}
      initialConceptKnowledge={conceptKnowledge}
      onProgressUpdate={(qi, score, pending, completed) =>
        handleProgressUpdate(view.moduleId, qi, score, pending, completed)
      }
      onComplete={(score, total) => handleModuleComplete(view.moduleId, score, total)}
      onExit={() => setView({ kind: "home" })}
      onUpdateLearner={(updated) => setLearner(updated)}
    />
  );
}
