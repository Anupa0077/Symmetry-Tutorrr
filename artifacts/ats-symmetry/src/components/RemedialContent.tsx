import { BookOpen, ArrowRight } from "lucide-react";
import { Question } from "../data/questions";

interface RemedialContentProps {
  question: Question;
  onContinue: () => void;
}

export function RemedialContent({ question, onContinue }: RemedialContentProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-blue-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <BookOpen size={18} className="text-white" />
          </div>
          <span className="text-white font-bold text-base">Let's Learn This!</span>
        </div>
        <p className="text-blue-100 text-sm">
          You've tried this 3 times. Here's a quick explanation before moving on.
        </p>
      </div>

      <div className="px-6 py-5">
        {/* Lesson box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 mb-4">
          <p className="text-slate-800 text-base leading-relaxed">{question.remedialContent}</p>
        </div>

        {/* The question + correct answer */}
        <div className="bg-slate-50 rounded-xl px-5 py-4 mb-5 border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">The question was:</p>
          <p className="text-slate-800 font-medium mb-3">{question.question}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-md border border-green-200">
              Correct answer
            </span>
            <span className="text-green-800 font-semibold">{question.correctAnswer}</span>
          </div>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{question.explanation}</p>
        </div>

        <button
          onClick={onContinue}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          I understand — Next Question
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
