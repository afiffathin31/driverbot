import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  FastForward,
  Headset,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_LABELS, REGIONS } from '../data/seedData';
import { computeMetrics } from '../engine/metricsAggregator';
import { useAppStore } from '../store/useAppStore';
import {
  formatNumberId,
  formatTimeWib,
  getPriorityMeta,
  getStatusMeta,
} from '../utils/formatters';

export function DashboardPage() {
  const dailyUsage = useAppStore((s) => s.dailyUsage);
  const tickets = useAppStore((s) => s.tickets);
  const followUpJobs = useAppStore((s) => s.followUpJobs);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const setRegionFilter = useAppStore((s) => s.setRegionFilter);
  const branding = useAppStore((s) => s.branding);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const setSelectedTrackingTicketId = useAppStore((s) => s.setSelectedTrackingTicketId);
  const advanceSimulatedClock = useAppStore((s) => s.advanceSimulatedClock);

  const metrics = useMemo(
    () => computeMetrics(dailyUsage, tickets, followUpJobs, regionFilter, 14),
    [dailyUsage, tickets, followUpJobs, regionFilter],
  );

  const recentTickets = useMemo(
    () =>
      tickets
        .filter((t) => regionFilter === 'ALL' || t.region === regionFilter)
        .slice(0, 6),
    [tickets, regionFilter],
  );

  const nextScheduledJob = useMemo(
    () =>
      followUpJobs.find(
        (j) =>
          j.status === 'SCHEDULED' &&
          (regionFilter === 'ALL' || j.region === regionFilter),
      ),
    [followUpJobs, regionFilter],
  );

  const regionTitle =
    regionFilter === 'ALL' ? 'Nasional (6 Wilayah)' : REGIONS[regionFilter].name;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Super Admin Dashboard — Driver Ops Nationwide
          </h1>
          <p className="text-sm text-slate-600">
            Pemantauan layanan chatbot kurir real-time untuk cakupan{' '}
            <span className="font-semibold text-slate-800">{regionTitle}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => advanceSimulatedClock(15)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50"
          >
            <FastForward className="h-3.5 w-3.5 text-amber-600" />
            Majukan Waktu +15m
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('reports')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-xs"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Lihat Usage Reports
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Percakapan (14 Hari)
            </span>
            <MessageSquare className="h-4 w-4 text-slate-400" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
            {formatNumberId(metrics.totalChats)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
            <Truck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="tabular-nums font-medium">
              {formatNumberId(metrics.activeDrivers)} kurir aktif
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Auto-Resolution Rate
            </span>
            <Bot className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
            {metrics.autoResolutionRate}%
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="tabular-nums font-medium">
              {formatNumberId(metrics.botResolved)} selesai oleh bot
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Rata-rata First Response (FRT)
            </span>
            <Clock className="h-4 w-4 text-sky-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
            {metrics.avgFrtSeconds} dtk
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              CSAT {metrics.avgCsat}/5.0
            </span>
            <span className="text-slate-300">|</span>
            <span className="tabular-nums">SLA {metrics.slaCompliancePct}%</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Eskalasi Aktif & Antrean Follow-up
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
            {metrics.activeEscalations}{' '}
            <span className="text-sm font-medium text-slate-500">eskalasi</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="tabular-nums font-medium text-amber-700">
              {metrics.pendingFollowUps} follow-up terjadwal
            </span>
            <button
              type="button"
              onClick={() => setActiveNav('tracking')}
              className="font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Buka Inbox
            </button>
          </div>
        </div>
      </div>

      {/* Main Analytics Row: Trend Chart + Nationwide Interactive Region Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Daily Volume Trend */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Tren Percakapan Harian vs Otomasi Bot
              </h2>
              <p className="text-xs text-slate-500">
                14 hari terakhir — terupdate otomatis dari percakapan Simulator Driver
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                Total Chat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
                Selesai Bot
              </span>
            </div>
          </div>

          <div className="h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={metrics.dailySeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="totalChats"
                  name="Total Percakapan"
                  stroke="#64748B"
                  strokeWidth={2}
                  fill="#E2E8F0"
                  fillOpacity={0.45}
                />
                <Area
                  type="monotone"
                  dataKey="botResolved"
                  name="Diselesaikan Bot"
                  stroke="#0F766E"
                  strokeWidth={2}
                  fill="#99F6E4"
                  fillOpacity={0.45}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Interactive Nationwide 6-Region Distribution */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Cakupan Operasional Nationwide (6 Wilayah)
              </h2>
              <p className="text-xs text-slate-500">
                Klik wilayah untuk memfilter seluruh dashboard
              </p>
            </div>
            {regionFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setRegionFilter('ALL')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Reset Nasional
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {metrics.regionBreakdown.map((reg) => {
              const selected = regionFilter === reg.region;
              const slaHealthy = reg.slaCompliancePct >= reg.slaTargetPct;
              return (
                <button
                  key={reg.region}
                  type="button"
                  onClick={() =>
                    setRegionFilter(selected ? 'ALL' : reg.region)
                  }
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0"
                        style={
                          selected
                            ? { color: 'var(--accent-primary)' }
                            : { color: '#64748B' }
                        }
                      />
                      <span className="truncate text-xs font-bold text-slate-900">
                        {reg.name}
                      </span>
                    </div>
                    <span
                      className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        slaHealthy
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      SLA {reg.slaCompliancePct}%
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="tabular-nums">
                      {formatNumberId(reg.activeDrivers)} kurir •{' '}
                      {formatNumberId(reg.totalChats)} chat
                    </span>
                    <span className="tabular-nums font-semibold text-slate-800">
                      Bot {reg.autoResolutionRate}%
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, reg.autoResolutionRate)}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Live Ticket Feed + Platform Health & Next Scheduled Follow-up */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Aktivitas Percakapan & Eskalasi Terbaru
              </h2>
              <p className="text-xs text-slate-500">
                Klik baris percakapan untuk membuka detail atau melakukan Agent Takeover
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('tracking')}
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Semua Tiket
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-semibold">Tiket</th>
                  <th className="pb-2 font-semibold">Kurir & Hub</th>
                  <th className="pb-2 font-semibold">Kategori</th>
                  <th className="pb-2 font-semibold">Prioritas</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 text-right font-semibold">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTickets.map((t) => {
                  const statusMeta = getStatusMeta(t.status);
                  const priorityMeta = getPriorityMeta(t.priority);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => {
                        setSelectedTrackingTicketId(t.id);
                        setActiveNav('tracking');
                      }}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="py-2.5 pr-2">
                        <span className="font-mono-code font-semibold text-slate-900">
                          {t.id}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <div className="font-semibold text-slate-900">{t.driverName}</div>
                        <div className="text-[11px] text-slate-500">
                          {t.hub} ({REGIONS[t.region].shortName})
                        </div>
                      </td>
                      <td className="py-2.5 pr-2 text-slate-700">
                        {CATEGORY_LABELS[t.category]}
                      </td>
                      <td className="py-2.5 pr-2">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityMeta.classes}`}
                        >
                          {priorityMeta.label}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.classes}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="tabular-nums py-2.5 text-right text-slate-500">
                        {formatTimeWib(t.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4 lg:col-span-4">
          {/* Platform Health */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Kesehatan Infrastruktur Bot
              </h2>
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Kanal WhatsApp Cloud</dt>
                <dd className="font-semibold text-emerald-700">Terhubung (99.98% Uptime)</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Mode Agent Bot</dt>
                <dd className="font-semibold text-slate-900">
                  {branding.botActive ? 'Aktif 24/7' : 'Dijeda Manual'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Auto-Assign Regional</dt>
                <dd className="font-semibold text-slate-900">
                  {branding.autoAssign ? 'Aktif' : 'Nonaktif'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Follow-up Terkirim</dt>
                <dd className="tabular-nums font-semibold text-slate-900">
                  {formatNumberId(metrics.followUpsSent)} ({metrics.followUpResponseRate}% direspons)
                </dd>
              </div>
            </dl>
          </div>

          {/* Next Scheduled Follow-up Action */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Antrean Follow-up Terdekat
              </h2>
              <Headset className="h-4 w-4 text-amber-600" />
            </div>
            {nextScheduledJob ? (
              <div className="mt-3 space-y-2.5">
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                    <span>{nextScheduledJob.driverName}</span>
                    <span className="tabular-nums text-amber-800">
                      Jatuh tempo {formatTimeWib(nextScheduledJob.dueAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {nextScheduledJob.ruleName} • {nextScheduledJob.hub}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => advanceSimulatedClock(15)}
                    className="flex-1 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    Majukan Waktu +15m
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav('automation')}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Kelola
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                Semua antrean follow-up sudah dikirim atau diselesaikan.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
