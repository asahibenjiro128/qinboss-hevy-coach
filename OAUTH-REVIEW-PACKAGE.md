# OAuth review package (copy-paste ready)

App name: QinBoss Hevy Coach
Category: Best AI & Agents
One-liner: Approval-first AI coach that detects workout plateaus and proposes routine changes the user must approve before anything is applied.

Scopes requested (minimal):
- read-workout: read recent workouts to detect plateaus
- read-routine: read the current routine to build a before/after proposal
- read-exercise: resolve exercise templates
- modify-routine: apply a routine change only after explicit user approval

Not requested: body measurements, modify-workout, social/follow data.

Data handling:
- OAuth server-side only, state anti-CSRF, authorization code single use
- Tokens encrypted at rest (AES-256-GCM vault), refresh rotation
- No selling data, no training models on user workout data
- Disconnect deletes tokens and cached workout data
- Audit log records proposal, approval/rejection, and applied change

Testing instructions for reviewers:
1. Connect a Hevy account with at least 4 sessions of the same exercise at a flat top weight.
2. Open the coach, review the proposal evidence and reasoning.
3. Reject once: routine must not change.
4. Approve once: routine changes once, audit log shows approved then applied.

Status note: OAuth app not registered yet, Hevy Pro not purchased yet, submission not sent yet.
