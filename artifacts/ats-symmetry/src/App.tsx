import { useState } from "react";
import { modules } from "./data/questions";
import {
  LearnerState,
  createInitialLearnerState,
  getOrInitModuleProgress
} from "./data/learnerModel";
import { Home } from "./pages/Home";
import { ModuleSession } from "./pages/ModuleSession";
import { Login, type LoggedInStudent } from "./pages/Login";

type AppView =
  | { kind: "home" }
  | { kind: "module"; moduleId: string };

const STUDENT_KEY = "ats_student";
const LEARNER_KEY_PREFIX = "ats_learner_";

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

function getStoredLearner(studentId: number): LearnerState {
  try {
    const raw = localStorage.getItem(`${LEARNER_KEY_PREFIX}${studentId}`);
    if (raw) return JSON.parse(raw) as LearnerState;
  } catch {}
  return createInitialLearnerState("Student");
}

function saveLearner(studentId: number, learner: LearnerState) {
  try {
    localStorage.setItem(`${LEARNER_KEY_PREFIX}${studentId}`, JSON.stringify(learner));
  } catch {}
}

export default function App() {
  const [student, setStudent] = useState<LoggedInStudent | null>(getStoredStudent);
  const [learner, setLearner] = useState<LearnerState>(() =>
    student ? getStoredLearner(student.id) : createInitialLearnerState("Student")
  );
  const [view, setView] = useState<AppView>({ kind: "home" });

  function handleLogin(s: LoggedInStudent) {
    saveStudent(s);
    setStudent(s);
    const storedLearner = getStoredLearner(s.id);
    // Sync student name from username
    storedLearner.studentName = s.username;
    saveLearner(s.id, storedLearner);
    setLearner(storedLearner);
    setView({ kind: "home" });
  }

  function handleLogout() {
    try { localStorage.removeItem(STUDENT_KEY); } catch {}
    setStudent(null);
    setView({ kind: "home" });
  }

  function handleStartModule(moduleId: string) {
    if (!student) return;
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) return;
    const updated = { ...learner };
    const progress = getOrInitModuleProgress(updated, moduleId, mod.questions.length);
    progress.started = true;
    updated.modules = { ...updated.modules, [moduleId]: progress };
    setLearner(updated);
    saveLearner(student.id, updated);
    setView({ kind: "module", moduleId });
  }

  function handleModuleComplete(moduleId: string, score: number, total: number) {
    if (!student) return;
    const updated = { ...learner };
    const progress = getOrInitModuleProgress(updated, moduleId, total);
    progress.completed = true;
    progress.score = score;
    updated.modules = { ...updated.modules, [moduleId]: progress };
    setLearner(updated);
    saveLearner(student.id, updated);
  }

  function handleUpdateLearner(updated: LearnerState) {
    if (!student) return;
    setLearner(updated);
    saveLearner(student.id, updated);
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
      onComplete={(score, total) => {
        handleModuleComplete(view.moduleId, score, total);
      }}
      onExit={() => setView({ kind: "home" })}
      onUpdateLearner={handleUpdateLearner}
    />
  );
}
