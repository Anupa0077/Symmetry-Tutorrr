import { BookOpen, ChevronRight } from "lucide-react";
import { Question } from "../data/questions";

interface RemedialContentProps {
  question: Question;
  onContinue: () => void;
}

export function RemedialContent({ question, onContinue }: RemedialContentProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-blue-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4">
        <div className="flex items-center gap-3">
          <BookOpen size={20} className="text-white" />
          <span className="text-white font-semibold text-base">Learning Content</span>
        </div>
        <p className="text-blue-100 text-sm mt-1">Let's review this concept before trying again.</p>
      </div>

      <div className="px-6 py-5">
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 mb-5">
          <p className="text-slate-800 text-base leading-relaxed">{question.remedialContent}</p>
        </div>

        <div className="bg-slate-50 rounded-xl px-5 py-4 mb-5 border border-slate-200">
          <p className="text-sm font-semibold text-slate-600 mb-1">The question was:</p>
          <p className="text-slate-800 font-medium">{question.question}</p>
          <p className="text-sm text-green-700 mt-2 font-semibold">
            Correct answer: {question.correctAnswer}
          </p>
          <p className="text-sm text-slate-600 mt-1">{question.explanation}</p>
        </div>

        <button
          onClick={onContinue}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          Practice Questions <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
