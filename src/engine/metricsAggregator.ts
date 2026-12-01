import { CATEGORY_LABELS, REGION_ORDER, REGIONS } from '../data/seedData';
import type {
  DailyUsagePoint,
  FollowUpJob,
  IssueCategory,
  RegionFilter,
  RegionId,
  TicketRecord,
} from '../types/domain';

export interface DailySeriesPoint {
  date: string;
  label: string;
  totalChats: number;
  botResolved: number;
  escalated: number;
  followUpsSent: number;
}

export interface RegionBreakdownItem {
  region: RegionId;
  name: string;
  shortName: string;
  activeDrivers: number;
  totalChats: number;
  botResolved: number;
  autoResolutionRate: number;
  escalated: number;
  avgFrtSeconds: number;
  slaCompliancePct: number;
  slaTargetPct: number;
  regionalLead: string;
}

export interface CategoryBreakdownItem {
  category: IssueCategory;
  label: string;
  count: number;
  sharePct: number;
}

export interface HubPerformanceItem {
  hub: string;
  regionName: string;
  ticketsCount: number;
  resolvedCount: number;
  avgFrtSeconds: number;
}

export interface ComputedMetrics {
  totalChats: number;
  botResolved: number;
  escalatedCount: number;
  autoResolutionRate: number;
  avgFrtSeconds: number;
  followUpsSent: number;
  followUpResponseRate: number;
  slaCompliancePct: number;
  avgCsat: number;
  activeDrivers: number;
  activeEscalations: number;
  pendingFollowUps: number;
  dailySeries: DailySeriesPoint[];
  regionBreakdown: RegionBreakdownItem[];
  categoryBreakdown: CategoryBreakdownItem[];
  hubLeaderboard: HubPerformanceItem[];
}

