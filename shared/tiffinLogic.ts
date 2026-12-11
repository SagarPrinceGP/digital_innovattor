export type OrderStatus = 'ACCEPTED' | 'REJECTED';
export type KitchenId = 'KITCHEN_1' | 'KITCHEN_2';

export interface OrderInput {
  officeName: string;
  contactPerson: string;
  phoneNumber: string;
  vegQuantity: number;
  nonVegQuantity: number;
  orderDate?: string;
  submittedAt?: string | Date;
}

export interface LunchOrder {
  id: string;
  officeName: string;
  contactPerson: string;
  phoneNumber: string;
  vegQuantity: number;
  nonVegQuantity: number;
  totalBoxes: number;
  orderDate: string;
  submittedAt: string;
  submittedTimeIST: string;
  status: OrderStatus;
  assignedKitchen: KitchenId | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface KitchenSummary {
  kitchenId: KitchenId;
  name: string;
  subtitle: string;
  vegBoxes: number;
  nonVegBoxes: number;
  totalBoxes: number;
  orderCount: number;
  orders: LunchOrder[];
}

export interface DashboardSummary {
  totalOrders: number;
  acceptedOrdersCount: number;
  rejectedOrdersCount: number;
  acceptedVegBoxes: number;
  acceptedNonVegBoxes: number;
  totalAcceptedBoxes: number;
  rejectedVegBoxes: number;
  rejectedNonVegBoxes: number;
  totalRejectedBoxes: number;
  kitchen1: KitchenSummary;
  kitchen2: KitchenSummary;
}

export interface CutoffEvaluation {
  accepted: boolean;
  istDate: string;
  istTime24: string;
  istTimeFormatted: string;
  hour: number;
  minute: number;
  second: number;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export const CUTOFF_HOUR_IST = 10;
export const CUTOFF_MINUTE_IST = 0;
export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Extracts calendar date and wall-clock time components in Indian Standard Time (IST).
 */
export function getISTComponents(dateInput: Date | string = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  istDate: string;
  istTime24: string;
  istTimeFormatted: string;
} {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid timestamp provided for IST conversion');
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes): number => {
    const found = parts.find((p) => p.type === type)?.value;
    return Number(found ?? 0);
  };

  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  const hour = getPart('hour') % 24;
  const minute = getPart('minute');
  const second = getPart('second');

  const pad = (n: number) => String(n).padStart(2, '0');
  const istDate = `${year}-${pad(month)}-${pad(day)}`;
  const istTime24 = `${pad(hour)}:${pad(minute)}:${pad(second)}`;

  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const istTimeFormatted = `${hour12}:${pad(minute)} ${period}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    istDate,
    istTime24,
    istTimeFormatted,
  };
}

/**
 * Builds an unambiguous Date object from an IST date (YYYY-MM-DD) and time (HH:mm or HH:mm:ss).
 */
export function createISTDate(dateStr: string, timeStr: string): Date {
  const trimmedTime = timeStr.trim();
  const normalizedTime = /^\d{2}:\d{2}$/.test(trimmedTime)
    ? `${trimmedTime}:00`
    : trimmedTime;

  const isoString = `${dateStr.trim()}T${normalizedTime}+05:30`;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid IST date/time combination: ${dateStr} ${timeStr}`);
  }
  return parsed;
}

/**
 * Evaluates whether an order submission timestamp satisfies the strict 10:00 AM IST cutoff.
 * Orders strictly before 10:00:00 AM IST are accepted; orders at or after 10:00:00 AM IST are rejected.
 */
