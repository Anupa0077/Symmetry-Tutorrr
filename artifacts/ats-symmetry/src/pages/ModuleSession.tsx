import { useState, useCallback, useRef } from "react";
import { Module, Question } from "../data/questions";
import { LearnerState } from "../data/learnerModel";
import { QuestionCard } from "../components/QuestionCard";
import { RemedialContent } from "../components/RemedialContent";
import { ModuleComplete } from "../components/ModuleComplete";
import { ProgressBar } from "../components/ProgressBar";
import { ArrowLeft } from "lucide-react";
import type { LoggedInStudent } from "./Login";
import {
  PendingCheck,
  MasteryStatus,
  addPendingCheck,
  triggerDelayedCheck,
  evaluateFinalUnderstanding,
} from "../data/pendingChecks";
import type { SessionInitialState } from "../App";

interface ModuleSessionProps {
  module: Module;
  learner: LearnerState;
  student: LoggedInStudent;
  initialState: SessionInitialState;
  onComplete: (score: number, total: number) => void;
  onExit: () => void;
  onUpdateLearner: (updated: LearnerState) => void;
  onProgressUpdate: (
    questionIndex: number,
    score: number,
    pendingChecks: PendingCheck[],
    completed: boolean
  ) => void;
}

/**
 * New adaptive flow (per the spec):
 *
 *  [Main Question]
 *    → Correct: MASTERED — advance
 *    → Wrong:   show Retry 1 (R1)
 *
 *  [R1]
 *    → Correct: add concept to pending_remedial_checks — advance
 *               (delayed R2 check will fire after 2–3 questions)
 *    → Wrong:   immediately show Retry 2 (R2)
 *
 *  [R2 Immediate — after R1 wrong]
 *    → Correct: IMPROVING — advance
 *    → Wrong:   NOT_MASTERED — show lesson — advance
 *
 *  [R2 Delayed — triggered after 2–3 main questions]
 *    → Correct: PARTIAL_UNDERSTANDING
 *    → Wrong:   PARTIAL_UNDERSTANDING_LOW_CONFIDENCE
 *    Both: remove from pending — advance
 */

type Phase =
  | { kind: "main" }
  | { kind: "retry1" }
  | { kind: "retry2_immediate" }
  | { kind: "retry2_delayed"; check: PendingCheck }
  | { kind: "remedial_content" }
  | { kind: "complete" };

async function recordAttempt(
  studentId: number,
  questionId: number,
  moduleId: string,
  hintsUsed: number,
  wrongTrials: number,
  explanationUsed: boolean,
  masteryStatus: MasteryStatus | null,
  misconceptionTag: string | null
) {
  try {
    await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        questionId,
        moduleId,
        hintsUsed,
        wrongTrials,
        explanationUsed,
        masteryStatus,
        misconceptionTag,
      }),
    });
  } catch {
    // Fire-and-forget
  }
}

