/**
 * Clean-room reference model. Logical time is injected by the caller.
 * No transport, engine, filesystem, credentials, or network dependencies.
 */
export function initialState() {
  return { phase: 'idle', attempt: 0, startedAt: null, lastAt: 0 };
}

const ACTIVE = new Set(['pending', 'delayed']);
const OUTCOMES = new Set(['arrived', 'failed']);

export function step(state, event, noticeAfterMs = 10_000) {
  if (!Number.isSafeInteger(noticeAfterMs) || noticeAfterMs < 1)
    throw new RangeError('noticeAfterMs must be a positive integer');
  if (!Number.isSafeInteger(event.at) || event.at < state.lastAt)
    throw new RangeError('event time must be a nondecreasing integer');

  const s = { ...state, lastAt: event.at };
  const unchanged = { state: s, effects: [] };
  if (event.type === 'start') {
    if (s.phase !== 'idle' && s.phase !== 'failed') return unchanged;
    const attempt = s.attempt + 1;
    return {
      state: { ...s, phase: 'pending', attempt, startedAt: event.at },
      effects: [{ type: 'request-transfer', attempt }],
    };
  }
  if (event.type === 'tick') {
    if (s.phase !== 'pending' || event.at - s.startedAt < noticeAfterMs)
      return unchanged;
    return {
      state: { ...s, phase: 'delayed' },
      effects: [{ type: 'show-delay', attempt: s.attempt, retryAllowed: false }],
    };
  }
  if (OUTCOMES.has(event.type)) {
    if (!ACTIVE.has(s.phase) || event.attempt !== s.attempt) return unchanged;
    return {
      state: { ...s, phase: event.type },
      effects: [{ type: event.type === 'arrived' ? 'show-arrival' : 'enable-retry', attempt: s.attempt }],
    };
  }
  throw new TypeError('unknown event type');
}

export function replay(events, noticeAfterMs) {
  let state = initialState();
  const trace = [];
  for (const event of events) {
    const next = step(state, event, noticeAfterMs);
    state = next.state;
    trace.push({ event, phase: state.phase, effects: next.effects });
  }
  return { state, trace };
}
