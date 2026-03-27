import { Question } from "../data/questions";
import { ConceptState } from "../data/learnerModel";

export type EngineAction =
  | { type: "show_question"; question: Question; isSameConceptRetry: boolean; attemptNumber: number }
  | { type: "show_remedial"; question: Question; remedialIndex: number }
  | { type: "module_complete"; score: number; total: number }
  | { type: "correct_feedback"; question: Question; nextAction: EngineAction }
  | { type: "wrong_feedback"; question: Question; showHint: boolean };

export interface AdaptiveSession {
  moduleId: string;
  questions: Question[];
  currentQuestionIndex: number;
  conceptAttempts: Record<string, number>;
  conceptRemedialIndex: Record<string, number>;
  score: number;
  answered: number;
}

export function createSession(moduleId: string, questions: Question[]): AdaptiveSession {
  return {
    moduleId,
    questions,
    currentQuestionIndex: 0,
    conceptAttempts: {},
    conceptRemedialIndex: {},
    score: 0,
    answered: 0
  };
}

export function getConceptAttempts(session: AdaptiveSession, conceptTag: string): number {
  return session.conceptAttempts[conceptTag] ?? 0;
}

export function getRemedialIndex(session: AdaptiveSession, conceptTag: string): number {
  return session.conceptRemedialIndex[conceptTag] ?? 0;
}

export function getNextMainQuestion(session: AdaptiveSession): Question | null {
  if (session.currentQuestionIndex < session.questions.length) {
    return session.questions[session.currentQuestionIndex];
  }
  return null;
}

export function computeMastery(session: AdaptiveSession): number {
  const total = session.questions.length;
  if (total === 0) return 0;
  return Math.round((session.score / total) * 100);
}
