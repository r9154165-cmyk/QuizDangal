# QA Report

Legend: **Executed** = actually run in the build sandbox. **Not run** = written/reasoned only.
Environment had no network: `npm install`, lint, frontend typecheck, `vite build`, Firebase emulators
could NOT be run. Executed: `tsc --strict` on functions/src/{types,gameLogic,questions}.ts and the
14 tests in functions/src/__tests__/gameLogic.test.ts via `tsx` with a tiny vitest shim (not real vitest).

| # | Test case | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | Team first-answer locking (Sneha) | Girls locked, answeredBy=Sneha | as expected | PASS (executed, pure logic) |
| 2 | Same-team simultaneous (both orderings) | one accepted, other ABORT, no overwrite | as expected | PASS (pure logic only; real RTDB contention not run) |
| 3 | Opposite-team simultaneous | both teams accepted independently | as expected | PASS (pure logic) |
| 4 | Correct = +2 | pointsAwarded 2 | 2 | PASS |
| 5 | Wrong = +0, still locks | 0, retry aborted | as expected | PASS |
| 6 | No-answer on expiry | NO_ANSWER, 0 pts | implemented in endQuestion | NOT RUN |
| 7 | Second submission rejected | TEAM_ALREADY_LOCKED | ABORT in logic; mapping in handler | PASS (logic) / handler NOT RUN |
| 8 | Question progression | advance to N questions then FINISHED | implemented | NOT RUN |
| 9 | Capacity limits 200/100 | rejected when full | transaction in joinGame | NOT RUN |
| 10 | Invalid game/team codes | not-found error | implemented | NOT RUN |
| 11 | Host-only permissions | permission-denied | requireHost on all host callables | NOT RUN |
| 12 | Reconnection | presence restored | reconnectPlayer + online/visibility hooks | NOT RUN |
| 13 | Duplicate tabs | same uid, idempotent join | implemented | NOT RUN |
| 14 | Fake score protection | client can't write score | rules `.write:false` + functions | NOT RUN (rules not tested with emulator) |
| 15 | Final leaderboard ordering | sorted desc | getLeaderboard | NOT RUN |
| 16 | Lobby locking | join rejected | joinGame checks | NOT RUN |
| 17 | Host refresh | state restored from RTDB | design only | NOT RUN |
| 18 | Timer expiration | QUESTION_EXPIRED | PASS in preflightCheck; in-transaction re-check NOT RUN |
| 19 | First responder tracking | first team only | PASS (logic) |
| 20 | No first-responder bonus | points unaffected | PASS (logic) |

## AI question generation
| Item | Status |
|---|---|
| Prompt builder produces correct count/subject | PASS (executed, pure logic) |
| JSON response parser: valid input | PASS (executed) |
| JSON response parser: strips ```json fence | PASS (executed) |
| JSON response parser: rejects invalid JSON / wrong shape / bad option count / out-of-range correctOptionIndex | PASS (executed) |
| JSON response parser: trims over-delivery, errors on under-delivery | PASS (executed) |
| Course catalog lookup (`getCourse`) | PASS (executed) |
| `generateQuestions` gated by HOST_SECRET_CODE | implemented (assertValidHostCode reused) | NOT RUN |
| Actual call to Anthropic API | NOT RUN — no network in this sandbox |
| Generated draft flows into QuestionBuilder for host edit before persistence | implemented | NOT RUN (needs browser) |

## Remaining limitations / not yet done
- Everything marked NOT RUN needs Firebase emulator integration tests.
- Frontend: not typechecked/linted/built; likely needs small fixes on first `npm run typecheck`.
- Idempotent `finalizeQuestion` guard written but not run (host double-press / next-without-end).
- Several spec items only partially covered: image upload (URL only), quiz title field, "results shown per host settings", player "answer submitted"/result as separate screens (merged into one state machine), team/player management screen (in lobby only), abuse rate limiting.
- **Per the spec's own rule, this must NOT be called production-ready** until items above are verified.
