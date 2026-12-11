import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Lock, LockOpen, Play, UserX } from "lucide-react";
import { Button, LoadingState, ErrorState, useToast } from "../../components/ui";
import { GameCodeDisplay, QRCodeDisplay, TeamCard, PlayerCard } from "../../components/GameWidgets";
import { useGame, usePlayers, useTeams } from "../../hooks/useGameState";
import { callables } from "../../lib/firebase";

export default function HostLobby() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const { game, loading } = useGame(gameId);
  const teams = useTeams(gameId);
  const players = usePlayers(gameId);
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingState label="Loading lobby…" />;
  if (!game) return <ErrorState message="Game not found." />;

  const joinUrl = `${window.location.origin}/join?code=${game.gameCode}`;
  const playerList = Object.values(players);
  const unassigned = playerList.filter((p) => !p.teamId);

  async function handleLock() {
    setBusy(true);
    try {
      await callables.lockLobby({ gameId, locked: !game!.lobbyLocked });
    } finally {
      setBusy(false);
    }
  }

  async function handleStart() {
    setBusy(true);
    try {
      await callables.startQuiz({ gameId });
      await callables.startQuestion({ gameId });
      navigate(`/host/dashboard/${gameId}`);
    } catch (err) {
      push(err instanceof Error ? err.message : "Could not start the quiz.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(playerId: string) {
    await callables.removePlayer({ gameId, playerId });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dangal-border bg-dangal-surface p-8 text-center">
        <p className="text-sm text-white/50">Share this game code</p>
        <GameCodeDisplay code={game.gameCode} />
        <QRCodeDisplay url={joinUrl} />
        <p className="break-all text-xs text-white/40">{joinUrl}</p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-dangal-border bg-dangal-surface px-5 py-3">
        <span className="text-sm text-white/60">
          {playerList.length} / {game.maxPlayers} players joined
        </span>
        <Button variant="secondary" onClick={handleLock} disabled={busy}>
          {game.lobbyLocked ? <LockOpen size={16} /> : <Lock size={16} />}
          {game.lobbyLocked ? "Unlock lobby" : "Lock lobby"}
        </Button>
      </div>

      {game.mode === "TEAM" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.values(teams).map((t) => (
            <TeamCard key={t.id} team={t} />
          ))}
        </div>
      )}

      {(game.mode === "INDIVIDUAL" ? playerList : unassigned).length > 0 && (
        <div className="rounded-2xl border border-dangal-border bg-dangal-surface p-4">
          <p className="mb-2 text-sm font-semibold text-white/60">
            {game.mode === "INDIVIDUAL" ? "Players" : "Players without a team"}
          </p>
          <div className="flex flex-col gap-2">
            {(game.mode === "INDIVIDUAL" ? playerList : unassigned).map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <div className="flex-1">
                  <PlayerCard player={p} />
                </div>
                <button
                  onClick={() => handleRemove(p.id)}
                  className="text-white/30 hover:text-red-400"
                  aria-label={`Remove ${p.displayName}`}
                >
                  <UserX size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button onClick={handleStart} disabled={busy || playerList.length === 0}>
        <Play size={18} /> Start quiz
      </Button>
    </div>
  );
}
