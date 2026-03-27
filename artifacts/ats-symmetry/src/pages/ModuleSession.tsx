import { useState, useCallback } from "react";
import { Module, Question } from "../data/questions";
import { LearnerState } from "../data/learnerModel";
import { QuestionCard } from "../components/QuestionCard";
import { RemedialContent } from "../components/RemedialContent";
import { ModuleComplete } from "../components/ModuleComplete";
import { ProgressBar } from "../components/ProgressBar";
import { ArrowLeft } from "lucide-react";

interface ModuleSessionProps {
  module: Module;
  learner: LearnerState;
  onComplete: (score: number, total: number) => void;
  onExit: () => void;
  onUpdateLearner: (updated: LearnerState) => void;
}

/**
 * Adaptive flow per question:
 *
 *  Step 1 — show the main question (from the question bank)
 *    → Correct: score +1, advance to next question
 *    → Wrong:   go to Step 2
 *
 *  Step 2 — show remedialQuestions[0]  (1st similar-difficulty retry)
 *    → Correct: advance to next question  (no score point — student needed help)
 *    → Wrong:   go to Step 3
 *
 *  Step 3 — show remedialQuestions[1]  (2nd similar-difficulty retry)
 *    → Correct: advance to next question
 *    → Wrong:   go to Step 4
 *
 *  Step 4 — show remedial content (explanatory lesson)
 *    → Student reads and clicks "Continue" → advance to next question
 *
 * Score only increments when the main question (Step 1) is answered correctly.
 */

type Phase =
  | { kind: "main"; question: Question }
  | { kind: "retry"; question: Question; retryIndex: 0 | 1 }
  | { kind: "remedial_content"; question: Question }
  | { kind: "complete" };

export function ModuleSession({ module, learner, onComplete, onExit }: ModuleSessionProps) {
  const questions = module.questions;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: "main", question: questions[0] });

  const advanceToNext = useCallback(
    (currentScore: number, currentIndex: number) => {
      const nextIndex = currentIndex + 1;
      if (nextIndex >= questions.length) {
        setPhase({ kind: "complete" });
        onComplete(currentScore, questions.length);
      } else {
        setQuestionIndex(nextIndex);
        setPhase({ kind: "main", question: questions[nextIndex] });
      }
    },
    [questions, onComplete]
  );

  function handleMainAnswer(answer: string, isCorrect: boolean) {
    if (phase.kind !== "main") return;
    if (isCorrect) {
      const newScore = score + 1;
      setScore(newScore);
      advanceToNext(newScore, questionIndex);
    } else {
      setPhase({ kind: "retry", question: phase.question, retryIndex: 0 });
    }
  }

  function handleRetryAnswer(answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry") return;
    if (isCorrect) {
      advanceToNext(score, questionIndex);
    } else {
      if (phase.retryIndex === 0) {
        setPhase({ kind: "retry", question: phase.question, retryIndex: 1 });
      } else {
        setPhase({ kind: "remedial_content", question: phase.question });
      }
    }
  }

  function handleRemedialContinue() {
    advanceToNext(score, questionIndex);
  }

  function handleRetry() {
    setQuestionIndex(0);
    setScore(0);
    setPhase({ kind: "main", question: questions[0] });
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

        {/* ─── Step 1: Main question ─── */}
        {phase.kind === "main" && (
          <QuestionCard
            key={`main-${phase.question.id}`}
            question={phase.question}
            stepLabel="Question"
            stepDescription={null}
            attemptBadge={null}
            onAnswer={handleMainAnswer}
          />
        )}

        {/* ─── Step 2 / 3: Retry with remedialQuestions[0] or [1] ─── */}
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
          />
        )}

        {/* ─── Step 4: Remedial content (after 3 wrong) ─── */}
        {phase.kind === "remedial_content" && (
          <RemedialContent
            question={phase.question}
            onContinue={handleRemedialContinue}
          />
        )}

        {/* ─── Module Complete ─── */}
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
