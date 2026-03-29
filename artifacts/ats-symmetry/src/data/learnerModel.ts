export type AttemptResult = "correct" | "wrong";

export interface QuestionAttempt {
  questionId: number;
  conceptTag: string;
  result: AttemptResult;
  timestamp: number;
}

export interface ConceptState {
  conceptTag: string;
  attempts: number;
  correctCount: number;
  wrongInRow: number;
  showedRemedial: boolean;
}

export interface ModuleProgress {
  moduleId: string;
  started: boolean;
  completed: boolean;
  score: number;
  totalQuestions: number;
  questionIndex: number;
  conceptStates: Record<string, ConceptState>;
}

export interface LearnerState {
  studentName: string;
  modules: Record<string, ModuleProgress>;
  history: QuestionAttempt[];
}

export function createInitialLearnerState(studentName = "Student"): LearnerState {
  return {
    studentName,
    modules: {},
    history: []
  };
}

export function getOrInitModuleProgress(
  learner: LearnerState,
  moduleId: string,
  totalQuestions: number
): ModuleProgress {
  if (!learner.modules[moduleId]) {
    learner.modules[moduleId] = {
      moduleId,
      started: false,
      completed: false,
      score: 0,
      totalQuestions,
      questionIndex: 0,
      conceptStates: {}
    };
  }
  return learner.modules[moduleId];
}

export function getOrInitConceptState(
  moduleProgress: ModuleProgress,
  conceptTag: string
): ConceptState {
  if (!moduleProgress.conceptStates[conceptTag]) {
    moduleProgress.conceptStates[conceptTag] = {
      conceptTag,
      attempts: 0,
      correctCount: 0,
      wrongInRow: 0,
      showedRemedial: false
    };
  }
  return moduleProgress.conceptStates[conceptTag];
}
