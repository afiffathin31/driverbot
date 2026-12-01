import { create } from 'zustand';
import {
  createInitialSeedState,
  DRIVER_PERSONAS,
  REGIONS,
  type InitialSeedState,
} from '../data/seedData';
import {
  buildWelcomeMenu,
  nextMessageId,
  processDriverMessage,
} from '../engine/flowEngine';
import {
  advanceClockAndProcessJobs,
  triggerJobImmediately,
} from '../engine/followUpScheduler';
import type {
  AutoResponseTemplate,
  BrandingConfig,
  ConversationFlow,
  DailyUsagePoint,
  DriverPersona,
  FlowStep,
  FollowUpJob,
  FollowUpRule,
  NavSection,
  RegionFilter,
  TicketPriority,
  TicketRecord,
  ToastItem,
  ToastVariant,
} from '../types/domain';

const STORAGE_KEY = 'driverbot-demo-state-v1';

interface PersistedDomainSlice {
  version: number;
  simulatedNow: string;
  branding: BrandingConfig;
  flows: ConversationFlow[];
  autoResponses: AutoResponseTemplate[];
  followUpRules: FollowUpRule[];
  followUpJobs: FollowUpJob[];
  tickets: TicketRecord[];
  dailyUsage: DailyUsagePoint[];
  selectedPersonaId: string;
  activeSimulatorTicketId: string | null;
}

function loadInitialState(): InitialSeedState & {
  selectedPersonaId: string;
  activeSimulatorTicketId: string | null;
} {
  const fallback = {
    ...createInitialSeedState(),
    selectedPersonaId: DRIVER_PERSONAS[0].id,
    activeSimulatorTicketId: null as string | null,
  };

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedDomainSlice>;
    if (
      parsed.version !== 1 ||
      !parsed.branding ||
      !Array.isArray(parsed.flows) ||
      !Array.isArray(parsed.tickets) ||
      !Array.isArray(parsed.followUpRules) ||
      !Array.isArray(parsed.followUpJobs) ||
      !Array.isArray(parsed.autoResponses) ||
      !Array.isArray(parsed.dailyUsage) ||
      !parsed.simulatedNow
    ) {
      return fallback;
    }
    return {
      simulatedNow: parsed.simulatedNow,
      branding: parsed.branding,
      flows: parsed.flows,
      autoResponses: parsed.autoResponses,
      followUpRules: parsed.followUpRules,
      followUpJobs: parsed.followUpJobs,
      tickets: parsed.tickets,
      dailyUsage: parsed.dailyUsage,
      selectedPersonaId: parsed.selectedPersonaId || DRIVER_PERSONAS[0].id,
      activeSimulatorTicketId: parsed.activeSimulatorTicketId ?? null,
    };
  } catch {
    return fallback;
  }
}

function persistState(state: PersistedDomainSlice): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function extractPersistSlice(s: AppState): PersistedDomainSlice {
  return {
    version: 1,
    simulatedNow: s.simulatedNow,
    branding: s.branding,
    flows: s.flows,
    autoResponses: s.autoResponses,
    followUpRules: s.followUpRules,
    followUpJobs: s.followUpJobs,
    tickets: s.tickets,
    dailyUsage: s.dailyUsage,
    selectedPersonaId: s.selectedPersonaId,
    activeSimulatorTicketId: s.activeSimulatorTicketId,
  };
}

function makeTicketId(existingCount: number): string {
  const num = 9100 + existingCount + Math.floor(Math.random() * 90);
  return `TKT-${num}`;
}

