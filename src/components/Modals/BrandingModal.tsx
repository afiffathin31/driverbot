import { Check, Palette, X } from 'lucide-react';
import { ACCENT_PRESETS } from '../../data/brandingPresets';
import { useAppStore } from '../../store/useAppStore';
import type { AccentPreset } from '../../types/domain';

export function BrandingModal() {
  const open = useAppStore((s) => s.brandingModalOpen);
  const setOpen = useAppStore((s) => s.setBrandingModalOpen);
  const branding = useAppStore((s) => s.branding);
  const updateBranding = useAppStore((s) => s.updateBranding);

  if (!open) return null;

  const presets = Object.values(ACCENT_PRESETS);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="branding-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Palette className="h-4 w-4" />
            </div>
            <div>
              <h2 id="branding-modal-title" className="text-base font-semibold text-slate-900">
                Pengaturan White-Label & Branding Demo
              </h2>
              <p className="text-xs text-slate-500">
                Sesuaikan nama perusahaan, identitas bot, dan warna aksen untuk pitching klien.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Tutup modal branding"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label
              htmlFor="brand-company-name"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Nama Perusahaan / Calon Klien
            </label>
            <input
              id="brand-company-name"
              type="text"
              value={branding.companyName}
              onChange={(e) => updateBranding({ companyName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[var(--accent-primary)] focus:outline-none"
              placeholder="Contoh: PT Logistik Nusantara Tbk"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="brand-bot-name"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Nama Agent Bot
              </label>
              <input
                id="brand-bot-name"
                type="text"
                value={branding.botName}
                onChange={(e) => updateBranding({ botName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[var(--accent-primary)] focus:outline-none"
                placeholder="NusaBot Driver Assist"
              />
            </div>

            <div>
              <label
                htmlFor="brand-bot-phone"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Nomor WhatsApp Resmi
              </label>
              <input
                id="brand-bot-phone"
                type="text"
                value={branding.botPhone}
                onChange={(e) => updateBranding({ botPhone: e.target.value })}
                className="font-mono-code w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-700">
              Tema Warna Aksen Dashboard
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {presets.map((preset) => {
                const active = branding.accentPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateBranding({ accentPreset: preset.id as AccentPreset })
                    }
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          {preset.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {preset.description}
                        </div>
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 text-slate-900" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 rounded-b-xl">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Terapkan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
