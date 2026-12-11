import { QRCodeSVG } from "qrcode.react";
import { Copy, Users, Wifi, WifiOff } from "lucide-react";
import { useToast } from "./ui";
import type { Player, Team } from "../types";

export function GameCodeDisplay({ code }: { code: string }) {
  const { push } = useToast();
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(code).catch(() => undefined);
        push("Game code copied", "success");
      }}
      className="group flex items-center gap-3 rounded-xl border border-dangal-border bg-dangal-surface2 px-6 py-4"
      title="Copy game code"
    >
      <span className="font-mono text-3xl font-extrabold tracking-[0.3em] text-dangal-gold">{code}</span>
      <Copy size={18} className="text-white/40 group-hover:text-white" />
    </button>
  );
}

export function QRCodeDisplay({ url, size = 180 }: { url: string; size?: number }) {
  return (
    <div className="rounded-xl bg-white p-3">
      <QRCodeSVG value={url} size={size} />
    </div>
  );
}

export function TeamCard({ team, isLocked }: { team: Team; isLocked?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-dangal-border bg-dangal-surface2 px-4 py-3">
      <div>
        <p className="font-semibold">{team.name}</p>
        <p className="text-xs text-white/50">
          Code: <span className="font-mono">{team.joinCode}</span> · {team.memberCount} member
          {team.memberCount === 1 ? "" : "s"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {isLocked !== undefined && (
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${
              isLocked ? "bg-dangal-violet/30 text-dangal-violet" : "bg-white/5 text-white/40"
            }`}
          >
            {isLocked ? "Answered" : "Waiting"}
          </span>
        )}
        <span className="text-lg font-bold text-dangal-gold">{team.score}</span>
      </div>
    </div>
  );
}

export function PlayerCard({ player }: { player: Player }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-dangal-border bg-dangal-surface2/60 px-3 py-2 text-sm">
      <span className="flex items-center gap-2">
        {player.isOnline ? (
          <Wifi size={14} className="text-emerald-400" />
        ) : (
          <WifiOff size={14} className="text-white/30" />
        )}
        {player.displayName}
      </span>
      <span className="font-mono text-white/60">{player.score}</span>
    </div>
  );
}

export function ConnectionStatus({ online }: { online: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
        online ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"
      }`}
    >
      {online ? <Wifi size={12} /> : <WifiOff size={12} />}
      {online ? "Connected" : "Reconnecting…"}
    </div>
  );
}

export function TeamMemberCount({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-white/50">
      <Users size={12} /> {count}
    </span>
  );
}
