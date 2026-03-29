import { allQuestions } from "../data/questions";
import type { PendingCheck } from "../data/pendingChecks";

/** Compact form stored in DB (no full Question object) */
export interface StoredPendingCheck {
  id: string;
  questionId: number;
  conceptTag: string;
  triggerAfter: number;
}

export interface ModuleProgressRecord {
  moduleId: string;
  questionIndex: number;
  score: number;
  completed: boolean;
  totalQuestions: number;
  pendingChecks: StoredPendingCheck[];
}

/** Serialise a PendingCheck (with full Question) to a compact DB form */
export function serializePendingChecks(checks: PendingCheck[]): StoredPendingCheck[] {
  return checks.map(c => ({
    id: c.id,
    questionId: c.question.id,
    conceptTag: c.conceptTag,
    triggerAfter: c.triggerAfter,
  }));
}

/** Deserialise stored checks by looking up the full Question from the bank */
export function deserializePendingChecks(
  stored: StoredPendingCheck[],
  studentId: number
): PendingCheck[] {
  return stored.flatMap(s => {
    const question = allQuestions.find(q => q.id === s.questionId);
    if (!question) return [];
    return [{
      id: s.id,
      studentId,
      question,
      conceptTag: s.conceptTag,
      remedial2Question: question.remedialQuestions[1],
      status: "PENDING" as const,
      triggerAfter: s.triggerAfter,
    }];
  });
}

/** Fetch all saved module progress for a student */
export async function fetchProgress(studentId: number): Promise<ModuleProgressRecord[]> {
  const res = await fetch(`/api/students/${studentId}/progress`);
  if (!res.ok) throw new Error("Failed to fetch progress");
  const data = await res.json() as { progress: Array<{
    moduleId: string;
    questionIndex: number;
    score: number;
    completed: boolean;
    totalQuestions: number;
    pendingChecks: unknown;
  }> };
  return data.progress.map(row => ({
    moduleId: row.moduleId,
    questionIndex: row.questionIndex,
    score: row.score,
    completed: row.completed,
    totalQuestions: row.totalQuestions,
    pendingChecks: (row.pendingChecks as StoredPendingCheck[]) ?? [],
  }));
}

/** Upsert module session state — fire and forget */
export function saveProgress(studentId: number, data: ModuleProgressRecord): void {
  fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ studentId, ...data }),
  }).catch(() => {/* ignore network errors */});
}
