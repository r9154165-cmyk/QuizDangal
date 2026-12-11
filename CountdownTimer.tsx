import { useEffect, useState } from "react";

/**
 * Purely a visual countdown. `questionEndsAt` comes from the server
 * (games/{gameId}/questionEndsAt) — this component never decides whether an
 * answer is valid; Cloud Functions do that against their own Date.now().
 * See gameLogic.ts / spec §8: "Frontend countdown is only a visual display."
 */
export function CountdownTimer({
  endsAt,
  serverOffsetMs = 0,
  onExpire,
}: {
  endsAt: number | null;
  /** Difference between server clock and this device's clock, if known (ms). */
  serverOffsetMs?: number;
  onExpire?: () => void;
}) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    endsAt ? Math.max(0, endsAt - (Date.now() + serverOffsetMs)) : 0
  );

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const remaining = Math.max(0, endsAt - (Date.now() + serverOffsetMs));
      setRemainingMs(remaining);
      if (remaining <= 0 && onExpire) onExpire();
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [endsAt, serverOffsetMs, onExpire]);

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const isUrgent = totalSeconds <= 10;

  return (
    <div
      role="timer"
      aria-label={`${totalSeconds} seconds remaining`}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xl font-bold tabular-nums ${
        isUrgent
          ? "border-red-500/60 bg-red-950/40 text-red-300 animate-pulse"
          : "border-dangal-border bg-dangal-surface2 text-dangal-gold"
      }`}
    >
      {String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:
      {String(totalSeconds % 60).padStart(2, "0")}
    </div>
  );
}
