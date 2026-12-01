import type {
  AutoResponseTemplate,
  BrandingConfig,
  ChatMessage,
  ConversationFlow,
  DriverPersona,
  FlowAction,
  FlowOption,
  FlowStep,
  FollowUpJob,
  FollowUpRule,
  TicketRecord,
} from '../types/domain';
import { REGIONS } from '../data/seedData';
import { createFollowUpJob, markFollowUpResponded } from './followUpScheduler';

let msgCounter = 1;
export function nextMessageId(prefix = 'msg'): string {
  msgCounter += 1;
  return `${prefix}-${Date.now()}-${msgCounter}`;
}

export function interpolateTemplate(
  template: string,
  vars: Record<string, string | number | undefined>,
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const val = vars[key];
    if (val === undefined || val === null) {
      return '';
    }
    return String(val);
  });
}

export function buildTemplateVars(
  driver: DriverPersona,
  branding: BrandingConfig,
  extraVars: Record<string, string> = {},
): Record<string, string> {
  return {
    driverName: driver.name,
    driverId: driver.id,
    hub: driver.hub,
    vehicle: driver.vehicle,
    activeParcels: String(driver.activeParcels),
    botName: branding.botName,
    companyName: branding.companyName,
    resi: extraVars.resi || 'RESI-BARU',
    ...extraVars,
  };
}

export function buildWelcomeOptions(flows: ConversationFlow[]): FlowOption[] {
  return flows
    .filter((flow) => flow.enabled)
    .map((flow) => ({
      id: `menu::${flow.id}`,
      label: flow.name,
      nextStepId: flow.entryStepId,
    }));
}

export function buildWelcomeMenu(
  flows: ConversationFlow[],
  driver: DriverPersona,
  branding: BrandingConfig,
): { text: string; options: FlowOption[] } {
  const vars = buildTemplateVars(driver, branding);
  return {
    text: interpolateTemplate(branding.welcomeGreeting, vars),
    options: buildWelcomeOptions(flows),
  };
}

export type IntentMatchResult =
  | { kind: 'FLOW'; flowId: string; score: number }
  | { kind: 'AUTO_RESPONSE'; autoResponseId: string; score: number }
  | { kind: 'NONE' };

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s/-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function matchIntent(
  input: string,
  flows: ConversationFlow[],
  autoResponses: AutoResponseTemplate[],
): IntentMatchResult {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return { kind: 'NONE' };

  if (trimmed.startsWith('/')) {
    const code = trimmed.slice(1).split(/\s+/)[0];
    const matchedByShortcode = autoResponses.find(
      (ar) => ar.enabled && ar.shortcode.toLowerCase() === code,
    );
    if (matchedByShortcode) {
      return { kind: 'AUTO_RESPONSE', autoResponseId: matchedByShortcode.id, score: 100 };
    }
  }

  const tokens = tokenize(trimmed);

  let bestFlow: { id: string; score: number } | null = null;
  for (const flow of flows) {
    if (!flow.enabled) continue;
    let score = 0;
    for (const kw of flow.triggerKeywords) {
      const normalizedKw = kw.toLowerCase().trim();
      if (!normalizedKw) continue;
      if (tokens.includes(normalizedKw)) {
        score += 10;
      } else if (trimmed.includes(normalizedKw)) {
        score += 6;
      }
    }
    if (trimmed.includes(flow.name.toLowerCase())) {
      score += 8;
    }
    if (score > 0 && (!bestFlow || score > bestFlow.score)) {
      bestFlow = { id: flow.id, score };
    }
  }

  let bestAuto: { id: string; score: number } | null = null;
  for (const ar of autoResponses) {
    if (!ar.enabled) continue;
    let score = 0;
    for (const kw of ar.keywords) {
      const normalizedKw = kw.toLowerCase().trim();
      if (!normalizedKw) continue;
      if (tokens.includes(normalizedKw)) {
        score += 9;
      } else if (trimmed.includes(normalizedKw)) {
        score += 5;
      }
    }
    if (score > 0 && (!bestAuto || score > bestAuto.score)) {
      bestAuto = { id: ar.id, score };
    }
  }

  if (bestFlow && (!bestAuto || bestFlow.score >= bestAuto.score)) {
    return { kind: 'FLOW', flowId: bestFlow.id, score: bestFlow.score };
  }
  if (bestAuto) {
    return { kind: 'AUTO_RESPONSE', autoResponseId: bestAuto.id, score: bestAuto.score };
  }
  return { kind: 'NONE' };
}

