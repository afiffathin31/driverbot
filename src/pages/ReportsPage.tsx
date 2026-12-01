import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Printer,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { REGIONS } from '../data/seedData';
import { buildUsageReportCsv } from '../engine/csvExport';
import { computeMetrics } from '../engine/metricsAggregator';
import { useAppStore } from '../store/useAppStore';
import { formatNumberId } from '../utils/formatters';

export function ReportsPage() {
  const dailyUsage = useAppStore((s) => s.dailyUsage);
  const tickets = useAppStore((s) => s.tickets);
  const followUpJobs = useAppStore((s) => s.followUpJobs);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const branding = useAppStore((s) => s.branding);
  const addToast = useAppStore((s) => s.addToast);

  const [periodDays, setPeriodDays] = useState<7 | 14 | 30>(30);

  const metrics = useMemo(
    () => computeMetrics(dailyUsage, tickets, followUpJobs, regionFilter, periodDays),
    [dailyUsage, tickets, followUpJobs, regionFilter, periodDays],
  );

  const filteredTickets = useMemo(
    () =>
      tickets.filter((t) => regionFilter === 'ALL' || t.region === regionFilter),
    [tickets, regionFilter],
  );

  const regionLabel =
    regionFilter === 'ALL' ? 'Nasional (6 Wilayah)' : REGIONS[regionFilter].name;

  const handleExportCsv = () => {
    const csv = buildUsageReportCsv(metrics, filteredTickets, regionLabel, periodDays);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `driverbot-usage-report-${periodDays}d.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast(`Laporan CSV (${periodDays} hari) berhasil diunduh.`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Header & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Pelaporan Penggunaan & Kinerja SLA (Usage Reports)
          </h1>
          <p className="text-sm text-slate-600">
            {branding.companyName} • Cakupan: <strong>{regionLabel}</strong> • Periode{' '}
            {periodDays} hari terakhir
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setPeriodDays(days)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  periodDays === days
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                style={
                  periodDays === days
                    ? { backgroundColor: 'var(--accent-primary)' }
                    : undefined
                }
              >
                {days} Hari
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak / PDF
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Volume Percakapan</span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <div className="tabular-nums mt-1.5 text-2xl font-bold text-slate-900">
            {formatNumberId(metrics.totalChats)}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {formatNumberId(metrics.followUpsSent)} follow-up otomatis terkirim
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Efisiensi Otomasi Bot</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-1.5 text-2xl font-bold text-slate-900">
            {metrics.autoResolutionRate}%
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {formatNumberId(metrics.escalatedCount)} tiket dieskalasi ke Ops Agent
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Kepatuhan SLA & Respons Follow-up</span>
            <Clock className="h-4 w-4 text-sky-600" />
          </div>
          <div className="tabular-nums mt-1.5 text-2xl font-bold text-slate-900">
            {metrics.slaCompliancePct}%
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Follow-up direspons: {metrics.followUpResponseRate}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Kepuasan Driver (CSAT)</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          </div>
          <div className="tabular-nums mt-1.5 text-2xl font-bold text-slate-900">
            {metrics.avgCsat} / 5.0
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Rata-rata respons awal {metrics.avgFrtSeconds} detik
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">
            Volume Harian: Selesai Otomatis Bot vs Eskalasi Agen
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Distribusi harian percakapan kurir ({periodDays} hari)
          </p>
          <div className="h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.dailySeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="botResolved"
                  name="Selesai Bot"
                  stackId="a"
                  fill="#0F766E"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="escalated"
                  name="Eskalasi Agen"
                  stackId="a"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-sm font-bold text-slate-900">
            Distribusi Kategori Kendala Driver
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Proporsi topik kendala yang masuk ke chatbot
          </p>
          <div className="space-y-3">
            {metrics.categoryBreakdown.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{cat.label}</span>
                  <span className="tabular-nums text-slate-600">
                    {formatNumberId(cat.count)} ({cat.sharePct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, cat.sharePct * 2.2)}%`,
                      backgroundColor: 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Nationwide Regional SLA Table & Hub Leaderboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <h2 className="mb-3 text-sm font-bold text-slate-900">
            Performa SLA & Otomasi per Wilayah Nationwide
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-semibold">Wilayah</th>
                  <th className="pb-2 text-right font-semibold">Kurir Aktif</th>
                  <th className="pb-2 text-right font-semibold">Total Chat</th>
                  <th className="pb-2 text-right font-semibold">Bot Auto-Res</th>
                  <th className="pb-2 text-right font-semibold">FRT</th>
                  <th className="pb-2 text-right font-semibold">SLA Aktual / Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.regionBreakdown.map((reg) => {
                  const pass = reg.slaCompliancePct >= reg.slaTargetPct;
                  return (
                    <tr key={reg.region} className="hover:bg-slate-50">
                      <td className="py-2.5 font-semibold text-slate-900">
                        {reg.name}
                      </td>
                      <td className="tabular-nums py-2.5 text-right text-slate-700">
                        {formatNumberId(reg.activeDrivers)}
                      </td>
                      <td className="tabular-nums py-2.5 text-right font-semibold text-slate-900">
                        {formatNumberId(reg.totalChats)}
                      </td>
                      <td className="tabular-nums py-2.5 text-right text-emerald-700 font-semibold">
                        {reg.autoResolutionRate}%
                      </td>
                      <td className="tabular-nums py-2.5 text-right text-slate-700">
                        {reg.avgFrtSeconds} dtk
                      </td>
                      <td className="tabular-nums py-2.5 text-right">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            pass
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {reg.slaCompliancePct}% / {reg.slaTargetPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <h2 className="mb-3 text-sm font-bold text-slate-900">
            Hub Operasional Teraktif (Tiket Live)
          </h2>
          <div className="space-y-2.5">
            {metrics.hubLeaderboard.slice(0, 6).map((hub) => (
              <div
                key={hub.hub}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">{hub.hub}</div>
                  <div className="text-[11px] text-slate-500">{hub.regionName}</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-slate-900">{hub.ticketsCount} tiket</div>
                  <div className="text-[11px] text-slate-500">FRT {hub.avgFrtSeconds}s</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
