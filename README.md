# QinBoss Hevy Coach

Approval-first AI coach for Hevy Labs. The agent reads workouts, detects a plateau, and proposes a routine change with evidence and reasoning. **Nothing is applied before the user presses Approve.** Every decision is written to an audit log.

Status: local skeleton with sample data, tests 5/5 passing. Hevy OAuth app registration, Hevy Pro, and submission are not done yet. Deadline: 17 Jan 2027 14:59 WIB (16 Jan 2027 23:59 PST).

## Run the demo (Node >= 20, zero dependencies)
```bash
npm test
npm run demo
npm start   # http://localhost:3000
```

## How it works
1. Read recent workouts for an exercise.
2. Detect a plateau: best estimated 1RM flat across 4 sessions at the same top weight, RPE near 10.
3. Propose a conservative change with before/after sets, evidence, reasoning, confidence, and risks.
4. Wait. The routine does not change while the proposal is pending.
5. On Approve, apply once and record approved + applied audit events. On Reject, lock the proposal.

## Safety
- Server-side OAuth design, minimal scopes, token vault AES-256-GCM, webhook HMAC.
- No selling user data, no training models on user workout data.
- Not medical advice.

## Layout
- `src/coach.js` plateau detection and proposal
- `src/store.js` pending/approved/rejected/applied state machine and audit log
- `src/hevy-client.js` OAuth, token vault, webhook verification
- `src/server.js` demo web UI and skeleton endpoints
- `docs/` technical plan, OAuth design, privacy draft, checklist

Official sources: https://www.hevyapp.com/labs/rules/ and https://developers.hevy.com/
