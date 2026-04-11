import { useState, useCallback, useRef, useEffect } from "react";
import { Module } from "../data/questions";
import { LearnerState } from "../data/learnerModel";
import { QuestionCard } from "../components/QuestionCard";
import { RemedialContent } from "../components/RemedialContent";
import { ModuleComplete } from "../components/ModuleComplete";
import { ProgressBar } from "../components/ProgressBar";
import { ArrowLeft, Brain, TrendingUp, TrendingDown, Minus } from "lucide-react";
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
  /** BKT concept knowledge: conceptTag → pKnow (0–100) */
  initialConceptKnowledge: Record<string, number>;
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

type Phase =
  | { kind: "main" }
  | { kind: "retry1" }
  | { kind: "retry2_immediate" }
  | { kind: "retry2_delayed"; check: PendingCheck }
  | { kind: "remedial_content" }
  | { kind: "complete" };

interface BKTFlash {
  conceptTag: string;
  before: number;
  after: number;
}

interface BKTResult {
  pKnowBefore: number;
  pKnowAfter: number;
  masteryStatus: MasteryStatus | null;
}

/** Call the API to record an attempt and run BKT update. Returns BKT result. */
async function recordAttempt(
  studentId: number,
  questionId: number,
  moduleId: string,
  conceptTag: string,
  isCorrect: boolean,
  hintsUsed: number,
  wrongTrials: number,
  explanationUsed: boolean,
  misconceptionTag: string | null
): Promise<BKTResult> {
  try {
    const res = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        questionId,
        moduleId,
        conceptTag,
        isCorrect,
        hintsUsed,
        wrongTrials,
        explanationUsed,
        misconceptionTag,
      }),
    });
    if (!res.ok) throw new Error();
    const data = await res.json() as { bkt?: { pKnowBefore: number; pKnowAfter: number; masteryStatus: string } };
    return {
      pKnowBefore: data.bkt?.pKnowBefore ?? 30,
      pKnowAfter:  data.bkt?.pKnowAfter  ?? 30,
      masteryStatus: (data.bkt?.masteryStatus as MasteryStatus) ?? null,
    };
  } catch {
    return { pKnowBefore: 30, pKnowAfter: 30, masteryStatus: null };
  }
}