function createFreshDriverTicket(
  driver: DriverPersona,
  flows: ConversationFlow[],
  branding: BrandingConfig,
  nowIso: string,
  existingCount: number,
  includeWelcome = true,
): TicketRecord {
  const welcome = buildWelcomeMenu(flows, driver, branding);
  return {
    id: makeTicketId(existingCount),
    driverId: driver.id,
    driverName: driver.name,
    driverPhone: driver.phone,
    region: driver.region,
    hub: driver.hub,
    vehicle: driver.vehicle,
    activeParcels: driver.activeParcels,
    codBalance: driver.codBalance,
    category: 'UMUM',
    priority: 'MEDIUM',
    status: 'BOT_HANDLED',
    handledBy: 'BOT',
    labels: [],
    slaStatus: 'ON_TRACK',
    activeFlowId: null,
    currentStepId: null,
    variables: {},
    createdAt: nowIso,
    updatedAt: nowIso,
    firstResponseSeconds: 2,
    messages: includeWelcome
      ? [
          {
            id: nextMessageId('bot'),
            sender: 'BOT',
            authorName: branding.botName,
            text: welcome.text,
            timestamp: nowIso,
            options: welcome.options,
          },
        ]
      : [],
  };
}

export interface AppState {
  activeNav: NavSection;
  regionFilter: RegionFilter;
  simulatorOpen: boolean;
  selectedPersonaId: string;
  activeSimulatorTicketId: string | null;
  selectedTrackingTicketId: string;
  brandingModalOpen: boolean;
  pitchGuideOpen: boolean;
  toasts: ToastItem[];

  simulatedNow: string;
  branding: BrandingConfig;
  flows: ConversationFlow[];
  autoResponses: AutoResponseTemplate[];
  followUpRules: FollowUpRule[];
  followUpJobs: FollowUpJob[];
  tickets: TicketRecord[];
  dailyUsage: DailyUsagePoint[];

  setActiveNav: (nav: NavSection) => void;
  setRegionFilter: (region: RegionFilter) => void;
  setSimulatorOpen: (open: boolean) => void;
  setSelectedPersonaId: (personaId: string) => void;
  setActiveSimulatorTicketId: (ticketId: string | null) => void;
  setSelectedTrackingTicketId: (ticketId: string) => void;
  setBrandingModalOpen: (open: boolean) => void;
  setPitchGuideOpen: (open: boolean) => void;

