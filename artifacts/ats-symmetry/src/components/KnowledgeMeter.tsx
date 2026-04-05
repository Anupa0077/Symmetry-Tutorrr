interface KnowledgeMeterProps {
  conceptTag: string;
  pKnowBefore: number;
  pKnowAfter: number;
  isCorrect: boolean;
}

function pKnowColor(p: number): string {
  if (p >= 90) return "bg-green-500";
  if (p >= 72) return "bg-emerald-400";
  if (p >= 52) return "bg-yellow-400";
  if (p >= 35) return "bg-orange-400";
  return "bg-red-400";
}

function pKnowLabel(p: number): string {
  if (p >= 90) return "Mastered";
  if (p >= 72) return "Improving";
  if (p >= 52) return "Partial";
  if (p >= 35) return "Developing";
  return "Not yet";
}

export function KnowledgeMeter({ conceptTag, pKnowBefore, pKnowAfter, isCorrect }: KnowledgeMeterProps) {
  const delta = pKnowAfter - pKnowBefore;
  const deltaSign = delta >= 0 ? "+" : "";

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Concept knowledge · {conceptTag.replace(/_/g, " ")}
        </span>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            delta >= 0 ? "text-green-700 bg-green-100" : "text-red-600 bg-red-100"
          }`}
        >
          {deltaSign}{delta}%
        </span>
      </div>

      {/* Bar */}
      <div className="relative w-full h-3 bg-slate-200 rounded-full overflow-hidden">
        {/* Before marker */}
        <div
          className="absolute top-0 h-full bg-slate-300 rounded-full"
          style={{ width: `${pKnowBefore}%` }}
        />
        {/* After bar */}
        <div
          className={`absolute top-0 h-full rounded-full transition-all duration-700 ${pKnowColor(pKnowAfter)}`}
          style={{ width: `${pKnowAfter}%` }}
        />
      </div>

      <div className="flex items-center justify-between mt-1.5">
        <span className="text-xs text-slate-400">{pKnowBefore}% before</span>
        <span className={`text-xs font-bold ${
          pKnowAfter >= 72 ? "text-green-600" : pKnowAfter >= 52 ? "text-yellow-600" : "text-red-600"
        }`}>
          {pKnowAfter}% · {pKnowLabel(pKnowAfter)}
        </span>
      </div>
    </div>
  );
}

/** Small badge shown in the header for a concept with strong prior knowledge */
export function PriorKnowledgeBadge({ pKnow, conceptTag }: { pKnow: number; conceptTag: string }) {
  if (pKnow < 72) return null;
  return (
    <span
      title={`Prior knowledge for "${conceptTag.replace(/_/g, " ")}": ${Math.round(pKnow)}%`}
      className={`text-xs font-semibold px-2 py-1 rounded-full border ${
        pKnow >= 90
          ? "text-green-700 bg-green-50 border-green-200"
          : "text-emerald-700 bg-emerald-50 border-emerald-200"
      }`}
    >
      {pKnow >= 90 ? "Strong" : "Good"} · {Math.round(pKnow)}%
    </span>
  );
}