export function ModuleSession({
  module,
  student,
  initialState,
  initialConceptKnowledge,
  onComplete,
  onExit,
  onProgressUpdate,
}: ModuleSessionProps) {
  const questions = module.questions;

  const [questionIndex, setQuestionIndex] = useState(
    Math.max(0, Math.min(initialState.questionIndex, questions.length - 1))
  );
  const [score, setScore] = useState(initialState.score);
  const [phase, setPhase] = useState<Phase>({ kind: "main" });
  const [pendingChecks, setPendingChecks] = useState<PendingCheck[]>(initialState.pendingChecks);

  /** BKT per-concept knowledge map: conceptTag → pKnow (0–100) */
  const [conceptKnowledge, setConceptKnowledge] = useState<Record<string, number>>(
    initialConceptKnowledge
  );
  /** Brief flash notification shown after an answer is processed */
  const [bktFlash, setBktFlash] = useState<BKTFlash | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showBktFlash(conceptTag: string, before: number, after: number) {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setBktFlash({ conceptTag, before, after });
    flashTimerRef.current = setTimeout(() => setBktFlash(null), 2800);
  }

  useEffect(() => () => { if (flashTimerRef.current) clearTimeout(flashTimerRef.current); }, []);

  // Per-question attempt tracking (reset each question)
  const hintsUsedRef   = useRef(0);
  const wrongTrialsRef = useRef(0);
  const explanationUsedRef = useRef(false);
  const nextIndexAfterDelayedRef = useRef<number | null>(null);

  // Session-level cumulative tracking (never reset during a session)
  const sessionStartRef          = useRef(Date.now());
  const totalHintsRef            = useRef(0);
  const totalRetriesRef          = useRef(0);
  const questionsAttemptedRef    = useRef(0);

  function resetTracking() {
    hintsUsedRef.current = 0;
    wrongTrialsRef.current = 0;
    explanationUsedRef.current = false;
  }

  /** Fire-and-forget: send session-end merge payload to the host server */
  function sendMergePayload(sessionStatus: "completed" | "exited_midway", finalScore: number) {
    const timeSpent = Math.round((Date.now() - sessionStartRef.current) / 1000);
    const payload = {
      student_id: `student_${student.id}`,
      session_id: `ats_sym_${student.id}_${module.id}_${sessionStartRef.current}`,
      chapter_id: module.id,
      timestamp: new Date().toISOString(),
      session_status: sessionStatus,
      correct_answers: finalScore,
      wrong_answers: Math.max(0, questionsAttemptedRef.current - finalScore),
      questions_attempted: questionsAttemptedRef.current,
      total_questions: questions.length,
      hints_used: totalHintsRef.current,
      total_hints_embedded: questions.length,
      retry_count: totalRetriesRef.current,
      time_spent_seconds: timeSpent,
      topic_completion_ratio: +(finalScore / questions.length).toFixed(3),
    };

    fetch("/api/session-complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  const currentQuestion = questions[questionIndex];

  function applyBKTResult(conceptTag: string, bkt: BKTResult) {
    setConceptKnowledge(prev => ({ ...prev, [conceptTag]: bkt.pKnowAfter }));
    showBktFlash(conceptTag, bkt.pKnowBefore, bkt.pKnowAfter);
  }

  const moveToNext = useCallback(
    (currentScore: number, fromIndex: number, updatedPending: PendingCheck[], isEndOfMainQuestions: boolean) => {
      const nextIdx = isEndOfMainQuestions ? fromIndex : fromIndex + 1;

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
        sendMergePayload("completed", currentScore);
        setPhase({ kind: "complete" });
        onComplete(currentScore, questions.length);
        onProgressUpdate(questions.length, currentScore, [], true);
        return;
      }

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

  // ─── Main question ──────────────────────────────────────────────────────

  async function handleMainAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "main") return;
    questionsAttemptedRef.current += 1;
    if (isCorrect) {
      const newScore = score + 1;
      setScore(newScore);
      const bkt = await recordAttempt(
        student.id, currentQuestion.id, module.id,
        currentQuestion.conceptTag, true,
        hintsUsedRef.current, wrongTrialsRef.current, false, null
      );
      applyBKTResult(currentQuestion.conceptTag, bkt);
      moveToNext(newScore, questionIndex, pendingChecks, false);
    } else {
      wrongTrialsRef.current += 1;
      totalRetriesRef.current += 1;
      setPhase({ kind: "retry1" });
    }
  }

  // ─── Retry 1 ────────────────────────────────────────────────────────────

  async function handleRetry1Answer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry1") return;
    if (isCorrect) {
      const updated = addPendingCheck(pendingChecks, student.id, currentQuestion);
      const bkt = await recordAttempt(
        student.id, currentQuestion.id, module.id,
        currentQuestion.conceptTag, false, // overall still wrong on main
        hintsUsedRef.current, wrongTrialsRef.current, false, null
      );
      applyBKTResult(currentQuestion.conceptTag, bkt);
      moveToNext(score, questionIndex, updated, false);
    } else {
      wrongTrialsRef.current += 1;
      totalRetriesRef.current += 1;
      setPhase({ kind: "retry2_immediate" });
    }
  }

  // ─── Retry 2 Immediate ──────────────────────────────────────────────────

  async function handleRetry2ImmediateAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry2_immediate") return;
    wrongTrialsRef.current += 1;
    if (isCorrect) {
      const bkt = await recordAttempt(
        student.id, currentQuestion.id, module.id,
        currentQuestion.conceptTag, false,
        hintsUsedRef.current, wrongTrialsRef.current - 1, false, null
      );
      applyBKTResult(currentQuestion.conceptTag, bkt);
      moveToNext(score, questionIndex, pendingChecks, false);
    } else {
      explanationUsedRef.current = true;
      setPhase({ kind: "remedial_content" });
    }
  }

  async function handleRemedialContinue() {
    const bkt = await recordAttempt(
      student.id, currentQuestion.id, module.id,
      currentQuestion.conceptTag, false,
      hintsUsedRef.current, wrongTrialsRef.current,
      true, currentQuestion.misconceptionTag
    );
    applyBKTResult(currentQuestion.conceptTag, bkt);
    moveToNext(score, questionIndex, pendingChecks, false);
  }

  // ─── Retry 2 Delayed ────────────────────────────────────────────────────

  async function handleRetry2DelayedAnswer(_answer: string, isCorrect: boolean) {
    if (phase.kind !== "retry2_delayed") return;
    const { status } = evaluateFinalUnderstanding([], phase.check.id, isCorrect);

    const bkt = await recordAttempt(
      student.id, phase.check.question.id, module.id,
      phase.check.conceptTag, isCorrect,
      0, 0, false, null
    );
    applyBKTResult(phase.check.conceptTag, bkt);

    const nextIdx = nextIndexAfterDelayedRef.current!;
    nextIndexAfterDelayedRef.current = null;
    const isEndOfMain = nextIdx >= questions.length;
    moveToNext(score, nextIdx, pendingChecks, isEndOfMain);
  }

  // ─── Module retry ────────────────────────────────────────────────────────

  function handleRetry() {
    resetTracking();
    sessionStartRef.current = Date.now();
    totalHintsRef.current = 0;
    totalRetriesRef.current = 0;
    questionsAttemptedRef.current = 0;
    setPendingChecks([]);
    nextIndexAfterDelayedRef.current = null;
    setQuestionIndex(0);
    setScore(0);
    setPhase({ kind: "main" });
    onProgressUpdate(0, 0, [], false);
  }

  function handleHintUsed() {
    hintsUsedRef.current += 1;
    totalHintsRef.current += 1;
  }

  function handleExit() {
    sendMergePayload("exited_midway", score);
    onExit();
  }

  const totalSteps = questions.length;
  const progressCount = phase.kind === "complete"
    ? totalSteps
    : phase.kind === "retry2_delayed"
    ? (nextIndexAfterDelayedRef.current ?? questionIndex)
    : questionIndex;

  const currentConceptPKnow = currentQuestion
    ? conceptKnowledge[currentQuestion.conceptTag]
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-xl mx-auto flex items-center gap-4">
          <button
            onClick={handleExit}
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

        {/* ── BKT flash notification ─────────────────────────────────────── */}
        {bktFlash && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm px-4 py-3 flex items-center gap-3 animate-pulse-once">
            <Brain size={16} className="text-indigo-500 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-600 truncate">
                {bktFlash.conceptTag.replace(/_/g, " ")} knowledge updated
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-slate-400">{bktFlash.before}%</span>
                {bktFlash.after > bktFlash.before ? (
                  <TrendingUp size={12} className="text-green-500" />
                ) : bktFlash.after < bktFlash.before ? (
                  <TrendingDown size={12} className="text-red-400" />
                ) : (
                  <Minus size={12} className="text-slate-400" />
                )}
                <span className={`text-xs font-bold ${
                  bktFlash.after > bktFlash.before ? "text-green-600" : bktFlash.after < bktFlash.before ? "text-red-500" : "text-slate-500"
                }`}>
                  {bktFlash.after}%
                </span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${
                  bktFlash.after > bktFlash.before
                    ? "text-green-700 bg-green-50"
                    : bktFlash.after < bktFlash.before
                    ? "text-red-600 bg-red-50"
                    : "text-slate-500 bg-slate-100"
                }`}>
                  {bktFlash.after > bktFlash.before ? "+" : ""}{bktFlash.after - bktFlash.before}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Main question ─────────────────────────────────────────────── */}
        {phase.kind === "main" && currentQuestion && (
          <QuestionCard
            key={`main-${currentQuestion.id}`}
            question={currentQuestion}
            mode="main"
            stepLabel="Question"
            stepDescription={null}
            priorPKnow={currentConceptPKnow}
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
            priorPKnow={conceptKnowledge[phase.check.conceptTag]}
            onAnswer={handleRetry2DelayedAnswer}
            onHintUsed={handleHintUsed}
          />
        )}

        {/* ── Remedial lesson ───────────────────────────────────────────── */}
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