  addToast: (message: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;

  startFreshSimulatorSession: (personaId?: string) => void;
  sendDriverMessage: (text: string, optionId?: string) => void;
  startQuickScenario: (flowId: string) => void;

  updateFlow: (flowId: string, patch: Partial<ConversationFlow>) => void;
  updateFlowStep: (flowId: string, stepId: string, patch: Partial<FlowStep>) => void;
  addFlow: (flow: ConversationFlow) => void;
  toggleFlow: (flowId: string) => void;
  testFlowInSimulator: (flowId: string) => void;
  updateBranding: (patch: Partial<BrandingConfig>) => void;

  addAutoResponse: (item: AutoResponseTemplate) => void;
  updateAutoResponse: (id: string, patch: Partial<AutoResponseTemplate>) => void;
  deleteAutoResponse: (id: string) => void;

  updateFollowUpRule: (id: string, patch: Partial<FollowUpRule>) => void;
  advanceSimulatedClock: (minutes: number) => void;
  triggerFollowUpNow: (jobId: string) => void;

  takeoverTicket: (ticketId: string, agentName?: string) => void;
  handBackToBot: (ticketId: string) => void;
  assignTicketAgent: (ticketId: string, agentName: string) => void;
  updateTicketPriority: (ticketId: string, priority: TicketPriority) => void;
  toggleTicketLabel: (ticketId: string, label: string) => void;
  sendAgentReply: (ticketId: string, text: string, isPrivateNote?: boolean) => void;
  resolveTicket: (ticketId: string) => void;
  reopenTicket: (ticketId: string) => void;

  resetDemo: () => void;
}

const initial = loadInitialState();

export const useAppStore = create<AppState>((set, get) => ({
  activeNav: 'dashboard',
  regionFilter: 'ALL',
  simulatorOpen: false,
  selectedPersonaId: initial.selectedPersonaId,
  activeSimulatorTicketId: initial.activeSimulatorTicketId,
  selectedTrackingTicketId: initial.tickets[0]?.id || '',
  brandingModalOpen: false,
  pitchGuideOpen: true,
  toasts: [],

  simulatedNow: initial.simulatedNow,
  branding: initial.branding,
  flows: initial.flows,
  autoResponses: initial.autoResponses,
  followUpRules: initial.followUpRules,
  followUpJobs: initial.followUpJobs,
  tickets: initial.tickets,
  dailyUsage: initial.dailyUsage,

  setActiveNav: (activeNav) => set({ activeNav }),
  setRegionFilter: (regionFilter) => set({ regionFilter }),
  setSimulatorOpen: (simulatorOpen) => set({ simulatorOpen }),
  setSelectedPersonaId: (personaId) => {
    const state = get();
    const existingForPersona = state.tickets.find(
      (t) => t.driverId === personaId && t.status !== 'RESOLVED',
    );
    set({
      selectedPersonaId: personaId,
      activeSimulatorTicketId: existingForPersona?.id || null,
    });
    persistState(extractPersistSlice(get()));
  },
  setActiveSimulatorTicketId: (activeSimulatorTicketId) => {
    set({ activeSimulatorTicketId });
    persistState(extractPersistSlice(get()));
  },
  setSelectedTrackingTicketId: (selectedTrackingTicketId) =>
    set({ selectedTrackingTicketId }),
  setBrandingModalOpen: (brandingModalOpen) => set({ brandingModalOpen }),
  setPitchGuideOpen: (pitchGuideOpen) => set({ pitchGuideOpen }),

  addToast: (message, variant = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, message, variant }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4200);
    }
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  startFreshSimulatorSession: (personaId) => {
    const state = get();
    const targetPersonaId = personaId || state.selectedPersonaId;
    const driver =
      DRIVER_PERSONAS.find((d) => d.id === targetPersonaId) || DRIVER_PERSONAS[0];
    const freshTicket = createFreshDriverTicket(
      driver,
      state.flows,
      state.branding,
      state.simulatedNow,
      state.tickets.length,
      true,
    );
    set({
      selectedPersonaId: driver.id,
      activeSimulatorTicketId: freshTicket.id,
      tickets: [freshTicket, ...state.tickets],
      selectedTrackingTicketId: freshTicket.id,
    });
    persistState(extractPersistSlice(get()));
  },

  sendDriverMessage: (text, optionId) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const state = get();
    const driver =
      DRIVER_PERSONAS.find((d) => d.id === state.selectedPersonaId) || DRIVER_PERSONAS[0];

    let targetTicket = state.tickets.find(
      (t) => t.id === state.activeSimulatorTicketId,
    );
    let currentTickets = [...state.tickets];

    if (!targetTicket || targetTicket.driverId !== driver.id) {
      targetTicket = createFreshDriverTicket(
        driver,
        state.flows,
        state.branding,
        state.simulatedNow,
        currentTickets.length,
        false,
      );
      currentTickets = [targetTicket, ...currentTickets];
    }

    const result = processDriverMessage({
      ticket: targetTicket,
      driver,
      text: trimmed,
      optionId,
      flows: state.flows,
      autoResponses: state.autoResponses,
      followUpRules: state.followUpRules,
      followUpJobs: state.followUpJobs,
      branding: state.branding,
      nowIso: state.simulatedNow,
    });

    const updatedTickets = currentTickets.map((t) =>
      t.id === result.updatedTicket.id ? result.updatedTicket : t,
    );

    const updatedJobs = result.newFollowUpJob
      ? [result.newFollowUpJob, ...result.updatedFollowUpJobs]
      : result.updatedFollowUpJobs;

    const updatedAutoResponses = result.matchedAutoResponseId
      ? state.autoResponses.map((ar) =>
          ar.id === result.matchedAutoResponseId
            ? { ...ar, hitCount: ar.hitCount + 1 }
            : ar,
        )
      : state.autoResponses;

    set({
      tickets: updatedTickets,
      followUpJobs: updatedJobs,
      autoResponses: updatedAutoResponses,
      activeSimulatorTicketId: result.updatedTicket.id,
      selectedTrackingTicketId: result.updatedTicket.id,
    });
    persistState(extractPersistSlice(get()));

    if (result.newFollowUpJob) {
      get().addToast(
        `Follow-up otomatis dijadwalkan untuk ${result.updatedTicket.id} (${result.newFollowUpJob.ruleName}).`,
        'info',
      );
    }
    if (result.updatedTicket.status === 'ESCALATED' && targetTicket.status !== 'ESCALATED') {
      get().addToast(
        `Tiket ${result.updatedTicket.id} dieskalasi ke Ops Agent (${result.updatedTicket.assignedAgent || 'Regional Lead'}).`,
        'warning',
      );
    }
  },

