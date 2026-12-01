import type { ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  Clock,
  GitBranch,
  Inbox,
  LayoutDashboard,
  MapPin,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { REGION_ORDER, REGIONS } from '../../data/seedData';
import { useAppStore } from '../../store/useAppStore';
import type { NavSection, RegionFilter } from '../../types/domain';
import { formatTimeWib } from '../../utils/formatters';
import { PitchGuideBanner } from './PitchGuideBanner';

interface NavItem {
  id: NavSection;
  label: string;
  sublabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Super Admin',
    sublabel: 'Ikhtisar Nasional',
    icon: LayoutDashboard,
  },
  {
    id: 'flows',
    label: 'Platform & Flow',
    sublabel: 'Setup & Alur Bot',
    icon: GitBranch,
  },
  {
    id: 'automation',
    label: 'Auto & Follow-up',
    sublabel: 'Otomasi & /Shortcode',
    icon: Zap,
  },
  {
    id: 'tracking',
    label: 'Response Inbox',
    sublabel: 'Pelacakan & Takeover',
    icon: Inbox,
  },
  {
    id: 'reports',
    label: 'Usage Reports',
    sublabel: 'Laporan & Ekspor',
    icon: BarChart3,
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const activeNav = useAppStore((s) => s.activeNav);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const setRegionFilter = useAppStore((s) => s.setRegionFilter);
  const simulatorOpen = useAppStore((s) => s.simulatorOpen);
  const setSimulatorOpen = useAppStore((s) => s.setSimulatorOpen);
  const branding = useAppStore((s) => s.branding);
  const simulatedNow = useAppStore((s) => s.simulatedNow);
  const tickets = useAppStore((s) => s.tickets);
  const followUpJobs = useAppStore((s) => s.followUpJobs);
  const setBrandingModalOpen = useAppStore((s) => s.setBrandingModalOpen);
  const pitchGuideOpen = useAppStore((s) => s.pitchGuideOpen);
  const setPitchGuideOpen = useAppStore((s) => s.setPitchGuideOpen);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const escalatedCount = tickets.filter(
    (t) =>
      t.status === 'ESCALATED' &&
      (regionFilter === 'ALL' || t.region === regionFilter),
  ).length;
  const scheduledFollowUps = followUpJobs.filter(
    (j) =>
      j.status === 'SCHEDULED' &&
      (regionFilter === 'ALL' || j.region === regionFilter),
  ).length;

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold text-slate-900">
              {branding.companyName}
            </div>
            <div className="truncate text-xs text-slate-500">{branding.botName}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navigasi Utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            const badgeCount =
              item.id === 'tracking'
                ? escalatedCount
                : item.id === 'automation'
                  ? scheduledFollowUps
                  : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-primary-tint)',
                        boxShadow: 'inset 3px 0 0 var(--accent-primary)',
                      }
                    : undefined
                }
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={active ? { color: 'var(--accent-primary)' } : undefined}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-tight">{item.label}</div>
                  <div className="truncate text-[11px] text-slate-500">{item.sublabel}</div>
                </div>
                {badgeCount > 0 && (
                  <span
                    className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      item.id === 'tracking'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">Status Agent Bot</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  branding.botActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <Activity className="h-3 w-3" />
                {branding.botActive ? 'Online' : 'Dijeda'}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Cakupan: <span className="font-medium text-slate-700">6 Wilayah Nasional</span>
            </p>
            <p className="font-mono-code mt-0.5 text-[11px] text-slate-500">
              {branding.botPhone}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2 sm:px-6">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 lg:hidden">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Bot className="h-4 w-4" />
                </div>
                <span className="hidden max-w-[140px] truncate text-sm font-bold text-slate-900 md:inline">
                  {branding.companyName}
                </span>
              </div>

              {/* Mobile Nav Select */}
              <select
                aria-label="Pilih menu halaman"
                value={activeNav}
                onChange={(e) => setActiveNav(e.target.value as NavSection)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 lg:hidden"
              >
                {NAV_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              {/* Nationwide Region Filter */}
              <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 sm:flex">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <label
                  htmlFor="region-filter"
                  className="hidden text-xs font-medium text-slate-600 xl:inline"
                >
                  Wilayah:
                </label>
                <select
                  id="region-filter"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
                  className="max-w-[155px] bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:max-w-none"
                >
                  <option value="ALL">Nasional (6 Wilayah)</option>
                  {REGION_ORDER.map((rId) => (
                    <option key={rId} value={rId}>
                      {REGIONS[rId].name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Simulated Clock Pill */}
              <div
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 xl:flex"
                title="Jam simulasi untuk pengujian follow-up otomatis"
              >
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-500">Jam Demo:</span>
                <span className="tabular-nums font-semibold text-slate-900">
                  {formatTimeWib(simulatedNow)} WIB
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {!pitchGuideOpen && (
                <button
                  type="button"
                  onClick={() => setPitchGuideOpen(true)}
                  className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:inline-flex"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Panduan Demo
                </button>
              )}

              <button
                type="button"
                onClick={() => setBrandingModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                title="Ubah branding perusahaan dan warna tema"
              >
                <Palette className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">White-Label</span>
              </button>

              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                title="Reset seluruh percakapan dan metrik demo ke awal"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Reset Demo</span>
              </button>

              <button
                type="button"
                onClick={() => setSimulatorOpen(!simulatorOpen)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>{simulatorOpen ? 'Tutup Simulator' : 'Simulator Driver'}</span>
              </button>
            </div>
          </div>
        </header>

        <PitchGuideBanner />

        <main className="print-only-full flex-1 px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
