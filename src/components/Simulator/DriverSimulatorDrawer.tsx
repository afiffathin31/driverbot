import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  Headset,
  MapPin,
  Plus,
  Send,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { DRIVER_PERSONAS, REGIONS } from '../../data/seedData';
import { buildWelcomeMenu } from '../../engine/flowEngine';
import { useAppStore } from '../../store/useAppStore';
import type { ChatMessage } from '../../types/domain';
import {
  formatCurrencyIdr,
  formatTimeWib,
  parseInlineMarkdownSegments,
} from '../../utils/formatters';

function RichBubbleText({ text }: { text: string }) {
  const segments = parseInlineMarkdownSegments(text);
  return (
    <span>
      {segments.map((seg, idx) => {
        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-slate-900">
              {seg.value}
            </strong>
          );
        }
        if (seg.type === 'italic') {
          return (
            <em key={idx} className="italic">
              {seg.value}
            </em>
          );
        }
        return <span key={idx}>{seg.value}</span>;
      })}
    </span>
  );
}

export function DriverSimulatorDrawer() {
  const simulatorOpen = useAppStore((s) => s.simulatorOpen);
  const setSimulatorOpen = useAppStore((s) => s.setSimulatorOpen);
  const selectedPersonaId = useAppStore((s) => s.selectedPersonaId);
  const setSelectedPersonaId = useAppStore((s) => s.setSelectedPersonaId);
  const activeSimulatorTicketId = useAppStore((s) => s.activeSimulatorTicketId);
  const tickets = useAppStore((s) => s.tickets);
  const flows = useAppStore((s) => s.flows);
  const branding = useAppStore((s) => s.branding);
  const simulatedNow = useAppStore((s) => s.simulatedNow);
  const sendDriverMessage = useAppStore((s) => s.sendDriverMessage);
  const startQuickScenario = useAppStore((s) => s.startQuickScenario);
  const startFreshSimulatorSession = useAppStore((s) => s.startFreshSimulatorSession);
  const setActiveNav = useAppStore((s) => s.setActiveNav);
  const setSelectedTrackingTicketId = useAppStore((s) => s.setSelectedTrackingTicketId);

  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const driver =
    DRIVER_PERSONAS.find((d) => d.id === selectedPersonaId) || DRIVER_PERSONAS[0];

  const activeTicket = tickets.find((t) => t.id === activeSimulatorTicketId);

  // IMPORTANT: Filter out Private Notes so internal agent notes never leak to the driver's phone!
  const visibleMessages: ChatMessage[] = activeTicket
    ? activeTicket.messages.filter((m) => !m.isPrivateNote)
    : [
        {
          id: 'welcome-preview',
          sender: 'BOT',
          authorName: branding.botName,
          text: buildWelcomeMenu(flows, driver, branding).text,
          timestamp: simulatedNow,
          options: buildWelcomeMenu(flows, driver, branding).options,
        },
      ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [visibleMessages.length, simulatorOpen]);

  if (!simulatorOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendDriverMessage(draft);
    setDraft('');
  };

  const activeFlow = activeTicket?.activeFlowId
    ? flows.find((f) => f.id === activeTicket.activeFlowId)
    : null;
  const activeStep =
    activeFlow && activeTicket?.currentStepId
      ? activeFlow.steps[activeTicket.currentStepId]
      : null;

  return (
    <aside
      aria-label="Simulator WhatsApp Driver"
      className="no-print fixed inset-y-0 right-0 z-40 flex w-full max-w-[410px] flex-col border-l border-slate-300 bg-white shadow-2xl"
    >
      {/* Top Drawer Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-4 w-4 text-emerald-400" />
          <div>
            <h2 className="text-sm font-semibold leading-tight">
              Live Simulator Kurir (WhatsApp)
            </h2>
            <p className="text-[11px] text-slate-300">
              Setiap pesan terhubung langsung ke Inbox & Analytics
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSimulatorOpen(false)}
          className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
          aria-label="Tutup simulator"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Persona Selector & Driver Context Bar */}
      <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="sim-persona" className="text-[11px] font-semibold text-slate-600">
            Persona Driver:
          </label>
          <button
            type="button"
            onClick={() => startFreshSimulatorSession(driver.id)}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
          >
            <Plus className="h-3 w-3" />
            Sesi Baru
          </button>
        </div>

        <select
          id="sim-persona"
          value={driver.id}
          onChange={(e) => setSelectedPersonaId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
        >
          {DRIVER_PERSONAS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {p.hub} ({REGIONS[p.region].shortName})
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400" />
            {driver.hub}
          </span>
          <span className="inline-flex items-center gap-1">
            <Truck className="h-3 w-3 text-slate-400" />
            {driver.activeParcels} paket
          </span>
          <span className="tabular-nums font-medium text-slate-800">
            COD: {formatCurrencyIdr(driver.codBalance)}
          </span>
        </div>

        {/* 1-Click Quick Scenarios */}
        <div className="pt-1">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Uji Skenario Cepat 1-Klik
          </div>
          <div className="flex flex-wrap gap-1.5">
            {flows.map((flow) => (
              <button
                key={flow.id}
                type="button"
                onClick={() => startQuickScenario(flow.id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  flow.category === 'DARURAT'
                    ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {flow.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* WhatsApp Chat Header */}
      <div
        className="flex items-center justify-between px-3.5 py-2 text-white"
        style={{ backgroundColor: 'var(--wa-header)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">{branding.botName}</div>
            <div className="text-[10px] text-emerald-100">
              {activeTicket?.handledBy === 'AGENT'
                ? `Ditangani Ops Agent (${activeTicket.assignedAgent || 'Regional'})`
                : 'Akun Bisnis Terverifikasi • Online'}
            </div>
          </div>
        </div>
        {activeTicket && (
          <button
            type="button"
            onClick={() => {
              setSelectedTrackingTicketId(activeTicket.id);
              setActiveNav('tracking');
            }}
            className="rounded bg-white/15 px-2 py-1 text-[10px] font-semibold text-white hover:bg-white/25"
          >
            Lihat {activeTicket.id}
          </button>
        )}
      </div>

      {/* WhatsApp Thread */}
      <div
        className="flex-1 overflow-y-auto p-3 space-y-2.5"
        style={{ backgroundColor: 'var(--wa-bg)' }}
      >
        {visibleMessages.map((msg, index) => {
          const isLastMessage = index === visibleMessages.length - 1;

          if (msg.sender === 'SYSTEM') {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="rounded-md bg-white/80 px-2.5 py-1 text-center text-[10px] font-medium text-slate-600 shadow-xs">
                  {msg.text}
                </span>
              </div>
            );
          }

          const isDriver = msg.sender === 'DRIVER';
          const isAgent = msg.sender === 'AGENT';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isDriver ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-lg px-3 py-2 text-xs leading-relaxed shadow-xs ${
                  isDriver ? 'rounded-tr-none text-slate-900' : 'rounded-tl-none text-slate-900'
                }`}
                style={{
                  backgroundColor: isDriver
                    ? 'var(--wa-bubble-out)'
                    : 'var(--wa-bubble-in)',
                }}
              >
                {!isDriver && (
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    {isAgent ? (
                      <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                        <Headset className="h-2.5 w-2.5" />
                        Ops Agent • {msg.authorName || 'Admin'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-teal-800">
                        {msg.authorName || branding.botName}
                      </span>
                    )}
                    {msg.isFollowUp && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        <Clock className="h-2.5 w-2.5" />
                        Follow-up Otomatis
                      </span>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-line">
                  <RichBubbleText text={msg.text} />
                </div>

                <div className="mt-1 flex items-center justify-end text-[10px] text-slate-500">
                  <span className="tabular-nums">{formatTimeWib(msg.timestamp)}</span>
                </div>
              </div>

              {/* Interactive quick reply buttons only for the latest bot message */}
              {!isDriver && isLastMessage && msg.options && msg.options.length > 0 && (
                <div className="mt-1.5 flex max-w-[90%] flex-wrap gap-1.5">
                  {msg.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => sendDriverMessage(opt.label, opt.id)}
                      className="rounded-lg border border-teal-700/20 bg-white px-2.5 py-1.5 text-left text-[11px] font-semibold text-teal-800 shadow-xs hover:bg-teal-50"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 bg-slate-100 p-2.5">
        {activeStep?.expectFreeInput && (
          <div className="mb-1.5 rounded bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 border border-amber-200">
            Menunggu input {activeStep.inputVariableName || 'data'} (contoh: JKT-882910)
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              activeStep?.inputPlaceholder ||
              'Ketik pesan kurir (mis. COD, gagal kirim, /jamhub, menu)...'
            }
            className="flex-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: 'var(--wa-header)' }}
            aria-label="Kirim pesan simulasi"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
