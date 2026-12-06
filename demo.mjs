import { replay } from './handoff.mjs';

const shared = [{ type:'start', at:0 }, { type:'tick', at:10_000 }];
const scenarios = {
  'late arrival': [...shared, { type:'arrived', at:30_000, attempt:1 }],
  'silent transfer': [...shared, { type:'tick', at:60_000 }, { type:'start', at:60_001 }],
  'failed transfer and retry': [...shared, { type:'failed', at:15_000, attempt:1 },
    { type:'start', at:16_000 }, { type:'arrived', at:17_000, attempt:1 },
    { type:'arrived', at:18_000, attempt:2 }],
};
for (const [name,events] of Object.entries(scenarios)) {
  const result=replay(events);
  console.log('\n'+name);
  console.table(result.trace.map(({event,phase,effects})=>({
    ms:event.at, event:event.type, phase, effect:effects.map(x=>x.type).join(', ') || '—'
  })));
}