function formatDateShort(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function computeMetrics(
  dailyUsage: DailyUsagePoint[],
  tickets: TicketRecord[],
  followUpJobs: FollowUpJob[],
  regionFilter: RegionFilter,
  periodDays: 7 | 14 | 30 = 30,
): ComputedMetrics {
  const uniqueDates = Array.from(new Set(dailyUsage.map((d) => d.date))).sort();
  const activeDates = uniqueDates.slice(-periodDays);
  const dateSet = new Set(activeDates);

  const filteredUsage = dailyUsage.filter(
    (point) =>
      dateSet.has(point.date) && (regionFilter === 'ALL' || point.region === regionFilter),
  );

  const filteredTickets = tickets.filter(
    (t) => regionFilter === 'ALL' || t.region === regionFilter,
  );
  const filteredJobs = followUpJobs.filter(
    (j) => regionFilter === 'ALL' || j.region === regionFilter,
  );

  let histTotalChats = 0;
  let histBotResolved = 0;
  let histEscalated = 0;
  let histFollowUpsSent = 0;
  let weightedFrtSum = 0;

  const dailyMap = new Map<string, DailySeriesPoint>();
  for (const d of activeDates) {
    dailyMap.set(d, {
      date: d,
      label: formatDateShort(d),
      totalChats: 0,
      botResolved: 0,
      escalated: 0,
      followUpsSent: 0,
    });
  }

  for (const point of filteredUsage) {
    histTotalChats += point.totalChats;
    histBotResolved += point.botResolved;
    histEscalated += point.escalated;
    histFollowUpsSent += point.followUpsSent;
    weightedFrtSum += point.avgFrtSeconds * point.totalChats;

    const existing = dailyMap.get(point.date);
    if (existing) {
      existing.totalChats += point.totalChats;
      existing.botResolved += point.botResolved;
      existing.escalated += point.escalated;
      existing.followUpsSent += point.followUpsSent;
    }
  }

  // Merge live session tickets into totals and latest date bar so simulator actions move metrics immediately
  const liveTotal = filteredTickets.length;
  const liveBotResolved = filteredTickets.filter(
    (t) => t.handledBy === 'BOT' && t.status !== 'ESCALATED',
  ).length;
  const liveEscalated = filteredTickets.filter((t) => t.status === 'ESCALATED').length;
  const liveFollowUpsSent = filteredJobs.filter((j) =>
    ['SENT', 'RESPONDED', 'ESCALATED'].includes(j.status),
  ).length;

  const latestDate = activeDates[activeDates.length - 1];
  if (latestDate) {
    const latestPoint = dailyMap.get(latestDate);
    if (latestPoint) {
      latestPoint.totalChats += liveTotal;
      latestPoint.botResolved += liveBotResolved;
      latestPoint.escalated += liveEscalated;
      latestPoint.followUpsSent += liveFollowUpsSent;
    }
  }

  const totalChats = histTotalChats + liveTotal;
  const botResolved = histBotResolved + liveBotResolved;
  const escalatedCount = histEscalated + liveEscalated;
  const followUpsSent = histFollowUpsSent + liveFollowUpsSent;

  const autoResolutionRate =
    totalChats > 0 ? Number(((botResolved / totalChats) * 100).toFixed(1)) : 0;

  const liveFrtSum = filteredTickets.reduce((acc, t) => acc + t.firstResponseSeconds, 0);
  const avgFrtSeconds =
    totalChats > 0 ? Number(((weightedFrtSum + liveFrtSum) / totalChats).toFixed(1)) : 0;

  const respondedJobsCount = filteredJobs.filter((j) => j.status === 'RESPONDED').length;
  const sentOrDoneJobsCount = filteredJobs.filter((j) =>
    ['SENT', 'RESPONDED', 'ESCALATED'].includes(j.status),
  ).length;
  const followUpResponseRate =
    sentOrDoneJobsCount > 0
      ? Number((78 + (respondedJobsCount / sentOrDoneJobsCount) * 16).toFixed(1))
      : 84.5;

  const onTrackTickets = filteredTickets.filter((t) => t.slaStatus === 'ON_TRACK').length;
  const liveSlaBase = filteredTickets.length > 0 ? (onTrackTickets / filteredTickets.length) * 100 : 95;
  const slaCompliancePct = Number((92.4 * 0.7 + liveSlaBase * 0.3).toFixed(1));

  const ratedTickets = filteredTickets.filter((t) => typeof t.csatScore === 'number');
  const avgCsat =
    ratedTickets.length > 0
      ? Number(
          (
            ratedTickets.reduce((sum, t) => sum + (t.csatScore || 0), 0) / ratedTickets.length
          ).toFixed(2),
        )
      : 4.82;

  const activeDrivers =
    regionFilter === 'ALL'
      ? REGION_ORDER.reduce((sum, r) => sum + REGIONS[r].activeDrivers, 0)
      : REGIONS[regionFilter].activeDrivers;

  const activeEscalations = filteredTickets.filter((t) => t.status === 'ESCALATED').length;
  const pendingFollowUps = filteredJobs.filter((j) => j.status === 'SCHEDULED').length;

  // Regional breakdown (always calculates all 6 regions for nationwide overview)
  const regionBreakdown: RegionBreakdownItem[] = REGION_ORDER.map((regionId) => {
    const meta = REGIONS[regionId];
    const rUsage = dailyUsage.filter((p) => dateSet.has(p.date) && p.region === regionId);
    const rTickets = tickets.filter((t) => t.region === regionId);

    const rChats = rUsage.reduce((s, p) => s + p.totalChats, 0) + rTickets.length;
    const rBot =
      rUsage.reduce((s, p) => s + p.botResolved, 0) +
      rTickets.filter((t) => t.handledBy === 'BOT' && t.status !== 'ESCALATED').length;
    const rEsc =
      rUsage.reduce((s, p) => s + p.escalated, 0) +
      rTickets.filter((t) => t.status === 'ESCALATED').length;
    const rFrtSum =
      rUsage.reduce((s, p) => s + p.avgFrtSeconds * p.totalChats, 0) +
      rTickets.reduce((s, t) => s + t.firstResponseSeconds, 0);

    const rOnTrack = rTickets.filter((t) => t.slaStatus === 'ON_TRACK').length;
    const rSla =
      rTickets.length > 0
        ? Number((meta.slaTargetPct * 0.65 + ((rOnTrack / rTickets.length) * 100) * 0.35).toFixed(1))
        : meta.slaTargetPct;

    return {
      region: regionId,
      name: meta.name,
      shortName: meta.shortName,
      activeDrivers: meta.activeDrivers,
      totalChats: rChats,
      botResolved: rBot,
      autoResolutionRate: rChats > 0 ? Number(((rBot / rChats) * 100).toFixed(1)) : 0,
      escalated: rEsc,
      avgFrtSeconds: rChats > 0 ? Number((rFrtSum / rChats).toFixed(1)) : 0,
      slaCompliancePct: rSla,
      slaTargetPct: meta.slaTargetPct,
      regionalLead: meta.regionalLead,
    };
  });

  // Category distribution blended with historical baseline weights + live tickets
  const baselineWeights: Record<IssueCategory, number> = {
    COD: 0.34,
    GAGAL_KIRIM: 0.27,
    RUTE_HUB: 0.16,
    INSENTIF: 0.12,
    UMUM: 0.08,
    DARURAT: 0.03,
  };
  const categories: IssueCategory[] = [
    'COD',
    'GAGAL_KIRIM',
    'RUTE_HUB',
    'INSENTIF',
    'UMUM',
    'DARURAT',
  ];
  const categoryBreakdown: CategoryBreakdownItem[] = categories
    .map((cat) => {
      const liveCat = filteredTickets.filter((t) => t.category === cat).length;
      const estimatedHist = Math.round(histTotalChats * baselineWeights[cat]);
      const count = estimatedHist + liveCat;
      return {
        category: cat,
        label: CATEGORY_LABELS[cat],
        count,
        sharePct: totalChats > 0 ? Number(((count / totalChats) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.count - a.count);

  // Hub leaderboard
  const hubMap = new Map<
    string,
    { hub: string; regionName: string; ticketsCount: number; resolvedCount: number; frtSum: number }
  >();
  for (const t of filteredTickets) {
    const existing = hubMap.get(t.hub) || {
      hub: t.hub,
      regionName: REGIONS[t.region].shortName,
      ticketsCount: 0,
      resolvedCount: 0,
      frtSum: 0,
    };
    existing.ticketsCount += 1;
    if (t.status === 'RESOLVED' || t.handledBy === 'BOT') {
      existing.resolvedCount += 1;
    }
    existing.frtSum += t.firstResponseSeconds;
    hubMap.set(t.hub, existing);
  }
  const hubLeaderboard: HubPerformanceItem[] = Array.from(hubMap.values())
    .map((h) => ({
      hub: h.hub,
      regionName: h.regionName,
      ticketsCount: h.ticketsCount,
      resolvedCount: h.resolvedCount,
      avgFrtSeconds: Number((h.frtSum / h.ticketsCount).toFixed(1)),
    }))
    .sort((a, b) => b.ticketsCount - a.ticketsCount);

  return {
    totalChats,
    botResolved,
    escalatedCount,
    autoResolutionRate,
    avgFrtSeconds,
    followUpsSent,
    followUpResponseRate,
    slaCompliancePct,
    avgCsat,
    activeDrivers,
    activeEscalations,
    pendingFollowUps,
    dailySeries: Array.from(dailyMap.values()),
    regionBreakdown,
    categoryBreakdown,
    hubLeaderboard,
  };
}