export interface ProcessDriverMessageContext {
  ticket: TicketRecord;
  driver: DriverPersona;
  text: string;
  optionId?: string;
  flows: ConversationFlow[];
  autoResponses: AutoResponseTemplate[];
  followUpRules: FollowUpRule[];
  followUpJobs: FollowUpJob[];
  branding: BrandingConfig;
  nowIso: string;
}

export interface ProcessDriverMessageResult {
  updatedTicket: TicketRecord;
  updatedFollowUpJobs: FollowUpJob[];
  newFollowUpJob: FollowUpJob | null;
  matchedAutoResponseId: string | null;
}

const PRIORITY_RANK = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4,
} as const;

function applyStepActions(
  ticket: TicketRecord,
  actions: FlowAction[] | undefined,
  driver: DriverPersona,
  branding: BrandingConfig,
  followUpRules: FollowUpRule[],
  nowIso: string,
): { ticket: TicketRecord; newFollowUpJob: FollowUpJob | null } {
  if (!actions || actions.length === 0) {
    return { ticket, newFollowUpJob: null };
  }

  let next = { ...ticket, labels: [...ticket.labels] };
  let createdJob: FollowUpJob | null = null;
  const vars = buildTemplateVars(driver, branding, next.variables);

  for (const action of actions) {
    if (action.addLabel && !next.labels.includes(action.addLabel)) {
      next.labels.push(action.addLabel);
    }
    if (action.category) {
      next.category = action.category;
    }
    if (action.priority && PRIORITY_RANK[action.priority] > PRIORITY_RANK[next.priority]) {
      next.priority = action.priority;
    }

    if (action.type === 'CREATE_TICKET') {
      if (next.status === 'RESOLVED') {
        next.status = 'BOT_HANDLED';
      }
    } else if (action.type === 'ESCALATE_AGENT') {
      next.status = 'ESCALATED';
      next.handledBy = 'AGENT';
      if (!next.assignedAgent && branding.autoAssign) {
        next.assignedAgent = REGIONS[driver.region].regionalLead;
      }
      if (next.priority === 'CRITICAL') {
        next.slaStatus = 'AT_RISK';
      }
    } else if (action.type === 'SCHEDULE_FOLLOWUP' && action.followUpRuleId) {
      const rule = followUpRules.find((r) => r.id === action.followUpRuleId && r.enabled);
      if (rule) {
        createdJob = createFollowUpJob(rule, next, nowIso, vars);
        if (next.status !== 'ESCALATED') {
          next.status = 'WAITING_FOLLOWUP';
        }
      }
    } else if (action.type === 'RESOLVE_TICKET') {
      next.status = 'RESOLVED';
      next.handledBy = 'BOT';
      next.activeFlowId = null;
      next.currentStepId = null;
      next.slaStatus = 'ON_TRACK';
      if (branding.csatEnabled && !next.csatScore) {
        next.csatScore = 5;
      }
    }
  }

  return { ticket: next, newFollowUpJob: createdJob };
}

function enterFlowStep(
  ticket: TicketRecord,
  flow: ConversationFlow,
  step: FlowStep,
  driver: DriverPersona,
  branding: BrandingConfig,
  followUpRules: FollowUpRule[],
  nowIso: string,
): {
  ticket: TicketRecord;
  botMessage: ChatMessage;
  newFollowUpJob: FollowUpJob | null;
} {
  let nextTicket: TicketRecord = {
    ...ticket,
    category: flow.category,
    activeFlowId: flow.id,
    currentStepId: step.id,
    updatedAt: nowIso,
  };

  const actionResult = applyStepActions(
    nextTicket,
    step.actions,
    driver,
    branding,
    followUpRules,
    nowIso,
  );
  nextTicket = actionResult.ticket;

  const vars = buildTemplateVars(driver, branding, nextTicket.variables);
  const botText = interpolateTemplate(step.botMessage, vars);
  const botMessage: ChatMessage = {
    id: nextMessageId('bot'),
    sender: 'BOT',
    authorName: branding.botName,
    text: botText,
    timestamp: nowIso,
    options: step.options.length > 0 ? step.options : undefined,
  };

  return {
    ticket: nextTicket,
    botMessage,
    newFollowUpJob: actionResult.newFollowUpJob,
  };
}