  startQuickScenario: (flowId) => {
    const state = get();
    const flow = state.flows.find((f) => f.id === flowId);
    if (!flow) return;
    if (!flow.enabled) {
      get().addToast(`Alur "${flow.name}" sedang nonaktif. Aktifkan dulu di Flow Builder.`, 'warning');
      return;
    }

    const driver =
      DRIVER_PERSONAS.find((d) => d.id === state.selectedPersonaId) || DRIVER_PERSONAS[0];
    const freshTicket = createFreshDriverTicket(
      driver,
      state.flows,
      state.branding,
      state.simulatedNow,
      state.tickets.length,
      false,
    );

    const result = processDriverMessage({
      ticket: freshTicket,
      driver,
      text: flow.name,
      optionId: `menu::${flow.id}`,
      flows: state.flows,
      autoResponses: state.autoResponses,
      followUpRules: state.followUpRules,
      followUpJobs: state.followUpJobs,
      branding: state.branding,
      nowIso: state.simulatedNow,
    });

    const updatedJobs = result.newFollowUpJob
      ? [result.newFollowUpJob, ...result.updatedFollowUpJobs]
      : result.updatedFollowUpJobs;

    set({
      simulatorOpen: true,
      tickets: [result.updatedTicket, ...state.tickets],
      followUpJobs: updatedJobs,
      activeSimulatorTicketId: result.updatedTicket.id,
      selectedTrackingTicketId: result.updatedTicket.id,
    });
    persistState(extractPersistSlice(get()));
  },

  updateFlow: (flowId, patch) => {
    set((s) => ({
      flows: s.flows.map((f) => (f.id === flowId ? { ...f, ...patch } : f)),
    }));
    persistState(extractPersistSlice(get()));
  },

  updateFlowStep: (flowId, stepId, patch) => {
    set((s) => ({
      flows: s.flows.map((f) => {
        if (f.id !== flowId || !f.steps[stepId]) return f;
        return {
          ...f,
          steps: {
            ...f.steps,
            [stepId]: {
              ...f.steps[stepId],
              ...patch,
            },
          },
        };
      }),
    }));
    persistState(extractPersistSlice(get()));
  },

  addFlow: (flow) => {
    set((s) => ({ flows: [...s.flows, flow] }));
    persistState(extractPersistSlice(get()));
    get().addToast(`Alur baru "${flow.name}" berhasil ditambahkan.`, 'success');
  },

  toggleFlow: (flowId) => {
    set((s) => ({
      flows: s.flows.map((f) =>
        f.id === flowId ? { ...f, enabled: !f.enabled } : f,
      ),
    }));
    persistState(extractPersistSlice(get()));
  },

  testFlowInSimulator: (flowId) => {
    get().startQuickScenario(flowId);
  },

  updateBranding: (patch) => {
    set((s) => ({ branding: { ...s.branding, ...patch } }));
    persistState(extractPersistSlice(get()));
  },

