import { useState } from "react";
import { modules } from "./data/questions";
import {
  LearnerState,
  createInitialLearnerState,
  getOrInitModuleProgress
} from "./data/learnerModel";
import { Home } from "./pages/Home";
import { ModuleSession } from "./pages/ModuleSession";

type AppView =
  | { kind: "home" }
  | { kind: "module"; moduleId: string };

function getStoredLearner(): LearnerState {
  try {
    const raw = localStorage.getItem("ats_learner");
    if (raw) return JSON.parse(raw) as LearnerState;
  } catch {}
  return createInitialLearnerState("Student");
}

function saveLearner(learner: LearnerState) {
  try {
    localStorage.setItem("ats_learner", JSON.stringify(learner));
  } catch {}
}

export default function App() {
  const [learner, setLearner] = useState<LearnerState>(getStoredLearner);
  const [view, setView] = useState<AppView>({ kind: "home" });

  function handleStartModule(moduleId: string) {
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) return;
    const updated = { ...learner };
    const progress = getOrInitModuleProgress(updated, moduleId, mod.questions.length);
    progress.started = true;
    updated.modules = { ...updated.modules, [moduleId]: progress };
    setLearner(updated);
    saveLearner(updated);
    setView({ kind: "module", moduleId });
  }

  function handleModuleComplete(moduleId: string, score: number, total: number) {
    const updated = { ...learner };
    const progress = getOrInitModuleProgress(updated, moduleId, total);
    progress.completed = true;
    progress.score = score;
    updated.modules = { ...updated.modules, [moduleId]: progress };
    setLearner(updated);
    saveLearner(updated);
  }

  function handleUpdateLearner(updated: LearnerState) {
    setLearner(updated);
    saveLearner(updated);
  }

  if (view.kind === "home") {
    return (
      <Home
        learner={learner}
        onStartModule={handleStartModule}
      />
    );
  }

  const mod = modules.find(m => m.id === view.moduleId);
  if (!mod) return null;

  return (
    <ModuleSession
      module={mod}
      learner={learner}
      onComplete={(score, total) => {
        handleModuleComplete(view.moduleId, score, total);
      }}
      onExit={() => setView({ kind: "home" })}
      onUpdateLearner={handleUpdateLearner}
    />
  );
}
