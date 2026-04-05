/**
 * Bayesian Knowledge Tracing (BKT) — core math
 *
 * Models each concept as a hidden binary state: the student either knows it (L)
 * or doesn't. After each answer we update P(L) using Bayes' theorem.
 *
 * Parameters (per concept; defaults below cover NCERT Grade 7 Symmetry):
 *   pL0  — prior probability of knowing before any practice
 *   pT   — learning/transit probability (not-knowing → knowing per attempt)
 *   pG   — guess probability (correct despite not knowing)
 *   pS   — slip probability   (incorrect despite knowing)
 */

export interface BKTParams {
  pL0: number;
  pT: number;
  pG: number;
  pS: number;
}

/** Default BKT params for all symmetry concepts.
 *  Can be made per-concept later as more data is collected. */
const DEFAULT_PARAMS: BKTParams = {
  pL0: 0.30, // ~30% prior knowledge assumed for Grade 7
  pT:  0.12, // 12% chance of learning per practice opportunity
  pG:  0.25, // 4-option MCQ → 25% chance of lucky guess
  pS:  0.10, // 10% chance of slipping despite knowing
};

/** Concept-specific parameter overrides (can grow over time) */
const CONCEPT_PARAMS: Record<string, Partial<BKTParams>> = {
  // §14.4 combined concepts are harder — lower prior, slower learning
  combined_line_rotational: { pL0: 0.20, pT: 0.09 },
  combined_symmetry:        { pL0: 0.20, pT: 0.09 },
  // Basic bilateral symmetry — most students have some prior knowledge
  bilateral:                { pL0: 0.45, pT: 0.18 },
  line_of_symmetry:         { pL0: 0.40, pT: 0.16 },
};

export function getParams(conceptTag: string): BKTParams {
  const override = CONCEPT_PARAMS[conceptTag] ?? {};
  return { ...DEFAULT_PARAMS, ...override };
}

/**
 * Core BKT update step.
 *
 * Given the current P(L) and whether the student answered correctly,
 * returns the updated P(L) after applying Bayes' theorem + learning transition.
 */
export function updateBKT(pKnow: number, isCorrect: boolean, params: BKTParams): number {
  const { pT, pG, pS } = params;

  // Likelihood of the observation given know / not-know
  const pObsGivenKnow    = isCorrect ? (1 - pS) : pS;
  const pObsGivenNotKnow = isCorrect ? pG        : (1 - pG);

  // Marginal probability of the observation
  const pObs = pKnow * pObsGivenKnow + (1 - pKnow) * pObsGivenNotKnow;

  // Posterior P(know | observation) via Bayes
  const pKnowGivenObs = (pKnow * pObsGivenKnow) / pObs;

  // Apply the learning transition: even if not-knowing, student might learn now
  const pKnowAfterLearn = pKnowGivenObs + (1 - pKnowGivenObs) * pT;

  // Clamp to [0.01, 0.99] to avoid degeneracy
  return Math.min(0.99, Math.max(0.01, pKnowAfterLearn));
}

export type MasteryStatus =
  | "MASTERED"
  | "IMPROVING"
  | "PARTIAL_UNDERSTANDING"
  | "PARTIAL_UNDERSTANDING_LOW_CONFIDENCE"
  | "NOT_MASTERED";

/**
 * Map a BKT probability to a five-level mastery label.
 * Thresholds chosen to be meaningful for Grade 7 practice sessions.
 */
export function pKnowToMasteryStatus(pKnow: number): MasteryStatus {
  if (pKnow >= 0.90) return "MASTERED";
  if (pKnow >= 0.72) return "IMPROVING";
  if (pKnow >= 0.52) return "PARTIAL_UNDERSTANDING";
  if (pKnow >= 0.35) return "PARTIAL_UNDERSTANDING_LOW_CONFIDENCE";
  return "NOT_MASTERED";
}

/** Human-readable label for the UI */
export function pKnowToLabel(pKnow: number): string {
  if (pKnow >= 0.90) return "Mastered";
  if (pKnow >= 0.72) return "Improving";
  if (pKnow >= 0.52) return "Partial";
  if (pKnow >= 0.35) return "Developing";
  return "Not yet";
}
