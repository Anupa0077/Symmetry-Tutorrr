import { useState, useCallback, useRef } from "react";
import { Module, Question } from "../data/questions";
import { LearnerState } from "../data/learnerModel";
import { QuestionCard } from "../components/QuestionCard";
import { RemedialContent } from "../components/RemedialContent";
import { ModuleComplete } from "../components/ModuleComplete";
import { ProgressBar } from "../components/ProgressBar";
import { ArrowLeft } from "lucide-react";
import type { LoggedInStudent } from "./Login";

interface ModuleSessionProps {
  module: Module;
  learner: LearnerState;
  student: LoggedInStudent;
  onComplete: (score: number, total: number) => void;
  onExit: () => void;
  onUpdateLearner: (updated: LearnerState) => void;
}

type Phase =
  | { kind: "main"; question: Question }
  | { kind: "retry"; question: Question; retryIndex: 0 | 1 }
  | { kind: "remedial_content"; question: Question }
  | { kind: "complete" };

async function recordAttempt(
  studentId: number,
  questionId: number,
  moduleId: string,
  hintsUsed: number,
  wrongTrials: number,
  explanationUsed: boolean
) {
  try {
    await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, questionId, moduleId, hintsUsed, wrongTrials, explanationUsed }),
    });
  } catch {
    // Fire-and-forget — don't block UX on network errors
  }
}

export function ModuleSession({
  module,
  student,
  onComplete,
  onExit,
}: ModuleSessionProps) {
  const questions = module.questions;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: "main", question: questions[0] });

  // Per-question tracking
  const hintsUsedRef = useRef(0);
  const wrongTrialsRef = useRef(0);
  const explanationUsedRef = useRef(false);

  function resetTracking() {
    hintsUsedRef.current = 0;
    wrongTrialsRef.current = 0;
    explanationUsedRef.current = false;
  }

  const advanceToNext = useCallback(
    (currentScore: number, currentIndex: number, q: Question) => {
      recordAttempt(
        student.id,
        q.id,
        module.id,
        hintsUsedRef.current,
        wrongTrialsRef.current,
        explanationUsedRef.current
      );
      const nextIndex = currentIndex + 1;
      if (nextIndex >= questions.length) {
        setPhase({ kind: "complete" });
        onComplete(currentScore, questions.length);
      } else {
        resetTracking();
        setQuestionIndex(nextIndex);
        setPhase({ kind: "main", question: questions[nextIndex] });
      }
    },
    [questions, onComplete, module.id, student.id]
  );

  function handleMainAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "main") return;
    if (!isCorrect) wrongTrialsRef.current += 1;
    if (isCorrect) {
      const newScore = score + 1;
      setScore(newScore);
      advanceToNext(newScore, questionIndex, phase.question);
    } else {
      setPhase({ kind: "retry", question: phase.question, retryIndex: 0 });
    }
  }

  function handleRetryAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry") return;
    if (!isCorrect) wrongTrialsRef.current += 1;
    if (isCorrect) {
      advanceToNext(score, questionIndex, phase.question);
    } else {
      if (phase.retryIndex === 0) {
        setPhase({ kind: "retry", question: phase.question, retryIndex: 1 });
      } else {
        explanationUsedRef.current = true;
        setPhase({ kind: "remedial_content", question: phase.question });
      }
    }
  }

  function handleRemedialContinue() {
    if (phase.kind !== "remedial_content") return;
    advanceToNext(score, questionIndex, phase.question);
  }

  function handleRetry() {
    resetTracking();
    setQuestionIndex(0);
    setScore(0);
    setPhase({ kind: "main", question: questions[0] });
  }

  function handleHintUsed() {
    hintsUsedRef.current += 1;
  }

  const totalSteps = questions.length;
  const progressCount = phase.kind === "complete" ? totalSteps : questionIndex;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-xl mx-auto flex items-center gap-4">
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Exit
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5 truncate">
              {module.unit}
            </p>
            <p className="text-sm font-bold text-slate-800 truncate">{module.title}</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 flex-shrink-0">
            {phase.kind === "complete" ? totalSteps : questionIndex + 1}/{totalSteps}
          </span>
        </div>
        <div className="max-w-xl mx-auto mt-3">
          <ProgressBar current={progressCount} total={totalSteps} />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6">

        {phase.kind === "main" && (
          <QuestionCard
            key={`main-${phase.question.id}`}
            question={phase.question}
            stepLabel="Question"
            stepDescription={null}
            attemptBadge={null}
            onAnswer={handleMainAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {phase.kind === "retry" && (
          <QuestionCard
            key={`retry-${phase.question.id}-${phase.retryIndex}`}
            question={phase.question}
            retryQuestion={phase.question.remedialQuestions[phase.retryIndex]}
            stepLabel={phase.retryIndex === 0 ? "Try Again" : "One More Try"}
            stepDescription={
              phase.retryIndex === 0
                ? "Here is a similar question. Try it!"
                : "Last chance — give it your best shot!"
            }
            attemptBadge={phase.retryIndex === 0 ? "Retry 1" : "Retry 2"}
            onAnswer={handleRetryAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {phase.kind === "remedial_content" && (
          <RemedialContent
            question={phase.question}
            onContinue={handleRemedialContinue}
          />
        )}

        {phase.kind === "complete" && (
          <ModuleComplete
            moduleTitle={module.title}
            score={score}
            total={totalSteps}
            onContinue={onExit}
            onRetry={handleRetry}
          />
        )}
      </main>
    </div>
  );
}
