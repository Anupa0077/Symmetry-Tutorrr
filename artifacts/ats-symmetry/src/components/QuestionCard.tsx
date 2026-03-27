import { useState } from "react";
import { Question, RemediationQuestion } from "../data/questions";
import { CheckCircle, XCircle, Lightbulb, BookOpen } from "lucide-react";

interface QuestionCardProps {
  question: Question;
  isRemedial?: boolean;
  remedialQuestion?: RemediationQuestion;
  remedialIndex?: number;
  attemptNumber?: number;
  onAnswer: (answer: string, isCorrect: boolean) => void;
}

export function QuestionCard({
  question,
  isRemedial = false,
  remedialQuestion,
  remedialIndex,
  attemptNumber = 1,
  onAnswer
}: QuestionCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const displayQuestion = isRemedial && remedialQuestion ? remedialQuestion : question;
  const correctAnswer = isRemedial && remedialQuestion ? remedialQuestion.correctAnswer : question.correctAnswer;

  function handleSelect(option: string) {
    if (submitted) return;
    setSelected(option);
  }

  function handleSubmit() {
    if (!selected) return;
    setSubmitted(true);
  }

  function handleNext() {
    if (!selected) return;
    onAnswer(selected, selected === correctAnswer);
  }

  const isCorrect = submitted && selected === correctAnswer;
  const isWrong = submitted && selected !== correctAnswer;

  function getBadgeLabel() {
    if (isRemedial) {
      return `Practice Question ${(remedialIndex ?? 0) + 1}`;
    }
    if (attemptNumber === 1) return "Main Question";
    if (attemptNumber === 2) return "Try Again — Same Difficulty";
    if (attemptNumber === 3) return "One More Try!";
    return "Question";
  }

  function getDifficultyColor(difficulty: string) {
    if (difficulty === "easy") return "bg-green-100 text-green-800 border-green-200";
    if (difficulty === "medium") return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  }

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-white font-medium text-sm opacity-90">{getBadgeLabel()}</span>
          {!isRemedial && (
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${getDifficultyColor(question.difficulty)}`}>
              {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
            </span>
          )}
        </div>
      </div>

      <div className="px-6 py-5">
        <p className="text-slate-800 text-lg font-medium leading-relaxed mb-5">
          {displayQuestion.question}
        </p>

        <div className="space-y-3 mb-5">
          {displayQuestion.options.map((option) => {
            let cls = "w-full text-left px-4 py-3 rounded-xl border-2 font-medium transition-all duration-150 text-slate-700 cursor-pointer ";
            if (!submitted) {
              cls += selected === option
                ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50";
            } else {
              if (option === correctAnswer) {
                cls += "border-green-500 bg-green-50 text-green-800";
              } else if (option === selected && option !== correctAnswer) {
                cls += "border-red-400 bg-red-50 text-red-700";
              } else {
                cls += "border-slate-200 bg-slate-50 opacity-60";
              }
            }

            return (
              <button key={option} className={cls} onClick={() => handleSelect(option)} disabled={submitted}>
                <div className="flex items-center gap-3">
                  {submitted && option === correctAnswer && (
                    <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                  )}
                  {submitted && option === selected && option !== correctAnswer && (
                    <XCircle size={18} className="text-red-500 flex-shrink-0" />
                  )}
                  {!(submitted && (option === correctAnswer || option === selected)) && (
                    <span className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0 inline-block" />
                  )}
                  <span>{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {!submitted && !isRemedial && (
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 mb-4 font-medium transition-colors"
          >
            <Lightbulb size={16} />
            {showHint ? "Hide hint" : "Show hint"}
          </button>
        )}

        {showHint && !submitted && !isRemedial && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
            <Lightbulb size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800">{question.hint}</p>
          </div>
        )}

        {submitted && isCorrect && (
          <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-4">
            <CheckCircle size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-800 mb-1">Correct!</p>
              <p className="text-sm text-green-700">{question.explanation}</p>
            </div>
          </div>
        )}

        {submitted && isWrong && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
            <XCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700 mb-1">Not quite.</p>
              <p className="text-sm text-red-600">{question.feedbackWrong}</p>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={!selected}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
