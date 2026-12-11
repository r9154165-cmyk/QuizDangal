# QuizDangal — Implementation Plan

## 0. Environment note (read first)
This repository was empty, so a new project was created per the spec's fallback:
**React + TypeScript + Vite + Tailwind CSS + Firebase**.

The build sandbox this was written in has **no network access**, so `npm install`
could not be run here, and therefore `npm run lint` / `typecheck` / `test` / `build`
could not be executed in this environment either. Every file is hand-written and
self-consistent, but you must run the install + verification commands yourself
(exact commands are in README.md) before trusting a green build. This is called
out again in the final report — the app is **not** being claimed as verified-green
because that step physically could not run here.

## 1. Architecture
- **Frontend**: Vite + React 18 + TypeScript (strict) + Tailwind. Client-side router
  (`react-router-dom`) with a Host flow and a Player flow.
- **Realtime state**: Firebase Realtime Database (matches the spec's data model,
  which is RTDB-shaped: `games/{gameId}/...`). Chosen over Firestore because the
  spec's paths, presence model, and server-timestamp needs map directly to RTDB.
- **Trusted logic**: Firebase Cloud Functions (callable functions), using
  `firebase-admin` + RTDB **transactions** for the answer-locking algorithm, so
  the "first accepted write wins" rule is enforced atomically server-side, not
  via security rules alone.
- **Auth**: Firebase Anonymous Auth for players; the host session is a normal
  anonymous-auth user gated by a secret code checked in a callable function
  (never trust a client-side "isHost" flag).
- **Security**: `database.rules.json` restricts direct client writes to
  presence/heartbeat fields only. All score/answer/state mutations happen in
  Cloud Functions using the Admin SDK, which bypasses rules by design — so rules
  are the second layer, functions are the first and primary layer.

## 2. Milestones (see README "Status" table for what's done vs scaffolded)
1. Repo inspection + shell + routing + shared types — **done**
2. Host: secret code, mode select, team setup, question builder — **done**
3. Game/team/code generation, share link, QR — **done**
4. Player join flow, lobby, presence, capacity — **done**
5. Synchronized question delivery, server timer — **done**
6. Atomic answer locking (team + individual), trusted scoring — **done, most detailed part**
7. Host controls, live leaderboard, final results — **done**
8. Security rules, reconnect states, edge cases — **done for the ones listed in §16 of the spec**
9. Automated tests, QA report, lint/typecheck/build — **tests written; cannot execute (no network); see README**

## 2b. Added later: AI-generated questions by topic
Host flow now has a topic-select step between team setup and the question builder: pick a school
class (6–12) + subject, or a competitive exam (UPSC / NEET / JEE), a question count and difficulty.
A new `generateQuestions` Cloud Function (host-code gated, same as `createGame`) asks Claude for
strict-JSON MCQs, validates them with the exact same `validateQuestionShape()` a hand-typed question
uses, and returns a draft — nothing is persisted until the host reviews/edits it in the existing
QuestionBuilder and clicks "Create game" (`addQuestions`, unchanged). Pure prompt/response-parsing
logic is unit-tested; the live call to api.anthropic.com is not (no network in this sandbox).

## 3. What "done" means here
Given the size of this spec (200+ discrete requirements), "done" means: the
code path exists, is wired end-to-end, and matches the exact algorithm in the
brief. It does **not** mean it has been run against a live Firebase project —
you'll need your own Firebase project + `.env` to actually play a game. The
locking algorithm (§4/§12 of the brief) is the part with the highest correctness
bar, so it's implemented as pure, independently unit-testable functions
(`functions/src/gameLogic.ts`) wrapped by a thin transaction handler
(`functions/src/index.ts`), so the core rule can be verified without an emulator.
