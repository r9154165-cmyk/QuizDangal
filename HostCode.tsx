import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input } from "../../components/ui";
import { useHostDraft } from "../../lib/hostDraft";
import { ensureAnonymousAuth } from "../../lib/firebase";

// The secret code itself is never validated on the client — it's only
// carried to createGame, which calls assertValidHostCode() against a
// server-side secret (functions/src/auth.ts). A wrong code here still makes
// it to the server and comes back as a permission-denied error; we don't
// pretend to know the right answer client-side.
export default function HostCode() {
  const navigate = useNavigate();
  const { update } = useHostDraft();
  const [hostCode, setHostCode] = useState("");
  const [hostName, setHostName] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await ensureAnonymousAuth();
      update({ hostCode, hostName: hostName.trim() || "Host" });
      navigate("/host/mode");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleContinue}
        className="w-full max-w-sm rounded-2xl border border-dangal-border bg-dangal-surface p-8"
      >
        <h1 className="mb-1 text-2xl font-bold">Host sign-in</h1>
        <p className="mb-6 text-sm text-white/50">Enter your host code to create a game.</p>
        <div className="flex flex-col gap-4">
          <Input
            label="Your name"
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            placeholder="e.g. Mr. Sharma"
            required
          />
          <Input
            label="Host code"
            type="password"
            value={hostCode}
            onChange={(e) => setHostCode(e.target.value)}
            placeholder="Secret host code"
            required
          />
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={busy}>
          {busy ? "Signing in…" : "Continue"}
        </Button>
      </form>
    </div>
  );
}