  addAutoResponse: (item) => {
    set((s) => ({ autoResponses: [item, ...s.autoResponses] }));
    persistState(extractPersistSlice(get()));
    get().addToast(`Balasan otomatis "/${item.shortcode}" ditambahkan.`, 'success');
  },

  updateAutoResponse: (id, patch) => {
    set((s) => ({
      autoResponses: s.autoResponses.map((ar) =>
        ar.id === id ? { ...ar, ...patch } : ar,
      ),
    }));
    persistState(extractPersistSlice(get()));
  },

  deleteAutoResponse: (id) => {
    set((s) => ({
      autoResponses: s.autoResponses.filter((ar) => ar.id !== id),
    }));
    persistState(extractPersistSlice(get()));
  },

  updateFollowUpRule: (id, patch) => {
    set((s) => ({
      followUpRules: s.followUpRules.map((r) =>
        r.id === id ? { ...r, ...patch } : r,
      ),
    }));
    persistState(extractPersistSlice(get()));
  },

  advanceSimulatedClock: (minutes) => {
    const state = get();
    const targetIso = new Date(
      new Date(state.simulatedNow).getTime() + minutes * 60_000,
    ).toISOString();

    const processed = advanceClockAndProcessJobs(
      state.followUpJobs,
      state.tickets,
      state.followUpRules,
      targetIso,
      state.branding.botName,
    );

    set({
      simulatedNow: targetIso,
      followUpJobs: processed.jobs,
      tickets: processed.tickets,
    });
    persistState(extractPersistSlice(get()));

    if (processed.sentCount > 0 || processed.escalatedCount > 0) {
      get().addToast(
        `Waktu maju +${minutes} menit: ${processed.sentCount} follow-up terkirim, ${processed.escalatedCount} eskalasi SLA.`,
        processed.escalatedCount > 0 ? 'warning' : 'success',
      );
    } else {
      get().addToast(
        `Waktu simulasi dimajukan +${minutes} menit. Belum ada antrean jatuh tempo.`,
        'info',
      );
    }
  },

  triggerFollowUpNow: (jobId) => {
    const state = get();
    const res = triggerJobImmediately(
      jobId,
      state.followUpJobs,
      state.tickets,
      state.followUpRules,
      state.simulatedNow,
      state.branding.botName,
    );
    if (!res.triggered) return;
    set({ followUpJobs: res.jobs, tickets: res.tickets });
    persistState(extractPersistSlice(get()));
    get().addToast('Follow-up otomatis langsung dikirim ke chat driver.', 'success');
  },

