import { useNavigate } from "react-router-dom";
import { Trophy, Users2, Zap } from "lucide-react";
import { Button } from "../components/ui";

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div>
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
          Quiz<span className="text-dangal-gold">Dangal</span>
        </h1>
        <p className="mt-3 max-w-md text-white/60">
          Real-time classroom quiz battles. Team vs team, or every player for themselves.
        </p>
      </div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
        <Feature icon={<Zap size={22} />} label="Live synced questions" />
        <Feature icon={<Users2 size={22} />} label="Up to 200 players" />
        <Feature icon={<Trophy size={22} />} label="Instant leaderboard" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => navigate("/host")}>Host a game</Button>
        <Button variant="secondary" onClick={() => navigate("/join")}>
          Join a game
        </Button>
      </div>
    </div>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dangal-border bg-dangal-surface p-4">
      <span className="text-dangal-violet">{icon}</span>
      <span className="text-sm text-white/70">{label}</span>
    </div>
  );
}