export function ModuleSession({
  module,
  student,
  initialState,
  onComplete,
  onExit,
  onProgressUpdate,
}: ModuleSessionProps) {
  const questions = module.questions;

  // Restore session state from initialState (handles resume)
  const [questionIndex, setQuestionIndex] = useState(
    Math.min(initialState.questionIndex, questions.length - 1 < 0 ? 0 : Math.max(0, initialState.questionIndex))
  );
  const [score, setScore] = useState(initialState.score);
  const [phase, setPhase] = useState<Phase>({ kind: "main" });
  const [pendingChecks, setPendingChecks] = useState<PendingCheck[]>(
    initialState.pendingChecks
  );

  // Per-question attempt tracking
  const hintsUsedRef = useRef(0);
  const wrongTrialsRef = useRef(0);
  const explanationUsedRef = useRef(false);

  // After a delayed check, this holds the index of the next main question
  const nextIndexAfterDelayedRef = useRef<number | null>(null);

  function resetTracking() {
    hintsUsedRef.current = 0;
    wrongTrialsRef.current = 0;
    explanationUsedRef.current = false;
  }

  const currentQuestion = questions[questionIndex];

  /**
   * Move to the next activity (next main question or a triggered delayed check).
   * Called after any question/check is fully resolved.
   */
  const moveToNext = useCallback(
    (
      currentScore: number,
      fromIndex: number,
      updatedPending: PendingCheck[],
      isEndOfMainQuestions: boolean
    ) => {
      const nextIdx = isEndOfMainQuestions ? fromIndex : fromIndex + 1;

      // At end of module: flush all remaining pending checks before completing
      if (nextIdx >= questions.length) {
        if (updatedPending.length > 0) {
          const [first, ...rest] = updatedPending;
          setPendingChecks(rest);
          nextIndexAfterDelayedRef.current = nextIdx;
          resetTracking();
          setPhase({ kind: "retry2_delayed", check: first });
          onProgressUpdate(nextIdx, currentScore, rest, false);
          return;
        }
        setPhase({ kind: "complete" });
        onComplete(currentScore, questions.length);
        onProgressUpdate(questions.length, currentScore, [], true);
        return;
      }

      // Mid-module: decrement triggerAfter on all pending; trigger if any ready
      const { triggered, remaining } = triggerDelayedCheck(updatedPending);

      if (triggered) {
        setPendingChecks(remaining);
        nextIndexAfterDelayedRef.current = nextIdx;
        resetTracking();
        setPhase({ kind: "retry2_delayed", check: triggered });
        onProgressUpdate(nextIdx, currentScore, remaining, false);
        return;
      }

      setPendingChecks(remaining);
      resetTracking();
      setQuestionIndex(nextIdx);
      setPhase({ kind: "main" });
      onProgressUpdate(nextIdx, currentScore, remaining, false);
    },
    [questions.length, onComplete, onProgressUpdate]
  );

  // ─── Main question handlers ──────────────────────────────────────────────

  function handleMainAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "main") return;
    if (isCorrect) {
      const newScore = score + 1;
      setScore(newScore);
      recordAttempt(
        student.id, currentQuestion.id, module.id,
        hintsUsedRef.current, wrongTrialsRef.current,
        false, "MASTERED", null
      );
      moveToNext(newScore, questionIndex, pendingChecks, false);
    } else {
      wrongTrialsRef.current += 1;
      setPhase({ kind: "retry1" });
    }
  }

  // ─── Retry 1 (R1) handlers ───────────────────────────────────────────────

  function handleRetry1Answer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry1") return;
    if (isCorrect) {
      // Correct on R1 → add to pending for delayed R2 check
      const updated = addPendingCheck(pendingChecks, student.id, currentQuestion);
      recordAttempt(
        student.id, currentQuestion.id, module.id,
        hintsUsedRef.current, wrongTrialsRef.current,
        false, null, null  // status stays null until delayed check resolves
      );
      moveToNext(score, questionIndex, updated, false);
    } else {
      wrongTrialsRef.current += 1;
      setPhase({ kind: "retry2_immediate" });
    }
  }

  // ─── Retry 2 Immediate (R2 after R1 wrong) ──────────────────────────────

  function handleRetry2ImmediateAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry2_immediate") return;
    wrongTrialsRef.current += 1;
    if (isCorrect) {
      recordAttempt(
        student.id, currentQuestion.id, module.id,
        hintsUsedRef.current, wrongTrialsRef.current - 1,
        false, "IMPROVING", null
      );
      moveToNext(score, questionIndex, pendingChecks, false);
    } else {
      // All attempts wrong → NOT_MASTERED → show lesson
      explanationUsedRef.current = true;
      setPhase({ kind: "remedial_content" });
    }
  }

  function handleRemedialContinue() {
    recordAttempt(
      student.id, currentQuestion.id, module.id,
      hintsUsedRef.current, wrongTrialsRef.current,
      true, "NOT_MASTERED", currentQuestion.misconceptionTag
    );
    moveToNext(score, questionIndex, pendingChecks, false);
  }

  // ─── Retry 2 Delayed (triggered 2–3 questions later) ────────────────────

  function handleRetry2DelayedAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry2_delayed") return;
    const { status } = evaluateFinalUnderstanding(
      [],
      phase.check.id,
      isCorrect
    );
    recordAttempt(
      student.id, phase.check.question.id, module.id,
      0, 0, false, status, null
    );

    const nextIdx = nextIndexAfterDelayedRef.current!;
    nextIndexAfterDelayedRef.current = null;

    const isEndOfMain = nextIdx >= questions.length;
    moveToNext(score, nextIdx, pendingChecks, isEndOfMain);
  }

  // ─── Module retry ────────────────────────────────────────────────────────

  function handleRetry() {
    resetTracking();
    setPendingChecks([]);
    nextIndexAfterDelayedRef.current = null;
    setQuestionIndex(0);
    setScore(0);
    setPhase({ kind: "main" });
    onProgressUpdate(0, 0, [], false);
  }

  function handleHintUsed() {
    hintsUsedRef.current += 1;
  }

  const totalSteps = questions.length;
  const progressCount = phase.kind === "complete"
    ? totalSteps
    : phase.kind === "retry2_delayed"
    ? (nextIndexAfterDelayedRef.current ?? questionIndex)
    : questionIndex;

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
          <div className="flex items-center gap-2 flex-shrink-0">
            {pendingChecks.length > 0 && (
              <span
                title="Concepts awaiting delayed review"
                className="text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-1 rounded-full border border-violet-200"
              >
                {pendingChecks.length} pending
              </span>
            )}
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
              {phase.kind === "complete" ? totalSteps : Math.min(progressCount + 1, totalSteps)}/{totalSteps}
            </span>
          </div>
        </div>
        <div className="max-w-xl mx-auto mt-3">
          <ProgressBar current={progressCount} total={totalSteps} />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6">

        {/* ── Main question ─────────────────────────────────────────────── */}
        {phase.kind === "main" && currentQuestion && (
          <QuestionCard
            key={`main-${currentQuestion.id}`}
            question={currentQuestion}
            mode="main"
            stepLabel="Question"
            stepDescription={null}
            onAnswer={handleMainAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {/* ── Retry 1 ───────────────────────────────────────────────────── */}
        {phase.kind === "retry1" && currentQuestion && (
          <QuestionCard
            key={`retry1-${currentQuestion.id}`}
            question={currentQuestion}
            retryQuestion={currentQuestion.remedialQuestions[0]}
            mode="retry1"
            stepLabel="Try Again"
            stepDescription="Here is a similar question on the same concept."
            onAnswer={handleRetry1Answer}
            onHintUsed={handleHintUsed}
          />
        )}

        {/* ── Retry 2 Immediate ─────────────────────────────────────────── */}
        {phase.kind === "retry2_immediate" && currentQuestion && (
          <QuestionCard
            key={`retry2-${currentQuestion.id}`}
            question={currentQuestion}
            retryQuestion={currentQuestion.remedialQuestions[1]}
            mode="retry2_immediate"
            stepLabel="One More Try"
            stepDescription="Last chance — give it your best shot!"
            onAnswer={handleRetry2ImmediateAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {/* ── Retry 2 Delayed ───────────────────────────────────────────── */}
        {phase.kind === "retry2_delayed" && (
          <QuestionCard
            key={`delayed-${phase.check.id}`}
            question={phase.check.question}
            retryQuestion={phase.check.remedial2Question}
            mode="retry2_delayed"
            stepLabel="Concept Check"
            stepDescription={`Checking your understanding of: ${phase.check.conceptTag.replace(/_/g, " ")}`}
            onAnswer={handleRetry2DelayedAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {/* ── Remedial lesson (NOT_MASTERED) ────────────────────────────── */}
        {phase.kind === "remedial_content" && currentQuestion && (
          <RemedialContent
            question={currentQuestion}
            onContinue={handleRemedialContinue}
          />
        )}

        {/* ── Complete ──────────────────────────────────────────────────── */}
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
