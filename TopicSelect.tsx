import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, PenLine } from "lucide-react";
import { Button, Input, LoadingState, useToast } from "../../components/ui";
import { groupedCatalog } from "../../lib/topics";
import { useHostDraft } from "../../lib/hostDraft";
import { callables, isFirebaseConfigured } from "../../lib/firebase";
import type { GeneratedQuestion } from "../../types";

const groups = groupedCatalog();

export default function TopicSelect() {
  const navigate = useNavigate();
  const { push } = useToast();
  const { draft, update } = useHostDraft();

  const [courseId, setCourseId] = useState<string>(groups[0]?.courses[0]?.id ?? "");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [generating, setGenerating] = useState(false);

  async function handleGenerate() {
    if (!isFirebaseConfigured) {
      push(
        "No Firebase project is configured yet — add your .env values before generating questions.",
        "error"
      );
      return;
    }
    setGenerating(true);
    try {
      const res = await callables.generateQuestions({
        hostCode: draft.hostCode,
        courseId,
        count,
        difficulty,
      });
      const data = res.data as { questions: GeneratedQuestion[]; courseLabel: string };
      update({
        questions: data.questions.map((q) => ({
          text: q.text,
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          durationSeconds: q.durationSeconds,
          points: q.points,
        })),
        totalQuestions: data.questions.length,
        courseId,
        courseLabel: data.courseLabel,
      });
      push(`${data.questions.length} questions generated — review them before you go live.`, "success");
      navigate("/host/questions");
    } catch (err) {
      push(
        err instanceof Error ? err.message : "Could not generate questions. Try again or add them manually.",
        "error"
      );
    } finally {
      setGenerating(false);
    }
  }

  function handleSkip() {
    update({ courseId: null, courseLabel: null });
    navigate("/host/questions");
  }

  if (generating) return <LoadingState label="AI is writing your quiz questions…" />;

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-4 py-12">
      <div>
        <h1 className="text-2xl font-bold">Choose a topic</h1>
        <p className="text-sm text-white/50">
          Pick a class or a competitive exam and AI will write the MCQs for you. You can still edit
          every question afterward.
        </p>
      </div>

      <div className="rounded-2xl border border-dangal-border bg-dangal-surface p-6">
        <label className="mb-1.5 block text-sm font-medium text-white/70" htmlFor="course">
          Class / Course
        </label>
        <select
          id="course"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="mb-4 w-full rounded-lg border border-dangal-border bg-dangal-surface2 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-dangal-electric"
        >
          {groups.map((g) => (
            <optgroup key={g.groupLabel} label={g.groupLabel}>
              {g.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Number of questions"
            type="number"
            min={1}
            max={25}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(25, Number(e.target.value))))}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/70" htmlFor="difficulty">
              Difficulty
            </label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              className="w-full rounded-lg border border-dangal-border bg-dangal-surface2 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-dangal-electric"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <Button className="mt-6 w-full" onClick={handleGenerate}>
          <Sparkles size={18} /> Generate with AI
        </Button>
      </div>

      <Button variant="ghost" onClick={handleSkip}>
        <PenLine size={16} /> Skip — I'll write questions myself
      </Button>
    </div>
  );
}
