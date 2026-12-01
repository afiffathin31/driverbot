import { describe, expect, it } from 'vitest';
import { createInitialSeedState, DRIVER_PERSONAS } from '../../data/seedData';
import type { TicketRecord } from '../../types/domain';
import {
  buildWelcomeMenu,
  interpolateTemplate,
  matchIntent,
  processDriverMessage,
} from '../flowEngine';

function makeBlankTicket(nowIso: string): TicketRecord {
  const driver = DRIVER_PERSONAS[0];
  return {
    id: 'TKT-TEST-1',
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
    firstResponseSeconds: 3,
    messages: [],
  };
}

describe('flowEngine', () => {
  const nowIso = '2026-12-01T10:00:00.000Z';

  it('interpolates template variables cleanly without leaving raw braces', () => {
    const out = interpolateTemplate('Halo {{driverName}} dari {{hub}} resi {{missingKey}}', {
      driverName: 'Budi Santoso',
      hub: 'Hub Cakung DC',
    });
    expect(out).toBe('Halo Budi Santoso dari Hub Cakung DC resi ');
  });

  it('matches enabled flows and auto-responses including /shortcode', () => {
    const seed = createInitialSeedState(nowIso);
    expect(matchIntent('kendala qris cod nih', seed.flows, seed.autoResponses)).toMatchObject({
      kind: 'FLOW',
      flowId: 'flow-cod',
    });
    expect(matchIntent('/jamhub', seed.flows, seed.autoResponses)).toMatchObject({
      kind: 'AUTO_RESPONSE',
      autoResponseId: 'ar-jam-hub',
    });
  });

  it('progresses through COD flow, captures resi variable, and schedules follow-up', () => {
    const seed = createInitialSeedState(nowIso);
    const driver = DRIVER_PERSONAS[0];
    let ticket = makeBlankTicket(nowIso);

    // Step 1: Driver asks about COD
    const step1 = processDriverMessage({
      ticket,
      driver,
      text: 'Saya ada kendala COD',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    ticket = step1.updatedTicket;
    expect(ticket.activeFlowId).toBe('flow-cod');
    expect(ticket.currentStepId).toBe('cod-ask-resi');

    // Step 2: Driver provides resi number
    const step2 = processDriverMessage({
      ticket,
      driver,
      text: 'JKT-998811',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    ticket = step2.updatedTicket;
    expect(ticket.variables.resi).toBe('JKT-998811');
    expect(ticket.currentStepId).toBe('cod-choose-issue');

    // Step 3: Driver picks QRIS option
    const step3 = processDriverMessage({
      ticket,
      driver,
      text: 'QRIS / Link Bayar Gagal',
      optionId: 'opt-cod-qris',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    ticket = step3.updatedTicket;
    expect(ticket.status).toBe('WAITING_FOLLOWUP');
    expect(ticket.labels).toContain('cod-qris');
    expect(step3.newFollowUpJob).not.toBeNull();
    expect(step3.newFollowUpJob?.messageText).toContain('JKT-998811');
  });

  it('escalates immediately on Darurat SOS flow and mutes bot after agent takeover', () => {
    const seed = createInitialSeedState(nowIso);
    const driver = DRIVER_PERSONAS[2];
    let ticket = makeBlankTicket(nowIso);

    const sosStart = processDriverMessage({
      ticket,
      driver,
      text: 'SOS darurat ban bocor',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    ticket = sosStart.updatedTicket;

    const sosDispatch = processDriverMessage({
      ticket,
      driver,
      text: 'Mogok / Ban Bocor di Rute',
      optionId: 'opt-sos-mogok',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    ticket = sosDispatch.updatedTicket;
    expect(ticket.status).toBe('ESCALATED');
    expect(ticket.priority).toBe('CRITICAL');
    expect(ticket.handledBy).toBe('AGENT');

    // Subsequent message from driver should NOT trigger an automatic bot reply
    const msgCountBefore = ticket.messages.length;
    const afterTakeover = processDriverMessage({
      ticket,
      driver,
      text: 'Saya di depan SPBU',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    expect(afterTakeover.updatedTicket.messages.length).toBe(msgCountBefore + 1);
    expect(afterTakeover.updatedTicket.messages.at(-1)?.sender).toBe('DRIVER');
  });

  it('excludes disabled flows from welcome menu and uses live edited flow text', () => {
    const seed = createInitialSeedState(nowIso);
    seed.flows[0].enabled = false;
    const menu = buildWelcomeMenu(seed.flows, DRIVER_PERSONAS[0], seed.branding);
    expect(menu.options.some((o) => o.id === 'menu::flow-cod')).toBe(false);

    // Edit flow-rute-hub text live
    seed.flows[2].steps['hub-menu'].botMessage = 'Teks baru hub {{hub}}';
    const res = processDriverMessage({
      ticket: makeBlankTicket(nowIso),
      driver: DRIVER_PERSONAS[0],
      text: 'cek antrean hub',
      flows: seed.flows,
      autoResponses: seed.autoResponses,
      followUpRules: seed.followUpRules,
      followUpJobs: seed.followUpJobs,
      branding: seed.branding,
      nowIso,
    });
    expect(res.updatedTicket.messages.at(-1)?.text).toBe('Teks baru hub Hub Cakung DC');
  });
});
