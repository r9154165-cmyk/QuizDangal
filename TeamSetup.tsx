import { useNavigate } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { Button, Input } from "../../components/ui";
import { useHostDraft } from "../../lib/hostDraft";

const MIN_TEAMS = 2;
const MAX_TEAMS = 6;

export default function TeamSetup() {
  const navigate = useNavigate();
  const { draft, update } = useHostDraft();

  function setCount(count: number) {
    const bounded = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, count));
    const next = [...draft.teamNames];
    while (next.length < bounded) next.push(`Team ${String.fromCharCode(65 + next.length)}`);
    while (next.length > bounded) next.pop();
    update({ teamNames: next });
  }

  function setName(index: number, name: string) {
    const next = [...draft.teamNames];
    next[index] = name;
    update({ teamNames: next });
  }

  const trimmed = draft.teamNames.map((n) => n.trim());
  const hasEmpty = trimmed.some((n) => n.length === 0);
  const hasDuplicate = new Set(trimmed.map((n) => n.toLowerCase())).size !== trimmed.length;
  const canContinue = !hasEmpty && !hasDuplicate;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-dangal-border bg-dangal-surface p-8">
        <h1 className="mb-1 text-2xl font-bold">Set up teams</h1>
        <p className="mb-6 text-sm text-white/50">Choose between 2 and 6 teams and name each one.</p>

        <div className="mb-6 flex items-center justify-between">
          <span className="text-sm text-white/60">Number of teams</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCount(draft.teamNames.length - 1)}
              disabled={draft.teamNames.length <= MIN_TEAMS}
              className="rounded-full bg-dangal-surface2 p-2 disabled:opacity-30"
              aria-label="Fewer teams"
            >
              <Minus size={16} />
            </button>
            <span className="w-6 text-center font-bold">{draft.teamNames.length}</span>
            <button
              onClick={() => setCount(draft.teamNames.length + 1)}
              disabled={draft.teamNames.length >= MAX_TEAMS}
              className="rounded-full bg-dangal-surface2 p-2 disabled:opacity-30"
              aria-label="More teams"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {draft.teamNames.map((name, i) => (
            <Input
              key={i}
              value={name}
              onChange={(e) => setName(i, e.target.value)}
              placeholder={`Team ${i + 1} name`}
              error={
                trimmed[i].length === 0
                  ? "Required"
                  : hasDuplicate && trimmed.filter((n) => n === trimmed[i]).length > 1
                  ? "Duplicate name"
                  : undefined
              }
            />
          ))}
        </div>

        <Button className="mt-6 w-full" disabled={!canContinue} onClick={() => navigate("/host/topic")}>
          Continue
        </Button>
      </div>
    </div>
  );
}
