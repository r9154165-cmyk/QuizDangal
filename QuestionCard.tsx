import { motion } from "framer-motion";
import { CheckCircle2, Lock, XCircle } from "lucide-react";
import type { PublicQuestion } from "../types";

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  children,
}: {
  question: PublicQuestion;
  questionNumber: number;
  totalQuestions: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-2xl rounded-2xl border border-dangal-border bg-dangal-surface p-6 shadow-glow"
    >
      <p className="mb-2 text-sm font-medium uppercase tracking-wide text-dangal-gold">
        Question {questionNumber} of {totalQuestions}
      </p>
      {question.imageUrl && (
        <img
          src={question.imageUrl}
          alt=""
          className="mb-4 max-h-56 w-full rounded-xl object-cover"
        />
      )}
      <h2 className="mb-6 text-xl font-bold leading-snug sm:text-2xl">{question.text}</h2>
      {children}
    </motion.div>
  );
}

type AnswerState = "idle" | "selected-pending" | "locked-by-other" | "correct" | "wrong" | "no-answer";

const OPTION_LABELS = ["A", "B", "C", "D"];

export function AnswerOption({
  index,
  text,
  state,
  onSelect,
  lockedByName,
}: {
  index: number;
  text: string;
  state: AnswerState;
  onSelect: () => void;
  lockedByName?: string | null;
}) {
  const disabled = state !== "idle";
  const base =
    "flex w-full items-center gap-3 rounded-xl border px-4 py-4 text-left font-medium transition-all duration-150";

  const style =
    state === "correct"
      ? "border-emerald-500 bg-emerald-950/50 text-emerald-200"
      : state === "wrong"
      ? "border-red-500 bg-red-950/50 text-red-200"
      : state === "locked-by-other" || state === "selected-pending"
      ? "border-dangal-violet bg-dangal-surface2 text-white/80"
      : state === "no-answer"
      ? "border-dangal-border bg-dangal-surface2/50 text-white/40"
      : "border-dangal-border bg-dangal-surface2 hover:border-dangal-electric hover:bg-dangal-surface2/80 text-white cursor-pointer";

  return (
    <button type="button" onClick={onSelect} disabled={disabled} className={`${base} ${style}`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/30 font-bold">
        {OPTION_LABELS[index] ?? index + 1}
      </span>
      <span className="flex-1">{text}</span>
      {state === "correct" && <CheckCircle2 className="text-emerald-400" size={22} />}
      {state === "wrong" && <XCircle className="text-red-400" size={22} />}
      {(state === "locked-by-other" || state === "selected-pending") && (
        <Lock className="text-white/40" size={18} />
      )}
      {state === "locked-by-other" && lockedByName && (
        <span className="text-xs text-white/50">locked by {lockedByName}</span>
      )}
    </button>
  );
}
