import { useNavigate } from "react-router-dom";
import { Shuffle, Users } from "lucide-react";
import { useHostDraft } from "../../lib/hostDraft";

export default function ModeSelect() {
  const navigate = useNavigate();
  const { update } = useHostDraft();

  function choose(mode: "TEAM" | "INDIVIDUAL") {
    update({ mode, teamNames: mode === "TEAM" ? ["Team A", "Team B"] : [] });
    navigate(mode === "TEAM" ? "/host/teams" : "/host/topic");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
      <h1 className="text-2xl font-bold">Choose a mode</h1>
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <ModeCard
          icon={<Users size={28} />}
          title="Team Battle"
          description="2–6 teams, up to 200 players. First answer per team locks it."
          onClick={() => choose("TEAM")}
        />
        <ModeCard
          icon={<Shuffle size={28} />}
          title="Random Players"
          description="No teams — up to 100 players compete individually."
          onClick={() => choose("INDIVIDUAL")}
        />
      </div>
    </div>
  );
}

function ModeCard({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-start gap-3 rounded-2xl border border-dangal-border bg-dangal-surface p-6 text-left transition hover:border-dangal-electric hover:shadow-glow"
    >
      <span className="text-dangal-violet">{icon}</span>
      <span className="text-lg font-semibold">{title}</span>
      <span className="text-sm text-white/50">{description}</span>
    </button>
  );
}
