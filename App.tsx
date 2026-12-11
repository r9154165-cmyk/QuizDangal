import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import HostCode from "./pages/host/HostCode";
import ModeSelect from "./pages/host/ModeSelect";
import TeamSetup from "./pages/host/TeamSetup";
import TopicSelect from "./pages/host/TopicSelect";
import QuestionBuilder from "./pages/host/QuestionBuilder";
import HostLobby from "./pages/host/HostLobby";
import HostDashboard from "./pages/host/HostDashboard";
import FinalResults from "./pages/host/FinalResults";
import PlayerJoin from "./pages/player/PlayerJoin";
import PlayerGame from "./pages/player/PlayerGame";
import { HostDraftProvider } from "./lib/hostDraft";

export default function App() {
  return (
    <div className="min-h-screen w-full">
      <Routes>
        <Route path="/" element={<Landing />} />

        {/* Host flow — shares one HostDraftProvider across every /host/* step */}
        <Route
          path="/host/*"
          element={
            <HostDraftProvider>
              <Routes>
                <Route path="" element={<HostCode />} />
                <Route path="mode" element={<ModeSelect />} />
                <Route path="teams" element={<TeamSetup />} />
                <Route path="topic" element={<TopicSelect />} />
                <Route path="questions" element={<QuestionBuilder />} />
                <Route path="lobby/:gameId" element={<HostLobby />} />
                <Route path="dashboard/:gameId" element={<HostDashboard />} />
                <Route path="results/:gameId" element={<FinalResults />} />
              </Routes>
            </HostDraftProvider>
          }
        />

        {/* Player flow */}
        <Route path="/join" element={<PlayerJoin />} />
        <Route path="/play/:gameId" element={<PlayerGame />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
