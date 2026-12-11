import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { auth, callables, ensureAnonymousAuth } from "../../lib/firebase";
import {
  useActiveQuestion,
  useGame,
  usePlayers,
  useServerTimeOffset,
  useMyLiveAnswer,
  useTeams,
} from "../../hooks/useGameState";
import { LoadingState, ErrorState, useToast } from "../../components/ui";
import { ConnectionStatus } from "../../components/GameWidgets";
import { CountdownTimer } from "../../components/CountdownTimer";
import { QuestionCard, AnswerOption } from "../../components/QuestionCard";
import { Leaderboard } from "../../components/Leaderboard";
import type { LeaderboardEntry, TeamLiveAnswer, IndividualLiveAnswer } from "../../types";

export default function PlayerGame() {
  const { gameId = "" } = useParams();
  const { push } = useToast();
  const [uid, setUid] = useState<string | null>(auth.currentUser?.uid ?? null);
  const [online, setOnline] = useState(navigator.onLine);
  const [finalEntries, setFinalEntries] = useState<LeaderboardEntry[] | null>(null);

  const { game, loading } = useGame(gameId);
  const teams = useTeams(gameId);
  const players = usePlayers(gameId);
  const serverOffset = useServerTimeOffset();
  const question = useActiveQuestion(gameId, game?.activeQuestionId ?? null);

  const me = uid ? players[uid] : undefined;
  const myTeam = me?.teamId ? teams[me.teamId] : undefined;
  const isTeam = game?.mode === "TEAM";
  const myAnswer = useMyLiveAnswer<TeamLiveAnswer | IndividualLiveAnswer>(
    gameId,
    game?.activeQuestionId ?? null,
    game?.mode,
    me?.teamId,
    uid
  );

  useEffect(() => {
    ensureAnonymousAuth().then((user) => setUid(user.uid));
  }, []);

  // Reconnect handling (spec §16 / §7): re-mark presence on load and when
  // the tab comes back online/foreground.
  useEffect(() => {
    if (!uid || !gameId) return;
    const reconnect = () => callables.reconnectPlayer({ gameId }).catch(() => undefined);
    reconnect();
    const onOnline = () => {
      setOnline(true);
      reconnect();
    };
    const onOffline = () => setOnline(false);
    const onVisible = () => document.visibilityState === "visible" && reconnect();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [uid, gameId]);

  useEffect(() => {
    if (game?.status === "FINISHED") {
      callables
        .getLeaderboard({ gameId })
        .then((res) => setFinalEntries((res.data as { entries: LeaderboardEntry[] }).entries))
        .catch(() => setFinalEntries([]));
    }
  }, [game?.status, gameId]);

  const [pendingOption, setPendingOption] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setPendingOption(null), [game?.activeQuestionId]);

  if (loading) return <LoadingState label="Connecting…" />;
  if (!game) return <ErrorState message="This game could not be found." />;

  async function submit(optionIndex: number) {
    if (!game?.activeQuestionId || submitting) return;
    setPendingOption(optionIndex);
    setSubmitting(true);
    try {
      const call = isTeam ? callables.submitTeamAnswer : callables.submitIndividualAnswer;
      const payload = isTeam
        ? { gameId, questionId: game.activeQuestionId, teamId: me?.teamId, selectedOption: optionIndex }
        : { gameId, questionId: game.activeQuestionId, selectedOption: optionIndex };
      const res = await call(payload);
      const data = res.data as { success: boolean; status: string };
      if (!data.success) {
        if (data.status === "TEAM_ALREADY_LOCKED") {
          push("Your team already answered this question.", "info");
        } else if (data.status === "PLAYER_ALREADY_ANSWERED") {
          push("You already answered this question.", "info");
        } else if (data.status === "QUESTION_EXPIRED") {
          push("Time's up — that answer wasn't in time.", "info");
        } else {
          push("Answer not accepted.", "error");
        }
      }
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not submit your answer.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  // -------- LOBBY --------
  if (game.status === "LOBBY") {
    return (
      <Shell online={online}>
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm uppercase tracking-widest text-dangal-gold">Waiting for host</p>
          <h1 className="text-2xl font-bold">{me?.displayName ?? "You"}</h1>
          {myTeam && <p className="text-white/60">Team: {myTeam.name}</p>}
          <p className="mt-4 text-white/40">The quiz will start automatically when the host begins.</p>
        </div>
      </Shell>
    );
  }

  // -------- FINISHED --------
  if (game.status === "FINISHED") {
    if (!finalEntries) return <LoadingState label="Calculating final results…" />;
    const myRank = finalEntries.find((e) => e.id === (isTeam ? me?.teamId : uid));
    return (
      <Shell online={online}>
        <Leaderboard entries={finalEntries} />
        {myRank && (
          <p className="mt-4 text-center text-white/60">
            Your {isTeam ? "team finished" : "score"}: #{myRank.rank} · {myRank.score} pts
          </p>
        )}
      </Shell>
    );
  }

  // -------- LIVE (question active / paused / between questions) --------
  if (!question) {
    return (
      <Shell online={online}>
        <LoadingState label={game.status === "PAUSED" ? "Quiz paused…" : "Waiting for next question…"} />
      </Shell>
    );
  }

  const now = Date.now() + serverOffset;
  const expired = game.questionEndsAt !== null && now >= game.questionEndsAt;
  const lockedByTeammate =
    isTeam &&
    myAnswer &&
    myAnswer.status !== "WAITING" &&
    (myAnswer as TeamLiveAnswer).answeredBy !== uid;

  return (
    <Shell online={online}>
      <div className="mb-4 flex items-center justify-between">
        <ConnectionStatus online={online} />
        <CountdownTimer endsAt={game.questionEndsAt} serverOffsetMs={serverOffset} />
      </div>
      <QuestionCard
        question={question}
        questionNumber={game.currentQuestionIndex + 1}
        totalQuestions={game.totalQuestions}
      >
        {lockedByTeammate && (
          <p className="mb-4 rounded-lg bg-dangal-violet/20 px-3 py-2 text-sm text-dangal-violet">
            Your team's answer is locked by {(myAnswer as TeamLiveAnswer).answeredByName}.
          </p>
        )}
        <div className="flex flex-col gap-3">
          {question.options.map((opt, i) => {
            const revealed = question.correctOptionIndex !== undefined;
            const mySelectedOption = myAnswer ? (myAnswer as TeamLiveAnswer).selectedOption : null;
            const isMySelection = pendingOption === i || mySelectedOption === i;
            const neverAnswered = !myAnswer || myAnswer.status === "WAITING";

            let state: React.ComponentProps<typeof AnswerOption>["state"] = "idle";
            if (revealed) {
              // Host has called endQuestion — safe to show real correctness
              // to everyone now, teammates included.
              if (i === question.correctOptionIndex) state = "correct";
              else if (isMySelection) state = "wrong";
              else state = "no-answer";
            } else if (lockedByTeammate) {
              // Someone else on my team already answered. Deliberately
              // neutral (no correct/wrong color) — see PublicQuestion's
              // correctOptionIndex doc comment for why.
              state = "locked-by-other";
            } else if (!neverAnswered) {
              // I'm the one who answered, pre-reveal: acknowledge the
              // selection without color-coding it right or wrong yet.
              state = isMySelection ? "selected-pending" : "no-answer";
            } else if (expired) {
              state = "no-answer";
            }

            return (
              <AnswerOption
                key={i}
                index={i}
                text={opt}
                state={state}
                onSelect={() => submit(i)}
                lockedByName={
                  lockedByTeammate ? (myAnswer as TeamLiveAnswer).answeredByName : undefined
                }
              />
            );
          })}
        </div>
      </QuestionCard>
    </Shell>
  );
}

function Shell({ children, online }: { children: React.ReactNode; online: boolean }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-10">
      {children}
      <div className="fixed top-3 right-3 sm:hidden">
        <ConnectionStatus online={online} />
      </div>
    </div>
  );
}
