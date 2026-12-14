export type BusinessDocumentKind = 'proposal' | 'contract' | 'invoice';
export type BusinessDocument = {
  kind: BusinessDocumentKind;
  number?: string;
  title?: string;
  clientName?: string;
  clientEmail?: string;
  projectName?: string;
  amount?: number;
  currency?: string;
  issueDate?: string;
  dueDate?: string;
  validUntil?: string;
  scopeSummary?: string;
  terms?: string;
  paidAmount?: number;
  paymentStages?: Array<{ label: string; amount: number; status?: string }>;
};
const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const cash = (amount: number, currency: string) => new Intl.NumberFormat('en-PK', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount) || 0);
export function buildBusinessDocumentHtml(doc: BusinessDocument): string {
  const currency = doc.currency || 'PKR';
  const kindLabel = doc.kind === 'invoice' ? 'INVOICE' : doc.kind === 'contract' ? 'STATEMENT OF WORK' : 'PROJECT PROPOSAL';
  const stages = (doc.paymentStages || []).map(stage => `<tr><td>${esc(stage.label)}</td><td>${cash(stage.amount, currency)}</td><td>${esc(stage.status || 'pending')}</td></tr>`).join('');
  const invoiceRows = doc.kind === 'invoice' ? `<h2>Payment summary</h2><p>Paid: <b>${cash(doc.paidAmount || 0, currency)}</b></p><p>Balance: <b>${cash(Math.max(0, (doc.amount || 0) - (doc.paidAmount || 0)), currency)}</b></p>${stages ? `<table><thead><tr><th>Stage</th><th>Amount</th><th>Status</th></tr></thead><tbody>${stages}</tbody></table>` : ''}` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(kindLabel)} · ${esc(doc.number || doc.title || 'NEXUS.STUDIO')}</title><style>body{font:14px/1.6 Arial,sans-serif;color:#17212b;max-width:850px;margin:40px auto;padding:0 28px}header{display:flex;justify-content:space-between;border-bottom:2px solid #17212b;padding-bottom:20px}h1{font-size:28px;margin:26px 0 4px}h2{font-size:16px;margin-top:28px}.muted{color:#64748b}.amount{font-size:24px;font-weight:700}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{padding:10px;border-bottom:1px solid #dbe2e8;text-align:left}footer{margin-top:60px;border-top:1px solid #dbe2e8;padding-top:16px;color:#64748b;font-size:12px}.actions{margin:20px 0}@media print{body{margin:0;max-width:none}.actions{display:none}}</style></head><body><header><div><b>NEXUS.STUDIO</b><div class="muted">Lodhran Tech Studio</div></div><div style="text-align:right"><b>${esc(kindLabel)}</b><div>${esc(doc.number || '')}</div></div></header><h1>${esc(doc.title || kindLabel)}</h1><p class="muted">Prepared for ${esc(doc.clientName || 'Client')}${doc.clientEmail ? ` · ${esc(doc.clientEmail)}` : ''}</p>${doc.projectName ? `<p>Project: <b>${esc(doc.projectName)}</b></p>` : ''}<p class="amount">${cash(doc.amount || 0, currency)}</p><p class="muted">Issue date: ${esc(doc.issueDate || new Date().toISOString().slice(0,10))}${doc.dueDate ? ` · Due: ${esc(doc.dueDate)}` : ''}${doc.validUntil ? ` · Valid until: ${esc(doc.validUntil)}` : ''}</p><h2>Scope and details</h2><p>${esc(doc.scopeSummary || 'As agreed in the approved project brief.').replace(/\n/g, '<br>')}</p>${doc.terms ? `<h2>Terms</h2><p>${esc(doc.terms).replace(/\n/g, '<br>')}</p>` : ''}${invoiceRows}<footer>Prepared by Lodhran Tech Studio · NEXUS.STUDIO<br>This document is an operational template. Confirm applicable tax, legal wording, signatures and statutory requirements before issuing.</footer><div class="actions"><button onclick="window.print()">Print / Save as PDF</button></div></body></html>`;
}
export function printBusinessDocument(doc: BusinessDocument) {
  const popup = window.open('', '_blank', 'width=900,height=750');
  if (!popup) throw new Error('Pop-up blocked. Allow pop-ups to print this document.');
  popup.document.open();
  popup.document.write(buildBusinessDocumentHtml(doc));
  popup.document.close();
}
