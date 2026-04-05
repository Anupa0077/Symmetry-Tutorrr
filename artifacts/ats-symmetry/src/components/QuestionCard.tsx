import { useState } from "react";
import { Question, RemediationQuestion } from "../data/questions";
import { CheckCircle, XCircle, Lightbulb, RefreshCw, Clock, Brain } from "lucide-react";

export type QuestionMode = "main" | "retry1" | "retry2_immediate" | "retry2_delayed";

interface QuestionCardProps {
  question: Question;
  retryQuestion?: RemediationQuestion;
  mode: QuestionMode;
  stepLabel: string;
  stepDescription: string | null;
  onAnswer: (answer: string, isCorrect: boolean) => void;
  onHintUsed?: () => void;
  /** BKT probability for this concept (0–100), shown as confidence badge */
  priorPKnow?: number;
}

const modeStyles: Record<QuestionMode, { header: string; icon: React.ReactNode; badge: string }> = {
  main: {
    header: "bg-gradient-to-r from-indigo-600 to-violet-600",
    icon: null,
    badge: "",
  },
  retry1: {
    header: "bg-gradient-to-r from-amber-500 to-orange-500",
    icon: <RefreshCw size={15} className="text-white opacity-80" />,
    badge: "bg-amber-100 text-amber-800",
  },
  retry2_immediate: {
    header: "bg-gradient-to-r from-orange-600 to-red-500",
    icon: <RefreshCw size={15} className="text-white opacity-80" />,
    badge: "bg-orange-100 text-orange-800",
  },
  retry2_delayed: {
    header: "bg-gradient-to-r from-violet-600 to-purple-700",
    icon: <Clock size={15} className="text-white opacity-80" />,
    badge: "bg-violet-100 text-violet-800",
  },
};

function pKnowBadgeStyle(p: number) {
  if (p >= 90) return "bg-green-100 text-green-700 border-green-200";
  if (p >= 72) return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (p >= 52) return "bg-yellow-100 text-yellow-700 border-yellow-200";
  if (p >= 35) return "bg-orange-100 text-orange-700 border-orange-200";
  return "bg-red-100 text-red-700 border-red-200";
}

function pKnowText(p: number): string {
  if (p >= 90) return "Mastered";
  if (p >= 72) return "Improving";
  if (p >= 52) return "Partial";
  if (p >= 35) return "Developing";
  return "Needs practice";
}

export function QuestionCard({
  question,
  retryQuestion,
  mode,
  stepLabel,
  stepDescription,
  onAnswer,
  onHintUsed,
  priorPKnow,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const displayQ = retryQuestion
    ? { question: retryQuestion.question, options: retryQuestion.options, correctAnswer: retryQuestion.correctAnswer }
    : { question: question.question, options: question.options, correctAnswer: question.correctAnswer };

  const isMain = mode === "main";
  const styles = modeStyles[mode];

  function getDifficultyBadge() {
    const d = question.difficulty;
    if (d === "easy") return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (d === "medium") return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-red-100 text-red-800 border-red-200";
  }

  function handleSelect(option: string) {
    if (submitted) return;
    setSelected(option);
  }

  function handleSubmit() {
    if (!selected) return;
    setSubmitted(true);
  }

  function handleContinue() {
    if (!selected) return;
    onAnswer(selected, selected === displayQ.correctAnswer);
  }

  const isCorrect = submitted && selected === displayQ.correctAnswer;
  const isWrong = submitted && selected !== displayQ.correctAnswer;

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className={`px-6 py-4 ${styles.header}`}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            {styles.icon}
            <span className="text-white font-semibold text-sm">{stepLabel}</span>
            {mode === "retry1" && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">Retry 1</span>
            )}
            {mode === "retry2_immediate" && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">Retry 2</span>
            )}
            {mode === "retry2_delayed" && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">Delayed Check</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isMain && (
              <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${getDifficultyBadge()}`}>
                {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
              </span>
            )}
          </div>
        </div>
        {stepDescription && (
          <p className="text-white/80 text-xs mt-1">{stepDescription}</p>
        )}
      </div>

      {/* Body */}
      <div className="px-6 py-5">

        {/* BKT concept confidence badge — shown on main questions */}
        {isMain && priorPKnow !== undefined && (
          <div className="flex items-center gap-2 mb-4 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <Brain size={14} className="text-slate-400 flex-shrink-0" />
            <span className="text-xs text-slate-500">
              <span className="font-medium text-slate-600">{question.conceptTag.replace(/_/g, " ")}</span>
              {" "}· prior knowledge
            </span>
            <span className={`ml-auto text-xs font-bold px-2.5 py-0.5 rounded-full border ${pKnowBadgeStyle(priorPKnow)}`}>
              {priorPKnow}% · {pKnowText(priorPKnow)}
            </span>
          </div>
        )}

        <p className="text-slate-800 text-lg font-medium leading-relaxed mb-5">
          {displayQ.question}
        </p>

        {/* Options */}
        <div className="space-y-3 mb-5">
          {displayQ.options.map((option) => {
            let cls = "w-full text-left px-4 py-3 rounded-xl border-2 font-medium transition-all duration-150 text-slate-700 ";
            if (!submitted) {
              cls += selected === option
                ? "border-indigo-500 bg-indigo-50 text-indigo-800 cursor-pointer"
                : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer";
            } else {
              if (option === displayQ.correctAnswer) {
                cls += "border-green-500 bg-green-50 text-green-800";
              } else if (option === selected && option !== displayQ.correctAnswer) {
                cls += "border-red-400 bg-red-50 text-red-700";
              } else {
                cls += "border-slate-200 bg-slate-50 opacity-50";
              }
            }
            return (
              <button key={option} className={cls} onClick={() => handleSelect(option)} disabled={submitted}>
                <div className="flex items-center gap-3">
                  {submitted && option === displayQ.correctAnswer && (
                    <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                  )}
                  {submitted && option === selected && option !== displayQ.correctAnswer && (
                    <XCircle size={18} className="text-red-500 flex-shrink-0" />
                  )}
                  {!(submitted && (option === displayQ.correctAnswer || option === selected)) && (
                    <span className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0 inline-block" />
                  )}
                  <span>{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Hint — only on main question, before submitting */}
        {isMain && !submitted && (
          <button
            onClick={() => {
              if (!showHint) onHintUsed?.();
              setShowHint(!showHint);
            }}
            className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 mb-4 font-medium transition-colors"
          >
            <Lightbulb size={16} />
            {showHint ? "Hide hint" : "Show hint"}
          </button>
        )}
        {isMain && showHint && !submitted && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
            <Lightbulb size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800">{question.hint}</p>
          </div>
        )}

        {/* Correct feedback */}
        {submitted && isCorrect && (
          <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-4">
            <CheckCircle size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-800 mb-0.5">Correct!</p>
              <p className="text-sm text-green-700">{question.explanation}</p>
            </div>
          </div>
        )}

        {/* Wrong feedback */}
        {submitted && isWrong && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
            <XCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700 mb-0.5">Not quite.</p>
              <p className="text-sm text-red-600">{question.feedbackWrong}</p>
            </div>
          </div>
        )}

        {/* Action button */}
        {!submitted ? (
          <button
            onClick={handleSubmit}
            disabled={!selected}
            className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={handleContinue}
            className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            Continue →
          </button>
        )}
      </div>
    </div>
  );
}
