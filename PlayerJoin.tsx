import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Input, useToast } from "../../components/ui";
import { callables, ensureAnonymousAuth } from "../../lib/firebase";

export default function PlayerJoin() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const [displayName, setDisplayName] = useState("");
  const [gameCode, setGameCode] = useState(params.get("code")?.toUpperCase() ?? "");
  const [teamCode, setTeamCode] = useState("");
  const [needsTeamCode, setNeedsTeamCode] = useState(true);
  const [busy, setBusy] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await ensureAnonymousAuth();
      const result = await callables.joinGame({
        gameCode: gameCode.trim().toUpperCase(),
        displayName: displayName.trim(),
        teamCode: needsTeamCode ? teamCode.trim().toUpperCase() : undefined,
      });
      const { gameId } = result.data as { gameId: string };
      navigate(`/play/${gameId}`);
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not join the game.", "error");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleJoin}
        className="w-full max-w-sm rounded-2xl border border-dangal-border bg-dangal-surface p-8"
      >
        <h1 className="mb-1 text-2xl font-bold">Join the quiz</h1>
        <p className="mb-6 text-sm text-white/50">Enter your details to hop into the lobby.</p>
        <div className="flex flex-col gap-4">
          <Input
            label="Your name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Riya"
            required
            maxLength={24}
          />
          <Input
            label="Game code"
            value={gameCode}
            onChange={(e) => setGameCode(e.target.value.toUpperCase())}
            placeholder="e.g. 7F3K9Q"
            required
          />
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input
              type="checkbox"
              checked={needsTeamCode}
              onChange={(e) => setNeedsTeamCode(e.target.checked)}
            />
            This is a Team Battle (I have a team code)
          </label>
          {needsTeamCode && (
            <Input
              label="Team code"
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
              placeholder="e.g. QK4Z"
              required={needsTeamCode}
            />
          )}
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={busy}>
          {busy ? "Joining…" : "Join"}
        </Button>
      </form>
    </div>
  );
}
