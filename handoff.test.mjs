import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialState, replay, step } from './handoff.mjs';

const E = (type, at, attempt) => ({ type, at, ...(attempt === undefined ? {} : { attempt }) });
const fx = (r) => r.trace.flatMap(x => x.effects.map(e => e.type));
const trio = [E('start',0), E('tick',10_000), E('tick',60_000)];

test('normal arrival issues one command and no delay notice', () => {
  const r = replay([E('start',0), E('arrived',450,1), E('tick',100_000)]);
  assert.equal(r.state.phase,'arrived');
  assert.deepEqual(fx(r),['request-transfer','show-arrival']);
});
test('repeated start while pending cannot issue duplicate commands', () => {
  assert.deepEqual(fx(replay([E('start',1), E('start',1), E('start',33)])),['request-transfer']);
});
test('one delay notice exactly at the threshold, with no retry allowed', () => {
  const r=replay([E('start',1_000),E('tick',10_999),E('tick',11_000),E('tick',12_000)]);
  assert.deepEqual(r.trace.map(x=>x.phase),['pending','pending','delayed','delayed']);
  assert.deepEqual(r.trace[2].effects,[{type:'show-delay',attempt:1,retryAllowed:false}]);
  assert.deepEqual(r.trace[3].effects,[]);
});
test('silence beyond one minute is uncertainty, not confirmed failure', () => {
  const r = replay([...trio,E('start',60_001)]);
  assert.equal(r.state.phase,'delayed');
  assert.deepEqual(fx(r),['request-transfer','show-delay']);
});
test('a late successful arrival remains valid after the notice', () => {
  const r = replay([...trio,E('arrived',60_001,1)]);
  assert.equal(r.state.phase,'arrived');
  assert.deepEqual(fx(r),['request-transfer','show-delay','show-arrival']);
});
test('confirmed failure enables one explicit retry with a new attempt ID', () => {
  const r = replay([E('start',0),E('failed',2,1),E('start',3),E('start',4)]);
  assert.equal(r.state.attempt,2);
  assert.equal(r.state.phase,'pending');
  assert.deepEqual(fx(r),['request-transfer','enable-retry','request-transfer']);
});
test('stale success from the prior attempt cannot finish a retry', () => {
  const r = replay([E('start',0),E('failed',2,1),E('start',3),E('arrived',4,1),E('arrived',6,2)]);
  assert.equal(r.trace[3].phase,'pending');
  assert.deepEqual(r.trace[3].effects,[]);
  assert.equal(r.state.phase,'arrived');
});
test('stale failure cannot reopen the retry control for the active attempt', () => {
  const r = replay([E('start',0),E('failed',1,1),E('start',2),E('failed',3,1)]);
  assert.equal(r.state.phase,'pending');
  assert.deepEqual(r.trace[3].effects,[]);
});
test('duplicate terminal callbacks are ignored', () => {
  const r = replay([E('start',0),E('arrived',5,1),E('arrived',5,1),E('failed',6,1)]);
  assert.deepEqual(fx(r),['request-transfer','show-arrival']);
});
test('clock goes backwards: reject rather than silently extending the timeout', () => {
  const {state} = step(initialState(),E('start',10));
  assert.throws(() => step(state,E('tick',9)),RangeError);
});
test('input state stays immutable', () => {
  const input = Object.freeze(initialState());
  step(input,E('start',0));
  assert.equal(input.phase,'idle');
});
test('fixed replay is deterministic and permits a custom notice threshold', () => {
  const input=[E('start',0),E('tick',8),E('tick',9),E('failed',11,1)];
  assert.deepEqual(replay(input,9),replay(input,9));
  assert.deepEqual(replay(input,9).trace.map(x=>x.phase),['pending','pending','delayed','failed']);
});
