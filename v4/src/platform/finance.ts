export type PaymentStage = { key:'advance'|'staging'|'handover'; label:string; percentage:number; amount:number; status:'pending'|'paid' };

/** Calculates the agreed project payment stages; it does not initiate or verify a payment. */
export function buildProjectPaymentSchedule(total: number, paidAmount = 0): PaymentStage[] {
  const safeTotal = Math.max(0, Number.isFinite(total) ? total : 0);
  const safePaid = Math.max(0, Math.min(safeTotal, Number.isFinite(paidAmount) ? paidAmount : 0));
  const definitions = [
    { key:'advance' as const, label:'Project advance', percentage:50 },
    { key:'staging' as const, label:'Staging approval', percentage:30 },
    { key:'handover' as const, label:'Before final handover', percentage:20 },
  ];
  let remainingPaid = safePaid;
  return definitions.map(stage => {
    const amount = Math.round((safeTotal * stage.percentage / 100) * 100) / 100;
    const covered = remainingPaid >= amount;
    remainingPaid = Math.max(0, remainingPaid - amount);
    return { ...stage, amount, status:covered ? 'paid' : 'pending' };
  });
}

export function invoiceBalance(total: number, paidAmount: number): number {
  return Math.max(0, Number(total || 0) - Number(paidAmount || 0));
}

export function invoicePaymentStatus(total: number, paidAmount: number): 'draft'|'partially_paid'|'paid' {
  const amount = Math.max(0, Number(total || 0));
  const paid = Math.max(0, Number(paidAmount || 0));
  if (amount > 0 && paid >= amount) return 'paid';
  if (paid > 0) return 'partially_paid';
  return 'draft';
}
