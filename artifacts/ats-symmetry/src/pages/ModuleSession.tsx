import { useState, useCallback } from "react";
import { Module, Question } from "../data/questions";
import { LearnerState } from "../data/learnerModel";
import { QuestionCard } from "../components/QuestionCard";
import { RemedialContent } from "../components/RemedialContent";
import { ModuleComplete } from "../components/ModuleComplete";
import { ProgressBar } from "../components/ProgressBar";
import { ArrowLeft, BookOpen } from "lucide-react";

interface ModuleSessionProps {
  module: Module;
  learner: LearnerState;
  onComplete: (score: number, total: number) => void;
  onExit: () => void;
  onUpdateLearner: (updated: LearnerState) => void;
}

type Phase =
  | { kind: "question"; question: Question; attemptNumber: number }
  | { kind: "remedial"; question: Question }
  | { kind: "remedial_practice"; question: Question; remedialIndex: number }
  | { kind: "complete" };

export function ModuleSession({ module, learner, onComplete, onExit, onUpdateLearner }: ModuleSessionProps) {
  const questions = module.questions;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [conceptAttempts, setConceptAttempts] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [phase, setPhase] = useState<Phase>({
    kind: "question",
    question: questions[0],
    attemptNumber: 1
  });

  const advanceToNext = useCallback(
    (currentScore: number, currentAnswered: number) => {
      const nextIndex = questionIndex + 1;
      if (nextIndex >= questions.length) {
        setPhase({ kind: "complete" });
        onComplete(currentScore, questions.length);
      } else {
        setQuestionIndex(nextIndex);
        setPhase({
          kind: "question",
          question: questions[nextIndex],
          attemptNumber: 1
        });
      }
    },
    [questionIndex, questions, onComplete]
  );

  function handleAnswer(answer: string, isCorrect: boolean) {
    if (phase.kind !== "question") return;

    const tag = phase.question.conceptTag;
    const currentAttempt = phase.attemptNumber;

    if (isCorrect) {
      const newScore = score + 1;
      const newAnswered = answeredCount + 1;
      setScore(newScore);
      setAnsweredCount(newAnswered);
      setConceptAttempts(prev => ({ ...prev, [tag]: 0 }));
      advanceToNext(newScore, newAnswered);
    } else {
      const attempts = (conceptAttempts[tag] ?? 0) + 1;
      setConceptAttempts(prev => ({ ...prev, [tag]: attempts }));

      if (currentAttempt < 3) {
        setPhase({
          kind: "question",
          question: phase.question,
          attemptNumber: currentAttempt + 1
        });
      } else {
        setPhase({ kind: "remedial", question: phase.question });
      }
    }
  }

  function handleRemedialContinue() {
    if (phase.kind !== "remedial") return;
    const q = phase.question;
    if (q.remedialQuestions && q.remedialQuestions.length > 0) {
      setPhase({ kind: "remedial_practice", question: q, remedialIndex: 0 });
    } else {
      setAnsweredCount(prev => prev + 1);
      advanceToNext(score, answeredCount + 1);
    }
  }

  function handleRemedialAnswer(answer: string, isCorrect: boolean) {
    if (phase.kind !== "remedial_practice") return;
    const q = phase.question;
    const nextIndex = phase.remedialIndex + 1;
    if (nextIndex < (q.remedialQuestions?.length ?? 0)) {
      setPhase({ kind: "remedial_practice", question: q, remedialIndex: nextIndex });
    } else {
      const newAnswered = answeredCount + 1;
      setAnsweredCount(newAnswered);
      advanceToNext(score, newAnswered);
    }
  }

  function handleRetry() {
    setQuestionIndex(0);
    setConceptAttempts({});
    setScore(0);
    setAnsweredCount(0);
    setPhase({ kind: "question", question: questions[0], attemptNumber: 1 });
  }

  const totalSteps = questions.length;
  const completedSteps = phase.kind === "complete" ? totalSteps : Math.min(questionIndex, totalSteps);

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
          <div className="flex-1">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">
              {module.unit}
            </p>
            <p className="text-sm font-bold text-slate-800 truncate">{module.title}</p>
          </div>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
            {phase.kind === "complete" ? totalSteps : questionIndex + 1}/{totalSteps}
          </span>
        </div>
        <div className="max-w-xl mx-auto mt-3">
          <ProgressBar current={completedSteps} total={totalSteps} />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6">
        {phase.kind === "question" && (
          <QuestionCard
            key={`q-${phase.question.id}-${phase.attemptNumber}`}
            question={phase.question}
            attemptNumber={phase.attemptNumber}
            onAnswer={handleAnswer}
          />
        )}

        {phase.kind === "remedial" && (
          <RemedialContent
            question={phase.question}
            onContinue={handleRemedialContinue}
          />
        )}

        {phase.kind === "remedial_practice" && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={16} className="text-blue-600" />
              <p className="text-sm font-semibold text-blue-700">
                Practice {phase.remedialIndex + 1} of {phase.question.remedialQuestions?.length ?? 0}
              </p>
            </div>
            <QuestionCard
              key={`r-${phase.question.id}-${phase.remedialIndex}`}
              question={phase.question}
              isRemedial
              remedialQuestion={phase.question.remedialQuestions[phase.remedialIndex]}
              remedialIndex={phase.remedialIndex}
              onAnswer={handleRemedialAnswer}
            />
          </div>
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
