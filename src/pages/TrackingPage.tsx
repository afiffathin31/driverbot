import { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  Headset,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  Send,
  Smartphone,
  Star,
  Tag,
  Truck,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  AVAILABLE_LABELS,
  CATEGORY_LABELS,
  OPS_AGENTS,
  REGIONS,
} from '../data/seedData';
import { useAppStore } from '../store/useAppStore';
import type { TicketPriority, TicketStatus } from '../types/domain';
import {
  formatCurrencyIdr,
  formatDateTimeShort,
  formatTimeWib,
  getCategoryBadgeClasses,
  getFollowUpStatusMeta,
  getPriorityMeta,
  getStatusMeta,
  parseInlineMarkdownSegments,
} from '../utils/formatters';

type StatusTab = 'ALL' | TicketStatus;

export function TrackingPage() {
  const tickets = useAppStore((s) => s.tickets);
  const followUpJobs = useAppStore((s) => s.followUpJobs);
  const autoResponses = useAppStore((s) => s.autoResponses);
  const regionFilter = useAppStore((s) => s.regionFilter);
  const selectedTrackingTicketId = useAppStore((s) => s.selectedTrackingTicketId);
  const setSelectedTrackingTicketId = useAppStore((s) => s.setSelectedTrackingTicketId);
  const setSimulatorOpen = useAppStore((s) => s.setSimulatorOpen);
  const setSelectedPersonaId = useAppStore((s) => s.setSelectedPersonaId);
  const setActiveSimulatorTicketId = useAppStore((s) => s.setActiveSimulatorTicketId);

  const takeoverTicket = useAppStore((s) => s.takeoverTicket);
  const handBackToBot = useAppStore((s) => s.handBackToBot);
  const assignTicketAgent = useAppStore((s) => s.assignTicketAgent);
  const updateTicketPriority = useAppStore((s) => s.updateTicketPriority);
  const toggleTicketLabel = useAppStore((s) => s.toggleTicketLabel);
  const sendAgentReply = useAppStore((s) => s.sendAgentReply);
  const resolveTicket = useAppStore((s) => s.resolveTicket);
  const reopenTicket = useAppStore((s) => s.reopenTicket);
  const triggerFollowUpNow = useAppStore((s) => s.triggerFollowUpNow);

  const [statusTab, setStatusTab] = useState<StatusTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerMode, setComposerMode] = useState<'REPLY' | 'NOTE'>('REPLY');
  const [replyText, setReplyText] = useState('');
  const [showCannedPicker, setShowCannedPicker] = useState(false);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (regionFilter !== 'ALL' && t.region !== regionFilter) return false;
      if (statusTab !== 'ALL' && t.status !== statusTab) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.driverName.toLowerCase().includes(q) ||
        t.hub.toLowerCase().includes(q) ||
        Object.values(t.variables).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [tickets, regionFilter, statusTab, searchQuery]);

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedTrackingTicketId) ||
    tickets.find((t) => t.id === selectedTrackingTicketId) ||
    filteredTickets[0] ||
    null;

  const linkedJobs = useMemo(
    () =>
      activeTicket
        ? followUpJobs.filter((j) => j.ticketId === activeTicket.id)
        : [],
    [followUpJobs, activeTicket],
  );

  // Filter canned suggestions when user types /shortcode
  const slashQuery = replyText.startsWith('/') ? replyText.slice(1).toLowerCase() : '';
  const matchingCanned = autoResponses.filter(
    (ar) =>
      ar.enabled &&
      (!slashQuery ||
        ar.shortcode.toLowerCase().includes(slashQuery) ||
        ar.title.toLowerCase().includes(slashQuery)),
  );

  const handleSendComposer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    sendAgentReply(activeTicket.id, replyText, composerMode === 'NOTE');
    setReplyText('');
    setShowCannedPicker(false);
  };

  const handleOpenInSimulator = () => {
    if (!activeTicket) return;
    setSelectedPersonaId(activeTicket.driverId);
    setActiveSimulatorTicketId(activeTicket.id);
    setSimulatorOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Response Tracking & Omnichannel Ops Inbox
          </h1>
          <p className="text-sm text-slate-600">
            Pantau seluruh percakapan kurir, tambahkan catatan internal tim, dan lakukan Agent Takeover secara real-time.
          </p>
        </div>
      </div>

      {/* 3-Pane Chatwoot-Inspired Inbox Layout */}
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs lg:grid-cols-12 lg:min-h-[680px]">
        {/* LEFT PANE: Conversation Queue */}
        <div className="flex flex-col border-b border-slate-200 lg:col-span-3 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-200 p-3 space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari driver, hub, atau resi..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  ['ALL', 'Semua'],
                  ['ESCALATED', 'Eskalasi'],
                  ['WAITING_FOLLOWUP', 'Follow-up'],
                  ['BOT_HANDLED', 'Bot'],
                  ['RESOLVED', 'Selesai'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setStatusTab(tabId)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    statusTab === tabId
                      ? 'text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  style={
                    statusTab === tabId
                      ? { backgroundColor: 'var(--accent-primary)' }
                      : undefined
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[340px] flex-1 divide-y divide-slate-100 overflow-y-auto lg:max-h-[600px]">
            {filteredTickets.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Tidak ada percakapan yang cocok dengan filter.
              </div>
            ) : (
              filteredTickets.map((t) => {
                const selected = activeTicket?.id === t.id;
                const statusMeta = getStatusMeta(t.status);
                const lastMsg = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTrackingTicketId(t.id)}
                    className={`w-full p-3 text-left transition-colors ${
                      selected
                        ? 'bg-[var(--accent-primary-tint)]'
                        : 'hover:bg-slate-50'
                    }`}
                    style={
                      selected
                        ? { boxShadow: 'inset 3px 0 0 var(--accent-primary)' }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {t.driverName}
                      </span>
                      <span className="tabular-nums text-[10px] text-slate-400">
                        {formatTimeWib(t.updatedAt)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-1 text-[11px] text-slate-500">
                      <span className="truncate">{t.hub}</span>
                      <span className="font-mono-code text-[10px] font-semibold">
                        {t.id}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                      {lastMsg ? lastMsg.text : '-'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${statusMeta.classes}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${getCategoryBadgeClasses(t.category)}`}
                      >
                        {CATEGORY_LABELS[t.category]}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* CENTER PANE: Conversation Thread & Dual Composer */}
        {activeTicket ? (
          <div className="flex flex-col border-b border-slate-200 lg:col-span-6 lg:border-b-0 lg:border-r">
            {/* Conversation Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    {activeTicket.driverName}
                  </h2>
                  <span className="font-mono-code rounded bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
                    {activeTicket.id}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {activeTicket.hub} • {REGIONS[activeTicket.region].name} • FRT{' '}
                  <span className="tabular-nums font-semibold">
                    {activeTicket.firstResponseSeconds}s
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleOpenInSimulator}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  title="Lihat tampilan HP kurir untuk percakapan ini"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Buka HP Driver
                </button>

                {activeTicket.handledBy === 'BOT' ? (
                  <button
                    type="button"
                    onClick={() => takeoverTicket(activeTicket.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                  >
                    <Headset className="h-3.5 w-3.5" />
                    Ambil Alih (Takeover)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handBackToBot(activeTicket.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-100"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Kembalikan ke Bot
                  </button>
                )}

                {activeTicket.status !== 'RESOLVED' ? (
                  <button
                    type="button"
                    onClick={() => resolveTicket(activeTicket.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Selesaikan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => reopenTicket(activeTicket.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Buka Lagi
                  </button>
                )}
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-4 max-h-[420px]">
              {activeTicket.messages.map((msg) => {
                if (msg.sender === 'SYSTEM') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600">
                        {msg.text} • {formatTimeWib(msg.timestamp)}
                      </span>
                    </div>
                  );
                }

                if (msg.isPrivateNote) {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-[92%] rounded-xl border px-3.5 py-2.5 text-xs shadow-xs"
                      style={{
                        backgroundColor: 'var(--note-bg)',
                        borderColor: 'var(--note-border)',
                      }}
                    >
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-amber-900">
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" />
                          Catatan Internal ({msg.authorName || 'Ops Admin'}) — Tersembunyi dari Driver
                        </span>
                        <span className="tabular-nums text-amber-800">
                          {formatTimeWib(msg.timestamp)}
                        </span>
                      </div>
                      <p className="whitespace-pre-line text-slate-900">{msg.text}</p>
                    </div>
                  );
                }

                const isDriver = msg.sender === 'DRIVER';
                const segments = parseInlineMarkdownSegments(msg.text);

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isDriver ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                        isDriver
                          ? 'border-slate-200 bg-white text-slate-900'
                          : msg.sender === 'AGENT'
                            ? 'border-sky-200 bg-sky-50 text-slate-900'
                            : 'border-teal-200 bg-teal-50/80 text-slate-900'
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                        <span>
                          {isDriver
                            ? activeTicket.driverName
                            : msg.sender === 'AGENT'
                              ? `Ops Agent • ${msg.authorName || 'Admin'}`
                              : msg.authorName || 'Chatbot'}
                        </span>
                        {msg.isFollowUp && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                            Follow-up Otomatis
                          </span>
                        )}
                        <span className="tabular-nums font-normal text-slate-400">
                          {formatTimeWib(msg.timestamp)}
                        </span>
                      </div>

                      <div className="whitespace-pre-line">
                        {segments.map((seg, i) =>
                          seg.type === 'bold' ? (
                            <strong key={i}>{seg.value}</strong>
                          ) : seg.type === 'italic' ? (
                            <em key={i}>{seg.value}</em>
                          ) : (
                            <span key={i}>{seg.value}</span>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dual-Tab Composer (Balas ke Driver vs Catatan Internal) */}
            <div className="relative border-t border-slate-200 bg-white p-3">
              {/* /shortcode Popover */}
              {(showCannedPicker || (composerMode === 'REPLY' && replyText.startsWith('/'))) &&
                matchingCanned.length > 0 && (
                  <div className="mb-2 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Canned Responses (/shortcode)
                    </div>
                    {matchingCanned.map((ar) => (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => {
                          setReplyText(
                            ar.responseText.replace('{{hub}}', activeTicket.hub),
                          );
                          setShowCannedPicker(false);
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-slate-50"
                      >
                        <div>
                          <span className="font-mono-code font-semibold text-teal-700">
                            /{ar.shortcode}
                          </span>{' '}
                          <span className="font-medium text-slate-800">— {ar.title}</span>
                          <p className="line-clamp-1 text-[11px] text-slate-500">
                            {ar.responseText}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setComposerMode('REPLY')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      composerMode === 'REPLY'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Balas ke Driver
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerMode('NOTE')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                      composerMode === 'NOTE'
                        ? 'bg-amber-100 text-amber-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Lock className="h-3 w-3" />
                    Catatan Internal
                  </button>
                </div>

                {composerMode === 'REPLY' && (
                  <button
                    type="button"
                    onClick={() => setShowCannedPicker(!showCannedPicker)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Zap className="h-3 w-3 text-amber-600" />
                    Sisipkan /Shortcode
                  </button>
                )}
              </div>

              <form onSubmit={handleSendComposer} className="space-y-2">
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    composerMode === 'NOTE'
                      ? 'Tulis catatan koordinasi internal (tidak terlihat oleh kurir)...'
                      : 'Balas langsung ke WhatsApp Simulator kurir, atau ketik / untuk canned response...'
                  }
                  className={`w-full rounded-lg border px-3 py-2 text-xs focus:outline-none ${
                    composerMode === 'NOTE'
                      ? 'border-amber-300 bg-amber-50/70 text-slate-900'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {composerMode === 'NOTE'
                      ? 'Hanya terlihat oleh tim Ops Admin'
                      : 'Terkirim real-time ke Simulator WhatsApp Kurir'}
                  </span>
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                    style={{
                      backgroundColor:
                        composerMode === 'NOTE' ? '#B45309' : 'var(--accent-primary)',
                    }}
                  >
                    <Send className="h-3.5 w-3.5" />
                    {composerMode === 'NOTE' ? 'Simpan Catatan' : 'Kirim Balasan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center p-8 text-sm text-slate-500 lg:col-span-6">
            Pilih percakapan di sebelah kiri untuk melihat detail.
          </div>
        )}

        {/* RIGHT PANE: Driver Context & SLA Inspector */}
        {activeTicket && (
          <div className="space-y-4 bg-slate-50/40 p-4 lg:col-span-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Profil Kurir & Operasional
              </h3>
              <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{activeTicket.driverName}</span>
                  <span className="font-mono-code text-[11px] text-slate-500">
                    {activeTicket.driverId}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600">{activeTicket.driverPhone}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {activeTicket.hub}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <Truck className="h-3.5 w-3.5 text-slate-400" />
                  {activeTicket.vehicle}
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2">
                  <div>
                    <div className="text-[10px] text-slate-400">Paket Aktif</div>
                    <div className="tabular-nums font-bold text-slate-900">
                      {activeTicket.activeParcels} paket
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Saldo COD</div>
                    <div className="tabular-nums font-bold text-slate-900">
                      {formatCurrencyIdr(activeTicket.codBalance)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignee, Priority & SLA */}
            <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  <UserCheck className="h-3.5 w-3.5" />
                  Penanggung Jawab (Assignee)
                </label>
                <select
                  value={activeTicket.assignedAgent || ''}
                  onChange={(e) => assignTicketAgent(activeTicket.id, e.target.value)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">Otomatis (Bot / Belum Ditugaskan)</option>
                  {OPS_AGENTS.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name} — {a.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Prioritas
                  </label>
                  <select
                    value={activeTicket.priority}
                    onChange={(e) =>
                      updateTicketPriority(
                        activeTicket.id,
                        e.target.value as TicketPriority,
                      )
                    }
                    className={`w-full rounded border px-2 py-1 text-[11px] font-semibold ${getPriorityMeta(activeTicket.priority).classes}`}
                  >
                    <option value="LOW">Rendah</option>
                    <option value="MEDIUM">Sedang</option>
                    <option value="HIGH">Tinggi</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Status SLA
                  </span>
                  <div
                    className={`rounded border px-2 py-1 text-center text-[11px] font-semibold ${
                      activeTicket.slaStatus === 'ON_TRACK'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : activeTicket.slaStatus === 'AT_RISK'
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {activeTicket.slaStatus === 'ON_TRACK'
                      ? 'On Track'
                      : activeTicket.slaStatus === 'AT_RISK'
                        ? 'Berisiko'
                        : 'Breached'}
                  </div>
                </div>
              </div>

              {activeTicket.csatScore && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                  <span className="text-slate-500">Survei CSAT Driver</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    {activeTicket.csatScore}.0 / 5.0
                  </span>
                </div>
              )}
            </div>

            {/* Conversation Labels (Chatwoot-style) */}
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                <Tag className="h-3.5 w-3.5" />
                Label Percakapan
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_LABELS.map((lbl) => {
                  const active = activeTicket.labels.includes(lbl);
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => toggleTicketLabel(activeTicket.id, lbl)}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extracted Variables & Linked Follow-ups */}
            {Object.keys(activeTicket.variables).length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="mb-1.5 text-[11px] font-semibold text-slate-600">
                  Data Terekam dari Alur Bot
                </div>
                <dl className="space-y-1">
                  {Object.entries(activeTicket.variables).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-[11px]">
                      <dt className="font-mono-code text-slate-500">{k}</dt>
                      <dd className="font-mono-code font-bold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {linkedJobs.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-xs">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  Jadwal Follow-up Terkait
                </div>
                {linkedJobs.map((job) => {
                  const meta = getFollowUpStatusMeta(job.status);
                  return (
                    <div key={job.id} className="rounded border border-slate-100 bg-slate-50 p-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${meta.classes}`}>
                          {meta.label}
                        </span>
                        <span className="tabular-nums text-[10px] text-slate-500">
                          {formatDateTimeShort(job.dueAt)}
                        </span>
                      </div>
                      {job.status === 'SCHEDULED' && (
                        <button
                          type="button"
                          onClick={() => triggerFollowUpNow(job.id)}
                          className="mt-2 w-full rounded py-1 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          Kirim Follow-up Sekarang
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
