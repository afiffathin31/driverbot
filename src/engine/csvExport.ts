import { CATEGORY_LABELS, REGIONS } from '../data/seedData';
import type { TicketRecord } from '../types/domain';
import type { ComputedMetrics } from './metricsAggregator';

export function escapeCsvCell(value: string | number | undefined | null): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildUsageReportCsv(
  metrics: ComputedMetrics,
  tickets: TicketRecord[],
  regionLabel: string,
  periodDays: number,
): string {
  const lines: string[] = [];

  lines.push(
    ['Laporan Penggunaan Driver Ops Chatbot', `Wilayah: ${regionLabel}`, `Periode: ${periodDays} Hari`]
      .map(escapeCsvCell)
      .join(','),
  );
  lines.push('');

  lines.push(['RINGKASAN KPI', 'NILAI'].map(escapeCsvCell).join(','));
  lines.push(['Total Percakapan', metrics.totalChats].map(escapeCsvCell).join(','));
  lines.push(['Diselesaikan Bot Otomatis', metrics.botResolved].map(escapeCsvCell).join(','));
  lines.push(['Auto-Resolution Rate (%)', metrics.autoResolutionRate].map(escapeCsvCell).join(','));
  lines.push(['Rata-rata First Response Time (detik)', metrics.avgFrtSeconds].map(escapeCsvCell).join(','));
  lines.push(['Follow-up Terkirim', metrics.followUpsSent].map(escapeCsvCell).join(','));
  lines.push(['Follow-up Response Rate (%)', metrics.followUpResponseRate].map(escapeCsvCell).join(','));
  lines.push(['Kepatuhan SLA (%)', metrics.slaCompliancePct].map(escapeCsvCell).join(','));
  lines.push(['Skor CSAT Driver (1-5)', metrics.avgCsat].map(escapeCsvCell).join(','));
  lines.push('');

  lines.push(
    [
      'Wilayah',
      'Kurir Aktif',
      'Total Percakapan',
      'Auto-Resolved',
      'Auto-Res (%)',
      'Eskalasi',
      'FRT (detik)',
      'SLA Aktual (%)',
      'Target SLA (%)',
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  for (const r of metrics.regionBreakdown) {
    lines.push(
      [
        r.name,
        r.activeDrivers,
        r.totalChats,
        r.botResolved,
        r.autoResolutionRate,
        r.escalated,
        r.avgFrtSeconds,
        r.slaCompliancePct,
        r.slaTargetPct,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  lines.push('');

  lines.push(
    [
      'ID Tiket',
      'Driver',
      'Wilayah',
      'Hub',
      'Kategori',
      'Prioritas',
      'Status',
      'Penangan',
      'SLA',
      'FRT (detik)',
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  for (const t of tickets) {
    lines.push(
      [
        t.id,
        t.driverName,
        REGIONS[t.region].name,
        t.hub,
        CATEGORY_LABELS[t.category],
        t.priority,
        t.status,
        t.assignedAgent || t.handledBy,
        t.slaStatus,
        t.firstResponseSeconds,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  return `\uFEFF${lines.join('\r\n')}`;
}
