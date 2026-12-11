# QuizDangal

Real-time classroom quiz battles (Team Battle up to 200 players / Random Individual up to 100).
Stack: React + TypeScript + Vite + Tailwind, Firebase Auth (anonymous), Realtime Database,
Cloud Functions (trusted scoring/locking), Hosting.

> **Status:** code is complete for the flows below but has **not been run against a live Firebase
> project or a full `npm install` toolchain** (built in a sandbox with no network). Only the pure
> locking logic was executed (see QA_REPORT.md). Run the verification steps below before use.

## Install
```bash
npm install
npm --prefix functions install
```

## Firebase setup
1. Create a Firebase project; enable **Authentication → Anonymous**, **Realtime Database**, **Functions** (Blaze plan), **Hosting**.
2. `cp .firebaserc.example .firebaserc` and set your project id.
3. `cp .env.example .env.local` and fill the `VITE_FIREBASE_*` values (App Check site key optional locally; enable reCAPTCHA v3 App Check + enforcement in production).
4. Set secrets (never in source):
   ```
   firebase functions:secrets:set HOST_SECRET_CODE
   firebase functions:secrets:set ANTHROPIC_API_KEY
   ```
   `ANTHROPIC_API_KEY` powers AI question generation (see below); the app still works without it if
   the host just clicks "Skip — I'll write questions myself" on the topic-select screen.
5. Deploy rules + functions: `firebase deploy --only database,functions`

## Local development (emulators)
```bash
npm --prefix functions run build
firebase emulators:start            # auth, database, functions, hosting UI
npm run dev                         # Vite on :5173
```
For emulator secrets create `functions/.secret.local` with `HOST_SECRET_CODE=yourcode`.
Note: `src/lib/firebase.ts` does not yet call `connect*Emulator`; add those calls for
`localhost` if you want the web app to talk to emulators.

## Verify
```bash
npm run typecheck && npm run lint && npm run build
npm --prefix functions run build && npm --prefix functions run lint
npm --prefix functions test         # locking / scoring / preflight unit tests
```

## Deploy

### Option A — Vercel (frontend) + Firebase (backend)
This is the recommended split: Vercel hosts the React app; Firebase still runs Auth, Realtime
Database and Cloud Functions (Vercel cannot run those). `vercel.json` is already set up
(`framework: vite`, `outputDirectory: dist`, SPA rewrites for react-router).

1. Deploy the backend first (rules + functions), same as before:
   ```
   firebase deploy --only database,functions
   ```
2. Push this repo to GitHub/GitLab/Bitbucket and import it in Vercel, or deploy straight from the CLI:
   ```
   npm i -g vercel
   vercel        # first time: link/create the project
   vercel --prod
   ```
3. In the Vercel project → **Settings → Environment Variables**, add every `VITE_FIREBASE_*` key from
   `.env.example` (Production **and** Preview). Vite bakes these in at build time, so they must exist
   *before* the Vercel build runs, not just in your local `.env.local`.
4. `ANTHROPIC_API_KEY` and `HOST_SECRET_CODE` are **Cloud Functions secrets**, not Vercel env vars —
   they never leave Firebase, so nothing to add on Vercel for those.
5. If Firebase **App Check** is enforced, add your Vercel domain (both the `*.vercel.app` preview
   domain and your production domain) to the allowed domains in the reCAPTCHA admin console and in
   Firebase Console → App Check, or requests from the deployed site will be rejected.
6. Callable Cloud Functions (`onCall`) handle CORS themselves, so calling them from a Vercel-hosted
   origin needs no extra CORS setup.

### Option B — everything on Firebase
`npm run build && firebase deploy` (uses the `hosting` block already in `firebase.json`).


## AI question generation
Host flow now has a topic-select step (`src/pages/host/TopicSelect.tsx`) between team setup and the
question builder: pick a school class (6–12, five subjects each) or a competitive exam (UPSC, NEET,
JEE — general studies/CSAT/biology/physics/chemistry/maths as applicable), a question count (1–25)
and difficulty, then "Generate with AI". The `generateQuestions` Cloud Function
(functions/src/index.ts + aiQuestions.ts + topics.ts):
- is gated by the same `HOST_SECRET_CODE` as `createGame` (an anonymous player must not be able to
  spend API credits by calling it),
- calls the Anthropic Messages API server-side with a prompt asking for strict JSON only,
- parses and validates the response with the exact same `validateQuestionShape()` a hand-typed
  question goes through, trims to the requested count, and errors clearly if the model returns too
  few usable questions,
- returns a **draft only** — nothing is written to the database yet. The host lands on
  `QuestionBuilder` with the draft pre-filled, can edit/delete/add questions exactly like the manual
  flow, and `addQuestions` persists it at "Create game" time, same as always.
Pure prompt-building/response-parsing logic is unit-tested (`functions/src/__tests__/aiQuestions.test.ts`,
`topics.test.ts`) without needing an API key. The actual `fetch()` call to Anthropic is **not**
exercised by any test here (no network in this sandbox) — verify it manually against a real key.

## How answer locking works
`submitTeamAnswer` (functions/src/index.ts) runs preflight checks (auth, game LIVE, active
question, server time < `questionEndsAt`, valid option, player belongs to team), then an RTDB
**transaction** on `liveAnswers/{questionId}/{teamId}` using `decideTeamAnswer`
(functions/src/gameLogic.ts): if the node is no longer `WAITING` the transaction aborts and the
caller gets `TEAM_ALREADY_LOCKED`; otherwise the first write records answeredBy/selectedOption/
server time/correctness/points. A second transaction sets `firstResponderTeamId` only if empty.
Teams are independent nodes, so one team locking never blocks another. Time is `Date.now()` on the
Cloud Function, never the client.

## Known limitations (AI generation)
- The `fetch` call to `api.anthropic.com` has never actually been executed — verify manually.
- No retry/backoff on a transient API failure; the host just sees an error and can click Generate again.
- No per-host rate limit beyond Firebase's own quotas — a host could hammer Generate repeatedly.
- Frontend and functions keep two hand-synced copies of the course catalog (`src/lib/topics.ts` /
  `functions/src/topics.ts`); adding a course means editing both.

## Known limitations
- Not exercised end-to-end against Firebase/emulators; multi-client race behaviour relies on RTDB
  transaction semantics and is unit-tested only at the pure-function level.
- `isCorrect` is stored on the team's live-answer node so teammates' clients *can* read it; the UI
  hides it until reveal, but a determined teammate could inspect the network. Other teams cannot read it (rules).
- Scoring is finalized once per question (`scoredQuestions/{id}` transaction) by End question, Next question or Finish, so double-presses don't double-score. Not exercised against a live DB.
- Rate limiting relies on App Check + Firebase quotas only; no custom limiter.
- Player disconnect presence uses heartbeat calls, not `onDisconnect`.
- Host refresh works (state is in RTDB) but the host must be the same anonymous auth user.
- Duplicate display names are allowed. Team-change-after-join, lobby removal of teams, and image upload (URL only) are minimal.
- No frontend component tests are included.
