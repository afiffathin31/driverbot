import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '../../data/seedData';
import { buildUsageReportCsv, escapeCsvCell } from '../csvExport';
import { computeMetrics } from '../metricsAggregator';

describe('metricsAggregator & csvExport', () => {
  const baseNowIso = '2026-12-01T10:00:00.000Z';

  it('computes nationwide and regional metrics accurately and reflects live tickets', () => {
    const seed = createInitialSeedState(baseNowIso);
    const national = computeMetrics(seed.dailyUsage, seed.tickets, seed.followUpJobs, 'ALL', 30);
    const jabo = computeMetrics(
      seed.dailyUsage,
      seed.tickets,
      seed.followUpJobs,
      'JABODETABEK',
      30,
    );

    expect(national.totalChats).toBeGreaterThan(15000);
    expect(national.regionBreakdown).toHaveLength(6);
    expect(national.dailySeries).toHaveLength(30);
    expect(jabo.totalChats).toBeLessThan(national.totalChats);
    expect(jabo.activeDrivers).toBe(420);

    // Adding a live ticket increments totalChats immediately
    const clonedTickets = [...seed.tickets, { ...seed.tickets[0], id: 'TKT-LIVE-999' }];
    const updatedNational = computeMetrics(
      seed.dailyUsage,
      clonedTickets,
      seed.followUpJobs,
      'ALL',
      30,
    );
    expect(updatedNational.totalChats).toBe(national.totalChats + 1);
  });

  it('escapes CSV values properly and outputs UTF-8 BOM', () => {
    expect(escapeCsvCell('Hub "Cakung", Jakarta')).toBe('"Hub ""Cakung"", Jakarta"');
    const seed = createInitialSeedState(baseNowIso);
    const metrics = computeMetrics(seed.dailyUsage, seed.tickets, seed.followUpJobs, 'ALL', 7);
    const csv = buildUsageReportCsv(metrics, seed.tickets, 'Semua Wilayah', 7);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Total Percakapan');
    expect(csv).toContain('Jabodetabek');
  });
});
