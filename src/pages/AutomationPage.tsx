import { useState } from 'react';
import {
  Clock,
  FastForward,
  MessageSquareText,
  Play,
  Plus,
  Send,
  Trash2,
  Zap,
} from 'lucide-react';
import { CATEGORY_LABELS, REGIONS } from '../data/seedData';
import { useAppStore } from '../store/useAppStore';
import type { AutoResponseTemplate, IssueCategory } from '../types/domain';
import {
  formatTimeWib,
  getCategoryBadgeClasses,
  getFollowUpStatusMeta,
} from '../utils/formatters';

export function AutomationPage() {
  const followUpRules = useAppStore((s) => s.followUpRules);
  const followUpJobs = useAppStore((s) => s.followUpJobs);
  const autoResponses = useAppStore((s) => s.autoResponses);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const simulatedNow = useAppStore((s) => s.simulatedNow);
  const updateFollowUpRule = useAppStore((s) => s.updateFollowUpRule);
  const advanceSimulatedClock = useAppStore((s) => s.advanceSimulatedClock);
  const triggerFollowUpNow = useAppStore((s) => s.triggerFollowUpNow);
  const addAutoResponse = useAppStore((s) => s.addAutoResponse);
  const updateAutoResponse = useAppStore((s) => s.updateAutoResponse);
  const deleteAutoResponse = useAppStore((s) => s.deleteAutoResponse);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const setSelectedTrackingTicketId = useAppStore((s) => s.setSelectedTrackingTicketId);

  const [subTab, setSubTab] = useState<'followup' | 'canned'>('followup');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newShortcode, setNewShortcode] = useState('');
  const [newCategory, setNewCategory] = useState<IssueCategory>('UMUM');
  const [newKeywords, setNewKeywords] = useState('');
  const [newResponseText, setNewResponseText] = useState('');

  const filteredJobs = followUpJobs.filter(
    (j) => regionFilter === 'ALL' || j.region === regionFilter,
  );

  const handleAddAutoResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newResponseText.trim()) return;
    const cleanShortcode = (newShortcode.trim() || newTitle.trim())
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-');
    const created: AutoResponseTemplate = {
      id: `ar-${Date.now()}`,
      title: newTitle.trim(),
      shortcode: cleanShortcode,
      category: newCategory,
      keywords: newKeywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean),
      responseText: newResponseText.trim(),
      enabled: true,
      hitCount: 0,
    };
    addAutoResponse(created);
    setShowAddForm(false);
    setNewTitle('');
    setNewShortcode('');
    setNewKeywords('');
    setNewResponseText('');
  };

  return (
    <div className="space-y-5">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Automated Responses & Follow-up Terotomasi
          </h1>
          <p className="text-sm text-slate-600">
            Atur pemicu tindak lanjut terjadwal dan balasan instan berbasis kata kunci atau{' '}
            <code className="font-mono-code rounded bg-slate-200/70 px-1 py-0.5 text-xs">/shortcode</code>.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setSubTab('followup')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              subTab === 'followup' ? 'text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
            style={
              subTab === 'followup'
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            <Clock className="h-3.5 w-3.5" />
            Aturan & Antrean Follow-up
          </button>
          <button
            type="button"
            onClick={() => setSubTab('canned')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              subTab === 'canned' ? 'text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
            style={
              subTab === 'canned'
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            <Zap className="h-3.5 w-3.5" />
            Automated / Canned Responses ({autoResponses.length})
          </button>
        </div>
      </div>

      {subTab === 'followup' ? (
        <div className="space-y-5">
          {/* Demo Clock Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Kontrol Waktu Simulasi Demo: {formatTimeWib(simulatedNow)} WIB
                </div>
                <p className="text-xs text-slate-600">
                  Gunakan tombol ini saat demo untuk memicu follow-up otomatis yang jatuh tempo tanpa menunggu waktu nyata.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => advanceSimulatedClock(15)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white shadow-xs"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <FastForward className="h-3.5 w-3.5" />
                Majukan Waktu +15 Menit
              </button>
              <button
                type="button"
                onClick={() => advanceSimulatedClock(30)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <FastForward className="h-3.5 w-3.5" />
                Majukan +30 Menit
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Follow-up Rules */}
            <section className="space-y-3 lg:col-span-5">
              <h2 className="text-sm font-bold text-slate-900">
                Aturan Follow-up Terotomasi ({followUpRules.length})
              </h2>
              {followUpRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{rule.name}</div>
                      <span
                        className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${getCategoryBadgeClasses(rule.category)}`}
                      >
                        {CATEGORY_LABELS[rule.category]}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={rule.enabled}
                      onClick={() =>
                        updateFollowUpRule(rule.id, { enabled: !rule.enabled })
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full ${
                        rule.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white ${
                          rule.enabled ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Kirim setelah (mnt)</span>
                      <input
                        type="number"
                        min={1}
                        max={240}
                        value={rule.delayMinutes}
                        onChange={(e) =>
                          updateFollowUpRule(rule.id, {
                            delayMinutes: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Eskalasi jika diam (mnt)</span>
                      <input
                        type="number"
                        min={5}
                        max={480}
                        value={rule.escalateAfterMinutes}
                        onChange={(e) =>
                          updateFollowUpRule(rule.id, {
                            escalateAfterMinutes: Math.max(5, Number(e.target.value) || 5),
                          })
                        }
                        className="tabular-nums mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                      />
                    </label>
                  </div>

                  <textarea
                    rows={2}
                    value={rule.messageTemplate}
                    onChange={(e) =>
                      updateFollowUpRule(rule.id, { messageTemplate: e.target.value })
                    }
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700"
                  />
                </div>
              ))}
            </section>

            {/* Live Follow-up Queue */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Antrean Follow-up Aktif & Riwayat ({filteredJobs.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Klik &quot;Picu Sekarang&quot; untuk mengirim pengingat langsung ke Simulator Driver
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredJobs.map((job) => {
                  const statusMeta = getFollowUpStatusMeta(job.status);
                  return (
                    <div
                      key={job.id}
                      className="rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50/70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-bold text-slate-900">
                            {job.ticketId}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {job.driverName}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            • {job.hub} ({REGIONS[job.region].shortName})
                          </span>
                        </div>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.classes}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-slate-700">{job.messageText}</p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                        <div className="tabular-nums">
                          {job.ruleName} • Jadwal kirim:{' '}
                          <strong className="text-slate-700">
                            {formatTimeWib(job.dueAt)} WIB
                          </strong>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTrackingTicketId(job.ticketId);
                              setActiveNav('tracking');
                            }}
                            className="font-semibold text-slate-700 hover:underline"
                          >
                            Buka Tiket
                          </button>
                          {job.status === 'SCHEDULED' && (
                            <button
                              type="button"
                              onClick={() => triggerFollowUpNow(job.id)}
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white"
                              style={{ backgroundColor: 'var(--accent-primary)' }}
                            >
                              <Send className="h-3 w-3" />
                              Picu Sekarang
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Canned / Automated Responses Tab */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-xs text-slate-600">
                Template di bawah otomatis dipakai oleh <strong>Chatbot</strong> saat driver mengetik kata kunci, serta oleh <strong>Ops Agent</strong> di Inbox menggunakan{' '}
                <code className="font-mono-code rounded bg-slate-100 px-1 py-0.5">/shortcode</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Template Balasan
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAutoResponse}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900">
                Buat Automated / Canned Response Baru
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Judul (mis. Prosedur Klaim Jas Hujan)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={newShortcode}
                  onChange={(e) => setNewShortcode(e.target.value)}
                  placeholder="Shortcode (mis. jas-hujan)"
                  className="font-mono-code rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as IssueCategory)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={newKeywords}
                onChange={(e) => setNewKeywords(e.target.value)}
                placeholder="Kata kunci bot (pisahkan dengan koma, mis: jas, hujan, mantel)"
                className="font-mono-code w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                required
                value={newResponseText}
                onChange={(e) => setNewResponseText(e.target.value)}
                placeholder="Teks balasan otomatis... Gunakan {{hub}} atau {{driverName}} bila perlu."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Simpan Template
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {autoResponses.map((ar) => (
              <div
                key={ar.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{ar.title}</h3>
                      <span className="font-mono-code rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        /{ar.shortcode}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${getCategoryBadgeClasses(ar.category)}`}
                      >
                        {CATEGORY_LABELS[ar.category]}
                      </span>
                      <span className="tabular-nums text-[11px] text-slate-500">
                        {ar.hitCount}x digunakan
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ar.enabled}
                      onClick={() =>
                        updateAutoResponse(ar.id, { enabled: !ar.enabled })
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full ${
                        ar.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white ${
                          ar.enabled ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAutoResponse(ar.id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Hapus ${ar.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={ar.responseText}
                  onChange={(e) =>
                    updateAutoResponse(ar.id, { responseText: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                />

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-mono-code truncate">
                    Keywords: {ar.keywords.join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium shrink-0">
                    <Play className="h-3 w-3" />
                    Ketik /{ar.shortcode} di Simulator
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
