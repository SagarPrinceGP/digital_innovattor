import { describe, expect, it } from 'vitest';
import {
  buildSampleOrders,
  calculateDashboardSummary,
  createISTDate,
  exportOrdersToCSV,
  processNewOrder,
  type LunchOrder,
} from '../shared/tiffinLogic';

describe('Veg/Non-Veg Calculations, Kitchen Distribution & Brief 3 Sample Data', () => {
  it('matches exact expected totals for Brief 3 PDF sample data', () => {
    const sampleOrders = buildSampleOrders('2026-12-11');
    const summary = calculateDashboardSummary(sampleOrders);

    expect(summary.totalOrders).toBe(4);
    expect(summary.acceptedOrdersCount).toBe(3);
    expect(summary.rejectedOrdersCount).toBe(1);

    // Accepted box totals
    expect(summary.acceptedVegBoxes).toBe(85);
    expect(summary.acceptedNonVegBoxes).toBe(20);
    expect(summary.totalAcceptedBoxes).toBe(105);

    // Rejected order (Law College Office: 10 non-veg at 10:04 AM) must be excluded from totals
    expect(summary.rejectedVegBoxes).toBe(0);
    expect(summary.rejectedNonVegBoxes).toBe(10);
    expect(summary.totalRejectedBoxes).toBe(10);

    // Kitchen totals must always equal accepted totals
    expect(summary.kitchen1.vegBoxes + summary.kitchen2.vegBoxes).toBe(85);
    expect(summary.kitchen1.nonVegBoxes + summary.kitchen2.nonVegBoxes).toBe(20);
    expect(summary.kitchen1.totalBoxes + summary.kitchen2.totalBoxes).toBe(105);
    expect(summary.kitchen1.orderCount + summary.kitchen2.orderCount).toBe(3);

    const rejectedOrder = sampleOrders.find((o) => o.officeName === 'Law College Office');
    expect(rejectedOrder?.status).toBe('REJECTED');
    expect(rejectedOrder?.assignedKitchen).toBeNull();
  });

  it('excludes rejected orders from both manager and kitchen totals as new orders arrive', () => {
    const orders: LunchOrder[] = [];
    const date = '2026-12-11';

    const add = (
      officeName: string,
      veg: number,
      nonVeg: number,
      time: string
    ) => {
      const res = processNewOrder(
        {
          officeName,
          contactPerson: 'Manager',
          phoneNumber: '9988776655',
          vegQuantity: veg,
          nonVegQuantity: nonVeg,
          orderDate: date,
          submittedAt: createISTDate(date, time),
        },
        orders
      );
      if (res.order) orders.push(res.order);
    };

    add('Office A', 50, 10, '08:30:00'); // Accepted -> Kitchen 1 (60)
    add('Office B', 20, 20, '09:00:00'); // Accepted -> Kitchen 2 (40)
    add('Office C', 15, 5, '09:45:00');  // Accepted -> Kitchen 2 (now 60)
    add('Office Late 1', 100, 50, '10:00:00'); // Rejected (exact cutoff)
    add('Office Late 2', 30, 30, '10:30:00');  // Rejected

    const summary = calculateDashboardSummary(orders);

    expect(summary.acceptedOrdersCount).toBe(3);
    expect(summary.rejectedOrdersCount).toBe(2);
    expect(summary.acceptedVegBoxes).toBe(85);
    expect(summary.acceptedNonVegBoxes).toBe(35);
    expect(summary.totalAcceptedBoxes).toBe(120);

    // Kitchen 1 + Kitchen 2 reconciliation
    expect(summary.kitchen1.totalBoxes).toBe(60);
    expect(summary.kitchen2.totalBoxes).toBe(60);
    expect(summary.kitchen1.vegBoxes + summary.kitchen2.vegBoxes).toBe(85);
    expect(summary.kitchen1.nonVegBoxes + summary.kitchen2.nonVegBoxes).toBe(35);
  });

  it('exports valid CSV rows with headers and order statuses', () => {
    const sampleOrders = buildSampleOrders('2026-12-11');
    const csv = exportOrdersToCSV(sampleOrders);
    const lines = csv.split('\r\n');

    expect(lines).toHaveLength(5); // 1 header + 4 sample orders
    expect(lines[0]).toContain('Order ID,Office Name,Contact Person');
    expect(csv).toContain('Hebbal Software Office');
    expect(csv).toContain('Law College Office');
    expect(csv).toContain('REJECTED');
    expect(csv).toContain('ACCEPTED');
  });
});
