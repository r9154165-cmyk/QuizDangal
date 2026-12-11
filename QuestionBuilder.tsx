import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Button, Input, LoadingState, useToast } from "../../components/ui";
import { useHostDraft, type DraftQuestion } from "../../lib/hostDraft";
import { callables, isFirebaseConfigured } from "../../lib/firebase";

function emptyQuestion(): DraftQuestion {
  return { text: "", options: ["", "", "", ""], correctOptionIndex: 0 };
}

export default function QuestionBuilder() {
  const navigate = useNavigate();
  const { push } = useToast();
  const { draft, update } = useHostDraft();
  const [questions, setQuestions] = useState<DraftQuestion[]>(
    draft.questions.length ? draft.questions : [emptyQuestion()]
  );
  const [duration, setDuration] = useState(draft.questionDurationSeconds);
  const [points, setPoints] = useState(draft.pointsPerCorrectAnswer);
  const [submitting, setSubmitting] = useState(false);

  function updateQuestion(i: number, patch: Partial<DraftQuestion>) {
    setQuestions((prev) => prev.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }
  function updateOption(i: number, optIdx: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === i ? { ...q, options: q.options.map((o, oi) => (oi === optIdx ? value : o)) } : q
      )
    );
  }

  const validQuestions = questions.filter(
    (q) => q.text.trim().length > 0 && q.options.filter((o) => o.trim().length > 0).length >= 2
  );
  const canSubmit = validQuestions.length === questions.length && questions.length > 0;

  async function handleCreateGame() {
    if (!isFirebaseConfigured) {
      push(
        "No Firebase project is configured yet — add your .env values (see .env.example) before creating a live game.",
        "error"
      );
      return;
    }
    setSubmitting(true);
    try {
      const created = await callables.createGame({
        hostCode: draft.hostCode,
        hostName: draft.hostName,
        mode: draft.mode,
        questionDurationSeconds: duration,
        pointsPerCorrectAnswer: points,
        totalQuestions: questions.length,
      });
      const { gameId } = created.data as { gameId: string; gameCode: string };

      if (draft.mode === "TEAM") {
        await callables.createTeams({ gameId, teamNames: draft.teamNames });
      }
      await callables.addQuestions({
        gameId,
        questions: questions.map((q) => ({
          text: q.text,
          options: q.options.filter((o) => o.trim().length > 0),
          correctOptionIndex: q.correctOptionIndex,
          imageUrl: q.imageUrl,
          durationSeconds: duration,
          points,
        })),
      });

      update({ questionDurationSeconds: duration, pointsPerCorrectAnswer: points, questions });
      navigate(`/host/lobby/${gameId}`);
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not create the game.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitting) return <LoadingState label="Creating your quiz…" />;

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-bold">Build your quiz</h1>

      {draft.courseLabel && (
        <div className="flex items-center justify-between rounded-xl border border-dangal-violet/40 bg-dangal-violet/10 px-4 py-3 text-sm">
          <span className="flex items-center gap-2 text-dangal-violet">
            <Sparkles size={16} /> Generated for {draft.courseLabel}
          </span>
          <button
            onClick={() => navigate("/host/topic")}
            className="text-white/50 underline hover:text-white"
          >
            Change topic
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-dangal-border bg-dangal-surface p-6">
        <Input
          label="Time per question (seconds)"
          type="number"
          min={10}
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
        />
        <Input
          label="Points per correct answer"
          type="number"
          min={1}
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
        />
      </div>

      {questions.map((q, i) => (
        <div key={i} className="rounded-2xl border border-dangal-border bg-dangal-surface p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-dangal-gold">Question {i + 1}</span>
            {questions.length > 1 && (
              <button
                onClick={() => setQuestions((prev) => prev.filter((_, idx) => idx !== i))}
                className="text-white/40 hover:text-red-400"
                aria-label="Remove question"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <Input
            className="mb-3"
            placeholder="Question text"
            value={q.text}
            onChange={(e) => updateQuestion(i, { text: e.target.value })}
          />
          <Input
            className="mb-3"
            placeholder="Image URL (optional)"
            value={q.imageUrl ?? ""}
            onChange={(e) => updateQuestion(i, { imageUrl: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {q.options.map((opt, oi) => (
              <label key={oi} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${i}`}
                  checked={q.correctOptionIndex === oi}
                  onChange={() => updateQuestion(i, { correctOptionIndex: oi })}
                  aria-label={`Mark option ${oi + 1} correct`}
                />
                <Input
                  placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                  value={opt}
                  onChange={(e) => updateOption(i, oi, e.target.value)}
                />
              </label>
            ))}
          </div>
        </div>
      ))}

      <Button variant="secondary" onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}>
        <Plus size={16} /> Add question
      </Button>

      <Button disabled={!canSubmit} onClick={handleCreateGame}>
        Create game
      </Button>
    </div>
  );
}