export function evaluateCutoffIST(submittedAt: Date | string = new Date()): CutoffEvaluation {
  const ist = getISTComponents(submittedAt);
  const totalSeconds = ist.hour * 3600 + ist.minute * 60 + ist.second;
  const cutoffSeconds = CUTOFF_HOUR_IST * 3600 + CUTOFF_MINUTE_IST * 60;
  const accepted = totalSeconds < cutoffSeconds;

  const message = accepted
    ? `Order accepted at ${ist.istTimeFormatted} IST (before the 10:00 AM IST cutoff).`
    : `Order automatically rejected: submitted at ${ist.istTimeFormatted} IST, which is at or after the strict 10:00 AM IST cutoff.`;

  return {
    accepted,
    istDate: ist.istDate,
    istTime24: ist.istTime24,
    istTimeFormatted: ist.istTimeFormatted,
    hour: ist.hour,
    minute: ist.minute,
    second: ist.second,
    message,
  };
}

/**
 * Validates order input fields before processing.
 */
export function validateOrderInput(input: OrderInput): ValidationResult {
  const errors: string[] = [];

  if (!input.officeName || input.officeName.trim().length < 2) {
    errors.push('Office name is required (minimum 2 characters).');
  }

  if (!input.contactPerson || input.contactPerson.trim().length < 2) {
    errors.push('Contact person name is required (minimum 2 characters).');
  }

  const digits = (input.phoneNumber ?? '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    errors.push('A valid phone number with 10 to 15 digits is required.');
  }

  const veg = input.vegQuantity;
  const nonVeg = input.nonVegQuantity;

  if (!Number.isFinite(veg) || !Number.isInteger(veg) || veg < 0) {
    errors.push('Veg lunch quantity must be a non-negative whole number.');
  }

  if (!Number.isFinite(nonVeg) || !Number.isInteger(nonVeg) || nonVeg < 0) {
    errors.push('Non-veg lunch quantity must be a non-negative whole number.');
  }

  if (
    Number.isInteger(veg) &&
    Number.isInteger(nonVeg) &&
    veg >= 0 &&
    nonVeg >= 0 &&
    veg + nonVeg <= 0
  ) {
    errors.push('Order cannot be empty: select at least 1 veg or non-veg lunch box.');
  }

  if (
    Number.isFinite(veg) &&
    Number.isFinite(nonVeg) &&
    veg + nonVeg > 5000
  ) {
    errors.push('Total order quantity cannot exceed 5,000 boxes per order.');
  }

  if (input.orderDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.orderDate.trim())) {
    errors.push('Order date must be in YYYY-MM-DD format.');
  }

  if (input.submittedAt !== undefined) {
    const parsed = input.submittedAt instanceof Date ? input.submittedAt : new Date(input.submittedAt);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('Submission time is invalid.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generates a unique, human-readable Annapoorna Order ID.
 */
export function generateOrderId(orderDate: string, existingOrders: Pick<LunchOrder, 'id'>[] = []): string {
  const dateCompact = orderDate.replace(/-/g, '');
  const prefix = `ANN-${dateCompact}-`;
  const existingNumbers = existingOrders
    .map((o) => o.id)
    .filter((id) => id.startsWith(prefix))
    .map((id) => Number(id.slice(prefix.length)))
    .filter((n) => Number.isInteger(n) && n > 0);

  const nextSeq = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
  return `${prefix}${String(nextSeq).padStart(3, '0')}`;
}

/**
 * Automatically assigns an accepted order to Kitchen 1 or Kitchen 2
 * using load-balancing based on current total accepted boxes per kitchen.
 * Ties default to Kitchen 1. Rejected orders receive null.
 */
export function chooseKitchenForOrder(existingOrders: LunchOrder[]): KitchenId {
  let kitchen1Boxes = 0;
  let kitchen2Boxes = 0;

  for (const order of existingOrders) {
    if (order.status !== 'ACCEPTED') continue;
    if (order.assignedKitchen === 'KITCHEN_1') {
      kitchen1Boxes += order.totalBoxes;
    } else if (order.assignedKitchen === 'KITCHEN_2') {
      kitchen2Boxes += order.totalBoxes;
    }
  }

  return kitchen1Boxes <= kitchen2Boxes ? 'KITCHEN_1' : 'KITCHEN_2';
}

/**
 * Validates, evaluates the 10:00 AM IST cutoff, assigns a kitchen (if accepted),
 * and constructs a complete LunchOrder record.
 */
export function processNewOrder(
  input: OrderInput,
  existingOrders: LunchOrder[] = []
): { order?: LunchOrder; errors?: string[]; cutoff: CutoffEvaluation } {
  const validation = validateOrderInput(input);
  const submittedTimestamp = input.submittedAt ? new Date(input.submittedAt) : new Date();

  if (!validation.valid) {
    const fallbackCutoff = Number.isNaN(submittedTimestamp.getTime())
      ? evaluateCutoffIST(new Date())
      : evaluateCutoffIST(submittedTimestamp);
    return {
      errors: validation.errors,
      cutoff: fallbackCutoff,
    };
  }

  const cutoff = evaluateCutoffIST(submittedTimestamp);
  const orderDate = input.orderDate?.trim() || cutoff.istDate;
  const totalBoxes = input.vegQuantity + input.nonVegQuantity;
  const status: OrderStatus = cutoff.accepted ? 'ACCEPTED' : 'REJECTED';
  const assignedKitchen = cutoff.accepted ? chooseKitchenForOrder(existingOrders) : null;
  const rejectionReason = cutoff.accepted
    ? null
    : `Submitted at ${cutoff.istTimeFormatted} IST (after 10:00 AM IST cutoff)`;

  const order: LunchOrder = {
    id: generateOrderId(orderDate, existingOrders),
    officeName: input.officeName.trim(),
    contactPerson: input.contactPerson.trim(),
    phoneNumber: input.phoneNumber.trim(),
    vegQuantity: input.vegQuantity,
    nonVegQuantity: input.nonVegQuantity,
    totalBoxes,
    orderDate,
    submittedAt: submittedTimestamp.toISOString(),
    submittedTimeIST: cutoff.istTimeFormatted,
    status,
    assignedKitchen,
    rejectionReason,
    createdAt: new Date().toISOString(),
  };

  return { order, cutoff };
}

/**
 * Computes overall manager metrics and separate Kitchen 1 & Kitchen 2 totals.
 * Rejected orders are strictly excluded from all accepted and kitchen totals.
 */
export function calculateDashboardSummary(orders: LunchOrder[]): DashboardSummary {
  const acceptedOrders = orders.filter((o) => o.status === 'ACCEPTED');
  const rejectedOrders = orders.filter((o) => o.status === 'REJECTED');

  const sumBoxes = (list: LunchOrder[]) =>
    list.reduce(
      (acc, order) => {
        acc.veg += order.vegQuantity;
        acc.nonVeg += order.nonVegQuantity;
        acc.total += order.totalBoxes;
        return acc;
      },
      { veg: 0, nonVeg: 0, total: 0 }
    );

  const acceptedTotals = sumBoxes(acceptedOrders);
  const rejectedTotals = sumBoxes(rejectedOrders);

  const k1Orders = acceptedOrders.filter((o) => o.assignedKitchen === 'KITCHEN_1');
  const k2Orders = acceptedOrders.filter((o) => o.assignedKitchen === 'KITCHEN_2');

  const k1Totals = sumBoxes(k1Orders);
  const k2Totals = sumBoxes(k2Orders);

  return {
    totalOrders: orders.length,
    acceptedOrdersCount: acceptedOrders.length,
    rejectedOrdersCount: rejectedOrders.length,
    acceptedVegBoxes: acceptedTotals.veg,
    acceptedNonVegBoxes: acceptedTotals.nonVeg,
    totalAcceptedBoxes: acceptedTotals.total,
    rejectedVegBoxes: rejectedTotals.veg,
    rejectedNonVegBoxes: rejectedTotals.nonVeg,
    totalRejectedBoxes: rejectedTotals.total,
    kitchen1: {
      kitchenId: 'KITCHEN_1',
      name: 'Kitchen 1',
      subtitle: 'Main Veg & Balanced Prep Unit (Saraswathipuram)',
      vegBoxes: k1Totals.veg,
      nonVegBoxes: k1Totals.nonVeg,
      totalBoxes: k1Totals.total,
      orderCount: k1Orders.length,
      orders: k1Orders,
    },
    kitchen2: {
      kitchenId: 'KITCHEN_2',
      name: 'Kitchen 2',
      subtitle: 'High-Volume Veg & Non-Veg Unit (Hebbal Ring Road)',
      vegBoxes: k2Totals.veg,
      nonVegBoxes: k2Totals.nonVeg,
      totalBoxes: k2Totals.total,
      orderCount: k2Orders.length,
      orders: k2Orders,
    },
  };
}

/**
 * Generates the exact sample dataset specified in Brief 3 of the DI Sprint Pack 2027 PDF:
 * - Hospital Admin: 30 veg (8:40 AM) -> Accepted
 * - Hebbal Software Office: 40 veg, 20 non-veg (9:12 AM) -> Accepted
 * - Saraswathipuram Bank Branch: 15 veg (9:58 AM) -> Accepted
 * - Law College Office: 10 non-veg (10:04 AM, late) -> Rejected
 */
export function buildSampleOrders(referenceDate?: string): LunchOrder[] {
  const dateStr = referenceDate ?? getISTComponents(new Date()).istDate;

  const sampleInputs: OrderInput[] = [
    {
      officeName: 'Hospital Admin',
      contactPerson: 'Dr. Kavitha Rao',
      phoneNumber: '+91 98451 22310',
      vegQuantity: 30,
      nonVegQuantity: 0,
      orderDate: dateStr,
      submittedAt: createISTDate(dateStr, '08:40:00'),
    },
    {
      officeName: 'Hebbal Software Office',
      contactPerson: 'Arjun Deshmukh',
      phoneNumber: '+91 99002 44128',
      vegQuantity: 40,
      nonVegQuantity: 20,
      orderDate: dateStr,
      submittedAt: createISTDate(dateStr, '09:12:00'),
    },
    {
      officeName: 'Saraswathipuram Bank Branch',
      contactPerson: 'Meenakshi Sundaram',
      phoneNumber: '+91 94480 55109',
      vegQuantity: 15,
      nonVegQuantity: 0,
      orderDate: dateStr,
      submittedAt: createISTDate(dateStr, '09:58:00'),
    },
    {
      officeName: 'Law College Office',
      contactPerson: 'Prof. Raghavendra Kulkarni',
      phoneNumber: '+91 97401 88342',
      vegQuantity: 0,
      nonVegQuantity: 10,
      orderDate: dateStr,
      submittedAt: createISTDate(dateStr, '10:04:00'),
    },
  ];

  const orders: LunchOrder[] = [];
  for (const input of sampleInputs) {
    const result = processNewOrder(input, orders);
    if (result.order) {
      orders.push(result.order);
    }
  }

  return orders;
}

/**
 * Formats orders into a RFC-4180 compliant CSV string for download in the Manager Dashboard.
 */
export function exportOrdersToCSV(orders: LunchOrder[]): string {
  const headers = [
    'Order ID',
    'Office Name',
    'Contact Person',
    'Phone Number',
    'Order Date',
    'Submission Time (IST)',
    'Veg Boxes',
    'Non-Veg Boxes',
    'Total Boxes',
    'Status',
    'Assigned Kitchen',
    'Notes / Rejection Reason',
  ];

  const escapeCell = (value: string | number | null): string => {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((o) =>
    [
      o.id,
      o.officeName,
      o.contactPerson,
      o.phoneNumber,
      o.orderDate,
      o.submittedTimeIST,
      o.vegQuantity,
      o.nonVegQuantity,
      o.totalBoxes,
      o.status,
      o.assignedKitchen === 'KITCHEN_1'
        ? 'Kitchen 1'
        : o.assignedKitchen === 'KITCHEN_2'
        ? 'Kitchen 2'
        : 'Unassigned',
      o.rejectionReason ?? 'Accepted before 10:00 AM IST cutoff',
    ]
      .map(escapeCell)
      .join(',')
  );

  return [headers.map(escapeCell).join(','), ...rows].join('\r\n');
}