export function processDriverMessage(
  ctx: ProcessDriverMessageContext,
): ProcessDriverMessageResult {
  const {
    ticket,
    driver,
    text,
    optionId,
    flows,
    autoResponses,
    followUpRules,
    followUpJobs,
    branding,
    nowIso,
  } = ctx;

  const driverMsg: ChatMessage = {
    id: nextMessageId('drv'),
    sender: 'DRIVER',
    authorName: driver.name,
    text: text.trim(),
    timestamp: nowIso,
  };

  const updatedFollowUpJobs = markFollowUpResponded(ticket.id, followUpJobs);

  let nextTicket: TicketRecord = {
    ...ticket,
    messages: [...ticket.messages, driverMsg],
    updatedAt: nowIso,
    labels: [...ticket.labels],
    variables: { ...ticket.variables },
  };

  // Guard: If an Ops Agent has taken over an escalated conversation, bot remains silent.
  if (nextTicket.handledBy === 'AGENT' && nextTicket.status === 'ESCALATED') {
    return {
      updatedTicket: nextTicket,
      updatedFollowUpJobs,
      newFollowUpJob: null,
      matchedAutoResponseId: null,
    };
  }

  // Guard: If Agent Bot is paused in Platform Setup, route directly to Ops Agent.
  if (!branding.botActive) {
    nextTicket.status = 'ESCALATED';
    nextTicket.handledBy = 'AGENT';
    if (!nextTicket.assignedAgent && branding.autoAssign) {
      nextTicket.assignedAgent = REGIONS[driver.region].regionalLead;
    }
    const noticeMsg: ChatMessage = {
      id: nextMessageId('sys'),
      sender: 'SYSTEM',
      authorName: 'Sistem',
      text: 'Agent Bot sedang dijeda oleh Super Admin. Pesan diteruskan ke antrean Ops Agent.',
      timestamp: nowIso,
    };
    nextTicket.messages.push(noticeMsg);
    return {
      updatedTicket: nextTicket,
      updatedFollowUpJobs,
      newFollowUpJob: null,
      matchedAutoResponseId: null,
    };
  }

  const normalized = text.trim().toLowerCase();

  // Menu / reset keyword
  if (!optionId && ['menu', 'halo', 'hi', 'mulai', 'start', 'bantuan'].includes(normalized)) {
    const welcome = buildWelcomeMenu(flows, driver, branding);
    nextTicket.activeFlowId = null;
    nextTicket.currentStepId = null;
    nextTicket.messages.push({
      id: nextMessageId('bot'),
      sender: 'BOT',
      authorName: branding.botName,
      text: welcome.text,
      timestamp: nowIso,
      options: welcome.options,
    });
    return {
      updatedTicket: nextTicket,
      updatedFollowUpJobs,
      newFollowUpJob: null,
      matchedAutoResponseId: null,
    };
  }

  // Quick menu option click: menu::<flowId>
  if (optionId && optionId.startsWith('menu::')) {
    const flowId = optionId.slice('menu::'.length);
    const targetFlow = flows.find((f) => f.id === flowId && f.enabled);
    if (targetFlow && targetFlow.steps[targetFlow.entryStepId]) {
      const entered = enterFlowStep(
        nextTicket,
        targetFlow,
        targetFlow.steps[targetFlow.entryStepId],
        driver,
        branding,
        followUpRules,
        nowIso,
      );
      entered.ticket.messages.push(entered.botMessage);
      return {
        updatedTicket: entered.ticket,
        updatedFollowUpJobs,
        newFollowUpJob: entered.newFollowUpJob,
        matchedAutoResponseId: null,
      };
    }
  }

  // Active flow progression
  if (nextTicket.activeFlowId && nextTicket.currentStepId) {
    const activeFlow = flows.find((f) => f.id === nextTicket.activeFlowId && f.enabled);
    const currentStep = activeFlow?.steps[nextTicket.currentStepId];

    if (activeFlow && currentStep) {
      // Option click or text matching an option label
      const matchedOption =
        (optionId ? currentStep.options.find((o) => o.id === optionId) : undefined) ||
        currentStep.options.find((o) => o.label.toLowerCase() === normalized);

      if (matchedOption) {
        if (matchedOption.nextStepId && activeFlow.steps[matchedOption.nextStepId]) {
          const entered = enterFlowStep(
            nextTicket,
            activeFlow,
            activeFlow.steps[matchedOption.nextStepId],
            driver,
            branding,
            followUpRules,
            nowIso,
          );
          entered.ticket.messages.push(entered.botMessage);
          return {
            updatedTicket: entered.ticket,
            updatedFollowUpJobs,
            newFollowUpJob: entered.newFollowUpJob,
            matchedAutoResponseId: null,
          };
        }
        const welcome = buildWelcomeMenu(flows, driver, branding);
        nextTicket.activeFlowId = null;
        nextTicket.currentStepId = null;
        nextTicket.messages.push({
          id: nextMessageId('bot'),
          sender: 'BOT',
          authorName: branding.botName,
          text: welcome.text,
          timestamp: nowIso,
          options: welcome.options,
        });
        return {
          updatedTicket: nextTicket,
          updatedFollowUpJobs,
          newFollowUpJob: null,
          matchedAutoResponseId: null,
        };
      }

      // Free input capture step (e.g., nomor resi)
      if (currentStep.expectFreeInput && text.trim().length > 0) {
        const varKey = currentStep.inputVariableName || 'input';
        nextTicket.variables[varKey] = text.trim().toUpperCase();
        if (currentStep.nextStepOnInput && activeFlow.steps[currentStep.nextStepOnInput]) {
          const entered = enterFlowStep(
            nextTicket,
            activeFlow,
            activeFlow.steps[currentStep.nextStepOnInput],
            driver,
            branding,
            followUpRules,
            nowIso,
          );
          entered.ticket.messages.push(entered.botMessage);
          return {
            updatedTicket: entered.ticket,
            updatedFollowUpJobs,
            newFollowUpJob: entered.newFollowUpJob,
            matchedAutoResponseId: null,
          };
        }
      }
    }
  }

  // Intent matching across enabled flows and auto-responses
  const match = matchIntent(text, flows, autoResponses);
  if (match.kind === 'FLOW') {
    const flow = flows.find((f) => f.id === match.flowId);
    const entryStep = flow ? flow.steps[flow.entryStepId] : undefined;
    if (flow && entryStep) {
      const entered = enterFlowStep(
        nextTicket,
        flow,
        entryStep,
        driver,
        branding,
        followUpRules,
        nowIso,
      );
      entered.ticket.messages.push(entered.botMessage);
      return {
        updatedTicket: entered.ticket,
        updatedFollowUpJobs,
        newFollowUpJob: entered.newFollowUpJob,
        matchedAutoResponseId: null,
      };
    }
  }

  if (match.kind === 'AUTO_RESPONSE') {
    const ar = autoResponses.find((a) => a.id === match.autoResponseId);
    if (ar) {
      const vars = buildTemplateVars(driver, branding, nextTicket.variables);
      nextTicket.category = ar.category;
      nextTicket.activeFlowId = null;
      nextTicket.currentStepId = null;
      nextTicket.messages.push({
        id: nextMessageId('bot'),
        sender: 'BOT',
        authorName: branding.botName,
        text: interpolateTemplate(ar.responseText, vars),
        timestamp: nowIso,
        options: buildWelcomeOptions(flows),
      });
      return {
        updatedTicket: nextTicket,
        updatedFollowUpJobs,
        newFollowUpJob: null,
        matchedAutoResponseId: ar.id,
      };
    }
  }

  // Fallback response
  const vars = buildTemplateVars(driver, branding, nextTicket.variables);
  nextTicket.activeFlowId = null;
  nextTicket.currentStepId = null;
  nextTicket.messages.push({
    id: nextMessageId('bot'),
    sender: 'BOT',
    authorName: branding.botName,
    text: interpolateTemplate(branding.fallbackMessage, vars),
    timestamp: nowIso,
    options: buildWelcomeOptions(flows),
  });

  return {
    updatedTicket: nextTicket,
    updatedFollowUpJobs,
    newFollowUpJob: null,
    matchedAutoResponseId: null,
  };
}
