import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '../../data/seedData';
import {
  advanceClockAndProcessJobs,
  markFollowUpResponded,
  triggerJobImmediately,
} from '../followUpScheduler';

describe('followUpScheduler', () => {
  const baseNowIso = '2026-12-01T10:00:00.000Z';

  it('sends due follow-up messages when clock advances +15 minutes and escalates overdue ones', () => {
    const seed = createInitialSeedState(baseNowIso);

    // Advance +15m: FU-701, FU-702, FU-703 are due at +10..+12m -> should become SENT
    const plus15Iso = '2026-12-01T10:15:00.000Z';
    const after15 = advanceClockAndProcessJobs(
      seed.followUpJobs,
      seed.tickets,
      seed.followUpRules,
      plus15Iso,
      seed.branding.botName,
    );

    expect(after15.sentCount).toBe(3);
    const tkt9041 = after15.tickets.find((t) => t.id === 'TKT-9041');
    expect(tkt9041?.messages.some((m) => m.isFollowUp)).toBe(true);

    // Advance another +35m (now 10:50): FU-701 escalateAt (10:15 + 30m = 10:45) and FU-704 escalateAt (10:19) should escalate
    const plus50Iso = '2026-12-01T10:50:00.000Z';
    const after50 = advanceClockAndProcessJobs(
      after15.jobs,
      after15.tickets,
      seed.followUpRules,
      plus50Iso,
      seed.branding.botName,
    );

    expect(after50.escalatedCount).toBeGreaterThanOrEqual(2);
    const escalatedTkt = after50.tickets.find((t) => t.id === 'TKT-9041');
    expect(escalatedTkt?.status).toBe('ESCALATED');
    expect(escalatedTkt?.handledBy).toBe('AGENT');
  });

  it('triggers a scheduled job immediately via Picu Sekarang', () => {
    const seed = createInitialSeedState(baseNowIso);
    const res = triggerJobImmediately(
      'FU-701',
      seed.followUpJobs,
      seed.tickets,
      seed.followUpRules,
      baseNowIso,
    );
    expect(res.triggered).toBe(true);
    expect(res.jobs.find((j) => j.id === 'FU-701')?.status).toBe('SENT');
    expect(res.tickets.find((t) => t.id === 'TKT-9041')?.messages.at(-1)?.isFollowUp).toBe(true);
  });

  it('marks active follow-up jobs as RESPONDED when driver replies', () => {
    const seed = createInitialSeedState(baseNowIso);
    const updated = markFollowUpResponded('TKT-9051', seed.followUpJobs);
    expect(updated.find((j) => j.id === 'FU-704')?.status).toBe('RESPONDED');
  });
});
