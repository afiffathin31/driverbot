export type RegionId =
  | 'JABODETABEK'
  | 'JABAR_JATENG'
  | 'JATIM_BALI'
  | 'SUMATRA'
  | 'KALIMANTAN'
  | 'SULAWESI_TIMUR';

export type RegionFilter = 'ALL' | RegionId;

export interface RegionMeta {
  id: RegionId;
  name: string;
  shortName: string;
  hubs: string[];
  activeDrivers: number;
  slaTargetPct: number;
  regionalLead: string;
}

export type IssueCategory =
  | 'COD'
  | 'GAGAL_KIRIM'
  | 'RUTE_HUB'
  | 'INSENTIF'
  | 'DARURAT'
  | 'UMUM';

export type AccentPreset = 'teal' | 'navy' | 'emerald' | 'orange' | 'crimson';

export interface BrandingConfig {
  companyName: string;
  botName: string;
  botPhone: string;
  accentPreset: AccentPreset;
  botActive: boolean;
  operatingHours: string;
  autoAssign: boolean;
  csatEnabled: boolean;
  webhookPreviewUrl: string;
  welcomeGreeting: string;
  fallbackMessage: string;
}

export interface FlowOption {
  id: string;
  label: string;
  nextStepId: string | null;
}

export type FlowActionType =
  | 'CREATE_TICKET'
  | 'SCHEDULE_FOLLOWUP'
  | 'ESCALATE_AGENT'
  | 'RESOLVE_TICKET';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface FlowAction {
  type: FlowActionType;
  category?: IssueCategory;
  priority?: TicketPriority;
  followUpRuleId?: string;
  addLabel?: string;
}

export interface FlowStep {
  id: string;
  title: string;
  botMessage: string;
  expectFreeInput?: boolean;
  inputVariableName?: string;
  inputPlaceholder?: string;
  nextStepOnInput?: string | null;
  options: FlowOption[];
  actions?: FlowAction[];
}

export interface ConversationFlow {
  id: string;
  name: string;
  description: string;
  category: IssueCategory;
  enabled: boolean;
  triggerKeywords: string[];
  entryStepId: string;
  steps: Record<string, FlowStep>;
}

export interface AutoResponseTemplate {
  id: string;
  title: string;
  shortcode: string;
  category: IssueCategory;
  keywords: string[];
  responseText: string;
  enabled: boolean;
  hitCount: number;
}

export interface FollowUpRule {
  id: string;
  name: string;
  category: IssueCategory;
  delayMinutes: number;
  escalateAfterMinutes: number;
  messageTemplate: string;
  enabled: boolean;
}

export type FollowUpJobStatus = 'SCHEDULED' | 'SENT' | 'RESPONDED' | 'ESCALATED' | 'CANCELLED';

export interface FollowUpJob {
  id: string;
  ruleId: string;
  ruleName: string;
  ticketId: string;
  driverId: string;
  driverName: string;
  region: RegionId;
  hub: string;
  scheduledAt: string;
  dueAt: string;
  sentAt?: string;
  escalateAt?: string;
  status: FollowUpJobStatus;
  messageText: string;
}

export type MessageSender = 'DRIVER' | 'BOT' | 'AGENT' | 'SYSTEM';

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  authorName?: string;
  text: string;
  timestamp: string;
  options?: FlowOption[];
  isFollowUp?: boolean;
  isPrivateNote?: boolean;
}

export interface DriverPersona {
  id: string;
  name: string;
  phone: string;
  region: RegionId;
  hub: string;
  vehicle: string;
  activeParcels: number;
  codBalance: number;
}

export interface OpsAgent {
  id: string;
  name: string;
  role: string;
  regionCoverage: string;
}

export type TicketStatus = 'BOT_HANDLED' | 'WAITING_FOLLOWUP' | 'ESCALATED' | 'RESOLVED';
export type SlaStatus = 'ON_TRACK' | 'AT_RISK' | 'BREACHED';

export interface TicketRecord {
  id: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  region: RegionId;
  hub: string;
  vehicle: string;
  activeParcels: number;
  codBalance: number;
  category: IssueCategory;
  priority: TicketPriority;
  status: TicketStatus;
  handledBy: 'BOT' | 'AGENT';
  assignedAgent?: string;
  labels: string[];
  slaStatus: SlaStatus;
  csatScore?: number;
  activeFlowId: string | null;
  currentStepId: string | null;
  variables: Record<string, string>;
  createdAt: string;
  updatedAt: string;
  firstResponseSeconds: number;
  messages: ChatMessage[];
}

export interface DailyUsagePoint {
  date: string;
  region: RegionId;
  totalChats: number;
  botResolved: number;
  escalated: number;
  followUpsSent: number;
  avgFrtSeconds: number;
}

export type NavSection =
  | 'dashboard'
  | 'flows'
  | 'automation'
  | 'tracking'
  | 'reports';

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}
