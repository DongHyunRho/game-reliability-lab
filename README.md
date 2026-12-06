# Game Reliability Lab

**A playable game is not enough. A release candidate needs a way to prove what worked, isolate what failed, and show that a change did not break the rest.**

I'm DongHyun Rho, an independent game builder. This lab shows how I turn player-reported failures into reproducible tests, with evidence that separates a simulated pass from a real-device pass. My games and their original code and designs are private. The demo here is a new, standalone teaching example with fictional inputs and deliberately unrelated timings.

## Start here: try to break a handoff

A fictional co-op session moves a player from a lobby to a match. The service does not respond in time. Should the UI retry? **Not yet:** a slow success and a confirmed failure are different outcomes. The model makes the uncertainty visible, accepts a valid late result, and allows a retry only after explicit failure. A stale reply cannot complete the new attempt.

```sh
node --test
node demo.mjs
```

Use Node.js 20+; no build step, dependencies, API credentials, network access, game assets, or engine. The repository includes **12 deterministic tests** and three example traces. [Read the technical case study](CASE_STUDY.md).

| Example | What the observer can verify |
| --- | --- |
| Delayed success | One delay notice, then a valid arrival |
| Silent transfer | Still uncertain after the threshold; no duplicate transfer |
| Confirmed failure and retry | A new attempt is allowed, and stale callbacks are ignored |

## Evidence from private work

- **Regression replay:** I compared two prototype revisions against the same synthetic input sequence (687 input events over 1,881 simulated frames). This checks whether the scripted path and outcomes changed; it does not measure human feel, audio, or device latency.
- **Failure investigation:** I confirmed a prolonged pending state in a modeled handoff branch, then added diagnostics to distinguish stages of the transition without changing the gameplay behavior. Production root cause and live-server resolution were not established by that test.
- **Scope:** This public lab demonstrates the method. It does not contain proprietary implementation, design documentation, unpublished assets, private logs, or links to any of those materials.

## Next experiment with Grok Build

Use Grok Build as an independent reviewer of the synthetic handoff lab: propose overlooked event orderings, explain the failure mode, and supply a test that distinguishes a real issue from a plausible story. I'll check each proposal against a fixed suite, record accepted tests and false alarms, and share anonymized examples when they reveal a repeatable issue. This is a planned experiment, not an existing integration. [Read the evaluation plan](GROK_EVALUATION.md).
