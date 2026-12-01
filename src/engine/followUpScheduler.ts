import type {
  FollowUpJob,
  FollowUpRule,
  TicketRecord,
} from '../types/domain';
import { REGIONS } from '../data/seedData';

let jobCounter = 100;
function nextJobId(): string {
  jobCounter += 1;
  return `FU-${Date.now().toString().slice(-4)}-${jobCounter}`;
}

function addMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

function interpolateFollowUpTemplate(
  template: string,
  vars: Record<string, string | number | undefined>,
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const val = vars[key];
    return val === undefined || val === null ? '' : String(val);
  });
}

export function createFollowUpJob(
  rule: FollowUpRule,
  ticket: TicketRecord,
  nowIso: string,
  vars: Record<string, string | number | undefined> = {},
): FollowUpJob {
  const mergedVars: Record<string, string | number | undefined> = {
    driverName: ticket.driverName,
    driverId: ticket.driverId,
    hub: ticket.hub,
    resi: ticket.variables.resi || 'RESI-TERKAIT',
    ...vars,
  };

  return {
    id: nextJobId(),
    ruleId: rule.id,
    ruleName: rule.name,
    ticketId: ticket.id,
    driverId: ticket.driverId,
    driverName: ticket.driverName,
    region: ticket.region,
    hub: ticket.hub,
    scheduledAt: nowIso,
    dueAt: addMinutes(nowIso, rule.delayMinutes),
    status: 'SCHEDULED',
    messageText: interpolateFollowUpTemplate(rule.messageTemplate, mergedVars),
  };
}

export interface ClockAdvanceResult {
  jobs: FollowUpJob[];
  tickets: TicketRecord[];
  sentCount: number;
  escalatedCount: number;
  touchedTicketIds: string[];
}

export function advanceClockAndProcessJobs(
  jobs: FollowUpJob[],
  tickets: TicketRecord[],
  rules: FollowUpRule[],
  targetNowIso: string,
  botName = 'NusaBot Driver Assist',
): ClockAdvanceResult {
  const targetMs = new Date(targetNowIso).getTime();
  const nextTickets = tickets.map((t) => ({
    ...t,
    labels: [...t.labels],
    messages: [...t.messages],
  }));
  const ticketMap = new Map<string, TicketRecord>(nextTickets.map((t) => [t.id, t]));

  let sentCount = 0;
  let escalatedCount = 0;
  const touched = new Set<string>();

  const nextJobs = jobs.map((job): FollowUpJob => {
    const ticket = ticketMap.get(job.ticketId);
    if (ticket && ticket.status === 'RESOLVED' && job.status === 'SCHEDULED') {
      return { ...job, status: 'CANCELLED' };
    }

    const rule = rules.find((r) => r.id === job.ruleId);
    const escalateDelay = rule ? rule.escalateAfterMinutes : 30;
    let updatedJob = { ...job };

    if (updatedJob.status === 'SCHEDULED' && new Date(updatedJob.dueAt).getTime() <= targetMs) {
      updatedJob = {
        ...updatedJob,
        status: 'SENT',
        sentAt: targetNowIso,
        escalateAt: addMinutes(targetNowIso, escalateDelay),
      };
      sentCount += 1;
      touched.add(updatedJob.ticketId);

      if (ticket) {
        ticket.messages.push({
          id: `fu-msg-${updatedJob.id}-${sentCount}`,
          sender: 'BOT',
          authorName: botName,
          text: updatedJob.messageText,
          timestamp: targetNowIso,
          isFollowUp: true,
        });
        ticket.updatedAt = targetNowIso;
        if (ticket.status === 'BOT_HANDLED') {
          ticket.status = 'WAITING_FOLLOWUP';
        }
      }
    }

    if (
      updatedJob.status === 'SENT' &&
      updatedJob.escalateAt &&
      new Date(updatedJob.escalateAt).getTime() <= targetMs
    ) {
      updatedJob = {
        ...updatedJob,
        status: 'ESCALATED',
      };
      escalatedCount += 1;
      touched.add(updatedJob.ticketId);

      if (ticket && ticket.status !== 'RESOLVED') {
        ticket.status = 'ESCALATED';
        ticket.handledBy = 'AGENT';
        ticket.slaStatus = 'AT_RISK';
        if (!ticket.assignedAgent) {
          ticket.assignedAgent = REGIONS[ticket.region].regionalLead;
        }
        if (!ticket.labels.includes('sla-risk')) {
          ticket.labels.push('sla-risk');
        }
        ticket.messages.push({
          id: `fu-esc-${updatedJob.id}-${escalatedCount}`,
          sender: 'SYSTEM',
          authorName: 'Sistem SLA',
          text: 'Follow-up otomatis belum direspons driver hingga batas waktu. Tiket otomatis dieskalasi ke Ops Agent.',
          timestamp: targetNowIso,
        });
        ticket.updatedAt = targetNowIso;
      }
    }

    return updatedJob;
  });

  return {
    jobs: nextJobs,
    tickets: nextTickets,
    sentCount,
    escalatedCount,
    touchedTicketIds: Array.from(touched),
  };
}

export function triggerJobImmediately(
  jobId: string,
  jobs: FollowUpJob[],
  tickets: TicketRecord[],
  rules: FollowUpRule[],
  nowIso: string,
  botName = 'NusaBot Driver Assist',
): { jobs: FollowUpJob[]; tickets: TicketRecord[]; triggered: boolean } {
  const target = jobs.find((j) => j.id === jobId);
  if (!target || target.status !== 'SCHEDULED') {
    return { jobs, tickets, triggered: false };
  }

  const rule = rules.find((r) => r.id === target.ruleId);
  const escalateDelay = rule ? rule.escalateAfterMinutes : 30;

  const nextTickets = tickets.map((t) => {
    if (t.id !== target.ticketId) return t;
    return {
      ...t,
      updatedAt: nowIso,
      status: t.status === 'BOT_HANDLED' ? ('WAITING_FOLLOWUP' as const) : t.status,
      messages: [
        ...t.messages,
        {
          id: `fu-now-${target.id}-${Date.now()}`,
          sender: 'BOT' as const,
          authorName: botName,
          text: target.messageText,
          timestamp: nowIso,
          isFollowUp: true,
        },
      ],
    };
  });

  const nextJobs = jobs.map((j) =>
    j.id === jobId
      ? {
          ...j,
          status: 'SENT' as const,
          sentAt: nowIso,
          escalateAt: addMinutes(nowIso, escalateDelay),
        }
      : j,
  );

  return { jobs: nextJobs, tickets: nextTickets, triggered: true };
}

export function markFollowUpResponded(
  ticketId: string,
  jobs: FollowUpJob[],
): FollowUpJob[] {
  return jobs.map((job) =>
    job.ticketId === ticketId && (job.status === 'SENT' || job.status === 'SCHEDULED')
      ? { ...job, status: 'RESPONDED' }
      : job,
  );
}
