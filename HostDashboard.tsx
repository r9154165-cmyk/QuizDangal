import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pause, Play, SkipForward, Square } from "lucide-react";
import { Button, LoadingState, ErrorState, useToast } from "../../components/ui";
import { CountdownTimer } from "../../components/CountdownTimer";
import { Scoreboard } from "../../components/Leaderboard";
import {
  useActiveQuestion,
  useGame,
  usePlayers,
  useServerTimeOffset,
  useTeamLiveAnswers,
  useTeams,
} from "../../hooks/useGameState";
import { callables } from "../../lib/firebase";
import type { LeaderboardEntry, TeamLiveAnswer, IndividualLiveAnswer } from "../../types";

export default function HostDashboard() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const { game, loading } = useGame(gameId);
  const teams = useTeams(gameId);
  const players = usePlayers(gameId);
  const serverOffset = useServerTimeOffset();
  const question = useActiveQuestion(gameId, game?.activeQuestionId ?? null);
  const liveAnswers = useTeamLiveAnswers(gameId, game?.activeQuestionId ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (game?.status === "FINISHED") navigate(`/host/results/${gameId}`);
  }, [game?.status, gameId, navigate]);

  if (loading) return <LoadingState label="Loading dashboard…" />;
  if (!game) return <ErrorState message="Game not found." />;

  const isTeam = game.mode === "TEAM";
  const teamAnswers = isTeam ? (liveAnswers as Record<string, TeamLiveAnswer>) : {};
  const individualAnswers = !isTeam
    ? ((liveAnswers as { players?: Record<string, IndividualLiveAnswer> }).players ?? {})
    : {};

  const scoreEntries: LeaderboardEntry[] = isTeam
    ? Object.values(teams)
        .map((t) => ({ id: t.id, name: t.name, score: t.score, rank: 0 }))
        .sort((a, b) => b.score - a.score)
        .map((e, i) => ({ ...e, rank: i + 1 }))
    : Object.values(players)
        .map((p) => ({ id: p.id, name: p.displayName, score: p.score, rank: 0 }))
        .sort((a, b) => b.score - a.score)
        .map((e, i) => ({ ...e, rank: i + 1 }));

  async function act(action: () => Promise<unknown>, label: string) {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      push(err instanceof Error ? err.message : `Could not ${label}.`, "error");
    } finally {
      setBusy(false);
    }
  }

  const answeredCount = isTeam
    ? Object.values(teamAnswers).filter((a) => a.status !== "WAITING").length
    : Object.values(individualAnswers).filter((a) => a.status !== "WAITING").length;
  const totalToAnswer = isTeam ? Object.keys(teams).length : Object.keys(players).length;

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">
          Question {game.currentQuestionIndex + 1} / {game.totalQuestions}
        </h1>
        <CountdownTimer endsAt={game.questionEndsAt} serverOffsetMs={serverOffset} />
      </div>

      {question && (
        <div className="rounded-2xl border border-dangal-border bg-dangal-surface p-6">
          <p className="text-lg font-semibold">{question.text}</p>
          <p className="mt-2 text-sm text-white/50">
            {answeredCount} / {totalToAnswer} {isTeam ? "teams" : "players"} answered
            {game.firstResponderTeamId && isTeam && (
              <> · First responder: {teams[game.firstResponderTeamId]?.name}</>
            )}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => act(() => callables.pauseQuiz({ gameId }), "pause")}
        >
          <Pause size={16} /> Pause
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => act(() => callables.resumeQuiz({ gameId }), "resume")}
        >
          <Play size={16} /> Resume
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => act(() => callables.endQuestion({ gameId }), "end question")}
        >
          <Square size={16} /> End question
        </Button>
        <Button disabled={busy} onClick={() => act(() => callables.nextQuestion({ gameId }), "advance")}>
          <SkipForward size={16} /> Next question
        </Button>
      </div>

      {isTeam ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.values(teams).map((t) => {
            const answer = teamAnswers[t.id];
            return (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-dangal-border bg-dangal-surface2 px-4 py-3"
              >
                <div>
                  <p className="font-semibold">{t.name}</p>
                  {answer?.answeredByName && (
                    <p className="text-xs text-white/50">Answered by {answer.answeredByName}</p>
                  )}
                </div>
                <StatusPill status={answer?.status ?? "WAITING"} />
              </div>
            );
          })}
        </div>
      ) : null}

      <Scoreboard entries={scoreEntries} title="Live leaderboard" />
    </div>
  );
}

function StatusPill({ status }: { status: TeamLiveAnswer["status"] }) {
  const styles: Record<string, string> = {
    WAITING: "bg-white/5 text-white/40",
    LOCKED: "bg-dangal-violet/30 text-dangal-violet",
    CORRECT: "bg-emerald-500/20 text-emerald-300",
    WRONG: "bg-red-500/20 text-red-300",
    NO_ANSWER: "bg-white/5 text-white/30",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}>{status}</span>;
}
