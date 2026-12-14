/** Pure payroll calculations. Configure statutory rates with a qualified local adviser before production use. */
export type PayrollInput = {
  baseSalary: number;
  allowances?: number;
  overtime?: number;
  tax?: number;
  advanceDeduction?: number;
  otherDeductions?: number;
};
export type PayrollBreakdown = {
  grossPay: number;
  totalDeductions: number;
  netPay: number;
  employerCost: number;
};
const finiteNonNegative = (value: number | undefined, field: string) => {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount < 0) throw new Error(`${field} must be a non-negative number.`);
  return amount;
};
export function calculatePayroll(input: PayrollInput): PayrollBreakdown {
  const baseSalary = finiteNonNegative(input.baseSalary, 'Base salary');
  const allowances = finiteNonNegative(input.allowances, 'Allowances');
  const overtime = finiteNonNegative(input.overtime, 'Overtime');
  const tax = finiteNonNegative(input.tax, 'Tax');
  const advanceDeduction = finiteNonNegative(input.advanceDeduction, 'Advance deduction');
  const otherDeductions = finiteNonNegative(input.otherDeductions, 'Other deductions');
  const grossPay = baseSalary + allowances + overtime;
  const totalDeductions = tax + advanceDeduction + otherDeductions;
  if (totalDeductions > grossPay) throw new Error('Total deductions cannot exceed gross pay.');
  const netPay = grossPay - totalDeductions;
  return { grossPay, totalDeductions, netPay, employerCost: grossPay };
}
export function validatePayrollPeriod(period: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(period);
}
