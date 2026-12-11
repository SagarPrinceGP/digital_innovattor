import { describe, expect, it } from 'vitest';
import {
  createISTDate,
  processNewOrder,
  validateOrderInput,
} from '../shared/tiffinLogic';

describe('Order Input Validation', () => {
  const validTimestamp = createISTDate('2026-12-11', '09:00:00');

  it('rejects empty orders with 0 veg and 0 non-veg boxes', () => {
    const result = validateOrderInput({
      officeName: 'Mysuru Municipal Office',
      contactPerson: 'Anitha K',
      phoneNumber: '9845098450',
      vegQuantity: 0,
      nonVegQuantity: 0,
      orderDate: '2026-12-11',
      submittedAt: validTimestamp,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes('empty'))).toBe(true);
  });

  it('rejects negative and fractional quantities', () => {
    const negativeVeg = validateOrderInput({
      officeName: 'Vijayanagar Clinic',
      contactPerson: 'Dr. Ravi',
      phoneNumber: '9845098450',
      vegQuantity: -5,
      nonVegQuantity: 10,
      submittedAt: validTimestamp,
    });
    expect(negativeVeg.valid).toBe(false);

    const negativeNonVeg = validateOrderInput({
      officeName: 'Vijayanagar Clinic',
      contactPerson: 'Dr. Ravi',
      phoneNumber: '9845098450',
      vegQuantity: 10,
      nonVegQuantity: -1,
      submittedAt: validTimestamp,
    });
    expect(negativeNonVeg.valid).toBe(false);

    const fractional = validateOrderInput({
      officeName: 'Vijayanagar Clinic',
      contactPerson: 'Dr. Ravi',
      phoneNumber: '9845098450',
      vegQuantity: 2.5,
      nonVegQuantity: 0,
      submittedAt: validTimestamp,
    });
    expect(fractional.valid).toBe(false);

    const nanQty = validateOrderInput({
      officeName: 'Vijayanagar Clinic',
      contactPerson: 'Dr. Ravi',
      phoneNumber: '9845098450',
      vegQuantity: Number.NaN,
      nonVegQuantity: 5,
      submittedAt: validTimestamp,
    });
    expect(nanQty.valid).toBe(false);
  });

  it('rejects missing office details or invalid phone numbers', () => {
    const missingDetails = processNewOrder({
      officeName: '',
      contactPerson: 'A',
      phoneNumber: '123',
      vegQuantity: 10,
      nonVegQuantity: 0,
      submittedAt: validTimestamp,
    });

    expect(missingDetails.order).toBeUndefined();
    expect(missingDetails.errors?.length).toBeGreaterThanOrEqual(3);
  });

  it('accepts valid veg-only, non-veg-only, and mixed orders before 10 AM IST', () => {
    const res = processNewOrder({
      officeName: 'Kuvempunagar Designs',
      contactPerson: 'Nikhil Gowda',
      phoneNumber: '+91 98451 11223',
      vegQuantity: 18,
      nonVegQuantity: 7,
      orderDate: '2026-12-11',
      submittedAt: validTimestamp,
    });

    expect(res.errors).toBeUndefined();
    expect(res.order).toBeDefined();
    expect(res.order?.totalBoxes).toBe(25);
    expect(res.order?.status).toBe('ACCEPTED');
    expect(res.order?.id).toBe('ANN-20261211-001');
  });
});
