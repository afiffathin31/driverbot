import { useState } from 'react';
import {
  ArrowDown,
  Bot,
  CheckCircle2,
  GitBranch,
  Play,
  Plus,
  Settings2,
  Sliders,
  Webhook,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/seedData';
import { useAppStore } from '../store/useAppStore';
import type {
  ConversationFlow,
  FlowActionType,
  FlowOption,
  IssueCategory,
} from '../types/domain';
import { getCategoryBadgeClasses } from '../utils/formatters';

const VARIABLE_TOKENS = ['{{driverName}}', '{{hub}}', '{{resi}}', '{{vehicle}}', '{{driverId}}'];

const ACTION_LABELS: Record<FlowActionType, string> = {
  CREATE_TICKET: 'Buat Tiket Tracking',
  SCHEDULE_FOLLOWUP: 'Jadwalkan Follow-up',
  ESCALATE_AGENT: 'Eskalasi ke Ops Agent',
  RESOLVE_TICKET: 'Tandai Selesai Otomatis',
};

export function FlowBuilderPage() {
  const flows = useAppStore((s) => s.flows);
  const followUpRules = useAppStore((s) => s.followUpRules);
  const branding = useAppStore((s) => s.branding);
  const updateFlow = useAppStore((s) => s.updateFlow);
  const updateFlowStep = useAppStore((s) => s.updateFlowStep);
  const toggleFlow = useAppStore((s) => s.toggleFlow);
  const addFlow = useAppStore((s) => s.addFlow);
  const testFlowInSimulator = useAppStore((s) => s.testFlowInSimulator);
  const updateBranding = useAppStore((s) => s.updateBranding);
  const addToast = useAppStore((s) => s.addToast);

  const [activeSubTab, setActiveSubTab] = useState<'builder' | 'platform'>('builder');
  const [selectedFlowId, setSelectedFlowId] = useState<string>(flows[0]?.id || '');
  const selectedFlow = flows.find((f) => f.id === selectedFlowId) || flows[0];
  const [selectedStepId, setSelectedStepId] = useState<string>(
    selectedFlow?.entryStepId || '',
  );

  // Add Flow form modal state
  const [creatingFlow, setCreatingFlow] = useState(false);
  const [newFlowName, setNewFlowName] = useState('');
  const [newFlowCategory, setNewFlowCategory] = useState<IssueCategory>('UMUM');
  const [newFlowKeywords, setNewFlowKeywords] = useState('');
  const [newFlowReply, setNewFlowReply] = useState('');

  const currentStep =
    selectedFlow?.steps[selectedStepId] ||
    (selectedFlow ? selectedFlow.steps[selectedFlow.entryStepId] : undefined);

  const handleSelectFlow = (flow: ConversationFlow) => {
    setSelectedFlowId(flow.id);
    setSelectedStepId(flow.entryStepId);
  };

  const handleCreateFlow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlowName.trim() || !newFlowReply.trim()) return;
    const id = `flow-custom-${Date.now()}`;
    const stepId = `step-${Date.now()}`;
    const keywords = newFlowKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const created: ConversationFlow = {
      id,
      name: newFlowName.trim(),
      description: 'Alur percakapan kustom yang dibuat dari Platform Builder.',
      category: newFlowCategory,
      enabled: true,
      triggerKeywords: keywords.length > 0 ? keywords : [newFlowName.trim().toLowerCase()],
      entryStepId: stepId,
      steps: {
        [stepId]: {
          id: stepId,
          title: 'Langkah Pembuka',
          botMessage: newFlowReply.trim(),
          options: [],
          actions: [{ type: 'CREATE_TICKET', category: newFlowCategory, priority: 'MEDIUM' }],
        },
      },
    };

    addFlow(created);
    setSelectedFlowId(id);
    setSelectedStepId(stepId);
    setCreatingFlow(false);
    setNewFlowName('');
    setNewFlowKeywords('');
    setNewFlowReply('');
  };

  const handleInsertVariable = (token: string) => {
    if (!selectedFlow || !currentStep) return;
    updateFlowStep(selectedFlow.id, currentStep.id, {
      botMessage: `${currentStep.botMessage} ${token}`.trim(),
    });
  };

  const handleOptionChange = (idx: number, patch: Partial<FlowOption>) => {
    if (!selectedFlow || !currentStep) return;
    const updatedOptions = currentStep.options.map((opt, i) =>
      i === idx ? { ...opt, ...patch } : opt,
    );
    updateFlowStep(selectedFlow.id, currentStep.id, { options: updatedOptions });
  };

  const handleAddOption = () => {
    if (!selectedFlow || !currentStep) return;
    const stepKeys = Object.keys(selectedFlow.steps);
    const nextOption: FlowOption = {
      id: `opt-${Date.now()}`,
      label: 'Pilihan Baru',
      nextStepId: stepKeys[0] || null,
    };
    updateFlowStep(selectedFlow.id, currentStep.id, {
      options: [...currentStep.options, nextOption],
    });
  };

  const handleToggleAction = (actionType: FlowActionType) => {
    if (!selectedFlow || !currentStep) return;
    const currentActions = currentStep.actions || [];
    const exists = currentActions.some((a) => a.type === actionType);
    const updatedActions = exists
      ? currentActions.filter((a) => a.type !== actionType)
      : [
          ...currentActions,
          actionType === 'SCHEDULE_FOLLOWUP'
            ? { type: actionType, followUpRuleId: followUpRules[0]?.id }
            : { type: actionType, category: selectedFlow.category, priority: 'MEDIUM' as const },
        ];
    updateFlowStep(selectedFlow.id, currentStep.id, { actions: updatedActions });
  };

  return (
    <div className="space-y-4">
      {/* Page Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Setup Platform Chatbot & Conversation Flow
          </h1>
          <p className="text-sm text-slate-600">
            Kelola kanal WhatsApp Agent Bot dan konfigurasi alur percakapan — perubahan langsung aktif di Simulator.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('builder')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              activeSubTab === 'builder' ? 'text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
            style={
              activeSubTab === 'builder'
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            <GitBranch className="h-3.5 w-3.5" />
            Conversation Flow Builder
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('platform')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              activeSubTab === 'platform' ? 'text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
            style={
              activeSubTab === 'platform'
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            <Settings2 className="h-3.5 w-3.5" />
            Inbox & Agent Bot Setup
          </button>
        </div>
      </div>

      {activeSubTab === 'builder' && selectedFlow ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Column 1: Flow List */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Daftar Alur ({flows.length})
              </h2>
              <button
                type="button"
                onClick={() => setCreatingFlow(!creatingFlow)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Baru
              </button>
            </div>

            {creatingFlow && (
              <form
                onSubmit={handleCreateFlow}
                className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <input
                  type="text"
                  required
                  value={newFlowName}
                  onChange={(e) => setNewFlowName(e.target.value)}
                  placeholder="Nama alur (mis. Klaim Seragam)"
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <select
                  value={newFlowCategory}
                  onChange={(e) => setNewFlowCategory(e.target.value as IssueCategory)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newFlowKeywords}
                  onChange={(e) => setNewFlowKeywords(e.target.value)}
                  placeholder="Kata kunci (pisah koma)"
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <textarea
                  rows={2}
                  required
                  value={newFlowReply}
                  onChange={(e) => setNewFlowReply(e.target.value)}
                  placeholder="Balasan pembuka bot..."
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded px-2.5 py-1.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatingFlow(false)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {flows.map((flow) => {
                const active = flow.id === selectedFlow.id;
                return (
                  <div
                    key={flow.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectFlow(flow)}
                        className="flex-1 text-left"
                      >
                        <div className="text-xs font-bold text-slate-900">{flow.name}</div>
                        <span
                          className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${getCategoryBadgeClasses(flow.category)}`}
                        >
                          {CATEGORY_LABELS[flow.category]}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={flow.enabled}
                        aria-label={`Aktifkan alur ${flow.name}`}
                        onClick={() => toggleFlow(flow.id)}
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                          flow.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                            flow.enabled ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: Structured Visual Step Tree */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">{selectedFlow.name}</h2>
                <p className="text-xs text-slate-500">{selectedFlow.description}</p>
              </div>
              <button
                type="button"
                onClick={() => testFlowInSimulator(selectedFlow.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-xs"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Play className="h-3.5 w-3.5" />
                Uji Alur Ini
              </button>
            </div>

            <div className="space-y-2.5">
              {Object.values(selectedFlow.steps).map((step, index) => {
                const isSelected = currentStep?.id === step.id;
                const isEntry = step.id === selectedFlow.entryStepId;
                return (
                  <div key={step.id} className="space-y-2">
                    {index > 0 && (
                      <div className="flex justify-center">
                        <ArrowDown className="h-3.5 w-3.5 text-slate-300" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedStepId(step.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-slate-900 bg-[var(--accent-primary-tint)]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {step.title}
                        </span>
                        {isEntry && (
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            Pintu Masuk
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                        {step.botMessage}
                      </p>

                      {(step.options.length > 0 || (step.actions && step.actions.length > 0)) && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {step.options.map((opt) => (
                            <span
                              key={opt.id}
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                            >
                              {opt.label}
                            </span>
                          ))}
                          {step.actions?.map((act, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900"
                            >
                              {ACTION_LABELS[act.type]}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: Step & Keyword Live Inspector */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Editor Langkah & Kata Kunci
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Tersimpan Otomatis
                </span>
              </div>
              <div className="mt-2.5">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Kata Kunci Pemicu Alur (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={selectedFlow.triggerKeywords.join(', ')}
                  onChange={(e) =>
                    updateFlow(selectedFlow.id, {
                      triggerKeywords: e.target.value
                        .split(',')
                        .map((k) => k.trim().toLowerCase())
                        .filter(Boolean),
                    })
                  }
                  className="font-mono-code w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>
            </div>

            {currentStep && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Judul Langkah
                  </label>
                  <input
                    type="text"
                    value={currentStep.title}
                    onChange={(e) =>
                      updateFlowStep(selectedFlow.id, currentStep.id, {
                        title: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Pesan Balasan Bot
                    </label>
                    <span className="text-[10px] text-slate-400">
                      Klik variabel untuk menyisipkan
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={currentStep.botMessage}
                    onChange={(e) =>
                      updateFlowStep(selectedFlow.id, currentStep.id, {
                        botMessage: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {VARIABLE_TOKENS.map((tok) => (
                      <button
                        key={tok}
                        type="button"
                        onClick={() => handleInsertVariable(tok)}
                        className="font-mono-code rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-700 hover:bg-slate-100"
                      >
                        + {tok}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Reply Branch Options */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Tombol Pilihan Cabang ({currentStep.options.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="text-xs font-semibold hover:underline"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      + Tambah Tombol
                    </button>
                  </div>

                  {currentStep.options.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-200 p-2.5 text-xs text-slate-500">
                      {currentStep.expectFreeInput
                        ? `Langkah ini menunggu input bebas kurir (${currentStep.inputVariableName || 'data'}).`
                        : 'Tidak ada tombol lanjutan pada langkah akhir ini.'}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {currentStep.options.map((opt, idx) => (
                        <div key={opt.id} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) =>
                              handleOptionChange(idx, { label: e.target.value })
                            }
                            className="col-span-6 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={opt.nextStepId || ''}
                            onChange={(e) =>
                              handleOptionChange(idx, {
                                nextStepId: e.target.value || null,
                              })
                            }
                            className="col-span-6 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="">Kembali ke Menu</option>
                            {Object.values(selectedFlow.steps).map((s) => (
                              <option key={s.id} value={s.id}>
                                → {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Step Actions */}
                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                    Aksi Otomatis Saat Langkah Ini Tercapai
                  </span>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {(Object.keys(ACTION_LABELS) as FlowActionType[]).map((type) => {
                      const active = currentStep.actions?.some((a) => a.type === actionTypeOrSelf(type));
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => handleToggleAction(type)}
                          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                            active
                              ? 'border-amber-300 bg-amber-50 font-semibold text-amber-900'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>{ACTION_LABELS[type]}</span>
                          <span>{active ? 'Aktif' : '+'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Inbox & Agent Bot Platform Setup Tab (Chatwoot-inspired) */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Bot className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Konfigurasi Kanal WhatsApp & Agent Bot
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pengaturan global perilaku chatbot sebelum pesan dialihkan ke Ops Agent.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateBranding({ botActive: !branding.botActive });
                  addToast(
                    branding.botActive
                      ? 'Agent Bot dijeda. Pesan driver langsung masuk antrean agen.'
                      : 'Agent Bot diaktifkan kembali.',
                    'info',
                  );
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  branding.botActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {branding.botActive ? 'Bot Status: AKTIF' : 'Bot Status: DIJEDA'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Jam Operasional Bot
                </label>
                <input
                  type="text"
                  value={branding.operatingHours}
                  onChange={(e) => updateBranding({ operatingHours: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nomor WhatsApp Gateway
                </label>
                <input
                  type="text"
                  value={branding.botPhone}
                  onChange={(e) => updateBranding({ botPhone: e.target.value })}
                  className="font-mono-code w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Pesan Pembuka (Welcome Menu Greeting)
              </label>
              <textarea
                rows={3}
                value={branding.welcomeGreeting}
                onChange={(e) => updateBranding({ welcomeGreeting: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Pesan Fallback (Jika Intent Tidak Dikenali)
              </label>
              <textarea
                rows={3}
                value={branding.fallbackMessage}
                onChange={(e) => updateBranding({ fallbackMessage: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
              <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">Auto-Assign Regional</div>
                  <div className="text-[11px] text-slate-500">
                    Tugaskan koordinator hub otomatis saat eskalasi
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={branding.autoAssign}
                  onChange={(e) => updateBranding({ autoAssign: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
              </label>

              <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">Survei CSAT Driver</div>
                  <div className="text-[11px] text-slate-500">
                    Catat rating kepuasan kurir saat tiket selesai
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={branding.csatEnabled}
                  onChange={(e) => updateBranding({ csatEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Webhook className="h-5 w-5 text-slate-700" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Integrasi Webhook & Agent Bot API (Simulasi)
                </h2>
                <p className="text-xs text-slate-500">
                  Arsitektur siap disambungkan ke WhatsApp Business API & sistem TMS/WMS klien.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Callback Webhook URL
              </label>
              <input
                type="text"
                value={branding.webhookPreviewUrl}
                onChange={(e) => updateBranding({ webhookPreviewUrl: e.target.value })}
                className="font-mono-code w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-900 p-3.5 text-slate-100">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                <Sliders className="h-3.5 w-3.5" />
                Contoh Payload Webhook Event (message_created)
              </div>
              <pre className="font-mono-code overflow-x-auto text-[11px] leading-relaxed text-slate-300">
{`{
  "event": "driver_message_created",
  "channel": "whatsapp_business_cloud",
  "region": "JABODETABEK",
  "driver_id": "DRV-1042",
  "hub": "Hub Cakung DC",
  "bot_handled": ${branding.botActive},
  "auto_assign": ${branding.autoAssign}
}`}
              </pre>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function actionTypeOrSelf(t: FlowActionType): FlowActionType {
  return t;
}
