import { Play, Sparkles, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function PitchGuideBanner() {
  const open = useAppStore((s) => s.pitchGuideOpen);
  const setOpen = useAppStore((s) => s.setPitchGuideOpen);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const startQuickScenario = useAppStore((s) => s.startQuickScenario);
  const advanceSimulatedClock = useAppStore((s) => s.advanceSimulatedClock);

  if (!open) return null;

  return (
    <div className="no-print border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Alur Demo Pitching 4 Pilar: </span>
            <span>Uji chat COD di Simulator → Edit pesan di Flow Builder → Majukan waktu Follow-up → Ambil alih di Inbox.</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => startQuickScenario('flow-cod')}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            <Play className="h-3 w-3 text-emerald-600" />
            1. Demo Chat COD
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('flows')}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            2. Flow Builder
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveNav('automation');
              advanceSimulatedClock(15);
            }}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            3. Picu Follow-up (+15m)
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('tracking')}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            4. Agent Takeover
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ml-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Sembunyikan panduan demo"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
