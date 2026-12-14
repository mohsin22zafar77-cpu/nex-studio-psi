/** Pure operating helpers for delivery economics, capacity gates and safe CSV exports. */
export type DeliveryCostInput = { price: number; labour: number; directCosts?: number; qaAllowance?: number };
export type DeliveryEconomics = { totalCost: number; contribution: number; contributionMargin: number };
const nonNegative = (value: number | undefined, label: string) => {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be a non-negative number.`);
  return n;
};
export function calculateDeliveryEconomics(input: DeliveryCostInput): DeliveryEconomics {
  const price = nonNegative(input.price, 'Price');
  const totalCost = nonNegative(input.labour, 'Labour') + nonNegative(input.directCosts, 'Direct costs') + nonNegative(input.qaAllowance, 'QA allowance');
  const contribution = price - totalCost;
  return { totalCost, contribution, contributionMargin: price > 0 ? contribution / price : 0 };
}
export function hiringGateCovered(availableCommittedCash: number, monthlyRoleCost: number, months = 3): boolean {
  const cash = nonNegative(availableCommittedCash, 'Committed cash');
  const monthly = nonNegative(monthlyRoleCost, 'Monthly role cost');
  const duration = nonNegative(months, 'Coverage months');
  return monthly > 0 && cash >= monthly * duration;
}
export function calculateHours(checkIn: string, checkOut: string): number {
  const start = new Date(`1970-01-01T${checkIn}:00`);
  const end = new Date(`1970-01-01T${checkOut}:00`);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(checkIn) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(checkOut)) throw new Error('Use 24-hour HH:MM time.');
  let ms = end.getTime() - start.getTime();
  if (ms < 0) ms += 24 * 60 * 60 * 1000;
  const hours = ms / 3600000;
  if (hours <= 0 || hours > 18) throw new Error('A work entry must be more than 0 and no more than 18 hours.');
  return Math.round(hours * 100) / 100;
}
const csvCell = (value: unknown) => {
  const raw = value == null ? '' : typeof value === 'object' && 'toDate' in (value as object) ? (value as {toDate:()=>Date}).toDate().toISOString() : String(value);
  // Prefix spreadsheet formula-leading cells to prevent CSV formula injection.
  const safe = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
};
export function rowsToCsv(rows: Array<Record<string, unknown>>): string {
  if (!rows.length) return '';
  const keys = [...new Set(rows.flatMap(row => Object.keys(row)))].filter(key => key !== 'id');
  return [keys.map(csvCell).join(','), ...rows.map(row => keys.map(key => csvCell(row[key])).join(','))].join('\r\n');
}
