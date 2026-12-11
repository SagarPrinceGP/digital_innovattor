import { describe, expect, it } from 'vitest';
import {
  createISTDate,
  evaluateCutoffIST,
  getISTComponents,
  processNewOrder,
} from '../shared/tiffinLogic';

describe('10:00 AM IST Cutoff Enforcement', () => {
  const testDate = '2026-12-11';

  it('accepts orders submitted before 10:00 AM IST', () => {
    const earlyMorning = createISTDate(testDate, '08:40:00');
    const nineTwelve = createISTDate(testDate, '09:12:00');
    const nineFiftyEight = createISTDate(testDate, '09:58:00');
    const oneSecondBefore = createISTDate(testDate, '09:59:59');

    expect(evaluateCutoffIST(earlyMorning).accepted).toBe(true);
    expect(evaluateCutoffIST(nineTwelve).accepted).toBe(true);
    expect(evaluateCutoffIST(nineFiftyEight).accepted).toBe(true);
    expect(evaluateCutoffIST(oneSecondBefore).accepted).toBe(true);
  });

  it('rejects an order submitted at exactly 10:00:00 AM IST', () => {
    const exactCutoff = createISTDate(testDate, '10:00:00');
    const evaluation = evaluateCutoffIST(exactCutoff);

    expect(evaluation.accepted).toBe(false);
    expect(evaluation.hour).toBe(10);
    expect(evaluation.minute).toBe(0);
    expect(evaluation.istTimeFormatted).toBe('10:00 AM');
    expect(evaluation.message).toMatch(/rejected/i);

    const processed = processNewOrder({
      officeName: 'Chamundi Tech Park',
      contactPerson: 'Suresh Babu',
      phoneNumber: '9845012345',
      vegQuantity: 25,
      nonVegQuantity: 5,
      orderDate: testDate,
      submittedAt: exactCutoff,
    });

    expect(processed.order?.status).toBe('REJECTED');
    expect(processed.order?.assignedKitchen).toBeNull();
  });

  it('rejects orders submitted after 10:00 AM IST', () => {
    const oneSecondAfter = createISTDate(testDate, '10:00:01');
    const tenOhFour = createISTDate(testDate, '10:04:00');
    const afternoon = createISTDate(testDate, '14:30:00');

    expect(evaluateCutoffIST(oneSecondAfter).accepted).toBe(false);
    expect(evaluateCutoffIST(tenOhFour).accepted).toBe(false);
    expect(evaluateCutoffIST(afternoon).accepted).toBe(false);
  });

  it('evaluates UTC timestamps strictly in Indian Standard Time (UTC+05:30)', () => {
    // 04:29:59 UTC == 09:59:59 IST -> Accepted
    const utcBeforeCutoff = '2026-12-11T04:29:59.000Z';
    const istBefore = getISTComponents(utcBeforeCutoff);
    expect(istBefore.istTime24).toBe('09:59:59');
    expect(evaluateCutoffIST(utcBeforeCutoff).accepted).toBe(true);

    // 04:30:00 UTC == 10:00:00 IST -> Rejected
    const utcAtCutoff = '2026-12-11T04:30:00.000Z';
    const istAt = getISTComponents(utcAtCutoff);
    expect(istAt.istTime24).toBe('10:00:00');
    expect(evaluateCutoffIST(utcAtCutoff).accepted).toBe(false);
  });
});
