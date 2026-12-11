import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, LoadingState } from "../../components/ui";
import { Leaderboard } from "../../components/Leaderboard";
import { callables } from "../../lib/firebase";
import type { LeaderboardEntry } from "../../types";

export default function FinalResults() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    callables
      .getLeaderboard({ gameId })
      .then((res) => setEntries((res.data as { entries: LeaderboardEntry[] }).entries))
      .catch(() => setEntries([]));
  }, [gameId]);

  if (!entries) return <LoadingState label="Tallying final scores…" />;

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center gap-8 px-4 py-12">
      <h1 className="text-2xl font-bold">Final Results</h1>
      <Leaderboard entries={entries} />
      <Button variant="secondary" onClick={() => navigate("/")}>
        Back to home
      </Button>
    </div>
  );
}
