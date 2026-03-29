import type { Question, RemediationQuestion } from "./questions";

export type MasteryStatus =
  | "MASTERED"
  | "IMPROVING"
  | "PARTIAL_UNDERSTANDING"
  | "PARTIAL_UNDERSTANDING_LOW_CONFIDENCE"
  | "NOT_MASTERED";

export interface PendingCheck {
  id: string;
  studentId: number;
  question: Question;
  conceptTag: string;
  remedial2Question: RemediationQuestion;
  status: "PENDING";
  triggerAfter: number;
}

/**
 * Add a concept to the pending remedial checks list.
 * Triggered when a student gets R1 correct (after failing the main question).
 * No duplicate entries for the same conceptTag.
 */
export function addPendingCheck(
  pending: PendingCheck[],
  studentId: number,
  question: Question
): PendingCheck[] {
  if (pending.some(p => p.conceptTag === question.conceptTag)) {
    return pending;
  }
  return [
    ...pending,
    {
      id: crypto.randomUUID(),
      studentId,
      question,
      conceptTag: question.conceptTag,
      remedial2Question: question.remedialQuestions[1],
      status: "PENDING" as const,
      triggerAfter: Math.floor(Math.random() * 2) + 2,
    },
  ];
}

/**
 * Decrement all pending check counters. If any hits zero, pick one to trigger.
 * Returns the triggered check and the remaining list (without the triggered one).
 */
export function triggerDelayedCheck(pending: PendingCheck[]): {
  triggered: PendingCheck | null;
  remaining: PendingCheck[];
} {
  if (pending.length === 0) return { triggered: null, remaining: [] };

  const decremented = pending.map(p => ({ ...p, triggerAfter: p.triggerAfter - 1 }));
  const ready = decremented.filter(p => p.triggerAfter <= 0);

  if (ready.length === 0) {
    return { triggered: null, remaining: decremented };
  }

  const triggered = ready[Math.floor(Math.random() * ready.length)];
  const remaining = decremented.filter(p => p.id !== triggered.id);
  return { triggered, remaining };
}

/**
 * Evaluate the final understanding after the delayed R2 check is answered.
 * Removes the entry from pending and returns the mastery status.
 */
export function evaluateFinalUnderstanding(
  pending: PendingCheck[],
  checkId: string,
  isCorrect: boolean
): {
  status: MasteryStatus;
  remaining: PendingCheck[];
} {
  return {
    status: isCorrect ? "PARTIAL_UNDERSTANDING" : "PARTIAL_UNDERSTANDING_LOW_CONFIDENCE",
    remaining: pending.filter(p => p.id !== checkId),
  };
}