  takeoverTicket: (ticketId, agentName) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const chosenAgent =
          agentName || t.assignedAgent || REGIONS[t.region].regionalLead;
        return {
          ...t,
          handledBy: 'AGENT',
          status: 'ESCALATED',
          assignedAgent: chosenAgent,
          updatedAt: state.simulatedNow,
          messages: [
            ...t.messages,
            {
              id: nextMessageId('sys'),
              sender: 'SYSTEM',
              authorName: 'Sistem',
              text: `Percakapan diambil alih oleh Ops Agent ${chosenAgent}. Bot otomatis dijeda.`,
              timestamp: state.simulatedNow,
            },
          ],
        };
      }),
    });
    persistState(extractPersistSlice(get()));
    get().addToast(`Tiket ${ticketId} diambil alih oleh Ops Agent.`, 'info');
  },

  handBackToBot: (ticketId) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          handledBy: 'BOT',
          status: 'BOT_HANDLED',
          updatedAt: state.simulatedNow,
          messages: [
            ...t.messages,
            {
              id: nextMessageId('sys'),
              sender: 'SYSTEM',
              authorName: 'Sistem',
              text: 'Penanganan dikembalikan ke Chatbot Otomatis.',
              timestamp: state.simulatedNow,
            },
          ],
        };
      }),
    });
    persistState(extractPersistSlice(get()));
    get().addToast(`Tiket ${ticketId} dikembalikan ke otomasi Bot.`, 'success');
  },

  assignTicketAgent: (ticketId, agentName) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, assignedAgent: agentName || undefined, updatedAt: state.simulatedNow }
          : t,
      ),
    });
    persistState(extractPersistSlice(get()));
  },

  updateTicketPriority: (ticketId, priority) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, priority, updatedAt: state.simulatedNow }
          : t,
      ),
    });
    persistState(extractPersistSlice(get()));
  },

  toggleTicketLabel: (ticketId, label) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const exists = t.labels.includes(label);
        const labels = exists
          ? t.labels.filter((l) => l !== label)
          : [...t.labels, label];
        return { ...t, labels, updatedAt: state.simulatedNow };
      }),
    });
    persistState(extractPersistSlice(get()));
  },

  sendAgentReply: (ticketId, text, isPrivateNote = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const agent = t.assignedAgent || REGIONS[t.region].regionalLead;
        return {
          ...t,
          handledBy: isPrivateNote ? t.handledBy : 'AGENT',
          status: isPrivateNote
            ? t.status
            : t.status === 'RESOLVED'
              ? 'ESCALATED'
              : t.status === 'BOT_HANDLED'
                ? 'ESCALATED'
                : t.status,
          assignedAgent: t.assignedAgent || agent,
          updatedAt: state.simulatedNow,
          messages: [
            ...t.messages,
            {
              id: nextMessageId(isPrivateNote ? 'note' : 'agt'),
              sender: 'AGENT',
              authorName: agent,
              text: trimmed,
              timestamp: state.simulatedNow,
              isPrivateNote,
            },
          ],
        };
      }),
    });
    persistState(extractPersistSlice(get()));
    if (isPrivateNote) {
      get().addToast('Catatan internal disimpan (tidak terlihat oleh driver).', 'info');
    }
  },

  resolveTicket: (ticketId) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'RESOLVED',
          slaStatus: 'ON_TRACK',
          activeFlowId: null,
          currentStepId: null,
          csatScore: t.csatScore ?? 5,
          updatedAt: state.simulatedNow,
          messages: [
            ...t.messages,
            {
              id: nextMessageId('sys'),
              sender: 'SYSTEM',
              authorName: 'Sistem',
              text: 'Tiket ditandai Selesai oleh Ops Admin.',
              timestamp: state.simulatedNow,
            },
          ],
        };
      }),
      followUpJobs: state.followUpJobs.map((j) =>
        j.ticketId === ticketId && j.status === 'SCHEDULED'
          ? { ...j, status: 'CANCELLED' }
          : j,
      ),
    });
    persistState(extractPersistSlice(get()));
    get().addToast(`Tiket ${ticketId} ditandai Selesai.`, 'success');
  },

  reopenTicket: (ticketId) => {
    const state = get();
    set({
      tickets: state.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'ESCALATED',
          handledBy: 'AGENT',
          updatedAt: state.simulatedNow,
          messages: [
            ...t.messages,
            {
              id: nextMessageId('sys'),
              sender: 'SYSTEM',
              authorName: 'Sistem',
              text: 'Tiket dibuka kembali untuk tindak lanjut.',
              timestamp: state.simulatedNow,
            },
          ],
        };
      }),
    });
    persistState(extractPersistSlice(get()));
  },

  resetDemo: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    const fresh = createInitialSeedState();
    set({
      regionFilter: 'ALL',
      selectedPersonaId: DRIVER_PERSONAS[0].id,
      activeSimulatorTicketId: null,
      selectedTrackingTicketId: fresh.tickets[0]?.id || '',
      simulatedNow: fresh.simulatedNow,
      branding: fresh.branding,
      flows: fresh.flows,
      autoResponses: fresh.autoResponses,
      followUpRules: fresh.followUpRules,
      followUpJobs: fresh.followUpJobs,
      tickets: fresh.tickets,
      dailyUsage: fresh.dailyUsage,
    });
    get().addToast('Seluruh data demo berhasil direset ke kondisi awal.', 'success');
  },
}));
