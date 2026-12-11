import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import type { LeaderboardEntry } from "../types";

export function Scoreboard({ entries, title = "Live scores" }: { entries: LeaderboardEntry[]; title?: string }) {
  return (
    <div className="w-full max-w-md rounded-xl border border-dangal-border bg-dangal-surface p-4">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/50">{title}</p>
      <ul className="flex flex-col gap-2">
        {entries.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between rounded-lg bg-dangal-surface2 px-3 py-2 text-sm"
          >
            <span className="flex items-center gap-2">
              <span className="w-5 text-white/40">#{e.rank}</span>
              {e.name}
            </span>
            <span className="font-mono font-bold text-dangal-gold">{e.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Leaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  const [first, ...rest] = entries;
  return (
    <div className="w-full max-w-xl">
      {first && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 flex flex-col items-center gap-2 rounded-2xl border border-dangal-gold/40 bg-gradient-to-b from-dangal-gold/10 to-transparent p-8 text-center"
        >
          <Crown className="text-dangal-gold" size={40} />
          <p className="text-sm uppercase tracking-widest text-dangal-gold/80">Winner</p>
          <h2 className="text-3xl font-extrabold">{first.name}</h2>
          <p className="font-mono text-xl text-dangal-gold">{first.score} pts</p>
        </motion.div>
      )}
      <ul className="flex flex-col gap-2">
        {rest.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between rounded-xl border border-dangal-border bg-dangal-surface2 px-4 py-3"
          >
            <span className="flex items-center gap-3">
              <span className="w-6 text-center font-bold text-white/40">#{e.rank}</span>
              {e.name}
            </span>
            <span className="font-mono font-bold text-dangal-gold">{e.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
