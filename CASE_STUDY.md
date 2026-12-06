# Case study: a delayed handoff is not a failed handoff

## The player problem

The player has pressed Start, but the next screen has not appeared. A system that stays silent looks frozen. A system that automatically sends another request can create duplicate work if the first transfer is still live. This public example isolates that design trade-off without reproducing any production system.

## The decision

| State | Player sees | What the reference model permits |
| --- | --- | --- |
| Pending | Request began | Do not issue a second request |
| Delayed | The outcome is not yet known | Report delay once; accept the valid result |
| Failed | The service confirmed failure | Enable one new attempt after an explicit click |
| Arrived | The next session is ready | Ignore repeated and stale notifications |

A local attempt number distinguishes old replies from current ones. A logical clock makes boundary cases deterministic. The model emits data describing what the host should do; it does not perform that action. In the example, 10 seconds is a synthetic display threshold, not an engine timeout.

## What is and is not established

**Verified here:** the pure state model, exact timing boundaries, deterministic replay, late success, explicit failure/retry, and stale callback isolation. Run `node --test` and `node demo.mjs`.

**Not verified here:** actual network delivery, service-side idempotency, concurrent processes, real-device input latency, or commercial game behavior. For a real deployment, add a transport adapter with authorized request IDs and measure both ends of the transition before enabling any recovery behavior.

For employers and collaborators: the point is not an elaborate loader. It is turning an ambiguous report into a failure that can be observed, reproduced, and used to reject a bad fix.
